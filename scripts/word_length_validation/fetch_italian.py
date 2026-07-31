#!/usr/bin/env python3
"""Download the Italian control texts.

  - Dante, Divina Commedia (verse, c. 1321)
    IvanBongiorni edition (GitHub), plain text.
  - Boccaccio, Decameron (prose, c. 1350)
    Branca edition, digitized as part of the Biblioteca-italiana project
    of the Sapienza University of Rome; fetched here from the
    pasta41/decameron repo (BSD-3-Clause) as already-structured JSON.

Why Italian as a control: the Voynich manuscript is dated by parchment
(1404-1438) and stylistic features mostly to Northern Italy - Italian is
therefore the most obvious vernacular control alongside Latin.

The Decameron is not available as a single file; the GitHub API is often
rate-limited, so the whole repository is downloaded as a tarball from
codeload.github.com (a single request) and locally reduced to running text.

Usage
  python3 fetch_italian.py --out reference_corpora/italian
"""
import argparse
import io
import json
import os
import sys
import tarfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import fetch, progress  # noqa: E402

DANTE_URL = ("https://raw.githubusercontent.com/IvanBongiorni/"
             "TensorFlow2-RNN_text_generator-Dante_DivineComedy/master/DivinaCommedia.txt")
DECAMERON_TARBALL = "https://codeload.github.com/pasta41/decameron/tar.gz/refs/heads/main"
DECAMERON_JSON_PATH = "decameron-main/data/json/decameron.json"


def extract_decameron_text(tar_bytes):
    """Extract all narrative text blocks ('text' fields) recursively from the
    structured Decameron JSON and join them into running text. Rubrics/
    chapter headings (separate fields in the JSON) are left out."""
    texts = []
    with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode="r:gz") as tf:
        member = tf.getmember(DECAMERON_JSON_PATH)
        data = json.load(tf.extractfile(member))

    def walk(node):
        if isinstance(node, dict):
            if isinstance(node.get("text"), str):
                texts.append(node["text"])
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)

    walk(data["decameron"])
    return " ".join(texts)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="reference_corpora/italian")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)

    progress(0, 2, "Dante, Divina Commedia")
    dante = fetch(DANTE_URL)
    with open(os.path.join(args.out, "dante_commedia.txt"), "wb") as fh:
        fh.write(dante)

    progress(1, 2, "Boccaccio, Decameron (repo tarball, ~35 MB)")
    tarball = fetch(DECAMERON_TARBALL, timeout=90)
    text = extract_decameron_text(tarball)
    out_path = os.path.join(args.out, "boccaccio_decameron.txt")
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(text)
    progress(2, 2, "done")

    print(f"Dante: {os.path.getsize(os.path.join(args.out, 'dante_commedia.txt')) / 1e3:.0f} KB")
    print(f"Boccaccio: {os.path.getsize(out_path) / 1e3:.0f} KB "
          f"({len(text):,} characters of running text)".replace(",", "."))
    print(f"saved to {args.out}/")


if __name__ == "__main__":
    main()
