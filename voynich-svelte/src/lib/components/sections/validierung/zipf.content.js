/**
 * Bilingual chrome for the Zipf (rank-frequency) validation section. Live
 * values are passed in as numbers and formatted per locale. Resolve via
 * {@link zipfContent}.
 */

/**
 * @typedef {{ voynich: number, r2Voynich: number, refAlpha: [number, number], ctrlAlpha: [number, number], naibbe: number }} Findings
 */

/** @param {number} x @param {string} locale @param {number} [digits] */
const num = (x, locale, digits = 2) => x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const ZIPF_CONTENT = {
  de: {
    title: 'Rang-Häufigkeit (Zipf)',
    intro:
      'In natürlichen Sprachen fällt die Häufigkeit eines Wortes etwa umgekehrt zu seinem Rang (Zipf). Der Test ist <strong>notwendig, nicht hinreichend</strong>: Er schließt einfache Zufallsgeneratoren aus, erkennt aber keine Sprache.',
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
      `Voynich folgt einer Zipf-artigen Verteilung (R² = ${num(v.r2Voynich, 'de', 3)})` +
      (v.voynich > Math.max(v.refAlpha[1], v.ctrlAlpha[1], v.naibbe)
        ? ' und ist steiler als jeder Vergleichstext. '
        : v.voynich > Math.max(v.refAlpha[1], v.naibbe) ? ' und ist steiler als jede semitische Referenz und der Chiffretext, aber nicht als jeder Kontrolltext. ' : '. ') +
      'Der Generator erreicht diese Steigung nicht. Naibbe erzeugt die Wiederholung, aber zu wenige Einmalwörter; Dantes Commedia kommt Steigung und Hapax-Anteil nahe. ' +
      'Kein geprüftes Kodierungs- oder Generatormodell erreicht beides zugleich (<a href="/de/validierung?check=model-comparison">Modellvergleich</a>, OP16). ' +
      'Currier B ist größer als A: Vergleichbar ist B in A-Größe.',
    methodNote:
      'Jedes Konsens-Token des Texts zählt, ohne Labels, Ringe und Radialtext. Referenzen: konsonantische Wörter wie geschrieben, je rund 38.000 Tokens aus der Mitte jedes Buchs; Kontrolltexte gleich groß (Macer Floridus ist zu klein und fehlt). Arabisch ohne Harakat, Judäo-Arabisch ohne diakritischen Geresch, Griechisch ohne Akzente. α: Steigung von ln(Häufigkeit) über ln(Rang), Ränge 1–1000, Typen ab zwei Vorkommen. Naibbe vollständig (34.764 EVA-Tokens). Kontrolle: gleich viele Generator-Pseudowörter (Seed 1). B in A-Größe: Zufallsstichprobe ohne Zurücklegen (Seed 1). Voynich- und Kontrollkurven werden live berechnet.',
    reproduction: {
      title:         'Reproduktion & Quellen',
      downloadLabel: 'Toolkit herunterladen (.zip)',
      downloadNote:  'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Die Referenzkorpora werden per Skript geladen.',
      sourcesTitle:  'Referenzkorpora',
    },
  },
  en: {
    title: 'Rank-frequency (Zipf)',
    intro:
      'In natural languages a word’s frequency falls roughly in inverse proportion to its rank (Zipf). The test is <strong>necessary, not sufficient</strong>: it rules out simple random generators, but identifies no language.',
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
      `Voynich follows a Zipf-like distribution (R² = ${num(v.r2Voynich, 'en', 3)})` +
      (v.voynich > Math.max(v.refAlpha[1], v.ctrlAlpha[1], v.naibbe)
        ? ' and is steeper than every comparison text. '
        : v.voynich > Math.max(v.refAlpha[1], v.naibbe) ? ' and is steeper than every Semitic reference and the ciphertext, but not than every control text. ' : '. ') +
      'The generator does not reach this slope. Naibbe produces the repetition but too few one-off words; Dante’s Commedia comes close in slope and hapax share. ' +
      'No encoding or generator model tested reaches both together (<a href="/validation?check=model-comparison">model comparison</a>, OP16). ' +
      'Currier B is larger than A: compare B at A’s size.',
    methodNote:
      'Every consensus token of the text counts, without labels, rings and radial text. References: consonantal words as written, about 38,000 tokens each from the middle of every book; control texts of equal size (Macer Floridus is too small and left out). Arabic without harakat, Judeo-Arabic without the diacritic geresh, Greek without accents. α: slope of ln(frequency) over ln(rank), ranks 1–1000, types seen at least twice. Naibbe complete (34,764 EVA tokens). Control: as many generator pseudo-words (seed 1). B at A’s size: random sample without replacement (seed 1). Voynich and control curves are computed live.',
    reproduction: {
      title:         'Reproduction & sources',
      downloadLabel: 'Download toolkit (.zip)',
      downloadNote:  'Scripts, README and license notices; Python standard library only. The reference corpora are downloaded by script.',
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
