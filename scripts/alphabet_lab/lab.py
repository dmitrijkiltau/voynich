#!/usr/bin/env python3
"""Exploratory workspace for alternative readings of the transcription alphabet.

    python3 scripts/alphabet_lab/lab.py                      # all readings in readings.json
    python3 scripts/alphabet_lab/lab.py ch=cz t=qp           # ad-hoc reading, detailed
    python3 scripts/alphabet_lab/lab.py ch=cz t=qp --word chotchy
"""

import json
import sys
from collections import Counter
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parent
# Shared with the app (validation page, alphabet lab).
READINGS = SCRIPTS.parent / 'voynich-svelte/src/lib/components/sections/validierung/alphabet-readings.json'

# corpus must be imported first: metrics.py puts an older kit copy of corpus.py on the path.
sys.path.insert(0, str(SCRIPTS / 'audit_tools'))
import corpus  # noqa: E402

sys.path.insert(0, str(SCRIPTS / 'hypothesis_tests' / 'naibbe_cipher_test'))
import metrics  # noqa: E402

VIEW = 'textCertain'
BENCHED_GALLOWS = ['cth', 'ckh', 'cph', 'cfh']
ROWS = ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len', 'types']


def split(word, rules):
    """Units a rule can hit. Benched gallows stay whole unless a rule names a part of
    the alphabet that is exactly them (cth=...)."""
    units = sorted({*rules, *BENCHED_GALLOWS}, key=len, reverse=True)
    out, i = [], 0
    while i < len(word):
        unit = next((u for u in units if word.startswith(u, i)), word[i])
        out.append(unit)
        i += len(unit)
    return out


def read(word, rules):
    """One simultaneous pass, so rules never chain."""
    return ''.join(rules.get(u, u) for u in split(word, rules))


def apply(words, rules):
    table = {w: read(w, rules) for w in set(words)}
    return [table[w] for w in words], table


def parse(args):
    rules = {}
    for arg in args:
        source, sep, target = arg.partition('=')
        if not sep or not source:
            sys.exit(f'rule must be source=target, got {arg!r}')
        rules[source] = target
    return rules


def measure(words):
    return metrics.measure(words, n=None)


def detail(words, rules):
    new, table = apply(words, rules)
    before, after = measure(words), measure(new)

    print(f'{VIEW}: {len(words)} tokens · rules ' + ', '.join(f'{a}→{b}' for a, b in rules.items()))
    print(f'\n{"metric":<12}{"EVA":>9}{"reading":>9}{"delta":>9}')
    for key in ROWS:
        delta = after[key] - before[key]
        print(f'{key:<12}{before[key]:>9}{after[key]:>9}{delta:>+9.3f}')

    hits = Counter(u for w in words for u in split(w, rules))
    print('\nhits: ' + ', '.join(f'{a} {hits[a]}' for a in rules))
    for source in rules:
        if source in BENCHED_GALLOWS:
            continue
        count = sum(hits[g] for g in BENCHED_GALLOWS if source in g)
        if count:
            print(f'      {source} also occurs in {count} benched gallows, left unchanged')
    changed = sum(table[w] != w for w in words)
    print(f'changed tokens: {changed} ({changed / len(words):.1%})')

    merged = {}
    for source, target in table.items():
        merged.setdefault(target, []).append(source)
    clashes = [v for v in merged.values() if len(v) > 1]
    print(f'merged word types: {len(clashes)} (information lost if > 0)')
    for group in clashes[:5]:
        print(f'      {" = ".join(sorted(group))} → {table[group[0]]}')

    print('\nmost frequent changed words')
    for word, n in [(w, n) for w, n in Counter(words).most_common() if table[w] != w][:10]:
        print(f'  {word:<12}→ {table[word]:<16}{n:>5}')


def overview(words):
    readings = json.loads(READINGS.read_text(encoding='utf-8'))
    columns = [('EVA', measure(words), 0)]
    for name, rules in readings.items():
        new, table = apply(words, rules)
        columns.append((name, measure(new), len(table) - len(set(table.values()))))
    width = max(len(name) for name, _, _ in columns) + 2
    print(f'{VIEW}: {len(words)} tokens\n')
    print(f'{"reading":<{width}}' + ''.join(f'{k:>12}' for k in ROWS) + f'{"lost":>7}')
    for name, values, lost in columns:
        print(f'{name:<{width}}' + ''.join(f'{values[k]:>12}' for k in ROWS) + f'{lost:>7}')


def main(argv):
    word = None
    if '--word' in argv:
        i = argv.index('--word')
        if i + 1 >= len(argv):
            sys.exit('--word needs a value')
        word = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    rules = parse(argv)
    if word is not None:
        print(f'{word} → {read(word, rules)}\n')
    words = corpus.words(VIEW)
    if rules:
        detail(words, rules)
    else:
        overview(words)


if __name__ == '__main__':
    main(sys.argv[1:])
