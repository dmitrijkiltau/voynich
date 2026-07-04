# Audit-Schema

Im folgenden Schema wird alles erklärt, was für das Audit relevant ist. 
Die Codeblöcke sind Beispiele und umfassen somit nicht alle Regeln und Felder. 
Alles weitere befindet sich in der Mapping-Datei und weiteren Quellen.

## Hilfsmittel

- **Mapping-Datei** (`voynich-mapping-*.md`): kompilierte Datenbasis mit EVA → Hebräisch-Mapping, Lexikon, Grammatikregeln, Korpusbelegen und Konfidenzmodellen. Gilt als normative Arbeitsgrundlage.
- **Mapping-Folio-Metadaten:** können gegen `https://voynich.kiltau.com/folio/fXXX[r|v].md` geprüft werden
- **Folio-Transkriptionen:** immer die TXT-Dateien im Projekt verwenden

Die Mapping-Datei ist ein gerenderter Export — kein editierbares Quelldokument. Bestimmte Felder werden beim Build automatisch berechnet.

**Automatisch abgeleitete Regeln (niemals manuell setzen, siehe Folio Markdown für Details):** `R2`, `R7`, `R11`, `R14`, `R15`, `R17`, `R19`, `R38`, `R41`, `R43`, `R58`, `R60`.

---

## Schema

Alle Import-Blöcke werden als Markdown-Codeblöcke ausgegeben. Mehrere `TARGET`-Abschnitte innerhalb eines Blocks werden durch `---` getrennt. `.` steht für: leer / nicht angegeben.

`note` (Section C) dient ausschließlich der Disambiguierung und nicht automatisch ableitbaren Einzelhinweisen (z. B. `≠ otchy`, morphologische Unsicherheiten). **NIEMALS** Attestierungs- oder Frequenzinformationen.

---

## B. Folio

IMMER wie für eine Dokumentation formulieren und nie als Arbeitsfortschritt oder Zwischenstand.

```yaml
TARGET: FOLIO
FIELDS: folio|registerType|languageClass|writerHand
VALUE: f2r|herbal|A|1
ANALYSIS_CONTENT: Kornblume (Augenwasser)
ANALYSIS_BOTANICAL_ID: Centaurea cyanus
ANALYSIS_ALTERNATIVES: Papaver rhoeas, Taxon2
ANALYSIS_PETERSEN: Centaurea cyanus (Plant 4)
ANALYSIS_PHARMACOLOGY: Augenwasser, entzündungshemmend
ANALYSIS_SIGNALS: ytoain=, saiin, aiin 8+ Komposita
ANALYSIS_STARS: ★★★★★
ICONOGRAPHIC_HAS_PLANT_MARKER: true
ICONOGRAPHIC_HAS_RED_STRUCTURE: true
ICONOGRAPHIC_TEXT_FREE_ZONES: radix,folia
ICONOGRAPHIC_LAYOUT_TYPE: A
ICONOGRAPHIC_RULES: R16
ICONOGRAPHIC_ILLUSTRATION_TYPE: Eine zentrierte, ganzseitige Pflanze ohne Hintergrundornamentik.
ICONOGRAPHIC_PLANT_MORPHOLOGY:
- RADIX: ...
- CAULIS: ...
- FOLIA: ...
- FLOS_FRUCTUS: ...
- COLORING: ...
ICONOGRAPHIC_LAYOUT_STRUCTURE: ...
```

- `ICONOGRAPHIC_PLANT_MORPHOLOGY`-Subfelder (`RADIX`, `CAULIS`, `FOLIA`, `FLOS_FRUCTUS`, `COLORING`) sind **reine Darstellungstexte** (keine Regel- oder Analyse-Information).
- `ANALYSIS_CONTENT` potenzieller Pflanzenname, enthält jedoch NIE die botanische ID, diese liegt in `ANALYSIS_BOTANICAL_ID`.
- `ANALYSIS_STARS` wird nur bei Folios manuell gesetzt und ist ebenfalls eine Ganzzahl (1-5).

