# Voynich-Audit-Tools

Python-Skripte für korpusweite Aussagen im Audit (siehe `AUDIT.md`; Altschema in `AUDIT_ARCHIVE.md`): Vorkommen, Erstbeleg, Positionen,
Randanteile, Einzeltoken-CUT sowie Bild-Crops für die Ikonografie. Folio-Metadaten und Konsenslesung stehen in
den Sammeldateien (`voynich_folio_meta.json`, `voynich_konsens.tsv`); die API (`GET /api/folio/:slug`) ist dafür
Fallback und die einzige Quelle für Regelbelege eines Folios, Lexikon, Backtests und Kennzahlen. Diese Skripte
liefern nur korpusweite Zählungen.

## Voraussetzungen

- **Korpus (lokal, ohne API):** die Sammeldateien `voynich_layers_*.tsv` (Rohzeilen je Transkriptor, Format
  `folio.locus;siglen<TAB>rohe EVA-Zeile`; alle passenden Dateien werden zusammengeführt). Suchreihenfolge in
  `stolfi.py`: `VOYNICH_DATA` bzw. `VOYNICH_CORPUS` (Ordner oder einzelne `.tsv`) → Ordner der Skripte → aktuelles
  Verzeichnis → `/mnt/project`, `/mnt/user-data/uploads`. Ohne Treffer bricht `stolfi.py` mit einem Fehler ab
  (kein stiller leerer Korpus). Die früheren Stolfi-TXT-Dateien `fXXX[r|v].txt` gibt es nicht mehr.
- `voynich_konsens.tsv` (Konsens-Export) wird nur von `stolfi.load_konsens()` und `selftest_local.py` gelesen.
- **Lexikon** (nur `cut.py`, `lexicon_audit.py`, `lexicon_edge_check.py`, `op_b_test.py`,
  `cut_parity.py`): steckt nicht in den Sammeldateien. `lexicon_source.py` nimmt der
  Reihe nach `VOYNICH_LEXICON` (URL oder Pfad), eine Datei `voynich_lexicon.json` (im `VOYNICH_DATA`-Ordner, neben
  den Skripten oder im aktuellen Verzeichnis) und zuletzt `https://voynich.kiltau.com/api/lexicon?raw=true`.
  Offline-Snapshot einmal erzeugen: `python3 lexicon_source.py --save`. Der Snapshot ist an die App-Version
  gebunden (`cut.py` gibt sie beim Start aus) und muss bei neuer Version erneuert werden. **`cut.py` und
  `cut_parity.py` brauchen die angereicherte Fassung** (Sterne, `candidate`, alle Regeln; der CUT der App rechnet
  damit): sie suchen `voynich_lexicon_full.json` (`python3 lexicon_source.py --save --full`), danach
  `voynich_lexicon.json`, danach die API ohne `raw=true`, und brechen bei einem Roh-Snapshot mit einer
  Fehlermeldung ab.
- `stolfi.py` und `lexicon_source.py` müssen im selben Verzeichnis wie die Skripte liegen.
- Python-Bibliotheken: nur Standardbibliothek; `folio_crop.py` braucht Pillow.

### Lokal oder API?

| Skript | Quelle |
|---|---|
| `corpus_grep.py`, `extract_tokens.py`, `neighbor_selfsim.py`, `op_b_satellite.py`, `selftest_local.py`, `hapax_by_transcriptor.py` | lokal (Layers, Konsens, Folio-Metadaten) |
| `lexicon_audit.py`, `lexicon_edge_check.py`, `op_b_test.py` | lokal (Layers) + Lexikon (Snapshot oder API) |
| `cut.py` | angereichertes Lexikon (Snapshot oder API); `--sample` zusätzlich `voynich_konsens.tsv` |
| `cut_parity.py` | angereichertes Lexikon + App-CUT (`/api/cut`); offline nur mit `--cut-response cut.json` und Lexikon-Snapshot |
| `folio_crop.py` | lokale Bilder |

## Skripte

### Korpus

- **corpus_grep.py** `<token...>` — Standalone-Vorkommen im Gesamtkorpus inkl. Erstbeleg.
  `--summary` (Zählung pro Folio), `--transcriptor H`, `--consensus` (Transkriptor-Übereinstimmung je Locus).
- **extract_tokens.py** `<folio>` — Tokens eines Folios (Default H-Layer). `--all-layers`, `--positions`
  (Positionsanalysen, z. B. R60), `--unit phrase` (Positionen pro Stolfi-Phrase inkl. Grenztyp `-`/`=`
  statt pro Locus-Zeile), `--tsv`. Die Rosette (`fRos`) hat keine H-Zeilen: `--transcriptor` oder
  `--all-layers` verwenden. Korpusweite H-Auswertungen (`neighbor_selfsim`, `lexicon_edge_check`, `op_b_*`)
  lesen über `stolfi.base_lines()`: H, bei Folios ganz ohne H-Layer
  (`fRos`, `f116v`) pro Locus die beste vorhandene Lage (Rangfolge `_SIGLEN_PREFERRED`, bei `fRos` also U vor V).
