"""Freeze the design of the mechanism test. Calibrates on Language A only; computes the reference metrics of
Language B as a property of the data. No mechanism text of B size is generated or measured here."""
import collections, hashlib, json, os, sys

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(T))
sys.path.insert(0, H)
import mech as K
M = K.M

OUT = H + '/frozen'
sha = lambda b: hashlib.sha256(b).hexdigest()
filesha = lambda p: sha(open(p, 'rb').read())
CAL_SEEDS = list(range(100, 110))
TEST_SEEDS = list(range(10))

tok = K.language_tokens(); A, B = tok['A'], tok['B']
for name, t in (('A', A), ('B', B)):
    open(f'{OUT}/tokens_{name}.txt', 'w', encoding='utf-8').write('\n'.join(t) + '\n')
chain = K.Chain(A); pool = K.glyph_pool(A)
vocab_size = sum(1 for x in collections.Counter(A).values() if x >= 2)
hapax_A = K.hapax_share(A)
refA = M.measure(A, n=None); refB = M.measure(B, n=None)
print('A', len(A), {k: refA[k] for k in M.KEYS}); print('B', len(B), {k: refB[k] for k in M.KEYS})

cal = {}
for name in ('M1', 'M2', 'M3'):
    theta, rows = K.calibrate(name, A, chain, pool, vocab_size, hapax_A, len(A), CAL_SEEDS)
    gap = abs(dict(rows)[theta] - hapax_A)
    cal[name] = {'theta': theta, 'hapax_at_theta': round(dict(rows)[theta], 4), 'gap': round(gap, 4),
                 'on_grid_edge': theta in (K.GRIDS[name][0], K.GRIDS[name][-1]), 'calibrated': gap <= 0.03,
                 'grid': [[a, round(b, 4)] for a, b in rows]}
    print(name, 'theta', theta, 'hapax', round(dict(rows)[theta], 4), 'target', round(hapax_A, 4), 'edge' if cal[name]['on_grid_edge'] else '', 'OK' if gap <= 0.03 else 'NOT CALIBRATED')

tables_sha = filesha(H + '/inputs/naibbe_tables.csv')
nd = json.load(open(T + '/naibbe_cipher_test/frozen/design.json'))
assert tables_sha == nd['tables_sha256']
design = {
    'test': 'Plaintext-free mechanisms for one-off words, calibrated on Language A, measured on Language B, one pre-registered run',
    'designed_after': 'reversible_code_test and reversible_code_test_2 (both verdict worse than Naibbe); pre-registered but not independent of them',
    'split': {'rule': "languageClass of the folio in workfiles/voynich_folio_meta.json ('A' = calibration, 'B' = measurement; folios without class are excluded)",
              'A_tokens': len(A), 'B_tokens': len(B), 'tokens_A_sha256': filesha(f'{OUT}/tokens_A.txt'), 'tokens_B_sha256': filesha(f'{OUT}/tokens_B.txt'),
              'folio_meta_sha256': filesha(ROOT + '/workfiles/voynich_folio_meta.json'), 'konsens_sha256': filesha(ROOT + '/workfiles/voynich_konsens.tsv')},
    'reference_B': {k: refB[k] for k in M.KEYS} | {'types': refB['types']},
    'reference_A': {k: refA[k] for k in M.KEYS} | {'types': refA['types']},
    'shape_source': 'glyph-level order-2 Markov chain trained on all Language A tokens (same chain as the Markov-2 control)',
    'constants': {'MU': K.MU, 'ZIPF_S': K.ZIPF_S, 'MAX_UNITS': K.MAX_UNITS, 'M3_vocab_size': vocab_size,
                  'M3_vocab_rule': 'number of Language A types with at least 2 occurrences'},
    'calibration': {'target': 'hapax share of Language A at its own size (%d tokens)' % len(A), 'target_value': round(hapax_A, 4),
                    'seeds': CAL_SEEDS, 'selection': 'grid point with the smallest |mean hapax share - target|, ties to the lower index',
                    'calibrated_if': 'gap <= 0.03', 'result': cal},
    'measurement': {'tokens_per_run': len(B), 'seeds': TEST_SEEDS, 'metrics': M.KEYS,
                    'controls': {'markov2': 'the shape source, no mechanism, trained on Language A',
                                 'naibbe_latin': 'Naibbe v1, frozen Pliny plaintext of test 1, seeds 0-9, first %d cipher tokens (regenerated; tables hash pinned)' % len(B)}},
    'hashes': {'mech_py': filesha(H + '/mech.py'), 'metrics_py': filesha(T + '/naibbe_cipher_test/metrics.py'),
               'naibbe_core_py': filesha(T + '/naibbe_cipher_test/naibbe_core.py'), 'naibbe_tables_csv': tables_sha,
               'pliny_plaintext': filesha(T + '/naibbe_cipher_test/frozen/plaintext_latin_pliny.txt')},
    'decision_rules': {
        'A_relative': 'per metric d = |value - reference B| over the 10 seeds; mechanism CLOSER than a control if max(d_mech) < min(d_control), FARTHER if min(d_mech) > max(d_control), else TIE; worse = FARTHER on >= 4 of 6 and CLOSER on <= 1; better = CLOSER on >= 4 and FARTHER on <= 1; else equivalent. Evaluated against Naibbe-Latin and against Markov-2.',
        'B_absolute': 'a metric passes if the largest seed distance of the mechanism is at most the largest seed distance of Naibbe-Latin on that metric; PASS if >= 5 of 6',
        'out_of_sample': 'hapax share and Zipf alpha at size %d are predictions: only hapax share at the size of A was calibrated' % len(B),
        'register_verdict': "'against' only if some mechanism is BETTER than Naibbe-Latin under rule A and PASSES rule B (a text-free mechanism then reproduces the statistics); otherwise 'undecided'. Uncalibrated mechanisms (gap > 0.03) are measured at their best grid point and flagged.",
        'multiple_mechanisms': 'three mechanisms are reported side by side; no best-of-three claim is made without naming the other two'},
    'one_shot': 'run_test.py writes result.json once and refuses to run again if result.json exists.',
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(f'{OUT}/design.json', 'w', encoding='utf-8').write(blob)
h = sha(blob.encode('utf-8')); open(f'{OUT}/design.sha256', 'w').write(h + '  design.json\n')
print('DESIGN SHA-256', h)
