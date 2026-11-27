#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cut_parity.py - regression check: cut.py must equal the app's CUT.

cut.py is a port of cut.utils.js (served by /api/cut). This script runs it on the
exact tokens of an /api/cut response and compares

  - per token: the full candidate list (prefix, root, suffix, score, in order), and
  - the aggregate phase1 figures (TopGap medians, top-1 quotes, ambiguity indices,
    coverage, exclusivity, classes, hotspot rules).

Anything but a full match is drift: exit code 1 and the first differing tokens.
Run it after every change to cut.utils.js, grammar.data.js (prefix/suffix lists), the
lexicon scoring (src/lib/components/sections/archive/model.js) or cut.py, with a lexicon of the SAME app version.

Usage:
  python3 cut_parity.py                       # live API, 1000 tokens, seed 42
  python3 cut_parity.py --cut-response cut.json --lexicon lexicon.json
  python3 cut_parity.py --sample 300 --seed 7 --examples 20
"""
import argparse, importlib.util, sys
from pathlib import Path
import lexicon_source

API_CUT = 'https://voynich.kiltau.com/api/cut?sampleSize={n}&seed={seed}'

AGGREGATES = [
    'sampleSize', 'distinctTypeCount', 'topGapMedian', 'top1Quote', 'ambiguityIndex', 'hotspotRules',
    'coverage', 'readableSampleSize', 'exclusivityRate', 'topGapMedianCollapsed', 'top1QuoteCollapsed',
    'ambiguityIndexCollapsed', 'classes',
]


def load_cut_module(path):
    sys.path.insert(0, str(Path(path).resolve().parent))   # cut.py imports lexicon_source
    spec = importlib.util.spec_from_file_location('cut', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def readings(cands):
    return [(c['prefix'], c['root'], c['suffix'], c['score']) for c in cands]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cut', default=str(Path(__file__).resolve().parent / 'cut.py'), help='path to cut.py')
    ap.add_argument('--cut-response', help='URL or saved JSON of /api/cut (default: live API with --sample/--seed)')
    ap.add_argument('--sample', type=int, default=1000)
    ap.add_argument('--seed', type=int, default=42)
    ap.add_argument('--examples', type=int, default=12, help='differing tokens to print')
    lexicon_source.add_argument(ap, full=True)
    a = ap.parse_args()

    cut = load_cut_module(a.cut)
    lexicon = lexicon_source.load(a.lexicon)
    index = cut.load_lexicon(lexicon)
    aliases = lexicon['aliases']

    response = cut.load_cut_response(a.cut_response or API_CUT.format(n=a.sample, seed=a.seed))
    if response.get('version') != lexicon['version']:
        print(f'Warning: /api/cut is v{response.get("version")}, lexicon is v{lexicon["version"]}: '
              f'differences may come from the version, not from cut.py.', file=sys.stderr)
    app = response['phase1']
    if not app.get('perToken'):
        print('Error: the response has no phase1.perToken (called with perToken=false?).', file=sys.stderr)
        sys.exit(2)

    mine = cut.score_sampled_tokens([t['token'] for t in app['perToken']], index, aliases)

    bad_tokens = []
    for theirs, ours in zip(app['perToken'], mine['perToken']):
        if readings(theirs['candidates']) != readings(ours['candidates']):
            bad_tokens.append((theirs, ours))
    bad_aggregates = [(k, app[k], mine[k]) for k in AGGREGATES if app[k] != mine[k]]

    n = len(app['perToken'])
    print(f'tokens compared: {n}  |  lexicon v{lexicon["version"]}, app v{response.get("version")}')
    print(f'per token:  {n - len(bad_tokens)}/{n} candidate lists identical')
    print(f'aggregates: {len(AGGREGATES) - len(bad_aggregates)}/{len(AGGREGATES)} identical')
    for k, theirs, ours in bad_aggregates:
        print(f'  {k}: app {theirs}  cut.py {ours}')
    for theirs, ours in bad_tokens[:a.examples]:
        print(f'  {theirs["token"]:12} app {readings(theirs["candidates"])}')
        print(f'  {"":12} cut.py {readings(ours["candidates"])}')
    if bad_tokens or bad_aggregates:
        print('DRIFT: cut.py no longer equals the app.')
        sys.exit(1)
    print('OK: cut.py equals the app.')


if __name__ == '__main__':
    main()
