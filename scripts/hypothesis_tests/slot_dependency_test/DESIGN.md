# Weg 4: Abhängigkeit zwischen benachbarten Wörtern auf Slot-Ebene (Design, vor der Messung festgelegt)

Stand 23.11.2026 · Folgetest zu Weg 3 · eine Messung, 200 Shuffles (Seed 42)

## 1. Frage
Weg 3 (nachträglich): Nach dem Mischen innerhalb der Zeile bleiben rund 55 bis 62 % der Paar-Struktur übrig. Ist diese Restabhängigkeit eine Abhängigkeit
auf Morphem- oder Slot-Ebene (Ende des einen Wortes gegen Anfang oder Ende des nächsten) oder kommt sie von festen Wortpaaren (Formeln)?

## 2. Aufbau
- Strom B (Konsens-Export 9.16.0, 38.476 Token). Paare nur innerhalb einer Zeile (Locus), Zeilen mit mindestens 2 Token.
- Einheiten: Glyph-Einheiten wie im Toolkit (`aiin, cth, ckh, cph, cfh, ch, sh, ee, ii, oo, ai`, sonst Einzelzeichen). Erste Einheit f, letzte Einheit l eines Wortes.
- Vier Paarungen für aufeinanderfolgende Wörter (w1, w2): (l1, f2), (l1, l2), (f1, f2), (f1, l2). Kennzahl: gegenseitige Information I in bit (Plug-in).
- Nullmodell: Shuffle der Token innerhalb jeder Zeile (200 Züge). Überschuss = I_beobachtet − Mittel der Null.
- Teilmenge R (Formelfilter): nur Paare, in denen beide Wörter Typen mit höchstens 10 Vorkommen im Strom sind. Dieselbe Filterung in der Null.
- Kontext: dieselben Überschüsse für die 13 Referenztexte und den Naibbe-Chiffretext, jeweils die ersten 30.000 Token, Einheit = Zeichen (Naibbe: Glyph-Einheit), Pseudo-Zeilen aus 8 aufeinanderfolgenden Token (Dante: echte Verszeilen). Die Alphabete unterscheiden sich, Roh-Bit-Werte sind darum nur Kontext.

## 3. Entscheidungsregeln
- R1: Eine Paarung zeigt Abhängigkeit, wenn I_beobachtet über dem 97,5-%-Quantil der Null liegt.
- R2: Dieselbe Prüfung auf der Teilmenge R. Besteht sie dort, gilt die Abhängigkeit nicht als reiner Formeleffekt.
- R3 (Kontext): Position des Manuskript-Überschusses im Bereich [min, max] der 13 Texte, je Paarung.
- Lesart: R1 und R2 für mindestens eine Paarung wahr: Slot-Ebene-Abhängigkeit zwischen Nachbarwörtern. R1 wahr, R2 falsch: Formeleffekt. R1 falsch überall: Weg 3 B3 nicht auf Slot-Ebene erklärbar.
- Registerurteil: unentschieden.

## 4. Vorhersage (vor der Messung)
(l1, f2) zeigt Abhängigkeit (R1 wahr); (l1, l2) und (f1, f2) schwächer; R2 hält für mindestens eine Paarung. Vertrauen niedrig.

## 5. Grenzen
Ein Strom; Zeilen sind Schreibzeilen; Plug-in-MI ist verzerrt (Null gleichartig verzerrt, Überschuss ist die Aussage); Kontext über Alphabete nicht vergleichbar; Nachbarschaft über Zeilengrenzen ist ausgeschlossen; Formelfilter (≤ 10 Vorkommen) ist gesetzt, nicht getunt.
