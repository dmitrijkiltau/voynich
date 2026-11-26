# Replikation mit Differenzen statt Quotienten: Zeilenanteil und Rest von Wiederholung und Wortfolge (Design, vor der Messung festgelegt)

Stand 25.11.2026 · eine Messung, Seeds fest (siehe Skript) · Folge von `replication_intervals` (Design-Hash `42791b0c…`). Ändert keine frühere Messung. Registerurteil: unentschieden.

## 1. Stellung dieses Tests
**Nach Sicht der Ergebnisse entworfen, auf denselben Daten.** Er ist keine unabhängige Bestätigung. Die früheren Grade von R2 und R3 bleiben gültig und werden durch diesen Lauf nicht angehoben: Die Regeln hier sind andere und teils schwächere Aussagen (Abschnitt 5). Er beantwortet nur, was sich über die beiden Anteile sagen lässt, wenn man nicht durch kleine Größen teilt und das Rauschen der Shuffle-Mittel verkleinert.

## 2. Frage
In `replication_intervals` waren R2 (E1 in [0,5; 1,5]) und R3 (G4 < 0 und share4 in [0,15; 0,65]) außerhalb von B (und H2 bei R3) nicht stark. E1 und share4 sind Quotienten mit kleinem Nenner. Sind die zugrunde liegenden Anteile (Zeilenanteil und Rest) einzeln belegt?

## 3. Größere Stichprobe
Eine größere Stichprobe ist dort, wo sie nötig wäre, nicht möglich: Die Stichproben nutzen bereits 11.000 von 11.380 Token (A) und 7.000 von 7.259 Token (H1). Nur B (23.966) und H2 (9.913) haben mehr. Die vollen Teilmengen werden deshalb nur deskriptiv gerechnet (Abschnitt 6), ohne Entscheidung.

## 4. Kennzahlen
Stichproben und Zeilen wie in Weg 6. Alle Paare benachbarter Token des Stroms, auch über den Zeilenwechsel.
- r: beobachtete Rate unmittelbarer Wiederholungen. rS: ihr exakter Erwartungswert bei Permutation aller Token. rL: exakter Erwartungswert bei unabhängiger Permutation innerhalb jeder Zeile. Formeln in `expect.py` (SHA-256 `1741461ebcf4dfe316714967d0cc0f596f715f589fc2c0a0e10c079b82319e63`), vor dem Einfrieren gegen 100.000 Zufallsshuffles auf synthetischen Daten geprüft. Kein Monte-Carlo-Rauschen.
- h: beobachtete bedingte Entropie H(Wort | Vorgänger). hS, hL: Mittel über je 100 Shuffles (alle Token bzw. innerhalb der Zeile; Seeds 100 bis 199 und 200 bis 299, die ersten 5 wie in Weg 6).
- LP_r = rL − rS (Zeilenanteil der Wiederholungen). RS_r = r − rL (Rest). D_r = LP_r − RS_r.
- LP_h = hL − hS (Zeilenanteil der Wortfolge, negativ heißt: der Zeilenwortvorrat senkt die bedingte Entropie). RS_h = h − hL (Rest, negativ heißt: Reihenfolge innerhalb der Zeile trägt Information).
- Deskriptiv: E1 = LP_r / (r − rS) und share4 = LP_h / (h − hS).

## 5. Entscheidungsregeln (je Teilmenge: stark, schwach, nein)
Stark: Punktwert auf der verlangten Seite, Zelle brauchbar und das ganze Intervall auf dieser Seite. Schwach: nur der Punktwert. Nein: Punktwert auf der anderen Seite.
- N1: LP_r > 0 (der Zeilenwortvorrat erzeugt Wiederholungen).
- N2: D_r > 0 (der Zeilenanteil ist größer als der Rest; gleichbedeutend mit E1 > 0,5 bei r > rS, also die untere Grenze von R2; die obere Grenze 1,5 entfällt).
- N3: LP_h < 0 (der Zeilenwortvorrat erklärt einen Teil der Wortfolge-Information).
- N4: RS_h < 0 (ein Teil bleibt nach dem Mischen innerhalb der Zeile).
- N3 und N4 zusammen sagen weniger als R3: Sie verlangen nur, dass beide Anteile existieren, nicht, dass share4 in [0,15; 0,65] liegt.
- RS_r ohne Regel: Intervall angeben; schließt es 0 ein, ist kein Rest der Wiederholungen jenseits des Zeilenwortvorrats belegt (kein Beleg für sein Fehlen).
- Registerurteil: unentschieden.

## 6. Verfahren
Wie `replication_intervals`: Delete-d-Jackknife über Folios ohne Zurücklegen, d = Rundung von 0,2 · Folios mit 200 Zügen (primär), Robustheit d = Rundung von 0,1 · Folios mit 100 Zügen, gleiche Seeds und damit dieselben weggelassenen Folios. Varianz v = ((n − d) / d) · (1/R) · Σ (θ_r − θ̄)², Intervall Punktwert ± 1,96 · √v, Zelle brauchbar, wenn |θ̄ − Punktwert| ≤ √v. Zusätzlich deskriptiv derselbe Primärablauf auf den vollen Teilmengen (alle Token; Seeds 11000).
Kontrolle: `metrics()` aus Weg 6 muss auf jeder Stichprobe die eingefrorenen Punktwerte ergeben, die exakten Raten r und h müssen mit der Zählung aus Weg 6 übereinstimmen, die Zeilen müssen im Strom zusammenhängen. Sonst Abbruch.

## 7. Vorhersage (vor der Messung; durch die bekannten Werte informiert, daher wenig wert)
1. N1 ist in allen vier Teilmengen stark.
2. N2 ist in A und H1 nicht stark (E1 liegt dort bei 0,72 und 0,60, die Umformung ändert die Information kaum).
3. N3 ist in allen vier stark.
4. N4 ist in allen vier stark.
5. Das Intervall von RS_r schließt in allen vier 0 ein.
6. E1 mit exakten Erwartungswerten weicht in jeder Teilmenge um weniger als ein se des früheren E1 vom früheren Punktwert ab (se aus `replication_intervals`).
7. Mindestens 18 von 20 Zellen (LP_r, RS_r, D_r, LP_h, RS_h × 4) sind brauchbar.

## 8. Grenzen
Wie in `replication_intervals`: Folios nicht austauschbar im strengen Sinn, Normalannahme grob, Hand 1 und Sprache A überlappen, Mehrfachvergleiche ohne Korrektur. hS und hL behalten Monte-Carlo-Rauschen (100 Shuffles). Die Regeln sind nachträglich formuliert.
