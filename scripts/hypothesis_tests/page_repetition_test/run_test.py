#!/usr/bin/env python3
"""Page repetition: manuscript against prose, chapter-per-page text and Naibbe (DESIGN.md, design.sha256).

  run_test.py               the measurement (once; needs the frozen design)
  run_test.py --verify-only check design and input hashes, measure nothing
  run_test.py --null        shuffled-manuscript null only, writes null_result.json (before the freeze)
  run_test.py --check       feasibility of the chapter arms, counts only (before the freeze)
  run_test.py --manifest    print the input hashes for DESIGN.md (before the freeze)
  run_test.py --smoke       whole pipeline on made-up words with few draws; needs VOYNICH_REPRO_OUT
"""
import collections, glob, hashlib, json, os, random, re, sys
from multiprocessing import get_context
HERE = os.path.dirname(os.path.abspath(__file__))
T = os.path.abspath(os.path.join(HERE, '..'))                   # scripts/hypothesis_tests
sys.path[:0] = [T, HERE, os.path.join(T, 'scribal_line_test'), os.path.join(T, 'local_repetition_test'),
                os.path.join(T, 'section_replication_test', 'replication_contrasts'),
                os.path.join(T, 'naibbe_cipher_test'), os.path.join(T, 'mechanism_test')]
import word_order_paths as P
import head_removal as W1                                       # stream B
import reference_texts as rt                                    # scripts/zipf_validation
import rem_lines as REM
import zipf_reference as zr
import expect
import measures as M
import copymodels as C
import naibbe_core as NC
import mech                                                     # Chain: order-2 glyph Markov chain
import pages as G

GROUP = P.load_lib('section_generator_test')['GROUP']
CODEBOOK = P.load_lib('word_codebook_test')
SOURCES = CODEBOOK['SOURCES']                                   # the 13 reference texts
REM_IDS = P.load_lib('scribal_line_test')['PRIMARY']            # the 22 prose manuscripts

STREAM_TOKENS = 38476
PARTS = [('herbal', 'A', 7896, 95, 1209), ('text', 'B', 6764, 15, 675), ('biological', 'B', 6262, 19, 719),
         ('unlabelled', 'B', 5045, 11, 502), ('herbal', 'B', 3456, 32, 372)]   # words, pages, lines
CHAPTERS = {'dioscorides': 835, 'mishnah': 519, 'gesta': 181, 'macer': 77}
PLAINTEXTS = {'latin_pliny': False, 'hebrew_mishnah': True, 'italian_dante': False, 'hebrew_mishneh_torah': True}
C2_SOURCES = ['mishnah', 'gesta', 'macer']
HEBREW = 'אבגדהוזחטיכלמנסעפצקרשת'
FINALS = {'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ'}
PLAIN_LINE = 50
REM_DIR = os.path.join(P.CORPORA, 'rem', 'extracted', 'ReM-v2.1_coraxml', 'cora-xml')
TABLES = os.path.join(T, 'mechanism_test', 'inputs', 'naibbe_tables.csv')
FROZEN = os.path.join(T, 'naibbe_cipher_test', 'frozen')

FULL = {'jack_frac': 0.2, 'jack_draws': 200, 'n1': 200, 'n2': 100, 'chapter_draws': 20, 'cipher_seeds': 10}
SMOKE = {'jack_frac': 0.2, 'jack_draws': 5, 'n1': 5, 'n2': 2, 'chapter_draws': 2, 'cipher_seeds': 1}
JACK_SEED = 7000


