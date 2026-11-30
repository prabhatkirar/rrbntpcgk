import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type, type Part } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const GEMINI_MODEL = 'gemini-3.1-flash-lite';
const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const VISUAL_CACHE_DIR = path.join(PUBLIC_DIR, 'visual-cache');
const CATALOG_PATH = path.join(PUBLIC_DIR, 'data', 'visual_catalog.json');

interface VisualCatalogRecord {
  visualId: string;
  query: string;
  title: string;
  subjectId?: string;
  topicId?: string;
  localAssetPath: string | null;
  sourceUrl: string | null;
  attribution: string;
  summaryHi: string;
  summaryEn: string;
  hotspots?: { label: string; fact: string }[];
  linkedPyqIds?: string[];
  updatedAt: string;
}

const catalogById = new Map<string, VisualCatalogRecord>();
const catalogByQuery = new Map<string, VisualCatalogRecord>();
let catalogList: VisualCatalogRecord[] = [];

function loadVisualCatalogFromDisk() {
  try {
    fs.mkdirSync(VISUAL_CACHE_DIR, { recursive: true });
    if (!fs.existsSync(CATALOG_PATH)) return;
    const parsed = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf-8')) as VisualCatalogRecord[];
    if (!Array.isArray(parsed)) return;
    catalogList = parsed;
    catalogById.clear();
    catalogByQuery.clear();
    for (const item of parsed) {
      if (item.visualId) catalogById.set(item.visualId, item);
      if (item.query) catalogByQuery.set(item.query.trim().toLowerCase(), item);
    }
  } catch {
    // ignore corrupt/empty catalog during bootstrap
  }
}

function persistVisualCatalogRecord(record: VisualCatalogRecord) {
  catalogById.set(record.visualId, record);
  if (record.query) catalogByQuery.set(record.query.trim().toLowerCase(), record);
  const idx = catalogList.findIndex((r) => r.visualId === record.visualId);
  if (idx >= 0) catalogList[idx] = record;
  else catalogList.push(record);
  try {
    fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });
    fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalogList, null, 2), 'utf-8');
  } catch {
    // ignore write race
  }
}

loadVisualCatalogFromDisk();

// Shared server-side Gemini client (never expose key to client)
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1,200-entry Gemini LRU Cache
const MAX_CACHE_ENTRIES = 1200;
const geminiCache = new Map<string, unknown>();

function makeGeminiCacheKey(route: string, payload: unknown): string {
  return crypto
    .createHash('sha256')
    .update(`${route}::${JSON.stringify(payload)}`)
    .digest('hex');
}

function getGeminiCache<T>(key: string): T | null {
  if (!geminiCache.has(key)) return null;
  const val = geminiCache.get(key) as T;
  geminiCache.delete(key);
  geminiCache.set(key, val);
  return val;
}

function setGeminiCache(key: string, val: unknown): void {
  if (geminiCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = geminiCache.keys().next().value;
    if (oldest) geminiCache.delete(oldest);
  }
  geminiCache.set(key, val);
}

// 15s Timeout + 2 Attempts Retry wrapper for resilient Gemini calls
async function withTimeoutAndRetry<T>(
  fn: () => Promise<T>,
  timeoutMs = 15000,
  maxAttempts = 2
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await Promise.race([
        fn(),
        new Promise<never>((_resolve, reject) =>
          setTimeout(() => reject(new Error('Gemini request timed out (15s)')), timeoutMs)
        ),
      ]);
      return result;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const retryable =
        attempt < maxAttempts &&
        (/429|503|502|500|timeout|overloaded|ECONNRESET|fetch failed/i.test(msg));
      if (!retryable) throw err;
      await new Promise((r) => setTimeout(r, 450 * attempt));
    }
  }
  throw lastErr;
}

// Strict SSRF-free local visual asset loader for multimodal Gemini inputs
function loadSafeAssetPart(rawRef?: string | null): Part | null {
  if (!rawRef || typeof rawRef !== 'string') return null;
  const trimmed = rawRef.trim();

  // Safe inline data URI (raster images only)
  const dataMatch = trimmed.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (dataMatch) {
    if (dataMatch[2].length > 5_000_000) return null;
    return {
      inlineData: {
        mimeType: dataMatch[1] === 'image/jpg' ? 'image/jpeg' : dataMatch[1],
        data: dataMatch[2],
      },
    };
  }

  // Only allow local public/visual-cache, public/atlas, public/assets, or src/assets paths
  const cleanRel = trimmed.replace(/^\/+/, '');
  let absPath: string | null = null;
  const allowedRoots = [
    path.join(PUBLIC_DIR, 'visual-cache'),
    path.join(PUBLIC_DIR, 'atlas'),
    path.join(PUBLIC_DIR, 'assets'),
    path.join(ROOT_DIR, 'src', 'assets'),
  ];

  const candidateInPublic = path.resolve(PUBLIC_DIR, cleanRel);
  const candidateInRoot = path.resolve(ROOT_DIR, cleanRel);

  for (const root of allowedRoots) {
    if (candidateInPublic.startsWith(root + path.sep) && fs.existsSync(candidateInPublic)) {
      absPath = candidateInPublic;
      break;
    }
    if (candidateInRoot.startsWith(root + path.sep) && fs.existsSync(candidateInRoot)) {
      absPath = candidateInRoot;
      break;
    }
  }
  if (!absPath) return null;

  try {
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size < 100 || stat.size > 4_000_000) return null;
    const ext = path.extname(absPath).toLowerCase();
    const mimeType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : ext === '.jpg' || ext === '.jpeg'
            ? 'image/jpeg'
            : null;
    if (!mimeType) return null;
    return {
      inlineData: {
        mimeType,
        data: fs.readFileSync(absPath).toString('base64'),
      },
    };
  } catch {
    return null;
  }
}

