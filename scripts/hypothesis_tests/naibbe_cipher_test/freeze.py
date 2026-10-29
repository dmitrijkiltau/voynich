"""Build the frozen design: plaintexts, Hebrew letter mapping, parameters.
Touches NO Voynich data. Writes frozen/ and prints the design hash."""
import hashlib, json, os, re, sys
from collections import Counter

H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H); R = S + '/naibbe_repo_dl/repo'
sys.path.insert(0, H)
import naibbe_core as NC

OUT = H + '/frozen'; os.makedirs(OUT, exist_ok=True)
FIN = {'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ'}
HEB = 'אבגדהוזחטיכלמנסעפצקרשת'

def heb_letters(words):
    return ''.join(FIN.get(c, c) for w in words for c in w if c in HEB or c in FIN)

# ---------------------------------------------------------------- plaintexts
pliny = ''.join(NC.clean_latin(l) for l in open(R + '/input/examples/nathist_book16.txt', encoding='utf-8'))
N_LETTERS = len(pliny)
pl_lines = [NC.clean_latin(l) for l in open(R + '/input/examples/nathist_book16.txt', encoding='utf-8')]
pl_lines = [l for l in pl_lines if l]
LINE_LEN = round(sum(map(len, pl_lines)) / len(pl_lines))

MISHNAH_ORDER = ['Berakhot', 'Peah', 'Demai', 'Kilayim', 'Sheviit', 'Terumot', 'Maasrot', 'Maaser_Sheni',
                 'Challah', 'Orlah', 'Bikkurim', 'Shabbat', 'Eruvin', 'Pesachim', 'Shekalim', 'Yoma', 'Sukkah']
MT_ORDER = ['Foundations_of_the_Torah', 'Human_Dispositions', 'Torah_Study',
            'Foreign_Worship_and_Customs_of_the_Nations', 'Repentance']
TAG = re.compile(r'<[^>]*>'); PAREN = re.compile(r'\([^)]*\)'); LAT = re.compile(r'[A-Za-z]')
TOK = re.compile(r'[^\u05D0-\u05EA\u0591-\u05C7\u05F3\u05F4\'"]+')
def sefaria_body_words(path):
    """Sefaria export: skip the file header (everything before the first 'Chapter N' line),
    drop lines with Latin letters, HTML tags and parenthesised references; drop abbreviations
    (words with geresh/gershayim/quote marks); strip niqqud and cantillation."""
    words, body = [], False
    for line in open(path, encoding='utf-8'):
        if re.match(r'\s*Chapter \d+', line): body = True; continue
        if not body or LAT.search(line): continue
        line = PAREN.sub(' ', TAG.sub(' ', line))
        for tok in TOK.split(line):
            if not tok or any(g in tok for g in '\u05F3\u05F4\'"'): continue
            w = re.sub(r'[\u0591-\u05C7]', '', tok)
            if w: words.append(w)
    return words
mishnah = ''
for t in MISHNAH_ORDER:
    mishnah += heb_letters(sefaria_body_words(f'{S}/corpora/mishnah/Mishnah_{t}.txt'))
    if len(mishnah) >= N_LETTERS: break
mishnah = mishnah[:N_LETTERS]
mt, mt_used = '', []
for t in MT_ORDER:
    mt_used.append(t); mt += heb_letters(sefaria_body_words(f'{S}/corpora/mishneh_torah/Mishneh_Torah_{t}.txt'))
    if len(mt) >= N_LETTERS: break
mt = mt[:N_LETTERS]

dante_raw = open(R + '/input/examples/divina_commedia.txt', encoding='utf-8').read().split('\n')
dante_raw = [l for l in dante_raw if not re.fullmatch(r'\s*(INFERNO|Inferno|PURGATORIO|Purgatorio|PARADISO|Paradiso|Canto [IVXLC]+)\s*', l)]
dante = ''.join(NC.clean_latin(l) for l in dante_raw)[:N_LETTERS]

