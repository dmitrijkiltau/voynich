"""Build size-matched texts for the method test (step 1).

V   Voynich         2000 tokens drawn from the consensus token list (/api/lexicon/frequencies)
N   Naibbe          2000 tokens of Greshko's Naibbe ciphertext (Latin plaintext, Pliny)
G   Generator       2000 words from /api/gibberish/run (4 seeds x 500)
S   Glyph shuffle   the V tokens with their glyph units shuffled inside each word
M   Markov-2        2000 words from an order-2 glyph Markov chain trained on all Voynich tokens
U   Unigram random  2000 words: Voynich word-length (glyph units) + Voynich glyph frequencies, no order
"""
import json, os, random, sys, time, urllib.request
from collections import Counter, defaultdict

H = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(H)
N_TOK = 2000
rng = random.Random(20261027)

GLYPHS = sorted(['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai'], key=len, reverse=True)
def glyph_split(w):
    out, i = [], 0
    while i < len(w):
        for g in GLYPHS:
            if w.startswith(g, i):
                out.append(g); i += len(g); break
        else:
            out.append(w[i]); i += 1
    return out

wf = json.load(open(S + '/wfreq.json'))['data']
voy_all = [w['item'] for w in wf for _ in range(w['count'])]
V = rng.sample(voy_all, N_TOK)

nai = [t for t in open(S + '/corpora/naibbe/nathist_ciphertext.txt', encoding='utf-8').read().split() if t.isalpha() and t.islower()]
N = rng.sample(nai, N_TOK)

G = []
for seed in (11, 22, 33, 44):
    url = f'https://voynich.kiltau.com/api/gibberish/run?seed={seed}&wordCount=500'
    d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'voynich-step1'}), timeout=60))
    G += [w['word'] for w in d['run']['words']]
    time.sleep(0.5)

Sh = []
for w in V:
    g = glyph_split(w); rng.shuffle(g); Sh.append(''.join(g))

# order-2 Markov over glyph units with start/end markers
trans = defaultdict(Counter)
for w in voy_all:
    seq = ['^', '^'] + glyph_split(w) + ['$']
    for a, b, c in zip(seq, seq[1:], seq[2:]):
        trans[(a, b)][c] += 1
def draw(counter):
    items, weights = zip(*counter.items())
    return rng.choices(items, weights)[0]
M = []
while len(M) < N_TOK:
    a, b, out = '^', '^', []
    while True:
        c = draw(trans[(a, b)])
        if c == '$' or len(out) > 15: break
        out.append(c); a, b = b, c
    if out: M.append(''.join(out))

uni = Counter(g for w in voy_all for g in glyph_split(w))
lens = [len(glyph_split(w)) for w in voy_all]
gl, gw = zip(*uni.items())
U = [''.join(rng.choices(gl, gw, k=rng.choice(lens))) for _ in range(N_TOK)]

texts = {'V_voynich': V, 'N_naibbe': N, 'G_generator': G, 'S_glyphshuffle': Sh, 'M_markov2': M, 'U_unigram': U}
voy_types = set(voy_all)
for k, t in texts.items():
    att = sum(1 for w in t if w in voy_types) / len(t)
    print(f'{k:16} n={len(t)}  types={len(set(t))}  mean_len={sum(map(len,t))/len(t):.2f}  attested Voynich types={att:.1%}  e.g. {" ".join(t[:8])}')
json.dump(texts, open(H + '/texts.json', 'w'))
