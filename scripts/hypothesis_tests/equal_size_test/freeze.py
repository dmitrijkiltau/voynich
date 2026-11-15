"""Freeze the design of the equal-size test. Counts tokens and pins hashes; measures NO statistic of any window."""
import hashlib, json, os, sys

H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import common as C

OUT = H + '/frozen'; os.makedirs(OUT, exist_ok=True)
sha = lambda b: hashlib.sha256(b).hexdigest()
TABLES = C.T + '/mechanism_test/inputs/naibbe_tables.csv'
PLAIN = C.T + '/naibbe_cipher_test/frozen/plaintext_latin_pliny.txt'

stream = C.voynich_stream()
texts = {}
for key, (family, _, rel) in C.SOURCES.items():
    parts = C.load_natural(key)
    n = sum(len(p) for p in parts)
    if not parts:
        print(f'{key}: NOT FOUND ({rel}), excluded'); continue
    texts[key] = {'family': family, 'path': rel, 'parts': len(parts), 'tokens': n, 'tree_sha256': C.tree_sha(os.path.join(C.CORPORA, rel)),
                  'tiles': {str(s): n // s for s in C.SIZES}}
    print(f'{key:13} {family:9} parts {len(parts):3} tokens {n:8} tiles', texts[key]['tiles'])

design = {
    'test': 'Hapax share and Zipf alpha at equal token count on contiguous windows: manuscript vs natural-language references vs Naibbe and Markov-2',
    'question': 'OP16: is the pair (hapax share, alpha) of the manuscript out of reach of natural language when size and sampling are the same for all texts?',
    'designed_after': 'mechanism_test (OP16 left the equal-size comparison with the Zipf-validation control texts open); pre-registered, not independent of it',
    'voynich': {'source': 'consensus tokens (workfiles/voynich_konsens.tsv), all loci of all folios in file order, token regex of mechanism_test/mech.py',
                'tokens': len(stream), 'konsens_sha256': C.filesha(C.ROOT + '/workfiles/voynich_konsens.tsv'), 'stream_sha256': sha('\n'.join(stream).encode('utf-8'))},
    'sizes': {'primary': C.SIZES[0], 'secondary': C.SIZES[1]},
    'windows': {'tiles': 'non-overlapping full windows from the start of the (concatenated) text; the last incomplete window is dropped',
                'voynich_slides': {str(s): {'stride': C.SLIDE[s], 'count': len(range(0, len(stream) - s + 1, C.SLIDE[s]))} for s in C.SIZES},
                'natural_order': 'parts concatenated in sorted file-name order (WLC: alphabetical by book file)',
                'shuffle': 'whole text shuffled with seeds 0-9, first S tokens (random sample without contiguity)',
                'middle_blocks': 'zipf_validation sampling (equal blocks from the middle of every part), size S, for continuity with the Zipf page'},
    'seeds': C.SEEDS,
    'controls': {'naibbe_latin': 'Naibbe v1, frozen Pliny plaintext, seeds 0-9, full ciphertext per seed, windows tiled like the manuscript',
                 'markov2': 'glyph-level order-2 chain trained on the whole manuscript stream (shape source of mechanism_test), seeds 0-9, 30000 tokens per seed, tiled'},
    'metrics': {'manuscript_and_controls': C.M.KEYS, 'natural_texts': ['hapax_share', 'alpha'],
                'hapax_share': 'types occurring once / types', 'alpha': 'original zipf_stats(): ranks 1-1000, types with frequency >= 2 only; number of fitted ranks reported',
                'note': 'H1, H2, positional binding and mean length are glyph-based and not comparable across scripts: natural texts get hapax share and alpha only'},
    'texts': texts,
    'hashes': {k: C.filesha(p) for k, p in {
        'common_py': H + '/common.py', 'run_test_py': H + '/run_test.py', 'mech_py': C.T + '/mechanism_test/mech.py',
        'metrics_py': C.T + '/naibbe_cipher_test/metrics.py', 'naibbe_core_py': C.T + '/naibbe_cipher_test/naibbe_core.py',
        'zipf_reference_py': C.ROOT + '/scripts/zipf_validation/zipf_reference.py', 'reference_texts_py': C.ROOT + '/scripts/zipf_validation/reference_texts.py',
        'naibbe_tables_csv': TABLES, 'pliny_plaintext': PLAIN}.items()},
    'decision_rules': {
        'primary': 'size 30000 (close to the 34000 tokens of earlier tests; enough types with frequency >= 2 for the alpha fit). Size 10000 is reported as robustness.',
        'manuscript_value': 'size 30000: the first window; size 10000: median of the tiles',
        'natural_value': 'per text the median over its tiles (texts with fewer than S tokens are left out at that size)',
        'R1_range': 'per metric: the manuscript value lies inside [min, max] of the natural-text values',
        'R2_joint': 'a natural text MATCHES the manuscript if |hapax difference| <= 0.05 (the transcription-noise bound of OP16) AND |alpha difference| <= 0.10 (the difference between Language A and B inside the manuscript); the number and names of matching texts are reported',
        'controls': 'R1 and R2 are evaluated for every Naibbe and Markov-2 seed (value = median over its tiles) with the same bounds; matching counts reported as min/median/max over seeds',
        'reading': 'R2 >= 1 matching natural text at size 30000: natural language reaches both values together at equal size, so the gap in OP16 is specific to the cipher and generator models tested; R2 = 0: the pair is out of reach for every natural text of the set as well, and OP16 stays as stated.',
        'sensitivity': 'contiguous vs shuffled: per text, the difference of the medians; overlapping Voynich windows: min-max of hapax share and alpha',
        'register_verdict': "'undecided' in every case (the test compares statistics, not readings)"},
    'one_shot': 'run_test.py writes result.json once and refuses to run again if result.json exists.',
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(OUT + '/design.json', 'w', encoding='utf-8').write(blob)
h = sha(blob.encode('utf-8')); open(OUT + '/design.sha256', 'w').write(h + '  design.json\n')
print('voynich tokens', len(stream), '\nDESIGN SHA-256', h)
