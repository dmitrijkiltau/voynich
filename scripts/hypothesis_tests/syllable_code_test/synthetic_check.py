#!/usr/bin/env python3
"""Checks of the syllable rules and the decision rules on hand-written words and synthetic text only
(DESIGN.md section 12, steps 2 and 3). Reads no manuscript data and no corpus."""
import itertools, random, sys
from multiprocessing import get_context
import run_test as R
import syllables as S

G = R.G
FAILED = []
PARTS = [(7896, 95), (6764, 15), (6262, 19), (5045, 11), (3456, 32)]       # tokens and pages of the five parts
REPLICATES = 100

# (script, word, expected syllables), written by hand before the code was run on them
WORDS = [
    ('latin', 'arma', 'ar ma'), ('latin', 'virumque', 'vi rum que'), ('latin', 'patris', 'pa tris'),
    ('latin', 'philosophia', 'phi lo so phia'), ('latin', 'sanctus', 'sanc tus'), ('latin', 'est', 'est'),
    ('latin', 'aqua', 'a qua'), ('latin', 'templum', 'tem plum'), ('latin', 'pulchra', 'pul chra'),
    ('latin', 'pasta', 'pas ta'), ('latin', 'xv', 'xv'),
    ('italian', 'nostro', 'no stro'), ('italian', 'pasta', 'pa sta'), ('italian', 'mattino', 'mat ti no'),
    ('italian', 'quelle', 'quel le'), ('italian', 'laltra', 'lal tra'), ('italian', 'mondo', 'mon do'),
    ('italian', 'città', 'cit tà'),
    ('greek', 'λογος', 'λο γος'), ('greek', 'ανθρωπος', 'αν θρω πος'), ('greek', 'καρπος', 'καρ πος'),
    ('greek', 'και', 'και'),
    ('mhg', 'ſine', 'si ne'), ('mhg', 'vrouwe', 'vrou we'), ('mhg', 'kuͤnec', 'kuͤ nec'), ('mhg', 'herze', 'her ze'),
    ('hawaiian', 'aloha', 'a lo ha'), ('hawaiian', 'akua', 'a kua'),
    ('hebrew', 'בְּרֵאשִׁית', 'בְּרֵא שִׁית'), ('hebrew', 'בָּרָא', 'בָּ רָא'), ('hebrew', 'מַלְכָּה', 'מַלְ כָּה'),
    ('hebrew', 'תּוֹרָה', 'תּוֹ רָה'), ('hebrew', 'שָׁלוֹם', 'שָׁ לוֹם'), ('hebrew', 'הוּא', 'הוּא'),
    ('hebrew', 'וּבָא', 'וּ בָא'), ('hebrew', 'מִצְוֹת', 'מִצְ וֹת'), ('hebrew', 'עָוֹן', 'עָ וֹן'),
    ('hebrew', 'צַוָּה', 'צַ וָּה'),
]


def check(label, ok, detail=''):
    print('ok  ' if ok else 'FAIL', label, detail)
    if not ok:
        FAILED.append(label)


# ------------------------------------------------------------------ syllables and codes
def syllable_checks():
    for script, word, want in WORDS:
        got = S.split(word, script)
        expected = [S.prepare(x, script) for x in want.split()]
        check(f'{script} {word}', got == expected, ' '.join(got))
        check(f'{script} {word}: syllables join to the word', ''.join(got) == S.prepare(word, script))
    a = S.prepare('בָּ', 'hebrew')                               # dagesh and vowel in either order
    b = S.prepare('בָּ', 'hebrew')
    check('hebrew: the order of the points does not matter', a == b)
    check('hebrew: cantillation and meteg are removed', S.prepare('בָּֽ֖', 'hebrew') == a)
    check('hebrew: an unpointed word is recognised',
          not S.has_vowel_point('ברא') and S.has_vowel_point('בָּרָא') and S.has_vowel_point('הוּא'))
    got = S.encode(['arma', 'est', 'virumque'], 'latin')
    check('S1', got['S1'] == ['ar', 'ma', 'est', 'vi', 'rum', 'que'])
    check('S2', got['S2'] == ['ar|first', 'ma|last', 'est|only', 'vi|first', 'rum|middle', 'que|last'])
    check('W', got['W'] == ['arma', 'est', 'virumque'])


# ------------------------------------------------------------------ decision rules
def rule_checks():
    iv = {'point': 2.0, 'lo': 1.6, 'hi': 2.4, 'usable': True}
    check('met: interval overlaps the band', R.met('rep', iv, [1.0, 1.7]) and R.met('rep', iv, [2.3, 3.0]))
    check('not met: band below or above the interval',
          not R.met('rep', iv, [1.0, 1.5]) and not R.met('rep', iv, [2.5, 3.0]))
    unusable = dict(iv, usable=False)
    check('met: not usable, the point decides',
          R.met('rep', unusable, [1.9, 2.1]) and not R.met('rep', unusable, [1.0, 1.7]))
    check('met: hapax margin', R.met('hapax', {'point': 0.69}, [0.5, 0.671])
          and not R.met('hapax', {'point': 0.69}, [0.5, 0.669]))
    check('met: alpha margin, both sides', R.met('alpha', {'point': 1.0}, [1.039, 1.2])
          and not R.met('alpha', {'point': 1.0}, [1.041, 1.2]))
    check('no value is not met', not R.met('near', iv, [None]))
    check('a source enters at twice the part size', R.enters(200, 100) and not R.enters(199, 100))

    def parts(counts, envelope_misses=0, key='x/S1/A', measure='hapax'):
        out = {}
        for i in range(5):
            env = {k: not (k == measure and i < envelope_misses) for k in R.MEASURES}
            out[i] = {'combinations': {key: {'passes': i < counts}}, 'envelope': env}
        return out
    check('verdict candidate at 4 parts', R.verdict(parts(4))['verdict'] == 'candidate')
    check('verdict fails', R.verdict(parts(1, 4))['verdict'] == 'fails')
    check('verdict mixed: nothing out of reach', R.verdict(parts(1, 3))['verdict'] == 'mixed')
    check('verdict mixed: 3 parts', R.verdict(parts(3))['verdict'] == 'mixed')
    w = R.verdict(parts(5, 4, key='x/W/A'))
    check('the word comparison does not enter the verdict',
          w['verdict'] == 'fails' and w['comparison_candidates'] == ['x/W/A'])


