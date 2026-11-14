"""Freeze the design of reversible-code test 2. Touches NO Voynich data and computes NONE of the six metrics.

Reads the frozen package of test 1 (codebook, plaintext) and writes frozen/codebook2.json,
frozen/design.json and frozen/design.sha256.
"""
import hashlib, json, os, re, sys

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); P1 = T + '/reversible_code_test'
sys.path.insert(0, H)
import hebcode2 as H2
import hebcode as H1

OUT = H + '/frozen'
sha = lambda b: hashlib.sha256(b).hexdigest()
code1 = json.load(open(P1 + '/frozen/codebook.json', encoding='utf-8'))
toks, dropped, moves = H2.build_codebook2(code1)
assert H2.find_ambiguity(toks) is None
medial = lambda n: toks['C:' + n.split(':')[1] + ':M:' + n[-1]][2]
displaced = {n: s for n, (k, c, s) in toks.items() if k == 'C' and c[0] != 'M' and s != medial(n)}
out = {'tokens': {n: {'kind': k, 'class': c, 'string': s} for n, (k, c, s) in toks.items()},
       'dropped_affixes': dropped, 'displaced_variants': displaced}
json.dump(out, open(f'{OUT}/codebook2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)

words = [l.rstrip('\n') for l in open(f'{OUT}/plaintext_words.txt', encoding='utf-8') if l.strip()]
assert sha(open(f'{OUT}/plaintext_words.txt', 'rb').read()) == json.load(open(P1 + '/frozen/design.json'))['plaintext']['sha256']
norm = [H1.word_form(H1.normalize_word(w)) for w in words]
enc = [H2.encode_word(w, toks) for w in words]
ambiguous = wrong = 0
for n, e in zip(norm, enc):
    d = H2.decode_word(e, toks, limit=2)
    if len(d) != 1: ambiguous += 1
    elif d[0] != n: wrong += 1
assert ambiguous == 0 and wrong == 0, (ambiguous, wrong)
by = {}
for n, e in zip(norm, enc): by.setdefault(e, set()).add(n)
assert all(len(v) == 1 for v in by.values())

# plaintext-side usage of the affix tokens (no Voynich data, no metric)
use = {}
for name in H2.AFFIX_ORDER:
    if name in toks:
        p = H2.PATTERN[name]; n = len(p)
        use[name] = sum(1 for w in words if (lambda u: (u[:n] == p) if name[0] == 'P' else (u[-n:] == p))(H1.normalize_word(w)))
print('round trip OK on', len(words), 'words;', len(by), 'distinct code words')
print('dropped affixes:', dropped)
print('displaced variants:', len(displaced))
print('pattern matches in pool (upper bound of affix use):', use)
print('admitted affixes:', {n: toks[n][2] for n in H2.AFFIX_ORDER if n in toks})

design = {
    'test': 'Reversible Hebrew->EVA code, position-aware (affix) version, one pre-registered run',
    'designed_after': {'test': 'reversible_code_test', 'design_sha256': open(P1 + '/frozen/design.sha256').read().split()[0],
                       'note': 'designed after the result of test 1 was known; pre-registered but not independent of it'},
    'plaintext': {'file': 'plaintext_words.txt', 'sha256': sha(open(f'{OUT}/plaintext_words.txt', 'rb').read()),
                  'rule': 'identical to test 1 (first 40,000 WLC words of Gen, Exod, Lev)'},
    'base_codebook_sha256': sha(open(P1 + '/frozen/codebook.json', 'rb').read()),
    'codebook': {'file': 'codebook2.json', 'sha256': sha(open(f'{OUT}/codebook2.json', 'rb').read()),
                 'hebcode2_py_sha256': sha(open(H + '/hebcode2.py', 'rb').read()),
                 'hebcode_py_sha256': sha(open(P1 + '/hebcode.py', 'rb').read())},
    'reversibility': {'method': 'exact ambiguity test of the token grammar (product automaton: no EVA string has two accepting parses) + round trip on the full pool',
                      'pool_words_checked': len(words), 'ambiguous': ambiguous, 'wrong': wrong,
                      'admitted_affixes': [n for n in H2.AFFIX_ORDER if n in toks], 'dropped_affixes': dropped,
                      'displaced_variants': len(displaced)},
    'sampling': {'sample_words': 34000, 'seeds': list(range(10)), 'rule': 'identical to test 1'},
    'metrics': ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len'],
    'metrics_py_sha256': sha(open(T + '/naibbe_cipher_test/metrics.py', 'rb').read()),
    'results_json_sha256': sha(open(T + '/naibbe_cipher_test/results.json', 'rb').read()),
    'konsens_sha256': sha(open(os.path.dirname(os.path.dirname(T)) + '/workfiles/voynich_konsens.tsv', 'rb').read()),
    'run_test_py_note': 'run_test.py of test 1 is imported for the Markov-2 generator, token parser and verdict function; its hash is pinned',
    'run_test1_py_sha256': sha(open(P1 + '/run_test.py', 'rb').read()),
    'decision_rule': {
        'A_relative': 'as in test 1: per metric closer/farther/tied against the Naibbe-Latin seeds; worse = farther on >= 4 and closer on <= 1; better = closer on >= 4 and farther on <= 1; else equivalent. Markov-2 evaluated and reported, not decisive.',
        'B_absolute': 'added after test 1: a metric passes if the largest seed distance |value - Voynich| of the code is at most the largest seed distance of the Naibbe-Latin runs on that metric. Verdict PASS if >= 5 of 6 metrics pass, else FAIL.',
        'both_reported': 'A and B are both reported; the register verdict follows A (worse -> against, equivalent -> undecided, better -> for), B is added to the text.'},
    'one_shot': 'run_test.py writes result.json once and refuses to run again if result.json exists.',
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(f'{OUT}/design.json', 'w', encoding='utf-8').write(blob)
h = sha(blob.encode('utf-8'))
open(f'{OUT}/design.sha256', 'w').write(h + '  design.json\n')
print('DESIGN SHA-256', h)
