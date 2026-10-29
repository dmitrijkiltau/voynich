#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cut_parity.py — per-token comparison of cut.py (Phase 1) with the app's CUT.

inventory_consistency.py checks whether cut.py ENUMERATES the app's reading.
This script compares the full Phase-1 output on the identical token sample:
coverage (>= 1 candidate), exclusivity after the morpheme-chain collapse, and
per token the top candidate (prefix, root, suffix) and the candidate count.

The app's CUT (cut.utils.js, /api/cut) is canonical; cut.py is an independent,
more permissive checker whose numbers are not cited as CUT results.

Known, deliberate differences (as of 2026-10-28) that make cut.py the more
permissive of the two:
  - short roots: cut.py keeps a root shorter than MIN_ROOT_LEN if it is itself
    a (possibly aliased) lexicon entry ('s', 'd'); the app drops it;
  - prefix chains: cut.py enumerates documented multi-prefix chains including
    the R66 c-bench step (qo-k-, cth-t-); the app does not;
  - prefix inventory: cut.py adds the prefixes named by the lexicon's PREF_*
    sections.

Usage:
  python3 cut_parity.py                       # live API, 1000 tokens, seed 42
  python3 cut_parity.py --cut-response cut.json --lexicon lexicon.json
  python3 cut_parity.py --sample 300 --seed 7 --examples 20
"""
import argparse, importlib.util, json, sys, urllib.request
from collections import Counter
from pathlib import Path
import lexicon_source

API_CUT = 'https://voynich.kiltau.com/api/cut?sampleSize={n}&seed={seed}'


def load_cut_module(path):
    spec = importlib.util.spec_from_file_location('cut', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def load_cut_response(source):
    if source.startswith(('http://', 'https://')):
        req = urllib.request.Request(source, headers={'User-Agent': 'voynich-audit-tools'})
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.load(r)
    with open(source, encoding='utf-8') as f:
        return json.load(f)


def top(cands):
    return (cands[0]['prefix'], cands[0]['root'], cands[0]['suffix']) if cands else None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cut', default=str(Path(__file__).resolve().parent / 'cut.py'), help='path to cut.py')
    ap.add_argument('--cut-response', help='URL or saved JSON of /api/cut (default: live API with --sample/--seed)')
    ap.add_argument('--sample', type=int, default=1000)
    ap.add_argument('--seed', type=int, default=42)
    ap.add_argument('--examples', type=int, default=12, help='disagreements to print')
    lexicon_source.add_argument(ap)
    a = ap.parse_args()

    cut = load_cut_module(a.cut)
    lexicon = lexicon_source.load(a.lexicon)
    index, dyn_prefixes = cut.load_lexicon(lexicon)
    aliases = lexicon['aliases']
    prefixes = sorted(set(cut._BASE_PREFIXES) | dyn_prefixes, key=len, reverse=True)
    suffixes = sorted(cut._KNOWN_SUFFIXES, key=len, reverse=True)

    app = load_cut_response(a.cut_response or API_CUT.format(n=a.sample, seed=a.seed))['phase1']
    tokens = app['perToken']
    n = len(tokens)

    app_cov = py_cov = py_readable = py_exclusive = top_eq = count_eq = both_eq = 0
    kinds, examples = Counter(), []
    for t in tokens:
        token, app_cands = t['token'], t['candidates']
        py_cands = cut.generate_candidates(token, index, prefixes, suffixes, aliases)
        app_cov += bool(app_cands)
        py_cov += bool(py_cands)
        if py_cands:
            cls = cut.classify(cut.collapse_readings(py_cands, index, aliases, None))
            py_readable += cls != 'OHNE_LESART'
            py_exclusive += cls not in ('OHNE_LESART', 'ECHT')
        same_top = top(app_cands) == top(py_cands)
        same_count = len(app_cands) == len(py_cands)
        top_eq += same_top
        count_eq += same_count
        both_eq += same_top and same_count
        if not (same_top and same_count):
            kind = ('app only' if app_cands and not py_cands else 'cut.py only' if py_cands and not app_cands
                    else 'top candidate differs' if not same_top else 'candidate count differs')
            kinds[kind] += 1
            if len(examples) < a.examples:
                examples.append((token, kind, top(app_cands), top(py_cands), len(app_cands), len(py_cands)))

    print(f'tokens: {n} (lexicon v{lexicon["version"]})')
    print(f'coverage (>= 1 candidate): app {app_cov / n:.1%} · cut.py {py_cov / n:.1%}')
    print(f'exclusivity (collapsed):   app {app["exclusivityRate"]} % · cut.py {py_exclusive / max(py_readable, 1):.1%}')
    print(f'same top candidate: {top_eq} · same candidate count: {count_eq} · both: {both_eq} of {n}')
    print('disagreements:', ', '.join(f'{k} {v}' for k, v in kinds.most_common()) or 'none')
    for token, kind, app_top, py_top, n_app, n_py in examples:
        print(f'  {token:12} {kind:24} app {app_top} ({n_app})  cut.py {py_top} ({n_py})')


if __name__ == '__main__':
    sys.exit(main())
