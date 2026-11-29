> **Archiv (Stand 2026-11-15).** Dieses Schema gehört zum archivierten hebräischen Lesemodell (Entscheidung vom
> 2026-11-14): Lexikon, Grammatik, Rückwärtstests und Folio-Deutungen. Es gilt nur, wenn ausdrücklich verlangt
> wird, das archivierte Modell anzufassen. Alle neuen Audits folgen `AUDIT.md`. Der Import (`import-audit.js`)
> versteht die hier beschriebenen Blöcke weiterhin und schreibt Regeln, R60, Signale und Pharmakologie in das
> `archive`-Objekt des Folios. Teile dieses Dokuments (Moratorium in 1a, Feldlisten,
> Beispiele) spiegeln den Stand vor der Archivierung.

# Audit-Schema

Dieses Dokument legt fest, **was** ein Audit ermittelt, **womit** es geprüft wird und **in welchem Format** das
Ergebnis ausgegeben wird. Die Codeblöcke sind Beispiele, keine vollständigen Feldlisten. Inhaltliche Regeln
stehen im Archiv-Systemdokument.

---

## 1. Arbeitsmaterial

| Material | Wofür |
|---|---|
| **Korpus-Sammeldateien** (`voynich_konsens.tsv`, `voynich_layers_*.tsv`, `voynich_folio_meta.json`, im Repository unter `workfiles/`) | **Primärquelle** für Folio-Lesungen: Konsens, Transkriptor-Layer, Kodikologie, `scanUrl` |
| **Modell-Snapshot** (`workfiles/voynich_model_snapshot_<version>.json`, aus `node scripts/freeze-model.js --write`) | eingefrorener Stand von Lexikon, Regeln, Mapping und Rückwärtstest mit Prüfsumme; jeder Test von Lesungen gegen zurückgehaltene Folios oder Kontrolltexte zitiert diese Prüfsumme |
| **Folio-Bilder**: Projektbild `fXXX.jpg`, falls im Chat geliefert (es kommen nur die neuesten 100); sonst `scanUrl` per Abruf. Detailausschnitte: IIIF-Region der `scanUrl` oder `folio_crop.py` | Ikonografie (Section B) |
| **API** (`https://voynich.kiltau.com/api/…`) | **Fallback** für Folio-Daten, wenn eine Sammeldatei fehlt oder unvollständig ist; einzige Quelle für Lexikon, Regeln, Backtest, Kennzahlen und die Regelbelege der Folios |
| **Python-Skripte** | korpusweite Aussagen |
| **Archiv-Systemdokument** (`https://voynich.kiltau.com/de/archiv/system.md`) | Überblick über Mapping, Lexikon, Regeln und deren Begründung |

Jede API-Antwort trägt `version`, Dateikopf und `voynich_folio_meta.json` der Sammeldateien tragen API-Version und
Exportdatum — beides nur mit dem aktuellen Stand abgleichen.

**Sammeldateien (Primärquelle):** Sie enthalten denselben Konsens wie die API (kein zweiter Algorithmus).
Syntax der Konsensdatei: `wort[?][:agreed/total][!][-|=|{plant}]` (`?` unsicher, `!` nicht zitierfähig). Belege aus
den Sammeldateien werden mit `Quelle: Konsensdatei, Exportdatum` gekennzeichnet, Belege aus dem Fallback mit
`Quelle: API, Version`. Zum Fallback auf die API kommt es nur, wenn eine Sammeldatei oder ein Folio darin fehlt
oder unvollständig ist (z. B. ein Folio ohne Konsens). Lokale Einzeltranskriptionen (`fXXX[r|v].txt`) und
Skripte sind keine Belegquelle für Folio-Lesungen. Die Kommentarblöcke der Original-TXT stehen weder in den
Sammeldateien noch in der API.

---

## 1a. Geltungsbereich der Audits (seit v9.15.0)

Das hebräische Lesemodell besteht die Kontrolltests bisher nicht (OP15, OP17). Bis zur Entscheidung über das
Modell (vollständiges, umkehrbares Kodierverfahren vorregistrieren und einmal testen, oder archivieren) gilt:

- **Folio-Audits (Section B) nur im beschreibenden Teil:** `ICONOGRAPHIC_*` (Pflanzenmorphologie, Layout,
  Textfreiheit), `ANALYSIS_BOTANICAL_ID`, `ANALYSIS_ALTERNATIVES`, `ANALYSIS_PETERSEN`, `ANALYSIS_SIGNALS`,
  `ANALYSIS_STARS`, `REGISTER_TYPE`. Diese Felder sind modellunabhängig.
- **Ausgesetzt:** `ANALYSIS_CONTENT` und `ANALYSIS_PHARMACOLOGY` (setzen eine Lesung voraus), neue
  Lexikoneinträge (Section C), neue Rückwärtstests (Section E) und alle Deutungen, die eine hebräische Glosse
  als Beleg verwenden. Bestehende Einträge bleiben stehen; Korrekturen (UPDATE/DELETE) sind zulässig.
- **Weiter zulässig:** Grammatikregeln und Affixe (Section D, D2) als Verteilungsbefunde ohne Deutung, offene
  Probleme (Section F), korpusweite Zählungen.
- **Zwei Achsen:** Sterne messen die Belegdichte eines Tokens, nie die Richtigkeit einer Lesung. Der
  Lesungsstatus ist für alle Einträge „ungetestet“; Einträge mit genau einem Korpusbeleg (Hapax) sind
  Einzelbelege ohne Zählung und erhalten keine neue Glosse. Jede Kennzahl wird neben ihren Kontrollen
  (Markov-2, Naibbe) ausgewiesen; trennt sie nicht um mindestens 5 Prozentpunkte, heißt sie „Beschreibung, kein Beleg“.

---

## 2. Was bereits feststeht — nicht im Audit ermitteln

Die Sammeldateien enthalten diese Folio-Daten bereits (Fallback: `GET /api/folio/:slug`; die Feldnamen unten
sind die der API). Die Regelbelege (`archive.rules`) gibt es nur über die API mit `?archive=1`.

| Feld | Inhalt | Audit |
|---|---|---|
| `languageClass`, `writerHand` | Currier-Klasse und Schreiberhand | übernehmen, nie setzen |
| `subject` | Thema laut Seitenkopf | `REGISTER_TYPE` nur setzen, wenn abweichend oder fehlend |
| `colors` | Farbangaben nach Reeds | übernehmen, nie setzen |
| `page`, `leaves`, `panels`, `bifolio`, `quire`, `subsets`, `voynichNuLastEdited`, `scanUrl` | Kodikologie und Quellen (`voynichNuLastEdited` = Bearbeitungsstempel der voynich.nu-Quelldatei, nicht des Folios) | übernehmen, nie setzen |
| `transcription` | alle Transkriptor-Layer (H/C/F/…) je Paragraph | Sichtprüfung |
| `paragraphs` | Mehrheitskonsens je Paragraph; jedes Token mit `uncertain`, Markern, `signers`, `agreedCount` und `citable` | Lesung des Folios und Zitierfähigkeit |
| `archive.rules` (`?archive=1`) | bestehende und automatisch abgeleitete Regelbelege | nur fehlende, nicht-automatische Regeln ergänzen |

**Automatisch abgeleitet — niemals manuell setzen** (weder in `ICONOGRAPHIC_RULES` noch in `rulesApplied`):

- Regeln `R1`, `R2`, `R6`, `R7`, `R8`, `R9`, `R10`, `R11`, `R14`, `R15`, `R17`, `R19`, `R24`, `R34`, `R38`,
  `R41`, `R43`, `R52a`, `R58`, `R60`
- TOTUS-Hinweis in `layoutStructure` (wenn alle vier Pflanzenzonen textfrei sind)
- `corpus` bei Backtest-Einträgen mit `checks`

---

## 3. Belege

**Folio-Ebene → Sammeldateien.** Lesung, Reihenfolge und Grenzmarker eines Folios kommen aus
`voynich_konsens.tsv`, die einzelnen Transkriptor-Layer aus `voynich_layers_*.tsv`. Fallback ist die API
(`paragraphs`, `postMarkers`). Marker je Token: `-` = `lineEnd` (Phrasenende), `=` = `colophon`
(Paragraphenende), `{plant}` = `plant`.

