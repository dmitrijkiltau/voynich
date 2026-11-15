"""Shared helpers of the language-split test (see DESIGN.md): folio token lists, strata, sampler, quick metrics."""
import hashlib, json, os, random, sys
from collections import defaultdict

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(T))
sys.path.insert(0, T + '/mechanism_test'); sys.path.insert(0, T + '/naibbe_cipher_test')
import mech as K       # TOKEN regex
import metrics as M    # frozen metric set: pos_mi(), M.op3.h1_h2()

filesha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
META = ROOT + '/workfiles/voynich_folio_meta.json'; KONS = ROOT + '/workfiles/voynich_konsens.tsv'
METRICS = ['H1', 'H2', 'posMI', 'mean_len']
N_DRAWS = 200; N_PERM = 4000; SEED = 20261115


def folio_tokens():
    """folio -> consensus tokens (all loci, file order); folio -> (class, subject, hand)."""
    meta = {f['folio']: f for f in json.load(open(META, encoding='utf-8'))['folios']}
    toks = defaultdict(list)
    for line in open(KONS, encoding='utf-8'):
        if line.startswith('#') or '\t' not in line:
            continue
        loc, rest = line.rstrip('\n').split('\t', 1)
        for t in rest.split(' '):
            m = K.TOKEN.match(t)
            if m:
                toks[loc.split('.')[0]].append(m.group(1))
    info = {f: (m.get('languageClass'), m.get('subject'), m.get('writerHand')) for f, m in meta.items()}
    return toks, info


# stratum -> (first group, second group, N): each group = (languageClass, subject or None for any)
STRATA = {
    'full':        (('A', None),        ('B', None),            3400),
    'herbal':      (('A', 'herbal'),    ('B', 'herbal'),        3400),
    'A_subject':   (('A', 'herbal'),    ('A', 'pharmaceutical'), 2400),
    'B_subject':   (('B', 'herbal'),    ('B', 'biological'),    3400),
}


def members(group, toks, info):
    cls, subj = group
    return sorted(f for f in toks if info.get(f, (None,))[0] == cls and (subj is None or info[f][1] == subj))


def draw(folios, toks, n, rng):
    """Random folio order, concatenated, first n tokens."""
    order = list(folios); rng.shuffle(order); out = []
    for f in order:
        out += toks[f]
        if len(out) >= n:
            break
    assert len(out) >= n, f'group has only {len(out)} tokens'
    return out[:n]


def draw_pair(pool, toks, n, rng):
    """Two disjoint random groups from one pool (null): prefix of a random order, then prefix of the rest."""
    order = list(pool); rng.shuffle(order); g1, out1 = [], []
    while len(out1) < n:
        f = order.pop(0); g1.append(f); out1 += toks[f]
    g2, out2 = [], []
    while len(out2) < n:
        f = order.pop(0); g2.append(f); out2 += toks[f]
    return out1[:n], out2[:n]


def quick(tokens):
    e = M.op3.h1_h2(tokens)
    return {'H1': e['H1'], 'H2': e['H2'], 'posMI': M.pos_mi(tokens), 'mean_len': e['n_chars'] / e['n_words']}


def median(xs):
    s = sorted(xs); n = len(s)
    return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2
