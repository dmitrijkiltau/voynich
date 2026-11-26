#!/usr/bin/env python3
"""POST HOC (after seeing result.json; not frozen). Two questions:
(1) How much of the repeat excess over chance comes from mixing sections and languages in one sample?
    Manuscript test folios: words shuffled within section x language, and within folio, against the manuscript.
(2) Do `rep` and `line` of scribal_line_test stay outside the prose range inside one homogeneous part of the
    manuscript (one section group and one language class, running text, all folios), where chance is computed
    inside that part? Parts with at least 3,000 words. Prose range: the 22 texts of scribal_line_test."""
import collections, json, os, random, statistics, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))
import run_test as T
P, C, M, expect, BASE = T.P, T.C, T.M, T.expect, T.BASE

tokens, _head, info = BASE['W1'].stream_B()
items = [(t,) + tuple(x) for t, x in zip(tokens, info)]
meta = {f['folio']: f for f in json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']}
calib, test = BASE['split_folios'](items, {f: m.get('subject') for f, m in meta.items()})


def keyed(part):
    """[((group, language), folio, line words)] of running text."""
    out = []
    for g, its in part:
        words = [x[0] for x in its if x[2]]
        if words:
            f = its[0][1].split('.')[0]
            out.append(((g, str(meta.get(f, {}).get('languageClass'))), f, words))
    return out


# (1) baselines on the test folios
rows = keyed(test)
folios = collections.OrderedDict()
for key, f, words in rows:
    folios.setdefault(f, (key, []))[1].append(words)
sample = [lines for _k, lines in folios.values()]
keys = [k for k, _l in folios.values()]


def section_shuffle(seed):
    rng = random.Random(seed)
    pools = collections.defaultdict(list)
    for key, lines in zip(keys, sample):
        pools[key] += [w for l in lines for w in l]
    for p in pools.values():
        rng.shuffle(p)
    its = {k: iter(p) for k, p in pools.items()}
    return [[[next(its[key]) for _ in l] for l in lines] for key, lines in zip(keys, sample)]


def mean_profile(make, n=40):
    runs = [C.profile(make(s)) for s in range(n)]
    return {k: statistics.mean(r[k] for r in runs) for k in runs[0]}


baselines = {'manuscript': C.profile(sample),
             'folio_shuffle': mean_profile(lambda s: C.folio_shuffle(sample, random.Random(s))),
             'section_language_shuffle': mean_profile(section_shuffle)}

# (2) homogeneous parts, all folios
parts = collections.defaultdict(list)
for key, _f, words in keyed(calib) + keyed(test):
    parts[key].append(words)
frozen_prose = json.load(open(os.path.join(HERE, '..', 'scribal_line_test', 'result.json')))['summary']
prose = {k: [frozen_prose[k]['primary'][m][f] for m in ('as_written', 'joined') for f in ('min', 'max')] for k in ('rep', 'line')}
prose = {k: [min(v), max(v)] for k, v in prose.items()}
homogeneous = {}
for key, lines in sorted(parts.items(), key=lambda kv: -sum(map(len, kv[1]))):
    n = sum(map(len, lines))
    if n >= 3000:
        m = M.measure(lines, expect)
        homogeneous[f'{key[0]} / {key[1]}'] = {'words': n, 'rep': m['rep'], 'line': m['line'], 'shift': m['shift']}
out = {'baselines_test_folios': baselines, 'homogeneous_parts': homogeneous, 'prose_range_22_texts': prose}
json.dump(out, open(P.out_path(HERE, 'posthoc_baselines_result.json'), 'w'), indent=1)
for name, p in baselines.items():
    print(name.ljust(26), {k: round(v, 2) for k, v in p.items()})
print('prose range', {k: [round(x, 2) for x in v] for k, v in prose.items()})
for k, v in homogeneous.items():
    print(k.ljust(24), v['words'], 'rep', round(v['rep'], 2), 'line', round(v['line'], 2), 'shift', round(v['shift'], 3))
