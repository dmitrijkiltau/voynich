#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
inventory_consistency.py — OP14-Konsistenzwächter (v9.9.3).

Gleicht cut.pys EIGENSTÄNDIGES Python-Präfixinventar gegen die Svelte-App ab.
cut.py ist ein unabhängiger Prüfer mit separat gepflegtem Inventar; dieser Test
macht Divergenz LAUT sichtbar, statt sie (wie beim früheren cut.py-Drift) still
zu übersehen.

Vergleichsbasis — bewusst NICHT "Top-Score gegen App-Segmentierung":
  cut.py ist ein rankendes Enumerationswerkzeug, /api/gibberish/analyze ein
  binärer Segmentierer + Validitätsprüfer. Verglichen wird daher, ob cut.py die
  von der App gefundene Lesart (prefixes + root) ÜBERHAUPT enumeriert — nicht,
  welche Lesart am höchsten punktet. Fälle mit nicht-lexikalischer App-Wurzel
  werden als BENIGN klassifiziert (strukturelle Übereinstimmung; cut.py kann eine
  nicht-lexikalische Wurzel nicht scoren — das ist die legitime Scoring-vs-
  Validitäts-Differenz, kein Fehler).

Klassen:
  AGREE      App-Lesart wird von cut.py enumeriert (prefixes+root deckungsgleich)
  BENIGN     App valid, aber App-Wurzel nicht im Lexikon -> kein scorebarer Kand.;
             ODER App invalid und cut.py enumeriert die Lesart korrekt nicht
  DIVERGENCE App valid MIT lexikalischer Wurzel, aber cut.py enumeriert sie nicht
             -> echte Lücke, muss untersucht werden

Nutzung:
  python3 inventory_consistency.py                # Golden-Wörter + Korpusstichprobe
  python3 inventory_consistency.py --n 120        # Stichprobengröße
  python3 inventory_consistency.py --cut PATH     # cut.py-Pfad
  python3 inventory_consistency.py --lexicon SRC  # Lexikon-URL oder gespeicherte JSON-Antwort
