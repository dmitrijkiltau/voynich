#!/usr/bin/env python3
"""Download the Reference Corpus of Middle High German (ReM), version 2.1, CorA-XML.

Why it is here: unlike the other reference corpora it keeps the layout of the manuscripts. Every file
lists pages, columns and scribal lines with the words of each line, so it can serve as a control for
statistics that depend on line position (prose written by hand, not verse).

Source: Zenodo record 13982324, one archive (111 MB, about 1.2 GB extracted).
License: CC BY-SA 4.0, see NOTICES.md. The archive is checked against the MD5 sum Zenodo publishes.

Usage
  python3 fetch_rem.py --out reference_corpora/rem
Writes <out>/download/ReM-v2.1_coraxml.zip and <out>/extracted/ReM-v2.1_coraxml/cora-xml/*.xml.
An archive that is already there is verified and not downloaded again.
"""
import argparse
import hashlib
import os
import shutil
import urllib.request
import zipfile

NAME = "ReM-v2.1_coraxml.zip"
URL = "https://zenodo.org/api/records/13982324/files/ReM-v2.1_coraxml.zip/content"
MD5 = "1bb74c17a10c665fde98504bb8c858aa"
SIZE = 110668767
USER_AGENT = "corpus-fetch/1.0"          # generic on purpose: no project or contact details


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as fh:
        for block in iter(lambda: fh.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", default="reference_corpora/rem")
    args = ap.parse_args()
    archive = os.path.join(args.out, "download", NAME)
    if not os.path.isfile(archive):
        os.makedirs(os.path.dirname(archive), exist_ok=True)
        print(f"downloading {NAME} ({SIZE / 1e6:.0f} MB)")
        request = urllib.request.Request(URL, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(request, timeout=600) as response, open(archive + ".part", "wb") as fh:
            shutil.copyfileobj(response, fh)
        os.replace(archive + ".part", archive)
    got = md5(archive)
    if got != MD5:
        raise SystemExit(f"{archive}: MD5 {got}, expected {MD5}. Delete the file and run again.")
    print(f"{archive}: MD5 ok")
    target = os.path.join(args.out, "extracted")
    xml_dir = os.path.join(target, "ReM-v2.1_coraxml", "cora-xml")
    if not os.path.isdir(xml_dir):
        with zipfile.ZipFile(archive) as zf:
            bad = [n for n in zf.namelist() if n.startswith("/") or ".." in n.split("/")]
            if bad:
                raise SystemExit(f"unsafe paths in the archive: {bad[:3]}")
            zf.extractall(target)
    print(f"{xml_dir}: {sum(1 for n in os.listdir(xml_dir) if n.endswith('.xml'))} texts")


if __name__ == "__main__":
    main()