# ------------------------------------------------------------------ measures
def measure_checks():
    rng = random.Random(11)
    sample = G.pour(stream(3000, 400, True, rng), layout(3000, 12, rng))
    a, b = R.repetition(sample), G.primary(sample, R.PR.M, R.expect)
    check('repetition measures equal pages.primary', all(abs(a[k] - b[k]) < 1e-12 for k in G.PRIMARY))
    few = G.pour([f'w{i % 50}' for i in rng.sample(range(2000), 2000)], layout(2000, 8, rng))
    check('a sample without any hapax is measured', R.six(few)['hapax'] == 0)


# ------------------------------------------------------------------ power on synthetic text
def stream(n, vocabulary, drift, rng):
    """Zipf tokens; with `drift`, blocks of 300 to 900 tokens draw part of their words from a small list of
    their own, like a change of subject."""
    names = [f'w{i}' for i in range(vocabulary)]
    weights = list(itertools.accumulate(1 / (i + 1) for i in range(vocabulary)))
    out = rng.choices(names, cum_weights=weights, k=n)
    if drift:
        i = 0
        while i < n:
            size = rng.randint(300, 900)
            own = rng.sample(names[50:], 20)
            for j in range(i, min(n, i + size)):
                if rng.random() < 0.15:
                    out[j] = rng.choice(own)
            i += size
    return out


def layout(n, pages, rng):
    """Synthetic page and line layout with exactly n tokens on `pages` pages."""
    per = [n // pages + (i < n % pages) for i in range(pages)]
    out = []
    for size in per:
        lines = []
        while size:
            k = min(size, rng.randint(5, 12))
            lines.append(k)
            size -= k
        out.append(lines)
    return out


def replicate(args):
    """Pass flags of the five pseudo-parts: manuscript from one source, 20 windows from another stream."""
    seed, factor, drift, manuscript_vocabulary, source_vocabulary = args
    out = []
    for i, (n, pages) in enumerate(PARTS):
        rng = random.Random(seed * 10 + i)
        lay = layout(n, pages, rng)
        held = G.pour(stream(n, manuscript_vocabulary, drift, rng), lay)
        side, _ = R.manuscript_side(held, R.FULL, seed * 10 + i)
        source = stream(int(factor * n), source_vocabulary, drift, rng)
        runs = [R.six(G.pour(source[s:s + n], lay))
                for s in R.window_starts(len(source), n, R.FULL['windows'])]
        c = R.combination(side, runs)
        out.append((c['passes'], {k: c['measures'][k]['met'] for k in R.MEASURES}))
    return out


def power(pool):
    for factor, drift in itertools.product((R.MIN_FACTOR, 3, 20), (False, True)):
        reps = pool.map(replicate, [(s, factor, drift, 1500, 1500) for s in range(REPLICATES)])
        cells = [x for r in reps for x in r]
        part = sum(p for p, _m in cells) / len(cells)
        combo = sum(sum(p for p, _m in r) >= R.PARTS_TO_PASS for r in reps) / len(reps)
        rates = ' '.join(f'{k} {sum(m[k] for _p, m in cells) / len(cells):.3f}' for k in R.MEASURES)
        label = f"same source, {factor} x part size, {'drifting' if drift else 'stationary'}"
        check(f'{label}: passes a part in 80 % or more', part >= 0.8, f'{part:.3f} | {rates}')
        check(f'{label}: passes 4 of 5 parts in 80 % or more', combo >= 0.8, f'{combo:.3f}')
    for vocabulary in (500, 4500):
        reps = pool.map(replicate, [(s, 3, False, 1500, vocabulary) for s in range(REPLICATES)])
        cells = [x for r in reps for x in r]
        part = sum(p for p, _m in cells) / len(cells)
        combo = sum(sum(p for p, _m in r) >= R.PARTS_TO_PASS for r in reps) / len(reps)
        check(f'vocabulary {vocabulary} against 1500: fails (parts passed at most 5 %)', part <= 0.05,
              f'parts {part:.3f}, combinations {combo:.3f}')


def main():
    syllable_checks()
    rule_checks()
    measure_checks()
    if '--no-power' not in sys.argv:
        with get_context('fork').Pool() as pool:
            power(pool)
    print('failed:', FAILED or 'none')
    sys.exit(1 if FAILED else 0)


if __name__ == '__main__':
    main()
