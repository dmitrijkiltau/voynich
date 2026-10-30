#!/usr/bin/env python3
"""Loaders for the extended reference corpora (see fetch_extra.py), shared by
op1_length_test.py, op3_entropy_test.py and zipf_reference.py.

Every loader returns a list of parts (book, tractate, chapter file), each part
a list of cleaned orthographic words as strings - lengths, character entropy
and rank-frequency are then computed by the calling script with its own
conventions. A missing folder/file yields an empty list.

Cleaning conventions
  Hebrew script   Sefaria txt exports: HTML tags removed first, header lines
                  (Latin script: titles, URLs, 'Chapter N') skipped,
                  parenthesized Bible references removed, maqaf and sof pasuq
                  are word boundaries. Abbreviations (gershayim, or a
                  trailing geresh in Hebrew) are skipped, like in the Mishnah
                  loader. In Judeo-Arabic the geresh is NOT an abbreviation
                  mark but a diacritic on the preceding letter (d' = dhal,
                  t' = tha, ...): it is removed and the word kept.
  Arabic          OpenITI mARkdown: metadata, page/milestone tags and markup
                  removed; harakat, tatweel and dagger alif stripped
                  (consonantal orthography, proclitics attached as written).
  Latin script    lower-cased letter runs; digits and punctuation dropped.
                  Italian keeps the elision apostrophe word-internal.
  Greek           First1KGreek TEI: apparatus notes, headings and deleted
                  text removed; accents, breathings and iota subscript
                  stripped, lower-cased, final sigma kept.
  Naibbe          EVA-like ciphertext, plain a-z tokens (same unit as the
                  Voynich EVA side).
"""
import glob
import os
import re
import unicodedata

HEB_LETTER = 'א-ת'
HEB_POINTS = '֑-ׇ'
NIQQUD_ONLY = re.compile(r'[^א-תְ-ׇֽֿׁׂ]')
ALL_POINTS = re.compile(f'[{HEB_POINTS}]')
HEB_WORD = re.compile(f'^[{HEB_LETTER}{HEB_POINTS}]+$')
TAG_RE = re.compile(r'<[^>]*>')
PAREN_RE = re.compile(r'\([^)]*\)')
LATIN_RE = re.compile(r'[A-Za-z]')
# maqaf (05BE), paseq (05C0), sof pasuq (05C3) separate words
HEB_SEPARATORS = re.compile(r'[\s־׀׃]+')
GERSHAYIM = ('"', '״')
GERESH = ("'", '׳', '’')


def _hebrew_script_words(line, judeo_arabic, vocalized):
    out = []
    for tok in HEB_SEPARATORS.split(line):
        tok = re.sub(f'^[^{HEB_LETTER}]+', '', tok)
        tok = re.sub(f"[^{HEB_LETTER}{HEB_POINTS}'׳’]+$", '', tok)
        if not tok or any(g in tok for g in GERSHAYIM):
            continue
        if judeo_arabic:
            tok = re.sub("['׳’]", '', tok)
        elif any(g in tok for g in GERESH):
            continue
        if not HEB_WORD.match(tok):
            continue
        tok = NIQQUD_ONLY.sub('', tok) if vocalized else ALL_POINTS.sub('', tok)
        if tok:
            out.append(tok)
    return out


def sefaria_parts(directory, vocalized=False, judeo_arabic=False):
    """Hebrew-script words per file of a Sefaria txt export folder.
    vocalized=True keeps the true vowel points (niqqud, no cantillation) -
    only meaningful for vocalized editions such as the Onkelos Taj text."""
    parts = []
    for path in sorted(glob.glob(os.path.join(directory, '*.txt'))):
        words = []
        for line in open(path, encoding='utf-8'):
            line = TAG_RE.sub(' ', line)
            if LATIN_RE.search(line):
                continue
            words.extend(_hebrew_script_words(PAREN_RE.sub(' ', line), judeo_arabic, vocalized))
        if words:
            parts.append(words)
    return parts


AR_MARKUP = re.compile(r'PageV\d+P\d+|ms\d+|@[A-Z]+\d*')
AR_LETTERS = re.compile(r'[ء-غف-يـً-ْٰ]+')
AR_STRIP = re.compile(r'[ـً-ْٰ]')


def arabic_parts(directory):
    """Consonantal Arabic words per OpenITI file (header block skipped)."""
    parts = []
    for path in sorted(glob.glob(os.path.join(directory, '*.txt'))):
        words = []
        lines = open(path, encoding='utf-8').read().split('#META#Header#End#')[-1].splitlines()
        for line in lines:
            for tok in AR_LETTERS.findall(AR_MARKUP.sub(' ', line)):
                tok = AR_STRIP.sub('', tok)
                if tok:
                    words.append(tok)
        if words:
            parts.append(words)
    return parts


