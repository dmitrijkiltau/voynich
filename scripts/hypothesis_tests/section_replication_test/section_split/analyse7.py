import json, math, os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')))  # scripts/hypothesis_tests
import word_order_paths as P
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(P.in_path(HERE, 'result.json'))); res, diffs = R['results'], R['diffs']
assert R['design_sha256'] == open(os.path.join(HERE, 'design.sha256')).read().split()[0]
def q(v, p):
    v = sorted(v); pos = p * (len(v) - 1); lo = int(pos); hi = min(lo + 1, len(v) - 1); return v[lo] + (v[hi] - v[lo]) * (pos - lo)
KEYS = ['pq', 'pyq', 'Pq_y', 'log2RR', 'contrib', 'I', 'yq_share']
print('Punktwerte [Bootstrap-Intervall] (Beurteilbarkeit: * = Punkt ausserhalb)')
for n, v in res.items():
    row = f"{n:5} N={v['N']} pairs={v['point']['n_pairs']} fol={v['n_folios']:3} "
    for k in KEYS:
        p = v['point'][k]; b = [m[k] for m in v['boot'] if m[k] is not None]; lo, hi = q(b, .025), q(b, .975)
        row += f"{k}={p:.4f}[{lo:.4f},{hi:.4f}]{'*' if not lo <= p <= hi else ''} "
    print(row)
print()
ok = lambda d: d['lo'] <= d['point'] <= d['hi']
for c, d in diffs.items():
    print(c)
    for k in KEYS:
        x = d[k]; tag = []
        if not ok(x): tag.append('NICHT BEURTEILBAR')
        if x['lo'] > 0 or x['hi'] < 0: tag.append('Intervall ohne 0')
        print(f"  {k:9} diff {x['point']:+.4f} [{x['lo']:+.4f},{x['hi']:+.4f}] {' '.join(tag)}")
print('\nRegeln')
for c in ('C1', 'C2'):
    d = diffs[c]; g = d['yq_share']
    R0 = ok(g) and (g['lo'] > 0 or g['hi'] < 0)
    R1 = ok(d['pq']) and d['pq']['hi'] < 0
    R2 = ok(d['log2RR']) and d['log2RR']['hi'] < 0
    print(c, 'R0', R0, 'R1', R1, 'R2', R2, '->', 'Haeufigkeit' if R1 and not R2 else 'Kopplung' if R2 and not R1 else 'beides' if R1 and R2 else 'unentschieden')
print('R4: C2 Luecke bleibt?', (diffs['C2']['yq_share']['hi'] < 0) == (diffs['C1']['yq_share']['hi'] < 0) and (diffs['C2']['yq_share']['hi'] < 0 or diffs['C2']['yq_share']['lo'] > 0) and ok(diffs['C2']['yq_share']))