**Konsensschwelle:** Zitierfähig ist ein Token an einem Locus nur ohne `!` in der Konsensdatei (API:
`citable: true`) — eine strikte Mehrheit der dort verfügbaren Layer liest es (`agreed/total` des Paragraphen:
n=3 → 2/3, n=4 → 3/4, n=5 → 3/5; welche Layer, zeigt der Abgleich mit `voynich_layers_*.tsv`, in der API
`signers`). Gleichstand (z. B. 2/4) ist Niedrigkonsens und nicht zitierfähig. Belege werden als
`agreed/total` angegeben; mit `?` markierte (API: `uncertain`) Tokens werden als unsicher gekennzeichnet.

**Korpusweit → Skripte.** Vorkommen im Gesamtkorpus, Erstbeleg, Häufigkeit und Randpositionen stammen aus
`corpus_grep.py`, `extract_tokens.py` oder `lexicon_edge_check.py`, der Einzeltoken-CUT aus `cut.py`. Der
`frequency`-Block von `/api/lexicon/:eva` zählt Paragraphen und existiert nur für Lexikoneinträge — er dient
der Orientierung und wird nicht als Korpuszahl zitiert.

**Positionseinheit:** Jede Positionsangabe nennt ihre Einheit — **Locus-Zeile** oder **Stolfi-Phrase**
(`--unit phrase`). „Phrasenfinal“ = letztes Token vor `-` oder `=`; paragraphenfinale Belege werden als solche
gekennzeichnet.

---

## 4. API-Endpunkte

| Endpunkt | Zweck | Section |
|---|---|---|
| `GET /api/folio/:slug?archive=1` | Metadaten, Transkription, Konsens, `scanUrl`, unter `archive` Regelbelege, Signale und Pharmakologie; Fallback für die Folio-Daten der Sammeldateien, einzige Quelle der Regelbelege | B, E |
| `GET /api/lexicon/:eva` | Bestandsprüfung vor jedem neuen Eintrag; enthält `segmentation`, `citingRules`, `alias`, `backtest`, `neighbors` | C, D2, E |
| `GET /api/lexicon/search?q=…` | verwandte/kollidierende Formen für `relatedTo` und `≠`-Hinweise | C |
| `GET /api/rules` · `/api/rules/:id` | Existenz, Definition und `corpus` einer Regel | B, D |
| `GET /api/mapping` | EVA→Hebräisch inkl. Niqqud | allgemein |
| `GET /api/backtest` | bestehende Einträge (Doppelungen vermeiden) | E |
| `GET /api/segmentation?archive=1` | korpusstatistische Gegenprobe für Affix-Kandidaten (Aggregat, kein Token-Beleg) | C, D2 |
| `GET /api/cut` | OP5-Kennzahlen (Seed fest 42, zitierfähig) | F |
| `GET /api/entropy` | gespeicherte H2-Messwerte (Voynich H-Layer, WLC); die einheitengematchten OP3-Zahlen (heute im OP17-Text) stammen aus `entropy_validation/op3_entropy_test.py`, nicht aus diesem Endpunkt | F |
| `GET /api/word-length` | OP1-Kennzahlen (gespeicherte Messwerte) | F |
| `GET /api/zipf` | Zipf-Kennzahlen (α, Typen, Hapax) des Manuskripts und der Kontrolltexte | F |
| `GET /api/hapax` | Hapax-Check (OP16): Hapax-Anteil in Labels und am Absatzanfang gegen Positions-Shuffle, Abstand zu häufigen Typen gegen Markov-2-Kontrolle; `?list=true` liefert die Hapax-Vorkommen als Tabelle | F |
| `GET /api/gibberish/stats` · `/protocol?seed=42` | app-interne OP3-Kontrollwerte, kein Ersatz für `/api/entropy` | F |

Nicht Teil des Audit-Standards: `/api/lexicon` (Volldump), `/api/lexicon/frequencies`, `/api/folios`,
`/api/translate`, `/api/gibberish/run`, `/api/gibberish/analyze`.

---

## 5. Blockformat

