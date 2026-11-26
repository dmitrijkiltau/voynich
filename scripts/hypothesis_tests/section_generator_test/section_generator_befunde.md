# Generator mit Zeilenwortvorrat und abschnittsabhängiger Kopplung

Stand 26.11.2026 · eine Messung, Wiederholung byte-identisch · Design eingefroren (`DESIGN.md`, SHA-256 `0e2e3dc69069351863770f6f93108f1068b0098372c5cc704f9d3725d4fb6204`, in `design.sha256`) · Konsens-Export 9.16.0, Strom B · Skripte `run_test.py`, `generator.py`, Ergebnis `result.json` · Registerurteil: **unentschieden**

## 1. Kurzfassung

- Die vollen Modelle reproduzieren **6 von 12** entscheidenden Kennzahlen (Urteil „teilweise“). Kein Modell erklärt das Manuskript.
- Ein Zeilenwortvorrat mit nur etwa 2,5 % bewusst wiederholten Wörtern (ρ) erzeugt die Wiederholungsrate (G1) und das Wiederauftreten innerhalb von zehn Positionen.
- Die Kopplung zwischen Wortende und Folgewort erzeugt die gepoolte Grenz-Information und den gepoolten y → q-Anteil, schon mit **einer** Tabelle für alle Abschnitte. Je Abschnitt trifft diese eine Tabelle keine der vier Zellen; eine Tabelle je Abschnitt halbiert den Fehler (0,077 auf 0,039), trifft aber nur zwei der vier.
- Die übrige Wortfolge-Information (G3, G4) wird von keinem Modell erreicht: Die besten Modelle kommen auf 43 % und 47 % des Manuskriptwerts.
- Die Randanreicherung der Hapaxe (Absatzanfang, Zeilenende, Zeilenmitte) entsteht in keinem Modell; es enthält dafür auch keinen Mechanismus.

Wichtig für die Lesart: Wortketten und Kopplungstabellen sind **aus dem Manuskript selbst** gelernt (Kalibrierungs-Folios). Dass ein solches Modell Kennzahlen zurückgehaltener Folios trifft, beschreibt Regelmäßigkeiten des Texts. Es sagt nichts darüber, ob hinter dem Text ein Klartext steht.

## 2. Ergebnisse (Testteil, 100 Läufe je Modell; Band 2,5 bis 97,5 %; ● = reproduziert)

| Kennzahl | Manuskript Test | Manuskript Kalibrierung | M0 | M1 | M2 | M3 |
|---|---|---|---|---|---|---|
| H1 | 3,865 | 3,860 | 3,860 | 3,861 ● | 3,861 ● | 3,860 ● |
| H2 | 2,112 | 2,098 | 2,100 | 2,100 ● | 2,097 | 2,100 |
| posMI | 0,699 | 0,705 | 0,710 | 0,708 | 0,712 | 0,710 |
| Zipf α | 0,979 | 0,997 | 1,047 | 1,043 | 1,042 | 1,040 |
| Hapax-Anteil | 0,686 | 0,683 | 0,704 | 0,688 ● | 0,687 ● | 0,686 ● |
| mittlere Länge | 5,033 | 4,964 | 4,953 | 4,953 | 4,958 | 4,958 |
| G1 | 0,0075 | 0,0081 | 0,0017 | 0,0091 ● | 0,0091 ● | 0,0089 ● |
| near10 | 0,0751 | 0,0837 | 0,0539 | 0,0729 ● | 0,0745 ● | 0,0733 ● |
| G3 | −0,036 | −0,044 | −0,006 | −0,007 | −0,015 | −0,016 |
| G4 (bit) | −0,109 | −0,139 | −0,018 | −0,023 | −0,049 | −0,051 |
| I_excess (bit) | 0,174 | 0,176 | 0,000 | 0,000 | 0,181 ● | 0,177 ● |
| y → q-Anteil | 0,425 | 0,417 | 0,230 | 0,222 | 0,420 ● | 0,404 ● |
| **Summe von 12** | | | **0** | **5** | **6** | **6** |

Abschnitte (Frage zur Kopplung):

| Zelle | Test | Kalibrierung | M2 (eine Tabelle) | M3 (Tabelle je Abschnitt) |
|---|---|---|---|---|
| I_excess, biologisch | 0,266 | 0,279 | 0,144 [0,123; 0,167] | 0,291 [0,258; 0,320] ● |
| y → q-Anteil, biologisch | 0,485 | 0,433 | 0,560 [0,486; 0,614] | 0,417 [0,389; 0,450] |
| I_excess, Kräuter | 0,118 | 0,125 | 0,144 [0,127; 0,160] | 0,149 [0,128; 0,168] |
| y → q-Anteil, Kräuter | 0,165 | 0,147 | 0,250 [0,210; 0,302] | 0,131 [0,103; 0,172] ● |

