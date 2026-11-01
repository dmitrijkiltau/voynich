# Blindtest Kohärenz – Ergebnis

**Datum:** 28.10.2026

**Bewertungen:** 3 Bewerter, jeweils 30 Passagen vollständig bewertet.

**Auswertung:** `analyse.py`, vorab festgelegte Entscheidungsregel.

## 1. Ergebnis

| Gruppe | n | Zusammenhang (Mittel, 1–5) | Anteil „echter Text“ |
|---|---|---|---|
| Voynich | 10 | 2,20 | 23 % |
| Markov-2 (sinnfrei) | 10 | **2,30** | 10 % |
| Naibbe (latein. Chiffre) | 10 | 1,97 | 7 % |

| Vergleich | Differenz Zusammenhang | p (einseitig) |
|---|---|---|
| Voynich vs. Markov-2 | −0,10 | 0,68 |
| Voynich vs. Naibbe | +0,23 | 0,24 |

- **Übereinstimmung der Bewerter:** Spearman 0,59 im Mittel.
- **Entscheidung nach vorab festgelegter Regel: GESCHLOSSEN.**

## 2. Befunde

**B1 – Die übersetzten Voynich-Passagen sind nicht kohärenter als sinnfreier Text.**
- Markov-2-Text, der per Konstruktion keine Botschaft enthält, wird im Mittel sogar minimal kohärenter bewertet (2,30 gegenüber 2,20).
- Das gilt bei jedem Bewerter einzeln:
  - Bewerter 1: Voynich 2,2, Markov 2,1
  - Bewerter 2: Voynich 2,1, Markov 2,3
  - Bewerter 3: Voynich 2,3, Markov 2,5
- Die bestbewertete Passage insgesamt ist eine Markov-Passage (T207, Bewertungen 3/4/3).

**B2 – Alle drei Gruppen liegen bei „Wortsalat bis lose Nachbarschaft“.**
- Der Mittelwert liegt bei 2,0–2,3. Keine Passage aus keiner Gruppe wurde von allen Bewertern mit ≥ 3 und „echt“ bewertet.

**B3 – Nur das Nebenmaß „echter Text“ zeigt einen schwachen, nicht signifikanten Voynich-Vorsprung.**
- Voynich 23 %, Markov 10 % (p = 0,19), Naibbe 7 % (p = 0,10).
- Der Vorsprung stammt ausschließlich von Bewerter 1 und 2; Bewerter 3 hat nie „j“ vergeben.
- Mit 10 Passagen je Gruppe ist das als Zufall nicht auszuschließen. Das Maß ist laut Vorregistrierung nicht entscheidungsrelevant.

## 3. Gesamtbild aus den drei Tests

| Test | Frage | Ergebnis |
|---|---|---|
| Kodierungstest | Erzeugt Hebräisch über das Projekt-Mapping Voynich-Statistik? | Nein (H2 2,87–3,46 statt 2,12) |
| Schritt 1, Wortebene | Liest die Pipeline Voynich besser als Kontrollen? | Nein (Markov ≈ Voynich, Naibbe knapp darunter) |
| Blindtest, Satzebene | Ergeben die Lesungen zusammenhängenden Text? | Nein (Voynich ≈ Markov) |

Die bisherigen Lesungen tragen auf keiner der getesteten Ebenen ein Signal, das sinnfreie Voynich-Imitationen nicht auch erzeugen. Damit ist das Lexikon in seiner jetzigen Form **kein Beleg** für die Lesehypothese.

## 4. Korrekturen

| # | Wo | Änderung |
|---|---|---|
| K1 | Projektübersicht / OP-Liste | Neuer Status: „Wort- und Satzlesungen nicht von Kontrollen unterscheidbar (Methodentest + Blindtest 28.10.2026)“. Lesehypothese in der jetzigen Form als **nicht gestützt** führen. |
| K2 | Website (Lexikon, Übersetzungen, Folio-Seiten) | Hinweis ergänzen, dass Lesungen den Kontrolltest nicht bestanden haben. Alternativ die Übersetzungsfunktion als „Arbeitsstand, nicht validiert“ kennzeichnen. |
| K3 | Folio-Audits | Bleiben pausiert (siehe Schritt 1, K1). |

## 5. Grenzen

- **Teststärke:** 3 Bewerter und 10 Passagen je Gruppe erkennen nur große Effekte, etwa ≥ 1 Standardabweichung. Ein kleiner Effekt ist nicht ausgeschlossen. Die beobachtete Richtung (Markov ≥ Voynich) spricht aber nicht für einen verdeckten Voynich-Vorteil.
- **Bewerter:** Ob sie das Projekt kannten, ist hier nicht dokumentiert.
- **CUT-Glossen:** 159 der 360 Wörter hatten keinen App-Treffer und wurden über die CUT-Lesung geglosst. Dafür diente die damalige, großzügigere `cut.py`-Kopie (Stand 10.10.2026). Mit dem CUT der App, dem `cut.py` seit 01.11.2026 entspricht, fällt bei 36 dieser 159 Wörter die Glosse anders aus (Voynich 15 von 57, Markov-2 12 von 47, Naibbe 9 von 55). Alle Gruppen sind ähnlich betroffen; die Bewertungen wurden nicht wiederholt.
- **Formatabweichung:** Bewerter 1 lieferte ein abweichendes CSV-Format. Inhalt und alle 30 IDs waren vollständig und wurden unverändert übernommen.