Exit-Code 1, sobald mindestens eine DIVERGENCE auftritt (CI-Gate).
"""
import os, sys, json, time, argparse, importlib.util, urllib.request, urllib.parse
from collections import Counter
from pathlib import Path
import lexicon_source

API = "https://voynich.kiltau.com/api/gibberish/analyze"

GOLDEN = [
    # gemischte R41+Verbal-Ketten (OP14-Divergenzkern)
    "otochor", "otchedy", "olkeedy", "toldy", "tochedy", "otal", "otol",
    # reine R41-Ketten / abgeleitete qok-/qod-
    "qokchedy", "qodaiin", "qodar", "lkeedy", "okeedy", "lkchedy",
    # Wrapper / d-außen
    "opchedy", "ofchedy", "opdaiin", "oldaiin",
    # nicht-lexikalische Wurzeln (erwartet BENIGN) + Doppelbesetzung
    "otedy", "qotedy", "oytedy", "lcheedy", "qodeedy", "lldy",
]


def load_cut(cut_path, lex_source):
    # cut.py imports lexicon_source from its own directory
    sys.path.insert(0, str(Path(cut_path).resolve().parent))
    spec = importlib.util.spec_from_file_location("cut_mod", cut_path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    lexicon = lexicon_source.load(lex_source)
    idx, dyn = m.load_lexicon(lexicon)
    al = lexicon['aliases']
    pref = sorted(set(m._BASE_PREFIXES) | dyn, key=len, reverse=True)
    suf = sorted(m._KNOWN_SUFFIXES, key=len, reverse=True)
    return m, idx, al, pref, suf


def app_segment(word):
    url = f"{API}?word={urllib.parse.quote(word)}"
    with urllib.request.urlopen(url, timeout=20) as r:
        d = json.load(r)["word"]
    return d["prefixes"], d["root"], bool(d["r41"]["valid"]), bool(d["inLexicon"])


def root_scorable(root, idx, al):
    """Ist die Wurzel für cut.py überhaupt scorebar (direkt oder via Alias)?"""
    return root in idx or (al.get(root) in idx if root in al else False)


def cut_enumerates(m, idx, al, pref, suf, token, app_prefixes, app_root):
    """Enthält cut.pys Kandidatenmenge eine Lesart mit genau (app_prefixes, app_root)?"""
    cands = m.generate_candidates(token, idx, pref, suf, al)
    tgt_pref = list(app_prefixes)
    for c in cands:
        cp = c["prefix"].split("-") if c["prefix"] else []
        if cp == tgt_pref and c["root"] == app_root:
            return True, len(cands)
    # Sonderfall: App liefert Ganzwort (prefixes=[]) und cut.py hat den Direkt-
    # kandidaten (root == token) — deckungsgleich.
    if not tgt_pref and app_root == token:
        for c in cands:
            if not c["prefix"] and c["root"] == token:
                return True, len(cands)
    return False, len(cands)


def classify(m, idx, al, pref, suf, token):
    ap, ar, avalid, ainlex = app_segment(token)
    enum, ncand = cut_enumerates(m, idx, al, pref, suf, token, ap, ar)
    scorable = root_scorable(ar, idx, al) or ainlex
    if enum:
        return "AGREE", (ap, ar, avalid, ncand)
    if not avalid:
        return "BENIGN", (ap, ar, avalid, ncand)   # App verwirft; cut.py enumeriert sie korrekt nicht
    if not scorable:
        return "BENIGN", (ap, ar, avalid, ncand)   # nicht-lexikalische Wurzel: nicht scorebar
    return "DIVERGENCE", (ap, ar, avalid, ncand)   # lexikalische Wurzel, aber nicht enumeriert


def corpus_sample(n):
    try:
        import stolfi
    except ImportError:
        return []
    tf = Counter()
    for path in stolfi.corpus_files():
        for _, _, tr, text in stolfi.iter_locus_lines(path):
            if tr == "H":
                for t in stolfi.tokenize(text):
                    if stolfi.is_certain(t):
                        tf[t] += 1
    return [t for t, _ in tf.most_common(n)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=80, help="Korpusstichprobe (häufigste Types)")
    ap.add_argument("--cut", default=os.environ.get("VOYNICH_CUT", "cut.py"))
    lexicon_source.add_argument(ap)
    ap.add_argument("--delay", type=float, default=0.05)
    a = ap.parse_args()

    m, idx, al, pref, suf = load_cut(a.cut, a.lexicon)
    words = list(dict.fromkeys(GOLDEN + corpus_sample(a.n)))
    print(f"[Konsistenz] cut.py={a.cut}  Lexikon={len(idx)} Einträge  |  {len(words)} Wörter (Golden+Top{a.n})\n")

    counts = Counter()
    divergences = []
    for w in words:
        try:
            cls, (apx, ar, av, nc) = classify(m, idx, al, pref, suf, w)
        except Exception as e:
            counts["ERROR"] += 1
            print(f"  ERROR {w}: {e}")
            continue
        counts[cls] += 1
        if cls == "DIVERGENCE":
            divergences.append((w, apx, ar, av, nc))
        time.sleep(a.delay)

    total = sum(counts[c] for c in ("AGREE", "BENIGN", "DIVERGENCE"))
    print("=== ERGEBNIS ===")
    print(f"  Wörter geprüft : {total}")
    print(f"  AGREE          : {counts['AGREE']}")
    print(f"  BENIGN         : {counts['BENIGN']}   (App-Validität ohne lexikalische Wurzel / korrekt verworfen)")
    print(f"  DIVERGENCE     : {counts['DIVERGENCE']}")
    if counts["ERROR"]:
        print(f"  ERROR          : {counts['ERROR']}")
    if divergences:
        print("\n  Echte Divergenzen (App valid + lexikalische Wurzel, von cut.py NICHT enumeriert):")
        for w, apx, ar, av, nc in divergences:
            print(f"    {w:14s} App: {apx}+{ar!r} valid={av}  | cut.py Kandidaten={nc}")
    else:
        print("\n  Keine echten Divergenzen: überall dort, wo die App eine Lesart mit")
        print("  lexikalischer Wurzel validiert, enumeriert cut.py dieselbe Lesart.")

    sys.exit(1 if counts["DIVERGENCE"] else 0)


if __name__ == "__main__":
    main()
