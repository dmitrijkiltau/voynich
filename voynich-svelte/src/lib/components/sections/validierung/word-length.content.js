/** Bilingual texts of the word-length check; the figures are in word-length.data.js. */
export const WORD_LENGTH_CONTENT = {
  de: {
    title: 'Wortlängenverteilung',
    tabs: {
      dist: 'Kennzahlen',
      window: 'Fensterkonzentration',
      hist: 'Histogramm',
      binom: 'Binomialfit',
    },
    intro:
      'Skaleninvariant gemessen streuen die Voynich-Wortlängen wie hebräische und aramäische Referenzen; die Naibbe-Chiffre mit lateinischem Klartext liegt knapp darunter. Die Wortlänge trennt die Modelle nicht. <a href="/validierung?check=model-comparison">Modellvergleich</a>',
    corpusNote:
      'Voynich: 226 lokale Stolfi-Transkriptionen (224 Folios), H-, C- und F-Layer. Die Referenz- und Kontrollkorpora stehen unten unter den Quellen.',
    headline: [
      { value: '0,347', label: 'CV Voynich H-Layer (EVA)' },
      { value: '0,331', label: 'CV Mischna' },
      { value: '0,326 / 0,363', label: 'CV WLC Hebr. / Aram.' },
      { value: '79,69 %', label: '4–8-Fenster (Voynich)' },
    ],
    corpora: {
      voynich: 'Voynich',
      wlc: 'WLC (Hebr./Aram.)',
      mishnah: 'Mischna',
      medieval: 'Mischne Tora',
      targum: 'Targum Onkelos',
      arabic: 'Arabisch (arab./hebr. Schrift)',
      control: 'Kontrollen (Ital./Lat./Hawaii./Griech./Naibbe)',
    },
    cvChart: {
      axis: 'Variationskoeffizient CV (sd / Mittel)',
      aria: 'Variationskoeffizient der Wortlänge je Korpus: Voynich liegt bei den hebräischen und aramäischen Referenzen, Arabisch etwas darüber, die natürlichsprachigen Kontrollen deutlich darüber; die Naibbe-Chiffre liegt knapp darunter',
    },
    histChart: {
      xLabel: 'Länge',
      yLabel: 'Anteil der Tokens',
      aria: 'Wortlängenverteilung je Korpus als Linien: Voynich in hebräischen Buchstaben neben Mischna, WLC und Mischne Tora; Voynich-EVA neben dem Naibbe-Chiffretext',
    },
    distStats: {
      title: 'Kennzahlen (Token-Ebene)',
      columns: ['Verteilung', 'n', 'Mittel', 'sd', 'CV', 'QCD', 'Schiefe', 'ExKurt', 'H (bit)'],
      note: 'Der CV trennt natürliche Sprachen voneinander, weist Voynich aber nicht als Ausreißer aus: EVA und hebräische Buchstaben liegen im Band von Mischna und WLC. Die Naibbe-Chiffre ist ebenso schmal, der CV schließt also keine Chiffre aus.',
    },
    windowConcentration: {
      title: 'Konzentration bei gleicher Fensterbreite',
      columns: ['Verteilung', 'bestes 3er-Fenster', 'bestes 5er-Fenster'],
      note: 'Das Fenster 4–8 EVA-Glyphen fasst 79,69 % der Tokens, weniger als das beste gleich breite Fenster in jeder semitischen Referenz (hebräisch, aramäisch und arabisch, mindestens 87,96 %).',
    },
    histogram: {
      title: 'Längenhistogramm (Anteil der Tokens in %)',
      firstColumn: 'Länge',
      note: 'Im Konsonantenskelett liegt der Modus beider Verteilungen bei 4 Buchstaben (Voynich 28,91 % · Mischna 29,37 %); die mittelalterliche Mischne Tora folgt demselben Profil (27,55 %). Auf EVA-Ebene trifft der Naibbe-Chiffretext das Profil des Manuskripts nahezu deckungsgleich (Modus 5 Glyphen: 27,14 % gegen 25,27 %).',
    },
    binomialFit: {
      title: 'Verschobener Binomialfit (Totalvariationsabstand)',
      columns: ['Verteilung', 'Fit', 'TVD'],
      note: 'Die oft zitierte Binomialnähe der Voynich-Wortlängen ist kein Unterscheidungsmerkmal: die semitischen Referenzen lassen sich ebenso gut oder besser durch eine Binomialverteilung beschreiben.',
    },
    remaining: {
      title: 'Restbefunde',
      items: [
        'Im Konsonantenskelett sind Voynich-Wörter im Mittel 0,54 Buchstaben (≈13 %) kürzer als mischnische.',
        '3,64 % der Tokens sind einbuchstabig, gegen 0,05 % (Mischna) und 0,00 % (WLC): eine Frage der Wortabtrennung, nicht der Längenverteilung; ohne Klärung der Spatienfrage nicht entscheidbar.',
      ],
    },
    methodNote:
      'Voynich: EVA-Tokens des H-Layers (99,73 %, ohne Klammer- und Unsicherheitsmarker); Konsonantenskelett über die Zeichenzuordnung des archivierten Modells. Referenzen ohne Niqqud, Kantillation, Harakat und Akzente, Abkürzungen ausgeschlossen; im Judäo-Arabischen ist der Geresch ein Diakritikum und wird nur entfernt. Naibbe-Chiffretext als EVA-Tokens. Der Quartilsdispersionskoeffizient ist bei kurzen ganzzahligen Längen zu grob und zählt nicht.',
    reproduction: {
      title: 'Reproduktion & Quellen',
      downloadLabel: 'Toolkit herunterladen (.zip)',
      downloadNote: 'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Referenzkorpora (per Skript) und Voynich-Transkription sind nicht enthalten.',
      sourcesTitle: 'Referenzkorpora',
    },
    api: {
      toolkitName: 'Wortlängen-Toolkit',
      toolkitNote: 'Reproduzierbare Analyse (op1_length_test.py); Referenzkorpora nicht enthalten, Download per Skript (fetch_*.py), siehe Toolkit-README.',
    },
  },
  en: {
    title: 'Word-length distribution',
    tabs: {
      dist: 'Key figures',
      window: 'Window concentration',
      hist: 'Histogram',
      binom: 'Binomial fit',
    },
    intro:
      'Measured independently of scale, Voynich word lengths spread like Hebrew and Aramaic references; the Naibbe cipher with Latin plaintext lies just below. Word length does not separate the models. <a href="/validation?check=model-comparison">Model comparison</a>',
    corpusNote:
      'Voynich: 226 local Stolfi transcriptions (224 folios), H, C and F layers. Reference and control corpora are listed under the sources below.',
    headline: [
      { value: '0.347', label: 'CV Voynich H layer (EVA)' },
      { value: '0.331', label: 'CV Mishnah' },
      { value: '0.326 / 0.363', label: 'CV WLC Hebr. / Aram.' },
      { value: '79.69 %', label: '4–8 window (Voynich)' },
    ],
    corpora: {
      voynich: 'Voynich',
      wlc: 'WLC (Hebr./Aram.)',
      mishnah: 'Mishnah',
      medieval: 'Mishneh Torah',
      targum: 'Targum Onkelos',
      arabic: 'Arabic (Arabic/Hebrew script)',
      control: 'Controls (Ital./Lat./Hawaii./Greek/Naibbe)',
    },
    cvChart: {
      axis: 'Coefficient of variation CV (sd / mean)',
      aria: 'Coefficient of variation of word length per corpus: Voynich lies with the Hebrew and Aramaic references, Arabic slightly above, the natural-language controls clearly above; the Naibbe cipher lies just below',
    },
    histChart: {
      xLabel: 'Length',
      yLabel: 'Share of tokens',
      aria: 'Word-length distribution per corpus as lines: Voynich in Hebrew letters next to Mishnah, WLC and Mishneh Torah; Voynich EVA next to the Naibbe ciphertext',
    },
    distStats: {
      title: 'Key figures (token level)',
      columns: ['Distribution', 'n', 'Mean', 'sd', 'CV', 'QCD', 'Skew', 'ExKurt', 'H (bit)'],
      note: 'CV separates natural languages from each other but does not single out Voynich: EVA and Hebrew letters lie in the band of Mishnah and WLC. The Naibbe cipher is just as narrow, so CV does not rule out a cipher.',
    },
    windowConcentration: {
      title: 'Concentration at equal window width',
      columns: ['Distribution', 'best window of 3', 'best window of 5'],
      note: 'The window of 4 to 8 EVA glyphs holds 79.69 % of the tokens, less than the best window of equal width in every Semitic reference (Hebrew, Aramaic and Arabic, at least 87.96 %).',
    },
    histogram: {
      title: 'Length histogram (share of tokens in %)',
      firstColumn: 'Length',
      note: 'In the consonant skeleton both distributions peak at 4 letters (Voynich 28.91 % · Mishnah 29.37 %); the medieval Mishneh Torah follows the same profile (27.55 %). At EVA level the Naibbe ciphertext matches the manuscript almost exactly (mode 5 glyphs: 27.14 % vs. 25.27 %).',
    },
    binomialFit: {
      title: 'Shifted binomial fit (total variation distance)',
      columns: ['Distribution', 'Fit', 'TVD'],
      note: 'The often-cited closeness of Voynich word lengths to a binomial distribution does not distinguish them: the Semitic references are described just as well or better.',
    },
    remaining: {
      title: 'Remaining findings',
      items: [
        'In the consonant skeleton Voynich words are on average 0.54 letters (≈13 %) shorter than Mishnaic ones.',
        '3.64 % of the tokens are single letters, against 0.05 % (Mishnah) and 0.00 % (WLC): a question of word division, not of the length distribution; not decidable without settling the spacing question.',
      ],
    },
    methodNote:
      'Voynich: EVA tokens of the H layer (99.73 %, without brackets and uncertainty markers); consonant skeleton through the character mapping of the archived model. References without niqqud, cantillation, harakat and accents, abbreviations excluded; in Judeo-Arabic the geresh is a diacritic and only removed. Naibbe ciphertext as EVA tokens. The quartile coefficient of dispersion is too coarse for short integer lengths and does not count.',
    reproduction: {
      title: 'Reproduction and sources',
      downloadLabel: 'Download toolkit (.zip)',
      downloadNote: 'Scripts, README and license notices; Python standard library only. Reference corpora (by script) and Voynich transcription are not included.',
      sourcesTitle: 'Reference corpora',
    },
    api: {
      toolkitName: 'Word-length toolkit',
      toolkitNote: 'Reproducible analysis (op1_length_test.py); reference corpora not included, download by script (fetch_*.py), see the toolkit README.',
    },
  },
};

/**
 * Resolve the content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof WORD_LENGTH_CONTENT.en}
 */
export function wordLengthContent(locale = 'de') {
  return WORD_LENGTH_CONTENT[locale] ?? WORD_LENGTH_CONTENT.de;
}
