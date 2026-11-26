"""Generator with line vocabulary and end-to-start coupling (DESIGN.md section 4). Pure functions, no I/O.

A line is (group, [tokens]); `group` is the section. `split` turns a word into glyph units, `chain_cls`
is the order-2 glyph Markov chain class (attribute `table`: state -> (symbols, weights)).
"""
import collections, itertools, random

A = 20.0          # smoothing weight of every backoff (fixed)
MAX_UNITS = 15    # longest word in glyph units, as in the Markov-2 control
MODES = ('none', 'global', 'section')   # coupling: off, one table for all sections, one table per section


class Model:
    def __init__(self, lines, split, chain_cls):
        self.split = split
        words = collections.defaultdict(list)
        pairs, starts = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
        for g, toks in lines:
            words[g] += toks
            starts[g][self.first(toks[0])] += 1
            for a, b in zip(toks, toks[1:]):
                pairs[g][(self.last(a), self.first(b))] += 1
        self.chains = {g: chain_cls(w) for g, w in words.items()}
        self.chain_all = chain_cls([w for ws in words.values() for w in ws])
        self.units = sorted({self.first(w) for ws in words.values() for w in ws})

        def marginals(counter):
            n_f, n_l = collections.Counter(), collections.Counter()
            for (l, f), c in counter.items():
                n_f[f] += c
                n_l[l] += c
            return n_f, n_l

        total_pairs, total_starts = collections.Counter(), collections.Counter()
        for g in words:
            total_pairs.update(pairs[g])
            total_starts.update(starts[g])
        self.pair_all = total_pairs
        self.nf_all, self.nl_all = marginals(total_pairs)
        n, k = sum(self.nf_all.values()), len(self.units)
        self.p_all = {f: (self.nf_all[f] + 0.5) / (n + 0.5 * k) for f in self.units}
        s_all = sum(total_starts.values())
        start_all = {f: (total_starts[f] + 0.5) / (s_all + 0.5 * k) for f in self.units}

        self.pair, self.nl, self.marg, self.start = {}, {}, {}, {}
        for g in words:
            nf, nl = marginals(pairs[g])
            m, s = sum(nf.values()), sum(starts[g].values())
            self.pair[g], self.nl[g] = pairs[g], nl
            self.marg[g] = {f: (nf[f] + A * self.p_all[f]) / (m + A) for f in self.units}
            self.start[g] = {f: (starts[g][f] + A * start_all[f]) / (s + A) for f in self.units}
        self._cache = {}

    def first(self, w):
        return self.split(w)[0]

    def last(self, w):
        return self.split(w)[-1]

    def p_global(self, l, f):
        return (self.pair_all[(l, f)] + A * self.p_all[f]) / (self.nl_all[l] + A)

    def lift(self, mode, g, l, f):
        """How much more (or less) likely first unit f is after last unit l than on average."""
        if mode == 'none':
            return 1.0
        if mode == 'global':
            return self.p_global(l, f) / self.p_all[f]
        return (self.pair[g][(l, f)] + A * self.p_global(l, f)) / (self.nl[g][l] + A) / self.marg[g][f]

    def next_first(self, mode, g, l, rng):
        """First unit of the next word: section marginal times lift (line start if l is None)."""
        key = (mode, g, l)
        if key not in self._cache:
            if l is None:
                w = [self.start[g][f] for f in self.units]
            else:
                w = [self.marg[g][f] * self.lift(mode, g, l, f) for f in self.units]
            self._cache[key] = list(itertools.accumulate(w))
        return rng.choices(self.units, cum_weights=self._cache[key])[0]

    def word(self, g, f, rng):
        """A word of the section's chain that starts with unit f (chain of all sections if it has none)."""
        for chain in (self.chains[g], self.chain_all):
            if ('^', f) in chain.table:
                break
        else:
            return self.chain_all.word(rng)
        a, b, out = '^', f, [f]
        while True:
            items, weights = chain.table[(a, b)]
            c = rng.choices(items, weights)[0]
            if c == '$' or len(out) > MAX_UNITS:
                return ''.join(out)
            out.append(c)
            a, b = b, c

    def generate(self, layout, mode, rho, rng):
        """`layout` is a list of (group, number of tokens) per line; returns a list of token lists."""
        out = []
        for g, n in layout:
            line = []
            for i in range(n):
                prev = self.last(line[-1]) if line else None
                if line and rho > 0 and rng.random() < rho:      # line vocabulary: repeat a word of this line
                    weights = [self.lift(mode, g, prev, self.first(w)) for w in line]
                    line.append(rng.choices(line, weights)[0])
                else:
                    line.append(self.word(g, self.next_first(mode, g, prev, rng), rng))
            out.append(line)
        return out


def recurrence(lines):
    """Share of tokens that already occurred earlier in the same line."""
    hit = total = 0
    for l in lines:
        seen = set()
        for w in l:
            hit += w in seen
            seen.add(w)
            total += 1
    return hit / total


def calibrate(model, layout, mode, target, seeds=5, steps=12, hi=0.5):
    """Bisection for rho so that the mean line recurrence on the calibration layout matches `target`."""
    lo = 0.0
    for _ in range(steps):
        mid = (lo + hi) / 2
        mean = sum(recurrence(model.generate(layout, mode, mid, random.Random(700 + s))) for s in range(seeds)) / seeds
        if mean < target:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2
