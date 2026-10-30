#!/usr/bin/env python3
"""Download the extended reference corpora (shared by the OP1, OP3 and Zipf
toolkits). Each source lands in its own subfolder of --out, in the layout
reference_texts.py expects.

  mishneh_torah   Maimonides, Mishneh Torah (medieval Hebrew, 12th c.) -
                  88 books, Wikisource version via the Sefaria export
  onkelos         Targum Onkelos (Jewish Babylonian Aramaic), 5 books,
                  vocalized after the Yemenite Taj, Wikisource via Sefaria
  judeo_arabic    Maimonides, Guide for the Perplexed - Judeo-Arabic
                  original in Hebrew script (Munk, Paris 1856), via Sefaria
  arabic          Ibn al-Baytar, al-Jamic li-mufradat al-adwiya wa-l-aghdhiya
                  (Arabic pharmacological dictionary, 13th c.), OpenITI
  latin_medieval  Macer Floridus, De viribus herbarum (verse herbal, 11th c.)
                  + Gesta Romanorum (prose, c. 1300-1350, Oesterley 1872),
                  Latin Wikisource
  hawaiian        Baibala Hemolele (Hawaiian Bible, 1868), eBible.org
  greek           Dioscorides, De materia medica (Greek herbal, 1st c.),
                  Wellmann edition, First1KGreek TEI
  naibbe          Naibbe cipher ciphertext of Pliny, Naturalis historia
                  (Greshko 2025), github.com/greshko/naibbe-cipher

Why these: medieval Hebrew and a larger Aramaic sample close the gap
between the 15th-century manuscript and the ancient WLC/Mishnah references;
Arabic in Arabic and in Hebrew script separates language from script
effects; medieval Latin, Hawaiian (naturally low conditional entropy) and the
Naibbe cipher (a non-Semitic mechanism producing Voynich-like text) are
controls; Greek adds a non-Semitic herbal in a third alphabet.

Usage
  python3 fetch_extra.py --out reference_corpora --delay 0.3
  python3 fetch_extra.py --only onkelos naibbe
"""
import argparse
import html
import io
import json
import os
import re
import sys
import urllib.parse
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import fetch, throttled_batch  # noqa: E402

SEFARIA_BOOKS = "https://raw.githubusercontent.com/Sefaria/Sefaria-Export/master/books.json"
OPENITI_BAYTAR = ("https://raw.githubusercontent.com/OpenITI/0650AH/master/data/"
                  "0646IbnBaytarAndalusi/0646IbnBaytarAndalusi.JamicLiMufradat/"
                  "0646IbnBaytarAndalusi.JamicLiMufradat.JK009278-ara1")
WIKISOURCE_API = "https://la.wikisource.org/w/api.php"
GESTA_PREFIX = "Gesta Romanorum (Oesterley)/"
EBIBLE_HAWAIIAN = "https://ebible.org/Scriptures/haw1868_vpl.zip"
DIOSCORIDES_TEI = ("https://raw.githubusercontent.com/OpenGreekAndLatin/First1KGreek/"
                   "master/data/tlg0656/tlg001/tlg0656.tlg001.1st1K-grc1.xml")
NAIBBE_TEXT = ("https://raw.githubusercontent.com/greshko/naibbe-cipher/"
               "main/encrypted/nathist_output_ciphertext.txt")


def sefaria_selection(name, book):
    """Pick the Sefaria export entries of one text (Hebrew-script versions only)."""
    title, version = book.get("title", ""), book.get("versionTitle", "")
    if book.get("language") != "Hebrew":
        return False
    if name == "mishneh_torah":
        return title.startswith("Mishneh Torah, ") and version == "Wikisource Mishneh Torah"
    if name == "onkelos":
        return (book.get("categories", [])[:3] == ["Tanakh", "Targum", "Onkelos"]
                and version.startswith("Targum Onkelos, vocalized according to the Yemenite Taj"))
    if name == "judeo_arabic":
        return title == "Guide for the Perplexed" and version.startswith("Judeo Arabic, Paris, 1856")
    return False


def fetch_sefaria(names, out, delay):
    data = json.loads(fetch(SEFARIA_BOOKS))
    books = data["books"] if isinstance(data, dict) else data
    for name in names:
        entries = [b for b in books if sefaria_selection(name, b)]
        folder = os.path.join(out, name)
        os.makedirs(folder, exist_ok=True)
        print(f"{name}: {len(entries)} files from the Sefaria export ...")

        def get_one(b, folder=folder):
            path = os.path.join(folder, re.sub(r"[^A-Za-z0-9]+", "_", b["title"]).strip("_") + ".txt")
            with open(path, "wb") as fh:
                fh.write(fetch(b["txt_url"], timeout=60))
            return path

        throttled_batch(entries, get_one, delay=delay, label_fn=lambda b: b["title"])


def fetch_arabic(out, _delay):
    os.makedirs(os.path.join(out, "arabic"), exist_ok=True)
    print("arabic: Ibn al-Baytar, al-Jamic (OpenITI) ...")
    with open(os.path.join(out, "arabic", "ibn_baytar_jami.txt"), "wb") as fh:
        fh.write(fetch(OPENITI_BAYTAR, timeout=90))


