"""Freeze the design of the reversible-code test. Touches NO Voynich data and computes NONE of the six metrics.

Output (frozen/): plaintext_words.txt, codebook.json, design.json, design.sha256.
Inputs: WLC Genesis, Exodus, Leviticus (openscriptures/morphhb). Pass a cache directory with
Gen.xml / Exod.xml / Lev.xml, or let the script download them.
"""
import hashlib, json, os, sys, urllib.request

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H)
sys.path.insert(0, H)
import hebcode as HC

OUT = H + '/frozen'
os.makedirs(OUT, exist_ok=True)
BOOKS = ['Gen', 'Exod', 'Lev']
URL = 'https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/{}.xml'
POOL_WORDS = 40000
SAMPLE_WORDS = 34000
SEEDS = list(range(10))
cache = sys.argv[1] if len(sys.argv) > 1 else H + '/_wlc_cache'
os.makedirs(cache, exist_ok=True)

sha = lambda b: hashlib.sha256(b).hexdigest()
book_hash, words = {}, []
for b in BOOKS:
    path = f'{cache}/{b}.xml'
    if not os.path.exists(path):
        urllib.request.urlretrieve(URL.format(b), path)
    raw = open(path, 'rb').read()
    book_hash[b] = sha(raw)
    words += [w for w in HC.wlc_words(raw.decode('utf-8')) if HC.clean_word(w)]
words = words[:POOL_WORDS]
assert len(words) == POOL_WORDS, len(words)
open(f'{OUT}/plaintext_words.txt', 'w', encoding='utf-8').write('\n'.join(words) + '\n')

code = HC.build_codebook()
assert HC.is_uniquely_decodable(HC.unit_strings(code))
json.dump(code, open(f'{OUT}/codebook.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=False)

# reversibility, checked on the whole pool
norm = [HC.word_form(HC.normalize_word(w)) for w in words]
enc = [HC.encode_word(w, code) for w in words]
bad = ambiguous = 0
by_eva = {}
for w, n, e in zip(words, norm, enc):
    d = HC.decode_word(e, code, limit=2)
    if len(d) != 1:
        ambiguous += 1
    elif d[0] != n:
        bad += 1
    by_eva.setdefault(e, set()).add(n)
assert bad == 0 and ambiguous == 0, (bad, ambiguous)
assert all(len(v) == 1 for v in by_eva.values())
import re
accents = re.compile('[\u0591-\u05af\u05bd\u05c4/]')
pointed = [accents.sub('', w) for w in words]
raw_types, n_types = len(set(pointed)), len(set(norm))
print('round trip OK on', len(words), 'words;', len(by_eva), 'distinct code words, each decodes to exactly one Hebrew form')
print(f'normal form N merges {raw_types} pointed types (cantillation removed) into {n_types} ({raw_types - n_types} merged by the documented projections)')
table_faithful = [t for t, c in code.items() if c in (HC.PREFERENCES.get(t) or HC.PREFERENCES.get('V:' + t, []))]
print('tokens at a table value:', len(table_faithful), 'of', len(code))
for t, c in code.items():
    print(f'  {t:16} {c}')

design = {
    'test': 'Reversible Hebrew->EVA code, one pre-registered run',
    'plaintext': {'books': BOOKS, 'source': 'Westminster Leningrad Codex (openscriptures/morphhb), pointed text, cantillation stripped',
                  'file': 'plaintext_words.txt', 'sha256': sha(open(f'{OUT}/plaintext_words.txt', 'rb').read()),
                  'pool_words': POOL_WORDS, 'book_xml_sha256': book_hash,
                  'pool_rule': 'first 40,000 <w> elements of Gen, Exod, Lev in reading order that contain at least one Hebrew letter'},
    'codebook': {'file': 'codebook.json', 'sha256': sha(open(f'{OUT}/codebook.json', 'rb').read()),
                 'hebcode_py_sha256': sha(open(H + '/hebcode.py', 'rb').read())},
    'reversibility': {'method': 'Sardinas-Patterson on all letter-unit strings (proves unique decodability for every EVA string) + round trip on the full pool',
                      'pool_words_checked': len(words), 'ambiguous': ambiguous, 'wrong': bad,
                      'pointed_types': raw_types, 'normal_form_types': n_types, 'normal_form_merges': raw_types - n_types},
    'sampling': {'unit': 'word', 'sample_words': SAMPLE_WORDS, 'seeds': SEEDS,
                 'rule': 'for each seed, random.Random(seed).sample(pool, 34000) of the encoded pool words, same scheme as the Voynich reference'},
    'metrics': ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len'],
    'metrics_py_sha256': sha(open(T + '/naibbe_cipher_test/metrics.py', 'rb').read()),
    'voynich_reference': 'naibbe_cipher_test/results.json["voynich"] (mean of 10 subsamples of 34,000 of the 39,144 consensus tokens), reused unchanged',
    'naibbe_control': 'naibbe_cipher_test/results.json["runs"]["latin_pliny"] (10 seeds, stored), reused unchanged',
    'results_json_sha256': sha(open(T + '/naibbe_cipher_test/results.json', 'rb').read()),
    'markov2_control': {'training': 'workfiles/voynich_konsens.tsv, all tokens after removing ?, :a/t, !, -, =, {plant}; glyph-level order-2 chain with start and end markers',
                        'glyphs': ['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai'],
                        'max_glyphs_per_word': 15, 'words_per_seed': SAMPLE_WORDS, 'seeds': SEEDS,
                        'konsens_sha256': sha(open(os.path.dirname(os.path.dirname(T)) + '/workfiles/voynich_konsens.tsv', 'rb').read())},
    'decision_rule': ('Per metric d = |value - Voynich| over the 10 seeds. Code CLOSER than the control if max(d_code) < min(d_control), '
                      'FARTHER if min(d_code) > max(d_control), else TIE. Primary control: Naibbe (Latin plaintext). '
                      'Code WORSE: FARTHER on >= 4 of 6 and CLOSER on <= 1. BETTER: CLOSER on >= 4 and FARTHER on <= 1. Otherwise EQUIVALENT. '
                      'The Markov-2 control is evaluated with the same rule and reported, not decisive.'),
    'invariants_note': 'Zipf alpha and hapax share are invariants of any word-by-word injective code: they are fixed by the plaintext, not by the codebook.',
    'descriptive_only': 'Share of Voynich types/tokens that parse as valid code words (parse count 1), and of those, the share whose decoded form occurs in the plaintext pool; same measurement on the Markov-2 words.',
    'one_shot': 'run_test.py writes result.json once and refuses to run again if result.json exists.',
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(f'{OUT}/design.json', 'w', encoding='utf-8').write(blob)
h = sha(blob.encode('utf-8'))
open(f'{OUT}/design.sha256', 'w').write(h + '  design.json\n')
print('DESIGN SHA-256', h)
