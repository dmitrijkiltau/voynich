#!/usr/bin/env python3
"""OP1 test - word-length distribution against a Semitic reference.

Checks the OP1 thesis ("The word-length distribution in the Voynich corpus
is too narrow for free Semitic morphology") with scale-invariant metrics
against a real Semitic reference distribution.

Measurement levels
  1. EVA glyphs        - the unit OP1 is formulated in. Independent of the
                         mapping model.
  2. Hebrew letters    - consonant skeleton per /api/mapping + R2
                         (^o = ayin, word-internal o = cholam).
                         Hypothesis-dependent, therefore only a
                         supplementary measurement.

Reference: WLC (openscriptures/morphhb, OSIS-XML), Hebrew and Aramaic
sections separated via the morph attribute (H.../A...). Optional control
reference: any Latin TEI file (non-Semitic, shows that the metrics are
discriminative at all). Extended corpora (Mishneh Torah, Targum Onkelos,
Arabic in Arabic and Hebrew script, medieval Latin, Hawaiian, Greek,
Naibbe ciphertext) via fetch_extra.py / reference_texts.py, folder --extra.

Usage
  python3 op1_length_test.py --wlc DIR [--latin FILE ...] [--json OUT]

The WLC folder contains the book files (Gen.xml, Exod.xml, ...). The script
downloads nothing; the reference data must be provided separately.

Corpus side: H/C/F layers from stolfi.py, which lives right next to this
script (or wherever VOYNICH_TOOLS points). stolfi.py itself looks for the
collective files voynich_layers_*.tsv in VOYNICH_DATA / VOYNICH_CORPUS or, if
unset, in its own directory - see README, section "Transcription corpus".
No API numbers - all corpus values come from the local transcriptions.
"""
import argparse
import glob
import json
import math
import os
import re
import statistics
import sys
from collections import Counter

sys.path.insert(0, os.environ.get('VOYNICH_TOOLS', os.path.dirname(os.path.abspath(__file__))))
import stolfi  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reference_texts as rt  # noqa: E402

# --------------------------------------------------------------------------
# EVA -> Hebrew letters (consonant skeleton)
# Inventory from GET /api/mapping, position rule from R2.
# --------------------------------------------------------------------------
GRAPHEMES = ['aiin', 'ai', 'oo', 'ee', 'ii', 'ch', 'sh']   # longest match first
LETTERS = {
    'aiin': 3,   # ayin + yod + nun sofit
    'ai': 1,     # patach + yod   -> 1 letter
    'oo': 1,     # vav (cholam male)
    'ii': 1,     # yod + chiriq   -> 1 letter
    'ee': 0,     # tsere          -> pure niqqud
    'e': 0,      # segol          -> pure niqqud
    'ch': 1, 'sh': 1,
}
SINGLE = set('abcdfghklmnpqrstyeio')
EVA_WORD = re.compile(r'^[a-z]+$')


def graphemes(tok):
    out, i = [], 0
    while i < len(tok):
        for g in GRAPHEMES:
            if tok.startswith(g, i):
                out.append(g)
                i += len(g)
                break
        else:
            out.append(tok[i])
            i += 1
    return out


def heb_letters(tok, i_as_yod=True):
    n = 0
    for idx, g in enumerate(graphemes(tok)):
        if g in LETTERS:
            n += LETTERS[g]
        elif g == 'o':
            n += 1 if idx == 0 else 0          # R2
        elif g == 'i':
            n += 1 if i_as_yod else 0
        elif g in SINGLE:
            n += 1
    return n


# --------------------------------------------------------------------------
# Corpus side
# --------------------------------------------------------------------------
def corpus_tokens(transcriptor='H'):
    """Certain tokens of one transcriber layer, or of the corpus base when transcriptor is
    'consensus' (corpus.py, text view; spec scripts/CORPUS.md)."""
    if transcriptor == 'consensus':
        import corpus
        return [w for w in corpus.words('textCertain') if EVA_WORD.match(w)]
    toks = []
    for path in stolfi.corpus_files():
        for _fol, _locus, tr, text in stolfi.iter_locus_lines(path):
            if tr != transcriptor:
                continue
            for t in stolfi.tokenize(text):
                if stolfi.is_certain(t) and EVA_WORD.match(t):
                    toks.append(t)
    return toks


