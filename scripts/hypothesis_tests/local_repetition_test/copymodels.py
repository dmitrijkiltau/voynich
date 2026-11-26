"""Distance profile of repeats and three copy mechanisms (DESIGN.md section 4). Pure functions, no I/O.

A sample is a list of folios, each a list of lines (lists of words).
"""
import collections, random

BINS = [('d1', 1, 1), ('d2', 2, 2), ('d3_5', 3, 5), ('d6_10', 6, 10), ('d11_20', 11, 20), ('d21_50', 21, 50), ('d51_200', 51, 200)]
LOCAL_BINS = [b[0] for b in BINS[:5]]
KINDS = ('geometric', 'window', 'line')
RHO_GRID = [round(0.005 * i, 3) for i in range(1, 21)]          # copy probability 0.005 ... 0.100
RANGE_GRID = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32]                  # mean distance (geometric) or window length


def chance(folios):
    """Exact probability that two different tokens of the sample are the same word."""
    c = collections.Counter(w for f in folios for l in f for w in l)
    n = sum(c.values())
    return sum(v * (v - 1) for v in c.values()) / (n * (n - 1))


def profile(folios, bins=BINS):
    """Share of equal pairs at each distance bin (pairs within one folio), divided by chance."""
    base = chance(folios)
    flat = [[w for l in f for w in l] for f in folios]
    out = {}
    for name, lo, hi in bins:
        hit = total = 0
        for t in flat:
            for d in range(lo, min(hi, len(t) - 1) + 1):
                hit += sum(a == b for a, b in zip(t, t[d:]))
                total += len(t) - d
        out[name] = hit / total / base
    return out


def folio_shuffle(folios, rng):
    """Shuffle the words within each folio, keeping the line lengths."""
    out = []
    for f in folios:
        words = [w for l in f for w in l]
        rng.shuffle(words)
        it = iter(words)
        out.append([[next(it) for _ in l] for l in f])
    return out


def copy_model(folios, kind, rho, span, rng):
    """Folio shuffle, then with probability rho a word is replaced by an earlier word of the output:
    'geometric': distance 1 + Geometric with mean `span`, within the folio;
    'window':    uniformly one of the previous `span` words of the folio;
    'line':      uniformly an earlier word of the same line (`span` unused)."""
    if kind not in KINDS:
        raise ValueError(kind)
    out = []
    for f in folio_shuffle(folios, rng):
        done, lines = [], []
        for l in f:
            line = []
            for w in l:
                source = line if kind == 'line' else done
                if source and rng.random() < rho:
                    if kind == 'line':
                        w = rng.choice(line)
                    elif kind == 'window':
                        w = done[-rng.randint(1, min(span, len(done)))]
                    else:
                        d = 1
                        while d < len(done) and rng.random() > 1 / span:
                            d += 1
                        w = done[-d]
                line.append(w)
                done.append(w)
            lines.append(line)
        out.append(lines)
    return out


def block_shuffle(folios, size, rng):
    """Shuffle the words within consecutive blocks of `size` words of each folio (descriptive: keeps local
    composition at that scale, destroys order inside it)."""
    out = []
    for f in folios:
        words = [w for l in f for w in l]
        for s in range(0, len(words), size):
            part = words[s:s + size]
            rng.shuffle(part)
            words[s:s + size] = part
        it = iter(words)
        out.append([[next(it) for _ in l] for l in f])
    return out
