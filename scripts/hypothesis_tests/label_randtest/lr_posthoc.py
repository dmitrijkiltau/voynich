"""Nachtraeglich, nicht eingefroren: Diagnosen zum Befund des Label-Randtests (out/posthoc.json)."""
import os, sys, json, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lr_core import *

snap = load(); CL = classes(snap); R, cnt = refs(snap, CL)
L = labels(snap, CL); A = arrays(L, CL); fo = folds(A['fnames'])
rng = np.random.default_rng(11)
out = {}
g = cv_gain(A, R, fo); de = edge_diff(A, R)
# 1. Strata einzeln (CV innerhalb des Stratums)
for si, sn in enumerate(STRATA):
    sub = [x for x in L if x['stratum'] == si]
    B = arrays(sub, CL); out['stratum_' + sn] = analyze(B, R, 2000, rng, fold_of=fo)
    out['stratum_' + sn]['n'] = len(sub); out['stratum_' + sn]['folios'] = len(B['fnames'])
sub = [x for x in L if x['stratum'] != 2]
B = arrays(sub, CL); out['stratum_AB'] = analyze(B, R, 2000, rng, fold_of=fo); out['stratum_AB']['n'] = len(sub)
# 2. Beitrag je Folio zu G
tot = g.sum(); per = {}
for i, f in enumerate(A['fnames']):
    m = A['fol'] == i; per[f] = (int(m.sum()), float(g[m].sum()))
top = sorted(per.items(), key=lambda kv: -kv[1][1])[:10]
out['G_je_folio_top'] = [(f, n, round(s / len(g), 4)) for f, (n, s) in top]
out['G_negativ_folios'] = sum(1 for f, (n, s) in per.items() if s < 0)
out['G_folios'] = len(per)
for drop in (['fros'], ['fros', 'f66r'], [f for f, _ in top[:3]]):
    sub = [x for x in L if x['folio'] not in drop]
    B = arrays(sub, CL); r = analyze(B, R, 2000, rng, fold_of=fo)
    out['ohne_' + '_'.join(drop)] = {'n': len(sub), 'G': r['G']['est'], 'G_p': r['G']['p_pos'], 'DeltaE': r['DeltaE']['est']}
# 3. Pseudo-Labels: innere Fliesstext-Token, je Folio gleich viele; Folios ohne Fliesstext: aus dem Stratum
inner = {}; pooled = {0: [], 1: [], 2: []}
for f, d in snap['folios'].items():
    s = STRATA.index(stratum(d['languageClass']))
    for l in d['loci']:
        if l['class'] == 'text' and l['role'] == 'line' and len(l['tokens']) >= 4:
            for t in l['tokens'][1:-1]:
                inner.setdefault(f, []).append(t['w']); pooled[s].append(t['w'])
                if s != 2: pooled[2].append(t['w'])
res = []
nfolio_fallback = sum(1 for f in A['fnames'] if f not in inner)
for rep in range(30):
    L2 = copy.deepcopy(L)
    for x in L2:
        pool = inner.get(x['folio']) or pooled[x['stratum']]
        x['words'] = [pool[rng.integers(len(pool))]]
    B = arrays(L2, CL); gg = cv_gain(B, R, fo); dd = edge_diff(B, R)
    res.append((float(gg.mean()), float(dd.mean())))
res = np.array(res)
out['pseudo_label'] = {'wiederholungen': 30, 'folios_mit_ausweichquelle': nfolio_fallback, 'G_mittel': float(res[:, 0].mean()), 'G_min': float(res[:, 0].min()), 'G_max': float(res[:, 0].max()),
                       'DeltaE_mittel': float(res[:, 1].mean())}
# 4. Klassen: Label-Anteil gegen Mitte (Stratum N-Referenz)
names = [list(CL[0]) + ['other'], list(CL[1]) + ['other']]
for sl, key in ((0, 'first'), (1, 'last')):
    x = A['x1' if sl == 0 else 'x2']; sh = np.bincount(x, minlength=NC) / len(x)
    out['klassen_' + key] = [{'klasse': names[sl][c], 'label': round(float(sh[c]), 3), 'init': round(float(R[2, 0, sl, c]), 3), 'final': round(float(R[2, 1, sl, c]), 3), 'mid': round(float(R[2, 2, sl, c]), 3)} for c in range(NC)]
# 5. Erste Einheit des Labels = letzte Einheit (Einheiten-Woerter)
one = sum(1 for x in L if len(units(x['words'][0])) == 1)
out['ein_einheit_woerter'] = one
out['wortlaenge_label_mittel_einheiten'] = float(np.mean([len(units(x['words'][0])) for x in L]))
out['wortlaenge_mitte_mittel_einheiten'] = float(np.mean([len(units(w)) for ws in inner.values() for w in ws]))
json.dump(out, open('out/posthoc.json', 'w'), indent=1, ensure_ascii=False)
print(json.dumps({k: v for k, v in out.items() if not k.startswith('klassen')}, ensure_ascii=False, indent=0)[:3500])
for k in ('klassen_first', 'klassen_last'):
    print(k); [print(r) for r in out[k]]