texts = {'latin_pliny': pliny, 'hebrew_mishnah': mishnah, 'italian_dante': dante, 'hebrew_mishneh_torah': mt}
for k, v in texts.items():
    assert len(v) == N_LETTERS, (k, len(v))
    lines = [v[i:i + LINE_LEN] for i in range(0, len(v), LINE_LEN)]
    open(f'{OUT}/plaintext_{k}.txt', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')

# ---------------------------------------------------------------- Hebrew mapping by frequency rank
lat_rank = [c for c, _ in Counter(pliny).most_common()]
assert set(lat_rank) <= set(NC.LATIN_ALPHABET), set(lat_rank) - set(NC.LATIN_ALPHABET)
lat_rank += [c for c in NC.LATIN_ALPHABET if c not in lat_rank]
heb_count = Counter(mishnah)
heb_rank = [c for c, _ in heb_count.most_common()] + [c for c in HEB if c not in heb_count]
mapping = {h: lat_rank[i] for i, h in enumerate(heb_rank)}
unused_latin = [c for c in lat_rank if c not in mapping.values()]

lat_count = Counter(pliny)
design = {
    'implementation': 'Naibbe v1 (naibbe.py): 52-card deck per line, RESPACING 17, unigram-collision retry',
    'tables_sha256': hashlib.sha256(open(R + '/references/naibbe_tables.csv', 'rb').read()).hexdigest(),
    'naibbe_core_sha256': hashlib.sha256(open(H + '/naibbe_core.py', 'rb').read()).hexdigest(),
    'metrics_sha256': hashlib.sha256(open(H + '/metrics.py', 'rb').read()).hexdigest(),
    'n_letters_per_plaintext': N_LETTERS,
    'line_length_letters': LINE_LEN,
    'plaintexts': {k: {'sha256': hashlib.sha256(open(f'{OUT}/plaintext_{k}.txt', 'rb').read()).hexdigest()} for k in texts},
    'mishnah_tractates_in_order': MISHNAH_ORDER,
    'mishneh_torah_books_used': mt_used,
    'hebrew_to_latin_slot': mapping,
    'latin_slot_unused': unused_latin,
    'hebrew_freq_rank': [(h, round(heb_count[h] / N_LETTERS, 4)) for h in heb_rank],
    'latin_freq_rank': [(l, round(lat_count[l] / N_LETTERS, 4)) for l in lat_rank],
    'cipher_tokens_measured': 34000,
    'seeds': list(range(10)),
    'metrics': ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len'],
    'voynich_reference': 'consensus tokens (/api/lexicon/frequencies, 39,144), 10 random subsamples of 34,000 (seeds 0-9), mean per metric',
    'decision_rule': (
        'Per metric d = |model - Voynich|. Hebrew CLOSER if max(d_Heb) < min(d_Lat) over the 10 seeds, '
        'FARTHER if min(d_Heb) > max(d_Lat), else TIE. Primary pair: hebrew_mishnah vs latin_pliny. '
        'Hebrew clearly WORSE: farther on >=4 of 6 metrics and closer on <=1. Clearly BETTER: closer on >=4 and farther on <=1. '
        'Otherwise EQUIVALENT (statistics do not identify the plaintext language). '
        'Robustness pair hebrew_mishneh_torah vs italian_dante: reported; a verdict counts as robust only if both pairs agree.'),
}
blob = json.dumps(design, ensure_ascii=False, sort_keys=True, indent=1)
open(f'{OUT}/design.json', 'w', encoding='utf-8').write(blob)
h = hashlib.sha256(blob.encode('utf-8')).hexdigest()
open(f'{OUT}/design.sha256', 'w').write(h + '  design.json\n')
print('N_LETTERS', N_LETTERS, 'LINE_LEN', LINE_LEN, 'MT books', mt_used)
print('mapping', ' '.join(f'{k}->{v}' for k, v in mapping.items()), '| unused', unused_latin)
print('DESIGN SHA-256', h)