**Zulässig:** botanisch-morphologische Beschreibung in sachlichem Dokumentationsstil
(Farbe, Form, Anordnung, Oberfläche, Größe).

**Unzulässig — gehört nicht hierher:**
- Regelreferenzen (`R14`, `R60 Korollar 3` usw.)
- Konfidenz-/Sternbewertungen (`★★★★★`, `✓`)
- Komparative Analyse oder Differentialdiagnostik
  (`„spricht gegen Erica, deren Blätter meist in Dreier-/Vierer-Wirteln stehen"`)
- Botanische Kandidaten-Diskussion oder Alternativabwägung
- Hinweise auf Text-Layout-Zonen (FOLIUM-Zone, CAULIS-Marker o. ä.)

Regelbelege und Alternativdiskussionen gehören in `ICONOGRAPHIC_RULES` (pro Regel als Wert)
bzw. in `ANALYSIS_ALTERNATIVES` / `ANALYSIS_SIGNALS`. Die `ICONOGRAPHIC_PLANT_MORPHOLOGY`-Felder dürfen
nur wiederholen, was sich am Bild direkt ablesen lässt — ohne analytischen Überbau.

```yaml
TARGET: FOLIO f2r
ACTION: REPLACE
FIELDS: iconographic.rules
VALUES:
- R16: Typ 1 (horizontales Mehrsegment): drei Blütenstiele gliedern P.2–P.6 in drei bis vier Textsegmente.
```

Negativ-Befunde (`applicable=false`) werden NICHT als `ICONOGRAPHIC_RULES`-Eintrag geführt.

Felder entfernen:

```yaml
TARGET: FOLIO
ACTION: DELETE
FIELDS: folio|iconographic|registerType
VALUE: f2r
```

`ICONOGRAPHIC_HAS_PLANT_MARKER`: nur `true` setzen, wenn in der Transkription explizit als `{plant}` markierte Tokens vorhanden sind.

`ICONOGRAPHIC_HAS_RED_STRUCTURE`, `ICONOGRAPHIC_TEXT_FREE_ZONES`, `ICONOGRAPHIC_LAYOUT_TYPE`, `ICONOGRAPHIC_REEDS_COLORS` (Subfeld von `PLANT_MORPHOLOGY`) sowie die Regeln `R14`, `R38`, `R60` in `ICONOGRAPHIC_RULES` werden automatisch aus den vorhandenen Daten abgeleitet (`scripts/migrate-iconographic-fields.mjs`, `src/lib/components/sections/lexicon/lexicon.meta.js`) und müssen nicht manuell gepflegt werden.

---

## C. Lexikon

Neue Einträge müssen korrekte `eva`, (`morph`), `heb` und `de`-Werte enthalten. 
Alle anderen Felder sind optional, jedoch korrekt zu setzen (siehe andere Einträge), wenn bekannt. 
Felder, die nicht gesetzt werden können, sind mit `.` zu kennzeichnen.

Neue Einträge einfügen (bereits vorhandene `eva`-Werte werden übersprungen):

```yaml
TARGET: STEM_WORDS
FIELDS: eva|heb|de|layer|rulesApplied|register|textFunc|note|relatedTo(type|eva)
VALUES:
- aiin|עַיִן|Auge / Quelle|Mischna-Hebräisch|R42|.|.|.|.
- chom|חֹם|Wärme / Hitze|Mischna-Hebräisch|R42|medizinisch|.|.|(Schwesterform|cham)
---
TARGET: PREF_D
FIELDS: eva|morph|heb|de|rulesApplied|uncertain|register|textFunc|note|relatedTo(type|eva)
VALUES:
- daid|d- + ai + d-|דַּאִידַּ|? / dauerhaft|.|true|.|.|.|.
- daiir|d- + ir|דַּאִיר|der Leuchtende|.|.|.|.|.|(Vollform|dair)
---
TARGET: ALIAS
FIELDS: eva|aliasFor
VALUES:
- chol|kol
```

