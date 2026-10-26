/**
 * Bilingual chrome for the Zipf (rank-frequency) validation section. Live
 * values are passed in as numbers and formatted per locale. Resolve via
 * {@link zipfContent}.
 */

/** @param {number} x @param {string} locale @param {number} [digits] */
const num = (x, locale, digits = 2) => x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const ZIPF_CONTENT = {
  de: {
    title: 'Rang-Häufigkeit (Zipf)',
    intro:
      'Natürliche Sprachen folgen dem Zipf\'schen Gesetz: Die Häufigkeit eines Wortes fällt etwa umgekehrt proportional zu seinem Rang, im doppelt-logarithmischen Diagramm also nahezu auf einer Geraden mit Steigung ≈ −1. Verglichen wird das Voynich-Korpus mit zwei gleich großen hebräischen Referenzkorpora und mit dem projekteigenen Pseudowort-Generator als Kontrolle. Der Test ist <strong>notwendig, nicht hinreichend</strong>: Eine Zipf-Kurve schließt einfache Zufallsgeneratoren aus, identifiziert aber keine Sprache.',
    headline: {
      voynich: 'Voynich α (gesamt)',
      wlc:     'WLC Hebräisch α',
      mishnah: 'Mischna α',
      control: 'Generator-Kontrolle α',
    },
    series: {
      voynich:  'Voynich (gesamt)',
      voynichA: 'Voynich Currier A',
      voynichB: 'Voynich Currier B',
      wlc:      'WLC Hebräisch',
      mishnah:  'Mischna',
      control:  'Generator-Kontrolle',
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
    findings: (/** @type {{ voynich: number, wlc: number, mishnah: number, control: number, ttrVoynich: number, ttrWlc: number, ttrMishnah: number }} */ v) =>
      `Das Voynich-Korpus folgt dem Zipf'schen Gesetz nahezu lehrbuchhaft (α = ${num(v.voynich, 'de')}). ` +
      `Die Generator-Kontrolle mit gleicher Tokenzahl erreicht nur α = ${num(v.control, 'de')}: Ein gedächtnisloser Wortgenerator erzeugt zu viele verschiedene Formen und zu wenige Wiederholungen — dieser Generatortyp ist als Erklärung ausgeschlossen. ` +
      `Gegenüber hebräischem Text in Originalorthografie (WLC α = ${num(v.wlc, 'de')}, Mischna α = ${num(v.mishnah, 'de')}) ist Voynichese jedoch repetitiver: steilere Kurve, niedrigeres Type-Token-Verhältnis (${num(v.ttrVoynich, 'de', 3)} gegenüber ${num(v.ttrWlc, 'de', 3)} bzw. ${num(v.ttrMishnah, 'de', 3)}). ` +
      'Das passt zu der engeren Wortstruktur aus OP1 und ist kein Widerspruch zur Hypothese, aber auch keine Bestätigung — angehängte Proklitika vervielfachen im Hebräischen die Zahl der Worttypen.',
    methodNote:
      'Methode: Jedes Konsens-Token zählt (keine Deduplizierung). Referenzkorpora: konsonantische Wörter wie geschrieben (Proklitika angehängt, ohne Niqqud), je rund 38.000 Tokens als gleich große Blöcke aus der Mitte jedes Buchs bzw. Traktats. α = negative Steigung der Kleinste-Quadrate-Geraden von ln(Häufigkeit) auf ln(Rang) über die Ränge 1–1000, nur Typen mit mindestens zwei Vorkommen. Kontrolle: so viele unabhängige Pseudowörter des Markov-Generators (Seed 1) wie das Korpus Tokens hat. Voynich- und Kontrollkurven werden live aus den aktuellen Transkriptionsdaten berechnet.',
    reproduction: {
      title:         'Reproduktion & Quellen',
      downloadLabel: 'Toolkit herunterladen (.zip)',
      downloadNote:  'Enthält Download- und Analyseskript für die Referenzkurven, README und Lizenzhinweise. Kein Python-Paket außer der Standardbibliothek nötig; die Referenzkorpora selbst sind nicht enthalten (Download per Skript, siehe README).',
      sourcesTitle:  'Referenzkorpora',
    },
  },
  en: {
    title: 'Rank-frequency (Zipf)',
    intro:
      'Natural languages follow Zipf\'s law: a word\'s frequency falls roughly in inverse proportion to its rank, so on a log-log plot the curve is close to a straight line with slope ≈ −1. The Voynich corpus is compared with two equally sized Hebrew reference corpora and with the project\'s own pseudo-word generator as a control. The test is <strong>necessary, not sufficient</strong>: a Zipf curve rules out simple random generators, but it does not identify a language.',
    headline: {
      voynich: 'Voynich α (all)',
      wlc:     'WLC Hebrew α',
      mishnah: 'Mishnah α',
      control: 'Generator control α',
    },
    series: {
      voynich:  'Voynich (all)',
      voynichA: 'Voynich Currier A',
      voynichB: 'Voynich Currier B',
      wlc:      'WLC Hebrew',
      mishnah:  'Mishnah',
      control:  'Generator control',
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
    findings: (/** @type {{ voynich: number, wlc: number, mishnah: number, control: number, ttrVoynich: number, ttrWlc: number, ttrMishnah: number }} */ v) =>
      `The Voynich corpus follows Zipf's law almost by the textbook (α = ${num(v.voynich, 'en')}). ` +
      `The generator control with the same token count only reaches α = ${num(v.control, 'en')}: a memoryless word generator produces too many distinct forms and too few repetitions, so this type of generator is ruled out as an explanation. ` +
      `Compared with Hebrew text in its original orthography (WLC α = ${num(v.wlc, 'en')}, Mishnah α = ${num(v.mishnah, 'en')}), however, Voynichese is more repetitive: a steeper curve and a lower type-token ratio (${num(v.ttrVoynich, 'en', 3)} vs ${num(v.ttrWlc, 'en', 3)} and ${num(v.ttrMishnah, 'en', 3)}). ` +
      'This fits the narrower word structure documented in OP1; it neither contradicts nor confirms the hypothesis — attached proclitics multiply the number of word types in Hebrew.',
    methodNote:
      'Method: every consensus token counts (no deduplication). Reference corpora: consonantal words as written (proclitics attached, niqqud removed), about 38,000 tokens each, taken as equal blocks from the middle of every book or tractate. α = negative slope of the least-squares line of ln(frequency) on ln(rank) over ranks 1–1000, types with at least two occurrences only. Control: as many independent pseudo-words from the Markov generator (seed 1) as the corpus has tokens. Voynich and control curves are computed live from the current transcription data.',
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
