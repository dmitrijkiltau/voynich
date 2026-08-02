# Audit-Schema

Im folgenden Schema wird alles erklärt, was für das Audit relevant ist. Die Codeblöcke sind Beispiele und 
umfassen somit nicht alle Regeln und Felder. Alles weitere befindet sich in der Entzifferungssystem-Datei und 
weiteren Quellen.

## Hilfsmittel

Drei Quellen, drei klar getrennte Zuständigkeiten. Die Grenze ist verbindlich:

| Quelle | Zuständig für | Autorität |
|---|---|---|
| **Python-Skripte** (`/mnt/project/`, siehe `README.md`) | ALLE Korpus-Aussagen: Attestierung, Erstbeleg, R43-Konsens, Positionen, CUT-Einzeltoken, Lexikon-Phantom-/Randcheck | **Autoritativ für den Korpus** |
| **JSON-API** (`https://voynich.kiltau.com/api/…`) | Prüfung gegen den kompilierten Bestandsstand: existiert ein Lexikon-Kandidat schon, welche Regel/Mapping ist definiert, aktuelle Backtest-/OP-Kennzahlen | **Autoritativ für den kompilierten Stand** (versioniert) |
| **Transkriptionen** (`fXXX[r|v].txt` im Projekt) | Wortlaut/Token-Basis für die Skripte und für Section F (Transkription) | **Autoritativ für den Wortlaut** |

**Verbindliche Regel:** Token-Level-Aussagen (kommt vor / Erstbeleg / wie oft / an welcher Position / R43-Score) 
werden **NIEMALS** aus der API oder der Entzifferungssystem-Datei abgeleitet, sondern **immer** über die Skripte 
(`corpus_grep.py`, `consensus.py`, `extract_tokens.py`, `cut.py`). Das gilt auch für den `frequency`-Block in 
`GET /api/lexicon/:eva` und für `/api/lexicon/frequencies`: Beide dürfen zur Orientierung gelesen werden (z. B. 
Plausibilisierung vor einem Skriptlauf), sind aber niemals zitierfähig für Attestierung, Erstbeleg, Häufigkeit 
oder Position in Audit-Dokumenten. Jede in Section B/C/E/F dokumentierte Korpuszahl stammt aus `corpus_grep.
py` / `consensus.py` / `extract_tokens.py` / `lexicon_edge_check.py`. `GET /api/folio/:slug` liefert neben den 
Metadaten zwei Textrepräsentationen: `paragraphs` (abgeleiteter Majority-Vote-Konsens mit Agreement-Scores) und 
`transcription` (Roh-Interlinear-Spiegel von voynich.nu, mehrschichtig H/C/F/…). Beide dienen ausschließlich der 
Sichtprüfung/Bestandskontrolle. Autoritativ für alle Korpus-Aussagen bleiben die lokalen `fXXX[r|v].txt` plus 
Skripte (vollständiger Korpus, Positionseinheiten-Konventionen, versionsunabhängig reproduzierbar).

**Konsensschwelle bei n Transkriptor-Layern.** Die Zahl der verfügbaren Layer variiert folioweise (H/C/F als 
Regelfall, einzelne Folios zusätzlich D/U/G/K/N/T/V — von n=2 bis n=8 im Projektbestand). Zitierfähig 
(Attestierung, Erstbeleg, R43-Score, Section-B/F- Aussagen) ist ein Locus bei **strikter Mehrheit `⌊n/2⌋+1`** 
der an diesem Locus verfügbaren Layer — bei n=3 also ≥ 2/3 (bestehende Praxis), bei n=4 ≥ 3/4, bei n=5 ≥ 3/5 
usw. `consensus.py --folio-report` gibt den Score bereits positionsweise als `X/n` korrekt aus; die Schwelle ist 
ausschließlich eine Interpretationsregel für diesen Wert. Ein Locus unterhalb der Schwelle (inkl. jedes 
Gleichstands, z. B. 2/4) gilt als Niedrigkonsens und ist nicht zitierfähig — dieselbe Behandlung wie bislang für 1/3.

**Positionseinheit:** Positionsangaben (R60 u. ä.) nennen explizit die Einheit: **Locus-Zeile** oder 
**Stolfi-Phrase** (`-` = Phrasenende, `=` = Paragraphenende; `extract_tokens.py --positions [--unit phrase]`, 
`lexicon_edge_check.py --unit phrase`). „Phrasenfinal“ heißt: letztes Token vor `-` oder `=`; paragraphenfinale 
Belege (`=`) werden als solche gekennzeichnet. Die Tokensegmentierung selbst ist von der Einheit unabhängig 
(`-`/`=` wirken immer als Worttrenner).

