# Randmechanismen für den Generator: Glyphen-Schicht oder eigene Wortquelle

Stand 26.11.2026 · eine Messung · Design eingefroren (`DESIGN.md`, SHA-256 `1f44b53d2f187b6ed928efe91d6782f4c6e9c1bc9e8cca8dadffc8222a66399b`, in `design.sha256`) · Konsens-Export 9.16.0, Strom B · Skripte `run_test.py`, `edges.py`, Ergebnis `result.json` · Registerurteil: **unentschieden**

## 1. Kurzfassung

- **Keine der beiden Formen reicht aus** (alle vier Rand-Kennzahlen): Die Glyphen-Schicht (E1) trifft 2 von 4, die eigene Wortquelle (E2) 1 von 4. Beide verringern den mittleren Fehler stark (0,23 gegen 0,76 ohne Randmechanismus).
- Ohne Randmechanismus (B, E0) entsteht keine Randanreicherung. Mit ihm entsteht ein großer Teil davon, obwohl die Hapax-Anreicherung selbst nicht kalibriert wird, nur Glyphen-Häufigkeiten bzw. Wortketten je Position.
- Glyphen-Schicht: Absatzanfang 2,96 (Manuskript 3,31) und Zeilenmitte 0,822 (0,822) reproduziert; Zeilenanfang weit darüber (1,72 gegen 1,37), Zeilenende darunter (1,22 gegen 1,44).
- Eigene Quelle: Zeilenende 1,57 (1,44) reproduziert; Absatzanfang (2,74), Zeilenanfang (1,16) und Zeilenmitte (0,845) verfehlt.
- **Beide entscheidenden Treffer sind knapp:** E1 Absatzanfang liegt 0,006 unter der oberen Bandgrenze (3,319), E2 Zeilenende 0,003 über der unteren (1,439).

Wie im Generator-Test sind Wortketten und Häufigkeiten aus dem Manuskript selbst gelernt. Die Ergebnisse beschreiben, welche Form von Randregel zu den Zahlen passt, nicht, ob es eine war oder ob hinter dem Text ein Klartext steht.

## 2. Ergebnisse (Testteil, 100 Läufe; Band 2,5 bis 97,5 %; ● = reproduziert)

| Kennzahl | Test | Kalibrierung | B (bisher) | E0 (Mittenquelle) | E1 (Schicht) | E2 (eigene Quelle) |
|---|---|---|---|---|---|---|
| Absatzanfang | 3,31 | 3,47 | 1,18 | 1,15 | 2,96 ● [2,63; 3,32] | 2,74 [2,33; 3,17] |
| Zeilenanfang | 1,37 | 1,23 | 1,16 | 1,10 | 1,72 [1,57; 1,86] | 1,16 [1,03; 1,29] |
| Zeilenende | 1,44 | 1,55 | 1,00 | 1,00 | 1,22 [1,11; 1,32] | 1,57 ● [1,44; 1,67] |
| Zeilenmitte | 0,822 | 0,823 | 0,976 | 0,984 | 0,822 ● [0,801; 0,844] | 0,845 [0,826; 0,868] |
| **primär (von 4)** | | | 0 | 0 | 2 | 1 |
| mittlerer Fehler | | | 0,737 | 0,762 | 0,230 | 0,232 |
| **entscheidend (von 12)** | | | 6 | 4 | 7 | 6 |

Plausibilität der Kalibrierung:

| Anteil | Test | Kalibrierung | B | E1 | E2 |
|---|---|---|---|---|---|
| Absatzanfänge mit Galgenanfang | 0,886 | 0,867 | 0,216 | 0,807 | 0,866 ● |
| Zeilenenden auf m | 0,182 | 0,160 | 0,027 | 0,159 | 0,143 |
| Zeilenanfänge mit y | 0,169 | 0,186 | 0,144 | 0,172 ● | 0,185 ● |