LATIN_WORD = re.compile(r'[a-zà-ÿ]+')


def latin_script_parts(paths):
    """Lower-cased letter runs, one part per file (Macer, Gesta, ...)."""
    parts = []
    for path in paths:
        if not os.path.exists(path):
            continue
        s = open(path, encoding='utf-8').read().lower()
        s = re.sub(r'\bcap\.\s*\d+\.', ' ', s)          # Gesta chapter numbers
        words = LATIN_WORD.findall(s)
        if words:
            parts.append(words)
    return parts


VPL_REF = re.compile(r'^[1-4A-Z]{3} \d+:\d+ ')


def hawaiian_parts(path):
    """Hawaiian Bible (eBible VPL: 'GEN 1:1 text'), one part per book."""
    if not os.path.exists(path):
        return []
    books = {}
    for line in open(path, encoding='utf-8'):
        if not VPL_REF.match(line):
            continue
        book = line[:3]
        books.setdefault(book, []).extend(LATIN_WORD.findall(VPL_REF.sub('', line).lower()))
    return [w for w in books.values() if w]


def latin_tei_parts(paths):
    """Perseus TEI files (Vergil, Caesar), one part per file: body text only,
    tags removed, lower-cased A-Z runs (same cleaning as op1_length_test.py)."""
    parts = []
    for path in paths:
        if not os.path.exists(path):
            continue
        s = open(path, encoding='utf-8').read()
        body = s[s.find('<body'):] or s
        words = re.findall(r'[a-z]+', re.sub(r'<[^>]+>', ' ', body).lower())
        if words:
            parts.append(words)
    return parts


DANTE_HEADER = re.compile(r'^(INFERNO|PURGATORIO|PARADISO|Canto [IVXLC]+)\s*$', re.M)
DANTE_STAGE = re.compile(r'\[[^\]]*\]')
DANTE_LINENUM = re.compile(r'\s+\d{1,3}\s*$', re.M)
ITALIAN_WORD = re.compile(r"[a-zàèéìòù]+(?:['’][a-zàèéìòù]+)*")


def italian_parts(path, kind='verse'):
    """Dante (verse: headers, stage directions and line numbers removed) or the
    cleaned Decameron running text (prose), a single part. The elision
    apostrophe is word-internal (l'altra = one word, apostrophe dropped), as in
    op1_length_test.py."""
    if not os.path.exists(path):
        return []
    s = open(path, encoding='utf-8').read()
    if kind == 'verse':
        s = DANTE_LINENUM.sub(' ', DANTE_HEADER.sub(' ', DANTE_STAGE.sub(' ', s)))
    words = [re.sub("['’]", '', w) for w in ITALIAN_WORD.findall(s.lower())]
    return [words] if words else []


# innermost element first, so a note nested in a note is removed completely
GREEK_DROP = re.compile(r'<(note|head|del)\b[^>]*>(?:(?!<\1\b).)*?</\1>', re.S)
GREEK_BOOK = re.compile(r'<div type="textpart" subtype="book"')
GREEK_WORD = re.compile(r'[α-ω]+')


def _greek_fold(s):
    """Accents, breathings, diaeresis and iota subscript removed, lower-cased;
    final sigma stays its own letter (as the Hebrew final forms)."""
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if not unicodedata.combining(c)).lower()


def greek_parts(path):
    """Dioscorides, De materia medica (First1KGreek TEI), one part per book:
    apparatus notes, headings and editorially deleted text removed, editorial
    additions kept; Greek letter runs after _greek_fold (the elision mark and
    digits are word boundaries)."""
    if not os.path.exists(path):
        return []
    s = open(path, encoding='utf-8').read()
    s = s[s.find('<body'):]
    while GREEK_DROP.search(s):
        s = GREEK_DROP.sub(' ', s)
    parts = []
    for book in GREEK_BOOK.split(s)[1:]:
        words = GREEK_WORD.findall(_greek_fold(re.sub(r'<[^>]+>', ' ', book)))
        if words:
            parts.append(words)
    return parts


EVA_TOKEN = re.compile(r'^[a-z]+$')


def naibbe_parts(path):
    """Naibbe ciphertext tokens (EVA-like), a single part."""
    if not os.path.exists(path):
        return []
    words = [t for t in open(path, encoding='utf-8').read().split() if EVA_TOKEN.match(t)]
    return [words] if words else []


def flat(parts):
    return [w for p in parts for w in p]
