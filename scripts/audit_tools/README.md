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
  Zusätzlich `paragraph_consensus(variants)` / `folio_locus_texts(folio)`:
  echte Cross-Transkriptor-Mehrheitskonsolidierung (siehe `consensus.py
  --merged`) — `!` (unsichere Glyphen-Verbindung) wird pro Wortgrenze per
  Mehrheitsvotum zwischen Trennung (`.`) und Verschmelzung (`!`) entschieden,
  statt einer einzelnen Transkription (i. d. R. H) zu folgen; Pendant zu
  `deriveParagraphInfo()`/`parseEvaLineRuns()` in der Svelte-App
  (`voynich-svelte/src/lib/eva-utils.js`) — beide Implementierungen müssen bei
  Änderungen an der `!`-Mehrheitslogik synchron gehalten werden.
  Muss im selben Verzeichnis wie die Skripte liegen.
- **extract_tokens.py** `<folio>` — Token eines Folios (H-Layer default).
  `--all-layers`, `--positions` (für R60-Positionsanalysen), `--unit phrase`
  (Positionen pro Stolfi-Phrase inkl. Grenztyp `-`/`=` statt pro Locus-Zeile), `--tsv`.
- **corpus_grep.py** `<token...>` — Standalone-Attestierung im Gesamtkorpus,
  inkl. Erstbeleg. `--summary` (Zählung pro Folio), `--transcriptor H`.
- **consensus.py** `<folio> <token...>` — Transkriptor-Konsensmatrix.
  Zwei Metriken: positionsbasiert (streng) und **präsenzbasiert = R43-Score**.
  `--folio-report` für alle H-Token des Folios. `--merged` gibt stattdessen
  die Mehrheitskonsens-Tokenfolge pro Locus aus (`stolfi.paragraph_consensus()`),
  inkl. `!`-Mehrheitsentscheidung für Trennung vs. Verschmelzung.
- **lexicon_audit.py** — parst alle `eva`-Felder aus `lexicon.data.js` und
  verifiziert sie gegen den Korpus: Vorkommen, H-Layer-Zahl, Erstbeleg,
  PHANTOM-Flag. `--only-phantoms`, `--min-stars 4`, `--tsv`. `--lexicon PATH` /
  `VOYNICH_LEXICON` für alternativen Lexikon-Pfad (default: Auto-Erkennung des
  Pfads im Projekt-Repo).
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
  `--lexicon PATH` / `VOYNICH_LEXICON` für alternativen Lexikon-Pfad.
- **neighbor_selfsim.py** — Nachbar-Selbstähnlichkeit (OP-B): extrahiert adjazente
  Token-Paare mit Levenshtein-Distanz ≤ 1 im Gesamtkorpus (getrennt nach exakter
  Wiederholung und echtem 1-Edit), inkl. Loci der betroffenen Tokens. Liefert die
  Paarliste, die `op_b_test.py` gegen das Lexikon klassifiziert.
- **op_b_satellite.py** — Hilfsskript: sammelt dieselben adjazenten 1-Edit-Paare wie
  `neighbor_selfsim.py` (H-Layer, nur sichere Tokens) für Ad-hoc-Auswertungen.
- **op_b_test.py** — OP-B-Falsifikationstest: klassifiziert die 1-Edit-Content-Nachbarpaare
  gegen die Lexikon-Morphologie (STEM/PREF/SYNTAX + `relatedTo` + Aliase) in
  distinkt/derived/variant/unlexikalisiert und berichtet die Verteilung samt Beispielen.
  Lexikon-Pfad wie oben via `VOYNICH_LEXICON` überschreibbar.
- **folio_crop.py** `<folio|Bildpfad>` — Detailprüfungs-Helfer für Section-B-Folio-Audits
  (siehe `README_AUDIT.md` Abschnitt B, „Beobachtung vor Interpretation“): reines
  Ausschneiden + Hochskalieren definierter Bildregionen, damit jede morphologische
  Merkmalsachse (RADIX/FOLIA/FLOS_FRUCTUS/CAULIS) einzeln im Detail geprüft werden kann.
  Trifft selbst KEINE botanische Aussage. Zweistufig: `--grid` zeigt eine Übersicht mit
  fraktionalem Koordinatengitter (0.0–1.0) zur Regionsbestimmung; danach `--box x0 y0 x1 y1`
  (fraktional) oder `--px x y w h` (absolute Pixel) für den eigentlichen Crop, alternativ
  ein benanntes `--preset` (`--list-presets` zeigt alle). `--scale`/`--maxdim` steuern die
  Hochskalierung (LANCZOS), `--sharpen`/`--contrast` für feine Tuschelinien. Ausgabe nach
  `/tmp/crop_<folio>_<region>.jpg` (bzw. `--out PATH`).
