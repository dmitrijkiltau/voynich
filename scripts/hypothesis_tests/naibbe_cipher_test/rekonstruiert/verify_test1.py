import json, os, random, sys
from statistics import mean
S = sys.argv[1]; H = S + '/naibbe_he'; sys.path.insert(0, H)
import naibbe_core as NC, metrics as M
D = json.load(open(H + '/frozen/design.json')); R = json.load(open(H + '/results.json'))
TL = NC.load_tables(S + '/naibbe_repo_dl/repo/references/naibbe_tables.csv'); TH = NC.remap_tables(TL, D['hebrew_to_latin_slot'])
N = D['cipher_tokens_measured']; bad = 0; tot = 0
wf = json.load(open(S + '/wfreq.json'))['data']; voy = [w['item'] for w in wf for _ in range(w['count'])]
for s in D['seeds']:
    m = M.measure(random.Random(s).sample(voy, N), n=N); ref = R['voynich_runs'][s]
    for k in ref: tot += 1; bad += m[k] != ref[k]
for name in D['plaintexts']:
    lines = [l.strip() for l in open(f'{H}/frozen/plaintext_{name}.txt', encoding='utf-8') if l.strip()]
    for i, s in enumerate(D['seeds']):
        nb = NC.Naibbe(TH if name.startswith('hebrew') else TL, s); t = []
        for l in lines: t += nb.encrypt_line(l)[1]
        m = M.measure(t, n=N); ref = R['runs'][name][i]
        for k in ref:
            tot += 1
            if m[k] != ref[k]: bad += 1; print('MISMATCH', name, s, k, m[k], ref[k])
print(f'compared {tot} stored values, mismatches {bad}')
