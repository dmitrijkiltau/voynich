# Voynich-Audit-Tools (v1.0)
 
Python-Skripte für die wiederkehrenden Schritte des Folio-Audit-Schemas
(Token-Extraktion, Korpus-Grep, R43-Konsens, Phantom-/Erstbeleg-Audit).
Korpusbasis: Stolfi-Interlinear-Dateien in `/mnt/project/` (überschreibbar
via Umgebungsvariable `VOYNICH_CORPUS`).
 
## Dateien
- **stolfi.py** — gemeinsame Bibliothek (Parser, Tokenizer, Korpus-Index).
  Zusätzlich phrasenbewusste Segmentierung: `split_phrases(text)` und
  `folio_phrases(folio, …)` liefern Tokens pro Stolfi-Phrase samt Grenztyp
  (`-` = Phrasenende, `=` = Paragraphenende, `None` = kein Marker); die
  Tokenfolge bleibt identisch zu `tokenize()`.
  Muss im selben Verzeichnis wie die Skripte liegen.
- **extract_tokens.py** `<folio>` — Token eines Folios (H-Layer default).
  `--all-layers`, `--positions` (für R60-Positionsanalysen), `--unit phrase`
  (Positionen pro Stolfi-Phrase inkl. Grenztyp `-`/`=` statt pro Locus-Zeile), `--tsv`.
- **corpus_grep.py** `<token...>` — Standalone-Attestierung im Gesamtkorpus,
  inkl. Erstbeleg. `--summary` (Zählung pro Folio), `--transcriptor H`.
- **consensus.py** `<folio> <token...>` — Transkriptor-Konsensmatrix.
  Zwei Metriken: positionsbasiert (streng) und **präsenzbasiert = R43-Score**.
  `--folio-report` für alle H-Token des Folios.
- **lexicon_audit.py** — parst alle `eva`-Felder aus `lexicon-data.js` und
  verifiziert sie gegen den Korpus: Vorkommen, H-Layer-Zahl, Erstbeleg,
  PHANTOM-Flag. `--only-phantoms`, `--min-stars 4`, `--tsv`.
- **lexicon_edge_check.py** — Lexikon-Randartefakt-Check (OP-A, Maßnahme M2): misst
  korpusweit, welcher Anteil der Belege jedes Lexikoneintrags an einer Zeilen-Randposition
  liegt (zeileninitial oder zeilenfinal, wie `extract_tokens.py --positions`). Einträge mit
  Randanteil über der Schwelle (`--threshold`, default 0.6) und ausreichender Belegzahl
  (`--min-count`, default 5) gelten als Kandidaten für Streichung/Umwidmung (siehe
  `README_AUDIT.md` Abschnitt H). `--unit phrase` misst Randpositionen pro Stolfi-Phrase
  (`-` = Phrasenende, `=` = Paragraphenende) statt pro Locus-Zeile (default `line` =
  historisches Verhalten); Fortsetzungszeilen desselben Locus werden seit v9.7.7 korrekt
  zu einer logischen Zeile zusammengeführt (zuvor Doppelzählung der ersten Teilzeile).
  `--all` listet alle geprüften Einträge, `--tsv` für maschinenlesbare Ausgabe.
## Konventionen (implementiert)
- Token-Split auf `. - =` (`-` = Phrasenende, `=` = Paragraphenende; für die reine Tokenisierung wirken beide als Worttrenner — kein Token wird über eine Phrasen- oder Paragraphengrenze verschmolzen); Strip von `! { } * & ,`; `{…}`-Inline-Kommentare wirken als Worttrenner (z.B. {plant}, {figure}, {star}, {root}, {fold}, {gap}, {pond}, {label …}, {Grove's #N}) — Ausnahme: {.} (Grove's "detachable initials") und {&Buchstaben}-Ligaturcodes (z.B. {&T}, {&S}, {&K}) gehören zum Wort und werden nur entfernt, ohne zu trennen.
- Standalone-Matching, keine Substring-Treffer (ersetzt das
  `grep -h "\.$TOKEN[.=-{]"`-Muster, erfasst aber auch Zeilenanfang/-ende).
- Folio-Angaben flexibel: `f4v`, `f04v`, `4v`, `f72r2`.
- Manuskript-Reihenfolge für Erstbeleg-Bestimmung.
- Format-Variante "Text auf Folgezeile" wird automatisch erkannt.
- **cut.py** `<token...>` — Candidate Uniqueness Test (Phase 1: Lexikon-CUT): erzeugt alle
  plausiblen Lesarten eines EVA-Tokens via Präfix-/Suffix-Stripping und Lexikon-Abgleich,
  bewertet sie nach Scoring-Tabelle (audit.txt §3) und misst die Exklusivität der besten
  Ableitung. `--sample N` (N H-Layer-Corpus-Tokens zufällig, benötigt Stolfi-Corpus),
  `--json` (maschinenlesbare Ausgabe im CUT-Format), `--report` (Gesamtbericht mit
  TopGap-Median, Top-1-Quote, Hotspot-Regeln). `--lexicon PATH` / `VOYNICH_LEXICON`
  für alternativen Lexikon-Pfad. Implementiert OP5 Phase 1.
## Bekannte Grenzen
- Der positionsbasierte Konsens verschiebt sich bei abweichender
  Tokenisierung zwischen Layern — für R43 die präsenzbasierte Metrik nutzen.
- lexicon_audit.py auditiert nur `eva`-Felder, keine Morph-Zerlegungen.
 