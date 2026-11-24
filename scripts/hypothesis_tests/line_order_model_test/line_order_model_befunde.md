# Weg 5: Zeilen-Lexikon plus Slot-Übergänge als Erzeugungsmodell

Stand 23.11.2026 · Design vorab festgelegt (SHA-256 `6fd363dbecd45f81294a7ee9eedd6875a6b61d1cd032f7ab9934563166776a88`) · Skript `run_test.py`, Ergebnis `result.json`
Hinweis zum Ablauf: Der erste Lauf brach beim Import ab, bevor ein Wert berechnet war. Der zweite, unveränderte Lauf ist die Messung.

## Aufbau
Zurückgehaltene Testhälfte (Token 15.000 bis 29.999, 1.844 Zeilen). Jedes Modell behält die Token jeder Zeile und deren Reihenfolge der Zeilen und erzeugt nur die Reihenfolge innerhalb der Zeile, sequentiell ohne Zurücklegen, gewichtet mit Lifts aus der Kalibrierungshälfte (Token 0 bis 14.999, 12.662 Paare):
LN (Shuffle, Kontrolle), V1 (Lift letzte → erste Einheit), V2 (V1 plus Zeilenanfang), V3 (Wortpaar-Lift), V4 (V2 mal V3). Kein freier Parameter, 20 Seeds.

## Eindeutige Befunde

**B1 (eingefroren): Kein Modell erklärt die Wortfolge. Jedes trifft nur eine von fünf entscheidenden Kennzahlen (near10, das schon die Zeilen-Shuffle-Kontrolle trifft).**

| Kennzahl | Manuskript | LN | V1 | V2 | V3 | V4 |
|---|---|---|---|---|---|---|
| near10 | 0,0903 | 0,0888 (innen) | 0,0888 | 0,0888 | 0,0890 | 0,0890 |
| verschiedene Paare (bigr) | 0,8661 | 0,8953 | 0,8912 | 0,8906 | 0,8901 | 0,8847 |
| hcond (bit) | 3,8286 | 3,9322 | 3,9173 | 3,9158 | 3,9071 | 3,8866 |
| G3 | −0,0482 | −0,0195 | −0,0235 | −0,0241 | −0,0248 | −0,0300 |
| G4 | −0,1607 | −0,0586 | −0,0731 | −0,0747 | −0,0836 | −0,1039 |
| Anteil des Abstands zu LN geschlossen (G3 / G4) | | 0 | 14 % / 14 % | 16 % / 16 % | 18 % / 24 % | 36 % / 44 % |

- Slot-Übergänge allein (V1, V2) schließen etwa 14 bis 16 % des Abstands, Wortpaare allein 18 bis 24 %, beide zusammen (V4) 36 bis 44 %.
- V3 und V4 erhöhen außerdem die Wiederholungsrate leicht über den Manuskriptwert (rep1 0,0131 und 0,0128 gegen 0,0116).
- Vorhersage-Prüfung: V1 und V2 unter der Hälfte (eingetroffen), V3 wenig (eingetroffen), V4 am besten (eingetroffen), kein Modell mit fünf von fünf (eingetroffen).

**B2: Mehr als die Hälfte der Wortfolge-Information innerhalb der Zeile bleibt mit diesen Modellen unerklärt.** Bei V4 sind es 56 % (G4) und 64 % (G3) des Abstands zwischen Zeilen-Shuffle und Manuskript.

## Einschränkungen
- Eine Testhälfte. Die Lifts sind ein einfacher Ansatz: Sampling ohne Zurücklegen aus kleinen Zeilenpools kann eine echte Abhängigkeit nicht voll abbilden. Ein stärker angepasstes Modell (etwa über die Zeile hinweg trainiert, mit mehr Daten) könnte mehr schließen. Der Test sagt: einfache Lift-Modelle genügen nicht.
- Die Kalibrierungshälfte ist für Wortpaare klein (12.662 Paare).
- Modelliert ist nur die Reihenfolge innerhalb der Zeile; Positionsverläufe innerhalb der Zeile (außer dem Zeilenanfang) und Abhängigkeiten über mehr als ein Nachbarwort sind nicht eingebaut.
- Alle Befunde stammen aus einem Strom (Konsens-Export 9.16.0) und einer Testhälfte; keine Replikation auf Sprache A gegen B oder nach Schreiberhand.

## Folgerung
Die Wortfolge-Struktur hat neben Zeilenlexikon, Slot-Übergängen und festen Wortpaaren noch eine Restquelle von mehr als der Hälfte, die diese einfachen Modelle nicht fassen.
