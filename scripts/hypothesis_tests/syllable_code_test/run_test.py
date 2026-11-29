#!/usr/bin/env python3
"""Syllable tokens against the manuscript's vocabulary and repetition measures (DESIGN.md, design.sha256).

  run_test.py               the measurement (once; needs the frozen design)
  run_test.py --verify-only check design and input hashes, measure nothing
  run_test.py --check       tokens per source and chapter availability, counts only (before the freeze)
  run_test.py --manifest    print the input hashes for DESIGN.md (before the freeze)
  run_test.py --smoke       whole pipeline on made-up words with few draws; needs VOYNICH_REPRO_OUT
"""
import collections, glob, importlib.util, json, os, random, re, sys
from multiprocessing import get_context
HERE = os.path.dirname(os.path.abspath(__file__))
T = os.path.abspath(os.path.join(HERE, '..'))                    # scripts/hypothesis_tests
sys.path.insert(0, HERE)
_spec = importlib.util.spec_from_file_location('page_run', os.path.join(T, 'page_repetition_test', 'run_test.py'))
PR = importlib.util.module_from_spec(_spec)                      # loaders and manuscript parts, main() not run
_spec.loader.exec_module(PR)
import syllables as S

P, G, C, rt, zr, mech, expect = PR.P, PR.G, PR.C, PR.rt, PR.zr, PR.mech, PR.expect

MEASURES = ['hapax', 'alpha', 'rep', 'line', 'page', 'near']
MARGIN = {'hapax': 0.02, 'alpha': 0.04}                          # widening of the band; the others use intervals
FAMILY = ['S1', 'S2']
PARTS_TO_PASS = 4
MIN_FACTOR = 2                                                   # arm A: source tokens per token of the part

# script of every source; the 22 ReM manuscripts are added as 'mhg'
SCRIPTS = {'caesar': 'latin', 'vergil': 'latin', 'gesta': 'latin', 'macer': 'latin', 'dante': 'italian',
           'boccaccio': 'italian', 'greek': 'greek', 'wlc': 'hebrew', 'mishnah': 'hebrew', 'onkelos': 'hebrew',
           'hawaiian': 'hawaiian'}
CHAPTER_SCRIPTS = {'dioscorides': 'greek', 'mishnah': 'hebrew', 'gesta': 'latin', 'macer': 'latin'}

FULL = {'jack_frac': 0.2, 'jack_draws': 200, 'windows': 20, 'chapter_draws': 20, 'chain_seeds': 100}
SMOKE = {'jack_frac': 0.2, 'jack_draws': 5, 'windows': 3, 'chapter_draws': 2, 'chain_seeds': 3}
JACK_SEED = 7100


# ------------------------------------------------------------------ inputs and their hashes
def inputs():
    """Label -> files whose bytes are pinned in DESIGN.md: everything page_repetition_test pins, plus ours."""
    out = {('page_repetition_test/run_test.py' if k == 'run_test.py' else k): v for k, v in PR.inputs().items()}
    out['syllables.py'] = [S.__file__]
    out['run_test.py'] = [os.path.abspath(__file__)]
    return out


def manifest():
    return {label: PR.digest(paths) for label, paths in inputs().items()}


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    raw = open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()
    if PR.hashlib.sha256(raw).hexdigest() != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    pinned = dict(re.findall(r'^\| `([^`]+)` \| `([0-9a-f]{64})` \|$', raw.decode('utf-8'), re.M))
    have = manifest()
    wrong = sorted(k for k in set(pinned) | set(have) if pinned.get(k) != have.get(k))
    if wrong:
        raise SystemExit(f'inputs differ from the hashes pinned in DESIGN.md: {", ".join(wrong)}; run aborted')
    return want


# ------------------------------------------------------------------ loading
def wlc_words(directory):
    """Pointed Hebrew words (morph attribute H) of the WLC, in file order."""
    out = []
    for path in sorted(glob.glob(os.path.join(directory, '*.xml'))):
        for attrs, text in zr.W_RE.findall(open(path, encoding='utf-8').read()):
            m = zr.MORPH_RE.search(attrs)
            if m and m.group(1)[:1] == 'H':
                out.append(zr.TAG_RE.sub('', text))
    return out


def pointed(words):
    """Hebrew words that carry at least one vowel point, shva or shuruq (unpointed ketiv forms drop out)."""
    return [w for w in words if S.has_vowel_point(w)]


