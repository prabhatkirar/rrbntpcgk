const DATASET_CACHE = 'gk-dataset-cache-v6';
const MEDIA_CACHE = 'gk-wiki-media-v6';

export async function fetchWithCacheJson<T>(url: string): Promise<T> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(DATASET_CACHE);
      const cached = await cache.match(url);
      if (cached && !navigator.onLine) {
        return (await cached.json()) as T;
      }
      try {
        const res = await fetch(url);
        if (res.ok) {
          void cache.put(url, res.clone());
          return (await res.json()) as T;
        }
      } catch {
        if (cached) {
          return (await cached.json()) as T;
        }
      }
      if (cached) {
        return (await cached.json()) as T;
      }
    } catch {
      // Fallback to direct fetch
    }
  }
  const direct = await fetch(url);
  if (!direct.ok) {
    throw new Error(`Failed to fetch ${url} (${direct.status})`);
  }
  return (await direct.json()) as T;
}

export function prewarmOfflineAssets(urls: string[]): void {
  if (typeof window === 'undefined' || typeof caches === 'undefined') return;
  const run = async () => {
    try {
      const cache = await caches.open(DATASET_CACHE);
      for (const url of urls) {
        const hit = await cache.match(url);
        if (!hit) {
          const res = await fetch(url);
          if (res.ok) await cache.put(url, res);
        }
      }
    } catch {
      // Silent prewarm fail when offline
    }
  };
  const win = window as unknown as { requestIdleCallback?: (cb: () => void) => void };
  if (win.requestIdleCallback) {
    win.requestIdleCallback(() => void run());
  } else {
    window.setTimeout(() => void run(), 1500);
  }
}

export interface WikiGalleryImage {
  url: string;
  caption?: string;
}

export interface VisualCatalogRecord {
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

export interface WikiMediaResult {
  query: string;
  lang: string;
  visualId?: string;
  cachedInDb?: boolean;
  localAssetPath?: string | null;
  title: string;
  summary: string;
  thumbnailUrl: string | null;
  highResUrl?: string | null;
  galleryImages?: WikiGalleryImage[];
  pageUrl: string | null;
  attribution: string;
  offlineFallback?: boolean;
}

let catalogMemoryPromise: Promise<Record<string, VisualCatalogRecord>> | null = null;

export async function fetchVisualCatalogCached(): Promise<Record<string, VisualCatalogRecord>> {
  if (!catalogMemoryPromise) {
    catalogMemoryPromise = (async () => {
      try {
        const list = await fetchWithCacheJson<VisualCatalogRecord[]>('/data/visual_catalog.json');
        const map: Record<string, VisualCatalogRecord> = {};
        if (Array.isArray(list)) {
          for (const item of list) {
            if (item?.visualId) map[item.visualId] = item;
            if (item?.query) map[`q:${item.query.trim().toLowerCase()}`] = item;
          }
        }
        return map;
      } catch {
        return {};
      }
    })();
  }
  return catalogMemoryPromise;
}

function buildWikiMediaUrl(query: string, lang: 'hi' | 'en', visualId?: string): string {
  const params = new URLSearchParams({ query, lang });
  if (visualId) params.set('visualId', visualId);
  return `/api/wiki-media?${params.toString()}`;
}

async function cacheImageUrl(cache: Cache, imgUrl: string): Promise<void> {
  try {
    const isSameOrigin = imgUrl.startsWith('/') || imgUrl.startsWith(window.location.origin);
    const res = await fetch(imgUrl, isSameOrigin ? undefined : { mode: 'no-cors' });
    if (res.ok || res.type === 'opaque') {
      await cache.put(imgUrl, res);
    }
  } catch {
    // ignore
  }
}

export async function isWikiMediaCached(
  query: string,
  lang: 'hi' | 'en' = 'en',
  visualId?: string
): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(MEDIA_CACHE);
    const url = buildWikiMediaUrl(query, lang, visualId);
    const hit = await cache.match(url);
    if (hit) return true;
    const cat = await fetchVisualCatalogCached();
    const entry = (visualId && cat[visualId]) || cat[`q:${query.trim().toLowerCase()}`];
    return Boolean(entry?.localAssetPath);
  } catch {
    return false;
  }
}

