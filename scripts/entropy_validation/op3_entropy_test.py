#!/usr/bin/env python3
"""OP3 test - conditional entropy (H1/H2) against the Hebrew/Aramaic reference.

Checks the OP3 finding ("niqqud vocalization does not sufficiently explain
Voynichese's low second-order entropy") with a from-scratch, reproducible
measurement against the real WLC reference text - no cached numbers.

Measurement levels
  H1 - unigram (grapheme) entropy. Control value: should roughly match
       across corpus and reference if the alphabet sizes are comparable;
       mainly reported so H2 can be read against a baseline.
  H2 - conditional entropy H(c_i | c_{i-1}), computed strictly WORD-INTERNAL
       (bigrams never cross a word boundary - consistent with the rest of
       the Voynich entropy literature, see op1_length_test.py convention
       for the corpus side).

Reference: WLC (openscriptures/morphhb, OSIS-XML), Hebrew and Aramaic
sections separated via the morph attribute (H.../A...), same source and
same `<w>`-parsing approach as op1_length_test.py. Three WLC variants:
"vocalized" (the headline value) = consonants + true vowel points only
(niqqud, NIQQUD_ONLY), cantillation excluded; "full" = consonants + all
combining marks \\u0591-\\u05C7 (niqqud AND cantillation, the NIQQUD range of
op1_length_test.py), reported separately; "unvocalized" = consonants only.

Extended corpora (Mishneh Torah, Targum Onkelos vocalized and unvocalized,
Arabic in Arabic and Hebrew script, medieval Latin, Hawaiian, Greek, Naibbe
ciphertext) are loaded via reference_texts.py from --extra (see
fetch_extra.py); missing sources are skipped.

Optional third comparison: the project's own grammar-informed pseudo-word
generator, queried live from /api/gibberish/protocol. This part needs
network access to voynich.kiltau.com and is skipped with --no-generator or
automatically if the request fails - the WLC/manuscript comparison (the
actual OP3 reference test) works fully offline.

Usage
  python3 op3_entropy_test.py --wlc reference_corpora/wlc --json results.json
  python3 op3_entropy_test.py --no-generator     # offline-only, no API call
"""
import argparse
import glob
import json
import math
import os
import re
import sys
import urllib.request
from collections import Counter

sys.path.insert(0, os.environ.get('VOYNICH_TOOLS', os.path.dirname(os.path.abspath(__file__))))
import stolfi  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reference_texts as rt  # noqa: E402

# --------------------------------------------------------------------------
# Entropy core - shared by all three sides (manuscript / WLC / generator)
# --------------------------------------------------------------------------
def h1_h2(words):
    """H1 (unigram) and H2 (word-internal bigram conditional entropy, bit)
    over an arbitrary alphabet of single characters. `words` is a list of
    strings; each string is one orthographic unit (bigrams never cross a
    word boundary)."""
    uni = Counter()
    bi = Counter()        # (prev, cur)
    ctx = Counter()       # totals per left-context character
    for w in words:
        if not w:
            continue
        for ch in w:
            uni[ch] += 1
        for a, b in zip(w, w[1:]):
            bi[(a, b)] += 1
            ctx[a] += 1

    n_uni = sum(uni.values())
    H1 = -sum((c / n_uni) * math.log2(c / n_uni) for c in uni.values()) if n_uni else 0.0

    n_bi = sum(bi.values())
    H2 = 0.0
    if n_bi:
        # group bigrams by left context once, instead of re-scanning bi.items() per context
        by_ctx = {}
        for (a, b), c in bi.items():
            by_ctx.setdefault(a, []).append(c)
        for a, ctx_total in ctx.items():
            p_ctx = ctx_total / n_bi
            h_cond = -sum((c / ctx_total) * math.log2(c / ctx_total) for c in by_ctx[a])
            H2 += p_ctx * h_cond

    return {
        'n_words': len(words), 'n_chars': n_uni, 'n_bigrams': n_bi,
        'alphabet_size': len(uni), 'H1': round(H1, 3), 'H2': round(H2, 3),
    }


# --------------------------------------------------------------------------
# Voynich manuscript side - same conventions as op1_length_test.py
# (H-layer, is_certain(), plain a-z EVA tokens only)
# --------------------------------------------------------------------------
EVA_WORD = re.compile(r'^[a-z]+$')