- **selftest_local.py** — Lauf gegen die Originaldateien: Layers laden (Formatwarnungen), Folio- und
  Transkriptor-Inventar, Grep-Stichprobe, Konsens-Export parsen und gegen `paragraph_consensus()` abgleichen.
  Exit-Code 1 bei harten Fehlern (kein Korpus, Formatwarnungen, unparsbare Konsens-Tokens). Nach jedem neuen
  Export der Sammeldateien laufen lassen.

### Lexikon

- **lexicon_audit.py** — prüft alle `eva`-Werte des Lexikons gegen den Korpus: Vorkommen, H-Layer-Zahl,
  Erstbeleg, PHANTOM-Flag. `--only-phantoms`, `--min-stars 4`, `--tsv`.
- **lexicon_edge_check.py** — Randartefakt-Check (OP-A), spiegelt die App (`edge-check.utils.js`): schließt die
  Label-/Marginalienregister L und M sowie Einzeltoken-Zeilen aus (A1), wertet `initial` und `final` getrennt
  gegen `--threshold` (Default 0.6) aus (A2), sucht für INITIAL-lastige Formen einen randneutralen Lexikonstamm
  (A3, Verdict `MERGE/UMWIDMEN`; ab `--protect-min-count` Belegen ohne Merge `REVIEW (geschuetzt)`, sonst
  `Kandidat`) und weist die Konfinierung (`initial_ratio`) aus (B). Mindestens `--min-count` Belege (Default 5).
  Default `--source konsens` zählt auf `voynich_konsens.tsv` wie die App (Gesamtzahl, initial, final je Wort
  deckungsgleich); `--source h-layer` zählt auf dem Rohlayer und kennt zusätzlich `--unit phrase` (pro
  Stolfi-Phrase statt pro Locus-Zeile). `--tsv`.

### OP16

- **hapax_by_transcriptor.py** — OP16 Schritt 1, modellunabhängig: Hapax-Anteil (Typen mit genau einem
  Vorkommen) je Transkriptor-Layer und für den Konsens, nur sichere Tokens (ohne `*`/`?`), nur P-Loci
  (`--all-loci` nimmt Labels und Marginalien dazu), Sprache A und B getrennt (`voynich_folio_meta.json`).
  Neben dem Wert bei voller Größe steht der Wert bei fester Tokenzahl (`--fixed 10000`, `--samples 20`,
  `--seed 42`: Mittel und Standardabweichung über Zufallsstichproben ohne Zurücklegen), weil der
  Hapax-Anteil mit kleinerer Stichprobe steigt. `--min-tokens`, `--tsv`.
- **hapax_name_test.py** — OP16-Erweiterung, modellunabhängig: Sind Hapaxe Namenskandidaten? Python-Port des
  Hapax-Checks der App (`hapax.utils.js`, `/api/hapax`, Validierungs-Check „Hapax“): gleiche Basislesung
  (Mehrheitskonsens aus den Layers, `paragraph_consensus`; Absatzenden aus `voynich_konsens.tsv`, nur sichere
  Tokens), gleicher Seed-RNG, gleiche Reihenfolgen und Stichproben, deshalb identische Zahlen. Prüft (1) Hapax-Anteil
  in Label-Loci gegen Fließtext, (2) am Absatzanfang, auch ohne Wörter mit Galgenanfang, (3) Edit-Abstand zum nächsten
  häufigen Typ (`--frequent`, Default 10) gegen gleich lange Nicht-Hapaxe, Kontrollen: Positions-Shuffle derselben
  Tokens (`--shuffles`, Band 2,5–97,5 %) für 1 und 2, Markov-2-Text gleicher Größe für 3. `--sample`, `--seed`, `--json`.
  `--compare datei.json` rechnet mit den Parametern einer gespeicherten `/api/hapax`-Antwort und meldet jede
  Abweichung (Exit-Code 1). Nach jeder Änderung an `hapax.utils.js` ausführen und beide Dateien gemeinsam ändern.
  `--neighbours [--lexicon snapshot.json]` prüft, ob Einzelbelege Varianten ihres nächsten häufigen Typs sein können
  (Anteil bis Editierabstand 2, Nachbar eindeutig, gleich lange Nicht-Hapaxe, Markov-2) und trennt die Lexikon-Hapaxe im
  Fließtext ab; die Regel hinter der Zeile „Nächster häufiger Typ“ im Lexikoneintrag. Nicht Teil von `--compare`.

