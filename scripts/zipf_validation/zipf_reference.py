#!/usr/bin/env python3
"""Rank-frequency (Zipf) reference curves for the validation page.

Computes size-matched rank-frequency statistics for the reference corpora,
so they can be compared with the live Voynich curve (/api/zipf):

  - WLC Hebrew (Westminster Leningrad Codex, OSIS XML from openscriptures/morphhb)
  - Mishnah (Sefaria export, merged Hebrew text)
  - extended corpora (fetch_extra.py): Mishneh Torah, Targum Onkelos, Arabic
    in Arabic and Hebrew script, Gesta Romanorum, Hawaiian, Greek, Naibbe
  - Italian and Latin controls (fetch_italian.py, fetch_latin.py): Dante,
    Boccaccio, Caesar, Vergil

Hebrew-script tokens are consonantal orthographic words as written (proclitics
attached), niqqud and cantillation stripped; every corpus uses the same
cleaning as op1_length_test.py and op3_entropy_test.py. Each corpus is sampled
to SAMPLE_SIZE tokens as equal contiguous blocks from the middle of every
book/tractate, because type counts and the rank-frequency tail depend strongly
on corpus size. Corpora smaller than SAMPLE_SIZE are left out (Macer
Floridus, 13,967 tokens), except the Naibbe ciphertext (34,764 tokens, used
in full as the only cipher control).

The statistics MUST stay identical to the site's runtime implementation
(/api/zipf), which computes the Voynich and control curves live:
  - alpha, r2: least-squares fit of ln(f) on ln(rank) over ranks 1..FIT_MAX_RANK,
    restricted to types with f >= 2 (the hapax plateau would flatten the slope)
  - curve: relative frequency f/N at log-spaced ranks (factor CURVE_STEP)

Usage
  python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3
  python3 fetch_mishnah.py --out reference_corpora/mishnah --delay 0.4
  python3 fetch_italian.py --out reference_corpora/italian
  python3 fetch_latin.py --out reference_corpora/latin --delay 0.3
  python3 fetch_extra.py --out reference_corpora --delay 0.3
  python3 zipf_reference.py --wlc reference_corpora/wlc --mishnah reference_corpora/mishnah --json zipf.json
"""
import argparse
import collections
import glob
import json
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reference_texts as rt  # noqa: E402

SAMPLE_SIZE = 38000
FIT_MAX_RANK = 1000
CURVE_STEP = 1.12

NIQQUD = re.compile(r'[֑-ׇ]')
NONHEB = re.compile(r'[^א-ת֑-ׇ]')
HEBLET = re.compile(r'[א-ת]')
W_RE = re.compile(r'<w\b([^>]*)>(.*?)</w>', re.S)
MORPH_RE = re.compile(r'morph="([^"]*)"')
TAG_RE = re.compile(r'<[^>]*>')
PAREN_RE = re.compile(r'\([^)]*\)')
LATIN_RE = re.compile(r'[A-Za-z]')
GERESH = '׳״'


def wlc_books(directory, lang='H'):
    """Consonantal words per book (Hebrew sections only, per morph attribute)."""
    books = []
    for path in sorted(glob.glob(os.path.join(directory, '*.xml'))):
        s = open(path, encoding='utf-8').read()
        words = []
        for attrs, txt in W_RE.findall(s):
            m = MORPH_RE.search(attrs)
            if not m or m.group(1)[:1] != lang:
                continue
            w = NIQQUD.sub('', NONHEB.sub('', TAG_RE.sub('', txt)))
            if HEBLET.search(w):
                words.append(w)
        if words:
            books.append(words)
    return books


def mishnah_tractates(directory):
    """Consonantal words per tractate - cleaning as in op1_length_test.py."""
    tractates = []
    for path in sorted(glob.glob(os.path.join(directory, '*.txt'))):
        words = []
        for line in open(path, encoding='utf-8'):
            line = TAG_RE.sub(' ', line)
            if LATIN_RE.search(line):
                continue
            line = PAREN_RE.sub(' ', line)
            for tok in re.split(r'[^א-ת֑-ׇ]+', line):
                if not tok or any(g in tok for g in GERESH):
                    continue
                w = NIQQUD.sub('', tok)
                if w:
                    words.append(w)
        if words:
            tractates.append(words)
    return tractates


