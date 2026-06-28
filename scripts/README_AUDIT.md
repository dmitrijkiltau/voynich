# Audit-Schema

## Hilfsmittel

- **Mapping-Datei** (`voynich-mapping-*.md`): Kompilierte Datenbasis mit EVA → Hebräisch-Mapping, Lexikon, Grammatikregeln, Korpusbelegen und Konfidenzmodellen. Gilt als normative Arbeitsgrundlage.
- **Mapping-Folio-Metadaten:** können gegen `https://voynich.kiltau.com/folio/fXXX[r|v].md` geprüft werden
- **Folio-Transkriptionen:** immer die TXT-Dateien im Projekt verwenden

Die Mapping-Datei ist ein gerenderter Export — kein editierbares Quelldokument. Bestimmte Felder werden beim Build automatisch berechnet.

---

## Schema

Alle Import-Blöcke werden als Markdown-Codeblöcke ausgegeben. Mehrere `TARGET`-Abschnitte innerhalb eines Blocks werden durch `---` getrennt. `.` steht für: leer / nicht angegeben.

MERKEN: **Automatisch berechnet — NIEMALS manuell setzen (Section C, Lexikon):** `confidenceStars`, `isAnchor`, `anchorFolio`, `evidence`, `candidate`; in `rulesApplied`: R2, R19, R41, R43.

Bei Grammatikregeln (Section D) gilt abweichend: `confidenceStars` bleibt manuell kuratiertes Werturteil (Sternstufe hängt nicht nur von Belegzahl ab, sondern von struktureller Eindeutigkeit); Änderungen daran gehören zusätzlich immer in `RULES_CHANGELOG`, niemals als Fließtext in `notes`. `evidence`/`folioIds`/`folioCount`/`r43` werden automatisch aus `notes` + Token-Index + `iconographic.rules`-Tags der Folio-JSONs abgeleitet (s. `getRuleMeta`/`index.js`). `evidence` (Section D) wird automatisch aus `iconographic.rules[ruleId]` aller zitierenden Folios (primär) + Rest-`notes` (Fallback für nicht-migrierte Folios / nicht-ikonographische Regeln) zusammengeführt. `notes` enthält nur noch: korpusweite Aggregate, Belege zu Folios ohne JSON, und reine Token-/Morphologie-Regeln (R19, R28, R37, R43 …). Wird ein in `notes` zitiertes Folio JSON-auditiert, MUSS die Zeile gleichzeitig aus `notes` entfernt und als `iconographic.rules[ruleId]` im Folio gesetzt werden.

`notes` (Section D) enthält ausschließlich atomare Belegitems im Format `fXXX[r|v] P.n: <EVA> [— Kurzhinweis]`. **Unzulässig:** Folio-Zähler in Klammern ("(2 Folios)") und Sternstufungs-Kommentare ("Wiederaufstufung auf ★★★") — beide dupliziert bereits automatisch gerenderte UI-Elemente (Folios-Chip-Leiste bzw. `confidenceStars`/Changelog). Ordinalwörter ("Erstbeleg"/"Zweitbeleg"/"n. Beleg") sind nicht zwingend verboten, aber zu vermeiden — sie veralten erfahrungsgemäß unbemerkt (s. R55, v9.3.0) und tragen keine Information über die Listenposition hinaus.

`note` dient ausschließlich der Disambiguierung und nicht automatisch ableitbaren Einzelhinweisen (z. B. `≠ otchy`, morphologische Unsicherheiten). **NIEMALS** Attestierungs- oder Frequenzinformationen.

---

## B. Folio

IMMER wie für eine Dokumentation formulieren und nie als Arbeitsfortschritt oder Zwischenstand.

```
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
ICONOGRAPHIC_RULES: R14,R16,R38,R60
ICONOGRAPHIC_ILLUSTRATION_TYPE: Eine zentrierte, ganzseitige Pflanze ohne Hintergrundornamentik.
ICONOGRAPHIC_PLANT_MORPHOLOGY:
- RADIX: ...
- CAULIS: ...
- FOLIA: ...
- FLOS_FRUCTUS: ...
- COLORING: ...
ICONOGRAPHIC_LAYOUT_STRUCTURE: ...
```

- `ICONOGRAPHIC_PLANT_MORPHOLOGY`-Subfelder (`RADIX`, `CAULIS`, `FOLIA`, `FLOS_FRUCTUS`, `COLORING`) sind **reine Darstellungstexte**: Sie erscheinen im Folio-Viewer direkt als Tooltip über der Abbildung und sind damit öffentlich sichtbar.
- `ANALYSIS_CONTENT` enthält NIE die botanische ID, diese liegt in `ANALYSIS_BOTANICAL_ID`.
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
bzw. in `ANALYSIS_ALTERNATIVES` / `ANALYSIS_SIGNALS`. Die `plantMorphology`-Felder dürfen
nur wiederholen, was sich am Bild direkt ablesen lässt — ohne analytischen Überbau.

`ICONOGRAPHIC_RULES` setzt Regel-Mitgliedschaft. Schlüssel = Regel trifft auf dieses Folio zu (zählt für `folioCount`/R43). Wert = per-Folio-Evidenz/Interpretation; wenn `plantMorphology`/`layoutStructure`/`analysis` den Regelbezug bereits erklären, dann hierhin ändern und von den anderen Feldern entfernen. Merge-Semantik pro Schlüssel: `iconographic.rules.R14` setzt/überschreibt nur R14, nicht das ganze Objekt.

