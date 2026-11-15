"""One-shot measurement of the frozen language-split test. Run ONLY after frozen/design.json is approved.
`--smoke OUT` runs the pipeline with 5 draws and 20 permutations into OUT (nothing frozen is touched, no lock)."""
import hashlib, json, os, random, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import split as S

F = H + '/frozen'; RESULT = H + '/result.json'
HASHED = {'split_py': H + '/split.py', 'mech_py': S.T + '/mechanism_test/mech.py', 'metrics_py': S.T + '/naibbe_cipher_test/metrics.py'}


def verify():
    blob = open(F + '/design.json', encoding='utf-8').read()
    assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == open(F + '/design.sha256').read().split()[0], 'design changed'
    D = json.loads(blob)
    for k, p in HASHED.items():
        assert S.filesha(p) == D['hashes'][k], f'{k} changed'
    assert S.filesha(S.META) == D['data']['folio_meta_sha256'] and S.filesha(S.KONS) == D['data']['konsens_sha256'], 'Voynich data changed'
    return D


def run(D, draws, perms):
    toks, info = S.folio_tokens(); out = {}
    for name, st in D['strata'].items():
        n = st['N']; f1, f2 = st['first']['folios'], st['second']['folios']
        rng = random.Random(f'{D["seed"]}-{name}')
        obs = [{m: a[m] - b[m] for m in S.METRICS} for a, b in
               ((S.quick(S.draw(f1, toks, n, rng)), S.quick(S.draw(f2, toks, n, rng))) for _ in range(draws))]
        delta = {m: S.median([o[m] for o in obs]) for m in S.METRICS}
        res = {'N': n, 'first': {k: st['first'][k] for k in ('class', 'subject', 'tokens', 'hands')} | {'folios': len(f1)},
               'second': {k: st['second'][k] for k in ('class', 'subject', 'tokens', 'hands')} | {'folios': len(f2)},
               'delta': delta, 'delta_range': {m: [min(o[m] for o in obs), max(o[m] for o in obs)] for m in S.METRICS}}
        if name != 'full':
            pool = sorted(set(f1) | set(f2)); null = []
            for _ in range(perms):
                a, b = S.draw_pair(pool, toks, n, rng); qa, qb = S.quick(a), S.quick(b)
                null.append({m: qa[m] - qb[m] for m in S.METRICS})
            res['p'] = {m: round((1 + sum(abs(x[m]) >= abs(delta[m]) for x in null)) / (perms + 1), 4) for m in S.METRICS}
            res['null_abs_95'] = {m: round(sorted(abs(x[m]) for x in null)[int(0.95 * perms) - 1], 4) for m in S.METRICS}
        out[name] = res
    full = out['full']['delta']
    for name, r in out.items():
        if name != 'full':
            r['share_of_full'] = {m: round(r['delta'][m] / full[m], 3) for m in ('H2', 'posMI')}
    verdict = {}
    for m in ('H2', 'posMI'):
        r = out['herbal']; p, sh = r['p'][m], r['share_of_full'][m]
        verdict[m] = 'PERSISTS' if p <= 0.05 and sh >= 0.5 else 'WEAKENED' if p <= 0.05 else 'NOT DISTINGUISHABLE'
    return {'strata': out, 'herbal_verdict': verdict, 'register_verdict': 'undecided'}


def report(res):
    for name, r in res['strata'].items():
        print(f"\n{name}: N {r['N']}  {r['first']['class']}/{r['first']['subject']} ({r['first']['folios']} folios, {r['first']['tokens']} tok) - {r['second']['class']}/{r['second']['subject']} ({r['second']['folios']} folios, {r['second']['tokens']} tok)")
        for m in S.METRICS:
            print(f"   {m:8} delta {r['delta'][m]:+.4f}", f"p {r['p'][m]}  null95 {r['null_abs_95'][m]}" if 'p' in r else '', f"share {r['share_of_full'][m]}" if 'share_of_full' in r and m in r['share_of_full'] else '')
    print('\nherbal verdict', res['herbal_verdict'])


def main():
    if len(sys.argv) > 2 and sys.argv[1] == '--smoke':
        res = run(verify(), 5, 20); json.dump(res, open(sys.argv[2], 'w'), indent=1); report(res); return
    assert not os.path.exists(RESULT), 'result.json exists: the test has been run; one shot only'
    D = verify(); res = run(D, D['draws'], D['permutations']); res['design_sha256'] = open(F + '/design.sha256').read().split()[0]
    json.dump(res, open(RESULT, 'w'), indent=1); report(res)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--verify-only':
        verify(); print('frozen design verified')
    else:
        main()