Alle Ergebnisse als ` ```yaml `-Codeblöcke mit einheitlicher Grammatik:

```yaml
TARGET: STEM_WORDS        # Ziel
ACTION: NEW               # NEW (Default, darf entfallen) | UPDATE | DELETE
ENTRIES:
- feld: Wert              # ein Eintrag = ein Bullet
  feld2: Wert
```

- Nicht gesetzte oder unbekannte Felder **weglassen** — keine Platzhalter, keine leeren Werte.
- `UPDATE`: nur Schlüssel (`eva` / `pred` / Regel-ID im `TARGET`) plus geänderte Felder.
- Mehrere `TARGET`-Abschnitte in einem Block mit `---` trennen.
- Ausnahmen: Folio-Blöcke nutzen `KEY: value`-Zeilen statt `ENTRIES:`; Backtest kennt zusätzlich `CHECKS:`.
- Die Blöcke werden automatisch importiert: unbekannte Felder werden verworfen, Einträge ohne Pflichtfelder
  übersprungen.

Freitexte immer im Dokumentationsstil formulieren, nie als Arbeitsstand oder Zwischenergebnis.

---

## B. Folio

### Ablauf: Beobachtung vor Interpretation

1. Folio-Stand aus den Sammeldateien laden, Regelbelege und Fallback über `GET /api/folio/:slug` (siehe
   Abschnitt 2 — nicht neu ermitteln).
2. `ICONOGRAPHIC_PLANT_MORPHOLOGY` rein deskriptiv am Bild ausfüllen; jede Achse (`RADIX`, `CAULIS`, `FOLIA`,
   `FLOS_FRUCTUS`) einzeln im Detail prüfen, nicht aus der Übersicht schließen. Ausschnitte in voller
   Auflösung: IIIF-Region-Parameter der `scanUrl` (das erste `full` ersetzen, z. B. `…/pct:25,25,50,50/full/0/default.jpg`)
   oder `folio_crop.py`. Ist die Detailprüfung nicht möglich, wird das im Audit vermerkt, aber nur, wenn
   **weder** ein Projektbild **noch** der `scanUrl`-Abruf funktioniert.
3. Text-Bild-Zonen beobachten → `ICONOGRAPHIC_LAYOUT_TYPE`, `ICONOGRAPHIC_TEXT_FREE_ZONES`.
4. Erst danach `ANALYSIS_BOTANICAL_ID` und `ANALYSIS_ALTERNATIVES` aus der Beschreibung ableiten.

```yaml
TARGET: FOLIO f2r
ANALYSIS_CONTENT: Kornblume (Augenwasser)
ANALYSIS_BOTANICAL_ID: Centaurea cyanus
ANALYSIS_ALTERNATIVES: Papaver rhoeas(FOLIA weicht ab — 3/4)|Taxon2
ANALYSIS_PETERSEN: Centaurea cyanus
ANALYSIS_PHARMACOLOGY: Augenwasser, entzündungshemmend
ANALYSIS_SIGNALS: ytoain=, saiin, aiin 8+ Komposita
ANALYSIS_STARS: 5
ICONOGRAPHIC_HAS_PLANT_MARKER: true
ICONOGRAPHIC_HAS_RED_STRUCTURE: true
ICONOGRAPHIC_TEXT_FREE_ZONES: radix,folia
ICONOGRAPHIC_LAYOUT_TYPE: vertical
ICONOGRAPHIC_ILLUSTRATION_TYPE: Eine zentrierte, ganzseitige Pflanze ohne Hintergrundornamentik.
ICONOGRAPHIC_PLANT_MORPHOLOGY:
- RADIX: …
- CAULIS: …
- FOLIA: …
- FLOS_FRUCTUS: …
- COLORING: …
ICONOGRAPHIC_LAYOUT_STRUCTURE: …
ICONOGRAPHIC_RULES:
- R16: Typ 1 (horizontales Mehrsegment): drei Blütenstiele gliedern P.2–P.6 in drei bis vier Textsegmente.
```

Die Folio-ID steht immer im `TARGET`. `-`-Bullets nur unter `ICONOGRAPHIC_PLANT_MORPHOLOGY:` und
`ICONOGRAPHIC_RULES:`. Alle Felder werden in den bestehenden Stand gemergt.

### Felder

| Feld | Regel |
|---|---|
| `ANALYSIS_CONTENT` | möglicher Pflanzenname mit Anwendung — **nie** die botanische ID |
| `ANALYSIS_BOTANICAL_ID` | Haupt-ID; nur bei Übereinstimmung mehrerer unabhängiger Achsen (Wurzel · Blatt · Blüte/Frucht · Anordnung). Ein einzelnes Ikonografie-Motiv (z. B. anthropomorphe Wurzel) reicht nicht und begründet nur eine Alternative. |
| `ANALYSIS_ALTERNATIVES` | `Taxon1(note)\|Taxon2`; `note` optional, nur Achsen-Abgleich oder Quelle (`(FOLIA weicht ab — 3/4)`, `(Petersen)`), nie Attestierung/Frequenz. Widerspricht eine Achse der Haupt-ID: hier vermerken, in der Zusammenfassung nennen und `ANALYSIS_STARS` senken. |
| `ANALYSIS_PETERSEN` | ausschließlich Petersens Identifikation, ohne Zusatz oder Klammern |
| `ANALYSIS_SIGNALS` | markante Tokens und Muster des Folios, nur aus zitierfähigen Lesungen (Abschnitt 3) |
| `ANALYSIS_STARS` | 1–5 oder `★★★★` |
| `ICONOGRAPHIC_HAS_PLANT_MARKER` | `true` nur, wenn die Transkription `{plant}`-Marker enthält |
| `ICONOGRAPHIC_LAYOUT_TYPE` | `vertical` (oben Blüte/Frucht, unten Blatt/Wurzel) · `horizontal-bilateral` (links/rechts auf Blütenhöhe) · `horizontal-multi` (jede Zeile neben anderem Pflanzenteil) · `irregular` (Block ohne Zonentrennung) |
| `ICONOGRAPHIC_PLANT_MORPHOLOGY` | reine Bildbeschreibung (Farbe, Form, Anordnung, Oberfläche, Größe) |
| `ICONOGRAPHIC_LAYOUT_STRUCTURE` | manuell, aber ohne TOTUS-Hinweis (wird automatisch ergänzt) |
| `ICONOGRAPHIC_RULES` | nur nicht-automatische Regeln (z. B. `R16`), Beleg nach dem `:`; Negativbefunde nicht eintragen. Manuelle Einträge überschreiben die Ableitung. |
| `REGISTER_TYPE` | nur wenn `subject` fehlt oder nicht passt |

**In `ICONOGRAPHIC_PLANT_MORPHOLOGY` unzulässig:** Regelreferenzen, Sterne/Konfidenz, Differentialdiagnose,
Kandidatendiskussion, Hinweise auf Text-Layout-Zonen. Diese gehören in `ICONOGRAPHIC_RULES` bzw.
`ANALYSIS_ALTERNATIVES`.

**`corpus` bei Regeln ohne `checks` (z. B. `R16`):** Wird eine solche Regel auf einem Folio zitiert, dessen
`languageClass` nicht im `corpus`-Wert der Regel enthalten ist (`GET /api/rules/:id`), ist `corpus` falsch
(`A`→`AB` bzw. `B`→`AB`). Das ist eine Berichtigung, keine neue Regel (kein Moratorium). `corpus` ist nicht
importierbar — die Korrektur in der Zusammenfassung vermerken.

Felder entfernen (`KEYS:` = Top-Level-Felder des Folios):

```yaml
TARGET: FOLIO f2r
ACTION: DELETE
KEYS: iconographic, registerType
```

---

## C. Lexikon

Pflichtfelder: `eva`, `heb`, `de` (bei Ableitungen zusätzlich `morph`). Vorher `GET /api/lexicon/:eva` und
`/api/lexicon/search` prüfen; vorhandene `eva`-Werte werden beim Import übersprungen.

**Ableitungs-Test:** Lässt sich der Eintrag als `<produktives Affix> + <Stamm aus STEM_WORDS>` zerlegen?

- **Ja** → mit `morph`-Feld in die Sektion des Kopfes:
  - reine Präfix-Ableitung → `PREF_<Präfix>` (`k- + shody` → `PREF_K`)
  - Stamm + Suffix oder Stamm + Stamm → `SYNTAX_<Kopf>` (`or + -al` → `SYNTAX_OR`)
- **Nein** (Stamm nicht gelistet oder idiomatisch verfestigt) → `STEM_WORDS`, ohne `morph`.

Invariante: `morph` vorhanden ⟺ Eintrag steht in einer Ableitungs-Sektion.

```yaml
TARGET: STEM_WORDS
ENTRIES:
- eva: chom
  heb: חֹם
  de: Wärme / Hitze
  layer: Mischna-Hebräisch
  register: medizinisch
  relatedTo: Schwesterform|cham