def source_words():
    """Source -> (script, word list)."""
    out = {}
    for name, script in SCRIPTS.items():
        if name == 'macer':
            words = rt.flat(rt.latin_script_parts([os.path.join(P.CORPORA, 'latin_medieval', 'macer_floridus.txt')]))
        elif name == 'wlc':
            words = pointed(wlc_words(PR.corpus_path('wlc')))
        elif name in ('mishnah', 'onkelos'):
            words = pointed(rt.flat(rt.sefaria_parts(PR.corpus_path(name), vocalized=True)))
        else:
            loader = PR.SOURCES[name][0]
            words = rt.flat(loader(PR.corpus_path(name)))
        out[name] = (script, words)
    for i in sorted(PR.REM_IDS):
        lines = PR.REM.read(os.path.join(PR.REM_DIR, i + '.xml'), 'joined')
        out[f'rem {i}'] = ('mhg', [w for l in lines for w in l])
    return out


def chapter_words():
    """Chapter source -> chapters (word lists); the Mishnah vocalized, the others as in page_repetition_test."""
    out = PR.chapter_texts(PR.Words(False))
    mishnah = []
    for path in sorted(glob.glob(os.path.join(PR.corpus_path('mishnah'), '*.txt'))):
        chapter = None
        for line in open(path, encoding='utf-8'):
            if re.match(r'\s*Chapter \d+', line):
                if chapter:
                    mishnah.append(chapter)
                chapter = []
                continue
            line = rt.TAG_RE.sub(' ', line)
            if chapter is not None and not rt.LATIN_RE.search(line):
                chapter.extend(pointed(rt._hebrew_script_words(rt.PAREN_RE.sub(' ', line), False, True)))
        if chapter:
            mishnah.append(chapter)
    out['mishnah'] = mishnah
    return out


def made_up(n, rng):
    """Smoke run only: n invented Latin-script words."""
    return [''.join(rng.choice('bcdlmnrst') + rng.choice('aeiou') for _ in range(rng.randint(1, 4)))
            for _ in range(n)]


def load(smoke):
    """(source -> script, code streams), (chapter source -> code -> chapters)."""
    rng = random.Random(1)
    sources = source_words()
    chapters = chapter_words()
    if smoke:
        sources = {k: ('latin', made_up(len(w), rng)) for k, (_s, w) in sources.items()}
        chapters = {k: [made_up(len(c), rng) for c in v] for k, v in chapters.items()}
    streams = {k: dict(S.encode(words, script), script=script, words=len(words))
               for k, (script, words) in sources.items()}
    coded = {}
    for k, v in chapters.items():
        script = 'latin' if smoke else CHAPTER_SCRIPTS[k]
        each = [S.encode(c, script) for c in v]
        coded[k] = {code: [e[code] for e in each] for code in S.CODES}
    return streams, coded


# ------------------------------------------------------------------ samples and measures
def window_starts(length, size, count):
    """`count` start positions evenly spaced from 0 to length - size."""
    return [round(i * (length - size) / (count - 1)) for i in range(count)]


def enters(length, size):
    """Does a continuous source of `length` tokens enter a part of `size` tokens?"""
    return length >= MIN_FACTOR * size


def samples(layout, streams, chapters, cfg):
    """Yields (arm, source, code, sample) for one manuscript part."""
    sizes, n = PR.page_sizes(layout), G.size_of(layout)
    for code in S.CODES:
        for source, row in streams.items():
            stream = row[code]
            if not enters(len(stream), n):
                continue
            for start in window_starts(len(stream), n, cfg['windows']):
                yield 'A', source, code, G.pour(stream[start:start + n], layout)
        for source, by_code in chapters.items():
            ch = by_code[code]
            lengths = [len(c) for c in ch]
            if not G.assignable(lengths, sizes):
                continue
            for draw in range(cfg['chapter_draws']):
                picks = G.assign(lengths, sizes, random.Random(draw))
                text = [w for j, size in zip(picks, sizes) for w in ch[j][:size]]
                yield 'B', source, code, G.pour(text, layout)


def repetition(sample):
    """The four repetition measures, defined as in pages.primary. Written out here because pages.primary also
    computes the line-edge hapax enrichment, which divides by zero in a sample without any hapax."""
    lines = [l for p in sample for l in p]
    base = expect.expected_global(lines)
    observed, expected = G.near_shares(sample)
    return {'rep': expect.repeat_rate(lines) / base, 'line': expect.expected_line(lines) / base,
            'page': G.page_rate(sample) / base, 'near': observed / expected if expected > 0 else None}


