#!/usr/bin/env python3
"""corpus.py - the corpus base of app and scripts (spec: scripts/CORPUS.md).

Reads voynich_corpus.tsv, the export of the app's corpus base
(voynich-svelte/src/lib/corpus.js), and gives the same named views as the app.
Every script that counts the manuscript reads a view from here instead of parsing
a workfile itself. Standard library only.

Data directory (first hit): env VOYNICH_DATA or VOYNICH_CORPUS, ../../workfiles
(repository layout), the directory of this script (flat chat project).

    import corpus
    for loc in corpus.load('text'):          # loci of a view, manuscript order
        loc['folio'], loc['locus'], loc['cls'], loc['role'], loc['paragraph']
        [t['word'] for t in loc['tokens']]
    corpus.words('text')                      # flat word list
    corpus.lines('positions')                 # word list per line
    corpus.paragraphs()                       # word list per paragraph (text lines)
    corpus.folio_meta(), corpus.language_classes(), corpus.text_line_keys()
    corpus.certain_lines()                    # consensus lines in the shape of a layer

    python3 corpus.py --verify               # views against the manifest
    python3 corpus.py --summary              # counts per view and class

Views (same definitions as VIEWS in corpus.js):
  all          every locus, every token
  text         text loci (lines and titles)
  textCertain  text loci, certain tokens only (no '?' reading, no * or ? glyph)
  positions    text lines (no titles) of at least two tokens; base of edge counts
  labels       label loci
  rings        circular and radial loci

Token fields: word, uncertain, agreed, total, citable, line_start, line_end,
segment_start, segment_end (a '-' marker, not '='), paragraph_start, paragraph_end
('='), plant. A 'line' is one locus; a 'segment' is a '-' delimited part of it.
"""
import argparse
import hashlib
import json
import os
import re
import sys

CORPUS_NAME = "voynich_corpus.tsv"
MANIFEST_NAME = "voynich_corpus.manifest.json"
FOLIOS_NAME = "voynich_folios.json"
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

_TOKEN_RE = re.compile(
    r"^(?P<w>[^\s:?!{}=\-]+?)(?P<q>\?)?(?::(?P<a>\d+)/(?P<t>\d+))?(?P<b>!)?(?P<e>[-=]+)?(?P<m>(?:\{[^}]*\})*)$")
_UNCERTAIN_GLYPH_RE = re.compile(r"[*?]")

VIEW_NAMES = ("all", "text", "textCertain", "positions", "labels", "rings")


def data_dir():
    """Directory that holds voynich_corpus.tsv."""
    cands = [os.environ.get("VOYNICH_DATA"), os.environ.get("VOYNICH_CORPUS"),
             os.path.join(SCRIPT_DIR, "..", "..", "workfiles"), SCRIPT_DIR]
    for c in cands:
        if c and os.path.isfile(os.path.join(c, CORPUS_NAME)):
            return os.path.abspath(c)
    raise FileNotFoundError(f"{CORPUS_NAME} not found (VOYNICH_DATA, ../../workfiles, {SCRIPT_DIR}); "
                            "run: node scripts/export-workfiles.js --write")


def is_certain(tok):
    """A token whose reading is certain: no uncertain glyph in the consensus."""
    return not tok["uncertain"] and not _UNCERTAIN_GLYPH_RE.search(tok["word"])


_VIEWS = {
    "all": (lambda l: True, None),
    "text": (lambda l: l["cls"] == "text", None),
    "textCertain": (lambda l: l["cls"] == "text", is_certain),
    "positions": (lambda l: l["cls"] == "text" and l["role"] == "line" and len(l["tokens"]) >= 2, None),
    "labels": (lambda l: l["cls"] == "label", None),
    "rings": (lambda l: l["cls"] in ("circle", "radial"), None),
}

_cache = {}


def _parse_token(raw):
    m = _TOKEN_RE.match(raw)
    if not m:
        raise ValueError(f"unparsable token {raw!r}")
    e = m["e"] or ""
    return {
        "word": m["w"], "uncertain": bool(m["q"]),
        "agreed": int(m["a"]) if m["a"] else None, "total": int(m["t"]) if m["t"] else None,
        "citable": not m["b"],
        "segment_end": "-" in e and "=" not in e, "paragraph_end": "=" in e,
        "plant": "{plant}" in (m["m"] or ""),
    }


def _read(path=None):
    path = path or os.path.join(data_dir(), CORPUS_NAME)
    out, header = [], []
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            line = line.rstrip("\r\n")
            if line.startswith("#"):
                header.append(line)
                continue
            if not line:
                continue
            key, cls, role, para, body = line.split("\t", 4)
            folio, locus = key.split(".", 1)
            toks = [_parse_token(t) for t in body.split(" ") if t]
            for i, t in enumerate(toks):
                prev = toks[i - 1] if i else None
                t["line_start"] = i == 0
                t["line_end"] = i == len(toks) - 1
                t["segment_start"] = i == 0 or prev["segment_end"] or prev["paragraph_end"]
            out.append({"folio": folio, "locus": locus, "cls": cls, "role": None if role == "-" else role,
                        "paragraph": None if para == "-" else para, "tokens": toks})
    _assign_paragraphs(out)
    return out, header


