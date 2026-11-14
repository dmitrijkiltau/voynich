"""Position-aware, uniquely decodable Hebrew -> EVA code (frozen test package 2, see DESIGN.md).

Extends the frozen codebook of test 1 (vowel tokens and medial consonant tokens stay exactly as
they are) with
  * the model's mechanical, documented affixes (prefix and suffix table of the model snapshot):
    prefix tokens only at the word start, suffix tokens only at the word end;
  * position variants of every consonant token (initial, final, solo), which equal the medial
    codeword unless an affix forces them away.
Unique decodability is decided exactly: the token grammar is an NFA, and a code is accepted only
if no EVA string has two accepting paths (product-automaton test). No Voynich statistic is used.
"""
import json, os, sys
from collections import deque

H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(H) + '/reversible_code_test')
import hebcode as H1  # noqa: E402  (frozen test-1 module: normalisation, codebook, fallback enumeration)

# ---------------------------------------------------------------------------
# Affixes of the model: mechanical and documented entries of the prefix table and the suffix
# table of voynich_model_snapshot_9.15.0.json, in table order. Suffixes with a vowel helper
# ("+" in the Hebrew column) are excluded; sh-/she- is not mechanical. The table's c-/k- pair
# is split by dagesh (c = kaf with dagesh), and op-/of- by pe with/without dagesh (p strong, f weak).
# Pattern = list of (letter token, vowel or None) in normal form N.
# ---------------------------------------------------------------------------
PREFIXES = [
    ('op', [('ע', 'patach'), ('פ+D', 'segol')]),
    ('of', [('ע', 'patach'), ('פ', 'segol')]),
    ('d', [('ד', 'shva')]),
    ('qo', [('ו', 'shva')]),
    ('o', [('ע', 'patach')]),
    ('l', [('ל', 'shva')]),
    ('ol', [('ע', 'patach'), ('ל', None)]),
    ('k', [('כ', 'shva')]),
    ('c', [('כ+D', 'shva')]),
    ('p', [('פ+D', 'shva')]),
    ('y', [('י', 'shva')]),
    ('t', [('ת', 'qamats')]),
]
SUFFIXES = [
    ('dy', [('ד', 'hiriq'), ('י', None)]),
    ('dam', [('ד', 'qamats'), ('מ', None)]),
    ('dal', [('ד', 'patach'), ('ל', None)]),
    ('aiin', [('ע', 'patach'), ('י', 'hiriq'), ('נ', None)]),
    ('t', [('ת', 'qamats'), ('מ', None)]),
]
AFFIX_ORDER = ['P:' + n for n, _ in PREFIXES] + ['S:' + n for n, _ in SUFFIXES]
PATTERN = {('P:' + n): p for n, p in PREFIXES} | {('S:' + n): p for n, p in SUFFIXES}
CLASSES = ['I', 'M', 'F', 'S']  # initial, medial, final, solo (first and last plain unit)


def split_tokens(code):
    """code: test-1 codebook {token: string} -> (consonant tokens, vowel tokens)."""
    cons = [t for t in code if not t.startswith('V:')]
    return cons, [t for t in code if t.startswith('V:')]


def initial_token_set(code1, affix_strings):
    """All tokens at their default strings: variants equal the medial string."""
    toks = {}
    for t, s in code1.items():
        if t.startswith('V:'):
            toks[t] = ('V', None, s)
        else:
            for c in CLASSES:
                for flag in 'bv':  # b = bare (no vowel follows), v = vowelled (a vowel token follows)
                    toks[f'C:{t}:{c}:{flag}'] = ('C', (c, flag), s)
    for name, s in affix_strings.items():
        toks[name] = (name[0], None, s)
    return toks


# ---------------------------------------------------------------------------
# Grammar and exact ambiguity test
# ---------------------------------------------------------------------------
def _next(state, kind, cls):
    """Logical state after a token of (kind, cls) from `state`, or None if not allowed.
    States: A0 start; B after a prefix; ('X', cont) after a bare consonant; ('W', cont) after a
    vowelled consonant (a vowel must follow); ('Y', cont) after the vowel; Z after a suffix.
    cont = more units (or a suffix) must follow; not cont = the word ends here."""
    def unit(c, flag, cont_flag):
        return ('X' if flag == 'b' else 'W', cont_flag)
    if state == 'A0':
        if kind == 'P': return 'B'
        if kind == 'C' and cls[0] == 'I': return unit(cls[0], cls[1], True)
        if kind == 'C' and cls[0] == 'S': return unit(cls[0], cls[1], False)
        if kind == 'S': return 'Z'
        return None
    if isinstance(state, tuple) and state[0] == 'W':
        return ('Y', state[1]) if kind == 'V' else None
    if state == 'B' or (isinstance(state, tuple) and state[1]):
        if kind == 'C' and cls[0] == 'M': return unit(cls[0], cls[1], True)
        if kind == 'C' and cls[0] == 'F': return unit(cls[0], cls[1], False)
        if kind == 'S': return 'Z'
    return None


