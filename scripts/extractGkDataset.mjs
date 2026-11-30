import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { PNG } from 'pngjs';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

const PDF_2025 = 'public/assets/aistudio/RRB-NTPC-UG-2025-HI-GA-GK_9e657770.pdf';
const PDF_2024 = 'public/assets/aistudio/RRB-NTPC-UG-CBT1-HI-General-Awareness_b7ec6ecb.pdf';

const MAP_2025_FC = {
  // pre-base i-matra variants
  'e04c': '\uE901',
  'e073': '\uE901',
  'e074': '\uE901',
  'e086': '\uE901',
  'e089': '\uE901',
  'e0f3': '\uE901',
  'e0f4': '\uE901',
  'e0f5': '\uE901',
  'e0f7': '\uE901',
  'e0f9': '\uE901',
  'e0fb': '\uE901',
  'e0fd': '\uE901',
  'e0fe': '\uE901',
  // pre-base i + anusvara
  'e0f1': '\uE902',
  'e0f2': '\uE902',
  'e0fa': '\uE902',
  // pre-base i + reph
  'e087': '\uE903',
  'e088': '\uE903',
  'e08a': '\uE903',
  'e0fc': '\uE903',
  // post-base matras & conjuncts
  'e04d': 'ें',
  'e04e': '\uE907', // reph + e
  'e04f': '\uE908', // reph + en
  'e050': 'ैं',
  'e052': '्च',
  'e053': '\uE904', // reph र्
  'e054': 'ां',
  'e055': '्र',
  'e075': 'ff',
  'e076': 'fi',
  'e077': 'fl',
  'e078': 'ffi',
  'e079': 'ffl',
  'e08d': 'ीं',
  'e08e': '\uE909', // reph + ii
  'e090': 'ी',
  'e092': '\uE904',
  'e093': 'ी',
  'e094': 'ू',
  'e09f': 'फ्र',
  'e0a5': 'ह्र',
  'e0a6': 'शृं',
  'e0a9': 'क्ल',
  'e0b1': 'क्र',
  'e0b2': 'ट्ठ',
  'e0b9': 'द्ध',
  'e0ba': 'द्घ',
  'e0c2': 'द्व',
  'e0c5': 'फ्ल',
  'e0c9': 'श्ल',
  'e0d2': 'ह्व',
  'e0db': 'थ्र',
  'e0df': 'ों',
  'e0e0': '\uE905', // reph + o
  'e0e1': '\uE906', // reph + on
  'e0e2': 'ौं',
};

const MAP_2024_GID = {
  'g5E2': ':',
  'g5BF': '-',
  'g5C0': '/',
  'g5A6': '(',
  'g5A7': ')',
  'g5A8': '[',
  'g5A9': ']',
  'g5AC': '–',
  'g5F9': '>',
  'g5FA': '<',
  'g5FD': '=',
  'g5FF': '⁻',
  'g600': '⁻',
  'g601': '×',
  'g725': '→',
  'g550': '?',
  'g551': '।',
  'g552': '।',
  'g553': '।',
  'g560': ' ',
  'g136': 'फ्र',
  'g1BA': 'द्घ',
  'g1C4': 'ध',
  'g1CA': 'श्च',
  'g1F7': '\uE904', // reph र्
  'g1F9': '्र',
  'g1FA': 'ं',
  'g1FB': '\uE90C', // reph + ं (e.g. पूर्वांचल)
  'g1FD': 'ें',     // 'में', 'जिनमें', plus 'ाें' -> 'ों' ('चित्रों', 'घोड़ों')
  'g1FF': '\uE904', // reph र्
  'g200': '\uE90A', // reph + ें/ं
  'g202': 'ैं',     // 'हैं', 'कैंसर'
  'g29E': '़',
  'g2A8': '्ठ',
  'g2A9': '्र',
  'g2BB': 'ू',
  'gEB': 'घ',
  'g275': 'ी',
  'g276': 'ी',
  'g277': 'ी',
  'g278': 'ीं',
  'g27B': 'ी',
  'g280': '\uE909',
  'g283': '\uE909',
};