---
TARGET: PREF_D
ENTRIES:
- eva: daiir
  morph: d- + ir
  heb: דַּאִיר
  de: der Leuchtende
  relatedTo: Vollform|dair
---
TARGET: ALIAS
ENTRIES:
- eva: chol
  aliasFor: kol
```

`UPDATE` / `DELETE` mit Schlüssel `eva` (bei `DELETE` nur `eva`):

```yaml
TARGET: STEM_WORDS
ACTION: UPDATE
ENTRIES:
- eva: aiin
  de: Auge / Quelle / Brunnen
```

**Targets:** `STEM_WORDS` · `PREF_[CH|D|DO|E|K|L|O|OL|P|QO|S|SH|SHE|SHO|T|Y]` ·
`SYNTAX_[CHOK|DAIIN|DAL|DOL|KOL|OR|OT|PCHO|SAR|SHEOL|SHO|SHOL]` · `SYNTAX_MISC` · `ALIAS`

| Feld | Regel |
|---|---|
| `de` | nur deutsche Bedeutung, keine Analyse oder Kontext |
| `note` | nur Disambiguierung oder nicht ableitbare Einzelhinweise (`≠ otchy`); **nie** Attestierung/Frequenz |
| `rulesApplied` | kommagetrennt, nur manuell bestätigte, nicht-automatische Regeln (Abschnitt 2) |
| `uncertain` | nur `true`, nur bei unklarer Präfix-Analyse |
| `register` | `medizinisch` · `balneologisch` · `botanisch` · `astronomisch` · `pharmakologisch` · `ikonographisch` · `Pigment` · `Zutaten` · `temporal` |
| `textFunc` | `Kolophon` · `Schlussformel` · `Eröffnungsterm` · `CAULIS-Marker` · `Diagnosesiegel` · `Heilungszeichen` · `Warnsignal` · `Prognose` · `Diagnose` · `Ringstruktur` · `FLOS-Block` · `Zeilenabschluss` · `Scheol-Block` |
| `relatedTo` | `Typ\|eva`, nur morphologisch verwandte Formen (`Vollform`, `Schwesterform`, `Abkürzung`, `Kompaktform`, …) |
| `layer`, `confidenceStars` | wie bei bestehenden Einträgen |

---

## D. Grammatikregeln

Pflichtfelder: `id`, `focus`, `syntax`; optional `notes`, `confidenceStars`. Vorher `GET /api/rules` prüfen.

```yaml
TARGET: RULES
ENTRIES:
- id: R9
  focus: Refrain-Wörter — Anker-Position
  syntax: 3–5× pro Folio in definierter Anker-Position
  confidenceStars: 4