def _accepting(state):
    return state in ('B', 'Z') or (isinstance(state, tuple) and state[0] in ('X', 'Y') and not state[1])


def find_ambiguity(tokens):
    """Return None if every EVA string has at most one parse, else the set of token names on the
    diverging parts of a shortest ambiguous string."""
    by_kind = {}
    for name, (kind, cls, s) in tokens.items():
        by_kind.setdefault((kind, cls), []).append(name)
    cache = {}

    def steps(node):
        if node in cache:
            return cache[node]
        out = {}
        if node[0] == 'L':
            state = node[1]
            for (kind, cls), names in by_kind.items():
                nxt = _next(state, kind, cls)
                if nxt is None:
                    continue
                for name in names:
                    s = tokens[name][2]
                    tgt = ('L', nxt, name) if len(s) == 1 else ('N', state, name, 1)
                    out.setdefault(s[0], []).append(tgt)
        else:
            _, state, name, k = node
            kind, cls, s = tokens[name]
            nxt = _next(state, kind, cls)
            tgt = ('L', nxt, name) if k + 1 == len(s) else ('N', state, name, k + 1)
            out.setdefault(s[k], []).append(tgt)
        cache[node] = out
        return out

    start = ('L', 'A0', None)
    key = lambda p: (repr(p[0]), repr(p[1])) if repr(p[0]) <= repr(p[1]) else (repr(p[1]), repr(p[0]))
    pair0 = (start, start)
    parent = {key(pair0): None}
    pairs = {key(pair0): pair0}
    rev = {}
    q = deque([pair0])
    while q:
        a, b = q.popleft()
        sa, sb = steps(a), steps(b)
        for ch in sorted(sa.keys() & sb.keys()):
            for x in sa[ch]:
                for y in sb[ch]:
                    np_ = (x, y); k = key(np_)
                    rev.setdefault(k, []).append(key((a, b)))
                    if k not in pairs:
                        pairs[k] = np_; parent[k] = key((a, b)); q.append(np_)
    acc = [k for k, (a, b) in pairs.items() if a[0] == 'L' and b[0] == 'L' and _accepting(a[1]) and _accepting(b[1])]
    co = set(acc); dq = deque(acc)
    while dq:
        k = dq.popleft()
        for p in rev.get(k, []):
            if p not in co:
                co.add(p); dq.append(p)
    bad = [k for k in pairs if k in co and pairs[k][0] != pairs[k][1]]
    if not bad:
        return None
    # shortest witness = earliest in BFS order (dict preserves insertion order)
    first = next(k for k in pairs if k in bad)
    names = set(); k = first
    while k is not None:
        a, b = pairs[k]
        if a != b:
            for n in (a, b):
                nm = n[2] if n[0] == 'L' else n[2]
                if nm: names.add(nm)
        k = parent[k]
    return names


# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------
# A displaced consonant variant takes an escape string that cannot start any affix or other token at
# its position: word-start variants (I, S) begin with a vowel glyph that no prefix begins with
# (a, e, i), word-end variants (F) with e, i or o (the suffix aiin begins with a). Length 2, then 3,
# in this alphabetical order; each string is used at most once.
ESCAPE_FIRST = {'I': 'aei', 'S': 'aei', 'F': 'eio'}
ESCAPE_REST = 'aeio'


def escape_strings(cls):
    import itertools
    for n in (2, 3):
        for first in ESCAPE_FIRST[cls]:
            for rest in itertools.product(ESCAPE_REST, repeat=n - 1):
                yield first + ''.join(rest)


