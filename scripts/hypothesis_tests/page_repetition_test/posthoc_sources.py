#!/usr/bin/env python3
"""POST HOC (after seeing result.json; not frozen, changes no verdict). How much do the verdicts depend on
single sources and on the choice of the maximum, and what do the absolute excess and distances 1 and 2 show?
Reads result.json only, except for the words per quire of text / B."""
import json, os, statistics, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))
import word_order_paths as P
import pages as G

HEBREW_FORMULAIC = {'wlc', 'mishnah', 'mishnehTorah'}
ARMS = ['A', 'B', 'C1', 'C2']
res = json.load(open(P.in_path(HERE, 'result.json'), encoding='utf-8'))
parts = res['parts']


def verdicts(drop=(), quantile=None):
    """Frozen rules with sources left out, or with a quantile of the control samples instead of the maximum."""
    out = {}
    for arm in ARMS:
        out[arm] = {}
        for k in G.PRIMARY:
            cells = {}
            for name, row in parts.items():
                values = sorted(s[k] for s in row['arms'][arm]['samples']
                                if s['source'] not in drop and s[k] is not None)
                if quantile is not None:
                    values = values[:int(len(values) * quantile)]
                if not row['null'][k]['weak']:
                    cells[name] = G.cell(row['intervals'][k], values)
            v = G.arm_verdict(list(cells.values()))
            out[arm][k] = dict(v, sides={n: c['side'] for n, c in cells.items()})
    return out


def share_at_least(key):
    """Share of control samples with at least the manuscript value of a descriptive measure."""
    return {name: {arm: sum(s[key] >= row['manuscript'][key] for s in row['arms'][arm]['samples'])
                   / len(row['arms'][arm]['samples']) for arm in ARMS} for name, row in parts.items()}


def chance(m):
    """Chance level of a sample, from page = page rate / chance and x_page = page rate - chance."""
    return m['x_page'] / (m['page'] - 1) if abs(m['page'] - 1) > 0.02 else None


out = {
    'as_frozen': verdicts(),
    'without_three_hebrew_texts': verdicts(drop=HEBREW_FORMULAIC),
    'without_dioscorides_gesta_macer': verdicts(drop={'dioscorides', 'gesta', 'macer'}),
    'quantile_95': verdicts(quantile=0.95),
    'share_at_least': {k: share_at_least(k) for k in ('x_rep', 'x_line', 'x_page', 'x_near', 'd1', 'd2')},
    'chance': {name: dict({'manuscript': chance(row['manuscript'])},
                          **{s: statistics.median(c for x in row['arms']['B']['samples'] if x['source'] == s
                                                  for c in [chance(x)] if c is not None)
                             for s in row['arms']['B']['sources']}) for name, row in parts.items()},
    'c2_page_median_minus_c1': {name: statistics.median(s['page'] for s in row['arms']['C2']['samples'])
                                - statistics.median(s['page'] for s in row['arms']['C1']['samples'])
                                for name, row in parts.items()},
}
import run_test as T                                             # words per quire of text / B (layout only)
text_b = next(p for p in T.manuscript(T.Words(False)) if p['name'] == 'text/B')
words = {}
for page, quire in zip(text_b['sample'], text_b['quires']):
    words[quire] = words.get(quire, 0) + sum(map(len, page))
out['text_b_words_per_quire'] = words
json.dump(out, open(P.out_path(HERE, 'posthoc_sources_result.json'), 'w'), indent=1, ensure_ascii=False)

for key in ('as_frozen', 'without_three_hebrew_texts', 'without_dioscorides_gesta_macer', 'quantile_95'):
    print(key)
    for arm, row in out[key].items():
        print('  ', arm, {k: f"{v['verdict']} ({v['above']}/{v['reached']}/{v['open']})" for k, v in row.items()})
for k, v in out['share_at_least'].items():
    print(k, {n: {a: round(x, 2) for a, x in r.items()} for n, r in v.items()})
print('chance', {n: {k: round(x, 4) for k, x in r.items()} for n, r in out['chance'].items()})
print('C2 - C1 page', {n: round(x, 4) for n, x in out['c2_page_median_minus_c1'].items()})
print('text/B words per quire', words)
