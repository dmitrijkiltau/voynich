"""One-shot measurement of the frozen equal-size test. Run ONLY after frozen/design.json is approved.

Refuses to run if anything frozen has changed, and refuses to run twice (result.json is the lock).
`--smoke OUT` runs the whole pipeline at tiny sizes into OUT (pipeline check, touches nothing frozen).
"""
import hashlib, json, os, sys

H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import common as C

F = H + '/frozen'; RESULT = H + '/result.json'
HAPAX_TOL, ALPHA_TOL = 0.05, 0.10
TABLES = C.T + '/mechanism_test/inputs/naibbe_tables.csv'
PLAIN = C.T + '/naibbe_cipher_test/frozen/plaintext_latin_pliny.txt'
HASHED = {'common_py': H + '/common.py', 'mech_py': C.T + '/mechanism_test/mech.py', 'metrics_py': C.T + '/naibbe_cipher_test/metrics.py',
          'naibbe_core_py': C.T + '/naibbe_cipher_test/naibbe_core.py', 'zipf_reference_py': C.ROOT + '/scripts/zipf_validation/zipf_reference.py',
          'reference_texts_py': C.ROOT + '/scripts/zipf_validation/reference_texts.py', 'naibbe_tables_csv': TABLES, 'pliny_plaintext': PLAIN}


def verify():
    blob = open(F + '/design.json', encoding='utf-8').read()
    assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == open(F + '/design.sha256').read().split()[0], 'design changed'
    D = json.loads(blob)
    for k, p in HASHED.items():
        assert C.filesha(p) == D['hashes'][k], f'{k} changed'
    assert C.filesha(C.ROOT + '/workfiles/voynich_konsens.tsv') == D['voynich']['konsens_sha256'], 'consensus file changed'
    for key, t in D['texts'].items():
        assert C.tree_sha(os.path.join(C.CORPORA, t['path'])) == t['tree_sha256'], f'corpus {key} changed'
    return D


def agg(rows, k):
    v = [r[k] for r in rows]
    return {'median': round(C.median(v), 4), 'min': min(v), 'max': max(v)}


def matches(vh, va, natural):
    return sorted(k for k, n in natural.items() if abs(n['hapax_share']['median'] - vh) <= HAPAX_TOL and abs(n['alpha']['median'] - va) <= ALPHA_TOL)


