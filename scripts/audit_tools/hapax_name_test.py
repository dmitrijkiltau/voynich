#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
hapax_name_test.py - OP16 extension: are the hapaxes "name candidates"?

Python port of the app's hapax check (hapax.utils.js, /api/hapax, validation page
"Hapax"): same base reading, same seeded RNG, same canonical orders and sampling,
so the numbers are identical. Change both together; `--compare` checks it.

Base reading: the corpus base (corpus.py, view 'all'; spec scripts/CORPUS.md),
certain tokens only (no '?' flag, no '*'/'?' in the word). A hapax is a type with
exactly one occurrence in the whole corpus (every locus class). Registers: text
lines = running text, label loci = labels; titles, rings and radial text count for
the hapax definition, not for the register comparison. Paragraph-initial = first
certain token of a text line that opens a paragraph (corpus.py paragraph_start).

Predictions:
  1. hapax tokens are over-represented in label loci
  2. ... and at the first token of a paragraph (also without gallows-initial
     words: the large initials are transcribed unevenly)
  3. hapax types are farther from the nearest frequent type (count >= --frequent)
     than same-length non-hapax types, beyond what Markov-2 text of the same size shows
Controls: position shuffle of the same tokens (1 and 2; band 2.5 %-97.5 %) and an
order-2 glyph Markov text with sorted option order (3).
Line positions (no prediction, not part of the verdict): the share at the first token, the last token and in the
middle of running-text lines against the same shuffle (lineFirst, lineLast, lineMid; paragraph starts and
one-token lines count for none of the three).

Neighbour check (--neighbours): is a hapax a variant of its nearest frequent type? Reports, per hapax class,
the share within edit distance 2 of a frequent type and the share whose neighbour is unique (no second frequent
type as close), length-matched against non-hapax types and against Markov-2 text; with --lexicon FILE
(lexicon snapshot) the lexicon hapaxes in running text are split off. This is the rule behind the lexicon
pane's "nearest frequent type" row. Not part of /api/hapax, so --compare does not cover it.

Usage:
  python3 hapax_name_test.py
  python3 hapax_name_test.py --neighbours [--lexicon ../../workfiles/voynich_lexicon.json]
  python3 hapax_name_test.py --shuffles 500 --sample 1000 --seed 42
  python3 hapax_name_test.py --json                      # same keys as /api/hapax
  python3 hapax_name_test.py --compare hapax.json        # saved /api/hapax response; exit 1 on any difference