- **cut.py** `<token...>` — Candidate Uniqueness Test (Phase 1: Lexikon-CUT): erzeugt alle
  plausiblen Lesarten eines EVA-Tokens via Präfix-/Suffix-Stripping und Lexikon-Abgleich,
  bewertet sie nach Scoring-Tabelle (audit.txt §3) und misst die Exklusivität der besten
  Ableitung. Implementiert OP5 Phase 1.
  `--sample N` (N H-Layer-Corpus-Tokens), `--seed S` (Default 42 — **ohne festen Seed ist
  keine CUT-Zahl reproduzierbar und damit nicht zitierfähig**), `--json` (maschinenlesbare
  Ausgabe im CUT-Format), `--report` (Gesamtbericht), `--lexicon PATH` / `VOYNICH_LEXICON`
  für alternativen Lexikon-Pfad.
  **Lesarten-Kollaps `--collapse`:** fasst Ableitungen mit identischer Morphemkette zu
  EINER Lesart zusammen (`l-`+`chedy` = `lchedy`; `op-chey` = `o-p-chey`). Ohne diesen
  Schritt zählt eine bloße Doppelbuchung als Mehrdeutigkeit und erzeugt kleine bis
  0er-TopGaps. Für jede OP5-Aussage einschalten. `--allomorphs` schaltet zusätzlich
  Stufe 2 zu (deklarierte `relatedTo`-Allomorphie mit Glossenüberlappung) —
  Ermessensschritt, deshalb separat.
  **Report:** weist Abdeckung (Anteil Tokens mit ≥ 1 Lesart) und Exklusivität getrennt
  aus. Tokens ohne jede Lesart gehen **nicht** mehr als TopGap 0 in den Median ein —
  das ist ein Abdeckungs-, kein Mehrdeutigkeitsproblem. Zusätzlich: Exklusivitätsquote
  und Aufschlüsselung der Restambiguität in eindeutig / glossengleich /
  Konnektiv-Fallback / echt konkurrierend.
  `--seeds K` (Stabilitätslauf über K Seeds, weist die Streuung der Kennzahlen aus),
  `--dump-ambiguous` (echt konkurrierende Lesarten einzeln).
  Beispiel: `python3 cut.py --sample 1000 --seed 42 --collapse --report`
- **inventory_consistency.py** — OP14-Konsistenzwächter: gleicht das EIGENSTÄNDIGE
  R41-Präfixinventar in `cut.py` gegen die Svelte-App (`/api/gibberish/analyze`) ab.
  Die getrennte Pflege beider Inventare ist Absicht — eine geteilte Datei würde den
  Abgleich zirkulär machen; dieser Test macht Drift LAUT sichtbar. Verglichen wird,
  ob `cut.py` die von der App gefundene Lesart (prefixes + root) überhaupt
  **enumeriert** — nicht, welche Lesart am höchsten punktet. Klassen: `AGREE`
  (Lesart enumeriert), `BENIGN` (App-Wurzel nicht im Lexikon, also nicht scorebar,
  oder korrekt verworfen), `DIVERGENCE` (App valid MIT lexikalischer Wurzel, aber
  `cut.py` enumeriert sie nicht — echte Lücke, muss untersucht werden).
  `--n N` (Korpusstichprobe der häufigsten Types, Default 80), `--cut PATH` /
  `VOYNICH_CUT`, `--lexicon PATH` / `VOYNICH_LEXICON`, `--delay` (API-Drosselung).
  Nach jeder Änderung an `R41_INVENTORY`, `_documented_chains` oder der
  App-Präfixliste laufen lassen; Sollzustand ist `DIVERGENCE: 0`.
## Konventionen (implementiert)
- Token-Split auf `. - =` (`-` = Phrasenende, `=` = Paragraphenende; für die reine Tokenisierung wirken beide als Worttrenner — kein Token wird über eine Phrasen- oder Paragraphengrenze verschmolzen); Strip von `! { } * & ,`; `{…}`-Inline-Kommentare wirken als Worttrenner (z.B. {plant}, {figure}, {star}, {root}, {fold}, {gap}, {pond}, {label …}, {Grove's #N}) — Ausnahme: {.} (Grove's "detachable initials") und {&Buchstaben}-Ligaturcodes (z.B. {&T}, {&S}, {&K}) gehören zum Wort und werden nur entfernt, ohne zu trennen.
- Standalone-Matching, keine Substring-Treffer (ersetzt das
  `grep -h "\.$TOKEN[.=-{]"`-Muster, erfasst aber auch Zeilenanfang/-ende).
- Folio-Angaben flexibel: `f4v`, `f04v`, `4v`, `f72r2`.
- Manuskript-Reihenfolge für Erstbeleg-Bestimmung.
- Format-Variante "Text auf Folgezeile" wird automatisch erkannt.
## Bekannte Grenzen
- Der positionsbasierte Konsens verschiebt sich bei abweichender
  Tokenisierung zwischen Layern — für R43 die präsenzbasierte Metrik nutzen.
- lexicon_audit.py auditiert nur `eva`-Felder, keine Morph-Zerlegungen.
 