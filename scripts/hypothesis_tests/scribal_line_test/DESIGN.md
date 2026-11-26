# Zeilenmaße des Manuskripts gegen Prosa mit Schreibzeilen (Design, vor der Messung festgelegt)

Stand 26.11.2026 · eine Messung, ohne Zufall in den Kennzahlen · Voynich: Konsens-Export 9.16.0, Strom B · Vergleich: Referenzkorpus Mittelhochdeutsch (ReM) 2.1, CC BY-SA 4.0 · Registerurteil: unentschieden

## 1. Frage
Sind die zeilenbezogenen Befunde am Manuskript (Hapax-Häufung an den Zeilenrändern, Wiederholung innerhalb der Zeile) Eigenschaften, die handgeschriebene Prosa mit echten Zeilenumbrüchen auch hat, oder liegen sie außerhalb dessen?

## 2. Stellung dieses Tests
Die Manuskriptwerte sind aus früheren Läufen ungefähr bekannt (mit anderen Stichproben). Für ReM ist vor diesem Design **keine** Wort-, Rand- oder Wiederholungsstatistik berechnet worden, nur Zeilen und Wörter gezählt.

## 3. Daten
- ReM: Handschriften der Gattung Prosa (`genre` P) mit mindestens 15.000 transkribierten Formen (mit Satzzeichen), dazu der medizinische Text M302. **Primär 22 Texte:** M214, M214Y, M302, M318, M322, M324, M329, M332, M337, M339, M340, M358, M402, M404, M405, M407, M410, M411, M506, M508, M513, M520. **Vorab ausgeschlossen** (nur sekundär mitgerechnet): M188 und M188Y (Interlinearversionen), M242 und M244 (Wechsel mit Latein).
- SHA-256 über die 26 XML-Dateien, in alphabetischer Reihenfolge der Kennungen aneinandergehängt: Korpus `454f1af8209a241266a0c3f9c24e7c666e2d05b960e67f2a22d056627a78a713`.
- Zeilen über `scripts/zipf_validation/rem_lines.py` (SHA-256 `5f27ed124ddbffdd28f3dc1a4035a11885d33c1cc0b04c4b1328f8eef67f30fe`): Wortformen wie transkribiert, klein geschrieben, ohne Satzzeichen. Zwei Lesarten geteilter Wörter: `as_written` (Teile auf ihren Zeilen) und `joined` (zusammengefügt auf der Anfangszeile).
- Voynich: Zeilen der Absatz-Loci (P) von Strom B. Das erste Wort eines Absatzes zählt nicht als Zeilenanfang.
- Gleiche Größe: Jede Probe sind ganze Zeilen vom Anfang an, bis mindestens 11.000 Wörter erreicht sind. Voynich: Fenster ab Zeilenanfang alle 2.750 Wörter, solange 11.000 Wörter folgen (überlappend).

## 4. Kennzahlen
Code: `measures.py` (SHA-256 `afc0c2202e8412e07789bd68e156ad7ffdf55f437bc32bf32dc097f1af3e436b`) und `section_replication_test/replication_contrasts/expect.py` (SHA-256 `1741461ebcf4dfe316714967d0cc0f596f715f589fc2c0a0e10c079b82319e63`), vor dem Einfrieren auf synthetischem Text geprüft. Kein Monte-Carlo.
- E_first, E_last, E_mid: Hapax-Anteil am Zeilenanfang, am Zeilenende und in der Zeilenmitte, geteilt durch den Hapax-Anteil aller Wörter der Probe (Hapax = Form mit einem Vorkommen in der Probe). 1 heißt: kein Effekt. Zeilen mit einem Wort zählen für keine Position.
- rep: Rate unmittelbarer Wiederholungen geteilt durch ihren Erwartungswert bei Permutation aller Wörter.
- line: Erwartungswert der Wiederholungsrate bei Permutation innerhalb der Zeilen, geteilt durch den bei Permutation aller Wörter. 1 heißt: Wörter häufen sich nicht in Zeilen.
- shift: derselbe Zeilen-Erwartungswert, geteilt durch den für verschobene Zeilengrenzen (jedes Zeilenende um die halbe Folgezeile nach hinten). Über 1 heißt: Die echten Zeilengrenzen umschließen mehr Wiederholung als verschobene; örtliche Häufung ohne Zeilenbezug ergibt 1.
Auf Zufallstext (60 Ziehungen, rund 11.000 Wörter) liegen alle sechs im Mittel bei 1; Standardabweichungen: E_first 0,09, E_last 0,09, E_mid 0,02, rep 0,05, line 0,03, shift 0,03.

## 5. Entscheidungsregeln
- Je Kennzahl und Lesart: natürlicher Bereich = Minimum bis Maximum der 22 Primärtexte. Manuskript „darüber“, wenn **alle** Voynich-Fenster über dem Maximum liegen, „darunter“, wenn alle unter dem Minimum liegen, sonst „innen“.
- Urteil je Kennzahl: **„außerhalb“**, wenn beide Lesarten dieselbe Seite ergeben; „nur in einer Lesart außerhalb“; sonst „innen“.
- Sekundär, ohne Urteil: dasselbe mit allen 26 Texten.
- Deskriptiv: Mediane; E_first des Manuskripts mit Absatzanfängen; Kontrolle: dieselben Kennzahlen auf dem ersten Voynich-Fenster mit global gemischten Wörtern (20 Mischungen, Seeds 0 bis 19), erwartet um 1.
- Registerurteil: unentschieden.

## 6. Vorhersage (vor der Messung, Vertrauen niedrig)
1. In der Lesart joined liegen die Mediane von E_first und E_last der Primärtexte zwischen 0,9 und 1,15.
2. In as_written sind die Mediane von E_first und E_last höher als in joined (Wortteile).
3. E_first ist nicht „außerhalb“.
4. E_last ist nicht „außerhalb“.
5. E_mid liegt in joined darunter, in as_written nicht.
6. rep ist „außerhalb“ (darüber).
7. line ist „außerhalb“ (darüber).
8. shift ist „außerhalb“ (darüber).

## 7. Grenzen
- Eine Sprache (Mittelhochdeutsch), 11. bis 14. Jahrhundert, überwiegend religiöse und rechtliche Texte; das Manuskript wird ins frühe 15. Jahrhundert datiert. Der Test sagt, ob **diese** Prosa die Werte erreicht, nicht, ob keine handgeschriebene Prosa sie erreicht.
- Mittelhochdeutsche Schreibvarianten erhöhen den Hapax-Anteil insgesamt; die Anreicherungen sind darauf bezogen.
- Einzelwerte der Randanreicherung schwanken bei 11.000 Wörtern um rund 0,09; ein Bereich über 22 Texte enthält diese Streuung und ist dadurch weit. „Innen“ heißt nicht „gleich“.
- Manche Texte sind Auszüge; Voynich-Fenster überlappen und mischen Abschnitte und Sprachen A und B in Dateireihenfolge.
- Absatzanfänge sind in ReM nicht markiert und deshalb nicht kontrolliert; ReM-Zeilenanfänge enthalten sie.
- Mehrfachvergleiche ohne Korrektur.
