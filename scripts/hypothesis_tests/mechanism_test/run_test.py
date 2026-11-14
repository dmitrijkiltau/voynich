"""One-shot measurement of the frozen mechanism test. Run ONLY after frozen/design.json is approved.

Refuses to run if anything frozen has changed, and refuses to run twice (result.json is the lock).
"""
import collections, hashlib, json, os, random, sys

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H)
sys.path.insert(0, H); sys.path.insert(0, T + '/naibbe_cipher_test')
import mech as K
import naibbe_core as NC

F = H + '/frozen'; RESULT = H + '/result.json'
filesha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
KEYS = ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len']


def verify():
    blob = open(F + '/design.json', encoding='utf-8').read()
    assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == open(F + '/design.sha256').read().split()[0], 'design changed'
    D = json.loads(blob)
    for name in ('A', 'B'):
        assert filesha(f'{F}/tokens_{name}.txt') == D['split'][f'tokens_{name}_sha256'], f'tokens_{name} changed'
    assert filesha(H + '/mech.py') == D['hashes']['mech_py'], 'mech.py changed'
    assert filesha(T + '/naibbe_cipher_test/metrics.py') == D['hashes']['metrics_py'], 'metrics.py changed'
    assert filesha(T + '/naibbe_cipher_test/naibbe_core.py') == D['hashes']['naibbe_core_py'], 'naibbe_core.py changed'
    assert filesha(H + '/inputs/naibbe_tables.csv') == D['hashes']['naibbe_tables_csv'], 'Naibbe tables changed'
    assert filesha(T + '/naibbe_cipher_test/frozen/plaintext_latin_pliny.txt') == D['hashes']['pliny_plaintext'], 'plaintext changed'
    assert filesha(ROOT_FILES['meta']) == D['split']['folio_meta_sha256'] and filesha(ROOT_FILES['konsens']) == D['split']['konsens_sha256'], 'Voynich data changed'
    return D


ROOT = os.path.dirname(os.path.dirname(T))
ROOT_FILES = {'meta': ROOT + '/workfiles/voynich_folio_meta.json', 'konsens': ROOT + '/workfiles/voynich_konsens.tsv'}


def verdict(mech_runs, ctrl_runs, V):
    per = {}
    for k in KEYS:
        dm = [abs(r[k] - V[k]) for r in mech_runs]; dc = [abs(r[k] - V[k]) for r in ctrl_runs]
        per[k] = 'CLOSER' if max(dm) < min(dc) else 'FARTHER' if min(dm) > max(dc) else 'TIE'
    c = sum(v == 'CLOSER' for v in per.values()); f = sum(v == 'FARTHER' for v in per.values())
    return ('WORSE' if f >= 4 and c <= 1 else 'BETTER' if c >= 4 and f <= 1 else 'EQUIVALENT'), per


def main():
    assert not os.path.exists(RESULT), 'result.json exists: the test has been run; one shot only'
    D = verify(); M = K.M
    read = lambda n: [l.rstrip('\n') for l in open(f'{F}/tokens_{n}.txt', encoding='utf-8') if l.strip()]
    A = read('A'); n = D['split']['B_tokens']; assert len(read('B')) == n
    V = D['reference_B']; seeds = D['measurement']['seeds']
    chain = K.Chain(A); pool = K.glyph_pool(A); vocab = D['constants']['M3_vocab_size']

    runs = {}
    for name in ('M1', 'M2', 'M3'):
        gen = K.generator(name, D['calibration']['result'][name]['theta'], A, chain, pool, vocab)
        runs[name] = [M.measure(gen(n, random.Random(s)), n=n) for s in seeds]
    runs['markov2'] = [M.measure([chain.word(r) for _ in range(n)], n=n) for r in (random.Random(s) for s in seeds)]
    T_lat = NC.load_tables(H + '/inputs/naibbe_tables.csv')
    lines = [l.strip() for l in open(T + '/naibbe_cipher_test/frozen/plaintext_latin_pliny.txt', encoding='utf-8') if l.strip()]
    nai = []
    for s in seeds:
        nb = NC.Naibbe(T_lat, s); toks = []
        for l in lines: toks += nb.encrypt_line(l)[1]
        nai.append(M.measure(toks, n=n))
    runs['naibbe_latin'] = nai

    out = {}
    bound = lambda mr: {k: max(abs(r[k] - V[k]) for r in mr) <= max(abs(r[k] - V[k]) for r in nai) for k in KEYS}
    for name in ('M1', 'M2', 'M3'):
        a_n = verdict(runs[name], nai, V); a_m = verdict(runs[name], runs['markov2'], V); b = bound(runs[name])
        out[name] = {'theta': D['calibration']['result'][name]['theta'], 'calibrated': D['calibration']['result'][name]['calibrated'],
                     'A_vs_naibbe': a_n, 'A_vs_markov2': a_m, 'B_passes': b, 'B_verdict': 'PASS' if sum(b.values()) >= 5 else 'FAIL'}
    against = any(o['A_vs_naibbe'][0] == 'BETTER' and o['B_verdict'] == 'PASS' for o in out.values())
    res = {'design_sha256': open(F + '/design.sha256').read().split()[0], 'reference_B': V, 'runs': runs, 'mechanisms': out,
           'register_verdict': 'against' if against else 'undecided'}
    json.dump(res, open(RESULT, 'w'), indent=1)

    rng = lambda rs, k: (round(min(r[k] for r in rs), 3), round(max(r[k] for r in rs), 3))
    print('reference B ', {k: round(V[k], 3) for k in KEYS})
    for name in ('M1', 'M2', 'M3', 'markov2', 'naibbe_latin'):
        print(f'{name:13}', {k: rng(runs[name], k) for k in KEYS})
    for name, o in out.items():
        print(f"\n{name} (theta {o['theta']}): vs Naibbe {o['A_vs_naibbe'][0]} {o['A_vs_naibbe'][1]}")
        print(f"   vs Markov-2 {o['A_vs_markov2'][0]} {o['A_vs_markov2'][1]}")
        print(f"   absolute bound {o['B_verdict']} {o['B_passes']}")
    print('\nregister verdict:', res['register_verdict'])


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--verify-only':
        verify(); print('frozen design verified')
    else:
        main()
