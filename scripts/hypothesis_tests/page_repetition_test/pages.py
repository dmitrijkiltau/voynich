"""Page repetition measures, chapter assignment and decision rules (DESIGN.md sections 3 to 6).

Pure functions, no I/O. A sample is a list of pages, each a list of lines (lists of words) in text order.
`measures` (scribal_line_test), `expect` (replication_contrasts) and `copymodels` (local_repetition_test)
are passed in by the caller.
"""
import collections, math, random

PRIMARY = ['rep', 'line', 'page', 'near']
NEAR = (2, 20)                                                  # distances of `near`
Z = 1.96
WEAK_ABOVE = {'rep': 1.60, 'line': 1.25, 'page': 1.25, 'near': 1.25}   # upper bound of the N1 null
SHARE_FOR_VERDICT, MIN_PARTS = 0.8, 3


# ------------------------------------------------------------------ layout
def layout_of(sample):
    """Line lengths per page."""
    return [[len(l) for l in p] for p in sample]


def size_of(layout):
    return sum(map(sum, layout))


def pour(words, layout):
    """The first words of a stream cut into the pages and lines of `layout`."""
    n = size_of(layout)
    if len(words) < n:
        raise ValueError(f'only {len(words)} words, {n} needed')
    it = iter(words)
    return [[[next(it) for _ in range(k)] for k in page] for page in layout]


def flat(sample):
    return [w for p in sample for l in p for w in l]


# ------------------------------------------------------------------ measures
def _pair_share(words):
    """Share of equal pairs among all pairs of different tokens."""
    n = len(words)
    return sum(v * (v - 1) for v in collections.Counter(words).values()) / (n * (n - 1))


def page_rate(sample):
    """Share of equal pairs among all pairs on the same page, pooled over the pages."""
    hit = total = 0
    for p in sample:
        words = [w for l in p for w in l]
        c = collections.Counter(words)
        hit += sum(v * (v - 1) for v in c.values())
        total += len(words) * (len(words) - 1)
    return hit / total


def near_shares(sample, lo=NEAR[0], hi=NEAR[1]):
    """(observed share of equal pairs at distance lo..hi within pages, its expectation when the words are
    shuffled within each page)."""
    hit, expected, total = 0, 0.0, 0
    for p in sample:
        words = [w for l in p for w in l]
        if len(words) <= lo:
            continue
        pairs = 0
        for d in range(lo, min(hi, len(words) - 1) + 1):
            hit += sum(a == b for a, b in zip(words, words[d:]))
            pairs += len(words) - d
        expected += pairs * _pair_share(words)
        total += pairs
    return hit / total, expected / total


def primary(sample, M, expect):
    """The four primary measures (`near` is None if no word occurs twice on a page)."""
    lines = [l for p in sample for l in p]
    base = expect.expected_global(lines)
    m = M.measure(lines, expect)
    observed, expected = near_shares(sample)
    return {'rep': m['rep'], 'line': m['line'], 'page': page_rate(sample) / base,
            'near': observed / expected if expected > 0 else None}


def full(sample, M, expect, C):
    """Primary measures and the descriptive ones: shift, line / page, absolute excess, distance profile."""
    lines = [l for p in sample for l in p]
    base = expect.expected_global(lines)
    out = primary(sample, M, expect)
    observed, expected = near_shares(sample)
    out.update(shift=M.measure(lines, expect)['shift'], line_page=out['line'] / out['page'] if out['page'] else None,
               x_rep=expect.repeat_rate(lines) - base, x_line=expect.expected_line(lines) - base,
               x_page=page_rate(sample) - base, x_near=observed - expected)
    out.update(C.profile(sample))
    return out


def page_by_stratum(sample, strata):
    """`page` with chance taken inside the stratum of each page (descriptive, manuscript only)."""
    pools = collections.defaultdict(list)
    for p, s in zip(sample, strata):
        pools[s] += [w for l in p for w in l]
    base = {s: _pair_share(w) for s, w in pools.items()}
    expected = total = 0
    for p, s in zip(sample, strata):
        n = sum(map(len, p))
        expected += n * (n - 1) * base[s]
        total += n * (n - 1)
    return page_rate(sample) / (expected / total)