def six(sample):
    """The six judged measures and the descriptive ones."""
    words = G.flat(sample)
    z = zr.zipf_stats(words)
    out = repetition(sample)
    out.update(hapax=z['hapax'] / z['types'], alpha=z['alpha'], ttr=z['types'] / z['tokens'])
    out.update(C.profile(sample))
    return out


def job(item):
    arm, source, code, sample = item
    return arm, source, code, six(sample)


# ------------------------------------------------------------------ decision rules
def met(measure, manuscript, values):
    """Is the manuscript met by the band (minimum to maximum) of the control values?
    `manuscript` is {'point', and for the repetition measures 'lo', 'hi', 'usable'}."""
    values = [v for v in values if v is not None]
    point = manuscript['point']
    if not values or point is None:
        return False
    lo, hi = min(values), max(values)
    if measure in MARGIN:
        return lo - MARGIN[measure] <= point <= hi + MARGIN[measure]
    if manuscript['usable']:
        return manuscript['lo'] <= hi and manuscript['hi'] >= lo
    return lo <= point <= hi


def combination(manuscript, runs):
    """One source x code x arm in one part: band and met flag per measure; passes if all six are met."""
    out = {}
    for k in MEASURES:
        values = [r[k] for r in runs if r[k] is not None]
        out[k] = {'min': min(values, default=None), 'max': max(values, default=None),
                  'met': met(k, manuscript[k], values)}
    return {'measures': out, 'passes': all(out[k]['met'] for k in MEASURES), 'samples': len(runs)}


def manuscript_side(sample, cfg, seed):
    """Point value per measure; for the repetition measures the delete-d jackknife over pages."""
    point = six(sample)
    jack = G.jackknife(sample, repetition, cfg['jack_frac'], cfg['jack_draws'], seed)
    out = {k: ({'point': point[k]} if k in MARGIN else jack[k]) for k in MEASURES}
    return out, point


def verdict(parts):
    """`parts`: per part {'manuscript', 'combinations': {key: combination}, 'envelope': {measure: met}}."""
    passed = collections.Counter()
    for row in parts.values():
        for key, c in row['combinations'].items():
            passed[key] += c['passes']
    family = {k: v for k, v in passed.items() if k.split('/')[1] in FAMILY}
    out_of_reach = [k for k in MEASURES if sum(not row['envelope'][k] for row in parts.values()) >= PARTS_TO_PASS]
    candidates = sorted(k for k, v in family.items() if v >= PARTS_TO_PASS)
    best = max(family.values(), default=0)
    name = 'candidate' if candidates else 'fails' if out_of_reach and best <= 1 else 'mixed'
    return {'verdict': name, 'candidates': candidates, 'out_of_reach': out_of_reach, 'most_parts_passed': best,
            'parts_passed': dict(passed),
            'comparison_candidates': sorted(k for k, v in passed.items()
                                            if k.split('/')[1] == 'W' and v >= PARTS_TO_PASS)}


# ------------------------------------------------------------------ meaningless controls
def chain_samples(layout, stream, seeds):
    """Samples of a first-order chain over the tokens of a stream; a token without successor restarts at a
    random one."""
    n = G.size_of(layout)
    successors = collections.defaultdict(list)
    for a, b in zip(stream, stream[1:]):
        successors[a].append(b)
    for seed in range(seeds):
        rng = random.Random(seed)
        w, out = rng.choice(stream), []
        while len(out) < n:
            out.append(w)
            w = rng.choice(successors[w]) if successors.get(w) else rng.choice(stream)
        yield 'chain', 'chain', 'chain', G.pour(out, layout)


def markov2_samples(sample, layout, seeds):
    chain = mech.Chain(G.flat(sample))
    n = G.size_of(layout)
    for seed in range(seeds):
        rng = random.Random(seed)
        yield 'N2', 'markov2', 'N2', G.pour([chain.word(rng) for _ in range(n)], layout)


# ------------------------------------------------------------------ modes
def counts():
    """Tokens per source and code, parts entered and chapter availability. No types, no measures."""
    parts = PR.manuscript(PR.Words(False))
    streams, chapters = load(False)
    sizes = [G.size_of(G.layout_of(p['sample'])) for p in parts]
    print('source          words      S1/S2   parts entered (S1, W)')
    for name, row in streams.items():
        enter = ', '.join(str(sum(enters(len(row[c]), n) for n in sizes)) for c in ('S1', 'W'))
        out = [p['name'] for p, n in zip(parts, sizes) if not enters(len(row['W']), n)]
        print(f"{name:14}{row['words']:>8}{len(row['S1']):>11}   {enter}   {'W not in ' + ', '.join(out) if out else ''}")
    for name, by_code in chapters.items():
        print(name, len(by_code['W']), 'chapters')
        for part in parts:
            page = PR.page_sizes(G.layout_of(part['sample']))
            fits = {c: G.assignable([len(x) for x in by_code[c]], page) for c in S.CODES}
            print('  ', part['name'], fits)


