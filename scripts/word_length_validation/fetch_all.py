#!/usr/bin/env python3
"""Download all reference corpora for the OP1 test in one go.

Runs the five fetch_*.py scripts sequentially (not in parallel - this is
intentional, so multiple sources are never queried at the same time). Each
script additionally throttles its own requests individually.

Usage
  python3 fetch_all.py                          # everything, default paths
  python3 fetch_all.py --out my_corpora --delay 0.6
  python3 fetch_all.py --skip mishnah            # skip a source by name
"""
import argparse
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
STEPS = [
    ("wlc", "fetch_wlc.py"),
    ("mishnah", "fetch_mishnah.py"),
    ("italian", "fetch_italian.py"),
    ("latin", "fetch_latin.py"),
    ("extra", "fetch_extra.py"),
]


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="reference_corpora",
                     help="base folder; each source gets a subfolder")
    ap.add_argument("--delay", type=float, default=0.4,
                     help="delay in seconds (passed through to all scripts; "
                          "fetch_italian.py only loads 2 files and has no --delay)")
    ap.add_argument("--skip", nargs="*", default=[],
                     help="names of sources to skip, e.g. mishnah")
    args = ap.parse_args()

    for name, script in STEPS:
        if name in args.skip:
            print(f"\n=== {script} (skipped) ===")
            continue
        print(f"\n=== {script} ===")
        # fetch_extra.py fans out into one subfolder per source itself
        out = args.out if name == "extra" else os.path.join(args.out, name)
        cmd = [sys.executable, os.path.join(HERE, script), "--out", out]
        if script != "fetch_italian.py":
            cmd += ["--delay", str(args.delay)]
        result = subprocess.run(cmd)
        if result.returncode != 0:
            print(f"WARNING: {script} exited with code {result.returncode} - "
                  f"continuing with the next source.", file=sys.stderr)

    print(f"\nAll sources processed. Reference corpora are under {args.out}/")
    print("Continue with:")
    print(f"  python3 op1_length_test.py --wlc {args.out}/wlc "
          f"--mishnah {args.out}/mishnah "
          f"--italian-verse {args.out}/italian/dante_commedia.txt "
          f"--italian-prose {args.out}/italian/boccaccio_decameron.txt "
          f"--latin {args.out}/latin/*.xml --extra {args.out}")


if __name__ == "__main__":
    main()
