# Zipf-Toolkit — Rang-Häufigkeits-Referenzkurven, reproduzierbar

Berechnet die statischen Referenzkurven des Zipf-Abschnitts der
Validierungsseite: Rang-Häufigkeits-Statistik der hebräischen, aramäischen und
arabischen Referenzen und der nicht-semitischen Kontrollen (Italienisch,
Latein, Hawaiisch, Griechisch, Naibbe-Chiffretext), auf die Größe des
Voynich-Korpus abgestimmt. Die
Voynich-Kurven (gesamt, Currier A, Currier B) und die Generator-Kontrolle
berechnet die Website live (`/api/zipf`) aus den aktuellen Transkriptionsdaten.

## Ablauf

```bash
# 1. Referenzkorpora laden (gedrosselt, mit Fortschrittsanzeige)
python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3
python3 fetch_mishnah.py --out reference_corpora/mishnah --delay 0.4
python3 fetch_italian.py --out reference_corpora/italian
python3 fetch_latin.py --out reference_corpora/latin --delay 0.3
python3 fetch_extra.py --out reference_corpora --delay 0.3

# 2. Referenzstatistik berechnen
python3 zipf_reference.py --wlc reference_corpora/wlc --mishnah reference_corpora/mishnah --json zipf.json
```

Nur die Python-Standardbibliothek wird benötigt. Wer das OP1-Toolkit
(`word-length-validation.zip`) bereits nutzt, kann `--wlc` / `--mishnah` auf
dessen vorhandene `reference_corpora/`-Ordner zeigen lassen.

## Methode

- **Tokens:** konsonantische orthografische Wörter wie geschrieben, Proklitika
  (ו, ה, ב, כ, ל, מ, ש) angehängt; Niqqud und Kantillation entfernt. WLC: nur
  hebräische Abschnitte (morph-Attribut `H…`). Mischna: bereinigt wie im
  OP1-Toolkit (HTML-Tags, Kopfzeilen, Bibelverweise und Abkürzungen entfernt).
  Kontrollen: lateinschriftliche Texte als Kleinbuchstabenfolgen (im
  Italienischen bleibt der Elisionsapostroph wortintern), Griechisch ohne
  Akzente, Hauchzeichen und Iota subscriptum, Naibbe-Chiffretext als EVA-Tokens.
- **Größenabgleich:** rund 38.000 Tokens je Korpus, als gleich große
  zusammenhängende Blöcke aus der Mitte jedes Buchs/Traktats (kürzere Bücher
  gehen vollständig ein). Korpora unter der Stichprobengröße fehlen (Macer
  Floridus, 13.967 Tokens), außer dem Naibbe-Chiffretext, der vollständig
  eingeht (34.764 Tokens). Typenzahl, Hapax-Anteil und das Kurvenende hängen stark von der Korpusgröße ab; das
  Voynich-Konsenskorpus hat rund 39.000 Tokens.
- **Zipf-Exponent α:** Kleinste-Quadrate-Anpassung von ln(Häufigkeit) auf
  ln(Rang) über die Ränge 1–1000, beschränkt auf Typen mit mindestens zwei
  Vorkommen (das Hapax-Plateau würde die Steigung sonst abflachen). R² ist die
  Güte dieser Anpassung.
- **Kurve:** relative Häufigkeit (Anzahl / Tokens) an logarithmisch
  verteilten Rängen (Schrittfaktor 1,12) plus letzter Rang.

Diese Definitionen müssen mit der Laufzeit-Implementierung der Website
identisch bleiben, sonst sind Live- und Referenzkurven nicht vergleichbar.

## Grenzen

Das Zipf'sche Gesetz gilt für fast alle natürlichen Sprachen, aber auch für
viele nicht-sprachliche Prozesse. Eine Zipf-artige Kurve ist daher ein
notwendiges, kein hinreichendes Sprachmerkmal: Sie schließt einfache
gedächtnislose Generatoren aus, identifiziert aber keine Sprache. Unterschiede
in α und Type-Token-Verhältnis spiegeln vor allem Morphologie und Orthografie
(Hebräisch schreibt z. B. Proklitika an das Wort, was die Zahl der Worttypen
vervielfacht).

Lizenzen und Quellenangaben der Referenzkorpora siehe `NOTICES.md`; der
Toolkit-Code selbst steht unter MIT-Lizenz (`LICENSE`).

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
