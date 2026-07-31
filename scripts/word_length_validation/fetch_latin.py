#!/usr/bin/env python3
"""Download the Latin control texts from PerseusDL/canonical-latinLit
(TEI-XML, via raw.githubusercontent.com).

  - Vergil, Aeneid          (verse, Augustan period)
  - Caesar, De bello Gallico (prose, Republican period)

Two registers (verse/prose), analogous to the Italian and Mishnah reference,
so that register effects are not confused with language effects.

Usage
  python3 fetch_latin.py --out reference_corpora/latin --delay 0.3
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import fetch, throttled_batch  # noqa: E402

TEXTS = {
    "vergil_aeneis.xml": (
        "https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/"
        "data/phi0690/phi003/phi0690.phi003.perseus-lat2.xml"),
    "caesar_bellum_gallicum.xml": (
        "https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/"
        "data/phi0448/phi001/phi0448.phi001.perseus-lat2.xml"),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="reference_corpora/latin")
    ap.add_argument("--delay", type=float, default=0.3)
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)

    def get_one(item):
        name, url = item
        content = fetch(url)
        with open(os.path.join(args.out, name), "wb") as fh:
            fh.write(content)
        return name

    results = throttled_batch(list(TEXTS.items()), get_one, delay=args.delay,
                               label_fn=lambda kv: kv[0])
    ok = sum(1 for r in results if r)
    print(f"{ok}/{len(TEXTS)} Latin texts saved to {args.out}/")


if __name__ == "__main__":
    main()
