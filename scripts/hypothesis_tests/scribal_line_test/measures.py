"""Six line measures (DESIGN.md section 4). Pure functions, no I/O, no randomness.

A sample is a list of lines (lists of words) in text order. `skip_first` holds the indices of lines
whose first word does not count as an ordinary line start (paragraph starts in the manuscript).
`expect` is the module with the exact repeat-rate expectations (section_replication_test/replication_contrasts).
"""
import collections

KEYS = ['E_first', 'E_last', 'E_mid', 'rep', 'line', 'shift']


def cut(lines, size):
    """Whole lines from the start until the sample holds at least `size` words."""
    out, n = [], 0
    for l in lines:
        out.append(l)
        n += len(l)
        if n >= size:
            return out
    raise ValueError(f'only {n} words, {size} needed')


def hapax_enrichment(lines, skip_first=frozenset()):
    """Hapax share at line start, line end and mid-line, divided by the share over all words.

    A hapax is a word type with one occurrence in the sample. Under a shuffle of word positions every
    position has the overall share in expectation, so 1.0 means no effect. Lines with one word count
    for no position.
    """
    counts = collections.Counter(w for l in lines for w in l)
    total = sum(counts.values())
    overall = sum(1 for c in counts.values() if c == 1) / total
    hit = {'E_first': 0, 'E_last': 0, 'E_mid': 0}
    n = dict(hit)

    def add(key, word):
        n[key] += 1
        hit[key] += counts[word] == 1

    for i, l in enumerate(lines):
        if len(l) < 2:
            continue
        if i not in skip_first:
            add('E_first', l[0])
        add('E_last', l[-1])
        for w in l[1:-1]:
            add('E_mid', w)
    return {k: hit[k] / n[k] / overall for k in hit}


def shifted(lines):
    """The same words cut at moved boundaries: each line end moves forward by half of the next line."""
    words = [w for l in lines for w in l]
    ends, c = [], 0
    for i, l in enumerate(lines[:-1]):
        c += len(l)
        ends.append(c + len(lines[i + 1]) // 2)
    out, start = [], 0
    for e in ends + [len(words)]:
        if e > start:
            out.append(words[start:e])
            start = e
    return out


def measure(lines, expect, skip_first=frozenset()):
    r = expect.repeat_rate(lines)
    r_all = expect.expected_global(lines)
    r_line = expect.expected_line(lines)
    out = hapax_enrichment(lines, skip_first)
    out.update(rep=r / r_all, line=r_line / r_all, shift=r_line / expect.expected_line(shifted(lines)))
    return out