# ------------------------------------------------------------------ uncertainty and null
def jackknife(sample, measure, frac, draws, seed):
    """Delete-d jackknife over pages as in replication_intervals: per primary measure point value, mean of
    the draws, standard error, interval and usability."""
    n = len(sample)
    d = int(round(frac * n))
    rng = random.Random(seed)
    point = measure(sample)
    runs = []
    for _ in range(draws):
        omit = set(rng.sample(range(n), d))
        runs.append(measure([p for i, p in enumerate(sample) if i not in omit]))
    out = {}
    for k in PRIMARY:
        values = [r[k] for r in runs if r[k] is not None]
        if point[k] is None or len(values) < 2:
            out[k] = {'point': point[k], 'usable': False}
            continue
        mean = sum(values) / len(values)
        se = math.sqrt((n - d) / d * sum((x - mean) ** 2 for x in values) / len(values))
        usable = abs(mean - point[k]) <= se and 1 - len(values) / len(runs) <= 0.05
        out[k] = {'point': point[k], 'mean': mean, 'se': se, 'lo': point[k] - Z * se, 'hi': point[k] + Z * se,
                  'usable': usable, 'omitted_pages': d}
    return out


def band(values):
    v = sorted(values)
    return v[int(len(v) * 0.025)], v[math.ceil(len(v) * 0.975) - 1]


def null_cells(runs):
    """Per primary measure: band of the shuffled-text runs and whether the cell is too weak to count."""
    out = {}
    for k in PRIMARY:
        values = [r[k] for r in runs if r[k] is not None]
        if len(values) < 0.95 * len(runs):
            out[k] = {'lo': None, 'hi': None, 'weak': True}
            continue
        lo, hi = band(values)
        out[k] = {'lo': lo, 'hi': hi, 'mean': sum(values) / len(values), 'weak': hi > WEAK_ABOVE[k]}
    return out


# ------------------------------------------------------------------ chapters
def assignable(chapter_sizes, page_sizes):
    """Every page can get its own chapter with at least as many words."""
    chapters = sorted(chapter_sizes, reverse=True)
    pages = sorted(page_sizes, reverse=True)
    return len(chapters) >= len(pages) and all(c >= p for c, p in zip(chapters, pages))


def assign(chapter_sizes, page_sizes, rng):
    """Chapter index per page (page order): pages from the largest down, each draws uniformly one unused
    chapter that is long enough."""
    used, out = set(), [None] * len(page_sizes)
    for i in sorted(range(len(page_sizes)), key=lambda i: (-page_sizes[i], i)):
        free = [j for j, n in enumerate(chapter_sizes) if n >= page_sizes[i] and j not in used]
        if not free:
            raise ValueError(f'no chapter left for a page of {page_sizes[i]} words')
        out[i] = rng.choice(free)
        used.add(out[i])
    return out


# ------------------------------------------------------------------ decision rules
def cell(interval, controls):
    """One arm x part x measure: where the manuscript stands against the control samples."""
    values = [v for v in controls if v is not None]
    if not values or interval.get('point') is None:
        raise ValueError('no control value or no manuscript value')
    point, lo, hi = interval['point'], min(values), max(values)
    if interval['usable'] and interval['lo'] > hi:
        side = 'above'
    elif point <= hi:
        side = 'reached'
    else:
        side = 'open'
    return {'side': side, 'min': lo, 'max': hi, 'median': sorted(values)[len(values) // 2], 'samples': len(values),
            'share_at_least': sum(v >= point for v in values) / len(values), 'below_min': point < lo}


def arm_verdict(cells):
    """`cells`: the counting parts (not too weak) of one arm and measure."""
    n = len(cells)
    out = {'parts': n, 'below_min_parts': sum(c['below_min'] for c in cells)}
    if n < MIN_PARTS:
        return dict(out, verdict=None)
    above = sum(c['side'] == 'above' for c in cells)
    reached = sum(c['side'] == 'reached' for c in cells)
    verdict = ('not reached' if above / n >= SHARE_FOR_VERDICT else
               'reached' if reached / n >= SHARE_FOR_VERDICT else 'mixed')
    return dict(out, verdict=verdict, above=above, reached=reached, open=n - above - reached)
