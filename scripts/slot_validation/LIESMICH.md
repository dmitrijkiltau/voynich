# OP2-Toolkit — Slot-Grammatik-Positionsbindung, reproduzierbar

Werkzeuge zur Prüfung von OP2 ("bestimmte EVA-Glyphen kommen statistisch nur
in bestimmten Wortpositionen vor — Tiltman/Stolfi-Slot-Grammatik") durch (1)
Quantifizierung der Positionsbindung auf Glyphebene, (2) Prüfung, wie viel
davon die projekteigene, dokumentierte Morphologie (R41-Präfix-/Suffix-
Schalen) erklärt, und (3) Kalibrierung des Wort- und Wurzelbefunds gegen
zwei unabhängige hebräische Referenzkorpora — Biblisches Hebräisch (WLC)
und Mischna-Hebräisch (Sefaria) —, da Mischna-Hebräisch, nicht Biblisches
Hebräisch, die Zielsprache der Grundhypothese ist.

`fetch_mishnah.py` (unverändert aus dem OP1-Wortlängen-Toolkit beigelegt —
dieselben 62 Kern-Traktate, Hebräisch/merged, sechs Sedarim, aus dem
Sefaria-Export) und `common.py` (dessen Drosselungs-Hilfsfunktionen) werden
unverändert weiterverwendet. Die WLC-Referenz nutzt **nicht** `fetch_wlc.py`
aus OP1/OP3 — sie braucht das komplette `openscriptures/morphhb`-Repo als
eine einzige ZIP-Datei, deshalb liegt diesem Toolkit ein eigenes
`fetch_wlc_zip.py` bei statt des Pro-Buch-XML-Fetchers.

Ebenfalls beigelegt: `stolfi.py`, kopiert aus `scripts/audit_tools/`, und
`morphology.py` (projekteigener Code, siehe „Requirements“ für die
Lizenzfrage) — für dieses Toolkit muss nichts manuell kopiert werden.

## Ablauf

Zwei Fetch-Skripte, dann neun Analyseskripte, ungefähr in dieser Reihenfolge
(jedes Analyseskript schreibt sein eigenes `op2_*.json` ins aktuelle
Verzeichnis; spätere Schritte lesen einige der vorherigen JSON-Dateien):

```bash
# 0. einmaliges Setup — beide Referenzkorpora laden
python3 fetch_wlc_zip.py --out morphhb.zip
python3 fetch_mishnah.py --out mishnah --delay 0.4

# 1. Glyph-Positionsverteilung (I(Glyph;Position), Glyph-KL)
python3 op2_slots.py                     # -> op2_step1.json

# 2. erklärt die dokumentierte Morphologie (R41) die Bindung? (naiver Strip)
python3 op2_strip.py                     # -> op2_step2.json

# 2b. dieselbe Auswertung, längen-stratifiziert (entfernt den Längenconfound)
python3 op2_strat.py                     # -> op2_step2b.json

# 3. Kalibrierung gegen Biblisches Hebräisch (WLC), heuristischer Affix-Stripper
python3 op2_hebrew.py                    # -> op2_step3.json

# 3b. dasselbe mit der eigenen Morphem-Segmentierung des WLC statt Heuristik
python3 op2_hebrew2.py                   # -> op2_step3b.json

# Statusfrage ch-/sh- (Randallograph? Schale? Artefakt des Strips?)
python3 op2_ch.py                        # -> op2_ch.json  (aus diesem Verzeichnis heraus starten, siehe Vorbehalt)

# Korrektur: lexikalisch KONDITIONIERTER Strip statt des naiven aus Schritt 2
# (ein Präfix/Suffix wird nur entfernt, wenn der Rest eigenständig als
# Korpustyp belegt ist) — ersetzt die Zahlen aus op2_strip.py
python3 op2_fix.py                       # -> op2_fix.json

# Mischna-Hebräisch-Kalibrierung (braucht op2_fix.json für die Voynich-Referenzzeile)
python3 op2_mishnah.py                   # -> op2_mishnah.json

# 4. formales Slot-Modell (lizenzierte Positionen je Glyph) + Restriktivität
python3 op2_model.py                     # -> op2_step4.json
```

`op2_fix.py` und `op2_mishnah.py` enthalten die korrigierten/endgültigen
Zahlen für den Schritt-2/3-Vergleich — die ursprünglichen Ergebnisse von
`op2_strip.py` und `op2_hebrew.py` erwiesen sich als verzerrt (siehe
„Bekannte Vorbehalte“) und bleiben nur als Nachvollziehbarkeits-Spur
erhalten, nicht als zitierfähige aktuelle Zahlen.

## Was gemessen wird

- **op2_slots.py** — `I(Glyph;Position)` in bit: wie viel der
  Positionsentropie `H(Pos)` allein aus der Glyph-Identität vorhersagbar
  ist, über den Volltoken-Korpus des H-Layers. Zusätzlich KL-Divergenz je
  Glyph zum Positions-Marginal des Korpus ("Slot-Bindung" dieses Glyphs)
  und sein INI/MED/FIN-Anteil.
- **op2_strip.py / op2_strat.py** — dieselbe MI, neu berechnet auf der
  *Wurzel* nach Abtrennen der maximalen R41-gültigen Präfixkette und eines
  bekannten Suffixes, gegen (a) die Volltoken derselben Menge und (b) einen
  längengematchten Placebo-Trim — trennt "Morphologie erklärt die Bindung"
  von "Kürzen eines Strings erhöht die MI mechanisch".
- **op2_hebrew.py / op2_hebrew2.py** — dasselbe Maß auf dem hebräisch-
  aramäischen Konsonantenskelett des WLC, einmal mit heuristischem
  Affix-Stripper (`op2_hebrew.py`) und einmal mit der `/`-segmentierten
  eigenen Morphemcodierung des WLC (`op2_hebrew2.py`), damit die
  Voynich-Seite nicht gegen eine Vermutung über hebräische Morphologie
  verglichen wird.
- **op2_fix.py / op2_mishnah.py** — der *konditionierte* Strip (ein
  Präfix/Suffix wird nur entfernt, wenn der Rest selbst als Korpustyp
  belegt ist), symmetrisch angewendet auf Voynich, WLC und den
  Sefaria-Mischna-Export, längen-stratifiziert und gepoolt.
- **op2_model.py** — formuliert die Slot-Grammatik als expliziten
  Constraint-Satz `SLOT(g) ⊆ {INI, MED, FIN}` (eine Klasse ist lizenziert,
  wenn sie ≥ 1 % der Vorkommen eines Glyphs trägt) und berichtet
  **Coverage** (Anteil echter Strings, die dem entsprechen) und
  **Restriktivität** (Anteil zufälliger Umstellungen desselben Glyph-
  Multisets, die noch durchgelassen werden — niedriger heißt, die
  Grammatik verbietet mehr), für Voynich-Volltoken/-Wurzeln und
  hebräische Wörter/Wurzeln.
- **op2_ch.py** — vier unabhängige Tests (Zeilenpositionsbindung, nacktes
  Gegenstück, R41-Schalen-Reihenfolge, geteilte Restmenge mit `sh-`) plus
  ein expliziter Confound-Check, um zu entscheiden, ob wurzelinitiales
  `ch-` ein echtes Morphem, ein phonotaktischer Constraint oder ein
  Artefakt der Stripper-eigenen Asymmetrie ist.

## Requirements

Keines der Analyseskripte nimmt Kommandozeilenargumente entgegen; jedes
schreibt seine Ausgabe-JSON ins aktuelle Verzeichnis. Aller benötigte
Projektcode liegt bei:

- **`mapping.json`** — eingefrorener Schnappschuss von `/api/mapping`
  (v9.9.7) des Projekts, für Longest-Match-First-Glyphsegmentierung.
- **`stolfi.py`** — projekteigene Korpusbibliothek (Tokenizer, Loci-Parser),
  kopiert aus `scripts/audit_tools/stolfi.py`. Liest die Sammeldateien
  `voynich_layers_*.tsv` des Projekts; siehe „Transkriptionskorpus“ unten.
- **`morphology.py`** — das Präfix-/Suffix-Strip-Inventar der OP2-Analyse
  (`R41_INVENTORY`, `_CHAIN_STRIP`, `_KNOWN_SUFFIXES`, der R66-c-Bank-Schritt
  `_cxh_step`, …), importiert von `op2_strip.py`, `op2_fix.py` und
  `op2_ch.py`. Es ist **nicht** der CUT: der CUT liegt in
  `scripts/audit_tools/cut.py` (Port des `cut.utils.js` der App) und nutzt
  andere Präfix-/Suffixlisten. Das Inventar steckte früher in einer älteren
  `cut.py` (bevor diese zum Port des App-CUT wurde) und bleibt unverändert,
  weil die veröffentlichten OP2-Zahlen damit gemessen wurden; ein Wechsel auf
  die Listen der App ändert die abgeschälten Wurzeln und damit die Zahlen.
- **`common.py`** / **`fetch_mishnah.py`** — Drosselungs-Hilfsfunktionen
  und Sefaria-Fetcher, unverändert aus dem OP1-Wortlängen-Toolkit kopiert.
- **`fetch_wlc_zip.py`** — lädt `morphhb.zip`, das komplette
  `openscriptures/morphhb`-Repo als eine ZIP-Datei (nicht der Pro-Buch-
  XML-Ordner, den `fetch_wlc.py` in den OP1/OP3-Toolkits erzeugt). Genutzt
  von `op2_hebrew.py`, `op2_hebrew2.py`, `op2_fix.py`, `op2_model.py`,
  `op2_mishnah.py`.

Zwei Referenzkorpora müssen vor den Analyseskripten trotzdem noch geladen
werden (nicht beigelegt — siehe „Ablauf“ oben und „Referenzkorpora“ unten):

- **`morphhb.zip`** — `python3 fetch_wlc_zip.py --out morphhb.zip`.
- **`mishnah/`-Ordner** — `python3 fetch_mishnah.py --out mishnah`, 62
  Kern-Traktate Hebräisch/merged, sechs Sedarim, aus dem Sefaria-Export.
  `mishnah_index.json` in diesem Ordner ist ein eingefrorener Schnappschuss
  des gefilterten `books.json`-Index (Titel → GCS-URL) aus der
  ursprünglichen Sitzung — nur informativ, wird von keinem Skript gelesen
  und liegt nicht im Download-ZIP; für aktuelle Daten mit
  `fetch_mishnah.py` neu laden statt sich darauf zu verlassen, da sich der
  Sefaria-Export ändern kann.

## Transkriptionskorpus

`stolfi.py` liest die Sammeldateien `voynich_layers_*.tsv` des Projekts (eine
Zeile je Transkriptor und Locus, `<Folio>.<Locus>;<Siglen><TAB><rohe
EVA-Zeile>`; alle passenden Dateien werden zusammengeführt). Sie liegen nicht
bei: Sie entstehen aus den Folio-Daten des Projekts mit
`node scripts/export-workfiles.js --write` im Repository (Ausgabe in
`workfiles/`). Suchreihenfolge von `stolfi.py`, erster Treffer gewinnt:

1. Umgebungsvariable `VOYNICH_DATA` oder `VOYNICH_CORPUS` (Ordner mit den
   Dateien oder eine einzelne `.tsv`),
2. der Ordner von `stolfi.py`,
3. das aktuelle Arbeitsverzeichnis,
4. `/mnt/project`, `/mnt/user-data/uploads`.

Ohne Treffer bricht `stolfi.py` mit einem Fehler ab (kein stiller leerer
Korpus). Beispiel: `VOYNICH_DATA=../../workfiles python3 op2_slots.py`.

## Referenzkorpora

| Datei | Herkunft | Umfang |
|---|---|---|
| `morphhb.zip` (laden, nicht beigelegt) | [openscriptures/morphhb](https://github.com/openscriptures/morphhb), OSIS-XML | WLC, Hebräisch + Aramäisch |
| `mishnah/*.txt` (laden, nicht beigelegt) | [Sefaria-Export](https://github.com/Sefaria/Sefaria-Export), Vilna-Ausgabe 1913 | 62 Kern-Traktate, Hebräisch/merged, sechs Sedarim |

Lizenz: WLC-Text Public Domain, Lemma-/Morphologie-Annotation CC BY 4.0;
Mischna-Text Public Domain (Sefaria-Digitalisierung, keine Nutzungs-
einschränkung). Vollständiger Attributionstext in `NOTICES.md`. Der eigens
für dieses Toolkit geschriebene Code (die `op2_*.py`-/`fetch_*.py`-Dateien)
steht unter MIT-Lizenz, siehe `LICENSE` — das deckt **nicht** `stolfi.py`/
`morphology.py` (projekteigener Code, `stolfi.py` aus `audit_tools/` kopiert), `common.py`/
`fetch_mishnah.py` (aus dem OP1-Toolkit kopiert, unter dessen eigener
MIT-Lizenz) oder die Referenzkorpora selbst ab.

Kein Drittanbieter-Paket nötig — alles nutzt nur die Python-
Standardbibliothek.

## Download

Das in der App angebotene ZIP (`/downloads/slot-validation.zip`, verlinkt
im OP2-Abschnitt unter `/validierung`) enthält genau die Skripte und Docs
dieses Verzeichnisses — `mapping.json`, `stolfi.py`, `morphology.py`, `common.py`,
die `fetch_*.py`- und `op2_*.py`-Skripte, `README.md`, `LIESMICH.md`,
`LICENSE`, `NOTICES.md` —, aber **nicht** die eingefrorenen
`op2_*.json`-Ergebnisdateien oder `mishnah_index.json`, da das die Ausgabe
dieser Sitzung ist, nicht Teil eines frisch lauffähigen Toolkits.

## Dateien

```
mapping.json           eingefrorener Schnappschuss von /api/mapping (v9.9.7) — Glyphinventar + Longest-Match-Reihenfolge
mishnah_index.json     eingefrorenes Ergebnis des gefilterten Sefaria-books.json-Index (Titel -> GCS-URL) — nur informativ, s.o. (nicht im Download-ZIP)
stolfi.py               Voynich-Korpuszugriff (Tokenizer, Loci-Parser) — Projektcode, aus audit_tools/
morphology.py           R41-Präfix-/Suffix-Strip-Inventar der OP2-Analyse (eingefroren, nicht der CUT) — Projektcode
common.py               gemeinsame Download-/Fortschritts-/Drosselungswerkzeuge — aus dem OP1-Toolkit
fetch_wlc_zip.py        lädt morphhb.zip (komplettes WLC-Repo als ZIP)
fetch_mishnah.py        lädt die 62 Kern-Traktate der Mischna (Hebräisch/merged) — aus dem OP1-Toolkit
op2_slots.py            Schritt 1: Glyph-x-Position-MI, Glyph-KL, Positions-Marginal
op2_strip.py             Schritt 2: naiver maximaler Strip, MI Wurzel vs. Volltoken vs. Placebo (ersetzt, siehe op2_fix.py)
op2_strat.py             Schritt 2b: dieselbe Auswertung, längen-stratifiziert
op2_hebrew.py            Schritt 3: WLC-Kalibrierung, heuristischer Affix-Stripper (ersetzt, siehe op2_hebrew2.py)
op2_hebrew2.py           Schritt 3b: WLC-Kalibrierung mit der eigenen Morphem-Segmentierung des WLC
op2_fix.py                Korrektur: lexikalisch konditionierter Strip (Voynich + WLC, symmetrisch)
op2_mishnah.py            Mischna-Hebräisch-Kalibrierung, derselbe konditionierte Strip; braucht op2_fix.json
op2_model.py              Schritt 4: formales Slot-Modell (Coverage / Restriktivität)
op2_ch.py                 Statusfrage ch-/sh- (4 Tests + Confound-Check)
LICENSE                 MIT-Lizenz für den eigens für dieses Toolkit geschriebenen Code
NOTICES.md              Attributionstext für die Referenzkorpora
op2_step1.json … op2_step4.json, op2_fix.json, op2_ch.json, op2_mishnah.json
                         eingefrorene Ergebnisse der v9.9.7-Sitzung (2026-08-03) — erneutes Ausführen überschreibt sie, nicht im Download-ZIP
```

## Bekannte Vorbehalte

- Die eingefrorenen `op2_*.json`-Ergebnisse und die Zahlen in der App wurden
  auf den älteren Transkriptionsdateien (vor v9.13.0) gemessen. Ein neuer
  Lauf auf den aktuellen Sammeldateien liefert leicht andere Werte: Schritt 1
  hat 33.074 statt 32.646 Token und I(Glyph;Position) = 0,7153 statt
  0,7128 bit; Schritt 2 liefert 0,7153 / 0,4541 / 0,3495 bit (Voll / Wurzel /
  Placebo) statt 0,7128 / 0,4537 / 0,3489. Die WLC-/Mischna-Schritte wurden
  nicht neu gerechnet.
- Die Zahlen von `op2_strip.py` und `op2_hebrew.py` sind nachweislich
  verzerrt (siehe Docstring von `op2_fix.py`): Der ursprüngliche
  Voynich-Strip war unkonditioniert, während die WLC-Segmentierung
  lexikalisch bestimmt war, was die scheinbare Voynich-Wurzelanomalie
  aufblies. Für zitierfähige Wurzelzahlen `op2_fix.py` / `op2_mishnah.py`
  verwenden; die beiden früheren Skripte bleiben nur als
  Nachvollziehbarkeits-Spur erhalten.
- Der Mischna-Export trägt keine morphologische Annotation, daher nutzt
  die Wurzelgewinnung dort (`op2_mishnah.py`) immer die konditionierte
  Strip-Heuristik, nie lexikalische Segmentierung — eine bewusste
  methodische Entscheidung (hält Voynich und Mischna symmetrisch), keine
  zu behebende Einschränkung.
- Die Wurzelebenen-Anomalie ist **nicht entschieden**: Die MI aus
  `op2_fix.py` und die Restriktivität aus `op2_model.py` widersprechen
  sich auf Wurzelebene (MI sagt, Voynich sei weiterhin stärker gebunden;
  Restriktivität sagt, es sei praktisch gleich). Siehe OP2 in
  `open-problems.data.js` für den aktuellen Status.