**Entzifferungssystem-Datei** (`voynich-entzifferungssystem-*.md`): gerenderter RAG-Export des kompilierten 
Stands (EVA→Hebräisch, Lexikon, Regeln, Belege, Konfidenz). Kein editierbares Quelldokument. Als 
Offline-/Überblicksreferenz nutzbar; für punktgenaue Bestandsprüfung ist die API vorzuziehen 
(versionsgenau, strukturiert).

**PetersenRef:** `voynich_petersenref.html` (`ANALYSIS_PETERSEN`) enthält ausschließlich Petersens 
Identifikation, ohne Zusatz oder Klammernotation.

Bestimmte Felder werden beim Build automatisch berechnet und dürfen nicht manuell gesetzt werden.

**Automatisch abgeleitete Regeln (niemals manuell setzen):** `R1`, `R2`, `R7`, `R11`, `R14`, `R15`, `R17`, `R19`, 
`R38`, `R41`, `R43`, `R58`, `R60`.

---

## API-Endpunkte (für den Audit relevant)

Basis-URL `https://voynich.kiltau.com`. Alle Antworten tragen ein `version`-Feld; nur mit dem aktuellen 
Entzifferungssystem-Stand abgleichen. Fehlende Ressourcen → `404`.

| Endpunkt | Zweck im Audit | Section |
|---|---|---|
| `GET /api/folio/:slug` | Bestandsstand eines Folios prüfen (ersetzt den früheren `/folio/fXXX.md`-Abruf; strukturiert, inkl. gespeicherter Metadaten). Antwort enthält `paragraphs` (Konsens) und `transcription` (Roh-Interlinear) — beide nur zur Sichtprüfung, siehe Hilfsmittel-Abschnitt. Bei fehlendem JSON im Chat die Ausgangsbasis. | B |
| `GET /api/lexicon/:eva` | Einzel-Lookup vor jedem neuen Section-C-Eintrag. Angereicherte Antwort: `data` (Bestandsprüfung), `segmentation` (ersetzt für Einzeleinträge den separaten `/api/segmentation`-Abruf beim Ableitungs-Test), `citingRules` und `alias` (Kollisions-/`relatedTo`-Vorprüfung, ergänzend zu `search`), `backtest` (Section E: Live-Status einer bestehenden Vorhersage, ersetzt `/api/backtest?perEntry=true` für Einzelchecks). Der `frequency`-Block ist rein orientierend — siehe verbindliche Regel oben. | C, D2, E |
| `GET /api/lexicon/search?q=…` | Substring-Suche nach verwandten/kollidierenden Formen (`relatedTo`, `≠`-Disambiguierung). | C |
| `GET /api/rules` · `GET /api/rules/:id` | Existenz und Definition einer Grammatikregel prüfen, bevor sie in `iconographic.rules` oder Section D referenziert/angelegt wird. | B, D |
| `GET /api/mapping` | EVA→Hebräisch inkl. Niqqud-Gruppen als Referenz. | allgemein |
| `GET /api/backtest` | Aktuellen Backtest-Stand (Typ I/II, Prozente, bestehende `entries`) prüfen, um Doppel-Einträge zu vermeiden. | E |
| `GET /api/cut` | OP5-Aggregatbericht (TopGap-Median, Top-1-Quote, Hotspot-Regeln, Verdict; nach Lesarten-Kollaps zusätzlich `coverage`, `exclusivityRate`, `classes`, `verdictCollapsed`, `collapsedCitable` — `verdictCollapsed` bewertet nur die Rate, `collapsedCitable` unabhängig davon, ob `readableSampleSize` die OP5-Mindestgröße 1000 erreicht). Seed ist jetzt fest auf 42 (`?seed=` überschreibbar) — ohne Parameter reproduzierbar und zitierfähig. Der Einzeltoken-CUT mit vollem Lesarten-Kollaps (`--collapse`, `--dump-ambiguous`) bleibt bei `cut.py`; dessen Kandidatenmengen weichen vom API-Generator ab (bekannte Zwei-Inventar-Architektur) und sind nicht direkt vergleichbar. Für OP5-Status. | F |
| `GET /api/entropy` | Gespeicherte OP3-H2-Kennzahlen (Manuskript, WLC in drei Vokalisierungsstufen, Generator-Kontrollwert) aus dem Entropie-Toolkit — statische Messergebnisse, nicht live berechnet. Antwort enthält `toolkit.downloadUrl` (absolut, z. B. `https://voynich.kiltau.com/downloads/entropy-validation.zip`). | F |
| `GET /api/word-length` | Gespeicherte OP1-Wortlängen-Kennzahlen (CV, Fensterkonzentration, Histogramm, Binomialfit, Affigierungstiefe) aus dem OP1-Toolkit — statische Messergebnisse, nicht live berechnet. Antwort enthält `toolkit.downloadUrl` (absolut, z. B. `https://voynich.kiltau.com/downloads/word-length-validation.zip`). | F |
| `GET /api/gibberish/stats` · `GET /api/gibberish/protocol` | App-interne Kontrollwerte für OP3: LEXICON-H2 (`conditionalEntropy`) und Generator-Multi-Run-H2. Kein Ersatz für `/api/entropy`. | F |
| `GET /api/segmentation` | Unabhängige korpusstatistische Gegenprobe für Affix-Kandidaten (Verzweigungsgrad, Support, matchRate gegen die Grammatiktabelle) vor jedem neuen `GRAMMAR_PREFIX`-/`GRAMMAR_SUFFIX`-Eintrag und als Plausibilitätscheck beim Ableitungs-Test. `clusters[].sharedBoundaryTags` ist ein Aggregat-Positionssignal (dominante Phrasen-/Paragraphenende-Rolle je Stamm, ggf. vor `{plant}`) und unterliegt derselben Positionseinheit-Konvention wie oben — kein Ersatz für eine skriptbasierte Positionsprüfung. Aggregatebene generell — ersetzt **keine** skriptbasierte Token-Level-Prüfung. | C, D2 |

