#!/usr/bin/env python3
"""
Complete PDF Discovery & Honest Inventory (NO SKIPPING).
Scans root, public/assets/aistudio/, and subdirectories for all .pdf files.
Uses PyMuPDF (fitz) / pdfplumber if installed, otherwise bridges seamlessly to Node pdfjs-dist.
Outputs scripts/pdf_inventory.json and prints a clean inventory table.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path.cwd()
INVENTORY_PATH = ROOT / "scripts" / "pdf_inventory.json"

KNOWN_META = {
    "RRB-NTPC-UG-2025-HI-GA-GK_9e657770.pdf": {
        "id": "rrb_ntpc_2025_hi",
        "title": "RRB NTPC UG 2025–2026 General Awareness Compilation (Hindi)",
        "role": "pyq",
        "subject": "All GA/GK (32 Shifts · 1,280 PYQs)",
        "year": "2025–2026",
        "shiftCount": 32,
    },
    "RRB-NTPC-UG-CBT1-HI-General-Awareness_b7ec6ecb.pdf": {
        "id": "rrb_ntpc_2024_hi",
        "title": "RRB NTPC UG CBT-1 2024 General Awareness Master Bank (Hindi)",
        "role": "pyq",
        "subject": "All GA/GK (57 Shifts · 2,280 PYQs)",
        "year": "2024",
        "shiftCount": 57,
    },
    "Ancient_History_Hindi_compressed_5ec6e94a.pdf": {
        "id": "book_ancient_testranking",
        "title": "प्राचीन भारत का इतिहास — Test RanKING Illustrated Notes",
        "role": "book",
        "subject": "History (Ancient India)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "_______________96576c13.pdf": {
        "id": "book_ancient_repeaters",
        "title": "प्राचीन भारत का इतिहास (NCERT Based) — The Repeaters Official",
        "role": "book",
        "subject": "History (Ancient India · Clean Unicode)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "MIDEVAL_HIS_compressed_c50961ce.pdf": {
        "id": "book_medieval_testranking",
        "title": "मध्यकालीन इतिहास — Test RanKING Illustrated Notes",
        "role": "book",
        "subject": "History (Medieval India)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "__________________2.0__7fc70cf1.pdf": {
        "id": "book_medieval_repeaters",
        "title": "मध्यकालीन इतिहास 2.0 (Medieval History) — The Repeaters Official",
        "role": "book",
        "subject": "History (Medieval India · Clean Unicode)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "Modern_History_Hindi_compressed_f1abd90b.pdf": {
        "id": "book_modern_testranking",
        "title": "आधुनिक इतिहास — Test RanKING Visual Notes",
        "role": "book",
        "subject": "History (Modern India & 1857–1947)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "______________NCERT_based_Error_free_PDF_8c6d14ff.pdf": {
        "id": "book_modern_repeaters",
        "title": "आधुनिक भारत का इतिहास (NCERT Error-Free) — The Repeaters Official",
        "role": "book",
        "subject": "History (Modern India · Clean Unicode)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "Geography_Hindi_compressed_6f731bc4.pdf": {
        "id": "book_geo_testranking",
        "title": "विश्व एवं भारत का भूगोल — Test RanKING Illustrated Atlas Notes",
        "role": "book",
        "subject": "Geography (Universe, World & India)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "Indian_Geography_Hindi__fba89640.pdf": {
        "id": "book_indian_geo_repeaters",
        "title": "भारत का भूगोल (Indian Geography) — The Repeaters Official",
        "role": "book",
        "subject": "Geography (Indian Physiography, Rivers, Monsoon & Parks · Clean Unicode)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "Polity_hindi_compressed_75511c70.pdf": {
        "id": "book_polity_testranking",
        "title": "भारतीय राजव्यवस्था — Test RanKING Quick Revision Notes",
        "role": "book",
        "subject": "Polity (Acts, Constitution & Bodies)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
    "Polity_2.0__Hindi___1__36145221.pdf": {
        "id": "book_polity_repeaters",
        "title": "भारतीय राजव्यवस्था 2.0 (Polity 2.0) — The Repeaters Official",
        "role": "book",
        "subject": "Polity (Full Constitution, Articles, Amendments · Clean Unicode)",
        "year": "Reference Book",
        "shiftCount": 0,
    },
}


def find_all_pdfs():
    pdfs = []
    skip_dirs = {"node_modules", "dist", ".git", ".venv"}
    for root, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for fname in files:
            if fname.lower().endswith(".pdf"):
                full = Path(root) / fname
                rel = full.relative_to(ROOT).as_posix()
                pdfs.append((fname, full, rel))
    pdfs.sort(key=lambda x: x[2])
    return pdfs


def inspect_via_fitz(full_path: Path):
    import fitz  # type: ignore
    doc = fitz.open(str(full_path))
    pages = len(doc)
    sample = ""
    pua = 0
    for i in range(min(3, pages)):
        txt = doc[i].get_text("text") or ""
        pua += sum(1 for c in txt if 0xE000 <= ord(c) <= 0xF8FF)
        sample += f"[P{i+1}] " + " ".join(txt.split())[:220] + " | "
    doc.close()
    return {"pages": pages, "puaInFirst3": pua, "sample": sample[:450], "engine": "pymupdf"}


def inspect_via_node(rel_paths):
    script = r"""
