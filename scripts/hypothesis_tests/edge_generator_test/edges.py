"""Edge mechanisms on top of the section generator (DESIGN.md section 4). Pure functions, no I/O.

A line is (group, [(word, position)]) when fitting and (group, [position, ...]) when generating.
Positions in running text: 'para' (first token of a paragraph), 'first' (first token of another line),
'last' (last token of a line), 'mid'; 'other' marks lines outside running text, which are generated
exactly like the base model does. `base` is a fitted `generator.Model` of section_generator_test: it
supplies first-unit distributions and coupling. Kinds: 'plain' (mid-line word source, no edge
mechanism), 'layer' (mid-line words changed by one glyph operation at the edges), 'source' (edge words
from their own chains). All three build mid-line words from chains trained on mid-line words only.
"""
import collections, random

EDGES = ('para', 'first', 'last')
KINDS = ('plain', 'layer', 'source')


def position(is_p, k, n, para_first):
    """Position class of the k-th of n tokens of a line (k counts from 1)."""
    if not is_p:
        return 'other'
    if para_first:
        return 'para'
    if k == 1:
        return 'first'
    if k == n:
        return 'last'
    return 'mid'


def walk(chain, f, rng, max_units):
    """Continue an order-2 chain from the start unit f."""
    a, b, out = '^', f, [f]
    while True:
        items, weights = chain.table[(a, b)]
        c = rng.choices(items, weights)[0]
        if c == '$' or len(out) > max_units:
            return ''.join(out)
        out.append(c)
        a, b = b, c


class EdgeModel:
    def __init__(self, base, calib_lines, chain_cls, kind, max_units=15):
        if kind not in KINDS:
            raise ValueError(kind)
        self.base, self.kind, self.max_units = base, kind, max_units
        words, mid_words = collections.defaultdict(list), collections.defaultdict(list)
        first, last = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
        for g, line in calib_lines:
            for w, pos in line:
                words[pos].append(w)
                if pos == 'mid':
                    mid_words[g].append(w)
                first[pos][base.first(w)] += 1
                last[pos][base.last(w)] += 1

        def shares(counter):
            n = sum(counter.values())
            return {u: c / n for u, c in counter.items()}

        # layer: per edge position the units that are more frequent there than mid-line, and their total excess
        self.layer = {}
        for pos, side, table in (('para', 'prefix', first), ('first', 'prefix', first), ('last', 'final', last)):
            here, mid = shares(table[pos]), shares(table['mid'])
            excess = {u: p - mid.get(u, 0.0) for u, p in here.items() if p > mid.get(u, 0.0)}
            units = sorted(excess)
            self.layer[pos] = (side, sum(excess.values()), units, [excess[u] for u in units])
        # source: one chain per edge position, over all sections
        self.chains = {pos: chain_cls(words[pos]) for pos in EDGES}
        self.mid = {g: chain_cls(w) for g, w in mid_words.items()}
        self.mid_all = chain_cls(words['mid'])

    def mid_word(self, g, f, rng):
        """A word of the section's mid-line chain starting with f (chain of all sections if it has none)."""
        for chain in (self.mid.get(g), self.mid_all):
            if chain is not None and ('^', f) in chain.table:
                return walk(chain, f, rng, self.max_units)
        return self.mid_all.word(rng)

    def _word(self, mode, g, pos, prev, rng):
        base = self.base
        if pos == 'other':
            return base.word(g, base.next_first(mode, g, prev, rng), rng)
        if self.kind == 'source' and pos in ('para', 'first'):
            return self.chains[pos].word(rng)
        if self.kind == 'layer' and prev is None:               # line start: begin like a mid-line word
            f = rng.choices(base.units, [base.marg[g][u] for u in base.units])[0]
        else:
            f = base.next_first(mode, g, prev, rng)
        if self.kind == 'source' and pos == 'last' and ('^', f) in self.chains['last'].table:
            return walk(self.chains['last'], f, rng, self.max_units)
        return self.mid_word(g, f, rng)

    def apply_layer(self, word, pos, rng):
        side, p, units, weights = self.layer[pos]
        if not units or rng.random() >= p:
            return word
        u = rng.choices(units, weights)[0]
        if side == 'prefix':
            return u + word
        return ''.join(self.base.split(word)[:-1]) + u

    def generate(self, layout, mode, rho, rng):
        out = []
        for g, positions in layout:
            line = []
            for pos in positions:
                prev = self.base.last(line[-1]) if line else None
                if line and rho > 0 and rng.random() < rho:     # line vocabulary, as in the base model
                    weights = [self.base.lift(mode, g, prev, self.base.first(w)) for w in line]
                    word = rng.choices(line, weights)[0]
                else:
                    word = self._word(mode, g, pos, prev, rng)
                if self.kind == 'layer' and pos in EDGES:
                    word = self.apply_layer(word, pos, rng)
                line.append(word)
            out.append(line)
        return out