**Bewusst NICHT im Audit-Workflow** (redundant zu Skripten oder nur Orientierung): `/api/lexicon` (Volldump), 
`/api/folios` (Lagenindex), `/api/gibberish/run`, `/api/gibberish/analyze`, `/api/translate`, 
`/api/lexicon/frequencies`. Bei Bedarf ad hoc nutzbar, aber nicht Teil des Audit-Standards — insbesondere 
ersetzen sie **keine** Skript-basierte Korpusprüfung. `frequencies` liefert Korpus-Zählungen über die API und 
kollidiert damit mit der verbindlichen Regel, Token-Level-Aussagen ausschließlich über die Skripte zu treffen; 
dieselben Zahlen sind als `frequency`-Block in `/api/lexicon/:eva` eingebettet und unterliegen derselben 
Einschränkung. `analyze` ist redundant zu `translate`/Skripten.

---

## Schema

Alle Import-Blöcke werden als Markdown-Codeblöcke (` ```yaml `) ausgegeben. Für alle Sektionen gilt **eine**
einheitliche Blockgrammatik:

```yaml
TARGET: STEM_WORDS        # Ziel, z. B. STEM_WORDS · RULES · R41 · BACKTEST · OP3 · FOLIO f2r
ACTION: NEW               # NEW (Default, darf entfallen) | UPDATE | DELETE
ENTRIES:
- feld: Wert              # ein Eintrag = ein `-`-Bullet …
  feld2: Wert             # … Folgezeilen `feld: Wert` gehören zum selben Eintrag
- feld: Wert              # nächster Eintrag
```

**Verbindliche Formatregeln:**

- Ein Eintrag = ein `-`-Bullet mit `feld: Wert`-Zeilen. Die Feldreihenfolge ist frei.
- **Nicht gesetzte oder unbekannte Felder werden weggelassen.** Es gibt keine Platzhalter — kein `.`, keine
  leeren Werte, kein „alle Felder aufzählen".
- Bei `ACTION: UPDATE` nur den Schlüssel des Eintrags (`eva` / `pred`) plus die tatsächlich geänderten Felder angeben.
- Mehrere `TARGET`-Abschnitte innerhalb eines Blocks werden durch `---` getrennt.
- Abweichungen von der Sektion B: Folio-Blöcke nutzen benannte `KEY: value`-Zeilen statt `ENTRIES:` (siehe dort);
  Backtest-Blöcke kennen zusätzlich `CHECKS:`.
- Der Import (`node scripts/import-audit.js <datei>`) läuft ohne `--write` als Dry-Run und meldet
  Format-Warnungen: unbekannte Feldnamen werden mit Liste der erlaubten Felder verworfen, Einträge ohne
  Pflichtfelder komplett übersprungen.

`note` (Section C) dient ausschließlich der Disambiguierung und nicht automatisch ableitbaren Einzelhinweisen 
(z. B. `≠ otchy`, morphologische Unsicherheiten). **NIEMALS** Attestierungs- oder Frequenzinformationen.

---

## B. Folio

IMMER wie für eine Dokumentation formulieren und nie als Arbeitsfortschritt oder Zwischenstand.

**Arbeitsablauf — Beobachtung vor Interpretation (verbindlich):** Die morphologische Beschreibung wird zuerst 
und unabhängig von jeder Artbestimmung vorgenommen. `ICONOGRAPHIC_PLANT_MORPHOLOGY` wird vollständig und rein 
deskriptiv ausgefüllt — jede der vier Merkmalsachsen (`RADIX`, `FOLIA`, `FLOS_FRUCTUS`, `CAULIS`) einzeln und 
detailgeprüft am Bild (Zoom/Crop auf Blattbasis, Wurzelform, Blüten-/Fruchtstand — siehe `folio_crop.py`, 
`README.md`; nicht aus der Übersicht schließen). Erst danach werden `ANALYSIS_BOTANICAL_ID` und 
`ANALYSIS_ALTERNATIVES` als Schlussfolgerung aus dieser Beschreibung abgeleitet — nie umgekehrt. Die 
Feldreihenfolge im Template (`ANALYSIS_*` vor `ICONOGRAPHIC_*`) spiegelt die JSON-Objektstruktur, nicht den 
Analyseablauf.

```yaml
TARGET: FOLIO f2r
REGISTER_TYPE: herbal
LANGUAGE_CLASS: A
WRITER_HAND: 1
ANALYSIS_CONTENT: Kornblume (Augenwasser)
ANALYSIS_BOTANICAL_ID: Centaurea cyanus
ANALYSIS_ALTERNATIVES: Papaver rhoeas(Blattform weicht ab)|Taxon2
ANALYSIS_PETERSEN: Centaurea cyanus (Plant 4)
ANALYSIS_PHARMACOLOGY: Augenwasser, entzündungshemmend
ANALYSIS_SIGNALS: ytoain=, saiin, aiin 8+ Komposita
ANALYSIS_STARS: ★★★★★
ICONOGRAPHIC_HAS_PLANT_MARKER: true
ICONOGRAPHIC_HAS_RED_STRUCTURE: true
ICONOGRAPHIC_TEXT_FREE_ZONES: radix,folia
ICONOGRAPHIC_LAYOUT_TYPE: vertical
ICONOGRAPHIC_RULES: R16
ICONOGRAPHIC_ILLUSTRATION_TYPE: Eine zentrierte, ganzseitige Pflanze ohne Hintergrundornamentik.
ICONOGRAPHIC_PLANT_MORPHOLOGY:
- RADIX: ...
- CAULIS: ...
- FOLIA: ...
- FLOS_FRUCTUS: ...
- COLORING: ...
- REEDS_COLORS: ...
ICONOGRAPHIC_LAYOUT_STRUCTURE: ...
```

**Formatregel (wichtig):** Die Folio-ID steht **immer im `TARGET`** (`TARGET: FOLIO f2r`). Alle Felder — die
Metadaten `REGISTER_TYPE`/`LANGUAGE_CLASS`/`WRITER_HAND` ebenso wie `ANALYSIS_*` und `ICONOGRAPHIC_*` — kommen
als einzelne `KEY: value`-Zeilen. `-`-Bullets gibt es nur unterhalb von `ICONOGRAPHIC_PLANT_MORPHOLOGY:` und
`ICONOGRAPHIC_RULES:` (jeweils ohne Wert auf der Schlüsselzeile). Nicht gesetzte Felder werden weggelassen.

- `ICONOGRAPHIC_PLANT_MORPHOLOGY`-Subfelder (`RADIX`, `CAULIS`, `FOLIA`, `FLOS_FRUCTUS`, `COLORING`) sind **reine Darstellungstexte** (keine Regel- oder Analyse-Information).
- `ICONOGRAPHIC_PLANT_MORPHOLOGY`.`REEDS_COLORS` enthält die Farbangaben nach Reeds (z. B. `red`, `green`, `blue`, ...).
- `ANALYSIS_CONTENT` potenzieller Pflanzenname, enthält jedoch NIE die botanische ID, diese liegt in `ANALYSIS_BOTANICAL_ID`.
- `ANALYSIS_STARS` wird nur bei Folios manuell gesetzt; Wert als Sterne (`★★★★`) oder Ganzzahl (1–5).
- `ANALYSIS_SIGNALS` wird beim Build **automatisch aus `consensus.py` injiziert** (Korpus-Signale des
  Folios) und **niemals manuell gesetzt oder überschrieben** — analog zu den automatisch abgeleiteten
  Regeln in `ICONOGRAPHIC_RULES` und dem TOTUS-Hinweis in `ICONOGRAPHIC_LAYOUT_STRUCTURE`. Der
  Beispielwert oben illustriert nur die Form des Feldinhalts, nicht eine manuelle Eingabe.
- `ANALYSIS_ALTERNATIVES` ist eine mit `|` getrennte Kandidatenliste (`Taxon1(note)|Taxon2(note)`).
  Das `note`-Feld ist optional, je Kandidat, und folgt derselben Diskretion wie das `note`-Feld
  in Section C (Lexikon): ausschließlich Disambiguierung bzw. Kurzvermerk zum Achsen-Abgleichsergebnis
  oder zur Quelle (z. B. `(Blattform weicht ab)`, `(Petersen)`) — **NIEMALS** Attestierungs- oder
  Frequenzaussagen.
- `ICONOGRAPHIC_LAYOUT_TYPE` beschreibt die Text-Bild-Anordnung und wird — wie `R16` in
  `ICONOGRAPHIC_RULES` — manuell vergeben, nicht automatisch abgeleitet. Ableitung erst nach
  vollständiger `ICONOGRAPHIC_PLANT_MORPHOLOGY`-Beschreibung, aus der direkten Beobachtung der
  Text-Bild-Zonen (Beobachtung-vor-Interpretation-Ablauf s. o.) — nicht aus einer Vorannahme über
  die Pflanzenart. Zulässige Werte:

  | Wert | Anordnung |
  |---|---|
  | `vertical` | Vertikale Zonentrennung: oben Blüte/Frucht, unten Blatt/Wurzelbereich |
  | `horizontal-bilateral` | Zweiseitige Anordnung auf Blütenhöhe (links/rechts) |
  | `horizontal-multi` | Mehrere Textzeilen, jede neben einem anderen Pflanzenteil (verschachtelt) |
  | `irregular` | Text als zusammenhängender Block ohne erkennbare Zonentrennung |

- `ICONOGRAPHIC_LAYOUT_STRUCTURE` bleibt manuell gepflegt, wird aber beim Build um einen
  automatischen TOTUS-Hinweis ergänzt, wenn alle vier Pflanzenzonen textfrei sind. Der
  TOTUS-Hinweis wird daher niemals manuell in das Feld geschrieben (Doppelpflege-/
  Divergenzgefahr) — analog zu den automatisch abgeleiteten Regeln in `ICONOGRAPHIC_RULES`.

**Zulässig:** botanisch-morphologische Beschreibung in sachlichem Dokumentationsstil
(Farbe, Form, Anordnung, Oberfläche, Größe).

**Unzulässig — gehört nicht hierher:**
- Regelreferenzen (`R14`, `R60 Korollar 3` usw.)
- Konfidenz-/Sternbewertungen (`★★★★★`, `✓`)
- Komparative Analyse oder Differentialdiagnostik
  (`„spricht gegen Erica, deren Blätter meist in Dreier-/Vierer-Wirteln stehen“`)
- Botanische Kandidaten-Diskussion oder Alternativabwägung
- Hinweise auf Text-Layout-Zonen (FOLIUM-Zone, CAULIS-Marker o. ä.)

Regelbelege und Alternativdiskussionen gehören in `ICONOGRAPHIC_RULES` (pro Regel als Wert) 
bzw. in `ANALYSIS_ALTERNATIVES` / `ANALYSIS_SIGNALS`. Die `ICONOGRAPHIC_PLANT_MORPHOLOGY`-Felder dürfen 
nur wiederholen, was sich am Bild direkt ablesen lässt — ohne analytischen Überbau.

**Merkmalskonvergenz für `ANALYSIS_BOTANICAL_ID`:** Die Haupt-ID muss auf Übereinstimmung mehrerer unabhängiger 
Merkmalsachsen beruhen (Wurzel · Blatt · Blüte/Frucht · Anordnung). Ein einzelnes konventionalisiertes 
Ikonografie-Motiv (z. B. anthropomorphe/zoomorphe Wurzel) ist nicht hinreichend für die Haupt-ID und begründet 
ausschließlich einen `ANALYSIS_ALTERNATIVES`-Eintrag. Widerspricht eine Merkmalsachse der Haupt-ID, wird der 
Widerspruch im `note`-Feld des betroffenen `ANALYSIS_ALTERNATIVES`-Eintrags (betroffene Achse + Achsen-Score, z. 
B. `(FOLIA weicht ab — 3/4)`) sowie in der Audit-Zusammenfassung (Section G) dokumentiert und `ANALYSIS_STARS` 
entsprechend gesenkt. **Nicht** in `ANALYSIS_SIGNALS`: dieses Feld ist auto-injiziert (s. o.) und wird nie 
manuell gesetzt.

```yaml
TARGET: FOLIO f2r
ICONOGRAPHIC_RULES:
- R16: Typ 1 (horizontales Mehrsegment): drei Blütenstiele gliedern P.2–P.6 in drei bis vier Textsegmente.
```

Regel-Einträge werden in die bestehenden `iconographic.rules` gemergt (Belegtext nach dem `:`; nur Regel-ID
ohne `:` ist ebenfalls zulässig). Negativ-Befunde (`applicable=false`) werden NICHT als
`ICONOGRAPHIC_RULES`-Eintrag geführt.

Felder entfernen (`KEYS:` listet die zu löschenden Top-Level-Felder der Folio-JSON):

```yaml
TARGET: FOLIO f2r
ACTION: DELETE
KEYS: iconographic, registerType
```

`ICONOGRAPHIC_HAS_PLANT_MARKER`: nur `true` setzen, wenn in der Transkription explizit als `{plant}` markierte 
Tokens vorhanden sind.

Die Regeln `R1`, `R2`, `R7`, `R11`, `R14`, `R15`, `R17`, `R19`, `R38`, `R58`, `R60` in `ICONOGRAPHIC_RULES` werden automatisch aus Transkription und Iconographie-Daten abgeleitet und müssen nicht manuell gepflegt werden. Manuelle Einträge überschreiben die automatische Ableitung. **Nur nicht-automatische Regeln wie `R16` hier eintragen.**

**`corpus`-Feld bei nicht-`checks`-basierten Regeln (z. B. `R16`):** Das `corpus`-Feld (`A`/`B`/`AB`) wird bei 
Regeln ohne `checks` (u. a. `R16`) manuell gepflegt und **aggregiert die tatsächliche Currier-Zuordnung der 
zitierenden Folios** — es ist keine linguistische Vorfestlegung, sondern eine Bestandsangabe. Zitiert ein Audit 
eine solche Regel (`ICONOGRAPHIC_RULES`-Eintrag) auf einem Folio, dessen Currier-Klasse (`languageClass`, lokal 
`$L=` im Stolfi-Header) nicht im aktuellen `corpus`-Wert der Regel enthalten ist, **muss** das `corpus`-Feld im 
selben Audit korrigiert werden (`A`→`AB` bzw. `B`→`AB`) — nicht erst nach weiteren Belegen abgewartet werden, da bereits ein einziger gegenläufiger Beleg die bisherige Angabe widerlegt. Diese Korrektur ist eine 
Metadaten-Berichtigung einer **bestehenden** Regel, keine Neuanlage, und unterliegt daher **nicht** dem 
Grammatikregel-Moratorium (das ausschließlich neue R-Nummern betrifft). Vor jedem `ICONOGRAPHIC_RULES`-Eintrag 
für eine nicht-`checks`-Regel prüft das Audit deshalb kurz per `grep '\$L=' fXXX[r|v].txt` (bzw. `languageClass` 
aus der API) die Currier-Klasse aller bereits in der Regel gelisteten Folios (`folioEvidence`/`folioIds`) gegen 
die des neu zitierenden Folios.

---

## C. Lexikon

Neue Einträge müssen korrekte `eva`, (`morph`), `heb` und `de`-Werte enthalten. Alle anderen Felder sind 
optional, jedoch korrekt zu setzen (siehe andere Einträge), wenn bekannt. **Nicht bekannte Felder werden 
weggelassen** — nie mit Platzhaltern gefüllt.

**Ableitungs-Test (Abgrenzung `STEM_WORDS` vs. Ableitungs-Sektion):** Lässt sich der Eintrag als 
`morph = <produktives Affix> + <bereits gelisteter Stamm>` schreiben (Affix = eines der produktiven Präfixe 
`ch-/d-/do-/e-/k-/l-/o-/ol-/p-/qo-/s-/sh-/she-/sho-/t-/y-` bzw. ein produktives Suffix wie 
`-y/-dy/-al/-o/-m/-s`, Stamm = ein Eintrag in `STEM_WORDS`)?

- **Ja** → abgeleitete Form. Muss ein `morph`-Feld tragen und in die Sektion ihres Kopfes:
  - reine Präfix-Ableitung → `PREF_<Präfixcluster>` (z. B. `k- + shody` → `PREF_K`)
  - Stamm + Suffix / Stamm + Stamm (Kompositum) → `SYNTAX_<Kopf>` (z. B. `or + -al` → `SYNTAX_OR`)
- **Nein** (Stamm nicht gelistet, oder Bedeutung nicht kompositionell/idiomatisch verfestigt) → `STEM_WORDS`, **ohne** `morph`-Feld.

**Invariante:** `morph` vorhanden ⟺ Eintrag steht in einer Ableitungs-Sektion. Kein Eintrag darf 
in `STEM_WORDS` stehen und gleichzeitig aus (Affix + gelistetem Stamm) zerlegbar sein.

Neue Einträge einfügen (bereits vorhandene `eva`-Werte werden übersprungen). Minimalform — nur die
Pflichtfelder plus das, was tatsächlich bekannt ist:

```yaml
TARGET: STEM_WORDS
ENTRIES:
- eva: aiin
  heb: עַיִן
  de: Auge / Quelle
  layer: Mischna-Hebräisch
  rulesApplied: R42
- eva: chom
  heb: חֹם
  de: Wärme / Hitze
  layer: Mischna-Hebräisch
  rulesApplied: R42
  register: medizinisch
  relatedTo: Schwesterform|cham
---
TARGET: PREF_D
ENTRIES:
- eva: daid
  morph: d- + ai + d-
  heb: דַּאִידַּ
  de: ? / dauerhaft
  uncertain: true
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

Bestehende Einträge aktualisieren (`ACTION: UPDATE`, Schlüssel: `eva`, **nur** die geänderten Felder):

```yaml
TARGET: STEM_WORDS
ACTION: UPDATE
ENTRIES:
- eva: aiin
  de: Auge / Quelle / Brunnen
  note: CAULIS-Marker
```

Einträge entfernen (`ACTION: DELETE`, Schlüssel: `eva`):

```yaml
TARGET: STEM_WORDS
ACTION: DELETE
ENTRIES:
- eva: aiin
---
TARGET: ALIAS
ACTION: DELETE
ENTRIES:
- eva: chol
```

**Erlaubte `TARGET`-Werte:** `STEM_WORDS` | `PREF_[CH|D|DO|E|K|L|O|OL|P|QO|S|SH|SHE|SHO|T|Y]` | `SYNTAX_[CHOK|DAIIN|DAL|DOL|KOL|OR|OT|PCHO|SAR|SHEOL|SHO|SHOL]` | `SYNTAX_MISC` | `ALIAS`

**Felder** (erlaubt: `eva`, `morph`, `heb`, `de`, `layer`, `confidenceStars`, `register`, `textFunc`, `note`, `relatedTo`, `uncertain`, `rulesApplied`):
- `de`: nur deutsche Bedeutung, keine morphologische Analyse oder Kontextinformationen
- `rulesApplied`: kommagetrennte Liste (`R42, R16`), nur manuell bestätigte Regeln. Die automatisch eingetragenen Regeln (`R2`, `R7`, `R11`, `R14`, `R15`, `R17`, `R19`, `R38`, `R41`, `R43`, `R58`, `R60`) NIE hier aufführen.
- `uncertain`: nur für Präfixe bei uneindeutiger morphologischer Analyse; nur mit Wert `true` angeben, sonst weglassen
- `register`: `medizinisch` | `balneologisch` | `botanisch` | `astronomisch` | `pharmakologisch` | `ikonographisch` | `Pigment` | `Zutaten` | `temporal`
- `textFunc`: `Kolophon` | `Schlussformel` | `Eröffnungsterm` | `CAULIS-Marker` | `Diagnosesiegel` | `Heilungszeichen` | `Warnsignal` | `Prognose` | `Diagnose` | `Ringstruktur` | `FLOS-Block` | `Zeilenabschluss` | `Scheol-Block`
- `relatedTo`: Wert im Format `Typ|eva` (z. B. `Vollform|dair`), nur bei morphologisch verwandten EVA-Formen; Typ z. B. `Vollform` | `Schwesterform` | `Abkürzung` | `Kompaktform` | ...

**Suffixformen-Regel:** Stamm+Suffix und Stamm+Stamm gehen nach `SYNTAX_<Kopf ihrer Wurzel>` 
(nicht `PREF_*`, nicht `STEM_WORDS`) — analog zu bestehenden `oro`/`ory`/`oraiin` in `SYNTAX_OR`.

---

## D. Grammatikregeln

Neue Regeln (Pflichtfelder: `id`, `focus`, `syntax`; erlaubt zusätzlich: `notes`, `confidenceStars`):

```yaml
TARGET: RULES
ACTION: NEW
ENTRIES:
- id: R9
  focus: Refrain-Wörter — Anker-Position (3–5× pro Folio)
  syntax: 3–5× pro Folio in definierter Anker-Position
  confidenceStars: 4
```

Regel entfernen:

```yaml
TARGET: R9
ACTION: DELETE
```

Bestehende Regel aktualisieren (`ACTION: UPDATE`; die Regel-ID steht im `TARGET`, **nur** geänderte Felder angeben):

```yaml
TARGET: R41
ACTION: UPDATE
ENTRIES:
- syntax: <neue Syntax>
  notes: <neue Notiz>
```

`notes` ist das einzige Feld, das manuell gepflegte Evidenz ohne anderen Ort in der
Datenstruktur trägt (z. B. R65) — über `ACTION: UPDATE` korrigierbar wie jedes andere
Feld.

---

## D2. Grammatik-Präfixe / Suffixe

Neue Einträge (Pflichtfelder: `eva`, `heb`, `fn`):

```yaml
TARGET: GRAMMAR_SUFFIX
ENTRIES:
- eva: -t
  heb: תָּם
  fn: „vollständig/ganz“ — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden
  confidenceStars: 3
```

Bestehenden Eintrag aktualisieren (Schlüssel: `eva`, nur geänderte Felder):

```yaml
TARGET: GRAMMAR_PREFIX
ACTION: UPDATE
ENTRIES:
- eva: t-
  fn: Imperfekt 3. Pers. Sg. Fem. / 2. Pers. (aktualisierte Beschreibung)
```

Eintrag entfernen:

```yaml
TARGET: GRAMMAR_SUFFIX
ACTION: DELETE
ENTRIES:
- eva: -t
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

Nur bei tatsächlichem Korpusfund (verifiziert über die Skripte). Der Import fügt ausschließlich **Typ-II-Einträge** hinzu — Typ-I-Anker sind eingefroren.
CHECKS sind ausschließlich für Tokens gedacht, die als neue Backtest-Einträge hinzukommen — nicht als Attestierungsnachweis für bereits im Korpus bekannte Wörter.
Vor dem Anlegen: `GET /api/backtest` prüfen, ob `pred` schon in `entries` steht (sonst `ACTION: UPDATE` statt Neueintrag).

Neue Einträge (Pflichtfelder: `pred`, `heb`, `result`, `context`):

```yaml
TARGET: BACKTEST
ENTRIES:
- pred: shoiin
  heb: שׁוֹ+עַיִן
  result: ✓ f10v P4 + P6
  context: Doppelbeleg auf demselben Folio
```

Aktualisieren (`ACTION: UPDATE`, Schlüssel: `pred`, nur geänderte Felder):

```yaml
TARGET: BACKTEST
ACTION: UPDATE
ENTRIES:
- pred: shoiin
  result: ✓ f10v P4 + P6 + f7r P.7
  context: Dreifachbeleg
```

Entfernen (`ACTION: DELETE`, Schlüssel: `pred`):

```yaml
TARGET: BACKTEST
ACTION: DELETE
ENTRIES:
- pred: shoiin
```

Automatisierte Constraints hinzufügen (`CHECKS:`; Pflichtfelder: `pred`, `folio`, `require`):

```yaml
TARGET: BACKTEST
CHECKS:
- pred: sheol
  folio: f103r
  require: lineEnd
- pred: daiin
  folio: f57r
  require: exists
- pred: dam
  folio: f57r
  require: lineEnd
  match: suffix
- pred: chedy
  folio: f103r
  require: count
  min: 10
- pred: sheoldam
  folio: f3r
  require: paragraph
  para: P.9
```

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

## F. Open Problems

Kennzahlen für Status-Begründungen abrufen: **OP5/CUT** → `GET /api/cut` (Verdict, TopGap-Median, Hotspot-Regeln, sowie `coverage`/`exclusivityRate` nach Lesarten-Kollaps); **OP3/Entropie** → `GET /api/entropy` (gespeicherte H2-Kennzahlen aus dem Entropie-Toolkit: Manuskript, WLC in drei Vokalisierungsstufen, Generator-Kontrollwert); **OP1/Wortlänge** → `GET /api/word-length` (gespeicherte Kennzahlen aus dem OP1-Toolkit, z. B. CV 0,347 — zur Verifikation des entlasteten Status bzw. nach Korpusänderungen). Die Gibberish-Endpunkte (`GET /api/gibberish/stats`, `GET /api/gibberish/protocol`) liefern nur die app-internen Kontrollwerte (LEXICON-H2, Generator-Multi-Run-H2) und ersetzen `/api/entropy` nicht. Der Einzeltoken-CUT bleibt bei `cut.py`.

Status-Update eines bestehenden Open Problems (`TARGET`: die OP-Nummer, z. B. `OP3`, `OP5`, `OP-A`; Felder: `status`, `problem`, `hypothesis` — nur die geänderten angeben):

```yaml
TARGET: OP3
ACTION: UPDATE
ENTRIES:
- status: teilweise offen
  problem: Begründung des neuen Status
```

Neues Open Problem anlegen (Pflichtfelder: `id`, `title`, `problem`; zusätzlich erlaubt: `severity`, `hypothesis`, `status`). Zurückhaltend einsetzen — nur wenn das Audit einen tatsächlich neuen, eigenständigen Problemkomplex belegt, der sich keinem bestehenden OP zuordnen lässt:

```yaml
TARGET: OPEN_PROBLEMS
ACTION: NEW
ENTRIES:
- id: OP14
  title: Kurztitel des Problems
  severity: mittel
  problem: Beschreibung des offenen Problems
  hypothesis: Arbeitshypothese
  status: offen
```

- `severity`: `hoch` | `mittel` | `niedrig-mittel` (bestehende Praxis)
- `status`: z. B. `offen` | `teilweise offen` | `ausstehend` | `geprüft/entlastet`
- `ACTION: DELETE` wird für Open Problems nicht unterstützt.