def manuscript_words(transcriptor='H'):
    """Certain words of one transcriber layer, or of the corpus base when transcriptor is
    'consensus' (corpus.py, text view; spec scripts/CORPUS.md)."""
    if transcriptor == 'consensus':
        import corpus
        return [w for w in corpus.words('textCertain') if EVA_WORD.match(w)]
    words = []
    for path in stolfi.corpus_files():
        for _fol, _locus, tr, text in stolfi.iter_locus_lines(path):
            if tr != transcriptor:
                continue
            for t in stolfi.tokenize(text):
                if stolfi.is_certain(t) and EVA_WORD.match(t):
                    words.append(t)
    return words


# --------------------------------------------------------------------------
# WLC side - same <w>/morph parsing as op1_length_test.py's wlc_words(),
# but returns cleaned character strings instead of lengths, in two flavors
# (vocalized / unvocalized).
# --------------------------------------------------------------------------
NIQQUD = re.compile(r'[\u0591-\u05C7]')    # niqqud + cantillation, same range as op1_length_test.py
NIQQUD_ONLY = re.compile(r'[\u05B0-\u05BD\u05BF\u05C1\u05C2\u05C7]')  # true vowel points, no cantillation
CANTILLATION = re.compile(r'[\u0591-\u05AF]')
HEBLET = re.compile(r'[\u05D0-\u05EA]')
NONHEB = re.compile(r'[^\u05D0-\u05EA\u0591-\u05C7]')  # anything that is not a Hebrew letter or point
W_RE = re.compile(r'<w\b([^>]*)>(.*?)</w>', re.S)
MORPH_RE = re.compile(r'morph="([^"]*)"')
TAG_RE = re.compile(r'<[^>]+>')


def wlc_words(directory, lang='H'):
    """Returns (fully_vocalized, niqqud_only, unvocalized) cleaned strings
    per orthographic word for the given language section (H=Hebrew,
    A=Aramaic, per morph attribute first character).

    fully_vocalized - consonants + niqqud + cantillation (broad, matches
                       op1_length_test.py's NIQQUD range)
    niqqud_only     - consonants + true vowel points, cantillation stripped
    unvocalized     - consonants only
    """
    full, niq, unvoc = [], [], []
    for path in sorted(glob.glob(os.path.join(directory, '*.xml'))):
        s = open(path, encoding='utf-8').read()
        for attrs, txt in W_RE.findall(s):
            m = MORPH_RE.search(attrs)
            if not m or m.group(1)[:1] != lang:
                continue
            raw = TAG_RE.sub('', txt)
            raw = NONHEB.sub('', raw)          # drop the OSIS '/' morpheme separator etc.
            if not HEBLET.search(raw):
                continue
            full.append(raw)
            niq.append(CANTILLATION.sub('', raw))
            unvoc.append(NIQQUD.sub('', raw))
    return full, niq, unvoc


