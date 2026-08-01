#!/usr/bin/env python3
"""Download the WLC books (Westminster Leningrad Codex, OSIS-XML) from
openscriptures/morphhb.

Source: https://github.com/openscriptures/morphhb (raw.githubusercontent.com)

By default 25 books are downloaded, covering the Hebrew (Tanakh minus
Daniel/Ezra) and the Aramaic sections (parts of Daniel and Ezra) together -
sufficient for a robust reference distribution.

Usage
  python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3
  python3 fetch_wlc.py --books Gen Exod Dan          # only specific books
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scripts.entropy_validation.common import fetch, throttled_batch  # noqa: E402

BASE = "https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/{book}.xml"

DEFAULT_BOOKS = [
    "Gen", "Exod", "Lev", "Num", "Deut", "Josh", "Judg", "1Sam", "2Sam",
    "1Kgs", "2Kgs", "Isa", "Jer", "Ezek", "Ps", "Prov", "Job", "Eccl",
    "Ruth", "Esth", "Dan", "Ezra", "Neh", "1Chr", "2Chr",
]


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="reference_corpora/wlc")
    ap.add_argument("--books", nargs="*", default=DEFAULT_BOOKS,
                     help="OSIS book abbreviations, default: 25 books incl. Dan/Ezra (Aramaic)")
    ap.add_argument("--delay", type=float, default=0.3)
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    print(f"Loading {len(args.books)} WLC books with a {args.delay}s pause ...")

    def get_one(book):
        content = fetch(BASE.format(book=book))
        path = os.path.join(args.out, book + ".xml")
        with open(path, "wb") as fh:
            fh.write(content)
        return path

    results = throttled_batch(args.books, get_one, delay=args.delay)
    ok = sum(1 for r in results if r)
    print(f"{ok}/{len(args.books)} WLC books saved to {args.out}/")


if __name__ == "__main__":
    main()
