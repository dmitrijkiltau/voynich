import json, math, os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')))  # scripts/hypothesis_tests
import word_order_paths as P
HERE = os.path.dirname(os.path.abspath(__file__))
r = json.load(open(P.in_path(HERE, 'result.json')))['results']
keys = ['G1', 'E1', 'G4', 'share4', 'I_excess', 'yq_share', 'ratio', 'enr_para_start', 'enr_line_first', 'enr_line_last', 'enr_middle']
def q(v, p):
    v = sorted(x for x in v if x is not None); return v[min(len(v) - 1, int(p * len(v)))] if v else None
def ci(n, k): b = [m[k] for m in r[n]['boot']]; return q(b, .025), q(b, .975)
print(f"{'':16}" + ''.join(f"{n:>26}" for n in r))
for k in keys:
    row = f"{k:16}"
    for n in r:
        p = r[n]['point'][k]; lo, hi = ci(n, k)
        row += f"{p:>10.4f} [{lo:+.3f},{hi:+.3f}]" if p is not None and lo is not None else f"{str(p):>26}"
    print(row)
def rules(n):
    p = r[n]['point']; g1 = ci(n, 'G1'); ie = ci(n, 'I_excess')
    return {'R1': p['G1'] > 0 and g1[0] > 0, 'R2': p['E1'] is not None and 0.5 <= p['E1'] <= 1.5,
            'R3': p['G4'] < 0 and p['share4'] is not None and 0.15 <= p['share4'] <= 0.65,
            'R4': p['I_excess'] > 0 and ie[0] > 0 and p['yq_share'] >= 0.20,
            'R5': (p['enr_para_start'] or 0) > 2 and (p['enr_line_first'] or 0) > 1 and (p['enr_line_last'] or 0) > 1 and (p['enr_middle'] or 9) < 1}
print()
R = {n: rules(n) for n in r}
for n in R: print(n, R[n])
print({k: all(R[n][k] for n in R) for k in ('R1', 'R2', 'R3', 'R4', 'R5')})
print('\nR6 differences (all pairwise bootstrap differences, 2.5-97.5 %)')
for a, b in (('A', 'B'), ('H1', 'H2')):
    for k in keys:
        d = [x[k] - y[k] for x in r[a]['boot'] for y in r[b]['boot'] if x[k] is not None and y[k] is not None]
        lo, hi = q(d, .025), q(d, .975)
        print(f"{a}-{b} {k:16} point {r[a]['point'][k] - r[b]['point'][k]:+.4f} CI [{lo:+.4f},{hi:+.4f}] {'UNTERSCHIED' if lo > 0 or hi < 0 else ''}")