"""
import argparse, json, math, os, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stolfi  # noqa: E402
import corpus  # noqa: E402

LOCUS_RE = re.compile(r"^([A-Za-z]+)(\d*)\.(\d+)")
GALLOWS_RE = re.compile(r"^(?:cth|ckh|cph|cfh|[ktpf])")
MULTI = ["cth", "ckh", "cph", "cfh", "aiin", "sh", "ch", "ee", "ii", "oo", "ai"]
MASK = 0xFFFFFFFF


def create_rng(seed):
    """mulberry32, bit-identical to createRng() in random-text.utils.js (same as cut.py)."""
    s = seed & MASK

    def imul(a, b):
        return (a * b) & MASK

    def rng():
        nonlocal s
        s = (s + 0x6D2B79F5) & MASK
        t = imul(s ^ (s >> 15), 1 | s)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & MASK) ^ t
        return ((t ^ (t >> 14)) & MASK) / 4294967296

    return rng


def units(word):
    out, i = [], 0
    while i < len(word):
        m = next((u for u in MULTI if word.startswith(u, i)), None)
        out.append(m or word[i])
        i += len(m or word[i])
    return out


def load_base():
    """[(word, register, start, edge)] in corpus order (corpus.py), as buildHapaxCorpus() in the app."""
    out = []
    for loc in corpus.corpus():
        register = ("text" if loc["cls"] == "text" and loc["role"] == "line"
                    else "label" if loc["cls"] == "label" else "other")
        certain = [t["word"] for t in loc["tokens"] if t["word"] and corpus.is_certain(t)]
        opens = register == "text" and bool(loc["tokens"]) and loc["tokens"][0]["paragraph_start"]
        for i, w in enumerate(certain):
            # line position in running text: first / last / mid; None for one-token lines and other registers
            edge = None
            if register == "text" and len(certain) > 1:
                edge = "first" if i == 0 else "last" if i == len(certain) - 1 else "mid"
            out.append((w, register, opens and i == 0, edge))
    return out


def load_corpus():
    """Legacy stream of the 9.16.0 base, kept unchanged because the frozen head_removal_test
    (stream A) reads it; new code uses load_base().

    [(word, register, start, edge)] in canonical order: folios sorted by id, loci in file order.

    Words come from the transcriber layers through stolfi.paragraph_consensus() (like the
    app, which derives the consensus from the transcriptions; the consensus export lacks
    the label loci). Paragraph ends come from the consensus export, which marks them for
    the P loci.
    """
    konsens, _bad = stolfi.load_konsens()
    folios = sorted({stolfi.folio_id_of(path) for path in stolfi.corpus_files()})
    out = []
    for folio in folios:
        prev_ended = False
        for rest, variants in stolfi.folio_locus_texts(folio).items():
            m = LOCUS_RE.match(rest)
            if not m:
                continue
            kind, line = m.group(1), int(m.group(3))
            register = "text" if kind == "P" else "label" if kind == "L" else "other"
            certain = [w for w, uncertain in stolfi.paragraph_consensus(variants)
                       if w and not uncertain and not re.search(r"[*?]", w)]
            opens = register == "text" and (line == 1 or prev_ended)
            for i, w in enumerate(certain):
                # line position in running text: first / last / mid; None for one-token lines and other registers
                edge = None
                if register == "text" and len(certain) > 1:
                    edge = "first" if i == 0 else "last" if i == len(certain) - 1 else "mid"
                out.append((w, register, opens and i == 0, edge))
            if register == "text":
                toks = konsens.get(f"{folio}.{rest}", [])
                prev_ended = bool(toks) and toks[-1]["end"] == "="
    return out


def lev(a, b, cap):
    """Levenshtein distance, capped: the true distance, or cap when it is cap or more."""
    if a == b:
        return 0
    if abs(len(a) - len(b)) >= cap:
        return cap
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i] + [0] * len(b)
        best = i
        for j, cb in enumerate(b, 1):
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb))
            if cur[j] < best:
                best = cur[j]
        if best >= cap:
            return cap
        prev = cur
    return min(prev[-1], cap)


def nearest(word, frequent, cap):
    best = cap
    for f in frequent:
        if f == word:
            continue
        d = lev(word, f, best)
        if d < best:
            best = d
        if best == 1:
            break
    return best


def sample(pool, n, rng):
    """Partial Fisher-Yates, same draw order as seededSample in cut.utils.js."""
    arr = list(pool)
    take = min(n, len(arr))
    for i in range(take):
        j = i + int(rng() * (len(arr) - i))
        arr[i], arr[j] = arr[j], arr[i]
    return arr[:take]


def markov_text(words, n, rng):
    counts = defaultdict(Counter)
    for w in words:
        seq = ["^", "^"] + units(w) + ["$"]
        for i in range(2, len(seq)):
            counts[(seq[i - 2], seq[i - 1])][seq[i]] += 1
    model = {k: [(u, c[u]) for u in sorted(c)] for k, c in counts.items()}
    out = []
    while len(out) < n:
        a = b = "^"
        word = ""
        for _ in range(16):
            opts = model[(a, b)]
            total = sum(w for _, w in opts)
            r = rng() * total
            pick = opts[-1][0]
            for u, w in opts:
                r -= w
                if r < 0:
                    pick = u
                    break
            if pick == "$":
                break
            word += pick
            a, b = b, pick
        if word:
            out.append(word)
    return out


def distance_gap(hapax_types, other_types, frequent, size, seed, cap):
    rng = create_rng(seed)
    by_len = defaultdict(list)
    for t in other_types:
        by_len[len(t)].append(t)
    sh = so = 0
    n = 0
    for h in sample(hapax_types, size, rng):
        pool = by_len.get(len(h))
        if not pool:
            continue
        sh += nearest(h, frequent, cap)
        so += nearest(pool[int(rng() * len(pool))], frequent, cap)
        n += 1
    return {"hapax": sh / n if n else float("nan"), "other": so / n if n else float("nan"), "n": n}


def register_shares(positions, words, hapax):
    c = {"label": [0, 0], "text": [0, 0], "start": [0, 0], "other": [0, 0], "lineFirst": [0, 0], "lineLast": [0, 0], "lineMid": [0, 0]}
    edge_group = {"first": c["lineFirst"], "last": c["lineLast"], "mid": c["lineMid"]}
    for (_w, register, start, edge), w in zip(positions, words):
        hit = 1 if w in hapax else 0
        g = c["label"] if register == "label" else c["start"] if start else c["other"]
        g[0] += 1
        g[1] += hit
        if register == "text":
            c["text"][0] += 1
            c["text"][1] += hit
        if register == "text" and not start and edge:
            e = edge_group[edge]
            e[0] += 1
            e[1] += hit
    share = lambda p: p[1] / p[0] if p[0] else float("nan")
    return {"label": share(c["label"]), "text": share(c["text"]), "start": share(c["start"]), "otherText": share(c["other"]),
            "lineFirst": share(c["lineFirst"]), "lineLast": share(c["lineLast"]), "lineMid": share(c["lineMid"])}


def analyze(p):
    corpus_tokens = load_base()
    words = [t[0] for t in corpus_tokens]
    counts = Counter(words)
    hapax = {w for w, n in counts.items() if n == 1}
    positions = [t for t in corpus_tokens if t[1] != "other"]
    pos_words = [t[0] for t in positions]
    observed = register_shares(positions, pos_words, hapax)

    rng = create_rng(p["seed"])
    perm = pos_words[:]
    sims = []
    for _ in range(p["shuffles"]):
        for i in range(len(perm) - 1, 0, -1):
            j = int(rng() * (i + 1))
            perm[i], perm[j] = perm[j], perm[i]
        sims.append(register_shares(positions, perm, hapax))

    def band(field):
        v = sorted(s[field] for s in sims)
        return {"lo": v[int(len(v) * 0.025)], "mean": sum(v) / len(v), "hi": v[math.ceil(len(v) * 0.975) - 1]}

    bands = {f: band(f) for f in ("label", "text", "start", "otherText", "lineFirst", "lineLast", "lineMid")}

    plain = lambda w: not GALLOWS_RE.match(w)
    start_plain = [t for t in positions if t[2] and plain(t[0])]
    base_plain = [t for t in positions if t[1] == "text" and not t[2] and plain(t[0])]
    p_base = sum(1 for t in base_plain if t[0] in hapax) / len(base_plain)
    start_plain_share = sum(1 for t in start_plain if t[0] in hapax) / len(start_plain)
    upper = p_base + 1.96 * math.sqrt(p_base * (1 - p_base) / len(start_plain))

    frequent = sorted(w for w, n in counts.items() if n >= p["frequent"])
    hapax_types = sorted(hapax)
    other_types = sorted(w for w, n in counts.items() if 1 < n < p["frequent"])
    real = distance_gap(hapax_types, other_types, frequent, p["sample"], p["seed"] + 1, p["cap"])

    control = markov_text(words, len(words), create_rng(p["seed"] + 2))
    cc = Counter(control)
    c_hapax = sorted(w for w, n in cc.items() if n == 1)
    c_other = sorted(w for w, n in cc.items() if 1 < n < p["frequent"])
    c_freq = sorted(w for w, n in cc.items() if n >= p["frequent"])
    ctrl = distance_gap(c_hapax, c_other, c_freq, p["sample"], p["seed"] + 3, p["cap"])
    ctrl["hapaxShare"] = len(c_hapax) / len(cc)

    holds = {
        "labels": observed["label"] > bands["label"]["hi"],
        "starts": observed["start"] > bands["start"]["hi"],
        "startsPlain": start_plain_share > upper,
        "form": (real["hapax"] - real["other"]) >= p["minGap"]
        and (real["hapax"] - real["other"]) > (ctrl["hapax"] - ctrl["other"]) + p["minGapOverControl"],
    }
    verdict = "form" if holds["form"] else "names" if (holds["labels"] or holds["starts"]) else "none"
    return {
        "params": p,
        "totals": {
            "tokens": len(corpus_tokens),
            "registerTokens": len(positions),
            "labelTokens": sum(1 for t in positions if t[1] == "label"),
            "textTokens": sum(1 for t in positions if t[1] == "text"),
            "startTokens": sum(1 for t in positions if t[2]),
            "lineFirstTokens": sum(1 for t in positions if t[1] == "text" and not t[2] and t[3] == "first"),
            "lineLastTokens": sum(1 for t in positions if t[1] == "text" and not t[2] and t[3] == "last"),
            "lineMidTokens": sum(1 for t in positions if t[1] == "text" and not t[2] and t[3] == "mid"),
            "startPlainTokens": len(start_plain),
            "types": len(counts),
            "hapaxTypes": len(hapax),
            "hapaxShare": len(hapax) / len(counts),
            "frequentTypes": len(frequent),
        },
        "observed": {**observed, "startPlain": start_plain_share},
        "bands": bands,
        "plain": {"baseline": p_base, "upper": upper, "n": len(start_plain)},
        "distance": {"real": real, "control": ctrl},
        "holds": holds,
        "verdict": verdict,
    }


def neighbour(word, frequent, cap=3):
    """(distance capped at cap, unique): nearest frequent type and whether no other is as close."""
    best, ties = cap, 0
    for f in frequent:
        if f == word:
            continue
        d = lev(word, f, best + 1)
        if d < best:
            best, ties = d, 1
        elif d == best and best < cap:
            ties += 1
    return best, ties == 1


def neighbour_shares(words, frequent_min, lexicon=None, classes=None):
    """Within-2 share of hapaxes, of same-length non-hapaxes (length-weighted like the hapaxes), and the unique-neighbour share."""
    counts = Counter(words)
    frequent = sorted(w for w, n in counts.items() if n >= frequent_min)
    near = {w: neighbour(w, frequent) for w, n in counts.items() if n < frequent_min}
    hapax = [w for w, n in counts.items() if n == 1]
    others = defaultdict(list)
    for w, n in counts.items():
        if 1 < n < frequent_min:
            others[min(len(w), 9)].append(w)
    within = lambda ws: sum(1 for w in ws if near[w][0] <= 2) / len(ws)
    weighted = 0.0
    for L, k in Counter(min(len(w), 9) for w in hapax).items():
        if others[L]:
            weighted += k * within(others[L])
    out = {"n": len(hapax), "within2": within(hapax), "sameLengthWithin2": weighted / len(hapax),
           "unique2": sum(1 for w in hapax if near[w][0] <= 2 and near[w][1]) / len(hapax)}
    if classes is not None:
        for name, pick in classes.items():
            ws = [w for w in hapax if pick(w)]
            if ws:
                out[name] = {"n": len(ws), "within2": within(ws), "unique2": sum(1 for w in ws if near[w][0] <= 2 and near[w][1]) / len(ws)}
    return out


def report_neighbours(p, lexicon_path):
    corpus_tokens = load_base()
    words = [t[0] for t in corpus_tokens]
    counts = Counter(words)
    cls = {w: ("name" if r == "label" or s else "variant" if r == "text" else "other") for w, r, s, _e in corpus_tokens if counts[w] == 1}
    classes = {"name": lambda w: cls[w] == "name", "variant": lambda w: cls[w] == "variant"}
    if lexicon_path:
        import lexicon_source
        lex = {e["eva"] for e in lexicon_source.load(lexicon_path)["entries"]}
        classes["variant, lexicon"] = lambda w: cls[w] == "variant" and w in lex
        classes["variant, not in lexicon"] = lambda w: cls[w] == "variant" and w not in lex
    rows = [("manuscript", neighbour_shares(words, p["frequent"], classes=classes))]
    for k in range(3):
        rows.append((f"Markov-2 (seed {p['seed'] + 2 + k})", neighbour_shares(markov_text(words, len(words), create_rng(p["seed"] + 2 + k)), p["frequent"])))
    print(f"Nearest frequent type (count >= {p['frequent']}); share of hapax types within edit distance 2, unique neighbour at distance <= 2")
    print(f"{'':28}{'hapaxes':>9}{'within 2':>10}{'same-len non-hapax':>20}{'unique <= 2':>13}")
    for name, r in rows:
        print(f"{name:28}{r['n']:>9}{r['within2']:>10.3f}{r['sameLengthWithin2']:>20.3f}{r['unique2']:>13.3f}")
    for name in classes:
        r = rows[0][1].get(name)
        if r:
            print(f"  {name:26}{r['n']:>9}{r['within2']:>10.3f}{'':>20}{r['unique2']:>13.3f}")


def flatten(d, prefix=""):
    out = {}
    for k, v in d.items():
        key = f"{prefix}{k}"
        if isinstance(v, dict):
            out.update(flatten(v, key + "."))
        else:
            out[key] = v
    return out


def compare(mine, app):
    a, b = flatten({k: v for k, v in mine.items() if k != "params"}), flatten({k: v for k, v in app.items() if k in mine and k != "params"})
    bad = []
    for key in sorted(a):
        x, y = a[key], b.get(key)
        same = (abs(x - y) < 1e-9) if isinstance(x, float) and isinstance(y, (int, float)) else x == y
        if not same:
            bad.append((key, x, y))
    return bad


def report(r):
    t, o, b, d = r["totals"], r["observed"], r["bands"], r["distance"]
    print(f"Base reading: majority consensus, certain tokens: {t['tokens']} tokens, {t['types']} types, "
          f"{t['hapaxTypes']} hapax types ({t['hapaxShare']:.3f})")
    print(f"Register positions: {t['labelTokens']} label, {t['textTokens']} text, {t['startTokens']} paragraph-initial "
          f"({t['startPlainTokens']} without gallows-initial word)")
    print("\nPredictions 1 and 2 (share of tokens that are corpus hapaxes; shuffle band 2.5 %-97.5 %)")
    print(f"{'':36}{'observed':>10}{'shuffle mean':>14}{'band':>20}")
    rows = [("label loci", "label"), ("running text (all)", "text"), ("paragraph-initial token", "start"), ("running text (other)", "otherText"),
            ("  line start (not paragraph)", "lineFirst"), ("  line end", "lineLast"), ("  line middle", "lineMid")]
    for name, f in rows:
        print(f"{name:36}{o[f]:>10.3f}{b[f]['mean']:>14.3f}   {b[f]['lo']:.3f} - {b[f]['hi']:.3f}")
    pl = r["plain"]
    print(f"{'paragraph-initial, no gallows start':36}{o['startPlain']:>10.3f}   baseline {pl['baseline']:.3f}, upper {pl['upper']:.3f} (n={pl['n']})")
    print(f"\nPrediction 3 (edit distance to the nearest frequent type, capped at {r['params']['cap']})")
    print(f"  real:             hapax {d['real']['hapax']:.2f} vs same-length non-hapax {d['real']['other']:.2f} (n={d['real']['n']})")
    print(f"  Markov-2 control: hapax {d['control']['hapax']:.2f} vs same-length non-hapax {d['control']['other']:.2f} "
          f"(n={d['control']['n']}, hapax share {d['control']['hapaxShare']:.3f})")
    h = r["holds"]
    print("\nVerdict")
    print(f"  1 labels over-represented: {'yes' if h['labels'] else 'no'}")
    print(f"  2 paragraph openers over-represented: {'yes' if h['starts'] else 'no'}"
          f" (without gallows-initial words: {'yes' if h['startsPlain'] else 'no'})")
    print(f"  3 hapaxes farther from frequent types than non-hapaxes, beyond the control: {'yes' if h['form'] else 'no'}")
    print({"names": "  -> position effect without form effect: labels/openers are plausibly names, the rest variants.",
           "form": "  -> hapaxes differ in form from frequent types: not simply variants of frequent words.",
           "none": "  -> no position effect and no form effect: the name hypothesis finds no support in this data."}[r["verdict"]])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--shuffles", type=int, default=200)
    ap.add_argument("--frequent", type=int, default=10, help="min count of a 'frequent' type")
    ap.add_argument("--sample", type=int, default=600, help="hapax types sampled for the distance test")
    ap.add_argument("--cap", type=int, default=4)
    ap.add_argument("--neighbours", action="store_true", help="variant check: nearest frequent type, see the module docstring")
    ap.add_argument("--lexicon", metavar="FILE", help="lexicon snapshot for --neighbours")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--compare", metavar="FILE", help="saved /api/hapax response; runs with its parameters")
    args = ap.parse_args()

    params = {"seed": args.seed, "shuffles": args.shuffles, "frequent": args.frequent, "sample": args.sample,
              "cap": args.cap, "minGap": 0.3, "minGapOverControl": 0.15}
    if args.neighbours:
        report_neighbours(params, args.lexicon)
        return
    app = None
    if args.compare:
        with open(args.compare, encoding="utf-8") as fh:
            app = json.load(fh)
        params.update({k: v for k, v in app["params"].items() if k in params})

    result = analyze(params)
    if app is not None:
        bad = compare(result, app)
        print(f"Compared {len(flatten({k: v for k, v in result.items() if k != 'params'}))} values with the app response.")
        for key, mine, theirs in bad:
            print(f"  DIFF {key}: python {mine} vs app {theirs}")
        print("Identical." if not bad else f"{len(bad)} differences.")
        sys.exit(1 if bad else 0)
    if args.json:
        print(json.dumps(result, indent=1))
    else:
        report(result)


if __name__ == "__main__":
    main()
