"""Rule-based syllables and the three token codes (DESIGN.md sections 3 and 4). Pure functions, no I/O.

A word is a string as returned by the corpus loaders; a script is one of 'latin', 'italian', 'greek',
'mhg', 'hawaiian', 'hebrew'. `split(word, script)` returns the syllables, whose concatenation is the word
(after `prepare`).
"""
import unicodedata

CODES = ['S1', 'S2', 'W']

VOWELS = {'latin': set('aeiouyæœ'), 'italian': set('aeiouyæœ'), 'mhg': set('aeiouyæœ'),
          'hawaiian': set('aeiou'), 'greek': set('αεηιουω')}
DIGRAPHS = ('ch', 'ph', 'th', 'qu')                              # one consonant unit (Latin script)
STOPS = {'p', 'b', 't', 'd', 'c', 'g', 'k', 'q', 'f', 'ch', 'ph', 'th',
         'π', 'β', 'τ', 'δ', 'κ', 'γ', 'φ', 'χ', 'θ'}                  # stops and f
LIQUIDS = {'l', 'r', 'λ', 'ρ'}

SHVA, DAGESH, HOLAM, METEG, RAFE = 'ְ', 'ּ', 'ֹ', 'ֽ', 'ֿ'
HEB_VOWELS = {chr(c) for c in range(0x05B1, 0x05BC)} | {'ׇ'}    # hataf vowels to qubuts, qamats qatan
HEB_KEEP = HEB_VOWELS | {SHVA, DAGESH, 'ׁ', 'ׂ'}           # with the shin and sin dots
VAV = 'ו'


def is_hebrew_letter(c):
    return 'א' <= c <= 'ת'


def prepare(word, script):
    """The word as it is counted: Middle High German long s read as s; Hebrew without cantillation, meteg
    and rafe, with the points of each letter in a fixed order."""
    if script == 'mhg':
        return unicodedata.normalize('NFC', word.replace('ſ', 's'))
    if script == 'hebrew':
        return ''.join(letter + ''.join(sorted(points)) for letter, points in hebrew_groups(word))
    return word


# ------------------------------------------------------------------ alphabetic scripts
def units(word, script):
    """(text, is_vowel) per letter; combining marks stay on their letter, `qu` `ch` `ph` `th` are one
    consonant."""
    clusters = []
    for c in unicodedata.normalize('NFD', word):
        if clusters and unicodedata.combining(c):
            clusters[-1] += c
        else:
            clusters.append(c)
    out, i = [], 0
    while i < len(clusters):
        pair = ''.join(clusters[i:i + 2])
        if script not in ('greek', 'hawaiian') and pair in DIGRAPHS:
            out.append((pair, False))
            i += 2
            continue
        out.append((unicodedata.normalize('NFC', clusters[i]), clusters[i][0] in VOWELS[script]))
        i += 1
    return out


def split_alphabetic(word, script):
    u = units(word, script)
    nuclei = []                                                  # (first, last) unit of each vowel run
    for i, (_t, vowel) in enumerate(u):
        if not vowel:
            continue
        if nuclei and nuclei[-1][1] == i - 1:
            nuclei[-1] = (nuclei[-1][0], i)
        else:
            nuclei.append((i, i))
    if not nuclei:
        return [word] if word else []
    cuts = [0]
    for (_a, end), (start, _b) in zip(nuclei, nuclei[1:]):
        cluster = [t for t, _v in u[end + 1:start]]
        onset = min(1, len(cluster))                             # units that open the next syllable
        if len(cluster) >= 2 and cluster[-2] in STOPS and cluster[-1] in LIQUIDS:
            onset = 2
        if script == 'italian' and len(cluster) > onset and cluster[-onset - 1] == 's':
            onset += 1
        cuts.append(start - onset)
    cuts.append(len(u))
    return [''.join(t for t, _v in u[a:b]) for a, b in zip(cuts, cuts[1:])]


# ------------------------------------------------------------------ vocalized Hebrew script
def hebrew_groups(word):
    """[(letter, set of kept points)]; everything else is dropped."""
    out = []
    for c in unicodedata.normalize('NFD', word):
        if is_hebrew_letter(c):
            out.append((c, set()))
        elif out and c in HEB_KEEP:
            out[-1][1].add(c)
    return out


def has_vowel_point(word):
    return any(c in HEB_VOWELS or c == SHVA for c in word) or (VAV + DAGESH) in prepare(word, 'hebrew')


def split_hebrew(word):
    groups = hebrew_groups(word)
    voiced = [bool(p & HEB_VOWELS) for _l, p in groups]
    for i, (letter, points) in enumerate(groups):
        if letter != VAV:
            continue
        shuruq = DAGESH in points and not points & (HEB_VOWELS | {SHVA})
        holam = HOLAM in points
        if not (shuruq or holam):
            continue
        if i and not voiced[i - 1] and SHVA not in groups[i - 1][1]:
            voiced[i - 1], voiced[i] = True, False               # the vowel belongs to the letter before
        elif shuruq and not i:
            voiced[i] = True                                     # word-initial shuruq: a syllable of its own
    starts = [i for i, v in enumerate(voiced) if v][1:]
    text = [l + ''.join(sorted(p)) for l, p in groups]
    cuts = [0] + starts + [len(text)]
    return [''.join(text[a:b]) for a, b in zip(cuts, cuts[1:]) if b > a]


# ------------------------------------------------------------------ codes
def split(word, script):
    word = prepare(word, script)
    return split_hebrew(word) if script == 'hebrew' else split_alphabetic(word, script)


def position(i, n):
    return 'only' if n == 1 else 'first' if i == 0 else 'last' if i == n - 1 else 'middle'


def encode(words, script):
    """The three token streams of a word list: S1 syllable, S2 syllable with its position in the word,
    W the word itself."""
    s1, s2, w = [], [], []
    cache = {}
    for word in words:
        if word not in cache:
            parts = split(word, script)
            cache[word] = (parts, [f'{p}|{position(i, len(parts))}' for i, p in enumerate(parts)],
                           prepare(word, script))
        parts, placed, whole = cache[word]
        if not parts:
            continue
        s1 += parts
        s2 += placed
        w.append(whole)
    return {'S1': s1, 'S2': s2, 'W': w}
