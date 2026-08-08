#!/usr/bin/env python3
"""Download the Hebrew core Mishnah tractates (merged version) from the
public Sefaria export.

Source: https://github.com/Sefaria/Sefaria-Export (books.json index, via
raw.githubusercontent.com); texts from
https://storage.googleapis.com/sefaria-export/txt/Mishnah/...

Only entries with the following are selected:
  - language == "Hebrew"
  - categories[0] == "Mishnah" and categories[1] in the six Sedarim
  - versionTitle == "merged"
i.e. no commentaries (Bartenura, Rishonim, modern commentaries) and no
translations - only the Mishnah's base text itself.

Usage
  python3 fetch_mishnah.py --out reference_corpora/mishnah --delay 0.4
"""
import argparse
import json
import os
import re
import sys
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import fetch, throttled_batch  # noqa: E402

BOOKS_JSON = "https://raw.githubusercontent.com/Sefaria/Sefaria-Export/master/books.json"
TXT_BASE = "https://storage.googleapis.com/sefaria-export/txt/Mishnah/{seder}/{title}/Hebrew/merged.txt"
SEDER = {"Seder Zeraim", "Seder Moed", "Seder Nashim", "Seder Nezikin",
         "Seder Kodashim", "Seder Tahorot"}


def core_mishnah_entries():
    data = json.loads(fetch(BOOKS_JSON))
    books = data["books"] if isinstance(data, dict) else data
    out = []
    for b in books:
        if b.get("language") != "Hebrew":
            continue
        cats = b.get("categories", [])
        if cats[:1] != ["Mishnah"] or len(cats) != 2 or cats[1] not in SEDER:
            continue
        if not b.get("title", "").startswith("Mishnah "):
            continue
        if b.get("versionTitle") != "merged":
            continue
        out.append(b)
    return out


def safe_name(title):
    return re.sub(r"[^A-Za-z0-9]+", "_", title).strip("_")


def _encoded(url):
    """Percent-encode spaces in the path ('Seder Zeraim') correctly."""
    p = urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((p.scheme, p.netloc, urllib.parse.quote(p.path), "", ""))


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="reference_corpora/mishnah")
    ap.add_argument("--delay", type=float, default=0.4,
                     help="seconds of pause between downloads (throttling, default 0.4s)")
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    print("Loading book index (books.json) ...")
    entries = core_mishnah_entries()
    print(f"{len(entries)} core Mishnah tractates (Hebrew/merged) found. "
          f"Loading with a {args.delay}s pause between requests ...")

    def get_one(b):
        url = TXT_BASE.format(seder=b["categories"][1], title=b["title"])
        content = fetch(_encoded(url))
        path = os.path.join(args.out, safe_name(b["title"]) + ".txt")
        with open(path, "wb") as fh:
            fh.write(content)
        return path

    results = throttled_batch(entries, get_one, delay=args.delay,
                               label_fn=lambda b: b["title"])
    ok = sum(1 for r in results if r)
    total_bytes = sum(os.path.getsize(r) for r in results if r)
    print(f"{ok}/{len(entries)} tractates saved to {args.out}/ "
          f"({total_bytes / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