---
TARGET: R41
ACTION: UPDATE
ENTRIES:
- notes: <neue Notiz>
---
TARGET: R12
ACTION: DELETE
```

`notes` trägt manuell gepflegte Evidenz, die sonst nirgends in der Datenstruktur steht.

---

## D2. Grammatik-Präfixe / -Suffixe

Pflichtfelder: `eva`, `heb`, `fn`; optional `ex_eva`, `ex_heb`, `confidenceStars`. Alle Felder manuell.
Neue Affixe vorher mit `GET /api/segmentation` gegenprüfen.

```yaml
TARGET: GRAMMAR_SUFFIX
ENTRIES:
- eva: -t
  heb: תָּם
  fn: „vollständig/ganz“ — wortfinales Vollständigkeits-Suffix; von Verbalpräfix t- zu unterscheiden
  confidenceStars: 3
```

- Targets: `GRAMMAR_PREFIX` · `GRAMMAR_SUFFIX`; Schlüssel für `UPDATE`/`DELETE`: `eva`
- `eva`: Präfixe mit rechtem (`t-`), Suffixe mit linkem Bindestrich (`-t`)
- `fn`: Form `Kurzglosse — Erläuterung`

---

## E. Rückwärtstests

Nur bei verifiziertem Korpusfund (Abschnitt 3). Der Import legt nur **Typ-II-Einträge** an (Typ I ist
eingefroren). Vorher `GET /api/backtest` prüfen — steht `pred` schon in `entries`, `ACTION: UPDATE` verwenden.

Pflichtfelder: `pred`, `heb`, `result`, `context`; `corpus` (`A`/`B`/`AB`) nur bei Einträgen ohne `checks`.

```yaml
TARGET: BACKTEST
ENTRIES:
- pred: shoiin
  heb: שׁוֹ+עַיִן
  result: ✓ f10v P4 + P6
  context: Doppelbeleg auf demselben Folio
