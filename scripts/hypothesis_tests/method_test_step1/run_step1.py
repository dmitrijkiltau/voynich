"""Step 1 - does the reading pipeline 'read' texts that carry no Hebrew?

Layer A  CUT Phase 1 (project copy of cut.py, collapsed readings) - local
Layer B  /api/translate (live app): direct lexicon hit, else grammar verdict R40
Bootstrap 95 % CIs over tokens (1000 resamples).
"""
import json, os, random, sys, time, urllib.parse, urllib.request
from collections import Counter

H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import cut_core as C

texts = json.load(open(H + '/texts.json'))
lx = json.load(open(H + '/lexraw.json'))
seen, ents = set(), []
for e in lx['data']:
    if e['eva'] not in seen: seen.add(e['eva']); ents.append(e)
index, dyn = C.load_lexicon({'entries': ents})
aliases = lx['aliases']
prefixes = sorted(set(C._BASE_PREFIXES) | dyn, key=len, reverse=True)
suffixes = sorted(C._KNOWN_SUFFIXES, key=len, reverse=True)

# ------------------------------------------------------------ layer A (CUT)
def cut_token(t):
    c = C.generate_candidates(t, index, prefixes, suffixes, aliases)
    cc = C.collapse_readings(c, index, aliases)
    m = C.compute_metrics(cc)
    cls = C.classify(cc)
    top = cc[0] if cc else None
    return dict(readable=bool(cc), cls=cls, topgap=m['topGap'],
                lexroot=bool(top and top.get('lexiconEntry')),          # top reading built on a lexicon root
                connective=bool(top and top.get('connective')),
                confident=bool(cc) and m['topGap'] > 20,
                direct=(t in index) or (aliases.get(t) in index))

# ------------------------------------------------------------ layer B (app)
CACHE = H + '/translate_cache.json'
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
def app_verdicts(types):
    todo = [t for t in types if t not in cache]
    for i in range(0, len(todo), 120):
        batch = todo[i:i + 120]
        url = 'https://voynich.kiltau.com/api/translate?text=' + urllib.parse.quote(' '.join(batch))
        d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'voynich-step1'}), timeout=90))
        words = [w for p in d['paragraphs'] for w in p['words']]
        got = {w['word']: w for w in words}
        for t in batch:
            w = got.get(t)
            if w is None: cache[t] = {'missing': True}; continue
            g = w.get('grammar') or {}
            cache[t] = {'lookup': w['lookup'] is not None,
                        'stars': (w['lookup'] or {}).get('confidenceStars'),
                        'r40': g.get('r40'), 'r41': (g.get('r41') or {}).get('valid'),
                        'r65': (g.get('r65') or {}).get('valid'), 'd1': g.get('d1'), 'd2': g.get('d2')}
        json.dump(cache, open(CACHE, 'w'))
        time.sleep(0.4)

def boot(vals, n=1000, seed=1):
    r = random.Random(seed); k = len(vals)
    xs = sorted(sum(vals[r.randrange(k)] for _ in range(k)) / k for _ in range(n))
    return xs[int(0.025 * n)], xs[int(0.975 * n)]

rows = {}
for name, toks in texts.items():
    A = {t: cut_token(t) for t in set(toks)}
    app_verdicts(sorted(set(toks)))
    feats = {
        'CUT coverage (>=1 reading)':      [A[t]['readable'] for t in toks],
        'CUT confident (TopGap>20)':       [A[t]['confident'] for t in toks],
        'CUT top reading on lexicon root': [A[t]['lexroot'] for t in toks],
        'lexicon direct hit':              [A[t]['direct'] for t in toks],
        'APP lexicon lookup':              [cache[t].get('lookup', False) for t in toks],
        'APP R40 pass (non-lexicon)':      [(not cache[t].get('lookup')) and cache[t].get('r40') == 'pass' for t in toks],
        'APP lookup or R40 pass':          [cache[t].get('lookup') or cache[t].get('r40') == 'pass' for t in toks],
        'APP R41 valid':                   [bool(cache[t].get('lookup')) or cache[t].get('r41') is True for t in toks],
    }
    row = {}
    for k, v in feats.items():
        v = [1 if x else 0 for x in v]
        lo, hi = boot(v)
        row[k] = (round(100 * sum(v) / len(v), 1), round(100 * lo, 1), round(100 * hi, 1))
    cls = Counter(A[t]['cls'] for t in toks)
    readable = sum(1 for t in toks if A[t]['readable'])
    excl = cls['EINDEUTIG'] + cls['GLOSSENGLEICH'] + cls['KONNEKTIV_FALLBACK']
    row['CUT exclusivity (of readable)'] = round(100 * excl / readable, 1) if readable else 0
    row['CUT classes'] = dict(cls)
    rows[name] = row
    print(name, json.dumps(row, ensure_ascii=False), flush=True)

json.dump(rows, open(H + '/step1_results.json', 'w'), ensure_ascii=False, indent=1)