# ------------------------------------------------------------------ inputs and their hashes
def inputs():
    """Label -> files whose bytes are pinned in DESIGN.md."""
    mod = lambda m: [m.__file__]
    code = lambda *p: [os.path.join(T, *p)]
    out = {
        'pages.py': mod(G), 'run_test.py': [os.path.abspath(__file__)], 'measures.py': mod(M),
        'expect.py': mod(expect), 'copymodels.py': mod(C), 'naibbe_core.py': mod(NC), 'mech.py': mod(mech),
        'metrics.py': code('naibbe_cipher_test', 'metrics.py'), 'rem_lines.py': mod(REM),
        'reference_texts.py': mod(rt), 'zipf_reference.py': mod(zr), 'word_order_paths.py': mod(P),
        'head_removal.py': mod(W1), 'stolfi.py': [os.path.join(P.AUDIT_TOOLS, 'stolfi.py')],
        'scribal_line_test/run_test.py': code('scribal_line_test', 'run_test.py'),
        'word_codebook_test/run_test.py': code('word_codebook_test', 'run_test.py'),
        'section_generator_test/run_test.py': code('section_generator_test', 'run_test.py'),
        'voynich_konsens.tsv': [os.path.join(P.WORKFILES, 'voynich_konsens.tsv')],
        'voynich_folio_meta.json': [P.FOLIO_META], 'naibbe_tables.csv': [TABLES],
        'naibbe design.json': [os.path.join(FROZEN, 'design.json')],
    }
    for name in PLAINTEXTS:
        out[f'plaintext_{name}'] = [os.path.join(FROZEN, f'plaintext_{name}.txt')]
    for key, (_loader, rel) in SOURCES.items():
        path = os.path.join(P.CORPORA, rel)
        out[f'corpus {key}'] = sorted(f for f in glob.glob(path + '/*') if f.endswith(('.txt', '.xml'))) \
            if os.path.isdir(path) else [path]
    out['corpus macer'] = [os.path.join(P.CORPORA, 'latin_medieval', 'macer_floridus.txt')]
    out['corpus rem (22 files)'] = [os.path.join(REM_DIR, i + '.xml') for i in sorted(REM_IDS)]
    return out


def digest(paths):
    """SHA-256 of one file, or of the concatenated files in the given order."""
    if not paths:
        raise SystemExit('empty input group')
    h = hashlib.sha256()
    for p in paths:
        with open(p, 'rb') as fh:
            h.update(fh.read())
    return h.hexdigest()


def manifest():
    return {label: digest(paths) for label, paths in inputs().items()}


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    raw = open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()
    if hashlib.sha256(raw).hexdigest() != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    pinned = dict(re.findall(r'^\| `([^`]+)` \| `([0-9a-f]{64})` \|$', raw.decode('utf-8'), re.M))
    have = manifest()
    wrong = sorted(k for k in set(pinned) | set(have) if pinned.get(k) != have.get(k))
    if wrong:
        raise SystemExit(f'inputs differ from the hashes pinned in DESIGN.md: {", ".join(wrong)}; run aborted')
    return want


# ------------------------------------------------------------------ loading
class Words:
    """Passes loaded words through; in a smoke run replaces them by made-up words of the same number."""

    def __init__(self, fake):
        self.rng = random.Random(1) if fake else None

    def __call__(self, words):
        if self.rng is None:
            return words
        return [f'w{int(3000 ** self.rng.random())}' for _ in words]