# --------------------------------------------------------------------------
# Reference side
# --------------------------------------------------------------------------
NIQQUD = re.compile(r'[\u0591-\u05C7]')
HEBLET = re.compile(r'[\u05D0-\u05EA]')
W_RE = re.compile(r'<w\b([^>]*)>(.*?)</w>', re.S)
MORPH_RE = re.compile(r'morph="([^"]*)"')


def _heb_len(s):
    return len(HEBLET.findall(NIQQUD.sub('', s)))


def wlc_words(directory, lang='H'):
    """(length, proclitic count, stem length) per orthographic word."""
    out = []
    for path in sorted(glob.glob(os.path.join(directory, '*.xml'))):
        s = open(path, encoding='utf-8').read()
        for attrs, txt in W_RE.findall(s):
            m = MORPH_RE.search(attrs)
            if not m or m.group(1)[:1] != lang:
                continue
            clean = NIQQUD.sub('', re.sub(r'<[^>]+>', '', txt))
            n = _heb_len(clean)
            if n == 0:
                continue
            pre = 0
            for seg in m.group(1)[1:].split('/')[:-1]:
                if seg[:1] in ('C', 'R', 'T', 'D'):   # conjunction / preposition / article
                    pre += 1
                else:
                    break
            parts = [p for p in clean.split('/') if _heb_len(p) > 0]
            stem = _heb_len(''.join(parts[pre:])) if len(parts) > pre else n
            out.append((n, pre, stem))
    return out


TAG_RE = re.compile(r'<[^>]*>')
PAREN_RE = re.compile(r'\([^)]*\)')
LATIN_RE = re.compile(r'[A-Za-z]')
GERESH = '\u05f3\u05f4'


def mishnah_words(directory):
    """Word lengths (letters) from the Sefaria Mishnah export (txt/merged).

    The order of cleaning matters: HTML tags first, since the Vilna page
    markers (<i data-overlay="Vilna Pages" data-value="לז:">) carry Hebrew
    numeral letters in their attribute that would otherwise leak through as
    tokens. Then header lines and 'Chapter N' (in Latin script), then
    parenthesized Bible references.
    """
    out = []
    for path in sorted(glob.glob(os.path.join(directory, '*.txt'))):
        for line in open(path, encoding='utf-8'):
            line = TAG_RE.sub(' ', line)
            if LATIN_RE.search(line):          # header lines, URLs, 'Chapter N'
                continue
            line = PAREN_RE.sub(' ', line)     # Bible references
            for tok in re.split(r'[^\u05D0-\u05EA\u0591-\u05C7]+', line):
                if not tok or any(g in tok for g in GERESH):
                    continue                   # skip abbreviations
                n = _heb_len(tok)
                if n:
                    out.append(n)
    return out


def latin_words(path):
    s = open(path, encoding='utf-8').read()
    body = s[s.find('<body'):] or s
    return [len(w) for w in re.findall(r'[A-Za-z]+', re.sub(r'<[^>]+>', ' ', body).lower())]


DANTE_HEADER = re.compile(r'^(INFERNO|PURGATORIO|PARADISO|Canto [IVXLC]+)\s*$', re.M)
DANTE_STAGE = re.compile(r'\[[^\]]*\]')          # stage directions / prose inserts
DANTE_LINENUM = re.compile(r'\s+\d{1,3}\s*$', re.M)   # line numbers at verse end


def italian_words(path, kind='verse'):
    """kind='verse' -> Dante Commedia TXT (IvanBongiorni edition, line numbers/
    stage directions removed). kind='prose' -> running-text file (already
    cleaned, e.g. extracted from the Decameron JSON of the pasta41 repo)."""
    s = open(path, encoding='utf-8').read()
    if kind == 'verse':
        s = DANTE_STAGE.sub(' ', s)
        s = DANTE_HEADER.sub(' ', s)
        s = DANTE_LINENUM.sub(' ', s)
    # In Italian the apostrophe is a word-internal elision mark (l'altra, ch'io,
    # d'un), not a word boundary. Do not split on it, otherwise every elision
    # breaks into an artificial 1-3-letter fragment ('l, ch, d, ...) plus the
    # following word - 6.3% of Dante's words are affected. Strip leading/trailing
    # apostrophes (quotation).
    words = re.findall(r"[A-Za-zàèéìòùÀÈÉÌÒÙ]+(?:['\u2019][A-Za-zàèéìòùÀÈÉÌÒÙ]+)*", s.lower())
    return [len(w.replace("'", '').replace('\u2019', '')) for w in words]


