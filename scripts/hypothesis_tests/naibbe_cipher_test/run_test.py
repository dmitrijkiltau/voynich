"""Frozen measurement - run ONLY after the design (frozen/design.json) is approved.

Encrypts the four frozen plaintexts with Naibbe v1 (10 seeds each), measures the
six frozen metrics on the first 34,000 cipher tokens, builds the Voynich
reference, and applies the pre-registered decision rule.
"""
import hashlib, json, os, random, sys
from statistics import mean

H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H); R = S + '/naibbe_repo_dl/repo'
sys.path.insert(0, H)
import naibbe_core as NC, metrics as M

F = H + '/frozen'
blob = open(F + '/design.json', encoding='utf-8').read()
want = open(F + '/design.sha256').read().split()[0]
assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == want, 'design.json changed after freezing'
D = json.loads(blob)
assert hashlib.sha256(open(H + '/naibbe_core.py', 'rb').read()).hexdigest() == D['naibbe_core_sha256'], 'naibbe_core.py changed'
assert hashlib.sha256(open(H + '/metrics.py', 'rb').read()).hexdigest() == D['metrics_sha256'], 'metrics.py changed'

T_lat = NC.load_tables(R + '/references/naibbe_tables.csv')
T_heb = NC.remap_tables(T_lat, D['hebrew_to_latin_slot'])
N = D['cipher_tokens_measured']

def run(name):
    path = f'{F}/plaintext_{name}.txt'
    assert hashlib.sha256(open(path, 'rb').read()).hexdigest() == D['plaintexts'][name]['sha256']
    lines = [l.strip() for l in open(path, encoding='utf-8') if l.strip()]
    T = T_heb if name.startswith('hebrew') else T_lat
    res = []
    for seed in D['seeds']:
        nb = NC.Naibbe(T, seed); toks = []
        for l in lines: toks += nb.encrypt_line(l)[1]
        res.append(M.measure(toks, n=N))
    return res

wf = json.load(open(S + '/wfreq.json'))['data']
voy = [w['item'] for w in wf for _ in range(w['count'])]
vref = [M.measure(random.Random(s).sample(voy, N), n=N) for s in D['seeds']]
V = {k: mean(r[k] for r in vref) for k in D['metrics']}

runs = {k: run(k) for k in D['plaintexts']}

def verdict(heb, lat):
    out = {}
    for k in D['metrics']:
        dh = [abs(r[k] - V[k]) for r in runs[heb]]; dl = [abs(r[k] - V[k]) for r in runs[lat]]
        out[k] = 'CLOSER' if max(dh) < min(dl) else 'FARTHER' if min(dh) > max(dl) else 'TIE'
    c = sum(v == 'CLOSER' for v in out.values()); f = sum(v == 'FARTHER' for v in out.values())
    v = 'WORSE' if f >= 4 and c <= 1 else 'BETTER' if c >= 4 and f <= 1 else 'EQUIVALENT'
    return out, v

print('Voynich reference (mean of 10 subsamples of 34,000):', {k: round(v, 3) for k, v in V.items()})
for name, rs in runs.items():
    print(f'{name:22}', {k: (round(min(r[k] for r in rs), 3), round(max(r[k] for r in rs), 3)) for k in D['metrics']})
primary = verdict('hebrew_mishnah', 'latin_pliny')
robust = verdict('hebrew_mishneh_torah', 'italian_dante')
print('\nPRIMARY  hebrew_mishnah vs latin_pliny   :', primary[1], primary[0])
print('ROBUST   hebrew_mishneh_torah vs italian:', robust[1], robust[0])
print('Robust verdict:' , primary[1] if primary[1] == robust[1] else 'NOT ROBUST (pairs disagree)')
json.dump({'voynich': V, 'voynich_runs': vref, 'runs': runs, 'primary': primary, 'robust': robust},
          open(H + '/results.json', 'w'), indent=1)
