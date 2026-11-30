import fs from 'fs';
import path from 'path';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

const INVENTORY_PATH = path.resolve(process.cwd(), 'scripts/pdf_inventory.json');
const OUT_DIR = path.resolve(process.cwd(), 'scripts/book_extracts');

function reconstructLinesFromItems(items) {
  const rows = [];
  for (const it of items) {
    if (!it || typeof it.str !== 'string') continue;
    const str = it.str;
    if (!str) continue;
    const x = it.transform?.[4] ?? 0;
    const y = it.transform?.[5] ?? 0;
    const w = it.width ?? 0;
    const h = Math.abs(it.transform?.[3] ?? it.height ?? 10) || 10;

    let row = rows.find((r) => Math.abs(r.y - y) <= Math.max(3, h * 0.35));
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ x, w, h, str });
  }

  rows.sort((a, b) => b.y - a.y);
  const lines = [];
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    let prevEnd = null;
    for (const seg of row.items) {
      const txt = seg.str;
      if (prevEnd !== null) {
        const gap = seg.x - prevEnd;
        const threshold = Math.max(1.8, seg.h * 0.22);
        if (gap > threshold && !line.endsWith(' ') && !txt.startsWith(' ')) {
          line += ' ';
        }
      }
      line += txt;
      prevEnd = seg.x + seg.w;
    }
    const cleaned = line
      .replace(/Tg\s*:\s*https:\/\/t\.me\/\S+/gi, '')
      .replace(/Youtube\s*:\s*The\s*Repeaters\s*official/gi, '')
      .replace(/Telegram\s*:\s*The\s*Repeaters\s*official/gi, '')
      .replace(/Test\s*RanKING/gi, '')
      .replace(/For\s+All\s+One\s+Day\s+Exams/gi, '')
      .replace(/Click\s+on/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned) lines.push(cleaned);
  }
  return lines;
}

function fixBrokenDevanagariSpacing(text) {
  return text
    .replace(/([\u0900-\u097F])\s+([\u093E-\u094D\u0901-\u0903\u093C\u0962\u0963])/g, '$1$2')
    .replace(/(\u094D)\s+([\u0915-\u0939\u0958-\u095F])/g, '$1$2')
    .normalize('NFC');
}

function isCleanUnicodeLine(line) {
  if (!line || line.length < 3) return false;
  // Detect PUA or IPA/Cyrillic/Latin-Extended legacy KrutiDev-unicode remap artifacts
  for (let i = 0; i < line.length; i++) {
    const c = line.charCodeAt(i);
    if ((c >= 0xe000 && c <= 0xf8ff) || (c >= 0x0180 && c <= 0x05ff) || c === 0xfffd) {
      return false;
    }
  }
  return true;
}

async function extractOneBook(book) {
  const outPath = path.join(OUT_DIR, `${book.id}.json`);
  if (fs.existsSync(outPath) && !process.argv.includes('--force')) {
    try {
      const existing = JSON.parse(fs.readFileSync(outPath, 'utf-8'));
      if (existing.pages && existing.pages.length === book.pages) {
        return { id: book.id, status: 'cached', pages: existing.pages.length };
      }
    } catch {
      // re-extract corrupt cache
    }
  }

  const data = new Uint8Array(fs.readFileSync(book.relPath));
  const loadingTask = pdfjs.getDocument({ data, verbosity: 0, disableFontFace: true });
  const doc = await loadingTask.promise;
  const pages = [];

  try {
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      try {
        const tc = await page.getTextContent();
        const rawLines = reconstructLinesFromItems(tc.items).map(fixBrokenDevanagariSpacing);
        const cleanLines = rawLines.filter(isCleanUnicodeLine);

        const joined = rawLines.join('\n');
        let pua = 0;
        for (const ch of joined) {
          const c = ch.charCodeAt(0);
          if ((c >= 0xe000 && c <= 0xf8ff) || (c >= 0x0180 && c <= 0x05ff)) pua++;
        }

        const opList = await page.getOperatorList().catch(() => null);
        let imageOps = 0;
        if (opList?.fnArray) {
          for (const fn of opList.fnArray) {
            if (fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintInlineImageXObject) {
              imageOps++;
            }
          }
        }

        pages.push({
          page: p,
          lines: rawLines,
          cleanLines,
          puaCount: pua,
          imageCount: imageOps,
        });
      } finally {
        page.cleanup();
      }
    }
  } finally {
    if (typeof doc.destroy === 'function') {
      await doc.destroy();
    } else if (typeof loadingTask.destroy === 'function') {
      await loadingTask.destroy();
    }
  }

  const payload = {
    id: book.id,
    filename: book.filename,
    title: book.title,
    subject: book.subject,
    pageCount: doc.numPages,
    cleanPages: pages.filter((x) => x.puaCount === 0).length,
    pagesWithImages: pages.filter((x) => x.imageCount > 0).length,
    extractedAt: new Date().toISOString(),
    pages,
  };
  fs.writeFileSync(outPath, JSON.stringify(payload), 'utf-8');
  return {
    id: book.id,
    status: 'extracted',
    pages: doc.numPages,
    cleanPages: payload.cleanPages,
    pagesWithImages: payload.pagesWithImages,
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const inventory = JSON.parse(fs.readFileSync(INVENTORY_PATH, 'utf-8'));
  const books = inventory.filter((x) => x.role === 'book');

  const batchArg = process.argv.find((a) => a.startsWith('--book='));
  const targetBooks = batchArg
    ? books.filter((b) => batchArg.split('=')[1].split(',').includes(b.id))
    : books;

  for (const book of targetBooks) {
    const res = await extractOneBook(book);
    console.log(JSON.stringify(res));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