def middle_blocks(parts, size):
    """Equal contiguous blocks from the middle of every part, `size` tokens in total."""
    per = size // len(parts)
    out = []
    for words in parts:
        start = max(0, (len(words) - per) // 2)
        out.extend(words[start:start + per])
    return out


def zipf_stats(tokens):
    counts = sorted(collections.Counter(tokens).values(), reverse=True)
    n, v = len(tokens), len(counts)
    hapax = sum(1 for c in counts if c == 1)

    xs, ys = [], []
    for r, f in enumerate(counts[:FIT_MAX_RANK], 1):
        if f < 2:
            break
        xs.append(math.log(r))
        ys.append(math.log(f))
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    syy = sum((y - my) ** 2 for y in ys)
    slope = sxy / sxx
    r2 = (sxy * sxy) / (sxx * syy) if syy else 1.0

    curve, r = [], 1.0
    while round(r) <= v:
        rank = round(r)
        if not curve or curve[-1][0] != rank:
            curve.append([rank, round(counts[rank - 1] / n, 7)])
        r *= CURVE_STEP
    if curve[-1][0] != v:
        curve.append([v, round(counts[-1] / n, 7)])

    return {
        'tokens': n, 'types': v, 'hapax': hapax,
        'alpha': round(-slope, 3), 'r2': round(r2, 4), 'curve': curve,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--wlc', default='reference_corpora/wlc')
    ap.add_argument('--mishnah', default='reference_corpora/mishnah')
    ap.add_argument('--extra', default='reference_corpora',
                    help='base folder of the extended corpora (see fetch_extra.py)')
    ap.add_argument('--json', default='zipf.json')
    args = ap.parse_args()

    x = args.extra
    sources = (
        ('wlc', wlc_books, args.wlc),
        ('mishnah', mishnah_tractates, args.mishnah),
        ('mishnehTorah', rt.sefaria_parts, os.path.join(x, 'mishneh_torah')),
        ('onkelos', rt.sefaria_parts, os.path.join(x, 'onkelos')),
        ('arabic', rt.arabic_parts, os.path.join(x, 'arabic')),
        ('judeoArabic', lambda p: rt.sefaria_parts(p, judeo_arabic=True), os.path.join(x, 'judeo_arabic')),
        ('dante', lambda p: rt.italian_parts(p, 'verse'), os.path.join(x, 'italian', 'dante_commedia.txt')),
        ('boccaccio', lambda p: rt.italian_parts(p, 'prose'), os.path.join(x, 'italian', 'boccaccio_decameron.txt')),
        ('caesar', lambda p: rt.latin_tei_parts([p]), os.path.join(x, 'latin', 'caesar_bellum_gallicum.xml')),
        ('vergil', lambda p: rt.latin_tei_parts([p]), os.path.join(x, 'latin', 'vergil_aeneis.xml')),
        ('gesta', lambda p: rt.latin_script_parts([p]), os.path.join(x, 'latin_medieval', 'gesta_romanorum.txt')),
        ('hawaiian', rt.hawaiian_parts, os.path.join(x, 'hawaiian', 'haw1868_vpl.txt')),
        ('greek', rt.greek_parts, os.path.join(x, 'greek', 'dioscorides_materia_medica.xml')),
        ('naibbe', rt.naibbe_parts, os.path.join(x, 'naibbe', 'nathist_ciphertext.txt')),
    )
    out = {'sampleSize': SAMPLE_SIZE, 'fitMaxRank': FIT_MAX_RANK, 'series': {}}
    for key, loader, path in sources:
        parts = loader(path) if os.path.exists(path) else []
        if not parts:
            print(f'{key}: no data in {path}, skipped')
            continue
        full = [w for p in parts for w in p]
        stats = zipf_stats(middle_blocks(parts, SAMPLE_SIZE))
        stats['corpusTokens'] = len(full)
        stats['parts'] = len(parts)
        out['series'][key] = stats
        print(f"{key}: {len(parts)} parts, {len(full)} tokens; sample {stats['tokens']} tokens, "
              f"{stats['types']} types, alpha {stats['alpha']}, R2 {stats['r2']}")

    with open(args.json, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False)
    print(f'written to {args.json}')


if __name__ == '__main__':
    main()
