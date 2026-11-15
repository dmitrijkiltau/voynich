"""Shared helpers of the equal-size test (see DESIGN.md): corpora, windows, statistics.

Everything here is frozen by hash (design.json). The six manuscript metrics come from
naibbe_cipher_test/metrics.py; the Zipf statistics from the Zipf toolkit (original zipf_stats).
"""
import collections, glob, hashlib, json, os, random, re, sys

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(T))
CORPORA = ROOT + '/reference_corpora'          # downloaded, git-ignored (scripts/zipf_validation/fetch_*.py)
sys.path.insert(0, T + '/mechanism_test'); sys.path.insert(0, T + '/naibbe_cipher_test')
import mech as K                                # Chain (order-2 glyph Markov), language_tokens helpers
import metrics as M                             # frozen metric set; M.zr is the Zipf toolkit
import naibbe_core as NC
zr = M.zr
import reference_texts as rt                    # on the path via metrics.py (zipfkit)

SIZES = [30000, 10000]                          # primary first
SEEDS = list(range(10))                         # Naibbe / Markov-2 / shuffle seeds
SLIDE = {30000: 2000, 10000: 2500}              # stride of the overlapping Voynich sensitivity windows
TOKEN = K.TOKEN

filesha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def tree_sha(path):
    """SHA-256 over the sorted relative names and the bytes of a corpus file or folder."""
    h = hashlib.sha256()
    files = [path] if os.path.isfile(path) else sorted(glob.glob(os.path.join(path, '**', '*'), recursive=True))
    for f in files:
        if os.path.isfile(f):
            h.update(os.path.relpath(f, path).encode('utf-8') if os.path.isdir(path) else b'')
            h.update(open(f, 'rb').read())
    return h.hexdigest()


# key -> (family, loader, path relative to CORPORA). Same sources and cleaning as zipf_validation/zipf_reference.py.
SOURCES = {
    'wlc':          ('hebrew',   zr.wlc_books,            'wlc'),
    'mishnah':      ('hebrew',   zr.mishnah_tractates,    'mishnah'),
    'mishnehTorah': ('hebrew',   rt.sefaria_parts,        'mishneh_torah'),
    'onkelos':      ('aramaic',  rt.sefaria_parts,        'onkelos'),
    'arabic':       ('arabic',   rt.arabic_parts,         'arabic'),
    'judeoArabic':  ('arabic',   lambda p: rt.sefaria_parts(p, judeo_arabic=True), 'judeo_arabic'),
    'dante':        ('italian',  lambda p: rt.italian_parts(p, 'verse'), 'italian/dante_commedia.txt'),
    'boccaccio':    ('italian',  lambda p: rt.italian_parts(p, 'prose'), 'italian/boccaccio_decameron.txt'),
    'caesar':       ('latin',    lambda p: rt.latin_tei_parts([p]),      'latin/caesar_bellum_gallicum.xml'),
    'vergil':       ('latin',    lambda p: rt.latin_tei_parts([p]),      'latin/vergil_aeneis.xml'),
    'gesta':        ('latin',    lambda p: rt.latin_script_parts([p]),   'latin_medieval/gesta_romanorum.txt'),
    'hawaiian':     ('hawaiian', rt.hawaiian_parts,       'hawaiian/haw1868_vpl.txt'),
    'greek':        ('greek',    rt.greek_parts,          'greek/dioscorides_materia_medica.xml'),
}


def load_natural(key):
    """Parts (books/tractates) of one reference text, in sorted file order."""
    family, loader, rel = SOURCES[key]
    p = os.path.join(CORPORA, rel)
    return loader(p) if os.path.exists(p) else []


def voynich_stream():
    """All consensus tokens in file (= manuscript) order, all loci, all folios."""
    out = []
    for line in open(ROOT + '/workfiles/voynich_konsens.tsv', encoding='utf-8'):
        if line.startswith('#') or '\t' not in line:
            continue
        for t in line.rstrip('\n').split('\t', 1)[1].split(' '):
            m = TOKEN.match(t)
            if m:
                out.append(m.group(1))
    return out


def tiles(tokens, size):
    """Non-overlapping full windows, from the start."""
    return [tokens[i:i + size] for i in range(0, len(tokens) - size + 1, size)]


def slides(tokens, size, stride):
    """Overlapping windows (sensitivity only)."""
    return [tokens[i:i + size] for i in range(0, len(tokens) - size + 1, stride)]


def zstat(tokens):
    """Hapax share (of types), Zipf alpha (original fit), number of fitted ranks."""
    z = zr.zipf_stats(tokens)
    c = collections.Counter(tokens)
    fit = min(zr.FIT_MAX_RANK, sum(1 for v in c.values() if v >= 2))
    return {'tokens': len(tokens), 'types': z['types'], 'hapax_share': round(z['hapax'] / z['types'], 4),
            'alpha': z['alpha'], 'fit_ranks': fit}


def shuffled_first(tokens, size, seed):
    t = list(tokens); random.Random(seed).shuffle(t)
    return t[:size]


def median(xs):
    s = sorted(xs); n = len(s)
    return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2


def naibbe_streams(tables_csv, plaintext, seeds):
    """Naibbe v1 ciphertext of the frozen Pliny plaintext, one full token stream per seed."""
    tab = NC.load_tables(tables_csv)
    lines = [l.strip() for l in open(plaintext, encoding='utf-8') if l.strip()]
    out = {}
    for s in seeds:
        nb = NC.Naibbe(tab, s); toks = []
        for l in lines:
            toks += nb.encrypt_line(l)[1]
        out[s] = [t for t in toks if t]
    return out


def markov_streams(train, n, seeds):
    chain = K.Chain(train)
    return {s: [chain.word(r) for _ in range(n)] for s, r in ((s, random.Random(s)) for s in seeds)}
