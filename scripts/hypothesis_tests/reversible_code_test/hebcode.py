"""Complete, uniquely decodable Hebrew -> EVA code (frozen test package, see DESIGN.md).

Pipeline
    pointed Hebrew word --normalize--> unit list --tokens--> codeword string
The code is a table of token -> EVA string. It is built mechanically, with no
reference to any Voynich statistic:
  1. every token has an ordered preference list taken from the project's published
     character table (PREFERENCES);
  2. tokens are visited in a fixed order (ORDER);
  3. each token gets its first preference that keeps the whole codeword set
     uniquely decodable (Sardinas-Patterson); tokens without a usable preference
     fall back to a fixed enumeration of short EVA strings (FALLBACK).
Reversibility therefore holds for every possible EVA string, not only for the
corpus that was tested.
"""
import itertools
import re

# ---------------------------------------------------------------------------
# 1. Normalisation of the pointed Hebrew input (the plaintext normal form N)
# ---------------------------------------------------------------------------
FINALS = {'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ'}
LETTERS = set('אבגדהוזחטיכלמנסעפצקרשת')
DAGESH, SHIN_DOT, SIN_DOT = 'ּ', 'ׁ', 'ׂ'
VOWEL_MARKS = {
    'ְ': 'shva', 'ֱ': 'hataf_segol', 'ֲ': 'hataf_patach', 'ֳ': 'hataf_qamats',
    'ִ': 'hiriq', 'ֵ': 'tsere', 'ֶ': 'segol', 'ַ': 'patach', 'ָ': 'qamats',
    'ֹ': 'holam', 'ֺ': 'holam',   # holam haser for vav is merged into holam (documented projection)
    'ֻ': 'qubbuts', 'ׇ': 'qamats',  # qamats qatan merged into qamats (documented projection)
}
# dagesh is kept only where the project table (or the vowel inventory) distinguishes it:
# kaf (c/k), pe (p/f) and vav (shuruq). Everywhere else it is dropped (documented projection).
DAGESH_KEPT = set('כפו')


def normalize_word(raw):
    """Return the unit list of a pointed word: [(letter_token, vowel_token_or_None), ...].

    letter_token is a Hebrew letter, 'כ+D', 'פ+D' or 'ו+D'. Sin (ש with sin dot) is merged
    into samekh (ס), as the project table does. Final forms are folded onto base forms
    (they occur only word-finally, so the decoder restores them from the position).
    """
    s = raw.replace('/', '')
    units = []
    for ch in s:
        if ch in FINALS:
            ch = FINALS[ch]
        if ch in LETTERS:
            units.append({'L': ch, 'dagesh': False, 'sin': False, 'vowels': []})
        elif not units:
            continue                       # cantillation or stray mark before the first letter
        elif ch == DAGESH:
            units[-1]['dagesh'] = True
        elif ch == SIN_DOT:
            units[-1]['sin'] = True
        elif ch in VOWEL_MARKS:
            units[-1]['vowels'].append(VOWEL_MARKS[ch])
        # everything else (cantillation, meteg, shin dot, upper dot, maqaf, sof pasuq) is dropped
    out = []
    for u in units:
        v = sorted(set(u['vowels']))
        assert len(v) <= 1, ('more than one vowel on one letter', raw, v)
        L = u['L']
        if L == 'ש' and u['sin']:
            L = 'ס'
        tok = L + '+D' if (u['dagesh'] and L in DAGESH_KEPT) else L
        out.append((tok, v[0] if v else None))
    return out


def word_form(units):
    """Canonical Hebrew string of a unit list (final forms restored). This is N(word)."""
    rev = {v: k for k, v in FINALS.items()}
    mark = {'shva': 'ְ', 'hataf_segol': 'ֱ', 'hataf_patach': 'ֲ', 'hataf_qamats': 'ֳ',
            'hiriq': 'ִ', 'tsere': 'ֵ', 'segol': 'ֶ', 'patach': 'ַ', 'qamats': 'ָ',
            'holam': 'ֹ', 'qubbuts': 'ֻ'}
    out = []
    for i, (tok, v) in enumerate(units):
        L = tok[0]
        if i == len(units) - 1 and L in rev:
            L = rev[L]
        out.append(L + (DAGESH if tok.endswith('+D') else '') + (mark[v] if v else ''))
    return ''.join(out)