def _wikisource(params):
    query = urllib.parse.urlencode({**params, "format": "json", "formatversion": "2"})
    return json.loads(fetch(f"{WIKISOURCE_API}?{query}", timeout=60))


TEMPLATE_RE = re.compile(r"\{\{[^{}]*\}\}")
WIKILINK_RE = re.compile(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]")


def macer_text():
    """Plain verse text of Macer Floridus from the page's wikitext: templates
    (title block, verse numbers), headings and tags removed."""
    page = _wikisource({"action": "query", "prop": "revisions", "rvprop": "content",
                        "rvslots": "main", "titles": "De viribus herbarum"})["query"]["pages"][0]
    s = page["revisions"][0]["slots"]["main"]["content"]
    while TEMPLATE_RE.search(s):
        s = TEMPLATE_RE.sub(" ", s)
    s = WIKILINK_RE.sub(r"\1", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return "\n".join(line for line in s.splitlines() if not line.lstrip().startswith("="))


def gesta_chapter(title):
    """Rendered text of one Gesta chapter, from 'Cap. N.' to the footnotes;
    editorial brackets ([Moralisatio.], folio marks) removed."""
    t = _wikisource({"action": "parse", "page": title, "prop": "text",
                     "disablelimitreport": "1"})["parse"]["text"]
    t = re.sub(r"<sup[^>]*>.*?</sup>", " ", t, flags=re.S)
    t = html.unescape(re.sub(r"<[^>]+>", " ", t))
    m = re.search(r"Cap\.\s*\d+\.", t)
    t = t[m.start():] if m else t
    t = t.split("↑")[0]
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", " ", t)).strip()


def fetch_latin_medieval(out, delay):
    folder = os.path.join(out, "latin_medieval")
    os.makedirs(folder, exist_ok=True)
    print("latin_medieval: Macer Floridus, De viribus herbarum ...")
    with open(os.path.join(folder, "macer_floridus.txt"), "w", encoding="utf-8") as fh:
        fh.write(macer_text())

    pages = _wikisource({"action": "query", "list": "allpages", "apprefix": GESTA_PREFIX,
                         "aplimit": "500"})["query"]["allpages"]
    titles = sorted((p["title"] for p in pages),
                    key=lambda t: int(re.sub(r"\D", "", t.rsplit("/", 1)[1]) or 0))
    print(f"latin_medieval: Gesta Romanorum, {len(titles)} chapters ...")
    chapters = throttled_batch(titles, gesta_chapter, delay=delay,
                               label_fn=lambda t: t.rsplit("/", 1)[1])
    with open(os.path.join(folder, "gesta_romanorum.txt"), "w", encoding="utf-8") as fh:
        fh.write("\n\n".join(c for c in chapters if c))


def fetch_hawaiian(out, _delay):
    folder = os.path.join(out, "hawaiian")
    os.makedirs(folder, exist_ok=True)
    print("hawaiian: Baibala Hemolele 1868 (eBible.org) ...")
    with zipfile.ZipFile(io.BytesIO(fetch(EBIBLE_HAWAIIAN, timeout=90))) as zf:
        with open(os.path.join(folder, "haw1868_vpl.txt"), "wb") as fh:
            fh.write(zf.read("haw1868_vpl.txt"))


def fetch_greek(out, _delay):
    folder = os.path.join(out, "greek")
    os.makedirs(folder, exist_ok=True)
    print("greek: Dioscorides, De materia medica (First1KGreek) ...")
    with open(os.path.join(folder, "dioscorides_materia_medica.xml"), "wb") as fh:
        fh.write(fetch(DIOSCORIDES_TEI, timeout=90))


def fetch_naibbe(out, _delay):
    folder = os.path.join(out, "naibbe")
    os.makedirs(folder, exist_ok=True)
    print("naibbe: Naibbe ciphertext of Pliny, Naturalis historia ...")
    with open(os.path.join(folder, "nathist_ciphertext.txt"), "wb") as fh:
        fh.write(fetch(NAIBBE_TEXT, timeout=60))


SOURCES = ["mishneh_torah", "onkelos", "judeo_arabic", "arabic", "latin_medieval", "hawaiian", "greek", "naibbe"]
SEFARIA = {"mishneh_torah", "onkelos", "judeo_arabic"}


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="reference_corpora")
    ap.add_argument("--delay", type=float, default=0.3,
                    help="seconds of pause between requests of one source (throttling)")
    ap.add_argument("--only", nargs="*", choices=SOURCES, default=SOURCES)
    args = ap.parse_args()

    sefaria = [n for n in args.only if n in SEFARIA]
    if sefaria:
        fetch_sefaria(sefaria, args.out, args.delay)
    steps = {"arabic": fetch_arabic, "latin_medieval": fetch_latin_medieval,
             "hawaiian": fetch_hawaiian, "greek": fetch_greek, "naibbe": fetch_naibbe}
    for name in args.only:
        if name in steps:
            try:
                steps[name](args.out, args.delay)
            except Exception as e:  # noqa: BLE001 - one unreachable source must not abort the rest
                print(f"WARNING: {name} failed: {e}", file=sys.stderr)
    print(f"Extended reference corpora are under {args.out}/")


if __name__ == "__main__":
    main()
