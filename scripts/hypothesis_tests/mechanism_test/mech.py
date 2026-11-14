"""Plaintext-free mechanisms for one-off words (frozen test package, see DESIGN.md).

Three mechanisms, each with ONE free parameter that is calibrated on Language A only:
  M1  copy-mutate     with prob c copy a uniformly random earlier token (mutated with prob MU), else a new word
  M2  template        word = onset + middle + coda, each slot drawn from a table of the K most frequent slot values
  M3  spelling        a fixed Zipf vocabulary, every emission respelled with one glyph change with prob v
New words (M1) and the vocabulary (M3) come from a glyph-level order-2 Markov chain trained on Language A.
"""
import bisect, json, os, random, re, sys
from collections import Counter, defaultdict

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(T))
sys.path.insert(0, T + '/naibbe_cipher_test')
import metrics as M  # noqa: E402  (frozen metric set; glyph_split lives there)

glyph_split = M.glyph_split
MU = 0.25            # M1: probability that a copied token is mutated (fixed)
ZIPF_S = 1.0         # M3: exponent of the vocabulary's rank-frequency law (fixed)
MAX_UNITS = 15       # longest generated word in glyph units (as in the Markov-2 control)
TOKEN = re.compile(r'^([a-z]+)\??(?::\d+/\d+)?!?[-=]?(?:\{[^}]*\})?$')
GRIDS = {
    'M1': [round(0.05 * i, 2) for i in range(0, 19)],                       # c = 0.00 .. 0.90
    'M2': [10, 20, 30, 50, 75, 100, 150, 200, 300, 500, 1000, 100000],     # K (100000 = all values)
    'M3': [round(0.05 * i, 2) for i in range(0, 20)],                       # v = 0.00 .. 0.95
}


def language_tokens():
    """Consensus tokens of the folios of Language A and Language B (folio metadata, languageClass)."""
    meta = json.load(open(ROOT + '/workfiles/voynich_folio_meta.json', encoding='utf-8'))['folios']
    lang = {f['folio']: f.get('languageClass') for f in meta}
    out = {'A': [], 'B': []}
    for line in open(ROOT + '/workfiles/voynich_konsens.tsv', encoding='utf-8'):
        if line.startswith('#') or '\t' not in line:
            continue
        loc, rest = line.rstrip('\n').split('\t', 1)
        lc = lang.get(loc.split('.')[0])
        if lc not in out:
            continue
        for t in rest.split(' '):
            m = TOKEN.match(t)
            if m:
                out[lc].append(m.group(1))
    return out


class Chain:
    """Glyph-level order-2 Markov chain with start and end markers."""
    def __init__(self, train):
        trans = defaultdict(Counter)
        for w in train:
            seq = ['^', '^'] + glyph_split(w) + ['$']
            for a, b, c in zip(seq, seq[1:], seq[2:]):
                trans[(a, b)][c] += 1
        self.table = {k: (list(v), list(v.values())) for k, v in trans.items()}

    def word(self, rng):
        while True:
            a, b, w = '^', '^', []
            while True:
                items, weights = self.table[(a, b)]
                c = rng.choices(items, weights)[0]
                if c == '$' or len(w) > MAX_UNITS:
                    break
                w.append(c); a, b = b, c
            if w:
                return ''.join(w)


def glyph_pool(train):
    return [g for w in train for g in glyph_split(w)]


def mutate(word, rng, pool):
    """One glyph-unit change: substitute, insert or delete (delete only if the word keeps a unit)."""
    u = glyph_split(word)
    ops = ['sub', 'ins'] + (['del'] if len(u) > 1 else [])
    op = rng.choice(ops)
    g = rng.choice(pool)
    if op == 'sub':
        u[rng.randrange(len(u))] = g
    elif op == 'ins':
        u.insert(rng.randrange(len(u) + 1), g)
    else:
        del u[rng.randrange(len(u))]
    return ''.join(u)


def gen_m1(chain, pool, c, n, rng):
    out = []
    for _ in range(n):
        if out and rng.random() < c:
            w = out[rng.randrange(len(out))]
            if rng.random() < MU:
                w = mutate(w, rng, pool)
        else:
            w = chain.word(rng)
        out.append(w)
    return out


def slot_tables(train, k):
    cols = [Counter(), Counter(), Counter()]
    for w in train:
        u = glyph_split(w)
        on, mid, co = (u[0], '', '') if len(u) == 1 else (u[0], '', u[-1]) if len(u) == 2 else (u[0], ''.join(u[1:-1]), u[-1])
        cols[0][on] += 1; cols[1][mid] += 1; cols[2][co] += 1
    tables = []
    for col in cols:
        keep = [x for x, _ in col.most_common() if x != ''][:k]
        if '' in col:
            keep.append('')
        tables.append((keep, [col[x] for x in keep]))
    return tables


def gen_m2(tables, n, rng):
    return [''.join(rng.choices(items, weights)[0] for items, weights in tables) for _ in range(n)]


def gen_m3(chain, pool, v, n, rng, vocab_size):
    vocab = []
    seen = set()
    while len(vocab) < vocab_size:
        w = chain.word(rng)
        if w not in seen:
            seen.add(w); vocab.append(w)
    cum, s = [], 0.0
    for r in range(1, vocab_size + 1):
        s += 1.0 / r ** ZIPF_S; cum.append(s)
    out = []
    for _ in range(n):
        w = vocab[min(bisect.bisect_left(cum, rng.random() * s), vocab_size - 1)]
        if rng.random() < v:
            w = mutate(w, rng, pool)
        out.append(w)
    return out


def hapax_share(tokens):
    c = Counter(tokens)
    return sum(1 for x in c.values() if x == 1) / len(c)


def generator(name, theta, train, chain, pool, vocab_size):
    if name == 'M1':
        return lambda n, rng: gen_m1(chain, pool, theta, n, rng)
    if name == 'M2':
        tables = slot_tables(train, theta)
        return lambda n, rng: gen_m2(tables, n, rng)
    return lambda n, rng: gen_m3(chain, pool, theta, n, rng, vocab_size)


def calibrate(name, train, chain, pool, vocab_size, target, n, seeds):
    """Grid point whose mean hapax share at size n is closest to target (ties: smaller index)."""
    rows = []
    for theta in GRIDS[name]:
        gen = generator(name, theta, train, chain, pool, vocab_size)
        h = sum(hapax_share(gen(n, random.Random(s))) for s in seeds) / len(seeds)
        rows.append((theta, h))
    best = min(rows, key=lambda r: (abs(r[1] - target), GRIDS[name].index(r[0])))
    return best[0], rows