def build_codebook2(code1):
    """Deterministic: start with every affix at its table string and every position variant at the
    medial string; while the code is ambiguous, repair the first culprit in a fixed way:
      * a consonant variant on a diverging parse moves (affix wins), the least frequent consonant
        (latest in test-1 ORDER) first, to the next unused fallback string;
      * otherwise the latest affix on a diverging parse is dropped."""
    affix = {'P:' + n: n for n, _ in PREFIXES} | {'S:' + n: n for n, _ in SUFFIXES}
    toks = initial_token_set(code1, affix)
    order_idx = {t: i for i, t in enumerate(H1.ORDER)}
    dropped, moves = [], []
    ptr = {}
    for it in range(5000):
        amb = find_ambiguity(toks)
        if amb is None:
            # cleanup: a variant moved early may have become unnecessary (e.g. after a later affix
            # was dropped); put each back on its medial string, last move first, if that stays unambiguous
            for v in reversed(list(dict.fromkeys(m[0] for m in moves))):
                medial = toks['C:' + v.split(':')[1] + ':M:' + v[-1]][2]
                if toks[v][2] != medial:
                    old = toks[v]
                    toks[v] = ('C', old[1], medial)
                    if find_ambiguity(toks) is not None:
                        toks[v] = old
            return toks, dropped, moves
        variants = [n for n in amb if n.startswith('C:') and n.split(':')[2] != 'M']
        if variants:
            v = max(variants, key=lambda n: (order_idx[n.split(':')[1]], 'IFS'.index(n.split(':')[2]), n[-1]))
            used = {t[2] for t in toks.values()}
            gen = ptr.setdefault(v, escape_strings(v.split(':')[2]))
            for s in gen:
                if s not in used:
                    toks[v] = ('C', toks[v][1], s); moves.append((v, s)); break
            else:
                raise AssertionError(v)
            continue
        affs = [n for n in amb if n[:2] in ('P:', 'S:')]
        if not affs:
            raise AssertionError(('ambiguity without variant or affix', amb))
        a = max(affs, key=AFFIX_ORDER.index)
        del toks[a]; dropped.append(a)
    raise AssertionError('no fixpoint')


# ---------------------------------------------------------------------------
# Encode / decode
# ---------------------------------------------------------------------------
def encode_units(units, toks):
    n = len(units)
    pre = suf = None
    for name in AFFIX_ORDER:
        if name not in toks or name[0] != 'P':
            continue
        p = PATTERN[name]
        if units[:len(p)] == p and (pre is None or len(p) > len(PATTERN[pre])):
            pre = name
    plo = len(PATTERN[pre]) if pre else 0
    for name in AFFIX_ORDER:
        if name not in toks or name[0] != 'S':
            continue
        p = PATTERN[name]
        if n - len(p) >= plo and units[n - len(p):] == p and (suf is None or len(p) > len(PATTERN[suf])):
            suf = name
    slo = len(PATTERN[suf]) if suf else 0
    body = units[plo:n - slo]
    out = [toks[pre][2]] if pre else []
    for i, (t, v) in enumerate(body):
        first = (i == 0 and not pre); last = (i == len(body) - 1 and not suf)
        cls = 'S' if first and last else 'I' if first else 'F' if last else 'M'
        out.append(toks[f'C:{t}:{cls}:{"v" if v else "b"}'][2])
        if v:
            out.append(toks['V:' + v][2])
    if suf:
        out.append(toks[suf][2])
    return ''.join(out)


def encode_word(raw, toks):
    return encode_units(H1.normalize_word(raw), toks)


def decode_word(eva, toks, limit=2):
    """All parses of an EVA string, as Hebrew strings in normal form N (empty list = not a code word)."""
    by_kind = {}
    for name, (kind, cls, s) in toks.items():
        by_kind.setdefault((kind, cls), []).append(name)
    results = []

    def go(i, state, units):
        if len(results) >= limit:
            return
        if i == len(eva):
            if _accepting(state):
                results.append(H1.word_form(units))
            return
        for (kind, cls), names in by_kind.items():
            nxt = _next(state, kind, cls)
            if nxt is None:
                continue
            for name in names:
                s = toks[name][2]
                if not eva.startswith(s, i):
                    continue
                if kind == 'C':
                    u2 = units + [(name.split(':')[1], None)]
                elif kind == 'V':
                    u2 = units[:-1] + [(units[-1][0], name[2:])]
                else:
                    u2 = units + list(PATTERN[name])
                go(i + len(s), nxt, u2)

    go(0, 'A0', [])
    return results