function buildMultimodalContents(
  promptText: string,
  imageRefs?: (string | null | undefined)[]
): string | Part[] {
  const parts: Part[] = [];
  for (const ref of (imageRefs || []).slice(0, 4)) {
    const p = loadSafeAssetPart(ref);
    if (p) parts.push(p);
  }
  if (parts.length === 0) return promptText;
  parts.push({ text: promptText });
  return parts;
}

// Strict SSRF-guarded LRU Cache for Wikipedia / Wikimedia REST API
interface WikiCacheEntry {
  expiresAt: number;
  data: {
    query: string;
    lang: string;
    visualId?: string;
    cachedInDb?: boolean;
    localAssetPath?: string | null;
    title: string;
    summary: string;
    thumbnailUrl: string | null;
    highResUrl: string | null;
    galleryImages: { url: string; caption?: string }[];
    pageUrl: string | null;
    attribution: string;
  };
}
const wikiCache = new Map<string, WikiCacheEntry>();
const WIKI_CACHE_MAX = 400;
const ALLOWED_WIKI_HOSTS = new Set([
  'en.wikipedia.org',
  'hi.wikipedia.org',
  'upload.wikimedia.org',
  'commons.wikimedia.org',
  'images-api.nasa.gov',
  'images-assets.nasa.gov',
]);

const MIN_VISUAL_BYTES = 12288; // 12 KB minimum
const BLOCKED_MEDIA_RE =
  /(commons-logo|wiki-logo|ambox|question_book|disambig|stub|\.svg(?:\/|$)|\.djvu|\.tiff?|\.pdf)/i;

function parseRasterDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return width > 0 && height > 0 ? { width, height } : null;
  }
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP' &&
    buf.length >= 30
  ) {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      return {
        width: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)),
        height: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16)),
      };
    }
    if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      return {
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
      };
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 8 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xff) {
        offset++;
        continue;
      }
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
        offset += 2;
        continue;
      }
      const segLen = buf.readUInt16BE(offset + 2);
      if (segLen < 2) break;
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 9 < buf.length) {
        const height = buf.readUInt16BE(offset + 5);
        const width = buf.readUInt16BE(offset + 7);
        return width > 0 && height > 0 ? { width, height } : null;
      }
      offset += 2 + segLen;
    }
  }
  return null;
}

function assertSafeWikiUrl(rawUrl: string): URL {
  const normalized = rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl;
  const parsed = new URL(normalized);
  if (parsed.protocol !== 'https:' || !ALLOWED_WIKI_HOSTS.has(parsed.hostname)) {
    throw new Error('Disallowed upstream host');
  }
  return parsed;
}

function safeWikiImage(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = assertSafeWikiUrl(rawUrl).toString();
    const lower = parsed.toLowerCase();
    if (BLOCKED_MEDIA_RE.test(lower)) return null;
    // Upscale Wikimedia thumbnails to 1600px
    return parsed.replace(/\/(\d+)px-([^/]+)$/, (_m, pxStr, rest) => {
      const px = Number(pxStr);
      return px < 1400 ? `/1600px-${rest}` : `/${pxStr}px-${rest}`;
    });
  } catch {
    return null;
  }
}

function slugifyId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

async function downloadWikiAssetOnce(
  imageUrl: string,
  visualId: string
): Promise<string | null> {
  try {
    const safeUrl = assertSafeWikiUrl(imageUrl).toString();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
    const res = await fetch(safeUrl, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'RRB-NTPC-GK-Studio/3.0' },
    }).finally(() => clearTimeout(timer));
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/') || ct.includes('svg')) return null;

    let ext = 'jpg';
    if (ct.includes('webp')) ext = 'webp';
    else if (ct.includes('png')) ext = 'png';

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < MIN_VISUAL_BYTES) return null;

    const dims = parseRasterDimensions(buf);
    if (!dims || dims.width < 1000 || dims.height < 500) return null;

    fs.mkdirSync(VISUAL_CACHE_DIR, { recursive: true });
    const fileName = `${slugifyId(visualId)}.${ext}`;
    fs.writeFileSync(path.join(VISUAL_CACHE_DIR, fileName), buf);
    return `/visual-cache/${fileName}`;
  } catch {
    return null;
  }
}

