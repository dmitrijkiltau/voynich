# Weg 5: Zeilen-Lexikon plus Slot-Übergänge als Erzeugungsmodell (Design, vor der Messung festgelegt)

Stand 23.11.2026 · Folgetest zu Weg 3 und 4 · eine Messung, 20 Seeds (0 bis 19)

## 1. Frage
Weg 3: Das Zeilen-Lexikon erklärt Wiederholungen, aber nur 38 bis 45 % der Paar-Struktur (G3, G4). Weg 4: Zwischen Wortende und Folgewort-Anfang besteht eine Slot-Abhängigkeit (vor allem y → q).
Erklären Zeilen-Lexikon und Slot-Übergänge zusammen die Wortfolge-Kennzahlen der zurückgehaltenen Testhälfte? Oder bleibt Wort-zu-Wort-Abhängigkeit, die nur Wortpaar-Kenntnis erfasst?

## 2. Aufbau
- Strom B, Kalibrierung: Token 0 bis 14.999, Test (zurückgehalten): Token 15.000 bis 29.999, Paare nur innerhalb von Zeilen (Locus).
- Jedes Modell behält je Zeile die Token der Testhälfte (Multimenge) und die Zeilenreihenfolge. Es erzeugt nur die Reihenfolge der Token innerhalb der Zeile.
- Reihenfolge: sequentiell, Ziehen ohne Zurücklegen aus den übrigen Token der Zeile, Gewicht je Kandidat:
  - LN (Kontrolle): alle Gewichte 1 (Shuffle innerhalb der Zeile).
  - V1 (Slot): Lift(l_vor, f_kandidat) = P(f | l) / P(f), aus Paaren der Kalibrierungshälfte, Glättung +0,5 je Zelle. Erstes Token: Gewicht 1.
  - V2 (Slot + Start): V1, dazu für das erste Token Lift_start(f) = P(f | Zeilenanfang) / P(f) aus der Kalibrierungshälfte.
  - V3 (Wortpaare): Lift(w_vor, w_kandidat) = (c12 + 1) / (E12 + 1), c12 = Häufigkeit des Paares in der Kalibrierungshälfte, E12 = erwartete Häufigkeit aus Rand-Zählungen. Erstes Token: Gewicht 1.
  - V4: Produkt der Lifts von V2 und V3.
- Es gibt keinen freien Parameter. Gesetzt: Glättung 0,5, Einheiten wie Weg 4.

## 3. Kennzahlen (Testhälfte, N = 15.000; Definitionen wie Weg 2)
rep1, near10, bigr, hcond, G1, G3, G4. Entscheidend: near10, bigr, hcond, G3, G4 (wie Weg 3).

## 4. Entscheidungsregeln
- R1: Kennzahl reproduziert, wenn der Manuskriptwert der Testhälfte in [min, max] über die 20 Seeds liegt.
- R2: Modell erklärt die Wortfolge bei 5 von 5, teilweise bei 3 oder 4, sonst nicht.
- R3: Anteil des Abstands (Manuskript − LN), den das Modell schließt, für G3 und G4.
- Registerurteil: unentschieden.

## 5. Vorhersage (vor der Messung)
V1 und V2 schließen einen Teil des G3- und G4-Abstands, aber weniger als die Hälfte; V3 bringt wegen dünner Paarzahlen wenig; V4 ist am besten; kein Modell erklärt alle fünf. Vertrauen niedrig.

## 6. Grenzen
Eine Testhälfte; nur Reihenfolge innerhalb der Zeile modelliert, die Token-Multimengen sind die echten; kein Modell für Zeilenränder außer V2; die Lifts sind ein einfacher Ansatz (Sampling ohne Zurücklegen verzerrt gegenüber der Paar-Verteilung), kein ML-Modell; die Kalibrierungshälfte ist klein für Wortpaare.