- **rule_controls.py** — Kontrolllauf für die automatischen Regelbelege der App (`AUTO_DERIVED_RULES`, `lexicon.meta.js`):
  zählt die textabgeleiteten Auslöser (R1, R2, R6, R7, R9, R10, R11, R15, R17, R19, R24, R34, R52a, R58) auf dem
  Mehrheitskonsens und auf Order-2-Glyph-Markov-Text mit derselben Struktur (je Locus gleiche Tokenzahl und Endmarker,
  Modell je Currier-Klasse; `--seeds`, Default 20). Ausgewiesen wird der Folio-Anteil mit dem Muster (R52a: Anteil der
  Sternlabels auf -y). Trennt: mindestens 5 Prozentpunkte über dem Kontrollmittel und über allen Läufen; darunter in
  gleicher Weise: „spricht dagegen“; sonst „Beschreibung, kein Beleg“. `--json` liefert die Werte für
  `rule-controls.data.js`. Nicht abgedeckt: R8 (hebräische Glossen), R41 (Präfixketten-Prüfer), R43 (aus der
  Folio-Zahl), R14, R38, R60 (aus Bildannotationen). Die Folio-Mengen stimmen mit `AUTO_RULE_EVIDENCE` bis auf
  Folios überein, die der Konsens-Export nicht enthält (je 1 bis 2 Folios bei R2, R9, R11, R17, R34).

### OP5 / CUT

- **cut.py** `<token...>` — Candidate Uniqueness Test, Python-Port des App-CUT (`cut.utils.js`, `/api/cut`):
  gleiche Präfix-/Suffixlisten, Scoring-Gewichte, R41-Konnektiv, Lesarten-Kollaps und Kennzahlen. Dieselben
  Tokens liefern dieselben Kandidaten und dieselben Zahlen; `cut_parity.py` prüft das. Erzeugt alle plausiblen
  Lesarten eines Tokens per Präfix-/Suffix-Stripping und Lexikon-Abgleich, bewertet sie und misst die Exklusivität
  der besten Ableitung. Braucht das angereicherte Lexikon (siehe Voraussetzungen).
  - `--sample N` zieht N Tokens aus `voynich_konsens.tsv` (mehrheitlich gelesene Vorkommen, je Locus-Zeile einmal,
    mit demselben Zufallsgenerator und Ziehverfahren wie die App); `--seed S` (Default 42, nur mit festem Seed
    reproduzierbar und zitierfähig); `--seeds K` (Stabilitätslauf über K Seeds). Der Konsens-Export enthält die
    Label-Loci (`L`) nicht, die der Pool der App enthält, deshalb ist die Stichprobe nicht die der App.
    **`--app-sample SRC`** (URL oder gespeicherte Antwort von `/api/cut`) analysiert genau die Tokens der App.
  - `--report` weist dieselben Felder wie `/api/cut` `phase1` aus: roh über alle Tokens und nach Lesarten-Kollaps
    nur über lesbare Tokens, Abdeckung (Anteil Tokens mit ≥ 1 Lesart) und Exklusivität getrennt, Klassen
    (eindeutig / glossengleich / Konnektiv-Fallback / echt konkurrierend / ohne Lesart), Hotspot-Regeln.
    `--dump-ambiguous` listet die echt konkurrierenden Lesarten einzeln; `--collapse` zeigt je Token die
    kollabierten Lesarten (`l-`+`chedy` = `lchedy`); `--json`.
  - Beispiel: `python3 cut.py --app-sample 'https://voynich.kiltau.com/api/cut?sampleSize=1000&seed=42' --report`
- **cut_parity.py** — Regressionsprüfung: lässt `cut.py` auf den Tokens einer `/api/cut`-Antwort laufen und
  vergleicht je Token die vollständige Kandidatenliste (Präfix, Wurzel, Suffix, Score) und die Kennzahlen von
  `phase1`. Exit-Code 1 bei jeder Abweichung. Nach jeder Änderung an `cut.utils.js`, den Präfix-/Suffixlisten in
  `grammar.data.js` oder der Lexikon-Anreicherung (`src/lib/index.js`) mit einem Lexikon derselben App-Version
  laufen lassen und `cut.py` nachziehen. `--sample N` / `--seed S` (Default 1000 / 42) oder `--cut-response`
  (gespeicherte Antwort, dann ohne API).

### OP-B

- **neighbor_selfsim.py** — adjazente Token-Paare mit Levenshtein-Distanz ≤ 1 im Gesamtkorpus (getrennt nach
  exakter Wiederholung und 1-Edit) inkl. Loci.
- **op_b_test.py** — klassifiziert die 1-Edit-Nachbarpaare gegen die Lexikon-Morphologie
  (STEM/PREF/SYNTAX, `relatedTo`, Aliase) in distinkt / derived / variant / unlexikalisiert.
