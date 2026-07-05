#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
stolfi.py - shared library for Voynich project tools (Stolfi interlinear corpus).

Project conventions (v8.8.x):
- Corpus files: /mnt/project/fNNN[rv][N].txt (Stolfi interlinear, zero-padded)
- Locus lines:  <fXv.P.1;H>  text...   (transcriptors H, C, F, D, U, N, ...)
- Token delimiters: . - =   |  Strip characters: ! { } * & , whitespace
  ('-' = Phrasenende, '=' = Paragraphenende; fuer die reine Tokenisierung
  wirken beide als Worttrenner, split_phrases()/folio_phrases() liefern
  zusaetzlich die Grenzsemantik)
- {...} inline comments act as word separators (e.g. {plant}, {figure}, {star},
  {root}, {fold}, {gap}, {pond}, {label ...}, {Grove's #N}) - exceptions: {.} (Grove's
  "detachable initials") and {&letters} ligature codes (e.g. {&T}, {&S}, {&K})
  are part of the word and are only stripped, not treated as separators.
"""
import os, re, sys, glob

CORPUS_DIR = os.environ.get("VOYNICH_CORPUS", "/mnt/project")

LOCUS_RE = re.compile(r"^<(f\d+[rv]\d*)\.([^;>]+);([A-Z])>\s*(.*)$")
BRACE_RE = re.compile(r"\{[^}]*\}")
INTRAWORD_BRACE_RE = re.compile(r"\{\.\}|\{&[A-Za-z][A-Za-z']*\}")  # {.} and {&letters} ligatures: part of the word, not a separator
STRIP_CHARS = "!*&, \t\r\n"

def corpus_files():
    """All folio transcription files in canonical manuscript order."""
    files = glob.glob(os.path.join(CORPUS_DIR, "f*.txt"))
    def key(p):
        b = os.path.basename(p)
        m = re.match(r"f(\d+)([rv])(\d*)", b)
        if not m:
            return (9999, "z", 99, b)
        return (int(m.group(1)), m.group(2), int(m.group(3) or 0), b)
    return sorted(files, key=key)

def folio_file(folio):
    """Path to a folio's file. Accepts 'f4v', 'f04v', 'f004v', '4v', 'f72r2'."""
    f = folio.lower().lstrip("f")
    m = re.match(r"(\d+)([rv])(\d*)$", f)
    if not m:
        raise ValueError(f"Invalid folio specifier: {folio!r}")
    num, side, panel = m.groups()
    name = f"f{int(num):03d}{side}{panel}.txt"
    path = os.path.join(CORPUS_DIR, name)
    if not os.path.exists(path):
        # Fallback: unpadded / combined files (e.g. f85v_f86r.txt)
        cands = [p for p in corpus_files()
                 if re.search(rf"f0*{int(num)}{side}{panel or ''}(\.|_)", os.path.basename(p))]
        if cands:
            return cands[0]
        raise FileNotFoundError(f"No corpus file found for {folio} ({name})")
    return path

def folio_id_of(path):
    """'f004v.txt' -> 'f4v' (EVA short form as used in locus tags)."""
    b = os.path.basename(path)
    m = re.match(r"f(\d+)([rv])(\d*)", b)
    return f"f{int(m.group(1))}{m.group(2)}{m.group(3)}" if m else b

_CONTINUATION_RE = re.compile(r"^[A-Za-z0-9!*&,.\-={}\\\s]*$")

def _looks_like_continuation(line):
    """Heuristic: Stolfi token continuation lines consist only of EVA characters,
    delimiters and {...} comments - no whitespace-separated prose outside {...}
    (e.g. editorial notes like 'some copies unreadable.')."""
    if not line.strip():
        return False
    stripped_braces = BRACE_RE.sub("", line)
    if " " in stripped_braces.strip():
        return False
    return bool(_CONTINUATION_RE.match(line))

def iter_locus_lines(path):
    """Yield (folio, locus, transcriptor, text) for each locus line.
    Also handles folios where the text is on the following line, as well as
    multi-line continuations without a repeated locus tag (even when the
    tagged line already contains text)."""
    with open(path, encoding="utf-8", errors="replace") as fh:
        lines = fh.readlines()
    i = 0
    pending = None  # (folio, locus, tr) of the last seen tagged line
    while i < len(lines):
        line = lines[i].rstrip("\r\n")
        m = LOCUS_RE.match(line)
        if m:
            folio, locus, tr, text = m.groups()
            if not text.strip():
                # Format variant: text on the next line (no tag, no comment)
                j = i + 1
                while j < len(lines):
                    nxt = lines[j].rstrip("\r\n")
                    if nxt.strip() and not nxt.startswith("#") and not LOCUS_RE.match(nxt):
                        text = nxt.strip()
                        i = j
                        break
                    if LOCUS_RE.match(nxt):
                        break
                    j += 1
            pending = (folio, locus, tr)
            yield folio, locus, tr, text
        elif line.strip() and not line.startswith("#") and pending is not None:
            if _looks_like_continuation(line):
                folio, locus, tr = pending
                yield folio, locus, tr, line
            # otherwise: prose/editorial comment -> discard, 'pending' is kept
        i += 1

def tokenize(text):
    """Locus text -> cleaned token list (project schema)."""
    text = INTRAWORD_BRACE_RE.sub("", text)  # {.} / {&T} etc.: strip only, no split
    text = BRACE_RE.sub(".", text)           # remaining {...} annotations act as separators
    raw = re.split(r"[.\-=]+", text)
    out = []
    for t in raw:
        t = t.strip(STRIP_CHARS).replace("!", "").replace(",", "")
        if t and not all(c in "*?" for c in t):
            out.append(t)
    return out

def split_phrases(text):
    """Locus text -> list of (tokens, boundary) phrase segments.

    Stolfi semantics: '-' = Phrasenende, '=' = Paragraphenende.
    boundary is '-' or '=' for marked phrase/paragraph ends, or None for the
    trailing segment of a locus line without a marker (line continues or no
    marker in the source). Token cleaning is identical to tokenize(); empty
    segments (e.g. from a line-final marker) are dropped.
    """
    text = INTRAWORD_BRACE_RE.sub("", text)   # {.} / {&T} etc.: strip only
    text = BRACE_RE.sub(".", text)            # remaining {...} act as separators
    out = []
    for m in re.finditer(r"([^\-=]*)([\-=]+|$)", text):
        seg, delim = m.group(1), m.group(2)
        if not seg and not delim:
            continue
        toks = []
        for t in re.split(r"[.]+", seg):
            t = t.strip(STRIP_CHARS).replace("!", "").replace(",", "")
            if t and not all(c in "*?" for c in t):
                toks.append(t)
        boundary = delim[0] if delim else None
        if "=" in delim:
            boundary = "="            # '=' dominates in mixed runs like '-='
        if toks:
            out.append((toks, boundary))
        if not delim:                 # end of string reached
            break
    return out

def folio_phrases(folio, transcriptor=None, layer_prefix=None):
    """Phrase-segmented tokens of a folio (Stolfi '-'/'=' aware).

    Returns a list of (locus, transcriptor, phrase_index, tokens, boundary)
    where phrase_index counts phrases within the locus line (1-based),
    tokens is the cleaned token list of the phrase and boundary is
    '-' (Phrasenende), '=' (Paragraphenende) or None (kein Marker).
    Sanity: the concatenation of all phrase token lists of a locus line is
    identical to tokenize(text) - segmentation is unchanged, only boundary
    information is added.
    """
    path = folio_file(folio)
    result = []
    for fol, locus, tr, text in iter_locus_lines(path):
        if transcriptor and tr != transcriptor:
            continue
        if layer_prefix and not locus.startswith(layer_prefix):
            continue
        for pidx, (toks, boundary) in enumerate(split_phrases(text), 1):
            result.append((locus, tr, pidx, toks, boundary))
    return result

def is_certain(token):
    """True if the token contains no uncertain characters (* ?)."""
    return "*" not in token and "?" not in token

def folio_tokens(folio, transcriptor=None, layer_prefix=None):
    """All tokens of a folio. transcriptor='H' for H-layer only.
    layer_prefix e.g. 'P' for paragraph loci only."""
    path = folio_file(folio)
    result = []  # (locus, transcriptor, token, position)
    for fol, locus, tr, text in iter_locus_lines(path):
        if transcriptor and tr != transcriptor:
            continue
        if layer_prefix and not locus.startswith(layer_prefix):
            continue
        for pos, tok in enumerate(tokenize(text), 1):
            result.append((locus, tr, tok, pos))
    return result

def grep_token(token, files=None, exact=True):
    """Standalone occurrences of a token in the corpus (no substring matches).
    Returns a list of (folio, locus, transcriptor, position)."""
    hits = []
    for path in (files or corpus_files()):
        for fol, locus, tr, text in iter_locus_lines(path):
            for pos, tok in enumerate(tokenize(text), 1):
                if (tok == token) if exact else (token in tok):
                    hits.append((fol, locus, tr, pos))
    return hits

def available_transcriptors(folio):
    """Sorted set of transcriptor codes present in the folio."""
    return sorted({tr for _, _, tr, _ in iter_locus_lines(folio_file(folio))})
