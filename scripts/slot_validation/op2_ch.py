#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_ch.py - OP2 follow-up: is root-initial ch- a morpheme, a phonotactic
constraint, or an artefact of my own stripping asymmetry?

CONFOUND FIRST. In step 2 ch/sh were never stripped (they are not in
morphology.py's _CHAIN_STRIP), while o/d/l/k/t/y/q always are. So a root-initial
ch is preserved by construction, whereas a root-initial o is systematically
removed. "ch is 82% root-initial" is therefore partly guaranteed by the
method and cannot on its own carry the residual-anomaly claim.

Test 0 quantifies that confound. Tests A-D then decide the morpheme question
on grounds that are independent of it:

  A  line-position binding   - a Randallograph (OP-A) like p- is line-bound
  B  bare-counterpart test   - a prefix leaves an attested bare stem
                               (the pokeey/okeey pattern from the R41 audit)
  C  slot ordering           - a prefix combines with R41 shells in one order
  D  sh-parallelism          - sh- is already treated as a shell outside R41;
                               if ch- matches it on A-C, parallel treatment
                               is warranted
"""
import re, sys, os, json
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import op2_slots as S
import morphology as M
from op2_strip import strip_prefix, strip_suffix, MIN_ROOT_GLYPHS

ALPHA = re.compile(r"^[a-z]+$")
PROBES = ["ch", "sh", "p", "q", "o", "t", "y", "d", "k", "l", "s"]


def load():
    """(token, line_initial) plus type counts. H layer, paragraph loci; with --consensus the
    text lines of the corpus base (corpus.py, spec scripts/CORPUS.md)."""
    if "--consensus" in sys.argv:
        import corpus
        return [(t["word"], t["line_start"]) for l in corpus.load("text") if l["role"] == "line"
                for t in l["tokens"] if corpus.is_certain(t) and ALPHA.match(t["word"])]
    rows = []
    import stolfi
    for path in stolfi.corpus_files():
        try:
            fol = stolfi.folio_id_of(path)
            for locus, tr, tok, pos in stolfi.folio_tokens(fol, "H", "P"):
                t = tok.lower()
                if stolfi.is_certain(t) and ALPHA.match(t):
                    rows.append((t, pos == 1))
        except Exception:
            continue
    return rows


def main():
    rows = load()
    toks = [t for t, _ in rows]
    types = Counter(toks)
    N = len(toks)
    base_li = sum(1 for _t, li in rows if li) / N
    print(f"# OP2 — Statusfrage ch-: Morphem oder Artefakt?")
    print(f"Token: {N} · Typen: {len(types)} · Zeileninitial-Baseline: {base_li*100:.1f}%\n")

    # ---------- Test 0: the stripping confound ----------
    print("## Test 0 — Confound der eigenen Methode")
    segs = [(t, S.segment(t)) for t in set(toks)]
    strippable = set()
    print("  strippbare Glyphen (_CHAIN_STRIP):", " ".join(sorted(M._CHAIN_STRIP)))
    print("  NICHT strippbar, aber im Glyphinventar: ",
          " ".join(sorted(set(S.GLYPH_ORDER) - set(M._CHAIN_STRIP))))
    # how often is a root-initial glyph one that COULD have been stripped?
    root_ini = Counter()
    for t in toks:
        _c, rest = strip_prefix(t)
        _s, root = strip_suffix(rest)
        r = S.segment(root)
        if r and len(r) >= 3:
            root_ini[r[0]] += 1
    tot = sum(root_ini.values())
    strip_share = sum(v for g, v in root_ini.items() if g in M._CHAIN_STRIP) / tot
    print(f"  Wurzelinitiale Glyphen gesamt: {tot}")
    print(f"  davon prinzipiell strippbar: {strip_share*100:.1f}%  "
          f"(ch+sh allein: {(root_ini['ch']+root_ini['sh'])/tot*100:.1f}%)")
    print("  -> Die hohe Wurzelinitial-Quote von ch/sh ist methodisch mitbedingt.\n")

    # ---------- Test A: line position ----------
    print("## Test A — Zeilenpositionsbindung (OP-A-Kriterium)")
    print(f"{'Präfix':<8}{'Token':>8}{'zeilenini%':>12}{'Faktor':>9}")
    print("-" * 37)
    for p in PROBES:
        sub = [(t, li) for t, li in rows if t.startswith(p) and len(t) > len(p)]
        if len(sub) < 100:
            continue
        li = sum(1 for _t, x in sub if x) / len(sub)
        print(f"{p:<8}{len(sub):>8}{li*100:>12.1f}{li/base_li:>9.2f}")
    print()

    # ---------- Test B: bare counterpart ----------
    print("## Test B — Nacktes Gegenstück (Präfix-Kriterium)")
    print("Für Typen pX mit Frequenz >= 5: existiert X eigenständig als Typ?")
    print(f"{'Präfix':<8}{'Typen pX':>10}{'mit X':>8}{'Quote%':>9}{'Med. X/pX':>11}")
    print("-" * 46)
    resB = {}
    for p in PROBES:
        cand = [(w, c) for w, c in types.items()
                if w.startswith(p) and len(w) > len(p) + 1 and c >= 5]
        if len(cand) < 15:
            continue
        hits, ratios = 0, []
        for w, c in cand:
            bare = w[len(p):]
            if types.get(bare, 0) > 0:
                hits += 1
                ratios.append(types[bare] / c)
        ratios.sort()
        med = ratios[len(ratios) // 2] if ratios else 0
        resB[p] = (len(cand), hits, hits / len(cand), med)
        print(f"{p:<8}{len(cand):>10}{hits:>8}{hits/len(cand)*100:>9.1f}{med:>11.2f}")
    print()

    # ---------- Test C: slot ordering ----------
    print("## Test C — Reihenfolge gegen die R41-Schalen")
    shells = ["qo", "o", "l", "k", "d", "op", "of"]
    print(f"{'Probe':<8}{'Schale VOR Probe':>18}{'Probe VOR Schale':>18}{'Verhältnis':>12}")
    print("-" * 56)
    for p in ("ch", "sh"):
        before = sum(c for w, c in types.items()
                     if any(w.startswith(s + p) for s in shells))
        after = sum(c for w, c in types.items()
                    if any(w.startswith(p + s) for s in shells))
        r = f"{before/after:.1f}:1" if after else f"{before}:0"
        print(f"{p:<8}{before:>18}{after:>18}{r:>12}")
    print("  (Ein echtes Präfix steht INNEN: Schale-vor-Probe muss dominieren.)")
    print()

    # ---------- Test D: what follows ch- ----------
    print("## Test D — Verteilung des Rests nach Abtrennung")
    print("Wenn ch-/sh- Präfixe sind, sollten ihre Reste dieselbe Wurzelmenge treffen.")
    def rests(p):
        return Counter({w[len(p):]: c for w, c in types.items()
                        if w.startswith(p) and len(w) > len(p) + 1})
    rc, rs = rests("ch"), rests("sh")
    common = set(rc) & set(rs)
    print(f"  Reste nach ch-: {len(rc)} Typen · nach sh-: {len(rs)} Typen")
    print(f"  gemeinsame Reste: {len(common)} "
          f"({len(common)/min(len(rc), len(rs))*100:.1f}% der kleineren Menge)")
    top = sorted(common, key=lambda x: -(rc[x] + rs[x]))[:12]
    print("  häufigste gemeinsame Reste:", ", ".join(top))
    # control: same overlap for two unrelated prefixes
    for a, b in (("o", "qo"), ("t", "k"), ("ch", "o")):
        ra, rb = rests(a), rests(b)
        cm = set(ra) & set(rb)
        print(f"  Kontrolle {a}-/{b}-: {len(cm)} gemeinsam "
              f"({len(cm)/min(len(ra), len(rb))*100:.1f}%)")

    # The published result is the H-layer run; a consensus run writes beside it.
    json.dump({"baseline_line_initial": base_li, "testB": resB},
              open("op2_ch_consensus.json" if "--consensus" in sys.argv else "op2_ch.json", "w"),
              ensure_ascii=False, indent=1)
    print("\n-> op2_ch.json")


if __name__ == "__main__":
    main()