Deskriptiv: E1 und share4 reproduzieren M2 und M3 (E1 auch M0 und M1, bei M0 mit sehr breitem Band). Hapax-Anreicherung am Absatzanfang: Manuskript 3,31, Modelle um 1,2; Zeilenende 1,44 gegen 1,0; Zeilenmitte 0,82 gegen 0,98; Zeilenanfang 1,37 gegen 1,16 bis 1,18.

## 3. Entscheidungsregeln

- M0: 0 von 12 („nicht“). M1: 5 („nicht“). M2: 6 („teilweise“). M3: 6 („teilweise“).
- „Abschnittskopplung nötig und ausreichend für y → q“: **nein** (M3 trifft biologisch nicht).
- „Abschnittskopplung verbessert“: **ja** (mittlerer Fehler der vier Zellen 0,039 gegen 0,077).

## 4. Vorhersage gegen Messung

1. M0 reproduziert keine Wortfolge-Kennzahl: eingetroffen.
2. M1 reproduziert G1, nicht I_excess: eingetroffen.
3. M3 reproduziert I_excess, M2 nicht: **nicht eingetroffen** (beide).
4. M3 reproduziert y → q in biologisch und Kräutern, M2 in mindestens einem nicht: **nicht eingetroffen** (M3 nur Kräuter; M2 keins).
5. Kein Modell reproduziert G3 und G4: eingetroffen.
6. Höchstens 3 der sechs Kennzahlen: eingetroffen.
7. Kein Modell erklärt, bestes höchstens 6: eingetroffen.
8. Abschnittskopplung verbessert: eingetroffen.

Sechs von acht Teilen eingetroffen.

## 5. Kritische Prüfung

- **Das Band ist streng.** Es enthält nur die Zufallsstreuung des Modells, nicht die Unsicherheit der Folio-Auswahl. Bei der mittleren Wortlänge liegt das Modell auf dem Wert der Kalibrierungshälfte (4,96) und verfehlt den Testwert (5,03) um etwa so viel, wie sich die beiden Hälften unterscheiden. Ähnlich bei posMI (Abstand 0,009 bis 0,013, Hälftenunterschied 0,006). Diese Fehlschläge sagen wenig.
- **Zipf α ist ein deutlicher Fehlschlag:** 1,040 bis 1,047 gegen 0,979, bei einem Hälftenunterschied von 0,018.
- **H2 ist ein Randfall:** Die Bänder enden bei 2,110 bis 2,112, der Testwert ist 2,112; „reproduziert“ nur für M1 ist keine Aussage über die Modelle.
- **M2 verfehlt biologisches y → q nur knapp:** Testwert 0,4849, untere Bandgrenze 0,4862. „Keine der vier Zellen“ gilt streng nach Regel; der Unterschied zwischen M2 und M3 zeigt sich vor allem am mittleren Fehler und an I_excess biologisch.
- Der gepoolte y → q-Anteil ist ein Anteil an einer Information, die ohne Kopplung fast null ist; M0 und M1 haben dort sehr breite Bänder (0,08 bis 0,41). Dass M2 ihn trifft, verdeckt die Fehler je Abschnitt.
- G4 und G3 liegen schon ohne jeden Ordnungsmechanismus (M0) bei 16 % des Manuskriptwerts, vermutlich durch die Abschnittsblöcke (nicht geprüft). Vom Abstand zwischen M0 und Manuskript schließen M2 und M3 etwa 31 bis 36 %.
- Warum M3 den Kräuter-Wert von I_excess überschätzt und biologisches y → q unterschätzt, ist nicht untersucht (mögliche Gründe: Glättung zur gemeinsamen Tabelle, Mischung aus Sprache A und B in den Kräuterseiten).
- Eine Aufteilung der Folios, ein Strom, Mehrfachvergleiche ohne Korrektur. Der Modellaufbau stammt aus früheren Befunden auf demselben Korpus.

## 6. Folgerung

Zeilenwortvorrat und Nachbar-Kopplung zusammen erklären die Wiederholungen und die Abhängigkeit an der Wortgrenze, die Kopplung passt mit Abschnittsunterschieden besser, vollständig trifft sie die Abschnitte auch dann nicht. Mehr als die Hälfte der Wortfolge-Information (G3, G4) und die Zeilen- und Absatzrand-Effekte bleiben offen; beides braucht Mechanismen, die das Modell nicht hat.

## 7. Dateien

`DESIGN.md`, `design.sha256`, `generator.py`, `run_test.py`, `result.json`, `section_generator_befunde.md`
