"""Hebrew -> EVA encoder built from the project's /api/mapping (v9.12.0).

Inverse of the published table. Every choice the table leaves open is listed
in GAPS and is switchable, so its effect on the result can be measured.
"""
import re
import unicodedata

# combining marks
SHVA, HATAF_SEGOL, HATAF_PATACH, HATAF_QAMATS = 'ְ', 'ֱ', 'ֲ', 'ֳ'
HIRIQ, TSERE, SEGOL, PATACH, QAMATS, HOLAM = 'ִ', 'ֵ', 'ֶ', 'ַ', 'ָ', 'ֹ'
HOLAM_VAV, QUBBUTS, DAGESH, METEG, RAFE = 'ֺ', 'ֻ', 'ּ', 'ֽ', 'ֿ'
SHIN_DOT, SIN_DOT, QAMATS_Q = 'ׁ', 'ׂ', 'ׇ'

FINALS = {'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ'}

# --- consonants: table entries from /api/mapping ---------------------------
# א a | ב b | ג g | ד d | ה h | ח ch | ט t | כּ c | כ k | ל l | מ m | נ n
# ס s | ע o | פּ p | פ f | ק q | ר r | שׁ sh | שׂ s | ת t
# ו y (cons "Yod-Vav") / oo (וֹ) | י i (y word-initially, "Imperfekt-Präfix")
# NOT in the table: ז (zayin), צ (tsade)            -> GAPS['zayin'], GAPS['tsade']
BASE = {'א': 'a', 'ב': 'b', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ח': 'ch', 'ט': 't',
        'ל': 'l', 'מ': 'm', 'נ': 'n', 'ס': 's', 'ע': 'o', 'ק': 'q', 'ר': 'r',
        'ת': 't'}

# --- vowels: table entries -------------------------------------------------
# ַ a | ֶ e | ֵ ee | ִ i | ֹ o | וֹ oo | ַי ai | ִי ii
# NOT in the table: qamats, shva, hataf-*, qubbuts, shuruq -> GAPS
VOWELS = {PATACH: 'a', SEGOL: 'e', TSERE: 'ee', HIRIQ: 'i', HOLAM: 'o', HOLAM_VAV: 'o'}

DEFAULT_GAPS = {
    'zayin': 's',        # sibilant, closest table glyph
    'tsade': 's',
    'qamats': 'a',       # same vowel quality as patach in the Sephardi/Mishnaic reading
    'hataf_patach': 'a',
    'hataf_segol': 'e',
    'hataf_qamats': 'o',
    'qamats_qatan': 'o',
    'shva': '',          # not written
    'qubbuts': '',       # no u-glyph in the table
    'shuruq': 'y',       # וּ: vav -> table glyph y
    'pe_unvocalized': 'p',
    'kaf_unvocalized': 'k',
    'shin_unvocalized': 'sh',
}


def units(word):
    """Split a word into (letter, marks) units."""
    out = []
    for ch in word:
        if 'א' <= ch <= 'ת':
            out.append([FINALS.get(ch, ch), set()])
        elif unicodedata.combining(ch) and out:
            out[-1][1].add(ch)
    return out


def vowel_of(marks, g):
    for m, v in ((PATACH, 'a'), (SEGOL, 'e'), (TSERE, 'ee'), (HIRIQ, 'i'), (HOLAM, 'o'),
                 (HOLAM_VAV, 'o')):
        if m in marks:
            return v
    if QAMATS in marks: return g['qamats']
    if HATAF_PATACH in marks: return g['hataf_patach']
    if HATAF_SEGOL in marks: return g['hataf_segol']
    if HATAF_QAMATS in marks: return g['hataf_qamats']
    if QAMATS_Q in marks: return g['qamats_qatan']
    if QUBBUTS in marks: return g['qubbuts']
    if SHVA in marks: return g['shva']
    return ''


def encode(word, vocalized=True, prefix_qo=False, clusters=True, gaps=None):
    g = dict(DEFAULT_GAPS, **(gaps or {}))
    us = units(word)
    out = []
    n = len(us)
    i = 0
    while i < n:
        L, M = us[i]
        nxt = us[i + 1][0] if i + 1 < n else None
        # prefix ו -> qo  (table: prefix qo = וְ "und/auch")
        if i == 0 and L == 'ו' and prefix_qo and n > 1 and HOLAM not in M:
            out.append('qo'); i += 1; continue
        # c-bank clusters (table: cth, ckh, cph, cfh = כְּ + consonant)
        if clusters and L == 'כ' and nxt in ('ת', 'כ', 'פ') and (not vocalized or SHVA in M or not (M - {DAGESH, METEG, RAFE})):
            nm = us[i + 1][1]
            if nxt == 'ת': c = 'cth'
            elif nxt == 'כ': c = 'ckh'
            else: c = 'cph' if (DAGESH in nm or not vocalized) else 'cfh'
            out.append(c + (vowel_of(nm, g) if vocalized else ''))
            i += 2; continue
        if L == 'ו':
            if vocalized and (HOLAM in M or HOLAM_VAV in M):
                c, v = 'oo', ''
            elif vocalized and DAGESH in M and not (M & set(VOWELS) | {QAMATS, SHVA}):
                c, v = g['shuruq'], ''
            else:
                c, v = 'y', (vowel_of(M, g) if vocalized else '')
        elif L == 'י':
            prev_v = out[-1][-1:] if out else ''
            bare = not (M - {DAGESH, METEG, RAFE})
            if i == 0:
                c = 'y'
            elif vocalized and bare and out and out[-1].endswith('i') and us[i - 1][1] & {HIRIQ}:
                c = 'i'          # hiriq + yod -> ii
            elif vocalized and bare and out and us[i - 1][1] & {PATACH}:
                c = 'i'          # patach + yod -> ai
            else:
                c = 'i'
            v = vowel_of(M, g) if vocalized else ''
            if vocalized and SHVA in M and i != 0:
                c, v = 'y', ''   # table: y = יְ
        elif L == 'כ':
            if vocalized:
                c = 'c' if DAGESH in M else 'k'
            else:
                c = g['kaf_unvocalized']
            v = vowel_of(M, g) if vocalized else ''
        elif L == 'פ':
            c = ('p' if DAGESH in M else 'f') if vocalized else g['pe_unvocalized']
            v = vowel_of(M, g) if vocalized else ''
        elif L == 'ש':
            if vocalized and SIN_DOT in M: c = 's'
            elif vocalized and SHIN_DOT in M: c = 'sh'
            else: c = g['shin_unvocalized']
            v = vowel_of(M, g) if vocalized else ''
        elif L == 'ז':
            c, v = g['zayin'], (vowel_of(M, g) if vocalized else '')
        elif L == 'צ':
            c, v = g['tsade'], (vowel_of(M, g) if vocalized else '')
        else:
            c = BASE[L]
            v = vowel_of(M, g) if vocalized else ''
            if L == 'א' and v == 'a':
                v = ''           # table: a = Alef/Patach in one glyph
        out.append(c + v)
        i += 1
    return ''.join(out)


if __name__ == '__main__':
    for w in ['וְהָאָרֶץ', 'עַיִן', 'אוֹר', 'עַל', 'שָׁלוֹם', 'כְּתָב', 'בְּרֵאשִׁית', 'יִשְׂרָאֵל']:
        print(w, encode(w), encode(w, prefix_qo=True), encode(re.sub('[֑-ׇ]', '', w), vocalized=False))