Bestehende Einträge aktualisieren (`ACTION: UPDATE`, Schlüssel: `eva`, nur geänderte Felder):

```yaml
TARGET: STEM_WORDS
ACTION: UPDATE
FIELDS: eva|de|note
VALUES:
- aiin|Auge / Quelle / Brunnen|CAULIS-Marker
```

Einträge entfernen (`ACTION: DELETE`, Schlüssel: `eva`):

```yaml
TARGET: STEM_WORDS
ACTION: DELETE
VALUES:
- aiin
---
TARGET: ALIAS
ACTION: DELETE
VALUES:
- chol
```

**Erlaubte `TARGET`-Werte:** `STEM_WORDS` | `PREF_[CH|D|DO|E|K|L|O|OL|P|QO|S|SH|SHE|SHO|T|Y]` | `SYNTAX_[CHOK|DAIIN|DAL|DOL|KOL|OR|OT|PCHO|SAR|SHEOL|SHO|SHOL]` | `SYNTAX_MISC` | `ALIAS`

**Felder:**
- `de`: nur deutsche Bedeutung, keine morphologische Analyse oder Kontextinformationen
- `rulesApplied`: nur manuell bestätigte Regeln (R2, R7, R11, R14, R15, R17, R19, R38, R41, R43, R58, R60 nicht eintragen — automatisch)
- `uncertain`: nur für Präfixe bei uneindeutiger morphologischer Analyse
- `register`: `medizinisch` | `balneologisch` | `botanisch` | `astronomisch` | `pharmakologisch` | `ikonographisch` | `Pigment` | `Zutaten` | `temporal`
- `textFunc`: `Kolophon` | `Schlussformel` | `Eröffnungsterm` | `CAULIS-Marker` | `Diagnosesiegel` | `Heilungszeichen` | `Warnsignal` | `Prognose` | `Diagnose` | `Ringstruktur` | `FLOS-Block` | `Zeilenabschluss` | `Scheol-Block`
- `relatedTo(type|eva)`: nur bei morphologisch verwandten EVA-Formen, z. B. `Vollform` | `Schwesterform` | `Abkürzung` | `Kompaktform` | ...

---

## D. Grammatikregeln

Neue Regeln:

```yaml
TARGET: NEW
FIELDS: id|name/focus|syntax|confidenceStars
VALUES:
- R9|Refrain-Wörter — Anker-Position (3–5× pro Folio)|3–5× pro Folio in definierter Anker-Position|4
```

Regel entfernen:

```yaml
TARGET: R9
ACTION: DELETE
```

---

## D2. Grammatik-Präfixe / Suffixe

Neue Einträge:

```yaml
TARGET: GRAMMAR_SUFFIX
FIELDS: eva|heb|fn|confidenceStars
VALUES:
- -t|תָּם|„vollständig/ganz" — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden|3
```

Bestehenden Eintrag aktualisieren:

```yaml
TARGET: GRAMMAR_PREFIX
ACTION: UPDATE
FIELDS: eva|fn
VALUES:
- t-|Imperfekt 3. Pers. Sg. Fem. / 2. Pers. (aktualisierte Beschreibung)
```

Eintrag entfernen:

```yaml
TARGET: GRAMMAR_SUFFIX
ACTION: DELETE
VALUES:
- -t
```

**Erlaubte `TARGET`-Werte:** `GRAMMAR_SUFFIX` | `GRAMMAR_PREFIX`

**Felder:**
- `eva`: EVA-Notation (Präfixe mit rechtem Bindestrich, z. B. `t-`; Suffixe mit linkem Bindestrich, z. B. `-t`)
- `heb`: Hebräisches Äquivalent
- `fn`: Funktionsbeschreibung (freier Text; bei Präfixen auch `ex_eva`/`ex_heb` als Beispiele möglich)
- `confidenceStars`: Konfidenz als Ganzzahl (1–5)