import fs from 'fs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const paths = JSON.parse(process.argv[1]);
const out = {};
for (const rel of paths) {
  try {
    const data = new Uint8Array(fs.readFileSync(rel));
    const doc = await pdfjs.getDocument({ data, verbosity: 0 }).promise;
    let sample = '';
    let pua = 0;
    for (let pg = 1; pg <= Math.min(3, doc.numPages); pg++) {
      const page = await doc.getPage(pg);
      const tc = await page.getTextContent();
      const txt = tc.items.map(it => it.str).join(' ').replace(/\s+/g, ' ').trim();
      for (const ch of txt) { const c = ch.charCodeAt(0); if (c >= 0xE000 && c <= 0xF8FF) pua++; }
      sample += `[P${pg}] ${txt.slice(0, 220)} | `;
    }
    out[rel] = { pages: doc.numPages, puaInFirst3: pua, sample: sample.slice(0, 450), engine: 'pdfjs-dist' };
  } catch (err) {
    out[rel] = { pages: 0, puaInFirst3: 0, sample: '', error: err.message, engine: 'pdfjs-dist' };
  }
}
console.log(JSON.stringify(out));
"""
    res = subprocess.run(
        ["node", "--input-type=module", "-e", script, json.dumps(rel_paths)],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(res.stdout.strip())


def main():
    pdfs = find_all_pdfs()
    has_fitz = False
    try:
        import fitz  # type: ignore  # noqa: F401
        has_fitz = True
    except ImportError:
        has_fitz = False

    node_results = {}
    if not has_fitz and pdfs:
        node_results = inspect_via_node([rel for _, _, rel in pdfs])

    inventory = []
    for fname, full, rel in pdfs:
        size_bytes = full.stat().st_size
        size_mb = round(size_bytes / (1024 * 1024), 2)
        info = inspect_via_fitz(full) if has_fitz else node_results.get(rel, {})
        meta = KNOWN_META.get(fname, {})
        role = meta.get("role") or ("pyq" if "ntpc" in fname.lower() else "book")
        web_path = "/" + rel[len("public/"):] if rel.startswith("public/") else "/" + rel
        entry = {
            "id": meta.get("id") or f"pdf_{fname.lower().replace('.', '_')}",
            "filename": fname,
            "relPath": rel,
            "filePath": web_path,
            "sizeBytes": size_bytes,
            "sizeMB": size_mb,
            "pages": info.get("pages", 0),
            "role": role,
            "subject": meta.get("subject", "General Knowledge / Study Reference"),
            "title": meta.get("title", fname),
            "year": meta.get("year", "Reference Book"),
            "shiftCount": meta.get("shiftCount", 0),
            "puaInFirst3": info.get("puaInFirst3", 0),
            "encodingHealth": "custom_glyphs" if info.get("puaInFirst3", 0) > 20 else "unicode",
            "engine": info.get("engine", "unknown"),
            "sample": info.get("sample", ""),
        }
        inventory.append(entry)

    INVENTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
    INVENTORY_PATH.write_text(json.dumps(inventory, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\n=== COMPLETE PDF INVENTORY ({len(inventory)} PDFs found) ===")
    for idx, item in enumerate(inventory, 1):
        print(
            f"{idx:2d}. [{item['role'].upper():4s}] {item['filename']} | "
            f"{item['pages']:3d} pages | {item['sizeMB']:5.2f} MB | {item['subject']}"
        )
    print(f"Saved inventory to {INVENTORY_PATH}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