const SPACE_EARTH_QUERY_RE =
  /(solar system|planet|earth|moon|sun|astronomy|atmosphere|ocean|chandrayaan|aditya-l1|isro|mars|jupiter|saturn|eclipse|volcano|glacier|aurora|satellite|orbit|plate tectonics)/i;

async function fetchNasaHdImage(query: string): Promise<string | null> {
  try {
    const apiUrl = assertSafeWikiUrl(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`
    );
    const res = await fetch(apiUrl.toString(), {
      headers: { 'User-Agent': 'RRB-NTPC-GK-Studio/3.0', Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      collection?: { items?: { href?: string }[] };
    };
    for (const item of (json.collection?.items || []).slice(0, 3)) {
      if (!item.href) continue;
      const manifestUrl = assertSafeWikiUrl(item.href.replace(/^http:\/\//i, 'https://'));
      const mRes = await fetch(manifestUrl.toString());
      if (!mRes.ok) continue;
      const assets = (await mRes.json()) as string[];
      if (!Array.isArray(assets)) continue;
      const picked =
        assets.find((u) => /~large\.jpe?g$/i.test(u)) ||
        assets.find((u) => /~orig\.jpe?g$/i.test(u));
      if (picked) {
        return picked.replace(/^http:\/\//i, 'https://');
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function generateGeminiImageFallback(
  query: string,
  visualId: string,
  summaryText: string
): Promise<string | null> {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    const ai = getGeminiClient();
    const cleanQuery = query.replace(/[^\x20-\x7E]/g, ' ').trim() || query;
    const ctx = (summaryText || '').replace(/[^\x20-\x7E]/g, ' ').slice(0, 160);
    const response = await withTimeoutAndRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [
              {
                text: `High-resolution crisp editorial educational photograph or museum-grade illustration of "${cleanQuery}". ${ctx}. Natural lighting, rich depth, zero embedded text, zero watermarks.`,
              },
            ],
          },
          config: {
            imageConfig: { aspectRatio: '16:9' },
          },
        }),
      20000,
      1
    );
    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
        const buf = Buffer.from(part.inlineData.data, 'base64');
        if (buf.length >= MIN_VISUAL_BYTES) {
          fs.mkdirSync(VISUAL_CACHE_DIR, { recursive: true });
          const fileName = `${slugifyId(visualId)}.${ext}`;
          fs.writeFileSync(path.join(VISUAL_CACHE_DIR, fileName), buf);
          return `/visual-cache/${fileName}`;
        }
      }
    }
  } catch {
    // ignore Gemini image fallback error
  }
  return null;
}

async function fetchWikiGalleryImages(
  host: 'hi.wikipedia.org' | 'en.wikipedia.org',
  resolvedTitle: string
): Promise<{ url: string; caption?: string }[]> {
  try {
    const slug = encodeURIComponent(resolvedTitle.trim().replace(/\s+/g, '_'));
    const mediaUrl = assertSafeWikiUrl(`https://${host}/api/rest_v1/page/media-list/${slug}`);
    const mRes = await fetch(mediaUrl.toString(), {
      headers: {
        'User-Agent': 'RRB-NTPC-GK-Studio/1.0 (Educational Study Studio)',
        Accept: 'application/json',
      },
    });
    if (!mRes.ok) return [];
    const mJson = (await mRes.json()) as {
      items?: {
        type?: string;
        showInGallery?: boolean;
        caption?: { text?: string };
        srcset?: { src?: string }[];
      }[];
    };
    const out: { url: string; caption?: string }[] = [];
    const seen = new Set<string>();
    for (const item of mJson.items || []) {
      if (item.type !== 'image' || item.showInGallery === false) continue;
      const srcs = item.srcset || [];
      const best = srcs[srcs.length - 1]?.src || srcs[0]?.src;
      const safe = safeWikiImage(best);
      if (!safe) continue;
      const lower = safe.toLowerCase();
      if (lower.includes('commons-logo') || lower.includes('ambox') || lower.includes('question_book')) {
        continue;
      }
      if (!seen.has(safe)) {
        seen.add(safe);
        out.push({ url: safe, caption: item.caption?.text?.slice(0, 140) });
      }
      if (out.length >= 6) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchWikiSummary(query: string, lang: 'hi' | 'en') {
  const slug = encodeURIComponent(query.trim().replace(/\s+/g, '_'));
  const host: 'hi.wikipedia.org' | 'en.wikipedia.org' =
    lang === 'hi' ? 'hi.wikipedia.org' : 'en.wikipedia.org';
  const summaryUrl = assertSafeWikiUrl(`https://${host}/api/rest_v1/page/summary/${slug}`);

  const res = await fetch(summaryUrl.toString(), {
    headers: {
      'User-Agent': 'RRB-NTPC-GK-Studio/1.0 (Educational Study Studio)',
      Accept: 'application/json',
    },
  });

  if (res.ok) {
    const json = (await res.json()) as {
      title?: string;
      extract?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    };
    const safeThumb = safeWikiImage(json.thumbnail?.source || json.originalimage?.source);
    const safeHighRes = safeWikiImage(json.originalimage?.source || json.thumbnail?.source);
    const resolvedTitle = json.title || query;
    const galleryImages = await fetchWikiGalleryImages(host, resolvedTitle);
    return {
      query,
      lang,
      title: resolvedTitle,
      summary: json.extract || '',
      thumbnailUrl: safeThumb,
      highResUrl: safeHighRes,
      galleryImages,
      pageUrl: json.content_urls?.desktop?.page || null,
      attribution: 'Wikipedia / Wikimedia Commons (CC BY-SA)',
    };
  }

  const searchUrl = assertSafeWikiUrl(
    `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=1&format=json`
  );
  const sRes = await fetch(searchUrl.toString(), {
    headers: { 'User-Agent': 'RRB-NTPC-GK-Studio/1.0' },
  });
  if (sRes.ok) {
    const sJson = (await sRes.json()) as {
      query?: { search?: { title?: string }[] };
    };
    const hitTitle = sJson.query?.search?.[0]?.title;
    if (hitTitle) {
      const hitSlug = encodeURIComponent(hitTitle.replace(/\s+/g, '_'));
      const hitUrl = assertSafeWikiUrl(`https://${host}/api/rest_v1/page/summary/${hitSlug}`);
      const hRes = await fetch(hitUrl.toString(), {
        headers: { 'User-Agent': 'RRB-NTPC-GK-Studio/1.0', Accept: 'application/json' },
      });
      if (hRes.ok) {
        const json = (await hRes.json()) as {
          title?: string;
          extract?: string;
          thumbnail?: { source?: string };
          originalimage?: { source?: string };
          content_urls?: { desktop?: { page?: string } };
        };
        const safeThumb = safeWikiImage(json.thumbnail?.source || json.originalimage?.source);
        const safeHighRes = safeWikiImage(json.originalimage?.source || json.thumbnail?.source);
        const resolvedTitle = json.title || hitTitle;
        const galleryImages = await fetchWikiGalleryImages(host, resolvedTitle);
        return {
          query,
          lang,
          title: resolvedTitle,
          summary: json.extract || '',
          thumbnailUrl: safeThumb,
          highResUrl: safeHighRes,
          galleryImages,
          pageUrl: json.content_urls?.desktop?.page || null,
          attribution: 'Wikipedia / Wikimedia Commons (CC BY-SA)',
        };
      }
    }
  }
  return null;
}

function buildQuestionPrompt(body: {
  question: string;
  options: string[];
  answerLetter: string;
  answerText: string;
  topicTitle?: string;
  mode?: string;
  userMessage?: string;
}) {
  const optsText = (body.options || [])
    .map((o, i) => `${['A', 'B', 'C', 'D'][i]}. ${o}`)
    .join('\n');
  return [
    `Exam: RRB NTPC UG 2024/2025 General Awareness PYQ (Hindi + Bracketed English Technical Terms).`,
    body.topicTitle ? `Chapter: ${body.topicTitle}` : '',
    `Question: ${body.question}`,
    `Options:\n${optsText}`,
    `Official Answer Key: Option ${body.answerLetter} (${body.answerText})`,
    body.mode ? `Requested Mode: ${body.mode}` : '',
    body.userMessage ? `Student Question: ${body.userMessage}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Serve locally cached visual images in both dev and prod
  app.use('/visual-cache', express.static(VISUAL_CACHE_DIR, { maxAge: '30d' }));

  // 1. Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      model: GEMINI_MODEL,
      catalogCount: catalogList.length,
      service: 'rrb-ntpc-gk-mastery-studio',
      timestamp: new Date().toISOString(),
    });
  });

  // 1b. Persistent Visual Catalog DB Endpoint
  app.get('/api/visual-catalog', (_req: Request, res: Response) => {
    if (catalogList.length === 0) loadVisualCatalogFromDisk();
    res.json({
      count: catalogList.length,
      items: catalogList,
    });
  });

  // 2. DB-First Cache-Through Wikipedia & Wikimedia Commons Media Endpoint
  app.get('/api/wiki-media', async (req: Request, res: Response) => {
    try {
      const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : '';
      const lang: 'hi' | 'en' = req.query.lang === 'hi' ? 'hi' : 'en';
      const visualId =
        typeof req.query.visualId === 'string' ? req.query.visualId.trim() : undefined;

      if (!rawQuery || rawQuery.length > 140) {
        res.status(400).json({ error: 'Invalid query parameter (1..140 chars required).' });
        return;
      }

      // Layer 1: Check persistent visual_catalog.json + public/visual-cache/ FIRST (<5ms, 0 external calls)
      if (catalogList.length === 0) loadVisualCatalogFromDisk();
      const dbHit =
        (visualId && catalogById.get(visualId)) ||
        catalogByQuery.get(rawQuery.toLowerCase());

      if (dbHit) {
        const diskPath = dbHit.localAssetPath
          ? path.join(PUBLIC_DIR, dbHit.localAssetPath.replace(/^\/+/, ''))
          : null;
        const isStaleAttribution = Boolean(
          dbHit.attribution?.includes('Studio Raster Knowledge Plate') ||
            dbHit.attribution?.includes('Reference Book Plate')
        );
        const localOk = Boolean(
          diskPath &&
            !isStaleAttribution &&
            fs.existsSync(diskPath) &&
            fs.statSync(diskPath).size >= MIN_VISUAL_BYTES
        );
        if (localOk) {
          const summary =
            (lang === 'hi' ? dbHit.summaryHi : dbHit.summaryEn) ||
            dbHit.summaryEn ||
            dbHit.summaryHi ||
            '';
          res.json({
            query: rawQuery,
            lang,
            visualId: dbHit.visualId,
            cachedInDb: true,
            localAssetPath: dbHit.localAssetPath,
            title: dbHit.title || rawQuery,
            summary,
            thumbnailUrl: dbHit.localAssetPath,
            highResUrl: dbHit.localAssetPath,
            galleryImages: [{ url: dbHit.localAssetPath!, caption: dbHit.title }],
            pageUrl: dbHit.sourceUrl,
            attribution: dbHit.attribution || 'Wikipedia / Wikimedia Commons (CC BY-SA)',
          });
          return;
        }
      }

      // Layer 2: In-memory LRU check
      const cacheKey = `${lang}:${rawQuery.toLowerCase()}`;
      const hit = wikiCache.get(cacheKey);
      if (hit && hit.expiresAt > Date.now() && hit.data.localAssetPath) {
        wikiCache.delete(cacheKey);
        wikiCache.set(cacheKey, hit);
        res.json(hit.data);
        return;
      }

      // Layer 3: Cache miss — NASA -> Wikipedia 1600px -> Gemini Image Fallback
      let result = await fetchWikiSummary(rawQuery, lang);
      if ((!result || !result.thumbnailUrl || result.galleryImages.length === 0) && lang === 'hi') {
        const enFallback = await fetchWikiSummary(rawQuery, 'en');
        if (enFallback && (enFallback.thumbnailUrl || enFallback.galleryImages.length > 0 || !result)) {
          result = {
            ...enFallback,
            title: result?.title || enFallback.title,
            summary: result?.summary || enFallback.summary,
            thumbnailUrl: result?.thumbnailUrl || enFallback.thumbnailUrl,
            highResUrl: result?.highResUrl || enFallback.highResUrl,
            galleryImages:
              result?.galleryImages && result.galleryImages.length > 0
                ? result.galleryImages
                : enFallback.galleryImages,
          };
        }
      }

      const resolvedVisualId = visualId || `wiki_${slugifyId(rawQuery)}`;
      let localAssetPath: string | null = null;
      let resolvedAttribution = result?.attribution || 'Wikimedia Commons';

      if (SPACE_EARTH_QUERY_RE.test(rawQuery)) {
        const nasaUrl = await fetchNasaHdImage(rawQuery);
        if (nasaUrl) {
          localAssetPath = await downloadWikiAssetOnce(nasaUrl, resolvedVisualId);
          if (localAssetPath) resolvedAttribution = 'NASA Open Image Library (Public Domain)';
        }
      }

      if (!localAssetPath) {
        const candidateImg = result?.highResUrl || result?.thumbnailUrl || null;
        if (candidateImg) {
          localAssetPath = await downloadWikiAssetOnce(candidateImg, resolvedVisualId);
        }
      }

      if (!localAssetPath) {
        localAssetPath = await generateGeminiImageFallback(
          rawQuery,
          resolvedVisualId,
          result?.summary || ''
        );
        if (localAssetPath) resolvedAttribution = 'Studio AI Illustrated Visual Plate';
      }

      if (result || localAssetPath) {
        persistVisualCatalogRecord({
          visualId: resolvedVisualId,
          query: rawQuery,
          title: result?.title || rawQuery,
          localAssetPath,
          sourceUrl: result?.pageUrl || null,
          attribution: resolvedAttribution,
          summaryHi: lang === 'hi' ? result?.summary || '' : '',
          summaryEn: lang === 'en' ? result?.summary || '' : result?.summary || '',
          updatedAt: new Date().toISOString(),
        });
      }

      const payload = result
        ? {
            ...result,
            attribution: resolvedAttribution,
            visualId: resolvedVisualId,
            cachedInDb: Boolean(localAssetPath),
            localAssetPath,
            thumbnailUrl: localAssetPath || result.thumbnailUrl,
            highResUrl: localAssetPath || result.highResUrl,
            galleryImages:
              localAssetPath && result.galleryImages.length === 0
                ? [{ url: localAssetPath, caption: result.title }]
                : result.galleryImages,
          }
        : {
            query: rawQuery,
            lang,
            visualId: resolvedVisualId,
            cachedInDb: false,
            localAssetPath: null,
            title: rawQuery,
            summary: 'Verified visual summary will appear here once Wikimedia article resolves.',
            thumbnailUrl: null,
            highResUrl: null,
            galleryImages: [],
            pageUrl: null,
            attribution: 'Wikimedia Commons',
          };

      if (wikiCache.size >= WIKI_CACHE_MAX) {
        const oldestKey = wikiCache.keys().next().value;
        if (oldestKey) wikiCache.delete(oldestKey);
      }
      wikiCache.set(cacheKey, {
        expiresAt: Date.now() + 6 * 60 * 60 * 1000,
        data: payload,
      });

      res.json(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Wikimedia lookup failed';
      res.status(502).json({ error: message });
    }
  });

  // 3. Question-specific 4-part structured solver ("1 PYQ = 4 Facts", Multimodal + LRU Cached)
  app.post('/api/gemini/solve-question', async (req: Request, res: Response) => {
    try {
      const { question, options, answerLetter, answerText, topicTitle, questionImages } =
        req.body || {};
      if (
        typeof question !== 'string' ||
        !question.trim() ||
        !Array.isArray(options) ||
        options.length !== 4
      ) {
        res.status(400).json({ error: 'Valid question and 4 options are required.' });
        return;
      }

      const normOptions = options.map((o) =>
        typeof o === 'string' ? o : String((o as { text?: string })?.text || '')
      );
      const imageRefs: string[] = [
        ...(Array.isArray(questionImages) ? questionImages : []),
        ...options.flatMap((o) =>
          typeof o === 'object' && o && Array.isArray((o as { images?: string[] }).images)
            ? (o as { images: string[] }).images
            : []
        ),
      ];

      const cacheKey = makeGeminiCacheKey('solve-question', {
        question,
        normOptions,
        answerLetter,
        imageRefs,
      });
      const cached = getGeminiCache(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ai = getGeminiClient();
      const prompt = buildQuestionPrompt({
        question,
        options: normOptions,
        answerLetter: String(answerLetter || 'A'),
        answerText: String(answerText || normOptions[0] || ''),
        topicTitle: typeof topicTitle === 'string' ? topicTitle : undefined,
      });
      const contents = buildMultimodalContents(prompt, imageRefs);

      const response = await withTimeoutAndRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction:
              'You are a top RRB NTPC Hindi GK/GS mentor teaching a beginner from absolute zero. Answer strictly in clean Unicode Devanagari Hindi with important technical English keywords in parentheses. Use **bold** for key anchors and [[num/den]] for fractions (NEVER use LaTeX $ symbols). Keep explanations ultra-crisp, concrete to THIS exact question and its 4 exact options, zero generic filler.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                memoryHook: {
                  type: Type.STRING,
                  description:
                    '2-3 line mnemonic, acronym, or visual hook specific to this question answer.',
                },
                storyBreakdown: {
                  type: Type.STRING,
                  description: 'Concise beginner zero-level Who/When/Where/Why point breakdown.',
                },
                whyNotOthers: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'Exactly 4 concise lines explaining Option A, Option B, Option C, Option D facts specifically.',
                },
                connectedRule: {
                  type: Type.STRING,
                  description: '1-2 line underlying chronology, constitutional article, or static rule.',
                },
              },
              required: ['memoryHook', 'storyBreakdown', 'whyNotOthers', 'connectedRule'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text || '{}').trim()) as {
        memoryHook?: string;
        storyBreakdown?: string;
        whyNotOthers?: string[];
        connectedRule?: string;
      };
      const whyList = Array.isArray(parsed.whyNotOthers) ? parsed.whyNotOthers.slice(0, 4) : [];
      while (whyList.length < 4) {
        const idx = whyList.length;
        whyList.push(`${['A', 'B', 'C', 'D'][idx]}: ${normOptions[idx] || ''}`);
      }

      const payload = {
        verifiedFact: true,
        memoryHook: parsed.memoryHook || '',
        storyBreakdown: parsed.storyBreakdown || '',
        whyNotOthers: whyList,
        connectedRule: parsed.connectedRule || '',
      };
      setGeminiCache(cacheKey, payload);
      res.json(payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini solve-question failed';
      res.status(500).json({ error: msg });
    }
  });

  // 4. Question Chat (SSE Streaming, Multimodal + LRU Cached)
  app.post('/api/gemini/question-chat-stream', async (req: Request, res: Response) => {
    try {
      const {
        question,
        options,
        answerLetter,
        answerText,
        topicTitle,
        mode,
        userMessage,
        questionImages,
      } = req.body || {};
      if (typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Question text is required.' });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      const normOptions = Array.isArray(options)
        ? options.map((o) => (typeof o === 'string' ? o : String((o as { text?: string })?.text || '')))
        : [];
      const imageRefs: string[] = Array.isArray(questionImages) ? questionImages : [];

      const cacheKey = makeGeminiCacheKey('question-chat', {
        question,
        normOptions,
        answerLetter,
        mode,
        userMessage,
        imageRefs,
      });
      const cached = getGeminiCache<{ reply: string }>(cacheKey);
      if (cached?.reply) {
        res.write(`data: ${JSON.stringify({ chunk: cached.reply })}\n\n`);
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
        return;
      }

      const ai = getGeminiClient();
      const prompt = buildQuestionPrompt({
        question,
        options: normOptions,
        answerLetter: String(answerLetter || ''),
        answerText: String(answerText || ''),
        topicTitle: typeof topicTitle === 'string' ? topicTitle : undefined,
        mode: typeof mode === 'string' ? mode : 'memory_hook',
        userMessage: typeof userMessage === 'string' ? userMessage : undefined,
      });
      const contents = buildMultimodalContents(prompt, imageRefs);

      const stream = await withTimeoutAndRetry(() =>
        ai.models.generateContentStream({
          model: GEMINI_MODEL,
          contents,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction:
              'You are a zero-to-hero RRB NTPC Hindi GK/GS tutor. Respond in crisp, easy-to-memorize Hindi Devanagari + English bracketed terms. Keep output compact with bullet anchors (🔹), **bold** terms, and [[num/den]] fractions (NO LaTeX $). Every wrong option must get a specific 1-line verified GK fact when explaining alternatives.',
          },
        })
      );

      let fullReply = '';
      for await (const chunk of stream) {
        const text = chunk.text || '';
        if (text) {
          fullReply += text;
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }
      if (fullReply.trim()) {
        setGeminiCache(cacheKey, { reply: fullReply });
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini stream failed';
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
    }
  });

  // 5. Question Chat (Non-Streaming fallback, Multimodal + LRU Cached)
  app.post('/api/gemini/question-chat', async (req: Request, res: Response) => {
    try {
      const {
        question,
        options,
        answerLetter,
        answerText,
        topicTitle,
        mode,
        userMessage,
        questionImages,
      } = req.body || {};
      if (typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Question text is required.' });
        return;
      }

      const normOptions = Array.isArray(options)
        ? options.map((o) => (typeof o === 'string' ? o : String((o as { text?: string })?.text || '')))
        : [];
      const imageRefs: string[] = Array.isArray(questionImages) ? questionImages : [];

      const cacheKey = makeGeminiCacheKey('question-chat', {
        question,
        normOptions,
        answerLetter,
        mode,
        userMessage,
        imageRefs,
      });
      const cached = getGeminiCache<{ reply: string }>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ai = getGeminiClient();
      const prompt = buildQuestionPrompt({
        question,
        options: normOptions,
        answerLetter: String(answerLetter || ''),
        answerText: String(answerText || ''),
        topicTitle: typeof topicTitle === 'string' ? topicTitle : undefined,
        mode: typeof mode === 'string' ? mode : 'custom',
        userMessage: typeof userMessage === 'string' ? userMessage : undefined,
      });
      const contents = buildMultimodalContents(prompt, imageRefs);

      const response = await withTimeoutAndRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction:
              'You are a zero-to-hero RRB NTPC Hindi GK/GS tutor. Reply concisely in Hindi Devanagari + English bracketed terms using **bold** anchors and NO LaTeX.',
          },
        })
      );

      const payload = { reply: response.text || '' };
      if (payload.reply.trim()) setGeminiCache(cacheKey, payload);
      res.json(payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini chat failed';
      res.status(500).json({ error: msg });
    }
  });

  // 6. Batch Weakness Diagnostics Analysis (Confusion pairs + Per-Question Diagnostics)
  app.post('/api/gemini/analyze-attempts', async (req: Request, res: Response) => {
    try {
      const { wrongItems, attempts } = req.body || {};
      const inputList = Array.isArray(attempts) && attempts.length > 0 ? attempts : wrongItems;
      if (!Array.isArray(inputList) || inputList.length === 0) {
        res.status(400).json({ error: 'wrongItems or attempts array is required.' });
        return;
      }

      const bounded = inputList.slice(0, 12);
      const cacheKey = makeGeminiCacheKey('analyze-attempts', bounded);
      const cached = getGeminiCache(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Analyze these RRB NTPC GA PYQ attempts by a beginner. Detect (1) exact fact-confusion pairs + 1-line memory fixes, AND (2) structured per-question micro-concept diagnosis cards:\n\n${JSON.stringify(
        bounded
      )}`;

      const response = await withTimeoutAndRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction:
              'Analyze student GK/GS attempts in crisp Hindi Devanagari + English brackets (no LaTeX $). Produce 3-6 confusion pairs AND concise per-question diagnosis cards identifying microConcept, testedSkill, status (weak/needs_review/strong), diagnosis, rootCause, and actionableFix.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                confusions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      pair: {
                        type: Type.STRING,
                        description:
                          'What facts are being confused (e.g. Governor Art 213 vs President Art 123)',
                      },
                      fix: {
                        type: Type.STRING,
                        description: '1-line unforgettable memory trick in Hindi + English.',
                      },
                      topicId: { type: Type.STRING },
                    },
                    required: ['pair', 'fix'],
                  },
                },
                diagnostics: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      questionId: { type: Type.STRING },
                      microConcept: { type: Type.STRING },
                      testedSkill: { type: Type.STRING },
                      status: { type: Type.STRING, enum: ['weak', 'strong', 'needs_review'] },
                      diagnosis: { type: Type.STRING },
                      rootCause: { type: Type.STRING },
                      actionableFix: { type: Type.STRING },
                    },
                    required: [
                      'questionId',
                      'microConcept',
                      'testedSkill',
                      'status',
                      'diagnosis',
                      'rootCause',
                      'actionableFix',
                    ],
                  },
                },
              },
              required: ['confusions', 'diagnostics'],
            },
          },
        })
      );

      const parsed = JSON.parse(
        (response.text || '{"confusions":[],"diagnostics":[]}').trim()
      ) as {
        confusions?: { pair: string; fix: string; topicId?: string }[];
        diagnostics?: {
          questionId: string;
          microConcept: string;
          testedSkill: string;
          status: 'weak' | 'strong' | 'needs_review';
          diagnosis: string;
          rootCause: string;
          actionableFix: string;
        }[];
      };
      const payload = {
        confusions: parsed.confusions || [],
        diagnostics: parsed.diagnostics || [],
      };
      setGeminiCache(cacheKey, payload);
      res.json(payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Diagnosis failed';
      res.status(500).json({ error: msg });
    }
  });

  // 7. Visual Atlas Live Gemini Tutor (SSE Streaming + Multimodal)
  app.post('/api/gemini/visual-tutor-stream', async (req: Request, res: Response) => {
    try {
      const { visualTitle, visualContext, userMessage, mode, visualAssetPath } = req.body || {};
      if (typeof visualTitle !== 'string' || !visualTitle.trim()) {
        res.status(400).json({ error: 'visualTitle is required.' });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      const cacheKey = makeGeminiCacheKey('visual-tutor', {
        visualTitle,
        visualContext,
        userMessage,
        mode,
        visualAssetPath,
      });
      const cached = getGeminiCache<{ reply: string }>(cacheKey);
      if (cached?.reply) {
        res.write(`data: ${JSON.stringify({ chunk: cached.reply })}\n\n`);
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
        return;
      }

      const ai = getGeminiClient();
      const prompt = [
        `Visual Atlas Item: ${visualTitle}`,
        typeof visualContext === 'string' && visualContext ? `Atlas Context:\n${visualContext}` : '',
        typeof mode === 'string' && mode ? `Focus Mode: ${mode}` : '',
        typeof userMessage === 'string' && userMessage
          ? `Student Question: ${userMessage}`
          : 'Explain the top 4 RRB NTPC UG exam facts & an unforgettable memory trick about this visual.',
      ]
        .filter(Boolean)
        .join('\n\n');
      const contents = buildMultimodalContents(prompt, [visualAssetPath]);

      const stream = await withTimeoutAndRetry(() =>
        ai.models.generateContentStream({
          model: GEMINI_MODEL,
          contents,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction:
              'You are an expert RRB NTPC UG 2026 Visual GK/GS Atlas mentor. Answer in crisp, beginner-friendly Unicode Devanagari Hindi with important English technical terms in parentheses. Use 🔹 bullet points, **bold** anchors, and NO LaTeX $ symbols. Connect spatial location/structure directly to exam traps and memory hooks.',
          },
        })
      );

      let fullReply = '';
      for await (const chunk of stream) {
        const text = chunk.text || '';
        if (text) {
          fullReply += text;
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }
      if (fullReply.trim()) setGeminiCache(cacheKey, { reply: fullReply });
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Visual tutor failed';
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
    }
  });

  // Dev Vite middleware vs Prod static dist/
  if (!IS_PROD) {
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(
        'export function createHotContext(){return{accept(){},prune(){},dispose(){},decline(){},invalidate(){},on(){},send(){}}}export function updateStyle(id,css){let s=document.querySelector(`style[data-vite-dev-id="${id}"]`);if(!s){s=document.createElement("style");s.setAttribute("data-vite-dev-id",id);document.head.appendChild(s)}s.textContent=css}export function removeStyle(id){const s=document.querySelector(`style[data-vite-dev-id="${id}"]`);if(s)s.remove()}export function injectQuery(u){return u}'
      );
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `RRB NTPC GK Mastery Studio server running on http://0.0.0.0:${PORT} (${IS_PROD ? 'prod' : 'dev'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
