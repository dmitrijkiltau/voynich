# Test 2 – Deutsch im Parallelvergleich: eingefrorenes Design

**Design-Hash (SHA-256 von `frozen2/design.json`):** `e4d92f8f54079d6e900ea66bc001c70d97f9eb68f85d46b3e77e874b41ffcbb9`

**Bezug:** Test 1, Hash `a2a07257…`.

**Status:** eingefroren, **noch nicht gegen Voynich gemessen**.

## 1. Fragen

**F1 (Hauptfrage):** Ist der hebräische Vorsprung bei Zipf α und Hapax-Anteil aus Test 1 hebräisch-spezifisch? Oder zeigt eine andere Sprache denselben Effekt?

Test 1 hat diesen Vorsprung nur beobachtet (B4). Deutsch ist die Gegenprobe: eine Sprache mit langen Wörtern und vielen Konsonantenhäufungen, aber kein Hebräisch.

**F2 (Ergänzung):** Wie schneiden Hebräisch, Latein und Deutsch nach der Sechs-Kennzahlen-Regel aus Test 1 ab, wenn alle **denselben Text** enthalten?

## 2. Warum ein Parallelvergleich

In Test 1 unterschieden sich nicht nur die Sprachen, sondern auch die Inhalte (Bäume, Ritualrecht, Dichtung, Philosophie). Hier enthalten alle drei Klartexte **das 1. Buch Mose ab Vers 1:1**. Ein Unterschied kann also nicht am Thema liegen.

| Kürzel | Text | Quelle |
|---|---|---|
| `hebrew_genesis_wlc` | Genesis, Westminster Leningrad Codex, Konsonantentext | openscriptures/morphhb (dieselbe WLC wie in der Validierung) |
| `latin_genesis_vulgate` | Genesis, Vulgata Clementina | scrollmapper/bible_databases |
| `german_genesis_elberfelder1871` | Genesis, Elberfelder Bibel 1871 (gemeinfrei) | scrollmapper/bible_databases |

**Warum die Elberfelder:**
- Eine Luther-Fassung von 1545 (modernisierte Rechtschreibung) liegt zwar vor, ist aber OCR-beschädigt: kein einziges ä oder ö in der ganzen Genesis, dafür „dafi“ statt „daß“, „Agypten“ statt „Ägypten“.
- Die Elberfelder ist sauber.
- Andere deutsche Quellen sind aus dieser Umgebung nicht erreichbar: Wikisource, Gutenberg, DTA und eBible sind gesperrt.

**Gleiche Länge:** Alle Texte haben 52.641 Buchstaben (wie in Test 1) und Zeilen zu 50 Buchstaben. Weil Hebräisch ohne Vokale dichter ist, deckt der hebräische Text etwas mehr Kapitel ab als der deutsche.

## 3. Chiffre und Übertragung (unverändert aus Test 1)

- Es ist dieselbe Implementierung wie in Test 1; ihr Hash wird beim Lauf geprüft.
- **Hebräisch:** Die Buchstabenzuordnung aus Test 1 (Mischna-Ränge) wird **unverändert** übernommen, nicht neu an die Genesis angepasst.
- **Latein und Deutsch:** Greshkos `clean_line()`, genau wie Plinius und Dante in Test 1. Für das Deutsche heißt das:
  - Umlaute verlieren ihre Punkte (ä→a);
  - ß→ss, W→UU, J→I, K→C.
  - Beispiel: „war wüst“ wird zu `uuaruuust`.
  - So behandelt Greshko jede lateinschriftliche Vorlage, und Deutsch bekommt keine Sonderbehandlung.

**Prüfpunkt für dich:** Das W→UU verändert deutsche Buchstabenstatistik stärker als lateinische. Die Alternative wäre eine eigene Rangübertragung wie beim Hebräischen. Das wäre aber eine zweite, neu einzufrierende Variante.

## 4. Messung

Wie Test 1: 10 Seeds, die ersten 34.000 Chiffre-Tokens, dieselben sechs Kennzahlen, dieselbe Voynich-Referenz.

## 5. Entscheidungsregeln (vorab festgelegt)

**F1**, getrennt für Zipf α und Hapax-Anteil:

- **Schritt 0:** Der hebräische Vorsprung gilt im Parallelvergleich nur dann als **repliziert**, wenn alle hebräischen Seeds über allen lateinischen liegen. Sonst wird „nicht repliziert“ berichtet.
- **Einordnung des Deutschen:**
  - **hebräisch-artig**: deutsche und lateinische Seed-Spannen überschneiden sich nicht, und Deutsch liegt im Mittel näher am Hebräischen;
  - **lateinisch-artig**: deutsche und hebräische Spannen überschneiden sich nicht, und Deutsch liegt näher am Lateinischen;
  - sonst **unklar**.
- **Schluss:**

| Ergebnis | Bedeutung |
|---|---|
| Deutsch bei beiden Kennzahlen hebräisch-artig | Vorsprung **nicht hebräisch-spezifisch**, sondern eine Eigenschaft der Buchstabenstatistik |
| Deutsch bei beiden lateinisch-artig | **vereinbar mit** hebräisch-spezifisch (mit nur einer Vergleichssprache, also kein Beweis) |
| alles andere | **unklar** |

**F2:** Die Sechs-Kennzahlen-Regel aus Test 1 für die Paare Hebräisch–Latein, Deutsch–Latein und Deutsch–Hebräisch.

**Beschreibend, ohne Entscheidung:** Die Buchstabenpaar-Entropie H(cᵢ|cᵢ₋₁) jedes Klartexts aus Test 1 und 2 neben seinem Hapax-Anteil und Zipf α. Damit lässt sich sehen, ob „flachere Buchstabenpaare → mehr Einmalwörter“ trägt.

## 6. Grenzen (vorab benannt)

- Ein Bibeltext ist nur ein Genre. Der Parallelvergleich kontrolliert den Inhalt, verallgemeinert aber nicht auf Fachprosa wie ein Kräuterbuch.
- Die Elberfelder ist neuhochdeutsch (19. Jh.), nicht frühneuhochdeutsch. Für ein Manuskript des 15. Jh. wäre ein älterer Text passender, ist aber hier nicht in brauchbarer Qualität erreichbar.
- Mit einer einzigen Vergleichssprache kann F1 die Spezifität höchstens widerlegen, nicht belegen.