def measurement(smoke):
    if smoke and not os.environ.get('VOYNICH_REPRO_OUT'):
        raise SystemExit('--smoke needs VOYNICH_REPRO_OUT=<scratch folder>')
    design = 'smoke' if smoke else check_design()
    path = P.out_path(HERE, 'smoke_result.json' if smoke else 'result.json')
    cfg = SMOKE if smoke else FULL
    parts = PR.manuscript(PR.Words(smoke))
    streams, chapters = load(smoke)
    out = {'design_sha256': design, 'config': cfg, 'parts': {},
           'sources': {k: {'script': r['script'], 'words': r['words'], 'syllables_per_word': len(r['S1']) / r['words']}
                       for k, r in streams.items()}}
    with get_context('fork').Pool() as pool:
        for i, part in enumerate(parts):
            name, sample = part['name'], part['sample']
            layout = G.layout_of(sample)
            manuscript, point = manuscript_side(sample, cfg, JACK_SEED + i)
            runs = collections.defaultdict(list)
            for arm, source, code, values in pool.imap(job, samples(layout, streams, chapters, cfg), chunksize=4):
                runs[f'{source}/{code}/{arm}'].append(values)
            combos = {}
            for key, rows in runs.items():
                combos[key] = combination(manuscript, rows)
                combos[key]['mean'] = {k: sum(r[k] for r in rows if r[k] is not None) /
                                       max(1, sum(r[k] is not None for r in rows)) for k in rows[0]}
            family = [r for key, rows in runs.items() if key.split('/')[1] in FAMILY for r in rows]
            envelope = combination(manuscript, family)
            markov = [r for _a, _s, _c, r in pool.imap(job, markov2_samples(sample, layout, cfg['chain_seeds']))]
            out['parts'][name] = {
                'manuscript': manuscript, 'manuscript_all': point, 'combinations': combos,
                'envelope': {k: envelope['measures'][k]['met'] for k in MEASURES},
                'envelope_band': envelope['measures'], 'markov2': combination(manuscript, markov)}
            print('measured', name, len(combos), 'combinations', flush=True)
        out['verdict'] = verdict(out['parts'])
        # token chain for every combination that passes at least one part
        out['chains'] = {}
        for key, n in sorted(out['verdict']['parts_passed'].items()):
            if not n:
                continue
            source, code, arm = key.split('/')
            stream = streams[source][code] if source in streams and arm == 'A' else \
                [w for c in chapters[source][code] for w in c]
            row = {}
            for part in parts:
                combos = out['parts'][part['name']]['combinations']
                if key not in combos:
                    continue
                layout = G.layout_of(part['sample'])
                made = [r for _a, _s, _c, r in pool.imap(job, chain_samples(layout, stream, cfg['chain_seeds']))]
                row[part['name']] = dict(combination(out['parts'][part['name']]['manuscript'], made),
                                         source_passes=combos[key]['passes'])
            out['chains'][key] = row
    json.dump(out, open(path, 'w'), indent=1, ensure_ascii=False)
    if smoke:
        print('smoke run finished, result written to', path)
        return
    v = out['verdict']
    print('verdict', v['verdict'], '| out of reach', v['out_of_reach'], '| most parts passed', v['most_parts_passed'],
          '| candidates', v['candidates'], '| W candidates', v['comparison_candidates'])
    for name, row in out['parts'].items():
        print(name)
        for k in MEASURES:
            m, e = row['manuscript'][k], row['envelope_band'][k]
            iv = f" [{m['lo']:.3f};{m['hi']:.3f}]{'' if m['usable'] else ' (not usable)'}" if 'lo' in m else ''
            print(f"  {k:6} ms {m['point']:.3f}{iv} | S1+S2 [{e['min']:.3f};{e['max']:.3f}] "
                  f"{'met' if e['met'] else 'outside'}")


def main():
    args = sys.argv[1:]
    modes = {'--verify-only': lambda: print('design verified', check_design()), '--check': counts,
             '--smoke': lambda: measurement(True),
             '--manifest': lambda: print('\n'.join(f'| `{k}` | `{v}` |' for k, v in manifest().items()))}
    if not args:
        measurement(False)
    elif len(args) == 1 and args[0] in modes:
        modes[args[0]]()
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main()
