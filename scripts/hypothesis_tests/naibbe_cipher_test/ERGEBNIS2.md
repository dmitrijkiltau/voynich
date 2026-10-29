# Test 2 – Deutsch im Parallelvergleich: Ergebnis

**Datum:** 28.10.2026

**Design:** Hash `e4d92f8f54079d6e900ea66bc001c70d97f9eb68f85d46b3e77e874b41ffcbb9`, unverändert gemessen. Alle Integritätsprüfungen in `run_test2.py` bestanden.

## 0. Reproduktion in neuer Arbeitsumgebung (vor der Messung)

Der Lauf fand in einer neuen Umgebung statt. Das Paket enthielt Test 1, aber nicht `frozen2/` und nicht die beiden Projekt-Hilfsmodule, die `metrics.py` einbindet.

| Prüfung | Ergebnis |
|---|---|
| Greshko-Tabellen neu geladen | Hash `4e7cfd54…` identisch |
| Voynich-Referenz neu geladen (`/api/lexicon/frequencies?limit=100000`, API 9.12.0) | 39.144 Tokens, Werte identisch mit Test 1 |
| `h1_h2` und `zipf_stats` **nachgebaut** (Original nicht verfügbar) | alle **400** gespeicherten Einzelwerte aus Test 1 (4 Texte + Voynich, je 10 Seeds) exakt reproduziert, 0 Abweichungen |
| `freeze2.py` neu ausgeführt | Design-Hash `e4d92f8f…` **bytegenau** reproduziert, damit auch alle drei Klartexte |

Der Nachbau ist nur über diese Übereinstimmung abgesichert, nicht über den Originalcode.

## 1. Urteil nach vorab festgelegter Regel

**F1 (Ist der hebräische Vorsprung hebräisch-spezifisch?): UNKLAR.**

| Kennzahl | Schritt 0: Vorsprung repliziert? | Hebr. | Lat. | Dt. | Deutsch |
|---|---|---|---|---|---|
| Zipf α | ja | 0,936 | 0,918 | **0,947** | hebräisch-artig |
| Hapax-Anteil | ja | 0,451 | 0,409 | 0,430 | lateinisch-artig (knapp) |

**F2 (Sechs-Kennzahlen-Regel, Abstand zum Manuskript):**

| Paar | H1 | H2 | Positionsbindung | Zipf α | Hapax | Wortlänge | Urteil |
|---|---|---|---|---|---|---|---|
| Hebräisch vs. Latein | gleich | näher | gleich | näher | näher | gleich | **gleichwertig** |
| Deutsch vs. Latein | ferner | ferner | ferner | näher | gleich | ferner | **schlechter** |
| Deutsch vs. Hebräisch | ferner | ferner | ferner | gleich | ferner | ferner | **schlechter** |

## 2. Werte (Seed-Spannen über 10 Seeds)

| Kennzahl | Voynich | Hebräisch (WLC) | Latein (Vulgata) | Deutsch (Elberfelder) |
|---|---|---|---|---|
| H1 | 3,863 | 3,861–3,868 | 3,863–3,868 | 3,834–3,842 |
| H2 | 2,116 | 2,007–2,016 | 1,998–2,005 | 1,971–1,981 |
| Positionsbindung | 0,696 | 0,696–0,702 | 0,692–0,700 | 0,679–0,686 |
| Zipf α | 1,011 | 0,927–0,943 | 0,911–0,924 | 0,937–0,955 |
| Hapax-Anteil | 0,669 | 0,446–0,458 | 0,399–0,419 | 0,418–0,442 |
| Ø Wortlänge | 4,997 | 5,245–5,280 | 5,225–5,257 | 5,397–5,418 |

## 3. Befunde

**B1 – Test 1 repliziert sich bei gleichem Inhalt.**
- Hebräisch liegt bei Zipf α und Hapax-Anteil mit allen Seeds über Latein.
- Das Gesamturteil Hebräisch vs. Latein bleibt **gleichwertig**, wie in Test 1.
- Der Vorsprung aus Test 1 lag also nicht am unterschiedlichen Inhalt der Texte.

