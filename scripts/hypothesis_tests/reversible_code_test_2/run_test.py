"""One-shot measurement of the frozen position-aware code (test 2). Run ONLY after frozen/design.json is approved.

Refuses to run if anything frozen has changed, and refuses to run twice (result.json is the lock).
"""
import hashlib, importlib.util, json, os, random, sys
from collections import Counter

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); P1 = T + '/reversible_code_test'
ROOT = os.path.dirname(os.path.dirname(T))
sys.path.insert(0, H); sys.path.insert(0, T + '/naibbe_cipher_test')
import hebcode2 as H2
import hebcode as H1

F = H + '/frozen'; RESULT = H + '/result.json'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

spec = importlib.util.spec_from_file_location('rt1', P1 + '/run_test.py')
RT1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(RT1)  # token parser, Markov-2, verdict()


def verify():
    blob = open(F + '/design.json', encoding='utf-8').read()
    assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == open(F + '/design.sha256').read().split()[0], 'design changed'
    D = json.loads(blob)
    assert sha(F + '/plaintext_words.txt') == D['plaintext']['sha256'], 'plaintext changed'
    assert sha(P1 + '/frozen/codebook.json') == D['base_codebook_sha256'], 'base codebook changed'
    assert sha(F + '/codebook2.json') == D['codebook']['sha256'], 'codebook2 changed'
    assert sha(H + '/hebcode2.py') == D['codebook']['hebcode2_py_sha256'], 'hebcode2.py changed'
    assert sha(P1 + '/hebcode.py') == D['codebook']['hebcode_py_sha256'], 'hebcode.py changed'
    assert sha(T + '/naibbe_cipher_test/metrics.py') == D['metrics_py_sha256'], 'metrics.py changed'
    assert sha(T + '/naibbe_cipher_test/results.json') == D['results_json_sha256'], 'control results changed'
    assert sha(ROOT + '/workfiles/voynich_konsens.tsv') == D['konsens_sha256'], 'konsens changed'
    assert sha(P1 + '/run_test.py') == D['run_test1_py_sha256'], 'run_test.py of test 1 changed'
    return D


def main():
    assert not os.path.exists(RESULT), 'result.json exists: the test has been run; one shot only'
    D = verify()
    import metrics as M
    cb = json.load(open(F + '/codebook2.json', encoding='utf-8'))
    toks = {n: (v['kind'], tuple(v['class']) if isinstance(v['class'], list) else v['class'], v['string']) for n, v in cb['tokens'].items()}
    words = [l.rstrip('\n') for l in open(F + '/plaintext_words.txt', encoding='utf-8') if l.strip()]
    pool = [H2.encode_word(w, toks) for w in words]
    forms = {H1.word_form(H1.normalize_word(w)) for w in words}
    keys = D['metrics']; N = D['sampling']['sample_words']; seeds = D['sampling']['seeds']
    ref = json.load(open(T + '/naibbe_cipher_test/results.json'))
    V = ref['voynich']; naibbe = ref['runs']['latin_pliny']

    code_runs = [M.measure(random.Random(s).sample(pool, N), n=N) for s in seeds]
    train = RT1.voynich_tokens()
    mk_words = {s: RT1.markov2_words(train, s, N) for s in seeds}
    mk_runs = [M.measure(mk_words[s], n=N) for s in seeds]

    vA = RT1.verdict(code_runs, naibbe, V, keys)
    vA_mk = RT1.verdict(code_runs, mk_runs, V, keys)
    bound = {k: max(abs(r[k] - V[k]) for r in code_runs) <= max(abs(r[k] - V[k]) for r in naibbe) for k in keys}
    vB = 'PASS' if sum(bound.values()) >= 5 else 'FAIL'

    def parse_share(ws):
        types = sorted(set(ws)); cnt = Counter(ws)
        ok = att = ok_t = att_t = 0
        for w in types:
            d = H2.decode_word(w, toks, limit=2)
            if len(d) == 1:
                ok += 1; ok_t += cnt[w]
                if d[0] in forms:
                    att += 1; att_t += cnt[w]
        return {'types': len(types), 'parse_types': ok / len(types), 'attested_types': att / len(types),
                'parse_tokens': ok_t / len(ws), 'attested_tokens': att_t / len(ws)}

    desc = {'voynich': parse_share(train), 'markov2_seed0': parse_share(mk_words[0]), 'hebrew_pool_encoded': parse_share(pool)}
    res = {'design_sha256': open(F + '/design.sha256').read().split()[0], 'voynich': V,
           'code_runs': code_runs, 'markov2_runs': mk_runs,
           'A_vs_naibbe': {'verdict': vA[0], 'per_metric': vA[1]}, 'A_vs_markov2': {'verdict': vA_mk[0], 'per_metric': vA_mk[1]},
           'B_absolute': {'verdict': vB, 'passes': bound}, 'descriptive_parse_share': desc}
    json.dump(res, open(RESULT, 'w'), indent=1)

    rng = lambda runs, k: (min(r[k] for r in runs), max(r[k] for r in runs))
    print('Voynich       ', {k: round(V[k], 3) for k in keys})
    for name, runs in (('code v2', code_runs), ('Naibbe-Latin', naibbe), ('Markov-2', mk_runs)):
        print(f'{name:14}', {k: tuple(round(x, 3) for x in rng(runs, k)) for k in keys})
    print('\nA vs Naibbe-Latin:', vA[0], vA[1])
    print('A vs Markov-2    :', vA_mk[0], vA_mk[1])
    print('B absolute bound :', vB, bound)
    print('\nDescriptive parse share:')
    for k, v in desc.items():
        print(f'  {k:22}', {a: (round(b, 3) if isinstance(b, float) else b) for a, b in v.items()})


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--verify-only':
        verify(); print('frozen design verified')
    else:
        main()
