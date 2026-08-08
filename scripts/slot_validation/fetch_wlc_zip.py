#!/usr/bin/env python3
"""Download the WLC (Westminster Leningrad Codex, OSIS-XML) as a single ZIP.

Unlike the per-book `fetch_wlc.py` in the OP1/OP3 toolkits, `op2_hebrew.py` /
`op2_hebrew2.py` / `op2_fix.py` / `op2_model.py` / `op2_mishnah.py` read the
WLC directly out of the whole-repo GitHub archive (paths of the form
`morphhb-master/wlc/*.xml`), so a single ZIP is fetched here instead of 25
individual files.

Source: https://github.com/openscriptures/morphhb (one request, no throttling
needed for a single file).

Usage
  python3 fetch_wlc_zip.py --out morphhb.zip
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import fetch  # noqa: E402

ZIP_URL = "https://github.com/openscriptures/morphhb/archive/refs/heads/master.zip"


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="morphhb.zip")
    ap.add_argument("--url", default=ZIP_URL, help="override, e.g. to pin a specific ref")
    args = ap.parse_args()

    print(f"Downloading {args.url} ...")
    content = fetch(args.url)
    with open(args.out, "wb") as fh:
        fh.write(content)
    print(f"{len(content) / 1e6:.1f} MB saved to {args.out}")


if __name__ == "__main__":
    main()