export async function fetchWikiMediaCached(
  query: string,
  lang: 'hi' | 'en' = 'en',
  visualId?: string
): Promise<WikiMediaResult> {
  const url = buildWikiMediaUrl(query, lang, visualId);
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MEDIA_CACHE);
      const cached = await cache.match(url);
      if (cached) {
        const data = (await cached.json()) as WikiMediaResult;
        if (navigator.onLine && data.thumbnailUrl) {
          void cacheImageUrl(cache, data.thumbnailUrl);
        }
        return data;
      }
      if (!navigator.onLine) {
        const cat = await fetchVisualCatalogCached();
        const entry = (visualId && cat[visualId]) || cat[`q:${query.trim().toLowerCase()}`];
        if (entry) {
          return {
            query,
            lang,
            visualId: entry.visualId,
            cachedInDb: true,
            localAssetPath: entry.localAssetPath,
            title: entry.title || query,
            summary: (lang === 'hi' ? entry.summaryHi : entry.summaryEn) || entry.summaryEn || entry.summaryHi || '',
            thumbnailUrl: entry.localAssetPath,
            highResUrl: entry.localAssetPath,
            galleryImages: entry.localAssetPath ? [{ url: entry.localAssetPath, caption: entry.title }] : [],
            pageUrl: entry.sourceUrl,
            attribution: entry.attribution || 'Wikimedia Commons',
          };
        }
        return {
          query,
          lang,
          title: query,
          summary: 'Offline mode active — connect briefly to cache this Wikimedia photograph.',
          thumbnailUrl: null,
          highResUrl: null,
          galleryImages: [],
          pageUrl: null,
          attribution: 'Wikimedia Commons',
          offlineFallback: true,
        };
      }
      const res = await fetch(url);
      if (res.ok) {
        const clone = res.clone();
        const data = (await res.json()) as WikiMediaResult;
        void cache.put(url, clone);
        if (data.thumbnailUrl) {
          void cacheImageUrl(cache, data.thumbnailUrl);
        }
        if (data.highResUrl && data.highResUrl !== data.thumbnailUrl) {
          void cacheImageUrl(cache, data.highResUrl);
        }
        return data;
      }
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch(url);
    if (res.ok) return (await res.json()) as WikiMediaResult;
  } catch {
    // ignore
  }
  return {
    query,
    lang,
    title: query,
    summary: 'Visual preview offline/unavailable — connect briefly to load Wikimedia plate or explore offline 3D Globe & GeoJSON Maps.',
    thumbnailUrl: null,
    highResUrl: null,
    galleryImages: [],
    pageUrl: null,
    attribution: 'Wikimedia Commons',
    offlineFallback: true,
  };
}

export async function downloadChapterVisualsOffline(
  queries: string[],
  lang: 'hi' | 'en' = 'hi',
  onProgress?: (done: number, total: number) => void
): Promise<number> {
  const uniq = Array.from(new Set(queries.filter(Boolean)));
  let count = 0;
  prewarmOfflineAssets([
    '/atlas/world-countries.geojson',
    '/atlas/india-states.geojson',
    '/atlas/india-rivers.geojson',
    '/atlas/tectonic-plates.geojson',
    '/atlas/earth_albedo.jpg',
    '/atlas/earth_bump.jpg',
    '/atlas/maplibre-gl-worker.js',
    '/data/visual_catalog.json',
  ]);

  for (let i = 0; i < uniq.length; i++) {
    const res = await fetchWikiMediaCached(uniq[i], lang);
    if (res.thumbnailUrl || res.summary) count++;
    onProgress?.(i + 1, uniq.length);
  }
  return count;
}

