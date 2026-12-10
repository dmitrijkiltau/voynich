#!/usr/bin/env python3
"""sync-kits.py - keep the standalone kits on the one corpus reader (spec: scripts/CORPUS.md).

The validation kits run on their own in a flat folder, so each carries copies of the
shared readers. The only sources are scripts/audit_tools/corpus.py and
scripts/audit_tools/stolfi.py; this script copies them into every kit.

    python3 scripts/sync-kits.py           # copy where different
    python3 scripts/sync-kits.py --check   # exit 1 if any copy differs (no writes)
"""
import argparse
import filecmp
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE_DIR = os.path.join(HERE, "audit_tools")
SHARED = ("corpus.py", "stolfi.py")
KITS = ("entropy_validation", "slot_validation", "word_length_validation")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n", 1)[0])
    ap.add_argument("--check", action="store_true", help="only report differences")
    a = ap.parse_args()
    stale = []
    for kit in KITS:
        for name in SHARED:
            src, dst = os.path.join(SOURCE_DIR, name), os.path.join(HERE, kit, name)
            if os.path.isfile(dst) and filecmp.cmp(src, dst, shallow=False):
                continue
            stale.append(f"{kit}/{name}")
            if not a.check:
                shutil.copyfile(src, dst)
    if a.check:
        for s in stale:
            print(f"differs: {s}")
        print("kits in sync" if not stale else f"{len(stale)} kit file(s) out of sync; run python3 scripts/sync-kits.py")
        sys.exit(1 if stale else 0)
    print("copied: " + ", ".join(stale) if stale else "kits in sync")


if __name__ == "__main__":
    main()
