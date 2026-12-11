# Belege für offene Locus-Klassen

Stand: 9.25.1. Diese Loci sind absichtlich nicht geändert, weil ein Beleg fehlt. Ohne Beleg kein Override in `locus-classes.data.js`.

## Offen

| Locus | Aktuell | Was fehlt | Was dann geschieht |
|---|---|---|---|
| f68v3 B.1–B.3 | text (Median-Regel) | Scan prüfen: Zeilen des Fließtexts oder Beschriftung der Diagrammmitte? | Beschriftung: Override `label`. Sonst unverändert. |
| f68r1 Y.1 | text | Scan prüfen: 6 Token unten auf der Sternseite, leicht schräg (0,44 Zeilenhöhen). Zeile oder Beschriftung? | Beschriftung: Override `label`. Sonst unverändert. |
| f83r X/Z, f84v N | text | nichts: waagerecht und gerade | Nur bei einem Gegenbeleg im Scan ändern. |
| fRos V, N | circle | Geometrie: keine Word-Boxes für fRos. Scan prüfen, ob die Loci Ringe sind. | Bestätigt: Begründung im Override ergänzen. Widerlegt: Klasse korrigieren. |
| f68r2 U.1 | label | Kein Beleg offen. Senkrechte Spalte, keine Klasse dafür im Schema. | Eine eigene Klasse erst, wenn weitere senkrechte Texte auftauchen. |

## Ablauf nach jeder Entscheidung

1. Override mit Begründung in `LOCUS_CLASS_OVERRIDES` eintragen.
2. `node scripts/export-workfiles.js --write`, danach `node scripts/check-corpus.js`, `python3 scripts/audit_tools/corpus.py --verify` und `python3 scripts/sync-kits.py --check`.
3. Die Beispielwerte in `api.data.js` (`positionLineCount`, `positionTokenCount`, `paragraphCount`) nachziehen.
4. Version erhöhen, Changelog-Zeile, `node scripts/export-system.js --write`.

## Wann es sich lohnt

Alle offenen Loci zusammen betreffen wenige Zeilen (`B`: 3, `Y`: 1). Die Wortklasse und die Ranglisten ändern sich dadurch kaum. Sinnvoll ist die Prüfung erst, wenn ein Test auf der Label-Klasse (Label-Randprofil, Test 1) davon abhängt, denn dort zählt jeder Label-Locus.
