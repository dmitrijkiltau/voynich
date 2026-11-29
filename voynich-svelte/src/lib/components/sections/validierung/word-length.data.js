// Audit OP1 (v9.9.4) — Wortlängenverteilung gegen Mischna, WLC und
// italienische/lateinische Kontrolle; erweitert um Mischne Tora, Targum Onkelos,
// Arabisch (arabische und hebräische Schrift), Mittellatein, Hawaiisch,
// Griechisch (Dioskurides) und die Naibbe-Chiffre. Statische Messergebnisse einer externen Analyse
// (op1_length_test.py, lokale Stolfi-Transkription + Sefaria-/WLC-/Wikisource-/
// Perseus-/OpenITI-/eBible-/First1KGreek-Referenzkorpora); nicht aus LEXICON/STATS
// ableitbar, daher als Datenkonstanten hinterlegt. Quellcode und Rohdaten:
// siehe Download-Link in WordLengthSection.svelte.

// corpus: chart colour (one per corpus across all charts) · chart: false keeps a
// row out of the CV chart (proclitics per word is a different measure).
export const DIST_STATS = [
  { label: { de: 'Voynich H-Layer: EVA-Glyphen', en: 'Voynich H layer: EVA glyphs' }, n: 37049, mean: 5.05, sd: 1.75, cv: 0.347, qcd: 0.200, skew: 0.088, kurt: 0.245, h: 2.836, highlight: 'voynich', corpus: 'voynich' },
  { label: { de: 'Voynich C-Layer: EVA-Glyphen', en: 'Voynich C layer: EVA glyphs' }, n: 17617, mean: 5.01, sd: 1.75, cv: 0.349, qcd: null, skew: 0.212, kurt: 0.521, h: 2.836, corpus: 'voynich' },
  { label: { de: 'Voynich F-Layer: EVA-Glyphen', en: 'Voynich F layer: EVA glyphs' }, n: 32353, mean: 5.08, sd: 1.63, cv: 0.320, qcd: null, skew: 0.058, kurt: 0.121, h: 2.738, corpus: 'voynich' },
  { label: { de: 'Voynich H-Layer: Zuordnung ins Hebräische (Modell)', en: 'Voynich H layer: mapped to Hebrew (model)' }, n: 37049, mean: 3.48, sd: 1.24, cv: 0.356, qcd: null, skew: 0.297, kurt: 0.078, h: 2.336, corpus: 'voynich' },
  { label: { de: 'WLC Hebräisch: Token, Buchstaben', en: 'WLC Hebrew: tokens, letters' }, n: 284635, mean: 3.92, sd: 1.28, cv: 0.326, qcd: 0.250, skew: 0.393, kurt: -0.094, h: 2.345, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'WLC Hebräisch: Stamm ohne Proklitika', en: 'WLC Hebrew: stem without proclitics' }, n: 284635, mean: 3.45, sd: 1.22, cv: 0.353, qcd: 0.143, skew: 0.334, kurt: -0.065, h: 2.308, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'WLC Hebräisch: Proklitika je Wort', en: 'WLC Hebrew: proclitics per word' }, n: 284635, mean: 0.43, sd: 0.54, cv: 1.248, qcd: 1.000, skew: 0.700, kurt: -0.643, h: 1.094, highlight: 'ref', corpus: 'wlc', chart: false },
  { label: { de: 'WLC Aramäisch: Token, Buchstaben', en: 'WLC Aramaic: tokens, letters' }, n: 4948, mean: 4.07, sd: 1.48, cv: 0.363, qcd: 0.250, skew: 0.548, kurt: 0.168, h: 2.519, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'Mischna (Sefaria): Token, Buchstaben', en: 'Mishnah (Sefaria): tokens, letters' }, n: 187055, mean: 4.02, sd: 1.33, cv: 0.331, qcd: 0.250, skew: 0.409, kurt: -0.080, h: 2.409, highlight: 'ref', corpus: 'mishnah' },
  { label: { de: 'Mischne Tora (Maimonides, 12. Jh.): Token, Buchstaben', en: 'Mishneh Torah (Maimonides, 12th c.): tokens, letters' }, n: 749463, mean: 4.05, sd: 1.37, cv: 0.338, qcd: 0.250, skew: 0.378, kurt: -0.172, h: 2.447, highlight: 'ref', corpus: 'medieval' },
  { label: { de: 'Targum Onkelos (Aramäisch): Token, Buchstaben', en: 'Targum Onkelos (Aramaic): tokens, letters' }, n: 80988, mean: 4.22, sd: 1.48, cv: 0.351, qcd: 0.250, skew: 0.413, kurt: -0.055, h: 2.544, highlight: 'ref', corpus: 'targum' },
  { label: { de: 'Judäo-Arabisch: Maimonides, Führer der Unschlüssigen (hebr. Schrift)', en: 'Judeo-Arabic: Maimonides, Guide for the Perplexed (Hebrew script)' }, n: 141661, mean: 4.09, sd: 1.59, cv: 0.388, qcd: 0.250, skew: 0.620, kurt: -0.067, h: 2.599, highlight: 'ref', corpus: 'arabic' },
  { label: { de: 'Arabisch: Ibn al-Baiṭār, al-Ǧāmiʿ (13. Jh.)', en: 'Arabic: Ibn al-Bayṭār, al-Ǧāmiʿ (13th c.)' }, n: 363618, mean: 4.38, sd: 1.69, cv: 0.387, qcd: 0.250, skew: 0.625, kurt: 0.172, h: 2.706, highlight: 'ref', corpus: 'arabic' },
  { label: { de: 'Kontrolle Italienisch: Dante, Commedia (Vers, ca. 1321)', en: 'Control, Italian: Dante, Commedia (verse, c. 1321)' }, n: 97187, mean: 4.14, sd: 2.25, cv: 0.544, qcd: 0.500, skew: 0.702, kurt: 0.101, h: 3.059, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Italienisch: Boccaccio, Decameron (Prosa, ca. 1350)', en: 'Control, Italian: Boccaccio, Decameron (prose, c. 1350)' }, n: 258763, mean: 4.56, sd: 2.60, cv: 0.571, qcd: 0.500, skew: 0.799, kurt: 0.338, h: 3.246, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Latein: Caesar, De bello Gallico', en: 'Control, Latin: Caesar, De bello Gallico' }, n: 51316, mean: 6.18, sd: 2.92, cv: 0.473, qcd: 0.333, skew: 0.367, kurt: -0.427, h: 3.477, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Latein: Vergil, Aeneis', en: 'Control, Latin: Virgil, Aeneid' }, n: 63795, mean: 5.76, sd: 2.21, cv: 0.384, qcd: 0.273, skew: 0.225, kurt: -0.232, h: 3.144, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Mittellatein: Macer Floridus, De viribus herbarum (Vers, 11. Jh.)', en: 'Control, Medieval Latin: Macer Floridus, De viribus herbarum (verse, 11th c.)' }, n: 13967, mean: 5.85, sd: 2.23, cv: 0.382, qcd: 0.273, skew: 0.283, kurt: -0.047, h: 3.155, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Mittellatein: Gesta Romanorum (Prosa, 14. Jh.)', en: 'Control, Medieval Latin: Gesta Romanorum (prose, 14th c.)' }, n: 115224, mean: 5.40, sd: 2.62, cv: 0.485, qcd: 0.400, skew: 0.546, kurt: -0.239, h: 3.314, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Hawaiisch: Baibala Hemolele (1868)', en: 'Control, Hawaiian: Baibala Hemolele (1868)' }, n: 1049264, mean: 3.10, sd: 2.06, cv: 0.665, qcd: 0.333, skew: 1.485, kurt: 2.982, h: 2.742, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Griechisch: Dioskurides, De materia medica (1. Jh.)', en: 'Control, Greek: Dioscorides, De materia medica (1st c.)' }, n: 94262, mean: 5.43, sd: 3.01, cv: 0.555, qcd: 0.400, skew: 0.688, kurt: -0.179, h: 3.440, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Naibbe-Chiffre: Plinius-Chiffretext, EVA-Glyphen', en: 'Control, Naibbe cipher: Pliny ciphertext, EVA glyphs' }, n: 34764, mean: 5.23, sd: 1.62, cv: 0.310, qcd: 0.200, skew: 0.051, kurt: 0.136, h: 2.722, highlight: 'control', corpus: 'control' },
];

