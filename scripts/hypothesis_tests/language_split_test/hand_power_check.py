"""Null-only power check for a hand contrast with class and subject fixed (see DESIGN.md, section 9).
Computes the 95th percentile of |difference| under random folio assignment; no observed hand difference is computed."""
import random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import split as S

toks, info = S.folio_tokens()
CASES = {'A herbal hand 1 / hand 4': ('A', {'1'}, {'4'}), 'B herbal hand 2 / hand 5': ('B', {'2'}, {'5'})}
N, PERMS = 500, 600
for name, (cls, ha, hb) in CASES.items():
    pool = lambda hs: sorted(f for f in toks if info.get(f, (None,))[0] == cls and info[f][1] == 'herbal' and str(info[f][2]) in hs)
    pa, pb = pool(ha), pool(hb)
    P = sorted(pa + pb); rng = random.Random(1); h2, pm = [], []
    for _ in range(PERMS):
        a, b = S.draw_pair(P, toks, N, rng); qa, qb = S.quick(a), S.quick(b)
        h2.append(abs(qa['H2'] - qb['H2'])); pm.append(abs(qa['posMI'] - qb['posMI']))
    h2.sort(); pm.sort()
    print(f"{name}: {len(pa)}+{len(pb)} folios, {sum(len(toks[f]) for f in pa)}+{sum(len(toks[f]) for f in pb)} tokens; "
          f"null95 |dH2| {h2[int(.95 * PERMS) - 1]:.3f}, |dposMI| {pm[int(.95 * PERMS) - 1]:.3f}")