function resolve2024Gid(gid, width) {
  if (MAP_2024_GID[gid]) return MAP_2024_GID[gid];
  if (gid === 'g2F7') return '\uE90B';
  const hex = parseInt(gid.slice(1), 16);
  if (hex >= 0x21B && hex <= 0x228) return '\uE901';
  if (hex >= 0x229 && hex <= 0x238) return '\uE902';
  if (hex >= 0x248 && hex <= 0x25E) return '\uE903';
  if (width >= 260 && width <= 270) return '\uE901';
  if (width === 0) return 'ं';
  return '';
}

function resolve2025Glyph(g) {
  if (g.unicode && g.unicode !== '\u0000' && g.unicode.charCodeAt(0) < 0xE000) {
    if (g.unicode === '\uFB00') return 'ff';
    if (g.unicode === '\uFB01') return 'fi';
    if (g.unicode === '\uFB02') return 'fl';
    if (g.unicode === '\uFB03') return 'ffi';
    if (g.unicode === '\uFB04') return 'ffl';
    return g.unicode;
  }
  const fc = g.fontChar ? [...g.fontChar].map(c => c.charCodeAt(0).toString(16)).join(',') : '';
  if (MAP_2025_FC[fc]) return MAP_2025_FC[fc];
  if (g.unicode) {
    const code = g.unicode.charCodeAt(0);
    if (code === 0xE081) return '(';
    if (code === 0xE082) return ')';
    if (code === 0xE088) return '-';
    if (code === 0xE092) return ':';
  }
  if (Math.round(g.width) === 266 || Math.round(g.width) === 260) return '\uE901';
  if (Math.round(g.width) === 0) return 'ं';
  return '';
}

function resolve2024Glyph(g) {
  if (g.unicode && g.unicode !== '\u0000') {
    const c = g.unicode.charCodeAt(0);
    if (c < 0xE000) {
      if (g.unicode === '\uFB00') return 'ff';
      if (g.unicode === '\uFB01') return 'fi';
      if (g.unicode === '\uFB02') return 'fl';
      if (g.unicode === '\uFB03') return 'ffi';
      if (g.unicode === '\uFB04') return 'ffl';
      return g.unicode;
    }
    if (c === 0xE081) return '(';
    if (c === 0xE082) return ')';
    if (c === 0xE088) return '-';
    if (c === 0xE092) return ':';
  }
  return resolve2024Gid(g.operatorListId || '', Math.round(g.width || 0));
}