export const WINDOW_CONCENTRATION = [
  { label: { de: 'Voynich H-Layer: EVA-Glyphen', en: 'Voynich H layer: EVA glyphs' }, best3: { from: 4, to: 6, share: 63.19 }, best5: { from: 3, to: 7, share: 84.43 } },
  { label: { de: 'Voynich H-Layer: Zuordnung ins Hebräische (Modell)', en: 'Voynich H layer: mapped to Hebrew (model)' }, best3: { from: 2, to: 4, share: 76.68 }, best5: { from: 2, to: 6, share: 95.22 } },
  { label: { de: 'WLC Hebräisch: Token, Buchstaben', en: 'WLC Hebrew: tokens, letters' }, best3: { from: 3, to: 5, share: 74.27 }, best5: { from: 2, to: 6, share: 97.32 }, highlight: 'ref' },
  { label: { de: 'WLC Hebräisch: Stamm ohne Proklitika', en: 'WLC Hebrew: stem without proclitics' }, best3: { from: 2, to: 4, share: 77.72 }, best5: { from: 2, to: 6, share: 96.08 }, highlight: 'ref' },
  { label: { de: 'WLC Hebräisch: Proklitika je Wort', en: 'WLC Hebrew: proclitics per word' }, best3: { from: 0, to: 2, share: 99.98 }, best5: { from: 0, to: 4, share: 100.00 }, highlight: 'ref' },
  { label: { de: 'WLC Aramäisch: Token, Buchstaben', en: 'WLC Aramaic: tokens, letters' }, best3: { from: 3, to: 5, share: 67.56 }, best5: { from: 2, to: 6, share: 94.24 }, highlight: 'ref' },
  { label: { de: 'Mischna: Token, Buchstaben', en: 'Mishnah: tokens, letters' }, best3: { from: 3, to: 5, share: 72.81 }, best5: { from: 2, to: 6, share: 96.38 }, highlight: 'ref' },
  { label: { de: 'Mischne Tora: Token, Buchstaben', en: 'Mishneh Torah: tokens, letters' }, best3: { from: 3, to: 5, share: 71.26 }, best5: { from: 2, to: 6, share: 95.72 }, highlight: 'ref' },
  { label: { de: 'Targum Onkelos: Token, Buchstaben', en: 'Targum Onkelos: tokens, letters' }, best3: { from: 3, to: 5, share: 67.79 }, best5: { from: 2, to: 6, share: 93.38 }, highlight: 'ref' },
  { label: { de: 'Judäo-Arabisch: Token, Buchstaben', en: 'Judeo-Arabic: tokens, letters' }, best3: { from: 3, to: 5, share: 64.20 }, best5: { from: 2, to: 6, share: 91.47 }, highlight: 'ref' },
  { label: { de: 'Arabisch: Token, Buchstaben', en: 'Arabic: tokens, letters' }, best3: { from: 3, to: 5, share: 62.62 }, best5: { from: 2, to: 6, share: 87.96 }, highlight: 'ref' },
  { label: { de: 'Kontrolle Italienisch: Dante, Commedia', en: 'Control, Italian: Dante, Commedia' }, best3: { from: 2, to: 4, share: 49.22 }, best5: { from: 2, to: 6, share: 75.86 }, highlight: 'control' },
  { label: { de: 'Kontrolle Italienisch: Boccaccio, Decameron', en: 'Control, Italian: Boccaccio, Decameron' }, best3: { from: 2, to: 4, share: 44.32 }, best5: { from: 2, to: 6, share: 70.30 }, highlight: 'control' },
  { label: { de: 'Kontrolle Latein: Caesar', en: 'Control, Latin: Caesar' }, best3: { from: 5, to: 7, share: 36.49 }, best5: { from: 4, to: 8, share: 56.03 }, highlight: 'control' },
  { label: { de: 'Kontrolle Latein: Vergil', en: 'Control, Latin: Virgil' }, best3: { from: 5, to: 7, share: 50.13 }, best5: { from: 4, to: 8, share: 72.25 }, highlight: 'control' },
  { label: { de: 'Kontrolle Mittellatein: Macer Floridus', en: 'Control, Medieval Latin: Macer Floridus' }, best3: { from: 5, to: 7, share: 50.91 }, best5: { from: 3, to: 7, share: 71.80 }, highlight: 'control' },
  { label: { de: 'Kontrolle Mittellatein: Gesta Romanorum', en: 'Control, Medieval Latin: Gesta Romanorum' }, best3: { from: 2, to: 4, share: 40.52 }, best5: { from: 2, to: 6, share: 65.79 }, highlight: 'control' },
  { label: { de: 'Kontrolle Hawaiisch: Baibala Hemolele', en: 'Control, Hawaiian: Baibala Hemolele' }, best3: { from: 1, to: 3, share: 67.49 }, best5: { from: 1, to: 5, share: 87.09 }, highlight: 'control' },
  { label: { de: 'Kontrolle Griechisch: Dioskurides', en: 'Control, Greek: Dioscorides' }, best3: { from: 2, to: 4, share: 42.38 }, best5: { from: 2, to: 6, share: 63.48 }, highlight: 'control' },
  { label: { de: 'Kontrolle Naibbe-Chiffre: EVA-Glyphen', en: 'Control, Naibbe cipher: EVA glyphs' }, best3: { from: 4, to: 6, share: 65.63 }, best5: { from: 3, to: 7, share: 86.98 }, highlight: 'control' },
];

