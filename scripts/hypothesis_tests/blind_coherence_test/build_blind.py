"""Blind coherence test: 10 running Voynich passages vs 10 Naibbe vs 10 Markov-2.

Every passage = 12 consecutive tokens (Markov: 12 independently generated words,
as in step 1). All passages are glossed by the SAME procedure:
  1. app lookup (/api/translate) -> lexicon gloss (de)
  2. else CUT Phase 1 top reading (project cut.py): prefix gloss(es) + root gloss
  3. else "[–]"
"""
import json, os, random, re, sys, time, urllib.parse, urllib.request
from collections import Counter, defaultdict

H = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(H)
sys.path.insert(0, S + '/step1')
import cut_core as C

SEED = 4711
rng = random.Random(SEED)
API = 'https://voynich.kiltau.com'
N_PER, LEN = 10, 12

def get(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'voynich-blind'}), timeout=90))

# ---------------------------------------------------------------- Voynich running text (H-layer, P-loci)
folios = [p for q in get(API + '/api/folios')['data'] for p in q['pages']]
TOKSPLIT = re.compile(r'[.,\-=]+')
def clean(tok):
    t = tok.replace('!', '')
    return t if re.fullmatch(r'[a-z]+', t) else None

def paragraphs_of(folio):
    d = get(f'{API}/api/folio/{folio}')
    paras, cur = [], []
    for locus, layers in (d.get('transcription') or {}).get('paragraphs', {}).items():
        if not locus.startswith('P'):
            continue
        h = layers.get('H')
        if not h:
            continue
        for raw in TOKSPLIT.split(h):
            if raw == '':
                continue
            cur.append(clean(raw))
        if h.rstrip().endswith('='):           # paragraph end
            paras.append(cur); cur = []
    if cur: paras.append(cur)
    return d.get('quire', {}), paras

V, V_src = [], []
order = folios[:]; rng.shuffle(order)
used_quires = Counter()
for f in order:
    if len(V) == N_PER: break
    try:
        quire, paras = paragraphs_of(f)
    except Exception:
        continue
    time.sleep(0.3)
    q = quire.get('rene') or '?'
    if used_quires[q] >= 2:                     # spread over the manuscript
        continue
    windows = []
    for pi, p in enumerate(paras):
        for i in range(0, len(p) - LEN + 1):
            w = p[i:i + LEN]
            if all(w): windows.append((pi, i, w))
    if not windows:
        continue
    pi, i, w = rng.choice(windows)
    V.append(w); V_src.append(f'{f} paragraph {pi + 1}, tokens {i + 1}-{i + LEN} (quire {q})')
    used_quires[q] += 1

# ---------------------------------------------------------------- Naibbe (consecutive ciphertext)
nai = [t for t in open(S + '/corpora/naibbe/nathist_ciphertext.txt', encoding='utf-8').read().split()]
N, N_src = [], []
starts = set()
while len(N) < N_PER:
    i = rng.randrange(0, len(nai) - LEN)
    if any(abs(i - s) < 200 for s in starts): continue
    w = [t if re.fullmatch(r'[a-z]+', t) else None for t in nai[i:i + LEN]]
    if not all(w): continue
    starts.add(i); N.append(w); N_src.append(f'Naibbe ciphertext tokens {i + 1}-{i + LEN}')

# ---------------------------------------------------------------- Markov-2 (as in step 1)
GLYPHS = sorted(['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai'], key=len, reverse=True)
def gsplit(w):
    out, i = [], 0
    while i < len(w):
        for g in GLYPHS:
            if w.startswith(g, i): out.append(g); i += len(g); break
        else: out.append(w[i]); i += 1
    return out
wf = json.load(open(S + '/wfreq.json'))['data']
trans = defaultdict(Counter)
for w in wf:
    seq = ['^', '^'] + gsplit(w['item']) + ['$']
    for a, b, c in zip(seq, seq[1:], seq[2:]):
        trans[(a, b)][c] += w['count']
def mword():
    a, b, out = '^', '^', []
    while True:
        items, wts = zip(*trans[(a, b)].items())
        c = rng.choices(items, wts)[0]
        if c == '$' or len(out) > 15: break
        out.append(c); a, b = b, c
    return ''.join(out)
M, M_src = [], []
while len(M) < N_PER:
    w = []
    while len(w) < LEN:
        x = mword()
        if x: w.append(x)
    M.append(w); M_src.append('Markov-2 (glyph level, trained on corpus tokens)')

# ---------------------------------------------------------------- glossing
lx = json.load(open(S + '/step1/lexraw.json'))
seen, ents = set(), []
for e in lx['data']:
    if e['eva'] not in seen: seen.add(e['eva']); ents.append(e)
index, dyn = C.load_lexicon({'entries': ents}); aliases = lx['aliases']
P = sorted(set(C._BASE_PREFIXES) | dyn, key=len, reverse=True); X = sorted(C._KNOWN_SUFFIXES, key=len, reverse=True)

def app_lookup(words):
    d = get(API + '/api/translate?text=' + urllib.parse.quote(' '.join(words)))
    ws = [w for p in d['paragraphs'] for w in p['words']]
    return [(w['lookup'] or {}).get('de') for w in ws]

def cut_gloss(t):
    cc = C.collapse_readings(C.generate_candidates(t, index, P, X, aliases), index, aliases)
    if not cc: return None
    c = cc[0]
    parts = []
    for p in (c['prefix'].split('-') if c['prefix'] else []):
        if p in C.R41_PREFIX_GLOSS: parts.append(C.R41_PREFIX_GLOSS[p][1])
    if c.get('connective'):
        return c['de']
    if c['de']: parts.append(c['de'])
    return ' + '.join(parts) if parts else None

def gloss(words):
    app = app_lookup(words); time.sleep(0.3)
    out, how = [], Counter()
    for w, a in zip(words, app):
        if a: out.append(a); how['app'] += 1
        else:
            g = cut_gloss(w)
            if g: out.append(g); how['cut'] += 1
            else: out.append('[–]'); how['none'] += 1
    return out, how

items = []
for grp, P_, src in (('V', V, V_src), ('N', N, N_src), ('M', M, M_src)):
    for w, s in zip(P_, src):
        g, how = gloss(w)
        items.append({'group': grp, 'source': s, 'eva': ' '.join(w), 'gloss': ' · '.join(g),
                      'glossed_app': how['app'], 'glossed_cut': how['cut'], 'unglossed': how['none']})
rng.shuffle(items)
ids = rng.sample(range(100, 1000), len(items))
for it, i in zip(items, ids): it['id'] = f'T{i}'
json.dump({'seed': SEED, 'items': items}, open(H + '/blind_items.json', 'w'), ensure_ascii=False, indent=1)
for g in 'VNM':
    xs = [it for it in items if it['group'] == g]
    print(g, 'app', sum(x['glossed_app'] for x in xs), 'cut', sum(x['glossed_cut'] for x in xs), 'none', sum(x['unglossed'] for x in xs))
for it in items[:3]: print(it['id'], it['group'], it['gloss'][:200])