```
TARGET: FOLIO f2r
ACTION: REPLACE
FIELDS: iconographic.rules
VALUES:
- R14: Wurzel dunkel übermalt (Terracotta/Dunkelrot) und dadurch textfrei (Ebene 1) — »kopfloser Strichmann mit ausgestreckten Armen und greifenden Händen« nach Stolfi.
- R16: Typ 1 (horizontales Mehrsegment): drei Blütenstiele gliedern P.2–P.6 in drei bis vier Textsegmente.
- R38: {plant} steht nicht am Paragraphenanfang (konform mit Quire A); Ausnahme P.7, das mit chol.dan={plant} endet — Kolophon-Abschluss (=) geht dem terminalen {plant} unmittelbar voraus.
- R60: RADIX-Dunkelrot textfrei (Beleg 11); Layouttyp Mischform aus Typ A und C; FOLIUM ebenfalls textfrei (Korollar 3).
```

Das frühere Feld `iconographic.r60` (`applicable`/`note`) entfällt — R60 wird wie jede andere Regel als Schlüssel in `rules` geführt. Negativ-Befunde (applicable:false) werden nicht als Schlüssel geführt.

Felder entfernen:

```
TARGET: FOLIO
ACTION: DELETE
FIELDS: folio|iconographic|registerType
VALUE: f2r
```

`ICONOGRAPHIC_HAS_PLANT_MARKER`: nur `true` setzen, wenn in der Transkription explizit als `{plant}` markierte Tokens vorhanden sind.

---

## C. Lexikon

Neue Einträge einfügen (bereits vorhandene `eva`-Werte werden übersprungen):

```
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

```
TARGET: STEM_WORDS
ACTION: UPDATE
FIELDS: eva|de|note
VALUES:
- aiin|Auge / Quelle / Brunnen|CAULIS-Marker
```

Einträge entfernen (`ACTION: DELETE`, Schlüssel: `eva`):

```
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
- `rulesApplied`: nur manuell bestätigte Regeln (R2, R19, R41, R43 nicht eintragen — automatisch)
- `uncertain`: nur für Präfixe bei uneindeutiger morphologischer Analyse
- `register`: `medizinisch` | `balneologisch` | `botanisch` | `astronomisch` | `pharmakologisch` | `ikonographisch` | `Pigment` | `Zutaten` | `temporal`
- `textFunc`: `Kolophon` | `Schlussformel` | `Eröffnungsterm` | `CAULIS-Marker` | `Diagnosesiegel` | `Heilungszeichen` | `Warnsignal` | `Prognose` | `Diagnose` | `Ringstruktur` | `FLOS-Block` | `Zeilenabschluss` | `Scheol-Block`

---

## D. Grammatikregeln

Neue Regeln:

```
TARGET: NEW
FIELDS: id|name/focus|syntax|notes|confidenceStars
VALUES:
- R9|Refrain-Wörter — Anker-Position (3–5× pro Folio)|3–5× pro Folio in definierter Anker-Position|dam in f57r (4×), dal in f103r P.1 (3×)|4
```

Bestehende Regel aktualisieren (nur die Felder angeben, die sich tatsächlich ändern):

```
TARGET: R13
FIELDS: notes
VALUE: f103r P.3,17,20; f103v: 5/5 or-Paragraphen sternlos
```

Regel entfernen:

```
TARGET: R9
ACTION: DELETE
```

---

## D2. Grammatik-Präfixe / Suffixe

Neue Einträge:

```
TARGET: GRAMMAR_SUFFIX
FIELDS: eva|heb|fn|confidenceStars
VALUES:
- -t|תָּם|„vollständig/ganz" — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden|3
```

Bestehenden Eintrag aktualisieren:

```
TARGET: GRAMMAR_PREFIX
ACTION: UPDATE
FIELDS: eva|fn
VALUES:
- t-|Imperfekt 3. Pers. Sg. Fem. / 2. Pers. (aktualisierte Beschreibung)
```

Eintrag entfernen:

```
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

MERKEN: **Automatisch berechnet — NIEMALS manuell setzen** gilt hier nicht; alle vier Felder sind manuell pflegbar.

---

## E. Rückwärtstests

Nur bei tatsächlichem Korpusfund. Der Import fügt ausschließlich **Typ-II-Einträge** hinzu — Typ-I-Anker sind eingefroren.

Neue Einträge:

```
TARGET: BACKTEST
FIELDS: pred|heb|result|context
VALUES:
- shoiin|שׁוֹ+עַיִן|✓ f10v P4 + P6|Doppelbeleg auf demselben Folio
```

Aktualisieren (`ACTION: UPDATE`, Schlüssel: `pred`):

```
TARGET: BACKTEST
ACTION: UPDATE
FIELDS: pred|result|context
VALUES:
- shoiin|✓ f10v P4 + P6 + f7r P.7|Dreifachbeleg
```

Entfernen (`ACTION: DELETE`, Schlüssel: `pred`):

```
TARGET: BACKTEST
ACTION: DELETE
VALUES:
- shoiin
```

Automatisierte Constraints hinzufügen (`CHECKS:`):

```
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