```

`UPDATE` / `DELETE` mit Schlüssel `pred`.

**`CHECKS`** (nur für neu hinzukommende Einträge, nicht als Attestierungsnachweis für Bekanntes; Pflichtfelder
`pred`, `folio`, `require`):

```yaml
TARGET: BACKTEST
CHECKS:
- pred: dam
  folio: f57r
  require: lineEnd
  match: suffix
- pred: chedy
  folio: f103r
  require: count
  min: 10
```

| `require` | Bedeutung |
|---|---|
| `exists` | kommt im Folio vor |
| `lineEnd` | direkt gefolgt von `-` |
| `lineStart` | Position 0 oder direkt nach einem `lineEnd`-Token |
| `colophon` | direkt gefolgt von `=` |
| `terminal` | letztes Token im Paragraphen |
| `consecutive` | folgt direkt auf sich selbst |
| `count` | mindestens `min`-mal |
| `paragraph` | steht im Paragraphen `para` (z. B. `P.9`) |

`match` (optional): `exact` (Default) · `suffix` · `prefix` · `contains`. Einträge, die schon `checks` haben,
werden übersprungen.

---

## F. Open Problems

Kennzahlen: OP5 → `/api/cut`; Einzeltoken-CUT → `cut.py` (Port des App-CUT, gleiche Kandidaten wie die API, mit
`--app-sample` auch gleiche Stichprobe) · OP3 → `entropy_validation/op3_entropy_test.py` (Quelle der Zahlen im OP3-Text; `/api/entropy` nur als Gegenprobe) · OP1 → `/api/word-length` ·
OP16 → `audit_tools/hapax_by_transcriptor.py` (je Layer, A/B getrennt, feste Tokenzahl) und `GET /api/hapax` bzw. `audit_tools/hapax_name_test.py` (Namenstest, gleiche Zahlen) · Kontrollwerte → `GET /api/zipf`.

Format und Zeilen wie in `AUDIT.md`, Track E: ein kurzes `problem`, einzelne Befunde (`finding` mit `de` und
`en`) und offene Fragen (`open_de`, `open_en`). `finding` verlangt die Ids registrierter Tests.

Status-Update (`TARGET` = OP-Nummer; nur geänderte Zeilen):

```yaml
TARGET: OP3
ACTION: UPDATE
ENTRIES:
- status: teilweise offen
```

Neues Open Problem — nur für einen eigenständigen Problemkomplex, der keinem bestehenden OP zuzuordnen ist
(Pflichtfelder `id`, `title`, `problem`; optional `title_en`, `problem_en`, `severity`, `status`):

```yaml
TARGET: OPEN_PROBLEMS
ENTRIES:
- id: OP19
  title: Kurztitel
  title_en: Short title
  severity: mittel
  problem: Beschreibung
  problem_en: Description
  status: offen
```

- `severity`: `hoch` · `mittel` · `niedrig-mittel`
- `status`: z. B. `offen` · `teilweise offen` · `ausstehend` · `geprüft/entlastet`
- `DELETE` wird nicht unterstützt.
