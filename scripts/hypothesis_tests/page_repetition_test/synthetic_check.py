#!/usr/bin/env python3
"""Checks of pages.py on synthetic text only (DESIGN.md section 9, step 2). Reads no manuscript data."""
import os, random, statistics, sys
HERE = os.path.dirname(os.path.abspath(__file__))
T = os.path.abspath(os.path.join(HERE, '..'))
sys.path[:0] = [HERE, os.path.join(T, 'scribal_line_test'), os.path.join(T, 'local_repetition_test'),
                os.path.join(T, 'section_replication_test', 'replication_contrasts')]
import expect
import measures as M
import copymodels as C
import pages as G

DRAWS = 60
VOCAB = [f'w{i}' for i in range(2000)]
WEIGHTS = [1 / (i + 1) for i in range(2000)]
FAILED = []


def check(label, ok, detail=''):
    print('ok  ' if ok else 'FAIL', label, detail)
    if not ok:
        FAILED.append(label)


def layout(rng, n_pages):
    return [[rng.randint(5, 12) for _ in range(rng.randint(6, 30))] for _ in range(n_pages)]


def random_text(lay, rng):
    return G.pour(rng.choices(VOCAB, WEIGHTS, k=G.size_of(lay)), lay)


def plant(sample, kind, share, rng):
    """page: words of the page's own list; near: copy from 2..20 back; next: copy of the word before;
    line: copy of any earlier word of the same line."""
    out = []
    for i, page in enumerate(sample):
        own = [f'p{i}_{j}' for j in range(3)]
        done, lines = [], []
        for line in page:
            new = []
            for w in line:
                if rng.random() < share:
                    if kind == 'page':
                        w = rng.choice(own)
                    elif kind == 'near' and len(done) >= 2:
                        w = done[-rng.randint(2, min(20, len(done)))]
                    elif kind == 'next' and done:
                        w = done[-1]
                    elif kind == 'line' and new:
                        w = rng.choice(new)
                new.append(w)
                done.append(w)
            lines.append(new)
        out.append(lines)
    return out


def runs(kind, share, n_pages):
    out = []
    for seed in range(DRAWS):
        rng = random.Random(seed)
        sample = random_text(layout(random.Random(99), n_pages), rng)
        if kind:
            sample = plant(sample, kind, share, rng)
        out.append(G.primary(sample, M, expect))
    return {k: (statistics.mean(r[k] for r in out), statistics.stdev(r[k] for r in out)) for k in G.PRIMARY}


def main():
    rng = random.Random(5)
    sample = plant(random_text(layout(rng, 6), rng), 'page', 0.2, rng)

    # exact formulas against brute force and Monte Carlo
    hit = total = 0
    for page in sample:
        w = [x for l in page for x in l]
        for a in range(len(w)):
            for b in range(a + 1, len(w)):
                hit += w[a] == w[b]
                total += 1
    check('page_rate equals brute force', abs(G.page_rate(sample) - hit / total) < 1e-12)
    observed, expected = G.near_shares(sample)
    mc = [G.near_shares(C.folio_shuffle(sample, random.Random(s)))[0] for s in range(1500)]
    check('near expectation equals the within-page shuffle', abs(statistics.mean(mc) / expected - 1) < 0.02,
          f'{statistics.mean(mc):.5f} vs {expected:.5f}')
    profile = C.profile(sample, [('d', 2, 20)])['d'] * C.chance(sample)
    check('near observed equals copymodels.profile', abs(profile - observed) < 1e-12)
    one = G.page_by_stratum(sample, ['x'] * len(sample))
    check('page_q with one stratum equals page', abs(one - G.primary(sample, M, expect)['page']) < 1e-12)

    # behaviour: random text gives 1, planted effects raise the intended measure
    for n_pages in (15, 95):
        base = runs(None, 0, n_pages)
        for k, (mean, sd) in base.items():
            check(f'random text, {n_pages} pages, {k} near 1', abs(mean - 1) < 0.05, f'{mean:.3f} sd {sd:.3f}')
        for kind, k, share in (('page', 'page', 0.15), ('near', 'near', 0.08), ('next', 'rep', 0.02),
                               ('line', 'line', 0.08)):
            got = runs(kind, share, n_pages)
            check(f'planted {kind}, {n_pages} pages, raises {k}', got[k][0] > base[k][0] + 3 * base[k][1],
                  '  '.join(f'{m} {v[0]:.2f}' for m, v in got.items()))
            if kind == 'page':
                check(f'planted page words leave near at 1, {n_pages} pages', abs(got['near'][0] - 1) < 0.05,
                      f"{got['near'][0]:.3f}")

    # layout, assignment, jackknife, decision rules
    lay = layout(random.Random(1), 4)
    words = [str(i) for i in range(G.size_of(lay) + 7)]
    check('pour keeps the layout and the word order',
          G.layout_of(G.pour(words, lay)) == lay and G.flat(G.pour(words, lay)) == words[:G.size_of(lay)])
    sizes, pages = [50, 80, 120, 40, 90, 200], [100, 40, 85]
    ok = True
    for seed in range(500):
        picks = G.assign(sizes, pages, random.Random(seed))
        ok &= len(set(picks)) == len(picks) and all(sizes[j] >= p for j, p in zip(picks, pages))
    check('assignment: distinct chapters, long enough', ok and G.assignable(sizes, pages))
    check('assignment refuses an impossible case', not G.assignable(sizes, [130, 130]))

    cover = {k: 0 for k in G.PRIMARY}
    for seed in range(DRAWS):
        rng = random.Random(1000 + seed)
        s = random_text(layout(random.Random(99), 19), rng)
        j = G.jackknife(s, lambda x: G.primary(x, M, expect), 0.2, 100, seed)
        for k in G.PRIMARY:
            cover[k] += j[k]['lo'] <= 1 <= j[k]['hi']
    for k in G.PRIMARY:
        check(f'jackknife interval of {k} holds 1 in most random texts (19 pages)', cover[k] / DRAWS >= 0.85,
              f'{cover[k]}/{DRAWS}')

    iv = {'point': 2.0, 'lo': 1.6, 'hi': 2.4, 'usable': True}
    check('cell: above', G.cell(iv, [1.0, 1.5])['side'] == 'above')
    check('cell: open (interval overlaps)', G.cell(iv, [1.0, 1.8])['side'] == 'open')
    check('cell: open (not usable)', G.cell(dict(iv, usable=False), [1.0, 1.5])['side'] == 'open')
    check('cell: reached', G.cell(iv, [1.0, 2.0])['side'] == 'reached')
    c = lambda side: {'side': side, 'below_min': False}
    check('verdict: 4 of 5 above', G.arm_verdict([c('above')] * 4 + [c('open')])['verdict'] == 'not reached')
    check('verdict: 3 of 4 above is mixed', G.arm_verdict([c('above')] * 3 + [c('reached')])['verdict'] == 'mixed')
    check('verdict: reached', G.arm_verdict([c('reached')] * 3)['verdict'] == 'reached')
    check('verdict: two parts give none', G.arm_verdict([c('reached')] * 2)['verdict'] is None)
    check('null: a wide band is weak',
          G.null_cells([{k: 2.0 for k in G.PRIMARY}] * 20)['rep']['weak'])

    print('failed:', FAILED or 'none')
    sys.exit(1 if FAILED else 0)


if __name__ == '__main__':
    main()