# --------------------------------------------------------------------------
# Generator side (optional, online) - /api/gibberish/protocol
# --------------------------------------------------------------------------
def generator_words(seed=42, word_count=500, run_count=100,
                     base='https://voynich.kiltau.com'):
    url = (f"{base}/api/gibberish/protocol?seed={seed}"
           f"&wordCount={word_count}&runCount={run_count}&perWord=false")
    req = urllib.request.Request(url, headers={"User-Agent": "voynich-op3-audit/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    words = []
    for run in data['protocol']['runs']:
        words.extend(run.get('words', []))
    return words, data['protocol']


# --------------------------------------------------------------------------
CANON_EVA = set("abcdefghiklmnopqrstxyz")  # tolerant superset; alphabet_size in output shows what's actually used


def clean_eva(words):
    return [w for w in words if set(w) <= CANON_EVA]


ROW = '{label:52s} {n_words:>8d} {alphabet_size:>5d} {H1:7.3f} {H2:7.3f}'


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                  formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--wlc', default='reference_corpora/wlc',
                     help='folder with WLC OSIS-XML files (see fetch_wlc.py)')
    ap.add_argument('--extra', default='reference_corpora',
                     help='base folder of the extended corpora (see fetch_extra.py); '
                          'missing sources are skipped')
    ap.add_argument('--layers', default='H', help="Voynich transcriptor layers, comma-separated; 'consensus' = corpus base")
    ap.add_argument('--no-generator', action='store_true',
                     help='skip the live /api/gibberish/protocol comparison (offline-only run)')
    ap.add_argument('--generator-seeds', default='42,7,123',
                     help='comma-separated seeds for the generator stability check')
    ap.add_argument('--api-base', default='https://voynich.kiltau.com')
    ap.add_argument('--json', help='write results as JSON')
    args = ap.parse_args()

    rows = []

    for tr in args.layers.split(','):
        words = clean_eva(manuscript_words(tr.strip()))
        if words:
            rows.append(dict(label=f'Voynich {tr.strip()}-layer (EVA, word-internal)', **h1_h2(words)))

    if os.path.isdir(args.wlc):
        for lang, name in (('H', 'Hebrew'), ('A', 'Aramaic')):
            full, niq, unvoc = wlc_words(args.wlc, lang)
            if not full:
                continue
            rows.append(dict(label=f'WLC {name} - full (niqqud+cantillation)', **h1_h2(full)))
            rows.append(dict(label=f'WLC {name} - niqqud only (no cantillation)', **h1_h2(niq)))
            rows.append(dict(label=f'WLC {name} - unvocalized (consonants only)', **h1_h2(unvoc)))
    else:
        print(f'WLC folder not found: {args.wlc} - run fetch_wlc.py first. '
              'Continuing without Hebrew reference.', file=sys.stderr)

    x = args.extra
    extra = [
        (rt.sefaria_parts(os.path.join(x, 'mishneh_torah')),
         'Mishneh Torah - unvocalized (consonants only)'),
        (rt.sefaria_parts(os.path.join(x, 'onkelos'), vocalized=True),
         'Targum Onkelos - niqqud only (Yemenite Taj)'),
        (rt.sefaria_parts(os.path.join(x, 'onkelos')),
         'Targum Onkelos - unvocalized (consonants only)'),
        (rt.sefaria_parts(os.path.join(x, 'judeo_arabic'), judeo_arabic=True),
         'Judeo-Arabic - Guide, Munk 1856 (Hebrew letters)'),
        (rt.arabic_parts(os.path.join(x, 'arabic')),
         'Arabic - Ibn al-Baytar, al-Jamic (unvocalized)'),
        (rt.latin_script_parts([os.path.join(x, 'latin_medieval', 'macer_floridus.txt')]),
         'Control medieval Latin - Macer Floridus (verse)'),
        (rt.latin_script_parts([os.path.join(x, 'latin_medieval', 'gesta_romanorum.txt')]),
         'Control medieval Latin - Gesta Romanorum (prose)'),
        (rt.hawaiian_parts(os.path.join(x, 'hawaiian', 'haw1868_vpl.txt')),
         'Control Hawaiian - Baibala Hemolele (1868)'),
        (rt.greek_parts(os.path.join(x, 'greek', 'dioscorides_materia_medica.xml')),
         'Control Greek - Dioscorides, De materia medica (unaccented)'),
        (rt.naibbe_parts(os.path.join(x, 'naibbe', 'nathist_ciphertext.txt')),
         'Control Naibbe cipher - Pliny ciphertext (EVA)'),
    ]
    for parts, label in extra:
        if parts:
            rows.append(dict(label=label, **h1_h2(rt.flat(parts))))

    gen_meta = []
    if not args.no_generator:
        for seed in args.generator_seeds.split(','):
            seed = seed.strip()
            try:
                words, proto = generator_words(seed=seed, base=args.api_base)
            except Exception as e:  # noqa: BLE001 - network is optional here
                print(f'Generator request failed (seed={seed}): {e}', file=sys.stderr)
                continue
            words = clean_eva(words)
            result = h1_h2(words)
            rows.append(dict(label=f'Generator /api/gibberish/protocol (seed={seed})', **result))
            gen_meta.append({'seed': seed, 'meanGraphH_api': proto.get('meanGraphH'), **result})

    if not rows:
        print('No data at all - at least run manuscript_words() offline, or provide --wlc.',
              file=sys.stderr)
        sys.exit(1)

    hdr = '{:52s} {:>8s} {:>5s} {:>7s} {:>7s}'.format('Corpus', 'n_words', 'alph', 'H1(bit)', 'H2(bit)')
    print(hdr)
    print('-' * len(hdr))
    for d in rows:
        print(ROW.format(**d))

    if len(gen_meta) > 1:
        h2s = [g['H2'] for g in gen_meta]
        print(f"\nGenerator H2 stability across {len(h2s)} seeds: "
              f"min={min(h2s):.3f}  max={max(h2s):.3f}  spread={max(h2s)-min(h2s):.3f} bit")

    if args.json:
        with open(args.json, 'w', encoding='utf-8') as fh:
            json.dump({'rows': rows, 'generator_runs': gen_meta}, fh, ensure_ascii=False, indent=1)
        print(f"\nWritten to {args.json}")


if __name__ == '__main__':
    main()