E2 trifft Galgen- und y-Anteil, liegt beim m-Anteil aber um mehr als den Hälftenunterschied darunter (0,143 gegen 0,182; Hälften 0,022). E1 liegt beim Galgenanteil deutlich darunter (0,807 gegen 0,886; Hälften 0,019): Die Schicht setzt nur den Mehranteil auf Mitten-Wörter und erreicht den Positionsanteil deshalb nicht ganz. Das kann ihre Werte am Rand mitbestimmen.

## 3. Entscheidungsregeln

- „Randmechanismus ausreichend“: E1 **nein** (2 von 4), E2 **nein** (1 von 4).
- „Verbessert“ gegen E0: E1 **ja**, E2 **ja** (und gegen B ebenfalls).
- Entscheidende Kennzahlen: E1 7 von 12 (gegen B zusätzlich H2), E2 6, E0 4.
- Abschnittszellen: in allen Modellen wie bisher 2 von 4 (I_excess biologisch, y → q Kräuter).

## 4. Vorhersage gegen Messung

1. E0 reproduziert Absatzanfang, Zeilenende und Zeilenmitte nicht: eingetroffen.
2. E1 hebt den Absatzanfang über E0, reproduziert ihn aber nicht: **nicht eingetroffen** (knapp reproduziert).
3. E2 liegt beim Absatzanfang höher als E1: **nicht eingetroffen** (2,74 gegen 2,96).
4. Weder E1 noch E2 reproduziert alle vier: eingetroffen.
5. Beide haben einen kleineren Fehler als E0: eingetroffen.
6. Mindestens eines reproduziert das Zeilenende: eingetroffen (E2, knapp).
7. Beide mindestens 5 von 12: eingetroffen.

Fünf von sieben Teilen eingetroffen.

## 5. Kritische Prüfung

- **Knappe Treffer** (siehe 1.): E1 Absatzanfang und E2 Zeilenende wären bei geringfügig anderen Seeds möglicherweise nicht reproduziert.
- **Hälftenunterschiede:** Absatzanfang 0,16, Zeilenanfang 0,15, Zeilenende 0,10, Zeilenmitte 0,001. E2 liegt beim Zeilenanfang (1,16) näher an der Kalibrierungshälfte (1,23) als am Testwert (1,37). Der Überschuss von E1 am Zeilenanfang (1,72) ist größer als jeder dieser Unterschiede.
- E0 zeigt, dass die Randwörter der Quelle Vielfalt liefern: Lernt die Quelle nur auf der Zeilenmitte, sinkt der Hapax-Anteil auf 0,666 (Manuskript 0,686) und H2 auf 2,043; B schneidet dort besser ab.
- H1 und H2 sind in der Kennzahlfunktion auf 0,001 gerundet; Treffer und Fehlschläge an der Bandgrenze sagen dort wenig.
- Zipf α bleibt in allen Modellen deutlich zu hoch (1,037 bis 1,076 gegen 0,979).
- Die Schicht ist die einfachste Form (eine Einheit). Ein Fehlschlag widerlegt nur sie.
- Nachträglicher Gedanke ohne Regel: Die Schicht passt besser zum Absatzanfang, die eigene Quelle zum Zeilenende. Eine Mischform wäre auf diesen Daten erst nach Sicht entworfen und keine Bestätigung.
- Eine Aufteilung der Folios, Mehrfachvergleiche ohne Korrektur.

## 6. Folgerung

Die Hapax-Häufung an den Rändern verlangt eine eigene Regel für Randpositionen. Eine Ein-Glyphen-Schicht erklärt Absatzanfang (knapp) und Zeilenmitte, überschießt aber am Zeilenanfang und reicht am Zeilenende nicht; für die Randallograph-Deutung (OP-A) heißt das: In dieser einfachen Form passt sie nicht an allen Rändern. Offen sind eine Randregel, die alle vier Werte trifft, Zipf α und die übrige Wortfolge-Information.

## 7. Dateien

`DESIGN.md`, `design.sha256`, `edges.py`, `run_test.py`, `result.json`, `edge_generator_befunde.md`
