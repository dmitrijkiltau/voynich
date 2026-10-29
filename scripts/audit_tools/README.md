# Voynich-Audit-Tools

Python-Skripte für korpusweite Aussagen im Audit (siehe `README_AUDIT.md`): Vorkommen, Erstbeleg, Positionen,
Randanteile, Einzeltoken-CUT sowie Bild-Crops für die Ikonografie. Folio-Metadaten, Konsenslesung und
Regelbelege eines einzelnen Folios kommen aus der API (`GET /api/folio/:slug`), nicht aus diesen Skripten.

## Voraussetzungen

- **Korpus:** Stolfi-Interlinear-Dateien `fXXX[r|v].txt`, standardmäßig in `/mnt/project/`
  (überschreibbar via `VOYNICH_CORPUS`).
- **Lexikon** (nur `cut.py`, `lexicon_audit.py`, `lexicon_edge_check.py`, `op_b_test.py`,
  `inventory_consistency.py`): wird über `lexicon_source.py` von
  `https://voynich.kiltau.com/api/lexicon?raw=true` geladen. Alternativ per `--lexicon URL|PFAD` oder
  `VOYNICH_LEXICON` eine andere URL oder eine gespeicherte JSON-Antwort dieses Endpunkts (offline).
- `stolfi.py` und `lexicon_source.py` müssen im selben Verzeichnis wie die Skripte liegen.

## Skripte

### Korpus

- **corpus_grep.py** `<token...>` — Standalone-Vorkommen im Gesamtkorpus inkl. Erstbeleg.
  `--summary` (Zählung pro Folio), `--transcriptor H`.
- **extract_tokens.py** `<folio>` — Tokens eines Folios (Default H-Layer). `--all-layers`, `--positions`
  (Positionsanalysen, z. B. R60), `--unit phrase` (Positionen pro Stolfi-Phrase inkl. Grenztyp `-`/`=`
  statt pro Locus-Zeile), `--tsv`.

### Lexikon

- **lexicon_audit.py** — prüft alle `eva`-Werte des Lexikons gegen den Korpus: Vorkommen, H-Layer-Zahl,
  Erstbeleg, PHANTOM-Flag. `--only-phantoms`, `--min-stars 4`, `--tsv`.
- **lexicon_edge_check.py** — Randartefakt-Check (OP-A): Anteil der Belege jedes Lexikoneintrags an einer
  Randposition (zeileninitial oder -final). Einträge über `--threshold` (Default 0.6) mit mindestens
  `--min-count` Belegen (Default 5) sind OP-A-Kandidaten. `--unit phrase` misst pro Stolfi-Phrase statt pro
  Locus-Zeile (Default `line`; Fortsetzungszeilen eines Locus zählen als eine logische Zeile). `--all`, `--tsv`.

### OP5 / CUT

- **cut.py** `<token...>` — Candidate Uniqueness Test: erzeugt alle plausiblen Lesarten eines Tokens per
  Präfix-/Suffix-Stripping und Lexikon-Abgleich, bewertet sie nach fester Scoring-Tabelle und misst die
  Exklusivität der besten Ableitung.
  - `--sample N` (N H-Layer-Tokens), `--seed S` (Default 42 — nur mit festem Seed reproduzierbar und
    zitierfähig), `--seeds K` (Stabilitätslauf über K Seeds), `--report`, `--json`.
  - `--collapse` fasst Ableitungen mit identischer Morphemkette zu einer Lesart zusammen
    (`l-`+`chedy` = `lchedy`). Für jede OP5-Aussage einschalten. `--allomorphs` ergänzt deklarierte
    `relatedTo`-Allomorphie mit Glossenüberlappung (Ermessensschritt, daher separat).
  - Der Report weist Abdeckung (Anteil Tokens mit ≥ 1 Lesart) und Exklusivität getrennt aus; Tokens ohne
    Lesart gehen nicht in den TopGap-Median ein. Restambiguität wird aufgeschlüsselt in eindeutig /
    glossengleich / Konnektiv-Fallback / echt konkurrierend; `--dump-ambiguous` listet letztere einzeln.
  - Beispiel: `python3 cut.py --sample 1000 --seed 42 --collapse --report`
- **inventory_consistency.py** — gleicht das eigenständige R41-Präfixinventar von `cut.py` gegen die App
  (`/api/gibberish/analyze`) ab. Die getrennte Pflege ist Absicht (eine geteilte Datei machte den Abgleich
  zirkulär). Geprüft wird, ob `cut.py` die Lesart der App enumeriert: `AGREE`, `BENIGN` (App-Wurzel nicht im
  Lexikon oder korrekt verworfen), `DIVERGENCE` (echte Lücke). Sollzustand `DIVERGENCE: 0`; nach jeder
  Änderung an einem der beiden Inventare laufen lassen. `--n N` (Default 80), `--cut PATH` / `VOYNICH_CUT`,
  `--delay`.
