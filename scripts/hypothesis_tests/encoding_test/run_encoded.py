"""Encode Hebrew/Aramaic reference corpora into EVA and measure them like the
validation page does (H1/H2 word-internal, Zipf on ~38k size-matched tokens),
plus mean word length and positional glyph binding I(glyph;position)."""
import glob, json, math, os, random, re, sys, tempfile
from collections import Counter

S = os.environ.get('ENC_BASE', os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, S + '/entkit/entropy_validation')
sys.path.insert(0, S + '/zipfkit/zipf_validation')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import op3_entropy_test as op3
import reference_texts as rt
import zipf_reference as zr
import heb2eva as T
import lexmodel as LM

C = S + '/corpora'
SEED = int(os.environ.get('SEED', '0'))

# ---------------------------------------------------------------- corpora
def wlc_parts(kind):
    """Per-book word lists; kind = 'niq' or 'unv' (Hebrew sections only)."""
    parts = []
    for f in sorted(glob.glob(C + '/wlc/*.xml')):
        with tempfile.TemporaryDirectory() as td:
            os.symlink(f, os.path.join(td, os.path.basename(f)))
            full, niq, unv = op3.wlc_words(td, 'H')
        w = niq if kind == 'niq' else unv
        if w: parts.append(w)
    return parts

# ---------------------------------------------------------------- metrics
GLYPHS = sorted(['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai'], key=len, reverse=True)

def glyph_split(w):
    out, i = [], 0
    while i < len(w):
        for g in GLYPHS:
            if w.startswith(g, i):
                out.append(g); i += len(g); break
        else:
            out.append(w[i]); i += 1
    return out

def pos_mi(words):
    joint = Counter()
    for w in words:
        gs = glyph_split(w)
        if len(gs) < 3: continue
        for k, g in enumerate(gs):
            p = 'INI' if k == 0 else ('FIN' if k == len(gs) - 1 else 'MED')
            joint[(g, p)] += 1
    n = sum(joint.values())
    pg, pp = Counter(), Counter()
    for (g, p), c in joint.items(): pg[g] += c; pp[p] += c
    return sum(c / n * math.log2((c / n) / (pg[g] / n * pp[p] / n)) for (g, p), c in joint.items())

def metrics(parts):
    flat = [w for p in parts for w in p if w]
    e = op3.h1_h2(flat)
    z = zr.zipf_stats(zr.middle_blocks([p for p in parts if p], zr.SAMPLE_SIZE)) if len(flat) > 1000 else None
    return dict(H1=e['H1'], H2=e['H2'], alpha_size=e['alphabet_size'],
                mean_len=round(e['n_chars'] / e['n_words'], 2),
                pos_MI=round(pos_mi(flat), 3),
                zipf_alpha=z['alpha'] if z else None, r2=z['r2'] if z else None,
                hapax_share=round(z['hapax'] / z['types'], 3) if z else None,
                ttr=round(z['types'] / z['tokens'], 3) if z else None)

def enc_parts(parts, fn):
    cache = {}
    out = []
    for p in parts:
        q = []
        for w in p:
            if w not in cache: cache[w] = fn(w)
            if cache[w]: q.append(cache[w])
        out.append(q)
    return out

def enc_parts_sampled(parts, model, vocalized, seed):
    rng = random.Random(seed)
    return [[x for x in (LM.encode(model, w, vocalized=vocalized, sample=True, rng=rng) for w in p) if x] for p in parts]

# ---------------------------------------------------------------- run
def main():
    lex = json.load(open(S + '/lex.json'))['data']
    pairs = [(e['eva'], e['heb']) for e in lex if re.fullmatch(r'[א-ת֑-ׇ]+', e.get('heb') or '')]
    m_voc, _ = LM.train(pairs, vocalized=True)
    m_unv, _ = LM.train(pairs, vocalized=False)

    wf = json.load(open(S + '/wfreq.json'))['data']
    voy = [w['item'] for w in wf for _ in range(w['count'])]
    random.Random(1).shuffle(voy)          # one part; order irrelevant for these metrics
    naibbe = rt.naibbe_parts(C + '/naibbe/nathist_ciphertext.txt')

    wlc_niq = wlc_parts('niq'); wlc_unv = wlc_parts('unv')
    onk_niq = rt.sefaria_parts(C + '/onkelos', vocalized=True)
    mt_unv = rt.sefaria_parts(C + '/mishneh_torah')

    rows = []
    def add(label, parts):
        r = dict(label=label, **metrics(parts)); rows.append(r)
        print(json.dumps(r, ensure_ascii=False), flush=True)

    add('REF Voynich (consensus, /api/lexicon/frequencies)', [voy])
    add('REF Naibbe ciphertext (EVA)', naibbe)
    add('REF WLC Hebrew unvoc (Hebrew letters)', wlc_unv)
    add('REF WLC Hebrew niqqud (Hebrew letters)', wlc_niq)

    add('TABLE WLC niqqud, no qo', enc_parts(wlc_niq, lambda w: T.encode(w)))
    add('TABLE WLC niqqud, qo-prefix', enc_parts(wlc_niq, lambda w: T.encode(w, prefix_qo=True)))
    add('TABLE Onkelos niqqud, qo-prefix', enc_parts(onk_niq, lambda w: T.encode(w, prefix_qo=True)))
    add('TABLE Mishneh Torah unvoc, qo-prefix', enc_parts(mt_unv, lambda w: T.encode(w, vocalized=False, prefix_qo=True)))

    add('LEXICON WLC niqqud, argmax', enc_parts(wlc_niq, lambda w: LM.encode(m_voc, w, vocalized=True)))
    add('LEXICON WLC niqqud, sampled', enc_parts_sampled(wlc_niq, m_voc, True, SEED))
    add('LEXICON Onkelos niqqud, argmax', enc_parts(onk_niq, lambda w: LM.encode(m_voc, w, vocalized=True)))
    add('LEXICON Mishneh Torah unvoc, argmax', enc_parts(mt_unv, lambda w: LM.encode(m_unv, w, vocalized=False)))
    add('LEXICON WLC unvoc, argmax', enc_parts(wlc_unv, lambda w: LM.encode(m_unv, w, vocalized=False)))

    # samples for sanity check
    smp = wlc_niq[0][:12]
    print('SAMPLE Gen 1:1ff')
    for w in smp:
        print(' ', w, '| table:', T.encode(w, prefix_qo=True), '| lexicon:', LM.encode(m_voc, w))
    json.dump(rows, open(S + f'/work/results_seed{SEED}.json', 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
