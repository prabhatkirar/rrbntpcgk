#!/usr/bin/env python3
"""
Audit & NFC-normalize extracted RRB NTPC PYQ dataset (`scripts/raw_pyqs.json`).
Verifies UTF-8 Devanagari integrity, zero PUA characters, valid 4 options, and 0..3 keys.
"""
import json
import sys
import unicodedata
from pathlib import Path

RAW_PATH = Path("scripts/raw_pyqs.json")
AUDIT_PATH = Path("scripts/raw_pyqs_audit.json")


def has_pua(text: str) -> bool:
    for ch in text:
        code = ord(ch)
        if 0xE000 <= code <= 0xF8FF:
            return True
    return False


def main() -> int:
    if not RAW_PATH.exists():
        print("ERROR: scripts/raw_pyqs.json not found", file=sys.stderr)
        return 1

    data = json.loads(RAW_PATH.read_text(encoding="utf-8"))
    questions = data.get("questions", [])
    pua_hits = []
    short_hits = []
    invalid_keys = []
    marathi_ids = []

    for q in questions:
        q["question"] = unicodedata.normalize("NFC", q.get("question", "")).strip()
        opts = q.get("options", [])
        if len(opts) != 4:
            invalid_keys.append((q.get("id"), "options_len"))
        for o in opts:
            o["text"] = unicodedata.normalize("NFC", o.get("text", "")).strip()
            if has_pua(o["text"]):
                pua_hits.append(q.get("id"))
        if has_pua(q["question"]):
            pua_hits.append(q.get("id"))
        if len(q["question"]) < 8:
            short_hits.append(q.get("id"))
        if q.get("answerIndex") not in (0, 1, 2, 3):
            invalid_keys.append((q.get("id"), "answerIndex"))
        if any(w in q["question"] for w in ("आहे", "कोणता", "खालीलपैकी", "म्हणतात")):
            marathi_ids.append(q.get("id"))

    RAW_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    audit = {
        "totalQuestions": len(questions),
        "puaCount": len(set(pua_hits)),
        "shortCount": len(short_hits),
        "invalidKeysCount": len(invalid_keys),
        "marathiShiftCount": len(marathi_ids),
    }
    AUDIT_PATH.write_text(json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(audit, ensure_ascii=False))
    return 0 if (audit["puaCount"] == 0 and audit["invalidKeysCount"] == 0) else 2


if __name__ == "__main__":
    raise SystemExit(main())
