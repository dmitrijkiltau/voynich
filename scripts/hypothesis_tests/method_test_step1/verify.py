"""Checks cut_core.py against /api/cut: same candidates per token, same phase1 figures.

Inputs next to the script: lexfull.json (/api/lexicon, enriched, same app version) and
cut1000.json (/api/cut?sampleSize=1000&seed=42).
"""
import json, sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import cut_core as C

lx = json.load(open(H + '/lexfull.json'))
seen = set(); ents = []
for e in lx['data']:
    if e['eva'] not in seen: seen.add(e['eva']); ents.append(e)
index = C.load_lexicon({'entries': ents})
aliases = lx['aliases']
api = json.load(open(H + '/cut1000.json'))['phase1']
mine = C.score_sampled_tokens([t['token'] for t in api['perToken']], index, aliases)

def readings(cands):
    return [(c['prefix'], c['root'], c['suffix'], c['score']) for c in cands]

keys = ('coverage', 'exclusivityRate', 'classes', 'topGapMedian', 'topGapMedianCollapsed', 'top1QuoteCollapsed',
        'ambiguityIndexCollapsed')
print('API  :', {k: api[k] for k in keys})
print('local:', {k: mine[k] for k in keys})
bad = [(a['token'], readings(a['candidates']), readings(b['candidates']))
       for a, b in zip(api['perToken'], mine['perToken']) if readings(a['candidates']) != readings(b['candidates'])]
print('per token identical:', len(api['perToken']) - len(bad), '/', len(api['perToken']))
for d in bad[:8]: print(' ', d)
sys.exit(1 if bad or any(api[k] != mine[k] for k in keys) else 0)
