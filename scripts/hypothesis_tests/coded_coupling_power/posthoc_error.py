#!/usr/bin/env python3
"""POST HOC (after seeing result.json): power of scenarios D and E when coders are wrong more often than the
10 % of the frozen check. The pilot's weakest variables disagreed on 3 of 5 pages."""
import json, os, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
import power as W

ERRORS, SCEN, SHARES = [0.25, 0.40], ['D', 'E'], [0.025, 0.05, 0.10]


def main():
    W.STATE['d'] = W.load()
    out = {}
    for err in ERRORS:
        W.ERROR = err
        with Pool(10) as pool:                       # forked after ERROR is set
            done = pool.map(W.one, [(s, x, r) for s in SCEN for x in SHARES for r in range(W.REPS)], chunksize=1)
        out[str(err)] = {s: {str(x): sum(h for sc, sh, _r, h in done if sc == s and sh == x) / W.REPS for x in SHARES} for s in SCEN}
        print('coder error', err, out[str(err)])
    json.dump(out, open(W.P.out_path(HERE, 'posthoc_error_result.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
