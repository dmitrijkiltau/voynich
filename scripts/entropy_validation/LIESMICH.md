# OP3-Toolkit — Konditionalentropie (H2), reproduzierbar

Werkzeuge zur Prüfung von OP3 ("Voynichesische niedrige Entropie zweiter
Ordnung wird durch Niqqud-Vokalisierung allein nicht hinreichend erklärt")
gegen den echten WLC-Referenztext, sowie zum Abgleich, wie gut der
projekteigene, grammatikinformierte Pseudowort-Generator
(`/api/gibberish/protocol`) diese Entropie reproduziert.

Dieses Toolkit spiegelt bewusst den Aufbau des OP1-Wortlängen-Toolkits
(`word-length-validation.zip`) — gleiche Konventionen, gleicher
Korpuszugriff über `stolfi.py`, gleiches gedrosseltes Downloadverfahren für
das Referenzkorpus. Wer `word-length-validation.zip` bereits heruntergeladen
und entpackt hat, kann `--wlc` direkt auf dessen
`reference_corpora/wlc/`-Ordner zeigen lassen, statt erneut zu laden.

## Ablauf

```bash
# 1. WLC-Referenz laden (25 Bücher, Hebräisch + Aramäisch, OSIS-XML)
python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3

# 2. Analyse ausführen (Manuskript + WLC offline; Generator-Vergleich online)
python3 op3_entropy_test.py --wlc reference_corpora/wlc --json ergebnisse.json

# ...Korpus an anderer Stelle:
VOYNICH_CORPUS=/pfad/zum/transkriptionskorpus python3 op3_entropy_test.py --wlc reference_corpora/wlc

# ...ohne den Live-Generator-Vergleich (rein offline, nur Manuskript vs. WLC):
python3 op3_entropy_test.py --wlc reference_corpora/wlc --no-generator
```

Zwei Umgebungsvariablen steuern die Voynich-Korpusseite, beide optional
(wie beim OP1-Toolkit):

- `VOYNICH_TOOLS` — wo `stolfi.py` liegt. Default: dasselbe Verzeichnis wie
  `op3_entropy_test.py`.
- `VOYNICH_DATA` (oder `VOYNICH_CORPUS`) — wo die Transkriptionsdateien
  (`voynich_layers_*.tsv` oder eine einzelne `.tsv`) liegen. Default: das
  Verzeichnis von `stolfi.py`, danach das aktuelle Verzeichnis.

## Was gemessen wird

- **H1** — Unigramm-(Graphem-)Entropie. Dient als Kontrollwert: Stimmt H1
  zwischen zwei Seiten grob überein, ist ein H2-Unterschied kein bloßes
  Artefakt eines nicht vergleichbaren Alphabets/Häufigkeitsprofils.
- **H2** — bedingte Entropie H(cᵢ | cᵢ₋₁), ausschließlich **wortintern**
  berechnet (Bigramme kreuzen keine Wort-/Token-Grenze), für drei Seiten:
  1. **Voynich-Manuskript** — H-Layer, `stolfi.py`, derselbe Token-Filter
     wie in `op1_length_test.py` (`is_certain()`, reine `[a-z]+`-Tokens).
  2. **WLC-Hebräisch/Aramäisch-Referenz** — es werden drei
     Vokalisierungsstufen berichtet, nicht nur zwei, weil der Unterschied
     für das Ergebnis relevant ist:
     - *voll* — Konsonanten + Niqqud + Kantillation (Teamim). Das ist die
       breite Definition, die der `NIQQUD`-Regex des OP1-Toolkits selbst
       verwendet.
     - *nur Niqqud* — Konsonanten + echte Vokalpunkte, Kantillationsakzente
       entfernt. Das ist der philologisch engere Niqqud-Begriff und
       empirisch derjenige, der die bisher veröffentlichten
       OP3-Referenzwerte reproduziert (H2 ≈ 3,34/3,90 bit hier vs.
       3,272/3,787 bit im bestehenden OP3-Text — nah genug, um dieselbe
       Messung zu sein, anders als die *volle* Variante, siehe Diskussion
       unten/`NOTICES.md`).
     - *unvokalisiert* — nur Konsonanten.
  3. **Generator** — `GET /api/gibberish/protocol` auf voynich.kiltau.com,
     live mit drei verschiedenen Seeds abgefragt, um die Stabilität des
     Ergebnisses zu prüfen. Dieser Teil braucht Netzwerkzugriff auf
     `voynich.kiltau.com` (ein *anderer* Host als der WLC-Download, der nur
     `raw.githubusercontent.com` braucht) und wird bei fehlgeschlagener
     Anfrage automatisch übersprungen (mit Warnung), oder explizit mit
     `--no-generator`.

## Warum drei Vokalisierungsstufen für WLC, nicht zwei

Der bestehende OP3-Text zitiert H2 = 3,787 bit (unvokalisiert) und
H2 = 3,272 bit (vokalisiert). Eine Neuherleitung mit der *breiten*
Niqqud-Definition (Konsonanten + Niqqud + Kantillation, also jedes
Kombinationszeichen in der WLC-Datei) ergibt H2 = 3,691 bit (voll) vs.
3,896 bit (unvokalisiert) — richtige Richtung, aber ein sichtbar anderes
Vokalisierungs-Delta (0,21 bit statt 0,52 bit). Trennt man die Kantillation
(`\u0591-\u05AF`) von den echten Vokalpunkten (`\u05B0-\u05BD`, `\u05BF`,
`\u05C1`, `\u05C2`, `\u05C7`) ab und verwendet *nur Niqqud*, schließt sich
diese Lücke fast vollständig (H2 = 3,338 bit vokalisiert, 0,56 bit Delta) —
ein starkes Indiz, dass die ursprüngliche OP3-Messung die engere Definition
verwendet hat, auch wenn der bestehende Text das nicht explizit sagt.
**Dieses Toolkit berichtet alle drei Stufen, damit die Wahl sichtbar und
nachprüfbar bleibt, statt eine davon stillschweigend zu setzen.**

## Referenzkorpus

Dieselbe Quelle wie im OP1-Toolkit:

| Datei | Herkunft | Umfang |
|---|---|---|
| `reference_corpora/wlc/*.xml` | [openscriptures/morphhb](https://github.com/openscriptures/morphhb), OSIS-XML | 25 Bücher, hebr. + aram. Abschnitte |

Lizenz: Bibeltext Public Domain, Lemma-/Morphologie-Annotation CC BY 4.0.
Vollständiger Attributionstext in `NOTICES.md`. Der Code dieses Toolkits
(die Python-Dateien) steht unter MIT-Lizenz, siehe `LICENSE`.

Kein Drittanbieter-Paket nötig — `common.py`/`fetch_wlc.py` nutzen nur die
Python-Standardbibliothek (`urllib`).

## Transkriptionskorpus

Wie beim OP1-Toolkit liegen die Voynich-Transkriptionsdateien diesem Paket
nicht bei. `stolfi.py` liest die Sammeldateien `voynich_layers_*.tsv` des
Projekts, die mit `node scripts/export-workfiles.js --write` aus den
Folio-Daten des Projekts erzeugt werden (Ausgabe in `workfiles/` des
Repositorys). Zur Transkriptionstradition und ihrem Lizenzstatus siehe das
README des OP1-Toolkits.

## Dateien

```
common.py               gemeinsame Download-/Fortschritts-/Drosselungswerkzeuge (aus OP1-Toolkit)
stolfi.py                Voynich-Korpuszugriff (Tokenizer, Loci-Parser) — Projektcode
fetch_wlc.py             WLC (Hebräisch/Aramäisch, OSIS-XML) — aus OP1-Toolkit
fetch_extra.py           erweiterte Referenzkorpora (siehe unten) — gemeinsam mit OP1-/Zipf-Toolkit
reference_texts.py       Einlesen/Bereinigen der erweiterten Korpora — gemeinsam mit OP1-/Zipf-Toolkit
op3_entropy_test.py      Analyse: H1/H2 für Manuskript, WLC (3 Vokalisierungsstufen), erweiterte Korpora, Generator
LICENSE                  MIT-Lizenz für den Code in diesem Verzeichnis
NOTICES.md               Attributionstexte für die Referenzkorpora
```

## Bekannter Vorbehalt

Der Live-Generator-Vergleich hängt vom aktuellen Stand von
`/api/gibberish/protocol` ab, also davon, wie viele der 59 Grammatikregeln
zum Abfragezeitpunkt darin maschinenlesbar abgebildet sind (siehe OP5) —
sein H2-Wert wird sich mit wachsender Regelabdeckung voraussichtlich
ändern, anders als die Manuskript-/WLC-Zahlen, die feste Referenzmessungen
sind.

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
