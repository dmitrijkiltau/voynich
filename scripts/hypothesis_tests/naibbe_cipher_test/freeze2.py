"""Test 2 (German): freeze the parallel-text design. Touches NO Voynich data."""
import hashlib, json, os, re, sys, tempfile

H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H)
sys.path.insert(0, H); sys.path.insert(0, S + '/entkit/entropy_validation')
import naibbe_core as NC
import op3_entropy_test as op3

OUT = H + '/frozen2'; os.makedirs(OUT, exist_ok=True)
D1 = json.load(open(H + '/frozen/design.json', encoding='utf-8'))
N_LETTERS, LINE_LEN = D1['n_letters_per_plaintext'], D1['line_length_letters']
FIN = {'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ'}
BDB = S + '/german_dl/bdb/formats/txt'

def genesis_verses(fname):
    out, on = [], False
    for l in open(f'{BDB}/{fname}.txt', encoding='utf-8'):
        if l.startswith('### '):
            if on: break
            on = l.strip() == '### Genesis'; continue
        if on and l.startswith('['):
            out.append(re.sub(r'^\[\d+:\d+\]\s*', '', l.strip()))
    return out

def latin_script(fname):
    return ''.join(NC.clean_latin(v) for v in genesis_verses(fname))[:N_LETTERS]

with tempfile.TemporaryDirectory() as td:
    os.symlink(S + '/corpora/wlc/Gen.xml', td + '/Gen.xml')
    _full, _niq, unv = op3.wlc_words(td, 'H')
hebrew = ''.join(FIN.get(c, c) for w in unv for c in w)[:N_LETTERS]

texts = {'hebrew_genesis_wlc': hebrew,
         'latin_genesis_vulgate': latin_script('VulgClementine'),
         'german_genesis_elberfelder1871': latin_script('GerElb1871')}
for k, v in texts.items():
    assert len(v) == N_LETTERS, (k, len(v))
    open(f'{OUT}/plaintext_{k}.txt', 'w', encoding='utf-8').write(
        '\n'.join(v[i:i + LINE_LEN] for i in range(0, len(v), LINE_LEN)) + '\n')

design = {
    'test': 'Test 2 - German, parallel text (Genesis from 1:1)',
    'builds_on_design_sha256': open(H + '/frozen/design.sha256').read().split()[0],
    'implementation': D1['implementation'],
    'tables_sha256': D1['tables_sha256'],
    'naibbe_core_sha256': D1['naibbe_core_sha256'],
    'metrics_sha256': D1['metrics_sha256'],
    'hebrew_to_latin_slot': D1['hebrew_to_latin_slot'],
    'hebrew_mapping_note': 'mapping from Test 1 (Mishnah ranks) reused unchanged, not refitted to Genesis',
    'latin_script_cleaning': "Greshko clean_line(): diacritics removed (ä->a, ö->o, ü->u), ß->ss, W->UU, J->I, K->C; same as Pliny/Dante in Test 1",
    'n_letters_per_plaintext': N_LETTERS, 'line_length_letters': LINE_LEN,
    'sources': {
        'hebrew_genesis_wlc': 'Westminster Leningrad Codex, Gen.xml (openscriptures/morphhb), consonants only',
        'latin_genesis_vulgate': 'Vulgata Clementina, Genesis (scrollmapper/bible_databases, VulgClementine.txt)',
        'german_genesis_elberfelder1871': 'Elberfelder 1871, Genesis (scrollmapper/bible_databases, GerElb1871.txt, public domain)'},
    'plaintexts': {k: {'sha256': hashlib.sha256(open(f'{OUT}/plaintext_{k}.txt', 'rb').read()).hexdigest()} for k in texts},
    'cipher_tokens_measured': D1['cipher_tokens_measured'], 'seeds': D1['seeds'], 'metrics': D1['metrics'],
    'voynich_reference': D1['voynich_reference'],
    'Q1_rule': ('Is the Hebrew advantage on zipf_alpha and hapax_share (Test 1, B4) Hebrew-specific? '
                'Step 0: B4 replicates on parallel text only if min(Heb) > max(Lat) on that metric; otherwise report NOT REPLICATED for it. '
                'Per metric: German HEBREW-LIKE if German and Latin seed ranges are disjoint and |mean_G-mean_H| < |mean_G-mean_L|; '
                'LATIN-LIKE if German and Hebrew ranges are disjoint and |mean_G-mean_L| < |mean_G-mean_H|; else UNCLEAR. '
                'Conclusion: HEBREW-LIKE on both metrics -> advantage NOT Hebrew-specific; LATIN-LIKE on both -> CONSISTENT WITH Hebrew-specific '
                '(one comparison language only); otherwise UNCLEAR.'),
    'Q2_rule': 'Test 1 six-metric rule applied to pairs (hebrew vs latin), (german vs latin), (german vs hebrew) on the parallel texts.',
    'descriptive': ('Plaintext letter-bigram conditional entropy H(c_i|c_{i-1}) over the continuous letter stream, for all 7 plaintexts of '
                    'Tests 1+2, reported next to mean hapax_share and zipf_alpha (descriptive only, no decision).'),
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(f'{OUT}/design.json', 'w', encoding='utf-8').write(blob)
h = hashlib.sha256(blob.encode('utf-8')).hexdigest()
open(f'{OUT}/design.sha256', 'w').write(h + '  design.json\n')
for k, v in texts.items(): print(f'{k:32} {v[:70]}')
print('DESIGN-2 SHA-256', h)
