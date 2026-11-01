# OP1-Toolkit — Wortlängenverteilung, reproduzierbar

Werkzeuge zur Prüfung von OP1 ("Wortlängenverteilung zu schmal für freie
semitische Morphologie") gegen reale Referenzverteilungen: Mischna,
biblisches Hebräisch/Aramäisch (WLC), Italienisch (Vers + Prosa), Latein
(Vers + Prosa).

## Ablauf

```bash
# 1. Referenzkorpora laden (gedrosselt, mit Fortschrittsanzeige)
python3 fetch_all.py

# 2. Analyse gegen das Voynich-Korpus (voynich_layers_*.tsv liegen neben stolfi.py)
python3 op1_length_test.py --json ergebnisse.json

# ...oder mit Korpus an anderer Stelle:
VOYNICH_DATA=/pfad/zu/workfiles python3 op1_length_test.py --json ergebnisse.json
```

`op1_length_test.py` erwartet standardmäßig genau die Ordnerstruktur, die
`fetch_all.py` erzeugt (`reference_corpora/wlc`, `.../mishnah`, `.../italian`,
`.../latin`). Wer eigene Referenzdaten hat, kann jeden Pfad einzeln
überschreiben — `python3 op1_length_test.py --help` zeigt alle Optionen.

Zwei Umgebungsvariablen steuern die Voynich-Korpusseite, beide optional:

- `VOYNICH_TOOLS` — wo `stolfi.py` liegt. Default: dasselbe Verzeichnis wie
  `op1_length_test.py`. Nur nötig, wenn `stolfi.py` woanders liegt.
- `VOYNICH_DATA` (oder `VOYNICH_CORPUS`) — wo die Transkriptionsdateien
  (`voynich_layers_*.tsv` oder eine einzelne `.tsv`) liegen. Default: das
  Verzeichnis von `stolfi.py`, danach das aktuelle Verzeichnis. Nur nötig,
  wenn der Korpus woanders liegt.

Liegen `op1_length_test.py`, `stolfi.py` und der Transkriptionskorpus alle im
selben Ordner, ist keine der beiden Variablen nötig.

## Transkriptionskorpus

Die Transkriptionsdateien liegen diesem Toolkit nicht bei. `stolfi.py` liest
die Sammeldateien `voynich_layers_*.tsv` des Projekts (alle Transkriptor-Lagen,
eine Zeile je Transkriptor und Locus), die das Projekt mit
`node scripts/export-workfiles.js --write` aus seinen Folio-Daten erzeugt
(Ausgabe in `workfiles/` des Repositorys). Wo die zugehörige
Transkriptionstradition dokumentiert ist:

- https://www.voynich.nu/ (René Zandbergen, aktuell gepflegte Version)
- https://www.ic.unicamp.br/~stolfi/voynich/ (Jorge Stolfis Originalarchiv)

Format: `<fXv.P.1;H><TAB>text` pro Zeile (Locus-Tag + Transkriptor-Code),
siehe Docstring von `stolfi.py`. Zur Einordnung: das "Interlinear Archive"
(Currier, D'Imperio, Friedman, retippt von Reeds/Guillogly/Guy,
zusammengeführt von Landini, Grove, Takahashi, Stolfi, seither gepflegt von
Zandbergen) hat keine formale Lizenz — anders als die fünf Referenzkorpora
oben. Es ist seit Ende der 1990er Jahre offen über mehrere unabhängige
Mirrors verteilt und wird durchgehend für Forschung genutzt, aber ohne
CC-Lizenz oder ausdrückliche Freigabe eines einzelnen Rechteinhabers.

## Einzelne Quellen laden

Jedes `fetch_*.py` läuft auch unabhängig, falls nur eine Referenz gebraucht
wird oder eine einzelne Quelle im eigenen Netzwerk nicht erreichbar ist:

```bash
python3 fetch_wlc.py      --out reference_corpora/wlc      --delay 0.3
python3 fetch_mishnah.py  --out reference_corpora/mishnah  --delay 0.4
python3 fetch_italian.py  --out reference_corpora/italian
python3 fetch_latin.py    --out reference_corpora/latin    --delay 0.3
```

`fetch_all.py --skip mishnah` überspringt einzelne Quellen — praktisch, wenn
eine davon per Firewall blockiert ist oder einfach nicht gebraucht wird (der
Sefaria-Mischna-Export liegt in einem Google-Cloud-Storage-Bucket, nicht mehr
im Git-Repository selbst).

## Drosselung

Alle Downloads laufen sequenziell, nie parallel. Zwischen einzelnen Anfragen
liegt standardmäßig eine Pause (`--delay`, in Sekunden — 0,4 s für Mischna
[62 Dateien], 0,3 s für WLC [25 Dateien] und Latein [2 Dateien]). Fehlgeschlagene
Einzeldownloads werden bis zu dreimal mit steigendem Backoff wiederholt und,
falls sie endgültig scheitern, gesammelt am Ende gemeldet — ein einzelner
Fehler bricht nicht den ganzen Lauf ab. Der Decameron (`fetch_italian.py`)
ist ein einzelner Tarball-Download (~35 MB), da die GitHub-API für
Einzeldateiabfragen häufig rate-limitiert ist.

Kein Drittanbieter-Paket nötig — `common.py` nutzt nur die
Python-Standardbibliothek (`urllib`), damit die Skripte ohne vorheriges
`pip install` laufen.

## Quellen

| Datei | Herkunft | Umfang |
|---|---|---|
| `reference_corpora/wlc/*.xml` | [openscriptures/morphhb](https://github.com/openscriptures/morphhb), OSIS-XML | 25 Bücher, hebr. + aram. Abschnitte |
| `reference_corpora/mishnah/*.txt` | [Sefaria-Export](https://github.com/Sefaria/Sefaria-Export) | 62 Kern-Mischna-Traktate, Hebrew/merged, Ausgabe Vilna 1913 |
| `reference_corpora/italian/dante_commedia.txt` | [Wikisource](https://it.wikisource.org/wiki/Divina_Commedia), bezogen über [IvanBongiorni/…-Dante](https://github.com/IvanBongiorni/TensorFlow2-RNN_text_generator-Dante_DivineComedy) | Divina Commedia, Vers, ca. 1321 |
| `reference_corpora/italian/boccaccio_decameron.txt` | [pasta41/decameron](https://github.com/pasta41/decameron), Branca-Edition via Biblioteca-italiana-Projekt (Sapienza Roma) | Decameron, Prosa, ca. 1350 |
| `reference_corpora/latin/*.xml` | [PerseusDL/canonical-latinLit](https://github.com/PerseusDL/canonical-latinLit), TEI-XML | Vergil (Aeneis, Vers) + Caesar (De bello Gallico, Prosa) |

**Warum Italienisch:** Das Voynich-Manuskript wird aufgrund von
Pergamentdatierung (1404–1438) und stilistischen Merkmalen überwiegend nach
Norditalien verortet. Italienisch ist damit die naheliegendste vulgärsprachliche
Kontrolle neben Latein — nicht, weil das Projekt eine italienischsprachige
Lesehypothese verfolgt, sondern weil die Produktionsregion eine plausible
Kontrollsprache nahelegt, unabhängig von der Sprachhypothese des Textinhalts.

## Lizenzen

Alle fünf Quellen wurden einzeln geprüft. Kurzfassung: WLC und Mischna sind
unbeschränkt nutzbar; Latein und Dante stehen unter CC BY-SA 4.0
(Namensnennung + Weitergabe unter gleichen Bedingungen); der Decameron-Text
ist eine moderne kritische Edition ohne explizite Lizenzurkunde, wird aber
nach herrschender Praxis — auch von anderen Digitalisierungsprojekten — als
gemeinfrei behandelt. Diese Angaben sind sorgfältig recherchiert, aber keine
Rechtsberatung.

| Datei | Lizenz | Pflichten bei Weitergabe |
|---|---|---|
| `wlc/*.xml` | Bibeltext: Public Domain. Lemma/Morphologie: **CC BY 4.0** | Namensnennung: *"Original work of the Open Scriptures Hebrew Bible available at https://github.com/openscriptures/morphhb"* |
| `mishnah/*.txt` | **Public Domain** (von Sefaria explizit erklärt, keine Nutzungsbeschränkung) | Empfohlen, nicht verpflichtend: Quelle nennen (Sefaria, Ausgabe Vilna 1913) |
| `latin/*.xml` | **CC BY-SA 4.0** | Namensnennung ("Perseus Digital Library, Tufts University") + Weitergabe unter CC BY-SA |
| `italian/dante_commedia.txt` | Werk: Public Domain (Dante, †1321). Transkription: **CC BY-SA 4.0** (Wikisource-Standardlizenz) | Namensnennung ("Wikisource, italienischsprachige Ausgabe") + Weitergabe unter CC BY-SA |
| `italian/boccaccio_decameron.txt` | Werk: Public Domain (Boccaccio, †1375). Branca-Edition (UTET 1956): kein aktives Schutzrecht mehr (ital. Recht: 20 Jahre für kritische Editionen, abgelaufen); dieselbe Fassung wird auch vom Internet Archive als "out of copyright" geführt | Kein Rechtszwang bekannt; Branca/UTET als Editionsquelle nennen empfohlen |

Fertige Attributionstexte für eine "Quellen & Lizenzen"-Seite stehen in
`NOTICES.md`. Dieses Toolkit selbst (die Python-Dateien) steht unter
MIT-Lizenz — siehe `LICENSE`.

## Bekannte Stolpersteine (bereits behoben, hier dokumentiert)

- **Mischna:** Vilna-Seitenmarker (`<i data-overlay="Vilna Pages" data-value="לז:">`)
  in Middot, Kinnim, Peah enthalten hebräische Zahlbuchstaben im Attribut.
  `mishnah_words()` entfernt HTML-Tags *vor* der Tokenisierung — sonst
  entstehen daraus falsche Kurz-Tokens.
- **Italienisch:** Der Apostroph ist Elisionszeichen (`l'altra`, `ch'io`), keine
  Wortgrenze. Wird er als Trenner behandelt, zerfällt jede Elision in ein
  künstliches Kurz-Tokenfragment plus Folgewort — betraf ~6 % der Dante-Wörter
  und verzerrte den Variationskoeffizienten spürbar nach oben. `italian_words()`
  behandelt ihn als wortinternes Zeichen und zählt ihn selbst nicht mit
  (analog zur Niqqud-Behandlung im Hebräischen).
- **Dante speziell:** Die metrisch bedingte Apokope `'l` (für `il`) erzeugt
  echte einbuchstabige Wortformen — ein Vers-spezifischer Effekt, in der
  Boccaccio-Prosa fast nicht vorhanden. Deshalb immer beide Register
  (Vers *und* Prosa) verwenden, nie nur eines.

## Dateien

```
common.py              gemeinsame Download-/Fortschritts-/Drosselungswerkzeuge
stolfi.py               Voynich-Korpuszugriff (Tokenizer, Loci-Parser) — Projektcode
fetch_wlc.py            WLC (Hebräisch/Aramäisch, OSIS-XML)
fetch_mishnah.py         Mischna (62 Traktate, Sefaria)
fetch_italian.py         Dante + Boccaccio
fetch_latin.py            Vergil + Caesar
fetch_extra.py          erweiterte Referenzkorpora (siehe unten)
reference_texts.py      Einlesen/Bereinigen der erweiterten Korpora
fetch_all.py               ruft alle fünf nacheinander auf
op1_length_test.py     Analyse: Kennzahlen, Fensterkonzentration
LICENSE                 MIT-Lizenz für den Code in diesem Verzeichnis
NOTICES.md              Attributionstexte für die Referenzkorpora
```

## Erweiterte Referenzkorpora

`fetch_extra.py` lädt weitere Referenztexte nach `reference_corpora/`;
`reference_texts.py` liest sie ein (in allen drei Toolkits gleich bereinigt).
Jedes Analyseskript nimmt sie automatisch über `--extra` mit (Standard
`reference_corpora`) und überspringt fehlende Quellen.

```bash
python3 fetch_extra.py --out reference_corpora --delay 0.3
python3 fetch_extra.py --only onkelos naibbe     # einzelne Quellen
```

| Ordner | Text | Rolle |
|---|---|---|
| `mishneh_torah/` | Maimonides, Mischne Tora (12. Jh.), 88 Bücher | mittelalterliches Hebräisch, zeitlich nah am Manuskript |
| `onkelos/` | Targum Onkelos, 5 Bücher, jemenitische Vokalisierung | aramäische Stichprobe, 16-mal größer als die der WLC |
| `judeo_arabic/` | Maimonides, Führer der Unschlüssigen, judäo-arabisches Original | arabische Sprache in hebräischer Schrift |
| `arabic/` | Ibn al-Baiṭār, al-Ǧāmiʿ (13. Jh., Pharmakologie) | arabische Sprache in arabischer Schrift |
| `latin_medieval/` | Macer Floridus (Kräuterbuch in Versen, 11. Jh.), Gesta Romanorum (Prosa, 14. Jh.) | mittellateinische Kontrolle |
| `hawaiian/` | Baibala Hemolele (1868) | natürlichsprachige Kontrolle mit sehr niedriger Konditionalentropie |
| `greek/` | Dioskurides, De materia medica (1. Jh., Kräuterbuch), Ausgabe Wellmann | nicht-semitische Kontrolle in einem dritten Alphabet |
| `naibbe/` | Naibbe-Chiffretext von Plinius, Naturalis historia | Chiffre-Kontrolle in EVA |

Judäo-Arabisch gegen Arabisch trennt Schrift von Sprache, Judäo-Arabisch gegen
Hebräisch Sprache von Schrift. Im Judäo-Arabischen markiert der Geresch
(ד׳, ת׳, …) arabische Buchstaben und wird entfernt, ohne das Wort zu verwerfen;
in hebräischen Texten markieren Geresch und Gerschajim Abkürzungen, das Wort
wird übersprungen. Alle Bereinigungsregeln stehen in `reference_texts.py`,
Lizenzen in `NOTICES.md` (OpenITI: CC BY-NC-SA 4.0).