def manuscript(words):
    """Per part: pages (lists of lines) and the quire of each page, in stream order."""
    tokens, _head, info = W1.stream_B()
    if len(tokens) != STREAM_TOKENS:
        raise SystemExit(f'stream B has {len(tokens)} tokens, expected {STREAM_TOKENS} (export 9.16.0)')
    meta = {f['folio']: f for f in json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']}
    parts = collections.defaultdict(collections.OrderedDict)
    for w, x in zip(words(tokens), info):
        loc, is_p = x[0], x[1]
        if not is_p:
            continue
        folio = loc.split('.')[0]
        m = meta.get(folio, {})
        key = (GROUP.get(m.get('subject'), 'unlabelled'), str(m.get('languageClass')))
        parts[key].setdefault(folio, collections.OrderedDict()).setdefault(loc, []).append(w)
    out = []
    for group, language, n_words, n_pages, n_lines in PARTS:
        folios = parts[(group, language)]
        sample = [list(lines.values()) for lines in folios.values()]
        got = (len(G.flat(sample)), len(sample), sum(map(len, sample)))
        if got != (n_words, n_pages, n_lines):
            raise SystemExit(f'{group}/{language}: {got} (words, pages, lines), expected {(n_words, n_pages, n_lines)}')
        out.append({'name': f'{group}/{language}', 'sample': sample,
                    'quires': [str(meta.get(f, {}).get('quire')) for f in folios]})
    return out


def corpus_path(key):
    return os.path.join(P.CORPORA, SOURCES[key][1])


def continuous_texts(words):
    """Arm A: name -> word stream; also the ReM files on their scribal lines (descriptive)."""
    streams, scribal = {}, {}
    for i in REM_IDS:
        lines = REM.read(os.path.join(REM_DIR, i + '.xml'), 'joined')
        scribal[i] = [words(l) for l in lines]
        streams[f'rem {i}'] = [w for l in scribal[i] for w in l]
    for key, (loader, _rel) in SOURCES.items():
        streams[key] = words([w for part in loader(corpus_path(key)) for w in part])
    return streams, scribal


def chapter_texts(words):
    """Arm B: source -> chapters (lists of words), cleaned as in reference_texts.py."""
    out = {}
    s = open(corpus_path('greek'), encoding='utf-8').read()
    s = s[s.find('<body'):]
    while rt.GREEK_DROP.search(s):
        s = rt.GREEK_DROP.sub(' ', s)
    out['dioscorides'] = [rt.GREEK_WORD.findall(rt._greek_fold(re.sub(r'<[^>]+>', ' ', c)))
                          for c in re.split(r'<div[^>]*subtype="chapter"[^>]*>', s)[1:]]
    out['mishnah'] = []
    for path in sorted(glob.glob(os.path.join(corpus_path('mishnah'), '*.txt'))):
        chapter = None
        for line in open(path, encoding='utf-8'):
            if re.match(r'\s*Chapter \d+', line):
                if chapter:
                    out['mishnah'].append(chapter)
                chapter = []
                continue
            line = rt.TAG_RE.sub(' ', line)
            if chapter is not None and not rt.LATIN_RE.search(line):
                chapter.extend(rt._hebrew_script_words(rt.PAREN_RE.sub(' ', line), False, False))
        if chapter:
            out['mishnah'].append(chapter)
    s = open(corpus_path('gesta'), encoding='utf-8').read().lower()
    out['gesta'] = [rt.LATIN_WORD.findall(c) for c in re.split(r'\bcap\.\s*\d+\.', s)]
    s = open(os.path.join(P.CORPORA, 'latin_medieval', 'macer_floridus.txt'), encoding='utf-8').read().lower()
    out['macer'] = [rt.LATIN_WORD.findall(c) for c in re.split(r'\n\s*\n\s*\n', s)]
    out = {k: [c for c in v if c] for k, v in out.items()}
    for k, n in CHAPTERS.items():
        if len(out[k]) != n:
            raise SystemExit(f'{k}: {len(out[k])} chapters, expected {n}')
    return out                                                   # real words; smoke replaces them per page


# ------------------------------------------------------------------ Naibbe
def cipher_tables():
    latin = NC.load_tables(TABLES)
    mapping = json.load(open(os.path.join(FROZEN, 'design.json'), encoding='utf-8'))['hebrew_to_latin_slot']
    return {False: latin, True: NC.remap_tables(latin, mapping)}


def letters(chapter, hebrew):
    if hebrew:
        return ''.join(FINALS.get(c, c) for w in chapter for c in w if c in HEBREW or c in FINALS)
    return ''.join(NC.clean_latin(w) for w in chapter)


def encipher(lines, tables, seed, n):
    """The first n cipher tokens of the plaintext lines."""
    cipher, out = NC.Naibbe(tables, seed), []
    for line in lines:
        out += cipher.encrypt_line(line)[1]
        if len(out) >= n:
            return out[:n]
    raise ValueError(f'only {len(out)} cipher tokens, {n} needed')


# ------------------------------------------------------------------ control samples
def page_sizes(layout):
    return [sum(p) for p in layout]


def controls(part, layout, streams, chapters, tables, cfg, words):
    """Yields (arm, source, sample) for one manuscript part."""
    sizes, n = page_sizes(layout), G.size_of(layout)
    for source, stream in streams.items():
        yield 'A', source, G.pour(stream, layout)
    fits = [s for s, ch in chapters.items() if G.assignable([len(c) for c in ch], sizes)]
    for source in fits:
        ch = chapters[source]
        for draw in range(cfg['chapter_draws']):
            picks = G.assign([len(c) for c in ch], sizes, random.Random(draw))
            text = [w for j, size in zip(picks, sizes) for w in words(ch[j][:size])]
            yield 'B', source, G.pour(text, layout)
            if source in C2_SOURCES:
                hebrew = source == 'mishnah'
                cipher = []
                for page, (j, size) in enumerate(zip(picks, sizes)):
                    s = letters(ch[j], hebrew)
                    plain = [s[i:i + PLAIN_LINE] for i in range(0, len(s), PLAIN_LINE)]
                    cipher += words(encipher(plain, tables[hebrew], draw * 1000 + page, size))
                yield 'C2', source, G.pour(cipher, layout)
    for name, hebrew in PLAINTEXTS.items():
        lines = [l.strip() for l in open(os.path.join(FROZEN, f'plaintext_{name}.txt'), encoding='utf-8') if l.strip()]
        for seed in range(cfg['cipher_seeds']):
            yield 'C1', name, G.pour(words(encipher(lines, tables[hebrew], seed, n)), layout)


def null_samples(sample, layout, cfg):
    for seed in range(cfg['n1']):
        w = G.flat(sample)
        random.Random(seed).shuffle(w)
        yield 'N1', 'shuffled', G.pour(w, layout)


def markov_samples(sample, layout, cfg):
    chain = mech.Chain(G.flat(sample))
    n = G.size_of(layout)
    for seed in range(cfg['n2']):
        rng = random.Random(seed)
        yield 'N2', 'markov2', G.pour([chain.word(rng) for _ in range(n)], layout)


# ------------------------------------------------------------------ jobs
def job_full(item):
    arm, source, sample = item
    return arm, source, G.full(sample, M, expect, C)


def job_primary(item):
    arm, source, sample = item
    return arm, source, G.primary(sample, M, expect)


def job_jackknife(args):
    sample, frac, draws, seed = args
    return G.jackknife(sample, lambda s: G.primary(s, M, expect), frac, draws, seed)


def null_run(parts, cfg, pool):
    out = {}
    for part in parts:
        layout = G.layout_of(part['sample'])
        runs = [r for _a, _s, r in pool.imap(job_primary, null_samples(part['sample'], layout, cfg), chunksize=4)]
        out[part['name']] = G.null_cells(runs)
    return out


# ------------------------------------------------------------------ modes
def feasibility():
    """Which chapter sources fit which part, and whether every C2 page can be filled. No measures."""
    words = Words(False)
    parts, chapters, tables = manuscript(words), chapter_texts(words), cipher_tables()
    for part in parts:
        layout = G.layout_of(part['sample'])
        sizes = page_sizes(layout)
        row = {}
        for source, ch in chapters.items():
            if not G.assignable([len(c) for c in ch], sizes):
                row[source] = 'no'
                continue
            spare = []
            for draw in range(FULL['chapter_draws']):
                picks = G.assign([len(c) for c in ch], sizes, random.Random(draw))
                if source in C2_SOURCES:
                    hebrew = source == 'mishnah'
                    for page, (j, size) in enumerate(zip(picks, sizes)):
                        s = letters(ch[j], hebrew)
                        plain = [s[i:i + PLAIN_LINE] for i in range(0, len(s), PLAIN_LINE)]
                        made = NC.Naibbe(tables[hebrew], draw * 1000 + page)
                        count = sum(len(made.encrypt_line(l)[1]) for l in plain)
                        if count < size:
                            raise SystemExit(f'{source} chapter {j}: {count} cipher tokens for a page of {size}')
                        spare.append(count / size)
            row[source] = f'B and C2, cipher tokens per page word at least {min(spare):.2f}' if spare else 'B'
        print(part['name'], row)
    for name, hebrew in PLAINTEXTS.items():
        lines = [l.strip() for l in open(os.path.join(FROZEN, f'plaintext_{name}.txt'), encoding='utf-8') if l.strip()]
        for seed in range(FULL['cipher_seeds']):
            encipher(lines, tables[hebrew], seed, max(p[2] for p in PARTS))
        print('C1', name, 'long enough for every part and seed')
    streams, _scribal = continuous_texts(words)
    short = {k: len(v) for k, v in streams.items() if len(v) < max(p[2] for p in PARTS)}
    print('A', len(streams), 'texts, too short:', short or 'none')


def null_mode():
    path = P.out_path(HERE, 'null_result.json')
    with get_context('fork').Pool() as pool:
        cells = null_run(manuscript(Words(False)), FULL, pool)
    json.dump({'runs': FULL['n1'], 'thresholds': G.WEAK_ABOVE, 'cells': cells}, open(path, 'w'), indent=1)
    for name, row in cells.items():
        print(name.ljust(14), '  '.join(f"{k} [{c['lo']:.3f};{c['hi']:.3f}]{' WEAK' if c['weak'] else ''}"
                                        for k, c in row.items()))


def measurement(smoke):
    if smoke and not os.environ.get('VOYNICH_REPRO_OUT'):
        raise SystemExit('--smoke needs VOYNICH_REPRO_OUT=<scratch folder>')
    design = 'smoke' if smoke else check_design()
    path = P.out_path(HERE, 'smoke_result.json' if smoke else 'result.json')
    cfg, words = (SMOKE if smoke else FULL), Words(smoke)
    parts = manuscript(words)
    streams, scribal = continuous_texts(words)
    chapters, tables = chapter_texts(words), cipher_tables()
    out = {'design_sha256': design, 'config': cfg, 'parts': {}}
    with get_context('fork').Pool() as pool:
        null = null_run(parts, cfg, pool)
        if not smoke:
            frozen = json.load(open(P.in_path(HERE, 'null_result.json')))['cells']
            if any(frozen[p][k]['weak'] != null[p][k]['weak'] for p in null for k in G.PRIMARY):
                raise SystemExit('the null differs from null_result.json, run aborted')
        intervals = pool.map(job_jackknife, [(p['sample'], cfg['jack_frac'], cfg['jack_draws'], JACK_SEED + i)
                                             for i, p in enumerate(parts)])
        for i, part in enumerate(parts):
            name, sample = part['name'], part['sample']
            layout = G.layout_of(sample)
            samples = controls(name, layout, streams, chapters, tables, cfg, words)
            done = list(pool.imap(job_full, samples, chunksize=2))
            done += list(pool.imap(job_full, markov_samples(sample, layout, cfg), chunksize=2))
            row = {'manuscript': G.full(sample, M, expect, C), 'intervals': intervals[i], 'null': null[name],
                   'page_q': G.page_by_stratum(sample, part['quires']), 'arms': {}, 'markov2': {}}
            for arm in ('A', 'B', 'C1', 'C2'):
                mine = [(s, r) for a, s, r in done if a == arm]
                arm_row = {'cells': {k: G.cell(intervals[i][k], [r[k] for _s, r in mine]) for k in G.PRIMARY},
                           'sources': {}, 'samples': [dict(r, source=s) for s, r in mine]}
                for source in dict.fromkeys(s for s, _r in mine):
                    runs = [r for s, r in mine if s == source]
                    arm_row['sources'][source] = {
                        k: {'min': min(v), 'mean': sum(v) / len(v), 'max': max(v), 'n': len(v)}
                        for k in G.PRIMARY for v in [[r[k] for r in runs if r[k] is not None]] if v}
                row['arms'][arm] = arm_row
            for k in G.PRIMARY:
                v = [r[k] for a, _s, r in done if a == 'N2' and r[k] is not None]
                row['markov2'][k] = dict(zip(('lo', 'hi'), G.band(v)), mean=sum(v) / len(v))
            if len(set(part['quires'])) > 1 and name == 'text/B':
                row['by_quire'] = {q: G.full([p for p, x in zip(sample, part['quires']) if x == q], M, expect, C)
                                   for q in dict.fromkeys(part['quires'])}
            n = G.size_of(layout)
            row['rem_scribal_line'] = {k: M.measure(M.cut(lines, n), expect)['line'] for k, lines in scribal.items()}
            out['parts'][name] = row
            print('measured', name, flush=True)
    out['verdicts'] = {arm: {k: G.arm_verdict([r['arms'][arm]['cells'][k] for r in out['parts'].values()
                                               if not r['null'][k]['weak']]) for k in G.PRIMARY}
                       for arm in ('A', 'B', 'C1', 'C2')}
    json.dump(out, open(path, 'w'), indent=1, ensure_ascii=False)
    if smoke:
        print('smoke run finished, result written to', path)
        return
    for name, row in out['parts'].items():
        print(name)
        for k in G.PRIMARY:
            c = row['intervals'][k]
            text = f"  {k:5} ms {c['point']:.3f} [{c['lo']:.3f};{c['hi']:.3f}]{'' if c['usable'] else ' (not usable)'}"
            text += ' WEAK' if row['null'][k]['weak'] else ''
            for arm, a in row['arms'].items():
                x = a['cells'][k]
                text += f" | {arm} {x['median']:.2f} [{x['min']:.2f};{x['max']:.2f}] {x['side']}"
            print(text)
    for arm, row in out['verdicts'].items():
        print(arm, {k: v['verdict'] for k, v in row.items()})


def main():
    args = sys.argv[1:]
    modes = {'--verify-only': lambda: print('design verified', check_design()), '--null': null_mode,
             '--check': feasibility, '--smoke': lambda: measurement(True),
             '--manifest': lambda: print('\n'.join(f'| `{k}` | `{v}` |' for k, v in manifest().items()))}
    if not args:
        measurement(False)
    elif len(args) == 1 and args[0] in modes:
        modes[args[0]]()
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main()
