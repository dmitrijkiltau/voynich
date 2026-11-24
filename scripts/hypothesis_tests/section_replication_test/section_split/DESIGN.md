# Weg 7: Warum ist `y → q` in Sprache A schwächer als in B? (Design, vor der Messung festgelegt)

Stand 24.11.2026 · eine Messung, Seeds fest (siehe Skript), Folio-Bootstrap 200 Züge je Teilmenge

## 1. Frage
Weg 6 fand den Anteil von `y → q` an der Information zwischen Wortende und Folgewort-Anfang in A bei 0,18 und in B bei 0,41. Zwei Erklärungen sind möglich:
- **Häufigkeit:** In A beginnen schlicht weniger Wörter mit `q`, die Kopplung „nach `y` folgt `q`" ist pro Gelegenheit gleich stark.
- **Kopplung:** Nach `y` folgt in A seltener `q` als es die Häufigkeit erwarten lässt.
Dazu eine Themenkontrolle: Ist die Lücke ein Effekt des Illustrationsthemas (A ist zu großen Teilen Kräuter, B zu großen Teilen Biologisch/Kosmologisch)?

## 2. Stichproben (Konsens-Export 9.16.0, Strom B, Zuordnung über `voynich_folio_meta.json`; jeweils die ersten N Token der Teilmenge in Dateireihenfolge)
| Name | Auswahl | N |
|---|---|---|
| A | `languageClass` = A | 11.000 |
| B | `languageClass` = B | 11.000 |
| AH | A und `subject` = herbal | 3.400 |
| BH | B und `subject` = herbal | 3.400 |
| Bbio | B und `subject` = biological | 2.700 |
| BHh2 | B, `subject` = herbal und `writerHand` = 2 | 2.700 |
| AH2 | A und `subject` = herbal | 2.400 |
| Aph | A und `subject` = pharmaceutical | 2.400 |

Vergleiche: C1 = A gegen B (Wiederholung von Weg 6 mit neuen Kennzahlen), C2 = AH gegen BH (Sprache bei gleichem Thema), C3 = Bbio gegen BHh2 (Thema bei gleicher Sprache und Hand), C4 = AH2 gegen Aph (Thema in A). Die Folios von AH und BH überlappen nicht mit denen des jeweils anderen. Sprache und Hand bleiben verbunden (A mit Hand 1, B herbal mit Hand 2 und 5).

## 3. Kennzahlen (Paare benachbarter Wörter innerhalb einer Zeile, Zeilen mit mindestens 2 Token; Einheiten wie Weg 4/6, `l1` letzte Einheit des ersten, `f2` erste Einheit des zweiten Wortes)
- K1: pq = Anteil der Paare mit `f2` = q.
- K2: pyq = Anteil der Paare mit `l1` = y und `f2` = q; Pq|y = Anteil der Paare mit `f2` = q unter den Paaren mit `l1` = y.
- K3: RR = Pq|y geteilt durch Anteil von `f2` = q unter den Paaren mit `l1` ≠ y; Kennzahl log2(RR).
- K4: Beitrag des Paares `y → q` zur Information in bit (wie Weg 6), Gesamtinformation I (Plug-in, Funktion `MI` aus Weg 4) und yq_share = Beitrag / I.
Ein Intervall einer Kennzahl oder einer Differenz gilt nur dann als beurteilbar, wenn der Punktwert innerhalb seines eigenen Bootstrap-Intervalls liegt. Sonst wird die Kennzahl als „nicht beurteilbar" geführt.

## 4. Unsicherheit
Folio-Bootstrap: Folios der Teilmenge mit Zurücklegen ziehen, bis N Token erreicht sind, auf N kürzen; 200 Züge je Teilmenge; Intervall = 2,5. und 97,5. Perzentil (lineare Interpolation). Differenzintervall über alle 200 × 200 Paare. Punktwert = erste N Token in Dateireihenfolge.

## 5. Entscheidungsregeln (je Vergleich C1 und C2; Differenz = erste Stichprobe minus zweite)
- R0: Die Lücke besteht, wenn die Differenz von yq_share ein Intervall ohne 0 hat und beurteilbar ist. Sonst bleiben R1 bis R3 für diesen Vergleich ohne Urteil über die Ursache.
- R1 (Häufigkeit): Differenz pq < 0 mit Intervall ohne 0.
- R2 (Kopplung): Differenz log2(RR) < 0 mit Intervall ohne 0 heißt Kopplung in der ersten Stichprobe schwächer. Intervall mit 0 heißt Kopplung nicht unterscheidbar (keine Aussage über Gleichheit).
- R3 (Ursache) bei bestehender Lücke: nur R1 → „Häufigkeit"; nur R2 → „Kopplung"; beide → „beides"; keine → „unentschieden".
- R4 (Thema): Die Lücke in C2 „bleibt", wenn sie nach R0 besteht und dasselbe Vorzeichen hat wie in C1. Sonst „bei gleichem Thema nicht nachweisbar" (kein Beweis für Fehlen, N klein).
- R5 (Themeneffekt innerhalb einer Sprache): In C3 und C4 werden pq, log2(RR) und yq_share mit Differenzintervall berichtet; ein Intervall ohne 0 heißt, das Thema verschiebt die Kennzahl. Keine Ursachenzuordnung.
- Registerurteil: unentschieden.

## 6. Vorhersage (vor der Messung, Vertrauen niedrig)
R0 besteht in C1. In C1 gilt R1 und nicht R2 (also „Häufigkeit"). In C2 bleibt die Lücke (R4) mit derselben Ursache. C3 und C4 zeigen Themeneffekte auf pq, aber kleiner als der Unterschied der Sprachen.

## 7. Grenzen
Kleine Stichproben (2.400 bis 3.400 Token), Intervalle von 200 Zügen mit Folio-Unabhängigkeit; die Bootstrap-Intervalle in Weg 6 versagten für drei Kennzahlen, hier gilt die Beurteilbarkeitsprüfung aus 3; Sprache und Hand lassen sich nicht trennen; `subject` stammt aus den Folio-Metadaten, nicht aus eigener Prüfung; Plug-in-Information hängt von N ab, deshalb gleiche N innerhalb eines Vergleichs; mehrere Vergleiche ohne Korrektur für mehrfaches Testen; nur Paare der Zeilen mit mindestens 2 Token. Keine Aussage über Bedeutung.