# --------------------------------------------------------------------------
# Kennzahlen
# --------------------------------------------------------------------------
def stats(vals, label):
    vals = sorted(vals)
    n = len(vals)
    mean = statistics.fmean(vals)
    sd = statistics.pstdev(vals)
    q1, q3 = vals[n // 4], vals[3 * n // 4]
    cnt = Counter(vals)
    H = -sum((c / n) * math.log2(c / n) for c in cnt.values())
    skew = sum((x - mean) ** 3 for x in vals) / n / sd ** 3 if sd else 0.0
    kurt = sum((x - mean) ** 4 for x in vals) / n / sd ** 4 - 3 if sd else 0.0
    return {
        'label': label, 'n': n, 'mean': round(mean, 3), 'sd': round(sd, 3),
        'CV': round(sd / mean, 4), 'QCD': round((q3 - q1) / (q3 + q1), 4),
        'skew': round(skew, 3), 'exkurt': round(kurt, 3),
        'H_bit': round(H, 3), 'median': statistics.median(vals),
        'q1': q1, 'q3': q3, 'min': vals[0], 'max': vals[-1],
        'best3': best_window(vals, 3), 'best5': best_window(vals, 5),
        'hist_pct': {str(k): round(100 * v / n, 3) for k, v in sorted(cnt.items())},
    }


def best_window(vals, width):
    c = Counter(vals)
    n = len(vals)
    p, s = max((sum(c.get(i, 0) for i in range(s, s + width)) / n, s)
               for s in range(min(vals), max(vals) + 1))
    return {'from': s, 'to': s + width - 1, 'share_pct': round(100 * p, 2)}


ROW = ('{label:44s} {n:>7d} {mean:6.2f} {sd:5.2f} {CV:6.3f} {QCD:6.3f} '
       '{skew:+7.3f} {exkurt:+7.3f} {H_bit:7.3f}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--wlc', default='reference_corpora/wlc',
                     help='folder with WLC OSIS-XML files (default matches fetch_all.py)')
    ap.add_argument('--mishnah', default='reference_corpora/mishnah',
                     help='folder with Sefaria Mishnah txt files (Hebrew/merged)')
    ap.add_argument('--italian-verse', default='reference_corpora/italian/dante_commedia.txt',
                     help='Dante Commedia TXT (IvanBongiorni edition)')
    ap.add_argument('--italian-prose', default='reference_corpora/italian/boccaccio_decameron.txt',
                     help='cleaned Boccaccio/Decameron running-text file')
    ap.add_argument('--latin', nargs='*',
                     default=sorted(glob.glob('reference_corpora/latin/*.xml')),
                     help='TEI-XML as control reference')
    ap.add_argument('--extra', default='reference_corpora',
                     help='base folder of the extended corpora (see fetch_extra.py)')
    ap.add_argument('--layers', default='H,C,F', help="transcriber layers, comma-separated; 'consensus' = corpus base")
    ap.add_argument('--json', help='write results as JSON')
    ap.add_argument('--skip', nargs='*', default=[],
                     help='skip references, e.g. --skip mishnah italian extra')
    args = ap.parse_args()

    def present(path):
        return path and os.path.exists(path)

    rows = []
    for tr in args.layers.split(','):
        toks = corpus_tokens(tr.strip())
        if not toks:
            continue
        rows.append(stats([len(t) for t in toks], f'Voynich {tr}-layer token - EVA glyphs'))
        rows.append(stats([heb_letters(t) for t in toks], f'Voynich {tr}-layer token - Hebrew letters'))
        if tr.strip() == 'H':
            typs = sorted(set(toks))
            rows.append(stats([len(t) for t in typs], 'Voynich H-layer type   - EVA glyphs'))
            rows.append(stats([heb_letters(t) for t in typs], 'Voynich H-layer type   - Hebrew letters'))

    if 'wlc' not in args.skip and present(args.wlc):
        for lang, name in (('H', 'Hebrew'), ('A', 'Aramaic')):
            w = wlc_words(args.wlc, lang)
            if not w:
                continue
            rows.append(stats([x[0] for x in w], f'WLC {name} token - letters'))
            if lang == 'H':
                rows.append(stats([x[2] for x in w], 'WLC Hebrew - stem without proclitics'))
                rows.append(stats([x[1] for x in w], 'WLC Hebrew - proclitics per word'))

    if 'mishnah' not in args.skip and present(args.mishnah):
        mw = mishnah_words(args.mishnah)
        if mw:
            rows.append(stats(mw, 'Mishnah (Sefaria) token - letters'))

    if 'italian' not in args.skip:
        if present(args.italian_verse):
            rows.append(stats(italian_words(args.italian_verse, 'verse'),
                               'Control Italian - Dante, Commedia (verse, c. 1321)'))
        if present(args.italian_prose):
            rows.append(stats(italian_words(args.italian_prose, 'prose'),
                               'Control Italian - Boccaccio, Decameron (prose, c. 1350)'))

    if 'latin' not in args.skip:
        for p in args.latin:
            if present(p):
                rows.append(stats(latin_words(p), f'Control {os.path.basename(p)}'))

    if 'extra' not in args.skip:
        x = args.extra
        extra = [
            (rt.sefaria_parts(os.path.join(x, 'mishneh_torah')),
             'Mishneh Torah (medieval Hebrew) token - letters'),
            (rt.sefaria_parts(os.path.join(x, 'onkelos')),
             'Targum Onkelos (Aramaic) token - letters'),
            (rt.sefaria_parts(os.path.join(x, 'judeo_arabic'), judeo_arabic=True),
             'Judeo-Arabic - Guide, Munk 1856 token - letters'),
            (rt.arabic_parts(os.path.join(x, 'arabic')),
             'Arabic - Ibn al-Baytar, al-Jamic token - letters'),
            (rt.latin_script_parts([os.path.join(x, 'latin_medieval', 'macer_floridus.txt')]),
             'Control medieval Latin - Macer Floridus (verse, 11th c.)'),
            (rt.latin_script_parts([os.path.join(x, 'latin_medieval', 'gesta_romanorum.txt')]),
             'Control medieval Latin - Gesta Romanorum (prose, 14th c.)'),
            (rt.hawaiian_parts(os.path.join(x, 'hawaiian', 'haw1868_vpl.txt')),
             'Control Hawaiian - Baibala Hemolele (1868)'),
            (rt.greek_parts(os.path.join(x, 'greek', 'dioscorides_materia_medica.xml')),
             'Control Greek - Dioscorides, De materia medica (1st c.)'),
            (rt.naibbe_parts(os.path.join(x, 'naibbe', 'nathist_ciphertext.txt')),
             'Control Naibbe cipher - Pliny ciphertext, EVA glyphs'),
        ]
        for parts, label in extra:
            if parts:
                rows.append(stats([len(w) for w in rt.flat(parts)], label))

    if not rows:
        print('No data found. Run fetch_all.py first or specify paths with '
              '--wlc/--mishnah/--italian-verse/--italian-prose/--latin.',
              file=sys.stderr)
        sys.exit(1)

    hdr = ('{:44s} {:>7s} {:>6s} {:>5s} {:>6s} {:>6s} {:>7s} {:>7s} {:>7s}'
           .format('Distribution', 'n', 'mean', 'sd', 'CV', 'QCD', 'Skew', 'ExKurt', 'H(bit)'))
    print(hdr)
    print('-' * len(hdr))
    for d in rows:
        print(ROW.format(**d))
    print()
    for d in rows:
        print(f"{d['label']:44s} best 3-wide window {d['best3']['from']}-{d['best3']['to']}: "
              f"{d['best3']['share_pct']:5.2f} %   best 5-wide window "
              f"{d['best5']['from']}-{d['best5']['to']}: {d['best5']['share_pct']:5.2f} %")

    if args.json:
        json.dump(rows, open(args.json, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
