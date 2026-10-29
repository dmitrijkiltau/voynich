"""Test 2 measurement - run ONLY after frozen2/design.json is approved."""
import hashlib, json, math, os, random, sys
from collections import Counter
from statistics import mean

H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H); R = S + '/naibbe_repo_dl/repo'
sys.path.insert(0, H)
import naibbe_core as NC, metrics as M

F2 = H + '/frozen2'
blob = open(F2 + '/design.json', encoding='utf-8').read()
assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == open(F2 + '/design.sha256').read().split()[0], 'design changed'
D = json.loads(blob)
assert hashlib.sha256(open(H + '/naibbe_core.py', 'rb').read()).hexdigest() == D['naibbe_core_sha256']
assert hashlib.sha256(open(H + '/metrics.py', 'rb').read()).hexdigest() == D['metrics_sha256']
assert open(H + '/frozen/design.sha256').read().split()[0] == D['builds_on_design_sha256']

TL = NC.load_tables(R + '/references/naibbe_tables.csv'); TH = NC.remap_tables(TL, D['hebrew_to_latin_slot'])
N = D['cipher_tokens_measured']

def lines_of(path, sha):
    assert hashlib.sha256(open(path, 'rb').read()).hexdigest() == sha
    return [l.strip() for l in open(path, encoding='utf-8') if l.strip()]

def run(name):
    lines = lines_of(f'{F2}/plaintext_{name}.txt', D['plaintexts'][name]['sha256'])
    T = TH if name.startswith('hebrew') else TL
    out = []
    for s in D['seeds']:
        nb = NC.Naibbe(T, s); toks = []
        for l in lines: toks += nb.encrypt_line(l)[1]
        out.append(M.measure(toks, n=N))
    return out

wf = json.load(open(S + '/wfreq.json'))['data']
voy = [w['item'] for w in wf for _ in range(w['count'])]
V = {k: mean(M.measure(random.Random(s).sample(voy, N), n=N)[k] for s in D['seeds']) for k in D['metrics']}
runs = {k: run(k) for k in D['plaintexts']}
he, la, de = 'hebrew_genesis_wlc', 'latin_genesis_vulgate', 'german_genesis_elberfelder1871'
rng_ = lambda n, k: (min(r[k] for r in runs[n]), max(r[k] for r in runs[n]))
mu = lambda n, k: mean(r[k] for r in runs[n])
disjoint = lambda a, b: a[1] < b[0] or b[1] < a[0]

print('Voynich:', {k: round(v, 3) for k, v in V.items()})
for n in runs: print(f'{n:32}', {k: tuple(round(x, 3) for x in rng_(n, k)) for k in D['metrics']})

print('\nQ1 - is the Hebrew advantage on zipf_alpha / hapax_share Hebrew-specific?')
cls = {}
for k in ('zipf_alpha', 'hapax_share'):
    rep = rng_(he, k)[0] > rng_(la, k)[1]
    if disjoint(rng_(de, k), rng_(la, k)) and abs(mu(de, k) - mu(he, k)) < abs(mu(de, k) - mu(la, k)): c = 'HEBREW-LIKE'
    elif disjoint(rng_(de, k), rng_(he, k)) and abs(mu(de, k) - mu(la, k)) < abs(mu(de, k) - mu(he, k)): c = 'LATIN-LIKE'
    else: c = 'UNCLEAR'
    cls[k] = c
    print(f'  {k:12} B4 replicated on parallel text: {"yes" if rep else "NO"}   '
          f'Heb {mu(he, k):.3f}  Lat {mu(la, k):.3f}  Ger {mu(de, k):.3f}  -> German {c}')
v = set(cls.values())
q1 = ('advantage NOT Hebrew-specific' if v == {'HEBREW-LIKE'} else
      'CONSISTENT WITH Hebrew-specific (one comparison language only)' if v == {'LATIN-LIKE'} else 'UNCLEAR')
print('  Q1 conclusion:', q1)

def verdict(a, b):
    out = {}
    for k in D['metrics']:
        da = [abs(r[k] - V[k]) for r in runs[a]]; db = [abs(r[k] - V[k]) for r in runs[b]]
        out[k] = 'CLOSER' if max(da) < min(db) else 'FARTHER' if min(da) > max(db) else 'TIE'
    c = sum(x == 'CLOSER' for x in out.values()); f = sum(x == 'FARTHER' for x in out.values())
    return ('WORSE' if f >= 4 and c <= 1 else 'BETTER' if c >= 4 and f <= 1 else 'EQUIVALENT'), out
print('\nQ2 - six-metric rule (first named vs second named, distance to Voynich)')
q2 = {}
for a, b in ((he, la), (de, la), (de, he)):
    q2[f'{a} vs {b}'] = verdict(a, b); print(f'  {a} vs {b}: {q2[f"{a} vs {b}"][0]}  {q2[f"{a} vs {b}"][1]}')

# descriptive: plaintext letter-bigram conditional entropy for all 7 plaintexts
def h2_stream(s):
    bi = Counter(zip(s, s[1:])); ctx = Counter(s[:-1]); n = sum(bi.values())
    return -sum(c / n * math.log2(c / ctx[a]) for (a, b), c in bi.items())
r1 = json.load(open(H + '/results.json'))['runs']
desc = []
for name in ['latin_pliny', 'italian_dante', 'hebrew_mishnah', 'hebrew_mishneh_torah']:
    s = ''.join(l.strip() for l in open(f'{H}/frozen/plaintext_{name}.txt', encoding='utf-8'))
    desc.append((name, h2_stream(s), mean(r['hapax_share'] for r in r1[name]), mean(r['zipf_alpha'] for r in r1[name])))
for name in runs:
    s = ''.join(l.strip() for l in open(f'{F2}/plaintext_{name}.txt', encoding='utf-8'))
    desc.append((name, h2_stream(s), mu(name, 'hapax_share'), mu(name, 'zipf_alpha')))
print('\nDescriptive: plaintext bigram H(c|c-1) vs cipher hapax / zipf_alpha')
for n, h, hp, a in sorted(desc, key=lambda x: x[1]): print(f'  {n:32} H2_plain {h:.3f}   hapax {hp:.3f}   alpha {a:.3f}')
json.dump({'voynich': V, 'runs': runs, 'Q1': {'per_metric': cls, 'conclusion': q1}, 'Q2': q2,
           'descriptive': desc}, open(H + '/results2.json', 'w'), indent=1)