- **cut_parity.py** — vergleicht die komplette Phase 1 von `cut.py` Token für Token mit `/api/cut` auf
  derselben Stichprobe: Abdeckung, Exklusivität nach Kollaps, Top-Kandidat und Kandidatenzahl je Token.
  `--sample N` / `--seed S` (Default 1000 / 42) oder `--cut-response` (gespeicherte Antwort). Stand
  28.10.2026: Abdeckung App 61,5 % gegen `cut.py` 71,0 %, Exklusivität 83 % gegen 69,9 %, gleicher
  Top-Kandidat und gleiche Kandidatenzahl bei 596 von 1000 Tokens. Ursachen, alle in `cut.py` großzügiger:
  kurze Wurzeln, die selbst Lexikoneintrag sind (`s`, `d`); dokumentierte Mehrfach-Präfixketten inklusive
  R66-Bankschritt (`qo-k-`, `cth-t-`); Präfixe aus den `PREF_*`-Abschnitten. CUT-Zahlen der App und von
  `cut.py` sind deshalb nicht austauschbar. **Maßgeblich ist der CUT der App** (`cut.utils.js`, `/api/cut`);
  `cut.py` ist ein unabhängiger, großzügigerer Prüfer, seine Zahlen werden nicht als CUT-Ergebnis zitiert.

### OP-B

- **neighbor_selfsim.py** — adjazente Token-Paare mit Levenshtein-Distanz ≤ 1 im Gesamtkorpus (getrennt nach
  exakter Wiederholung und 1-Edit) inkl. Loci.
- **op_b_test.py** — klassifiziert die 1-Edit-Nachbarpaare gegen die Lexikon-Morphologie
  (STEM/PREF/SYNTAX, `relatedTo`, Aliase) in distinkt / derived / variant / unlexikalisiert.
- **op_b_satellite.py** — sammelt dieselben 1-Edit-Paare (H-Layer, nur sichere Tokens) für
  Ad-hoc-Auswertungen.

### Ikonografie

- **folio_crop.py** `<folio|Bildpfad>` — schneidet Bildregionen aus und skaliert sie hoch, damit jede
  Merkmalsachse (RADIX/CAULIS/FOLIA/FLOS_FRUCTUS) einzeln geprüft werden kann; trifft selbst keine botanische
  Aussage. Ablauf: `--grid` (Übersicht mit Koordinatengitter 0.0–1.0), dann `--box x0 y0 x1 y1` (fraktional),
  `--px x y w h` (Pixel) oder `--preset` (`--list-presets`). `--scale`/`--maxdim`, `--sharpen`/`--contrast`.
  Ausgabe nach `/tmp/crop_<folio>_<region>.jpg` oder `--out PATH`.

### Bibliotheken

- **lexicon_source.py** — lädt das Lexikon (Einträge wie gepflegt, inkl. `section` und `aliases`) aus der
  API oder einer gespeicherten JSON-Antwort; gemeinsame Option `--lexicon` für alle Lexikon-Skripte.
- **stolfi.py** — Parser, Tokenizer, Korpus-Index. `split_phrases(text)` / `folio_phrases(folio, …)` liefern
  Tokens pro Stolfi-Phrase samt Grenztyp (`-`, `=`, `None`). `paragraph_consensus(variants)` /
  `folio_locus_texts(folio)` bilden den Mehrheitskonsens über alle Layer (inkl. Mehrheitsentscheid bei `!`
  zwischen Trennung und Verschmelzung) — dieselbe Logik wie `paragraphs` in `/api/folio/:slug`
  (`deriveParagraphInfo()` in `voynich-svelte/src/lib/eva-utils.js`); Änderungen an einer Seite müssen in
  der anderen nachgezogen werden.

## Konventionen

- Token-Split auf `.`, `-`, `=` (kein Token wird über eine Phrasen- oder Paragraphengrenze verschmolzen);
  `! { } * & ,` werden entfernt. `{…}`-Kommentare (`{plant}`, `{figure}`, `{star}`, `{label …}` usw.) wirken
  als Worttrenner — außer `{.}` und `{&Buchstabe}`-Ligaturcodes (`{&T}`), die zum Wort gehören.
- Standalone-Matching, keine Substring-Treffer; Zeilenanfang und -ende werden erfasst.
- Folio-Angaben flexibel: `f4v`, `f04v`, `4v`, `f72r2`.
- Erstbeleg nach Manuskript-Reihenfolge.
- Die Format-Variante „Text auf Folgezeile“ wird automatisch erkannt.

## Bekannte Grenzen

- `lexicon_audit.py` prüft nur `eva`-Werte, keine Morph-Zerlegungen.
