"""One-shot measurement of the frozen reversible code. Run ONLY after frozen/design.json is approved.

Refuses to run if anything frozen has changed, and refuses to run twice (result.json is the lock).
"""
import hashlib, json, os, random, re, sys
from collections import Counter, defaultdict
from statistics import mean

H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); ROOT = os.path.dirname(os.path.dirname(T))
sys.path.insert(0, H); sys.path.insert(0, T + '/naibbe_cipher_test')
import hebcode as HC

F = H + '/frozen'; RESULT = H + '/result.json'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
GLYPHS = ['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai']


def verify():
    blob = open(F + '/design.json', encoding='utf-8').read()
    assert hashlib.sha256(blob.encode('utf-8')).hexdigest() == open(F + '/design.sha256').read().split()[0], 'design changed'
    D = json.loads(blob)
    assert sha(F + '/plaintext_words.txt') == D['plaintext']['sha256'], 'plaintext changed'
    assert sha(F + '/codebook.json') == D['codebook']['sha256'], 'codebook changed'
    assert sha(H + '/hebcode.py') == D['codebook']['hebcode_py_sha256'], 'hebcode.py changed'
    assert sha(T + '/naibbe_cipher_test/metrics.py') == D['metrics_py_sha256'], 'metrics.py changed'
    assert sha(T + '/naibbe_cipher_test/results.json') == D['results_json_sha256'], 'control results changed'
    assert sha(ROOT + '/workfiles/voynich_konsens.tsv') == D['markov2_control']['konsens_sha256'], 'konsens changed'
    return D


TOKEN = re.compile(r'^([a-z]+)\??(?::\d+/\d+)?!?[-=]?(?:\{[^}]*\})?$')


def voynich_tokens(unmatched=None):
    out = []
    for line in open(ROOT + '/workfiles/voynich_konsens.tsv', encoding='utf-8'):
        if line.startswith('#') or '\t' not in line:
            continue
        for t in line.rstrip('\n').split('\t', 1)[1].split(' '):
            m = TOKEN.match(t)
            if m:
                out.append(m.group(1))
            elif unmatched is not None and t:
                unmatched.append(t)
    return out


def glyph_split(w):
    out, i = [], 0
    while i < len(w):
        for g in GLYPHS:
            if w.startswith(g, i):
                out.append(g); i += len(g); break
        else:
            out.append(w[i]); i += 1
    return out


def markov2_words(train, seed, n):
    trans = defaultdict(Counter)
    for w in train:
        seq = ['^', '^'] + glyph_split(w) + ['$']
        for a, b, c in zip(seq, seq[1:], seq[2:]):
            trans[(a, b)][c] += 1
    table = {k: (list(v), list(v.values())) for k, v in trans.items()}
    rng = random.Random(seed); out = []
    while len(out) < n:
        a, b, w = '^', '^', []
        while True:
            items, weights = table[(a, b)]
            c = rng.choices(items, weights)[0]
            if c == '$' or len(w) > 15:
                break
            w.append(c); a, b = b, c
        if w:
            out.append(''.join(w))
    return out


def verdict(code_runs, ctrl_runs, V, keys):
    per = {}
    for k in keys:
        dc = [abs(r[k] - V[k]) for r in code_runs]; dn = [abs(r[k] - V[k]) for r in ctrl_runs]
        per[k] = 'CLOSER' if max(dc) < min(dn) else 'FARTHER' if min(dc) > max(dn) else 'TIE'
    c = sum(v == 'CLOSER' for v in per.values()); f = sum(v == 'FARTHER' for v in per.values())
    return ('WORSE' if f >= 4 and c <= 1 else 'BETTER' if c >= 4 and f <= 1 else 'EQUIVALENT'), per


def main():
    assert not os.path.exists(RESULT), 'result.json exists: the test has been run; one shot only'
    D = verify()
    import metrics as M
    code = json.load(open(F + '/codebook.json', encoding='utf-8'))
    pool_raw = [l.rstrip('\n') for l in open(F + '/plaintext_words.txt', encoding='utf-8') if l.strip()]
    pool = [HC.encode_word(w, code) for w in pool_raw]
    forms = {HC.word_form(HC.normalize_word(w)) for w in pool_raw}
    keys = D['metrics']; N = D['sampling']['sample_words']; seeds = D['sampling']['seeds']
    ref = json.load(open(T + '/naibbe_cipher_test/results.json'))
    V = ref['voynich']; naibbe = ref['runs']['latin_pliny']

    code_runs = [M.measure(random.Random(s).sample(pool, N), n=N) for s in seeds]
    train = voynich_tokens()
    mk_words = {s: markov2_words(train, s, N) for s in seeds}
    mk_runs = [M.measure(mk_words[s], n=N) for s in seeds]

    v_naibbe = verdict(code_runs, naibbe, V, keys)
    v_markov = verdict(code_runs, mk_runs, V, keys)

    def parse_share(words):
        types = sorted(set(words)); toks = Counter(words)
        ok = attested = 0; ok_tok = att_tok = 0
        for w in types:
            d = HC.decode_word(w, code, limit=2)
            if len(d) == 1:
                ok += 1; ok_tok += toks[w]
                if d[0] in forms:
                    attested += 1; att_tok += toks[w]
        n = len(words)
        return {'types': len(types), 'parse_types': ok / len(types), 'attested_types': attested / len(types),
                'parse_tokens': ok_tok / n, 'attested_tokens': att_tok / n}

    desc = {'voynich': parse_share(train), 'markov2_seed0': parse_share(mk_words[0]),
            'hebrew_pool_encoded': parse_share(pool)}
    res = {'design_sha256': open(F + '/design.sha256').read().split()[0], 'voynich': V,
           'code_runs': code_runs, 'markov2_runs': mk_runs,
           'verdict_vs_naibbe': {'verdict': v_naibbe[0], 'per_metric': v_naibbe[1]},
           'verdict_vs_markov2': {'verdict': v_markov[0], 'per_metric': v_markov[1]},
           'descriptive_parse_share': desc}
    json.dump(res, open(RESULT, 'w'), indent=1)

    rng = lambda runs, k: (min(r[k] for r in runs), max(r[k] for r in runs))
    print('Voynich       ', {k: round(V[k], 3) for k in keys})
    for name, runs in (('code', code_runs), ('Naibbe-Latin', naibbe), ('Markov-2', mk_runs)):
        print(f'{name:14}', {k: tuple(round(x, 3) for x in rng(runs, k)) for k in keys})
    print('\nVerdict vs Naibbe-Latin:', v_naibbe[0], v_naibbe[1])
    print('Verdict vs Markov-2    :', v_markov[0], v_markov[1])
    print('\nDescriptive parse share:')
    for k, v in desc.items():
        print(f'  {k:22}', {a: (round(b, 3) if isinstance(b, float) else b) for a, b in v.items()})


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--verify-only':
        verify(); print('frozen design verified')
    else:
        main()
