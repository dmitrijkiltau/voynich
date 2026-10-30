/**
 * Bilingual chrome for the Zipf (rank-frequency) validation section. Live
 * values are passed in as numbers and formatted per locale. Resolve via
 * {@link zipfContent}.
 */

/**
 * @typedef {{
 *   voynich: number, r2Voynich: number, refAlpha: [number, number], ctrlAlpha: [number, number], naibbe: number, control: number,
 *   ttrVoynich: number, refTtr: [number, number], ttrNaibbe: number,
 *   hapaxVoynich: number, refHapax: [number, number], ctrlHapax: [number, number], hapaxNaibbe: number,
 *   alphaDante: number, hapaxDante: number,
 *   alphaA: number, alphaBMatched: number, hapaxA: number, hapaxBMatched: number,
 * }} Findings
 */

/** @param {number} x @param {string} locale @param {number} [digits] */
const num = (x, locale, digits = 2) => x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** @param {[number, number]} r @param {string} locale @param {number} [digits] */
const range = (r, locale, digits = 2) => `${num(r[0], locale, digits)}–${num(r[1], locale, digits)}`;

export const ZIPF_CONTENT = {
  de: {
    title: 'Rang-Häufigkeit (Zipf)',
    intro:
      'Natürliche Sprachen folgen dem Zipf\'schen Gesetz: Die Häufigkeit eines Wortes fällt etwa umgekehrt proportional zu seinem Rang, im doppelt-logarithmischen Diagramm also nahezu auf einer Geraden. Verglichen wird das Voynich-Korpus mit gleich großen Referenzkorpora: Hebräisch (WLC, Mischna, Mischne Tora), Aramäisch (Targum Onkelos) und Arabisch in arabischer und hebräischer Schrift. Kontrollen sind nicht-semitische Texte (Italienisch, Latein, Hawaiisch, Griechisch) und der projekteigene Pseudowort-Generator; der Chiffretext der Naibbe-Chiffre steht als konkurrierendes Chiffre-Modell daneben. Der Test ist <strong>notwendig, nicht hinreichend</strong>: Eine Zipf-Kurve schließt einfache Zufallsgeneratoren aus, identifiziert aber keine Sprache.',
    headline: {
      voynich:    'Voynich α (gesamt)',
      references: 'Semitische Referenzen α',
      naibbe:     'Naibbe-Chiffretext α',
      control:    'Generator-Kontrolle α',
    },
    series: {
      voynich:  'Voynich (gesamt)',
      voynichA: 'Voynich Currier A',
      voynichB: 'Voynich Currier B',
      voynichBMatched: 'Voynich Currier B, auf A-Größe',
      wlc:      'WLC Hebräisch',
      mishnah:  'Mischna',
      mishnehTorah: 'Mischne Tora',
      onkelos:  'Targum Onkelos',
      arabic:   'Arabisch (Ibn al-Baiṭār)',
      judeoArabic: 'Judäo-Arabisch (Maimonides)',
      dante:    'Dante, Commedia (Ital.)',
      boccaccio: 'Boccaccio, Decameron (Ital.)',
      caesar:   'Caesar, De bello Gallico (Lat.)',
      vergil:   'Vergil, Aeneis (Lat.)',
      gesta:    'Gesta Romanorum (Mittellat.)',
      hawaiian: 'Hawaiische Bibel (1868)',
      greek:    'Dioskurides (Griech.)',
      control:  'Generator-Kontrolle',
      naibbe:   'Naibbe-Chiffretext (Greshko 2025)',
    },
    chart: {
      title:      'Rang-Häufigkeits-Kurven',
      toggles:    'Kurven ein-/ausblenden',
      xLabel:     'Rang (log)',
      yLabel:     'relative Häufigkeit (log)',
      aria:       'Doppelt-logarithmisches Rang-Häufigkeits-Diagramm der eingeblendeten Kurven; Werte siehe Tabelle.',
      rank:       (/** @type {number} */ r) => `Rang ${r.toLocaleString('de')}`,
      loading:    'Lade Korpusdaten…',
      error:      'Fehler beim Laden',
    },
    table: {
      title:   'Kennzahlen',
      columns: ['Korpus', 'Tokens', 'Typen', 'Type/Token', 'Hapax-Anteil', 'α', 'R²'],
    },
    findings: (/** @type {Findings} */ v) =>
      `Das Voynich-Korpus folgt einer Zipf-artigen Verteilung (α = ${num(v.voynich, 'de')}, R² = ${num(v.r2Voynich, 'de', 3)}). ` +
      `Gleich gemessen liegen die sechs semitischen Referenzen bei α = ${range(v.refAlpha, 'de')}, die sieben nicht-semitischen Kontrolltexte bei α = ${range(v.ctrlAlpha, 'de')}, der Naibbe-Chiffretext bei α = ${num(v.naibbe, 'de')}` +
      (v.voynich > Math.max(v.refAlpha[1], v.ctrlAlpha[1], v.naibbe)
        ? ': Voynich ist steiler als jeder Vergleichstext. '
        : v.voynich > Math.max(v.refAlpha[1], v.naibbe) ? ': Voynich ist steiler als jede semitische Referenz und als der Chiffretext, aber nicht steiler als jeder Kontrolltext. ' : '. ') +
      `Die Generator-Kontrolle mit gleicher Tokenzahl erreicht nur α = ${num(v.control, 'de')}: Ein gedächtnisloser Wortgenerator erzeugt zu viele verschiedene Formen und zu wenige Wiederholungen. ` +
      `Gegenüber den semitischen Referenzen ist Voynichese repetitiver (Type-Token-Verhältnis ${num(v.ttrVoynich, 'de', 3)} gegenüber ${range(v.refTtr, 'de', 3)}) und hat zugleich einen Hapax-Anteil von ${num(v.hapaxVoynich, 'de', 3)} (Referenzen ${range(v.refHapax, 'de', 3)}, Kontrolltexte ${range(v.ctrlHapax, 'de', 3)}). ` +
      `Der Naibbe-Chiffretext erzeugt die Wiederholung (Type-Token-Verhältnis ${num(v.ttrNaibbe, 'de', 3)}), aber zu wenige Einmalwörter (Hapax-Anteil ${num(v.hapaxNaibbe, 'de', 3)}). ` +
      `Natürliche Sprache kommt beiden Werten nahe: Dantes Commedia liegt bei α = ${num(v.alphaDante, 'de')} und einem Hapax-Anteil von ${num(v.hapaxDante, 'de', 3)}. ` +
      'Kein bisher geprüftes Kodierungs- oder Generatormodell erreicht steile Kurve und hohen Hapax-Anteil zugleich (siehe <a href="/de/validierung?check=model-comparison">Modellvergleich</a>, OP16). ' +
      `Currier A und B sind unterschiedlich groß; weil α, Typenzahl und Hapax-Anteil stark von der Korpusgröße abhängen, steht B zusätzlich als Stichprobe in A-Größe in der Tabelle (α ${num(v.alphaA, 'de')} gegenüber ${num(v.alphaBMatched, 'de')}, Hapax-Anteil ${num(v.hapaxA, 'de', 3)} gegenüber ${num(v.hapaxBMatched, 'de', 3)}). Die ungleich großen Kurven A und B sind untereinander und mit den Referenzen nicht direkt vergleichbar.`,
    methodNote:
      'Methode: Jedes Konsens-Token zählt (keine Deduplizierung). Referenzkorpora: konsonantische Wörter wie geschrieben (Proklitika angehängt, ohne Niqqud), je rund 38.000 Tokens als gleich große Blöcke aus der Mitte jedes Buchs bzw. Traktats. Kontrolltexte gleich groß: lateinische Schrift als Kleinbuchstabenfolgen (im Italienischen bleibt der Elisionsapostroph wortintern), Griechisch ohne Akzente und Hauchzeichen. Macer Floridus fehlt, weil er mit 13.967 Tokens kleiner als die Stichprobe ist. α = negative Steigung der Kleinste-Quadrate-Geraden von ln(Häufigkeit) auf ln(Rang) über die Ränge 1–1000, nur Typen mit mindestens zwei Vorkommen. Arabisch ohne Harakat, Judäo-Arabisch ohne den diakritischen Geresch, Naibbe-Chiffretext als EVA-Tokens (34.764, vollständig). Kontrolle: so viele unabhängige Pseudowörter des Markov-Generators (Seed 1) wie das Korpus Tokens hat. Currier B auf A-Größe: Zufallsstichprobe der B-Tokens ohne Zurücklegen (Seed 1) mit so vielen Tokens wie A. Voynich- und Kontrollkurven werden live aus den aktuellen Transkriptionsdaten berechnet.',
    reproduction: {
      title:         'Reproduktion & Quellen',
      downloadLabel: 'Toolkit herunterladen (.zip)',
      downloadNote:  'Enthält Download- und Analyseskripte für die Referenzkurven, README und Lizenzhinweise. Kein Python-Paket außer der Standardbibliothek nötig; die Referenzkorpora selbst sind nicht enthalten (Download per Skript, siehe README).',
      sourcesTitle:  'Referenzkorpora',
    },
  },
  en: {
    title: 'Rank-frequency (Zipf)',
    intro:
      'Natural languages follow Zipf\'s law: a word\'s frequency falls roughly in inverse proportion to its rank, so on a log-log plot the curve is close to a straight line. The Voynich corpus is compared with equally sized reference corpora: Hebrew (WLC, Mishnah, Mishneh Torah), Aramaic (Targum Onkelos) and Arabic in Arabic and in Hebrew script. Controls are non-Semitic texts (Italian, Latin, Hawaiian, Greek) and the project\'s own pseudo-word generator; the Naibbe cipher\'s ciphertext stands alongside them as a competing cipher model. The test is <strong>necessary, not sufficient</strong>: a Zipf curve rules out simple random generators, but it does not identify a language.',
    headline: {
      voynich:    'Voynich α (all)',
      references: 'Semitic references α',
      naibbe:     'Naibbe ciphertext α',
      control:    'Generator control α',
    },
    series: {
      voynich:  'Voynich (all)',
      voynichA: 'Voynich Currier A',
      voynichB: 'Voynich Currier B',
      voynichBMatched: 'Voynich Currier B, at A\'s size',
      wlc:      'WLC Hebrew',
      mishnah:  'Mishnah',
      mishnehTorah: 'Mishneh Torah',
      onkelos:  'Targum Onkelos',
      arabic:   'Arabic (Ibn al-Bayṭār)',
      judeoArabic: 'Judeo-Arabic (Maimonides)',
      dante:    'Dante, Commedia (Ital.)',
      boccaccio: 'Boccaccio, Decameron (Ital.)',
      caesar:   'Caesar, De bello Gallico (Lat.)',
      vergil:   'Virgil, Aeneid (Lat.)',
      gesta:    'Gesta Romanorum (Med. Lat.)',
      hawaiian: 'Hawaiian Bible (1868)',
      greek:    'Dioscorides (Greek)',
      control:  'Generator control',
      naibbe:   'Naibbe ciphertext (Greshko 2025)',
    },
    chart: {
      title:      'Rank-frequency curves',
      toggles:    'Show/hide curves',
      xLabel:     'rank (log)',
      yLabel:     'relative frequency (log)',
      aria:       'Log-log rank-frequency plot of the visible curves; values in the table.',
      rank:       (/** @type {number} */ r) => `Rank ${r.toLocaleString('en')}`,
      loading:    'Loading corpus data…',
      error:      'Error loading',
    },
    table: {
      title:   'Statistics',
      columns: ['Corpus', 'Tokens', 'Types', 'Type/token', 'Hapax share', 'α', 'R²'],
    },
    findings: (/** @type {Findings} */ v) =>
      `The Voynich corpus follows a Zipf-like distribution (α = ${num(v.voynich, 'en')}, R² = ${num(v.r2Voynich, 'en', 3)}). ` +
      `Measured the same way, the six Semitic references lie at α = ${range(v.refAlpha, 'en')}, the seven non-Semitic control texts at α = ${range(v.ctrlAlpha, 'en')}, the Naibbe ciphertext at α = ${num(v.naibbe, 'en')}` +
      (v.voynich > Math.max(v.refAlpha[1], v.ctrlAlpha[1], v.naibbe)
        ? ': Voynich is steeper than every comparison text. '
        : v.voynich > Math.max(v.refAlpha[1], v.naibbe) ? ': Voynich is steeper than every Semitic reference and the ciphertext, but not steeper than every control text. ' : '. ') +
      `The generator control with the same token count only reaches α = ${num(v.control, 'en')}: a memoryless word generator produces too many distinct forms and too few repetitions. ` +
      `Compared with the Semitic references, Voynichese is more repetitive (type-token ratio ${num(v.ttrVoynich, 'en', 3)} vs ${range(v.refTtr, 'en', 3)}) and at the same time has a hapax share of ${num(v.hapaxVoynich, 'en', 3)} (references ${range(v.refHapax, 'en', 3)}, control texts ${range(v.ctrlHapax, 'en', 3)}). ` +
      `The Naibbe ciphertext produces the repetition (type-token ratio ${num(v.ttrNaibbe, 'en', 3)}) but too few one-off words (hapax share ${num(v.hapaxNaibbe, 'en', 3)}). ` +
      `Natural language comes close to both values: Dante's Commedia lies at α = ${num(v.alphaDante, 'en')} with a hapax share of ${num(v.hapaxDante, 'en', 3)}. ` +
      'No encoding or generator model tested so far reaches the steep curve and the high hapax share together (see the <a href="/validation?check=model-comparison">model comparison</a>, OP16). ' +
      `Currier A and B differ in size; because α, type count and hapax share depend strongly on corpus size, B is also listed as a sample of A's size (α ${num(v.alphaA, 'en')} vs ${num(v.alphaBMatched, 'en')}, hapax share ${num(v.hapaxA, 'en', 3)} vs ${num(v.hapaxBMatched, 'en', 3)}). The unequally sized A and B curves are not directly comparable with each other or with the references.`,
    methodNote:
      'Method: every consensus token counts (no deduplication). Reference corpora: consonantal words as written (proclitics attached, niqqud removed), about 38,000 tokens each, taken as equal blocks from the middle of every book or tractate. Control texts of the same size: Latin script as lower-case letter runs (in Italian the elision apostrophe stays word-internal), Greek without accents and breathings. Macer Floridus is left out because, at 13,967 tokens, it is smaller than the sample. α = negative slope of the least-squares line of ln(frequency) on ln(rank) over ranks 1–1000, types with at least two occurrences only. Arabic without harakat, Judeo-Arabic without the diacritic geresh, Naibbe ciphertext as EVA tokens (34,764, complete). Control: as many independent pseudo-words from the Markov generator (seed 1) as the corpus has tokens. Currier B at A\'s size: random sample of B\'s tokens without replacement (seed 1), as many tokens as A. Voynich and control curves are computed live from the current transcription data.',
    reproduction: {
      title:         'Reproduction & sources',
      downloadLabel: 'Download toolkit (.zip)',
      downloadNote:  'Contains the download and analysis scripts for the reference curves, README and license notices. Only the Python standard library is needed; the reference corpora themselves are not included (downloaded by script, see README).',
      sourcesTitle:  'Reference corpora',
    },
  },
};

/**
 * Resolve the Zipf section chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof ZIPF_CONTENT.en}
 */
export function zipfContent(locale = 'de') {
  return ZIPF_CONTENT[locale] ?? ZIPF_CONTENT.de;
}