- **op_b_satellite.py** — Satellitenanalyse: seltene Tokens (≤ 3 Belege) als 1-Edit-Nachbarn häufigerer Tokens,
  mit Shuffle-Baseline (H-Layer, nur sichere Tokens).

### Ikonografie

- **folio_crop.py** `<folio|Bildpfad>` — schneidet Bildregionen aus und skaliert sie hoch, damit jede
  Merkmalsachse (RADIX/CAULIS/FOLIA/FLOS_FRUCTUS) einzeln geprüft werden kann; trifft selbst keine botanische
  Aussage. Ablauf: `--grid` (Übersicht mit Koordinatengitter 0.0–1.0), dann `--box x0 y0 x1 y1` (fraktional),
  `--px x y w h` (Pixel) oder `--preset` (`--list-presets`). `--scale`/`--maxdim`, `--sharpen`/`--contrast`.
  Ausgabe nach `/tmp/crop_<folio>_<region>.jpg` oder `--out PATH`. Bildsuche: `$VOYNICH_IMAGES`, `/mnt/project`,
  aktuelles Verzeichnis, Skriptordner, `/mnt/user-data/uploads` sowie Anhänge mit Hash-Präfix
  (`/mnt/user-data/attachments/*/<hash>-f075r.jpg`). Findet das Skript kein Bild, bricht es mit
  „[Fehler] Bild nicht gefunden“ ab; dann den Pfad direkt übergeben.

### Bibliotheken

- **lexicon_source.py** — lädt das Lexikon (Einträge wie gepflegt, inkl. `section` und `aliases`) aus
  `VOYNICH_LEXICON`, dem Snapshot `voynich_lexicon.json` oder der API; gemeinsame Option `--lexicon` für alle
  Lexikon-Skripte; `--save` erzeugt den Snapshot.
- **stolfi.py** — Datenschicht (liest `voynich_layers_*.tsv`), Tokenizer, Korpus-Index. `corpus_files()` /
  `folio_file()` liefern undurchsichtige Pfade `<layers.tsv>#<folio>`, die nur an `iter_locus_lines()` /
  `folio_id_of()` weitergereicht werden. `split_phrases(text)` / `folio_phrases(folio, …)` liefern
  Tokens pro Stolfi-Phrase samt Grenztyp (`-`, `=`, `None`). `paragraph_consensus(variants)` /
  `folio_locus_texts(folio)` bilden den Mehrheitskonsens über alle Layer (inkl. Mehrheitsentscheid bei `!`
  zwischen Trennung und Verschmelzung), angelehnt an `deriveParagraphInfo()` in
  `voynich-svelte/src/lib/eva-utils.js`. `load_konsens()` liest `voynich_konsens.tsv`
  (`word[?][:agreed/total][!][-|=][{marker}]`). Zitierfähige Konsenswerte stammen aus App bzw.
  `voynich_konsens.tsv`, nicht aus `paragraph_consensus()` (siehe Bekannte Grenzen).

## Konventionen

- Token-Split auf `.`, `-`, `=` (kein Token wird über eine Phrasen- oder Paragraphengrenze verschmolzen);
  `! { } * & ,` werden entfernt. `{…}`-Kommentare (`{plant}`, `{figure}`, `{star}`, `{label …}` usw.) wirken
  als Worttrenner — außer `{.}` und `{&Buchstabe}`-Ligaturcodes (`{&T}`), die zum Wort gehören.
- Standalone-Matching, keine Substring-Treffer; Zeilenanfang und -ende werden erfasst.
- Folio-Angaben flexibel (Groß-/Kleinschreibung und Nullpolsterung egal): `f4v`, `f04v`, `4v`, `f72r2`, `fRos`.
  Es gelten die IDs der Layers; ein Folio mit Panels ist nur über die Panel-ID auflösbar (`f72r1`, nicht
  `f72r`), die frühere Kombidatei `f85v_f86r` gibt es nicht mehr. Unbekannte IDs liefern einen Fehler mit
  ähnlichen IDs.
- Erstbeleg nach Manuskript-Reihenfolge; nicht-numerische IDs (`fRos`) stehen am Ende.
- Layers haben genau eine Zeile je Locus und Siglen; Duplikate mit gleichem Text werden verworfen, mit
  abweichendem Text mit Warnung angehängt.

## Bekannte Grenzen

- `lexicon_audit.py` prüft nur `eva`-Werte, keine Morph-Zerlegungen.
- `paragraph_consensus()` und `deriveParagraphInfo()` liefern auf den Layers-Dateien identische Tokens (0 Abweichungen
  bei 5 362 Loci). Gemeinsame Regel: `*`/`@` im Wort werden entfernt und markieren das Token als unsicher, Läufe
  mit anderen Nicht-Buchstaben (`%%%%`, `?`) fallen weg, ein `-`/`=` mitten im Wort trennt.