export const LENGTH_HISTOGRAM = {
  columns: [
    { de: 'Voynich EVA', en: 'Voynich EVA' },
    { de: 'Voynich zugeordnet', en: 'Voynich mapped' },
    { de: 'Mischna', en: 'Mishnah' },
    { de: 'WLC Hebr.', en: 'WLC Hebr.' },
    { de: 'Mischne Tora', en: 'Mishneh Torah' },
    { de: 'Naibbe EVA', en: 'Naibbe EVA' },
  ],
  // Chart identity per column; glyphs: EVA glyph counts, a different unit than
  // letters, so drawn dashed in the corpus colour.
  series: [{ corpus: 'voynich', glyphs: true }, { corpus: 'voynich' }, { corpus: 'mishnah' }, { corpus: 'wlc' }, { corpus: 'medieval' }, { corpus: 'control', glyphs: true }],
  // Share of tokens in percent, per column
  rows: [
    { length: '1', values: [2.11, 3.64, 0.05, 0.00, 0.08, 0.41] },
    { length: '2', values: [6.23, 19.26, 13.26, 14.73, 13.82, 5.51] },
    { length: '3', values: [9.47, 28.52, 23.47, 23.79, 22.58, 8.06] },
    { length: '4', values: [18.04, 28.91, 29.37, 30.81, 27.55, 15.93] },
    { length: '5', values: [25.27, 14.82, 19.98, 19.67, 21.14, 27.14] },
    { length: '6', values: [19.88, 3.72, 10.31, 8.32, 10.64, 22.56] },
    { length: '7', values: [11.77, 0.90, 2.81, 2.21, 3.36, 13.29] },
    { length: '8', values: [4.73, 0.15, 0.63, 0.37, 0.71, 4.67] },
    { length: '≥ 9', values: [2.50, 0.05, 0.13, 0.09, 0.13, 2.43] },
  ],
};

export const BINOMIAL_FIT = [
  { label: { de: 'Voynich: EVA-Glyphen', en: 'Voynich: EVA glyphs' }, fit: { n: 11, p: 0.459, shift: 0 }, tvd: 0.0509 },
  { label: { de: 'Voynich: Zuordnung ins Hebräische (Modell)', en: 'Voynich: mapped to Hebrew (model)' }, fit: { n: 6, p: 0.579, shift: 0 }, tvd: 0.0460 },
  { label: { de: 'Mischna', en: 'Mishnah' }, fit: { n: 8, p: 0.378, shift: 1 }, tvd: 0.0396, highlight: 'ref' },
  { label: { de: 'WLC Hebräisch', en: 'WLC Hebrew' }, fit: { n: 7, p: 0.417, shift: 1 }, tvd: 0.0505, highlight: 'ref' },
];

/** Reference corpora of this check (corpora.data.js). @type {import('./corpora.data.js').CorpusKey[]} */
export const SOURCE_KEYS = ['wlc', 'mishnah', 'vergilCaesar', 'dante', 'boccaccio', 'mishnehTorah', 'onkelos', 'guide', 'ibnBaytar', 'macerGesta', 'hawaiian', 'dioscorides', 'naibbe'];
