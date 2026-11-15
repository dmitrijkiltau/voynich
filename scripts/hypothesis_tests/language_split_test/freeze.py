"""Freeze the design of the language-split test. Counts tokens and pins hashes; computes NO entropy statistic."""
import hashlib, json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import split as S

sha = lambda b: hashlib.sha256(b).hexdigest()
toks, info = S.folio_tokens()
strata = {}
for name, (g1, g2, n) in S.STRATA.items():
    f1, f2 = S.members(g1, toks, info), S.members(g2, toks, info)
    t1, t2 = sum(len(toks[f]) for f in f1), sum(len(toks[f]) for f in f2)
    assert t1 >= n and t2 >= n, (name, t1, t2)
    hands = lambda fs: {str(h): sum(1 for f in fs if info[f][2] == h) for h in sorted({info[f][2] for f in fs}, key=str)}
    strata[name] = {'first': {'class': g1[0], 'subject': g1[1], 'folios': f1, 'tokens': t1, 'hands': hands(f1)},
                    'second': {'class': g2[0], 'subject': g2[1], 'folios': f2, 'tokens': t2, 'hands': hands(f2)}, 'N': n}
    print(f"{name:10} N {n}: {g1} {len(f1)} folios {t1} tokens hands {hands(f1)} | {g2} {len(f2)} folios {t2} tokens hands {hands(f2)}")
design = {
    'test': 'Is the difference between Language A and B in H2 and positional binding a subject effect? Folio-level permutation within strata of equal subject',
    'designed_after': 'equal_size_test and mechanism_test (OP16 leaves open why H2 and positional binding of Languages A and B differ); pre-registered, not independent of them',
    'data': {'folio_meta_sha256': S.filesha(S.META), 'konsens_sha256': S.filesha(S.KONS), 'tokens': 'consensus tokens, all loci, folios with languageClass A or B'},
    'strata': strata, 'draws': S.N_DRAWS, 'permutations': S.N_PERM, 'seed': S.SEED, 'metrics': S.METRICS,
    'sampler': 'a group sample = the folios of the group in random order, concatenated, first N tokens (equal N for both groups); null sample = two disjoint such samples from one pool (random folio order: prefix for the first, the rest for the second)',
    'statistic': 'delta = metric(first group) - metric(second group); observed = median over 200 single-draw deltas; null = 4000 single-draw deltas of the pooled folios; two-sided p = (1 + #{|null| >= |observed|}) / (4001)',
    'decision_rules': {
        'S1_primary': 'stratum herbal (A vs B, same subject), metrics H2 and positional binding. retained = observed delta herbal / observed delta full. Per metric: PERSISTS if p <= 0.05 and retained >= 0.5; WEAKENED if p <= 0.05 and retained < 0.5; NOT DISTINGUISHABLE if p > 0.05.',
        'S1_reading': 'both PERSIST: the difference is not a subject effect (hand 1 vs 2/5 stays inseparable from the class inside herbal); both NOT DISTINGUISHABLE: it is not shown inside one subject; anything else: reported as mixed.',
        'subject_yardstick': 'strata A_subject (herbal vs pharmaceutical in A) and B_subject (herbal vs biological in B): per metric the observed delta, p and share = |delta| / |delta full|; a subject effect is comparable to the A-B difference if share >= 0.5 and p <= 0.05.',
        'register_verdict': "'undecided' in every case (the test compares statistics, not readings)"},
    'hashes': {k: S.filesha(p) for k, p in {'split_py': S.H + '/split.py', 'run_test_py': S.H + '/run_test.py', 'mech_py': S.T + '/mechanism_test/mech.py',
                                           'metrics_py': S.T + '/naibbe_cipher_test/metrics.py'}.items()},
    'one_shot': 'run_test.py writes result.json once and refuses to run again if result.json exists.',
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(S.H + '/frozen/design.json', 'w', encoding='utf-8').write(blob)
h = sha(blob.encode('utf-8')); open(S.H + '/frozen/design.sha256', 'w').write(h + '  design.json\n')
print('DESIGN SHA-256', h)
