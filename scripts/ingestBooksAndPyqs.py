#!/usr/bin/env python3
"""
Resumable Book + PYQ Ingestion Pipeline (`scripts/ingestBooksAndPyqs.py`).
- Audits all 12 PDFs via `scripts/pdf_inventory.json` (2 PYQs + 10 Reference Books)
- Normalizes Repeaters visual-order Devanagari & builds `scripts/book_facts_index.json`
- Saves resumable checkpoint in `scripts/ingest_checkpoint.json`.
"""
import argparse
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path.cwd()
SCRIPTS_DIR = ROOT / "scripts"
EXTRACTS_DIR = SCRIPTS_DIR / "book_extracts"
INVENTORY_PATH = SCRIPTS_DIR / "pdf_inventory.json"
RAW_PYQS_PATH = SCRIPTS_DIR / "raw_pyqs.json"
CHECKPOINT_PATH = SCRIPTS_DIR / "ingest_checkpoint.json"
FACTS_INDEX_PATH = SCRIPTS_DIR / "book_facts_index.json"


def fix_visual_devanagari(text: str) -> str:
    """
    Repairs Canva/Illustrator visual-order Devanagari glyphs seen in Repeaters PDFs:
    - Moves visual short-i matra (\u093F) placed BEFORE a consonant cluster to AFTER it
    - Moves trailing repha (\u0930\u094D) placed at syllable end back before consonant
    """
    if not text:
        return ""
    # Fix missing space right before leading visual short-i inside joined words
    # e.g., पुस्तकिलखी -> पुस्तक लिखी ; भारतिवश्व -> भारत विश्व
    # Only fix clear initial-\u093F after non-halant Devanagari when preceded by boundary
    s = text
    # Swap \u093F + consonant(+ optional halant+consonant) -> consonant(+halant+cons) + \u093F
    # Only apply on segments where \u093F appears at start or after space/vowel/matra/punct
    cons = r"[\u0915-\u0939\u0958-\u095F]"
    cluster = f"(?:{cons}(?:\u094D{cons})?)"
    # Pattern: boundary or Devanagari char (not halant) followed by \u093F + cluster
    s = re.sub(rf"(^|[\s(\[\"'\u0905-\u0914\u093E-\u094C\u0902\u0903])\u093F({cluster})", "\\1\\2\u093F", s)
    s = re.sub(rf"({cons}[\u093E-\u094C\u0902]?)\u0930\u094D(?=$|[\s,।.\)\]/\-])", "\u0930\u094D\\1", s)
    return re.sub(r"\s+", " ", s).strip()


def load_checkpoint() -> dict:
    if CHECKPOINT_PATH.exists():
        try:
            return json.loads(CHECKPOINT_PATH.read_text("utf-8"))
        except Exception:
            pass
    return {"completedPlates": [], "factsIndexed": False, "updatedAt": None}


def save_checkpoint(cp: dict) -> None:
    cp["updatedAt"] = datetime.now(timezone.utc).isoformat()
    CHECKPOINT_PATH.write_text(json.dumps(cp, ensure_ascii=False, indent=2), "utf-8")


def build_book_facts_index(inventory_by_id: dict) -> dict:
    books_out = {}
    for extract_file in sorted(EXTRACTS_DIR.glob("book_*.json")):
        data = json.loads(extract_file.read_text("utf-8"))
        book_id = data["id"]
        is_repeaters = "repeaters" in book_id
        toc = []
        p2 = data["pages"][1] if len(data.get("pages", [])) > 1 else None
        if is_repeaters and p2:
            for ln in p2.get("cleanLines") or p2.get("lines") or []:
                norm = fix_visual_devanagari(ln)
                if len(norm) > 4 and "telegram" not in norm.lower() and "youtube" not in norm.lower():
                    toc.append(norm)

        clean_pages = []
        for pg in data.get("pages", []):
            raw_lines = pg.get("cleanLines") or []
            norm_lines = []
            for ln in raw_lines:
                cleaned = fix_visual_devanagari(ln) if is_repeaters else re.sub(r"\s+", " ", ln).strip()
                low = cleaned.lower()
                if (
                    len(cleaned) < 10
                    or "telegram" in low
                    or "youtube" in low
                    or "download app" in low
                    or "repeaters" in low
                ):
                    continue
                norm_lines.append(cleaned)
            if norm_lines:
                clean_pages.append({
                    "page": pg["page"],
                    "snippet": " | ".join(norm_lines[:10])[:750],
                    "bullets": norm_lines[:24],
                })

        inv = inventory_by_id.get(book_id, {})
        books_out[book_id] = {
            "id": book_id,
            "title": inv.get("title") or data.get("title"),
            "subject": inv.get("subject") or data.get("subject"),
            "pages": data.get("pageCount", 0),
            "toc": toc[:50],
            "cleanPageCount": len(clean_pages),
            "samplePages": clean_pages,
        }
    return {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "bookCount": len(books_out),
        "books": books_out,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--skip-facts", action="store_true", help="Skip facts index rebuild")
    args = parser.parse_args()

    if not INVENTORY_PATH.exists():
        subprocess.run(["python3", str(SCRIPTS_DIR / "inspectAllPdfs.py")], check=True)

    inventory = json.loads(INVENTORY_PATH.read_text("utf-8"))
    inv_by_id = {x["id"]: x for x in inventory}
    print(f"[Inventory] Loaded {len(inventory)} PDFs ({sum(1 for x in inventory if x['role']=='pyq')} PYQs + {sum(1 for x in inventory if x['role']=='book')} Books)")

    if RAW_PYQS_PATH.exists():
        pyq_data = json.loads(RAW_PYQS_PATH.read_text("utf-8"))
        print(f"[PYQs] Verified {len(pyq_data.get('questions', []))} PYQs in raw_pyqs.json")

    checkpoint = load_checkpoint()

    if not args.skip_facts:
        facts_idx = build_book_facts_index(inv_by_id)
        FACTS_INDEX_PATH.write_text(json.dumps(facts_idx, ensure_ascii=False, indent=2), "utf-8")
        checkpoint["factsIndexed"] = True
        print(f"[FactsIndex] Indexed {facts_idx['bookCount']} books -> {FACTS_INDEX_PATH}")

    save_checkpoint(checkpoint)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