**B2 – Beim Zipf α ist der Vorsprung nicht hebräisch-spezifisch.**
- Deutsch übertrifft Hebräisch sogar (0,947 gegenüber 0,936).
- Eine nicht-semitische Sprache erzeugt denselben Effekt mindestens so stark.

**B3 – Beim Hapax-Anteil liegt Deutsch genau dazwischen.**
- Die Abstände sind fast gleich: 0,0205 zu Latein, 0,0216 zu Hebräisch.
- Die Einordnung „lateinisch-artig“ hängt an 0,001 und ist nicht belastbar. Die deutschen und lateinischen Spannen berühren sich sogar (0,4184 gegenüber 0,4193).
- Daraus folgt nach der Regel das Gesamturteil „unklar“.

**B4 – Deutsch passt als Klartext schlechter zum Manuskript als Hebräisch und Latein.**
- H1, H2, Positionsbindung und Wortlänge liegen bei Deutsch weiter vom Manuskript entfernt.
- Ein Teil davon geht vermutlich auf Greshkos Bereinigung zurück (W→UU verlängert Wörter, Ø 5,40). Das ist nicht getrennt geprüft.

**B5 – beschreibend, ohne Entscheidung:** Die Buchstabenpaar-Entropie des Klartexts ordnet die sieben Texte beim Hapax-Anteil weitgehend (Spearman ρ = 0,79), beim Zipf α kaum (ρ = 0,18).
- Deutsch hat die **niedrigste** Klartext-H2 (3,31), erzeugt aber mehr Einmalwörter als beide lateinischen Texte.
- „Flachere Buchstabenpaare → mehr Einmalwörter“ erklärt das Muster also nicht allein.
- Bei sieben Texten, davon drei hebräischen, ist das nur ein Hinweis.

## 4. Konsequenzen

| # | Wo | Änderung |
|---|---|---|
| K1 | Validierungsseite, Naibbe-Abschnitt | Ergänzen: „Im Parallelvergleich (Genesis) bestätigt sich das Urteil gleichwertig für Hebräisch gegenüber Latein. Der hebräische Vorsprung beim Zipf α ist nicht hebräisch-spezifisch: Deutsch zeigt ihn stärker. Beim Hapax-Anteil liegt Deutsch zwischen beiden.“ |
| K2 | Projektübersicht | Keine Änderung des Hypothesenstands aus Test 1. Der kleine hebräische Vorsprung bei Zipf α und Hapax-Anteil ist **kein Argument** für eine hebräische Vorlage. |
| K3 | Modellvergleich (Schritt 2) | Naibbe-Deutsch nur mit Hinweis auf die W→UU-Bereinigung aufnehmen. Ohne eigene Rangübertragung ist es kein fairer Vergleich. |

## 5. Grenzen

- **Variante B (älteres Deutsch) wurde nicht eingefroren.** Über die freigegebenen Quellen ist keine saubere frühneuhochdeutsche Genesis erreichbar:
  - Das DTA hat von Luthers Bibel nur das Septembertestament 1522 (Neues Testament).
  - Wikisource verlinkt für 1545 nur Scans (WLB Stuttgart), keine Transkription.
  - Gutenberg hat keine deutsche Lutherbibel.
  - archive.org hat 1545 nur als OCR; Zeno.org ist nicht freigegeben.
- Die hebräische Genesis enthält an 16 Stellen Ketiv und Qere nebeneinander. So wurde sie eingefroren; ein Austausch hätte den Design-Hash gebrochen. Der Einfluss auf 52.641 Buchstaben ist gering.
- Ein Bibeltext ist ein Genre; mit einer Vergleichssprache lässt sich Spezifität nur widerlegen, nicht belegen.
- `h1_h2` und `zipf_stats` sind nachgebaut (siehe §0).
