"""Exact expected immediate-repeat rates under the two shuffle nulls (DESIGN.md section 4).

`lines` is the sample as a list of lines (lists of tokens) in stream order. Pairs are all adjacent
tokens of the concatenated stream, including the pair across a line break.
"""
import collections


def repeat_rate(lines):
    """Observed share of adjacent pairs with the same word."""
    t = [w for l in lines for w in l]
    return sum(1 for a, b in zip(t, t[1:]) if a == b) / (len(t) - 1)


def expected_global(lines):
    """Expectation under a uniform permutation of all tokens: sum c(c-1) / (N(N-1))."""
    c = collections.Counter(w for l in lines for w in l)
    n = sum(c.values())
    return sum(v * (v - 1) for v in c.values()) / (n * (n - 1))


def expected_line(lines):
    """Expectation under independent uniform permutations within each line."""
    counts = [collections.Counter(l) for l in lines]
    n = sum(len(l) for l in lines)
    total = 0.0
    for l, c in zip(lines, counts):          # the len(l)-1 pairs inside a line sum to sum c(c-1) / len(l)
        total += sum(v * (v - 1) for v in c.values()) / len(l)
    for (l1, c1), (l2, c2) in zip(zip(lines, counts), zip(lines[1:], counts[1:])):   # the pair across a line break
        total += sum(v * c2[w] for w, v in c1.items()) / (len(l1) * len(l2))
    return total / (n - 1)
