#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
hapax_by_transcriptor.py - OP16 step 1: hapax share per transcriber layer.

Model-independent. For every transcriber layer (H, C, F, U, V, K, ...) the share
of word types that occur exactly once is counted, using only certain tokens
(no '*' or '?' in the token) and only the text lines of the corpus base
(corpus.py) unless --all-loci is given. Currier languages A and B are reported
separately (folio metadata from voynich_folios.json), each at its full size and at a fixed token count,
because the hapax share grows with shrinking samples: --fixed N draws N tokens
without replacement, --samples K times, with --seed, and reports the mean and
the standard deviation.

Reads the collective files (voynich_layers_*.tsv) through stolfi.py; the
consensus row comes from the corpus base (corpus.py, spec scripts/CORPUS.md).

Usage:
  python3 hapax_by_transcriptor.py                     # full size + fixed 10,000 tokens, A/B separate
  python3 hapax_by_transcriptor.py --fixed 5000 --samples 20 --seed 42
  python3 hapax_by_transcriptor.py --min-tokens 2000   # drop layers with fewer certain tokens
  python3 hapax_by_transcriptor.py --tsv
"""
import argparse, json, os, random, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stolfi  # noqa: E402
import corpus  # noqa: E402


def load_language_classes():
    """folio -> 'A' | 'B' | ... from the folio metadata of the corpus base."""
    try:
        return corpus.language_classes()
    except FileNotFoundError as exc:
        sys.stderr.write(f"[warn] folio metadata not found ({exc}): no A/B split\n")
        return {}


def collect(all_loci):
    """(transcriptor, lang) -> list of certain tokens in corpus order."""
    langs = load_language_classes()
    text_lines = None if all_loci else corpus.text_line_keys()
    tokens = defaultdict(list)
    for path in stolfi.corpus_files():
        for folio, locus, tr, text in stolfi.iter_locus_lines(path):
            if text_lines is not None and (folio, locus) not in text_lines:
                continue
            lang = langs.get(folio) or langs.get(stolfi.folio_id_of(path)) or "?"
            for tok in stolfi.tokenize(text):
                if stolfi.is_certain(tok):
                    tokens[(tr, lang)].append(tok)
    return tokens


def consensus_tokens(all_loci):
    """Certain, citable consensus tokens of the corpus base (text lines, or every locus), by language."""
    langs = load_language_classes()
    out = defaultdict(list)
    for loc in corpus.load("all" if all_loci else "text"):
        if not all_loci and loc["role"] != "line":
            continue
        lang = langs.get(loc["folio"]) or "?"
        for t in loc["tokens"]:
            if t["citable"] and corpus.is_certain(t):
                out[("konsens", lang)].append(t["word"])
    return out


def hapax_share(toks):
    c = Counter(toks)
    return (sum(1 for n in c.values() if n == 1) / len(c)) if c else float("nan"), len(c)


def fixed_share(toks, n, samples, rng):
    if len(toks) < n:
        return float("nan"), float("nan")
    vals = []
    for _ in range(samples):
        vals.append(hapax_share(rng.sample(toks, n))[0])
    mean = sum(vals) / len(vals)
    sd = (sum((v - mean) ** 2 for v in vals) / len(vals)) ** 0.5
    return mean, sd


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--fixed", type=int, default=10000, help="tokens per fixed-size sample (default 10000)")
    ap.add_argument("--samples", type=int, default=20, help="samples per fixed-size estimate (default 20)")
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--min-tokens", type=int, default=1000, help="skip layers with fewer certain tokens")
    ap.add_argument("--all-loci", action="store_true", help="include labels and marginalia (default: P loci only)")
    ap.add_argument("--tsv", action="store_true")
    args = ap.parse_args()

    rng = random.Random(args.seed)
    tokens = collect(args.all_loci)
    tokens.update(consensus_tokens(args.all_loci))

    by_tr = defaultdict(lambda: defaultdict(list))
    for (tr, lang), toks in tokens.items():
        by_tr[tr][lang].extend(toks)
        by_tr[tr]["A+B"].extend(toks)

    rows = []
    for tr in sorted(by_tr, key=lambda t: (t == "konsens", t)):
        for lang in ("A+B", "A", "B"):
            toks = by_tr[tr].get(lang, [])
            if len(toks) < args.min_tokens:
                continue
            share, types = hapax_share(toks)
            fmean, fsd = fixed_share(toks, args.fixed, args.samples, rng)
            rows.append((tr, lang, len(toks), types, share, fmean, fsd))

    hdr = ("layer", "lang", "tokens", "types", "hapax_share", f"hapax_fixed_{args.fixed}", "sd")
    if args.tsv:
        print("\t".join(hdr))
        for r in rows:
            print("\t".join(str(x) if not isinstance(x, float) else f"{x:.3f}" for x in r))
        return
    print(f"OP16 step 1: hapax share per transcriber layer (certain tokens, "
          f"{'all loci' if args.all_loci else 'P loci'}; fixed {args.fixed} tokens × {args.samples} samples, seed {args.seed})")
    print(f"{'layer':8}{'lang':6}{'tokens':>8}{'types':>8}{'hapax':>8}{'fixed':>8}{'sd':>7}")
    for tr, lang, n, types, share, fmean, fsd in rows:
        fixed = f"{fmean:.3f}" if fmean == fmean else "  –"
        sd = f"{fsd:.3f}" if fsd == fsd else "  –"
        print(f"{tr:8}{lang:6}{n:>8}{types:>8}{share:>8.3f}{fixed:>8}{sd:>7}")


if __name__ == "__main__":
    main()
