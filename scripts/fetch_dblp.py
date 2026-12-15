"""Fetch published work from DBLP and write publications.json.

Run by .github/workflows/update-publications.yml; can also be run locally:
    python scripts/fetch_dblp.py
"""
import json
import pathlib
import urllib.request
import xml.etree.ElementTree as ET

DBLP_PID = "387/0615"
SOURCE = f"https://dblp.org/pid/{DBLP_PID}.xml"
OUT = pathlib.Path(__file__).resolve().parent.parent / "publications.json"

# Record types that count as published work. Preprints (CoRR/arXiv) are
# marked publtype="informal" and are skipped below.
TYPES = {"article", "inproceedings", "incollection", "book", "proceedings", "phdthesis"}


def text(el, tag):
    node = el.find(tag)
    return "".join(node.itertext()).strip() if node is not None else ""


def main():
    req = urllib.request.Request(SOURCE, headers={"User-Agent": "personal-website-publications"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        root = ET.fromstring(resp.read())

    pubs = []
    for r in root.findall("r"):
        rec = r[0]
        if rec.tag not in TYPES or rec.get("publtype") in {"informal", "withdrawn"}:
            continue
        ees = [ "".join(e.itertext()).strip() for e in rec.findall("ee") ]
        link = next((e for e in ees if "doi.org" in e), ees[0] if ees else "")
        pubs.append({
            "key": rec.get("key"),
            "title": text(rec, "title").rstrip("."),
            "authors": ["".join(a.itertext()).strip() for a in rec.findall("author")],
            "venue": text(rec, "journal") or text(rec, "booktitle") or text(rec, "school"),
            "year": int(text(rec, "year") or 0),
            "pages": text(rec, "pages"),
            "link": link,
            "dblp": f"https://dblp.org/rec/{rec.get('key')}",
        })

    pubs.sort(key=lambda p: (-p["year"], p["title"]))
    OUT.write_text(json.dumps({"source": f"https://dblp.org/pid/{DBLP_PID}", "publications": pubs},
                              indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(pubs)} publications to {OUT.name}")


if __name__ == "__main__":
    main()