export function normalizeDevanagariTokens(raw) {
  if (!raw) return '';
  let s = raw
    .replace(/\uE081/g, '(')
    .replace(/\uE082/g, ')')
    .replace(/\uE088/g, '-')
    .replace(/\uE092/g, ':')
    // Normalize 2024 PDF 'ाें' -> 'ों', 'ाैं' -> 'ौं' before cluster loop
    .replace(/ाें/g, 'ों')
    .replace(/ाैं/g, 'ौं')
    .replace(/ा\uE90A/g, '\uE906') // ा + (reph+ं) -> (reph+ों) e.g. पदार्थों
    // Fix punctuation placed before trailing matra/anusvara (ह?ै -> है?, ह,ै -> है,)
    .replace(/([\u0905-\u0939\u0958-\u095F][\u093C]?)([,?।.;:])([\u093E-\u094D\u0902\u0901\u0903]+)/g, '$1$3$2')
    // Visual pre-base literal ि (U+093F) occurring at word start or after space/matra/punct before a consonant
    .replace(/(^|[\s(\["'\-\u093E-\u094C\u0902\u0901\u0903,.;:?!।])\u093F(?=[\u0915-\u0939\u0958-\u095F])/g, '$1\uE901');

  const out = [];
  const arr = [...s];
  let i = 0;

  const isDevaConsonant = (ch) => {
    if (!ch) return false;
    const c = ch.charCodeAt(0);
    return (c >= 0x0915 && c <= 0x0939) || (c >= 0x0958 && c <= 0x095F);
  };

  function readCluster(idx) {
    let end = idx;
    if (!isDevaConsonant(arr[end])) return { cluster: arr[end] || '', next: idx + 1 };
    end++;
    while (end < arr.length) {
      if (arr[end] === '\u093C') { end++; continue; }
      if (arr[end] === '\u094D' && end + 1 < arr.length && isDevaConsonant(arr[end + 1])) {
        end += 2;
        continue;
      }
      break;
    }
    return { cluster: arr.slice(idx, end).join(''), next: end };
  }

  let pendingIMode = null;
  while (i < arr.length) {
    const ch = arr[i];
    if (ch === '\uE901' || ch === '\uE902' || ch === '\uE903') {
      const mode = ch === '\uE901' ? 'plain' : ch === '\uE902' ? 'anusvara' : 'reph';
      if (i + 1 < arr.length && isDevaConsonant(arr[i + 1])) {
        const { cluster, next } = readCluster(i + 1);
        i = next;
        let hasAnusvara = mode === 'anusvara';
        let hasReph = mode === 'reph';
        if (i < arr.length && arr[i] === '\uE90B') {
          if (mode === 'anusvara') hasAnusvara = true;
          else if (mode === 'reph') hasReph = true;
          i++;
        }
        if (hasReph) out.push('र्');
        out.push(cluster);
        out.push('ि');
        if (hasAnusvara) out.push('ं');
      } else {
        pendingIMode = mode;
        i++;
      }
      continue;
    }

    if (ch === '\uE90B') {
      out.push('ं');
      i++;
      continue;
    }

    if (ch >= '\uE904' && ch <= '\uE90A' || ch === '\uE90C') {
      const isTrailingMark = (t) => /^[ािीुूृेैोौंःँ\u093C]+$/.test(t);
      let insertPos = out.length;
      while (insertPos > 0 && isTrailingMark(out[insertPos - 1])) insertPos--;
      if (insertPos > 0) insertPos--;
      while (insertPos > 0 && out[insertPos - 1].endsWith('\u094D')) insertPos--;
      out.splice(insertPos, 0, 'र्');
      if (ch === '\uE905') out.push('ो');
      else if (ch === '\uE906') out.push('ों');
      else if (ch === '\uE907') out.push('े');
      else if (ch === '\uE908') out.push('ें');
      else if (ch === '\uE909') out.push('ी');
      else if (ch === '\uE90C') out.push('ं');
      else if (ch === '\uE90A') {
        if (out.length > 0 && out[out.length - 1] === 'ा') {
          out[out.length - 1] = 'ों';
        } else if (out.length > 0 && (out[out.length - 1] === 'े' || out[out.length - 1] === 'ो' || out[out.length - 1] === 'ै')) {
          out.push('ं');
        } else {
          out.push('ें');
        }
      }
      i++;
      continue;
    }

    if (isDevaConsonant(ch)) {
      const { cluster, next } = readCluster(i);
      out.push(cluster);
      if (pendingIMode) {
        out.push('ि');
        if (pendingIMode === 'anusvara') out.push('ं');
        pendingIMode = null;
      }
      i = next;
      continue;
    }

    out.push(ch);
    i++;
  }

  return out.join('')
    .replace(/ाें/g, 'ों')
    .replace(/ाैं/g, 'ौं')
    .replace(/ेें/g, 'ें')
    .replace(/ंं/g, 'ं')
    .replace(/िि/g, 'ि')
    .replace(/\s+([,.;:?!।])/g, '$1')
    .replace(/([ािीुूृेैोौंःँ])्/g, '्$1')
    .replace(/र्\s+/g, 'र्')
    .replace(/र्ि/g, 'िर्') // catch accidental reph+i order if any -> no, in Unicode reph is र्+C+ि
    // Targeted known Hindi word/OCR cleanups verified in PDF
    .replace(/इल्तुतिमश/g, 'इल्तुतमिश')
    .replace(/स्लाइडिग/g, 'स्लाइडिंग')
    .replace(/डिटर्जेंट/g, 'डिटर्जेंट')
    .replace(/पर्वूांचल/g, 'पूर्वांचल')
    .replace(/पूर्वांचल/g, 'पूर्वांचल')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .normalize('NFC');
}

function isGreenColor(hex) {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return false;
  const h = hex.toLowerCase();
  if (['#ecfdf5', '#86efac', '#16a34a', '#065f46', '#edfaf2', '#55cf88', '#087442', '#dcfce7', '#22c55e'].includes(h)) return true;
  if (h.length === 7) {
    const r = parseInt(h.slice(1, 3), 16);
    const g = parseInt(h.slice(3, 5), 16);
    const b = parseInt(h.slice(5, 7), 16);
    return g > r + 15 && g >= b;
  }
  return false;
}

export async function extractPageItems(page, is2025) {
  const ops = await page.getOperatorList();
  const fn = pdfjsLib.OPS;

  let ctm = [1, 0, 0, 1, 0, 0];
  const stack = [];
  let tm = [1, 0, 0, 1, 0, 0];
  let tlm = [1, 0, 0, 1, 0, 0];
  let leading = 0;
  let fillColor = '#000000';
  let strokeColor = '#000000';
  let fontSize = 10;

  const textRuns = [];
  const greenBoxes = [];
  const imagePlacements = [];
  let lastPathBBox = null;

  for (let i = 0; i < ops.fnArray.length; i++) {
    const op = ops.fnArray[i];
    const args = ops.argsArray[i];

    switch (op) {
      case fn.save:
        stack.push({ ctm: [...ctm], fillColor, strokeColor });
        break;
      case fn.restore:
        if (stack.length) {
          const s = stack.pop();
          ctm = s.ctm;
          fillColor = s.fillColor;
          strokeColor = s.strokeColor;
        }
        break;
      case fn.transform:
        ctm = pdfjsLib.Util.transform(ctm, Array.from(args));
        break;
      case fn.setFillRGBColor:
        fillColor = args[0] || fillColor;
        break;
      case fn.setStrokeRGBColor:
        strokeColor = args[0] || strokeColor;
        break;
      case fn.beginText:
        tm = [1, 0, 0, 1, 0, 0];
        tlm = [1, 0, 0, 1, 0, 0];
        break;
      case fn.setFont:
        fontSize = args[1] || 10;
        break;
      case fn.setTextLeading:
        leading = args[0];
        break;
      case fn.setTextMatrix: {
        const mat = args[0]?.length === 6 ? Array.from(args[0]) : Array.from(args);
        tm = [...mat];
        tlm = [...mat];
        break;
      }
      case fn.moveText:
        tlm = pdfjsLib.Util.transform(tlm, [1, 0, 0, 1, args[0], args[1]]);
        tm = [...tlm];
        break;
      case fn.setLeadingMoveText:
        leading = -args[1];
        tlm = pdfjsLib.Util.transform(tlm, [1, 0, 0, 1, args[0], args[1]]);
        tm = [...tlm];
        break;
      case fn.nextLine:
        tlm = pdfjsLib.Util.transform(tlm, [1, 0, 0, 1, 0, -leading]);
        tm = [...tlm];
        break;
      case fn.showText: {
        const m = pdfjsLib.Util.transform(ctm, tm);
        const x = m[4];
        const y = m[5];
        const scaleX = Math.hypot(ctm[0], ctm[1]);
        let decoded = '';
        let advance = 0;
        for (const g of args[0]) {
          if (typeof g === 'number') {
            advance -= (g / 1000) * fontSize;
          } else if (typeof g === 'object') {
            decoded += is2025 ? resolve2025Glyph(g) : resolve2024Glyph(g);
            advance += ((g.width || 0) / 1000) * fontSize;
          }
        }
        if (decoded) {
          textRuns.push({
            seq: textRuns.length,
            x,
            y,
            endX: x + advance * scaleX,
            fontSize: Math.abs(fontSize * scaleX),
            color: fillColor,
            text: decoded,
          });
        }
        tm = pdfjsLib.Util.transform(tm, [1, 0, 0, 1, advance, 0]);
        break;
      }
      case fn.constructPath: {
        lastPathBBox = null;
        if (args && args[2] && args[2].length === 4) {
          const minMax = args[2];
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (const [px, py] of [[minMax[0], minMax[1]], [minMax[2], minMax[3]]]) {
            const gx = px * ctm[0] + py * ctm[2] + ctm[4];
            const gy = px * ctm[1] + py * ctm[3] + ctm[5];
            minX = Math.min(minX, gx); maxX = Math.max(maxX, gx);
            minY = Math.min(minY, gy); maxY = Math.max(maxY, gy);
          }
          if (minX < Infinity && maxX - minX > 20 && maxY - minY > 8 && maxY - minY < 160) {
            lastPathBBox = { x1: minX, y1: minY, x2: maxX, y2: maxY };
            if (isGreenColor(fillColor) || isGreenColor(strokeColor)) {
              greenBoxes.push(lastPathBBox);
              lastPathBBox = null;
            }
          }
        }
        break;
      }
      case fn.fill:
      case fn.eoFill:
      case fn.fillStroke:
      case fn.eoFillStroke:
      case fn.stroke: {
        if (lastPathBBox && (isGreenColor(fillColor) || isGreenColor(strokeColor))) {
          greenBoxes.push(lastPathBBox);
          lastPathBBox = null;
        }
        break;
      }
      case fn.paintImageXObject: {
        const x1 = Math.min(ctm[4], ctm[4] + ctm[0]);
        const x2 = Math.max(ctm[4], ctm[4] + ctm[0]);
        const y1 = Math.min(ctm[5], ctm[5] + ctm[3]);
        const y2 = Math.max(ctm[5], ctm[5] + ctm[3]);
        const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
        // Skip small UI glyphs or QMaths logo top-left
        if (w > 45 && h > 35 && !(y1 > 750 && x1 < 140 && h < 55)) {
          imagePlacements.push({ id: args[0], x1, y1, x2, y2, w, h });
        }
        break;
      }
    }
  }

  return { textRuns, greenBoxes, imagePlacements };
}

function buildLines(runs) {
  const sorted = [...runs].sort((a, b) => b.y - a.y || a.seq - b.seq);
  const lines = [];
  for (const r of sorted) {
    let line = lines.find(l => Math.abs(l.y - r.y) < 3.6);
    if (!line) {
      line = { y: r.y, items: [] };
      lines.push(line);
    }
    line.items.push(r);
  }
  return lines.map(l => {
    // Keep stream order within contiguous x clusters; split only if big jump
    l.items.sort((a, b) => a.seq - b.seq);
    let joined = '';
    let prevEnd = null;
    let minX = Infinity, maxX = -Infinity;
    let hasTick = false;
    for (const it of l.items) {
      if (it.text.includes('✓')) hasTick = true;
      minX = Math.min(minX, it.x);
      maxX = Math.max(maxX, it.endX);
      if (prevEnd !== null && it.x - prevEnd > 2.2 && !joined.endsWith(' ') && !it.text.startsWith(' ')) {
        joined += ' ';
      }
      joined += it.text;
      if (it.endX > it.x + 0.5) prevEnd = Math.max(prevEnd ?? it.endX, it.endX);
    }
    const text = normalizeDevanagariTokens(joined);
    return { y: l.y, minX, maxX, hasTick, text };
  }).filter(l => l.text.length > 0);
}

function parseQuestionsFromLines(lines, greenBoxes, imagePlacements, pageNum, setInfo, examYear) {
  const qs = [];
  const excluded = [];

  // Split into question blocks using Q\d+ markers
  const blocks = [];
  let cur = null;
  for (const l of lines) {
    // Ignore page footers / watermarks / section headers
    if (/^(?:Paper Set \d|RRB NTPC UG|General Awareness$|GA$|BLACKBOOK|More from QMaths|\d+\s*\/\s*\d+$|Page \d+|40 Questions)/i.test(l.text)) {
      continue;
    }
    const qMatch = l.text.match(/^(?:✓\s*)?Q\.?(\d+)(?:\s*(?:General Awareness|GA)|(?=\s|$))(.*)$/i);
    if (qMatch) {
      if (cur) blocks.push(cur);
      cur = {
        qNum: parseInt(qMatch[1], 10),
        yTop: l.y + 8,
        yBottom: l.y - 8,
        xMin: l.minX,
        xMax: l.maxX,
        lines: [],
      };
      if (qMatch[2] && qMatch[2].trim()) {
        cur.lines.push({ ...l, text: qMatch[2].trim() });
      }
    } else if (cur) {
      cur.lines.push(l);
      cur.yBottom = Math.min(cur.yBottom, l.y - 8);
      cur.xMin = Math.min(cur.xMin, l.minX);
      cur.xMax = Math.max(cur.xMax, l.maxX);
    }
  }
  if (cur) blocks.push(cur);

  for (const b of blocks) {
    const stemLines = [];
    const options = []; // { letter, text, yMin, yMax, hasTick }
    let curOpt = null;

    for (const l of b.lines) {
      const cleanLine = l.text.replace(/✓/g, '').trim();
      const optMatch = cleanLine.match(/^([A-D])\.\s*(.*)$/);
      if (optMatch) {
        if (curOpt) options.push(curOpt);
        curOpt = {
          letter: optMatch[1],
          text: optMatch[2].trim(),
          yMin: l.y - 6,
          yMax: l.y + 10,
          xMin: l.minX,
          xMax: l.maxX,
          hasTick: l.hasTick || l.text.includes('✓'),
        };
      } else if (curOpt) {
        if (cleanLine) {
          curOpt.text = (curOpt.text + ' ' + cleanLine).trim();
          curOpt.yMin = Math.min(curOpt.yMin, l.y - 6);
          curOpt.xMax = Math.max(curOpt.xMax, l.maxX);
        }
        if (l.hasTick || l.text.includes('✓')) curOpt.hasTick = true;
      } else {
        if (cleanLine) stemLines.push(cleanLine);
      }
    }
    if (curOpt) options.push(curOpt);

    const id = `ntpc-${examYear}-s${String(setInfo.setNum).padStart(2, '0')}-q${String(b.qNum).padStart(2, '0')}`;
    const qText = stemLines.join(' ').replace(/\s{2,}/g, ' ').trim();

    if (options.length !== 4 || !qText) {
      excluded.push({
        id,
        examYear,
        setNum: setInfo.setNum,
        qNum: b.qNum,
        sourcePage: pageNum,
        reason: options.length !== 4 ? `parsed_${options.length}_options` : 'empty_question_stem',
        rawPreview: qText.slice(0, 80),
      });
      continue;
    }

    // Match greenBoxes & tick
    let tickIdx = options.findIndex(o => o.hasTick);
    let boxIdx = -1;
    for (let oi = 0; oi < options.length; oi++) {
      const o = options[oi];
      const oCenterY = (o.yMin + o.yMax) / 2;
      const oCenterX = (o.xMin + o.xMax) / 2;
      const hit = greenBoxes.some(gb =>
        oCenterY >= gb.y1 - 4 && oCenterY <= gb.y2 + 4 &&
        oCenterX >= gb.x1 - 12 && oCenterX <= gb.x2 + 12
      );
      if (hit) { boxIdx = oi; break; }
    }

    const answerIndex = tickIdx !== -1 ? tickIdx : boxIdx;
    if (answerIndex < 0 || answerIndex > 3) {
      excluded.push({
        id,
        examYear,
        setNum: setInfo.setNum,
        qNum: b.qNum,
        sourcePage: pageNum,
        reason: 'missing_answer_key',
        rawPreview: qText.slice(0, 80),
      });
      continue;
    }

    // Check embedded image placements inside this block
    const matchedImgs = imagePlacements.filter(im => {
      const cy = (im.y1 + im.y2) / 2;
      const cx = (im.x1 + im.x2) / 2;
      return cy <= b.yTop + 12 && cy >= b.yBottom - 16 && cx >= b.xMin - 20 && cx <= b.xMax + 80;
    });

    qs.push({
      id,
      examYear,
      date: setInfo.date,
      shiftTime: setInfo.shiftTime,
      setNum: setInfo.setNum,
      qNum: b.qNum,
      setLabel: `${examYear} Set ${setInfo.setNum} · ${setInfo.date} · ${setInfo.shiftTime}`,
      sourcePage: pageNum,
      question: qText,
      options: options.map(o => ({ text: o.text.replace(/\s{2,}/g, ' ').trim() })),
      answerIndex,
      answerLetter: ['A', 'B', 'C', 'D'][answerIndex],
      _matchedImages: matchedImgs,
    });
  }

  return { qs, excluded };
}

async function processPdf(file, examYear) {
  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(fs.readFileSync(file)),
    verbosity: 0,
  }).promise;

  // 1. Parse Index pages to build exact setMeta map
  const setMetaMap = new Map();
  for (let p = 2; p <= Math.min(4, doc.numPages); p++) {
    const page = await doc.getPage(p);
    const { textRuns } = await extractPageItems(page, examYear === '2025');
    // Index items contain Set N + Date + ShiftTime
    const lines = buildLines(textRuns.sort((a, b) => b.y - a.y || a.seq - b.seq));
    // Actually index can have multiple columns! Extract directly via regex per cluster
    const tc = await page.getTextContent();
    const rawItems = tc.items.map(it => ({
      x: it.transform[4],
      y: it.transform[5],
      text: normalizeDevanagariTokens(it.str),
    }));
    // Group into vertical cards by rounding x bucket (70pt) and y bucket (28pt)
    const fullStr = rawItems.map(i => i.text).join(' ');
    // Parse by scanning rawItems sorted by column bucket then y desc
    const cols = new Map();
    for (const it of rawItems) {
      const colIdx = Math.floor(it.x / 100);
      if (!cols.has(colIdx)) cols.set(colIdx, []);
      cols.get(colIdx).push(it);
    }
    for (const arr of cols.values()) {
      arr.sort((a, b) => b.y - a.y || a.x - b.x);
      let sNum = null, dt = '', tm = '';
      for (const it of arr) {
        const mSet = it.text.match(/^Set\s+(\d+)$/);
        if (mSet) {
          if (sNum !== null && dt) setMetaMap.set(sNum, { setNum: sNum, date: dt, shiftTime: tm });
          sNum = parseInt(mSet[1], 10);
          dt = '';
          tm = '';
        } else if (sNum !== null) {
          if (/\d{2}\s+[A-Za-z]{3}\s+\d{4}/.test(it.text)) dt = it.text.trim();
          else if (/(AM|PM)/.test(it.text)) tm = (tm + ' ' + it.text).replace(/\s+/g, ' ').trim();
        }
      }
      if (sNum !== null && dt) setMetaMap.set(sNum, { setNum: sNum, date: dt, shiftTime: tm });
    }
  }

  console.log(`[${examYear}] Index sets parsed:`, setMetaMap.size);

  const allQuestions = [];
  const allExcluded = [];
  let currentSet = null;
  let totalMatchedImages = 0;

  for (let p = 2; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const { textRuns, greenBoxes, imagePlacements } = await extractPageItems(page, examYear === '2025');

    const topStr = buildLines(textRuns.filter(r => r.y > 765)).map(l => l.text).join(' ');
    if (topStr.includes('Index —') || topStr.includes('About this Compilation')) continue;
    const mHeader = topStr.match(/(?:Paper\s+)?Set\s+(\d+)\s*·\s*([^·]+?)\s*·\s*([^·]+?(?:AM|PM))(?:\s*·|$)/);
    let isSetFirstPage = false;
    if (mHeader) {
      isSetFirstPage = true;
      const sn = parseInt(mHeader[1], 10);
      currentSet = {
        setNum: sn,
        date: mHeader[2].trim(),
        shiftTime: mHeader[3].trim(),
      };
      if (!setMetaMap.has(sn)) setMetaMap.set(sn, currentSet);
    }

    const maxY = isSetFirstPage ? 765 : 830;
    const contentRuns = textRuns.filter(r => r.y <= maxY && r.y >= 24);
    const allLinesCheck = buildLines(contentRuns);
    const qCountOnPage = allLinesCheck.filter(l => /^(?:✓\s*)?Q\.?\d+/.test(l.text)).length;
    if (qCountOnPage === 0) continue;

    if (!currentSet) {
      currentSet = setMetaMap.get(1) || { setNum: 1, date: 'Unknown Date', shiftTime: 'Unknown Shift' };
    }

    const leftRuns = contentRuns.filter(r => r.x < 294);
    const rightRuns = contentRuns.filter(r => r.x >= 294);
    const leftLines = buildLines(leftRuns);
    const rightLines = buildLines(rightRuns);

    const rightQCount = rightLines.filter(l => /^(?:✓\s*)?Q\.?\d+/.test(l.text)).length;
    const fullWidthSpanLines = buildLines(contentRuns).filter(l => l.minX < 280 && l.maxX > 315 && !/^(?:Paper Set|RRB NTPC)/.test(l.text));

    let pageQs = [];
    let pageEx = [];

    if (rightQCount === 0 && fullWidthSpanLines.length >= 2) {
      // Full-width page (or full-width end-of-set questions)
      const fullLines = buildLines(contentRuns);
      const res = parseQuestionsFromLines(fullLines, greenBoxes, imagePlacements, p, currentSet, examYear);
      pageQs = res.qs;
      pageEx = res.excluded;
    } else {
      // Standard 2-column layout (plus check if bottom portion becomes full-width)
      const resL = parseQuestionsFromLines(leftLines, greenBoxes, imagePlacements, p, currentSet, examYear);
      const resR = parseQuestionsFromLines(rightLines, greenBoxes, imagePlacements, p, currentSet, examYear);
      pageQs = [...resL.qs, ...resR.qs];
      pageEx = [...resL.excluded, ...resR.excluded];
    }

    for (const q of pageQs) {
      if (q._matchedImages && q._matchedImages.length > 0) totalMatchedImages++;
      delete q._matchedImages;
    }

    allQuestions.push(...pageQs);
    allExcluded.push(...pageEx);
  }

  console.log(`[${examYear}] Extracted ${allQuestions.length} valid Qs, ${allExcluded.length} excluded, ${totalMatchedImages} image-linked Qs.`);
  return { questions: allQuestions, excluded: allExcluded, setCount: setMetaMap.size };
}

async function main() {
  const t0 = Date.now();
  const r2025 = await processPdf(PDF_2025, '2025');
  const r2024 = await processPdf(PDF_2024, '2024');

  const combined = {
    extractedAt: new Date().toISOString(),
    stats: {
      total2025: r2025.questions.length,
      sets2025: r2025.setCount,
      excluded2025: r2025.excluded.length,
      total2024: r2024.questions.length,
      sets2024: r2024.setCount,
      excluded2024: r2024.excluded.length,
    },
    questions: [...r2025.questions, ...r2024.questions],
    excluded: [...r2025.excluded, ...r2024.excluded],
  };

  fs.mkdirSync('scripts', { recursive: true });
  fs.writeFileSync('scripts/raw_pyqs.json', JSON.stringify(combined, null, 2));
  console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s. Saved scripts/raw_pyqs.json`);
  if (combined.excluded.length > 0) {
    console.log('Sample excluded:', combined.excluded.slice(0, 10));
  }
}

if (!process.argv.includes('--test')) {
  main().catch(err => { console.error(err); process.exit(1); });
}