MERKEN: Anders als bei Section C (Lexikon) sind hier **alle Felder manuell pflegbar** — keine automatische Berechnung.

---

## E. Rückwärtstests

Nur bei tatsächlichem Korpusfund. Der Import fügt ausschließlich **Typ-II-Einträge** hinzu — Typ-I-Anker sind eingefroren.
CHECKS sind ausschließlich für Tokens gedacht, die als neue Backtest-Einträge hinzukommen — nicht als Attestierungsnachweis für bereits im Korpus bekannte Wörter.

Neue Einträge:

```yaml
TARGET: BACKTEST
FIELDS: pred|heb|result|context
VALUES:
- shoiin|שׁוֹ+עַיִן|✓ f10v P4 + P6|Doppelbeleg auf demselben Folio
```

Aktualisieren (`ACTION: UPDATE`, Schlüssel: `pred`):

```yaml
TARGET: BACKTEST
ACTION: UPDATE
FIELDS: pred|result|context
VALUES:
- shoiin|✓ f10v P4 + P6 + f7r P.7|Dreifachbeleg
```

Entfernen (`ACTION: DELETE`, Schlüssel: `pred`):

```yaml
TARGET: BACKTEST
ACTION: DELETE
VALUES:
- shoiin
```

Automatisierte Constraints hinzufügen (`CHECKS:`):

```yaml
TARGET: BACKTEST
CHECKS:
- sheol|f103r|lineEnd
- daiin|f103r|lineStart
- daiin|f57r|exists
- dam|f57r|lineEnd|suffix
```

**`CHECKS:`-Format:** `pred|folio|require[|match][|min][|para]`

| `require` | Bedeutung |
|---|---|
| `exists` | Token kommt im Folio vor |
| `lineEnd` | Token hat `-` direkt danach |
| `lineStart` | Token steht an Position 0 oder folgt direkt auf ein `lineEnd`-Token |
| `colophon` | Token hat `=` direkt danach |
| `terminal` | Token ist letztes Token im Paragraphen |
| `consecutive` | Token folgt direkt auf sich selbst |
| `count` | Token kommt mindestens `min`-mal vor (erfordert `min`-Feld) |
| `paragraph` | Token steht im Paragraphen `para` (z. B. `P.9`); erfordert `para`-Feld |

- `match` (optional): `exact` (Standard) · `suffix` · `prefix` · `contains`
- Einträge mit bestehendem `checks`-Feld werden übersprungen — bei diesen manuell ergänzen.
- `corpus` (`'A'` · `'B'` · `'AB'`): nur bei Einträgen **ohne** `checks` manuell setzen. Bei Einträgen mit `checks` wird `corpus` automatisch aus den Folio-IDs abgeleitet.

---

## F. Open Problems (Status-Update & Neuanlage)

```yaml
TARGET: OP3
ACTION: UPDATE
FIELDS: status|text
VALUES:
- teilweise offen|Begründung des neuen Status
```

- `TARGET`: OP-Nummer oder -Kürzel (`OP3`, `OP5`, `OP-A`, usw.)
- `FIELDS`: `status` und/oder `text`
- `ACTION`: nur `UPDATE` unterstützt (für Bestands-Einträge)

Der `text`-Wert ersetzt das `problem`-Feld des Open Problems. Das `hypothesis`-Feld bleibt separat und kann über `FIELDS: status|text|hypothesis` mit einem dritten Pipe-Wert aktualisiert werden.

**Neuanlage (`TARGET: NEW`).** Korpusanalysen (Abschnitt G) erzeugen regelmäßig neue Open Problems, die nicht auf ein bestehendes `OPn` aktualisiert werden können. Analog zu Section D (Grammatikregeln) steht dafür ein eigener Anlagepfad zur Verfügung:

```yaml
TARGET: NEW
FIELDS: id|title|severity|status|problem|hypothesis
VALUES:
- OP-A|Kurztitel|niedrig-mittel|offen|Problembeschreibung …|Arbeitshypothese …
- OP-B|Kurztitel|niedrig-mittel|geprüft/entlastet|Problembeschreibung …|Arbeitshypothese …
```

- `id`: freies Kürzel (`OP-A`, `OP-B`, …) oder fortlaufende Nummer (`OP14`); bereits vorhandene `id`-Werte werden übersprungen.
- `severity`: wie bei Bestandseinträgen (`hoch` | `mittel` | `niedrig-mittel` | `strukturell` | `hoch (methodisch)`).
- `status`: wie bei Bestandseinträgen (`offen` | `teilweise offen` | `ausstehend` | `moratorium` | `gelöst` | `geschlossen` | `geprüft/entlastet`).
- Neue Statuswerte benötigen ein Label in `open-problems.content.js` (`status`-Map) und optional eine CSS-Klasse in `OpenProblemsSection.svelte`, sonst wird der Rohwert angezeigt.

---

## G. Korpusanalyse (Analyse-Artefakt)

Die Abschnitte B–F sind folio-skopiert: jeder Import bezieht sich auf ein einzelnes Folio, einen Lexikoneintrag, eine Regel oder einen Rückwärtstest-Fall. Korpusweite Analysen (Zeilenpositions-Statistik, Nachbar-Selbstähnlichkeit, Entropie-Messungen u. ä.) haben dagegen keinen Folio-Bezug — sie werten den gesamten H-Layer-Korpus (oder eine definierte Teilmenge, z. B. Currier A/B) aus.

Für diesen Fall gibt es **keinen eigenen Import-`TARGET`**. Stattdessen gilt:

1. Das Analyse-Tool lebt in `scripts/audit_tools/` (Beispiele: `neighbor_selfsim.py`, `op_b_test.py`, `op_b_satellite.py`, `stolfi.py`).
2. Ergebnisse münden **direkt** in die betroffenen Ziel-Artefakte, ohne den Umweg über ein Folio:
   - Neue oder aktualisierte Open Problems → Abschnitt F (inkl. `TARGET: NEW`).
   - Neue Kontrollmetriken für bestehende Open Problems (z. B. OP5) → als Ergänzung im `hypothesis`-Feld.
   - Rückwärtstest-relevante Einzelfunde → Abschnitt E (`TARGET: BACKTEST`).
3. Das Analyseregister (Grundlage, verwendete Tools, Kennzahlen, Schlussfolgerung) wird dokumentativ festgehalten (z. B. als `audit.txt`-artiges Protokoll) und ist kein eigenständiges Ziel-Schema — es dient nur als Nachweis für die daraus abgeleiteten F/E-Änderungen.

Ein Korpusanalyse-Befund ohne klare Zuordnung zu einem Open Problem oder Rückwärtstest-Eintrag wird nicht importiert.

---

## H. Randallograph-Normalisierung (Vorstufe der morphologischen Lesung)

Positionsgebundene Randallographen sind eine orthographische Schicht **über** der Linguistik, kein lexikalisches Signal (siehe OP-A). Vor jeder morphologischen Lesung eines Tokens gilt daher als verbindliche Vorstufe:

- **Zeilenfinal `-m`** und **zeileninitial `p-`/`f-`/`t-`/`y-`** werden als positionsgebundene Allographen behandelt, nicht als eigenständige Morpheme.
- Kein Token, das ausschließlich aus einer Randposition belegt ist, erhält allein deswegen einen Lexikoneintrag (Abschnitt C).
- Lexikon-Randartefakt-Check: Stämme/Präfixe, die zu > 60 % aus Randpositionen belegt sind, gelten als Kandidaten für Streichung/Umwidmung und sind vor Aufnahme ins Lexikon entsprechend zu prüfen.
- Die Normalisierung wird dokumentiert, nicht am Token selbst geändert — Transkriptionen bleiben unangetastet.