# ---------------------------------------------------------------------------
# 2. Codebook construction
# ---------------------------------------------------------------------------
# Preference lists: the project character table (/api/mapping, "Zeichenzuordnung"), first entry
# first. Gaps of the table (zayin, tsade, qamats, shva, hataf vowels, qubbuts) have empty lists.
PREFERENCES = {
    'א': ['a'], 'ב': ['b'], 'ג': ['g'], 'ד': ['d'], 'ה': ['h'], 'ו': ['y'], 'ו+D': ['y'], 'ז': [],
    'ח': ['ch'], 'ט': ['t'], 'י': ['i', 'y'], 'כ': ['k'], 'כ+D': ['c'], 'ל': ['l'], 'מ': ['m'], 'נ': ['n'],
    'ס': ['s'], 'ע': ['o'], 'פ': ['f'], 'פ+D': ['p'], 'צ': [], 'ק': ['q'], 'ר': ['r'], 'ש': ['sh'], 'ת': ['t'],
    'V:patach': ['a'], 'V:qamats': [], 'V:segol': ['e'], 'V:tsere': ['ee'], 'V:hiriq': ['i'],
    'V:holam': ['o'], 'V:shva': [], 'V:qubbuts': [], 'V:hataf_patach': [], 'V:hataf_segol': [],
    'V:hataf_qamats': [],
}
# Visiting order (fixed, no file dependency):
#   1. tokens with a table entry, vowels first (the model reads alef/ayin as mostly silent, so a/o/i/e
#      belong to the vowels), then consonants, each group by token frequency in WLC Genesis (descending);
#   2. tokens the table has no entry for (its gaps; shuruq only has the DEFAULT_GAPS value y), same frequency.
# A token takes its first table preference that keeps the code uniquely decodable (pass 1), otherwise a
# fallback string (pass 2). Strings that are a table preference of any token are never used as fallbacks.
ORDER = [
    'V:patach', 'V:hiriq', 'V:segol', 'V:holam', 'V:tsere',
    'י', 'א', 'ו', 'ה', 'מ', 'ל', 'ר', 'ב', 'ת', 'נ', 'ע', 'ש', 'ד', 'ח', 'כ', 'ק', 'ס', 'כ+D', 'פ', 'ג', 'פ+D', 'ט',
    'V:qamats', 'V:shva', 'ו+D', 'V:hataf_patach', 'צ', 'ז', 'V:hataf_segol', 'V:qubbuts', 'V:hataf_qamats',
]
# Fallback enumeration: strings of length 1..3, shortest first, in alphabet order. Vowel tokens draw on
# the vowel glyphs, consonant tokens on the consonant glyphs (the table keeps the two classes apart).
FALLBACK_ALPHABET = {
    'V': ['a', 'o', 'e', 'i'],
    'C': ['x', 'z', 'y', 'd', 'l', 'r', 's', 'n', 'm', 'q', 'k', 't', 'p', 'f', 'h', 'g', 'b'],
}
FALLBACK_MAX_LEN = 3
RESERVED = {c for prefs in PREFERENCES.values() for c in prefs}


def fallback_strings(kind):
    for n in range(1, FALLBACK_MAX_LEN + 1):
        for tup in itertools.product(FALLBACK_ALPHABET[kind], repeat=n):
            c = ''.join(tup)
            if c not in RESERVED:
                yield c


def is_uniquely_decodable(words):
    """Sardinas-Patterson test for a finite set of non-empty strings."""
    words = set(words)
    if '' in words:
        return False

    # S1: dangling suffixes of codeword pairs
    s_cur = set()
    for a in words:
        for b in words:
            if a != b and a.startswith(b):
                s_cur.add(a[len(b):])
    seen = set()
    while s_cur:
        if '' in s_cur:
            return False
        key = frozenset(s_cur)
        if key in seen:
            return True
        seen.add(key)
        nxt = set()
        for s in s_cur:
            for w in words:
                if w.startswith(s) and len(w) > len(s):
                    nxt.add(w[len(s):])
                if s.startswith(w) and len(s) > len(w):
                    nxt.add(s[len(w):])
                if s == w:
                    return False
        s_cur = nxt
    return True


def unit_strings(code):
    """All codeword strings a single Hebrew letter unit can produce: consonant, or consonant + vowel."""
    cons = [w for t, w in code.items() if not t.startswith('V:')]
    vows = [w for t, w in code.items() if t.startswith('V:')]
    return set(cons) | {c + v for c in cons for v in vows}


def build_codebook():
    """Two deterministic passes. A candidate is accepted only if every word that can be formed
    from the tokens assigned so far (sequences of letter units) stays uniquely decodable.
      pass 1: tokens in ORDER take their first table preference that fits; tokens none of whose
              preferences fits (or that have none) are deferred;
      pass 2: deferred tokens, in ORDER, take the first fitting fallback string.
    """
    code = {}
    deferred = []
    for tok in ORDER:
        cands = PREFERENCES[tok] if tok in PREFERENCES else PREFERENCES['V:' + tok]
        used = set(code.values())
        for c in cands:
            if c not in used and is_uniquely_decodable(unit_strings({**code, tok: c})):
                code[tok] = c
                break
        else:
            deferred.append(tok)
    for tok in deferred:
        used = set(code.values())
        for c in fallback_strings('V' if tok.startswith('V:') else 'C'):
            if c not in used and is_uniquely_decodable(unit_strings({**code, tok: c})):
                code[tok] = c
                break
        else:
            raise AssertionError(tok)
    return {tok: code[tok] for tok in ORDER}


# ---------------------------------------------------------------------------
# 3. Encoding and decoding
# ---------------------------------------------------------------------------
def encode_units(units, code):
    out = []
    for tok, v in units:
        out.append(code[tok])
        if v:
            out.append(code['V:' + v])
    return ''.join(out)


def encode_word(raw, code):
    return encode_units(normalize_word(raw), code)


def decode_word(eva, code, limit=2):
    """All parses of an EVA string into a valid word (consonant token, optional vowel token, ...).

    Returns a list of Hebrew strings in normal form N; an empty list means the string is not
    a valid code word. `limit` stops the enumeration early (2 is enough to detect ambiguity).
    """
    cons = {w: t for t, w in code.items() if not t.startswith('V:')}
    vows = {w: t[2:] for t, w in code.items() if t.startswith('V:')}
    results = []

    def go(i, units):
        if len(results) >= limit:
            return
        if i == len(eva):
            if units:
                results.append(word_form(units))
            return
        for w, t in cons.items():
            if eva.startswith(w, i):
                go(i + len(w), units + [(t, None)])
        if units and units[-1][1] is None:
            for w, t in vows.items():
                if eva.startswith(w, i):
                    units2 = units[:-1] + [(units[-1][0], t)]
                    go(i + len(w), units2)

    go(0, [])
    return results


def clean_word(raw):
    """True if the raw WLC token yields at least one Hebrew letter."""
    return any(ch in LETTERS or ch in FINALS for ch in raw)


def wlc_words(xml_text):
    """Word tokens of an OSIS/WLC book in reading order (prefix slashes kept for normalize_word)."""
    return re.findall(r'<w [^>]*>([^<]*)</w>', xml_text)