def run(D, sizes, seeds, ntok_markov):
    stream = C.voynich_stream(); texts = D['texts']
    nai = C.naibbe_streams(TABLES, PLAIN, seeds)
    mar = C.markov_streams(stream, ntok_markov, seeds)
    cache = {k: [t for p in C.load_natural(k) for t in p] for k in texts}
    parts = {k: C.load_natural(k) for k in texts}
    out = {'sizes': sizes, 'seeds': seeds, 'by_size': {}}
    for S in sizes:
        # manuscript
        vt = [C.M.measure(w, n=S) for w in C.tiles(stream, S)]
        V = {'tiles': vt, 'hapax_share': round(C.median([r['hapax_share'] for r in vt]), 4), 'alpha': round(C.median([r['zipf_alpha'] for r in vt]), 3)}
        if S == sizes[0]:
            V['hapax_share'], V['alpha'] = vt[0]['hapax_share'], vt[0]['zipf_alpha']
        stride = D['windows']['voynich_slides'][str(S)]['stride'] if str(S) in D['windows']['voynich_slides'] else max(1, S // 4)
        sl = [C.zstat(w) for w in C.slides(stream, S, stride)]
        V['slides'] = {'count': len(sl), 'hapax_share': agg(sl, 'hapax_share'), 'alpha': agg(sl, 'alpha')}
        V['shuffled'] = {'hapax_share': agg(zs := [C.zstat(C.shuffled_first(stream, S, s)) for s in seeds], 'hapax_share'), 'alpha': agg(zs, 'alpha')}
        # natural texts
        natural = {}
        for k, toks in cache.items():
            if len(toks) < S:
                continue
            tz = [C.zstat(w) for w in C.tiles(toks, S)]
            sz = [C.zstat(C.shuffled_first(toks, S, s)) for s in seeds]
            mb = C.zstat(C.zr.middle_blocks(parts[k], S))
            natural[k] = {'family': texts[k]['family'], 'tiles': len(tz), 'hapax_share': agg(tz, 'hapax_share'), 'alpha': agg(tz, 'alpha'),
                          'fit_ranks_min': min(r['fit_ranks'] for r in tz),
                          'shuffled': {'hapax_share': agg(sz, 'hapax_share'), 'alpha': agg(sz, 'alpha')},
                          'middle_blocks': mb}
        # controls
        ctrl = {}
        for name, streams in (('naibbe_latin', nai), ('markov2', mar)):
            per = {}
            for s, st in streams.items():
                assert len(st) >= S, f'{name} seed {s}: only {len(st)} tokens'
                ms = [C.M.measure(w, n=S) for w in C.tiles(st, S)]
                per[s] = {'hapax_share': round(C.median([r['hapax_share'] for r in ms]), 4), 'alpha': round(C.median([r['zipf_alpha'] for r in ms]), 3),
                          'six': {k2: round(C.median([r[k2] for r in ms]), 4) for k2 in C.M.KEYS}}
                per[s]['matching_texts'] = matches(per[s]['hapax_share'], per[s]['alpha'], natural)
            counts = [len(v['matching_texts']) for v in per.values()]
            ctrl[name] = {'seeds': per, 'matching_count': {'min': min(counts), 'median': C.median(counts), 'max': max(counts)},
                          'hapax_share': agg(list(per.values()), 'hapax_share'), 'alpha': agg(list(per.values()), 'alpha')}
        lo_h = min(n['hapax_share']['median'] for n in natural.values()); hi_h = max(n['hapax_share']['median'] for n in natural.values())
        lo_a = min(n['alpha']['median'] for n in natural.values()); hi_a = max(n['alpha']['median'] for n in natural.values())
        out['by_size'][str(S)] = {
            'voynich': V, 'natural': natural, 'controls': ctrl,
            'R1_range': {'hapax_share': {'natural_min': lo_h, 'natural_max': hi_h, 'voynich_inside': lo_h <= V['hapax_share'] <= hi_h},
                         'alpha': {'natural_min': lo_a, 'natural_max': hi_a, 'voynich_inside': lo_a <= V['alpha'] <= hi_a}},
            'R2_joint': {'matching_texts': matches(V['hapax_share'], V['alpha'], natural), 'tolerance': {'hapax_share': HAPAX_TOL, 'alpha': ALPHA_TOL}}}
    out['register_verdict'] = 'undecided'
    return out


def report(res):
    for S, r in res['by_size'].items():
        V = r['voynich']
        print(f"\n=== size {S}: manuscript hapax {V['hapax_share']} alpha {V['alpha']}  (slides hapax {V['slides']['hapax_share']['min']}-{V['slides']['hapax_share']['max']}, alpha {V['slides']['alpha']['min']}-{V['slides']['alpha']['max']})")
        print('R1', json.dumps(r['R1_range'])); print('R2 matching natural texts:', r['R2_joint']['matching_texts'])
        for k, n in sorted(r['natural'].items(), key=lambda kv: kv[1]['hapax_share']['median']):
            print(f"  {k:13} tiles {n['tiles']:2} hapax {n['hapax_share']['median']:.3f} alpha {n['alpha']['median']:.3f} fit {n['fit_ranks_min']:4} | shuffled {n['shuffled']['hapax_share']['median']:.3f}/{n['shuffled']['alpha']['median']:.3f} | zipf-page sampling {n['middle_blocks']['hapax_share']:.3f}/{n['middle_blocks']['alpha']:.3f}")
        for name, c in r['controls'].items():
            print(f"  {name:13} hapax {c['hapax_share']['min']}-{c['hapax_share']['max']} alpha {c['alpha']['min']}-{c['alpha']['max']} matching texts (min/median/max) {c['matching_count']}")


def main():
    if len(sys.argv) > 2 and sys.argv[1] == '--smoke':
        D = verify(); res = run(D, [3000, 1000], [0, 1], 3000)
        json.dump(res, open(sys.argv[2], 'w'), indent=1); report(res); return
    assert not os.path.exists(RESULT), 'result.json exists: the test has been run; one shot only'
    D = verify()
    res = run(D, [D['sizes']['primary'], D['sizes']['secondary']], D['seeds'], D['sizes']['primary'])
    res['design_sha256'] = open(F + '/design.sha256').read().split()[0]
    json.dump(res, open(RESULT, 'w'), indent=1); report(res)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--verify-only':
        verify(); print('frozen design verified')
    else:
        main()