def _assign_paragraphs(loci):
    """paragraph_start per token, recomputed with the rule of corpus.js: paragraphs run
    through the text lines of a page and close at '='; titles stand outside them."""
    folio, n, nxt = None, 0, True
    for l in loci:
        if l["folio"] != folio:
            folio, n, nxt = l["folio"], 0, True
        is_line = l["cls"] == "text" and l["role"] == "line"
        l["_paragraph"] = None
        for i, t in enumerate(l["tokens"]):
            t["paragraph_start"] = is_line and nxt
            if t["paragraph_start"]:
                n += 1
            if is_line and i == 0:
                l["_paragraph"] = f"{folio}#{n}"
            if is_line:
                nxt = t["paragraph_end"]


def corpus():
    """Every locus of the base, manuscript order."""
    if "all_loci" not in _cache:
        _cache["all_loci"], _cache["header"] = _read()
    return _cache["all_loci"]


def load(view="text"):
    """Loci of a view, tokens filtered by the view; loci without tokens are dropped."""
    if view not in _VIEWS:
        raise ValueError(f"unknown view {view!r}; views: {', '.join(VIEW_NAMES)}")
    if view not in _cache:
        keep, tok = _VIEWS[view]
        rows = []
        for l in corpus():
            if not keep(l):
                continue
            toks = [t for t in l["tokens"] if tok(t)] if tok else l["tokens"]
            if toks:
                rows.append({**l, "tokens": toks})
        _cache[view] = rows
    return _cache[view]


def words(view="text"):
    """Flat word list of a view, manuscript order."""
    return [t["word"] for l in load(view) for t in l["tokens"]]


def lines(view="text"):
    """One word list per locus of a view."""
    return [[t["word"] for t in l["tokens"]] for l in load(view)]


def paragraphs(view="text"):
    """Word lists per paragraph over the text lines of a view (titles excluded)."""
    out, cur = [], None
    for l in load(view):
        if l["cls"] != "text" or l["role"] != "line":
            continue
        for t in l["tokens"]:
            if t["paragraph_start"] or cur is None:
                cur = []
                out.append(cur)
            cur.append(t["word"])
    return out


def folio_meta():
    """folio -> metadata of voynich_folios.json (languageClass, writerHand, subject, quire, ...)."""
    if "folios" not in _cache:
        with open(os.path.join(data_dir(), FOLIOS_NAME), encoding="utf-8") as fh:
            _cache["folios"] = {f["folio"]: f for f in json.load(fh)["folios"]}
    return _cache["folios"]


def language_classes():
    """folio -> Currier language class ('A', 'B', 'AB' or None)."""
    return {f: m.get("languageClass") for f, m in folio_meta().items()}


def certain_lines():
    """[((folio, locus), [word, ...])] of the text lines (role line), certain tokens only:
    the consensus counterpart of a transcriber layer's line list."""
    out = []
    for l in load("textCertain"):
        if l["role"] == "line":
            out.append(((l["folio"], l["locus"]), [t["word"] for t in l["tokens"]]))
    return out


def text_line_keys():
    """(folio, locus) of every text line (role line) of the base, for filtering raw layers."""
    return {(l["folio"], l["locus"]) for l in corpus() if l["cls"] == "text" and l["role"] == "line"}


def header():
    corpus()
    return _cache["header"]


def view_stream(loci):
    return "".join(f"{l['folio']}.{l['locus']}\t{' '.join(t['word'] for t in l['tokens'])}\n" for l in loci)


def verify(manifest_path=None):
    """Rebuild every view and compare with the manifest; check the paragraph column.
    Returns a list of error strings (empty = identical to the app)."""
    manifest_path = manifest_path or os.path.join(data_dir(), MANIFEST_NAME)
    man = json.load(open(manifest_path, encoding="utf-8"))
    errors = []
    raw = open(os.path.join(data_dir(), CORPUS_NAME), "rb").read()
    if hashlib.sha256(raw).hexdigest() != man["sha256"]:
        errors.append(f"{CORPUS_NAME}: file hash differs from the manifest")
    for name in VIEW_NAMES:
        want = man["views"].get(name)
        loci = load(name)
        got = {"loci": len(loci), "tokens": sum(len(l["tokens"]) for l in loci),
               "sha256": hashlib.sha256(view_stream(loci).encode("utf-8")).hexdigest()}
        if want != got:
            errors.append(f"view {name}: manifest {want}, rebuilt {got}")
    bad = [f"{l['folio']}.{l['locus']}" for l in corpus() if l["paragraph"] != l["_paragraph"]]
    if bad:
        errors.append(f"paragraph column differs from the rule in {len(bad)} loci, e.g. {bad[:3]}")
    return errors


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n", 1)[0])
    ap.add_argument("--verify", action="store_true", help="check all views against the manifest")
    ap.add_argument("--summary", action="store_true", help="counts per view and class")
    a = ap.parse_args()
    if a.verify:
        errors = verify()
        for e in errors:
            print("ERROR", e)
        print("OK: views identical to the app" if not errors else f"{len(errors)} error(s)")
        sys.exit(1 if errors else 0)
    print(header()[0] if header() else "")
    for name in VIEW_NAMES:
        loci = load(name)
        print(f"{name:12} loci {len(loci):5}  tokens {sum(len(l['tokens']) for l in loci):6}")
    print("paragraphs", len(paragraphs()))


if __name__ == "__main__":
    main()
