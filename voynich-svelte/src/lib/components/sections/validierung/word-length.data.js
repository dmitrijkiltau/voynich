// Audit OP1 (v9.9.4) — Wortlängenverteilung gegen Mischna, WLC und
// italienische/lateinische Kontrolle; erweitert um Mischne Tora, Targum Onkelos,
// Arabisch (arabische und hebräische Schrift), Mittellatein, Hawaiisch und die
// Naibbe-Chiffre. Statische Messergebnisse einer externen Analyse
// (op1_length_test.py, lokale Stolfi-Transkription + Sefaria-/WLC-/Wikisource-/
// Perseus-/OpenITI-/eBible-Referenzkorpora); nicht aus LEXICON/STATS
// ableitbar, daher als Datenkonstanten hinterlegt. Quellcode und Rohdaten:
// siehe Download-Link in WordLengthSection.svelte.

// corpus: chart colour (one per corpus across all charts) · chart: false keeps a
// row out of the CV chart (proclitics per word is a different measure).
export const DIST_STATS = [
  { label: 'Voynich H-Layer — EVA-Glyphen', n: '37.049', mean: '5,05', sd: '1,75', cv: '0,347', qcd: '0,200', skew: '+0,088', kurt: '+0,245', h: '2,836', highlight: 'voynich', corpus: 'voynich' },
  { label: 'Voynich C-Layer — EVA-Glyphen', n: '17.617', mean: '5,01', sd: '1,75', cv: '0,349', qcd: '–', skew: '+0,212', kurt: '+0,521', h: '2,836', corpus: 'voynich' },
  { label: 'Voynich F-Layer — EVA-Glyphen', n: '32.353', mean: '5,08', sd: '1,63', cv: '0,320', qcd: '–', skew: '+0,058', kurt: '+0,121', h: '2,738', corpus: 'voynich' },
  { label: 'Voynich H-Layer — hebr. Buchstaben', n: '37.049', mean: '3,48', sd: '1,24', cv: '0,356', qcd: '–', skew: '+0,297', kurt: '+0,078', h: '2,336', corpus: 'voynich' },
  { label: 'WLC Hebräisch — Token, Buchstaben', n: '284.635', mean: '3,92', sd: '1,28', cv: '0,326', qcd: '0,250', skew: '+0,393', kurt: '−0,094', h: '2,345', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Hebräisch — Stamm ohne Proklitika', n: '284.635', mean: '3,45', sd: '1,22', cv: '0,353', qcd: '0,143', skew: '+0,334', kurt: '−0,065', h: '2,308', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Hebräisch — Proklitika je Wort', n: '284.635', mean: '0,43', sd: '0,54', cv: '1,248', qcd: '1,000', skew: '+0,700', kurt: '−0,643', h: '1,094', highlight: 'ref', corpus: 'wlc', chart: false },
  { label: 'WLC Aramäisch — Token, Buchstaben', n: '4.948', mean: '4,07', sd: '1,48', cv: '0,363', qcd: '0,250', skew: '+0,548', kurt: '+0,168', h: '2,519', highlight: 'ref', corpus: 'wlc' },
  { label: 'Mischna (Sefaria) — Token, Buchstaben', n: '187.055', mean: '4,02', sd: '1,33', cv: '0,331', qcd: '0,250', skew: '+0,409', kurt: '−0,080', h: '2,409', highlight: 'ref', corpus: 'mishnah' },
  { label: 'Mischne Tora (Maimonides, 12. Jh.) — Token, Buchstaben', n: '749.463', mean: '4,05', sd: '1,37', cv: '0,338', qcd: '0,250', skew: '+0,378', kurt: '−0,172', h: '2,447', highlight: 'ref', corpus: 'medieval' },
  { label: 'Targum Onkelos (Aramäisch) — Token, Buchstaben', n: '80.988', mean: '4,22', sd: '1,48', cv: '0,351', qcd: '0,250', skew: '+0,413', kurt: '−0,055', h: '2,544', highlight: 'ref', corpus: 'targum' },
  { label: 'Judäo-Arabisch — Maimonides, Führer der Unschlüssigen (hebr. Schrift)', n: '141.661', mean: '4,09', sd: '1,59', cv: '0,388', qcd: '0,250', skew: '+0,620', kurt: '−0,067', h: '2,599', highlight: 'ref', corpus: 'arabic' },
  { label: 'Arabisch — Ibn al-Baiṭār, al-Ǧāmiʿ (13. Jh.)', n: '363.618', mean: '4,38', sd: '1,69', cv: '0,387', qcd: '0,250', skew: '+0,625', kurt: '+0,172', h: '2,706', highlight: 'ref', corpus: 'arabic' },
  { label: 'Kontrolle Italienisch — Dante, Commedia (Vers, ca. 1321)', n: '97.187', mean: '4,14', sd: '2,25', cv: '0,544', qcd: '0,500', skew: '+0,702', kurt: '+0,101', h: '3,059', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Italienisch — Boccaccio, Decameron (Prosa, ca. 1350)', n: '258.763', mean: '4,56', sd: '2,60', cv: '0,571', qcd: '0,500', skew: '+0,799', kurt: '+0,338', h: '3,246', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Latein — Caesar, De bello Gallico', n: '51.316', mean: '6,18', sd: '2,92', cv: '0,473', qcd: '0,333', skew: '+0,367', kurt: '−0,427', h: '3,477', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Latein — Vergil, Aeneis', n: '63.795', mean: '5,76', sd: '2,21', cv: '0,384', qcd: '0,273', skew: '+0,225', kurt: '−0,232', h: '3,144', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Mittellatein — Macer Floridus, De viribus herbarum (Vers, 11. Jh.)', n: '13.967', mean: '5,85', sd: '2,23', cv: '0,382', qcd: '0,273', skew: '+0,283', kurt: '−0,047', h: '3,155', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Mittellatein — Gesta Romanorum (Prosa, 14. Jh.)', n: '115.224', mean: '5,40', sd: '2,62', cv: '0,485', qcd: '0,400', skew: '+0,546', kurt: '−0,239', h: '3,314', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Hawaiisch — Baibala Hemolele (1868)', n: '1.049.264', mean: '3,10', sd: '2,06', cv: '0,665', qcd: '0,333', skew: '+1,485', kurt: '+2,982', h: '2,742', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Naibbe-Chiffre — Plinius-Chiffretext, EVA-Glyphen', n: '34.764', mean: '5,23', sd: '1,62', cv: '0,310', qcd: '0,200', skew: '+0,051', kurt: '+0,136', h: '2,722', highlight: 'control', corpus: 'control' },
];

export const WINDOW_CONCENTRATION = [
  { label: 'Voynich H-Layer — EVA-Glyphen', best3: '4–6: 63,19 %', best5: '3–7: 84,43 %' },
  { label: 'Voynich H-Layer — hebr. Buchstaben', best3: '2–4: 76,68 %', best5: '2–6: 95,22 %' },
  { label: 'WLC Hebräisch — Token, Buchstaben', best3: '3–5: 74,27 %', best5: '2–6: 97,32 %', highlight: 'ref' },
  { label: 'WLC Hebräisch — Stamm ohne Proklitika', best3: '2–4: 77,72 %', best5: '2–6: 96,08 %', highlight: 'ref' },
  { label: 'WLC Hebräisch — Proklitika je Wort', best3: '0–2: 99,98 %', best5: '0–4: 100,00 %', highlight: 'ref' },
  { label: 'WLC Aramäisch — Token, Buchstaben', best3: '3–5: 67,56 %', best5: '2–6: 94,24 %', highlight: 'ref' },
  { label: 'Mischna — Token, Buchstaben', best3: '3–5: 72,81 %', best5: '2–6: 96,38 %', highlight: 'ref' },
  { label: 'Mischne Tora — Token, Buchstaben', best3: '3–5: 71,26 %', best5: '2–6: 95,72 %', highlight: 'ref' },
  { label: 'Targum Onkelos — Token, Buchstaben', best3: '3–5: 67,79 %', best5: '2–6: 93,38 %', highlight: 'ref' },
  { label: 'Judäo-Arabisch — Token, Buchstaben', best3: '3–5: 64,20 %', best5: '2–6: 91,47 %', highlight: 'ref' },
  { label: 'Arabisch — Token, Buchstaben', best3: '3–5: 62,62 %', best5: '2–6: 87,96 %', highlight: 'ref' },
  { label: 'Kontrolle Italienisch — Dante, Commedia', best3: '2–4: 49,22 %', best5: '2–6: 75,86 %', highlight: 'control' },
  { label: 'Kontrolle Italienisch — Boccaccio, Decameron', best3: '2–4: 44,32 %', best5: '2–6: 70,30 %', highlight: 'control' },
  { label: 'Kontrolle Latein — Caesar', best3: '5–7: 36,49 %', best5: '4–8: 56,03 %', highlight: 'control' },
  { label: 'Kontrolle Latein — Vergil', best3: '5–7: 50,13 %', best5: '4–8: 72,25 %', highlight: 'control' },
  { label: 'Kontrolle Mittellatein — Macer Floridus', best3: '5–7: 50,91 %', best5: '3–7: 71,80 %', highlight: 'control' },
  { label: 'Kontrolle Mittellatein — Gesta Romanorum', best3: '2–4: 40,52 %', best5: '2–6: 65,79 %', highlight: 'control' },
  { label: 'Kontrolle Hawaiisch — Baibala Hemolele', best3: '1–3: 67,49 %', best5: '1–5: 87,09 %', highlight: 'control' },
  { label: 'Kontrolle Naibbe-Chiffre — EVA-Glyphen', best3: '4–6: 65,63 %', best5: '3–7: 86,98 %', highlight: 'control' },
];

export const LENGTH_HISTOGRAM = {
  columns: ['Voynich EVA', 'Voynich hebr.', 'Mischna', 'WLC Hebr.', 'Mischne Tora', 'Naibbe EVA'],
  // Chart identity per column; glyphs: EVA glyph counts, a different unit than
  // letters, so drawn dashed in the corpus colour.
  series: [{ corpus: 'voynich', glyphs: true }, { corpus: 'voynich' }, { corpus: 'mishnah' }, { corpus: 'wlc' }, { corpus: 'medieval' }, { corpus: 'control', glyphs: true }],
  rows: [
    { length: '1', values: ['2,11', '3,64', '0,05', '0,00', '0,08', '0,41'] },
    { length: '2', values: ['6,23', '19,26', '13,26', '14,73', '13,82', '5,51'] },
    { length: '3', values: ['9,47', '28,52', '23,47', '23,79', '22,58', '8,06'] },
    { length: '4', values: ['18,04', '28,91', '29,37', '30,81', '27,55', '15,93'] },
    { length: '5', values: ['25,27', '14,82', '19,98', '19,67', '21,14', '27,14'] },
    { length: '6', values: ['19,88', '3,72', '10,31', '8,32', '10,64', '22,56'] },
    { length: '7', values: ['11,77', '0,90', '2,81', '2,21', '3,36', '13,29'] },
    { length: '8', values: ['4,73', '0,15', '0,63', '0,37', '0,71', '4,67'] },
    { length: '≥ 9', values: ['2,50', '0,05', '0,13', '0,09', '0,13', '2,43'] },
  ],
};

export const BINOMIAL_FIT = [
  { label: 'Voynich — EVA-Glyphen', fit: 'Binomial(11; 0,459)', tvd: '0,0509' },
  { label: 'Voynich — hebr. Buchstaben', fit: 'Binomial(6; 0,579)', tvd: '0,0460' },
  { label: 'Mischna', fit: 'Binomial(8; 0,378) + 1', tvd: '0,0396', highlight: 'ref' },
  { label: 'WLC Hebräisch', fit: 'Binomial(7; 0,417) + 1', tvd: '0,0505', highlight: 'ref' },
];

export const AFFIX_DEPTH = {
  columns: ['Voynich (R41-Kette, Obergrenze)', 'WLC Hebräisch (Proklitika)'],
  rows: [
    { label: 'Mittel je Wort', values: ['0,81', '0,43'] },
    { label: 'sd', values: ['0,89', '0,54'] },
    { label: 'Maximaltiefe', values: ['5', '4'] },
    { label: 'Verteilung 0/1/2/3/4/5', values: ['18.010 / 8.840 / 9.542 / 606 / 49 / 2', '168.457 / 110.388 / 5.732 / 57 / 1 / –'] },
  ],
};

export const SOURCES = [
  { name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' },
  { name: 'Mischna, Ausgabe Vilna 1913 (Sefaria)', license: 'Public Domain', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Vergil, Aeneis / Caesar, De bello Gallico (Perseus Digital Library)', license: 'CC BY-SA 4.0', href: 'https://github.com/PerseusDL/canonical-latinLit' },
  { name: 'Dante, Divina Commedia (Wikisource)', license: 'CC BY-SA 4.0', href: 'https://it.wikisource.org/wiki/Divina_Commedia' },
  { name: 'Boccaccio, Decameron, Ausgabe Vittore Branca (Biblioteca-italiana, Sapienza Roma)', license: 'Public Domain', href: 'https://github.com/pasta41/decameron' },
  { name: 'Maimonides, Mischne Tora (Wikisource, über Sefaria-Export)', license: 'CC BY-SA', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Targum Onkelos, vokalisiert nach dem jemenitischen Taj (Wikisource, über Sefaria-Export)', license: 'CC BY-SA', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Maimonides, Führer der Unschlüssigen, judäo-arabisches Original, Ausgabe Munk, Paris 1856 (Sefaria-Export)', license: 'Public Domain', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Ibn al-Baiṭār, al-Ǧāmiʿ li-mufradāt al-adwiya wa-l-aġḏiya (OpenITI)', license: 'CC BY-NC-SA 4.0', href: 'https://github.com/OpenITI/0650AH' },
  { name: 'Macer Floridus, De viribus herbarum / Gesta Romanorum, Ausgabe Oesterley 1872 (lateinische Wikisource)', license: 'CC BY-SA 4.0', href: 'https://la.wikisource.org/wiki/De_viribus_herbarum' },
  { name: 'Baibala Hemolele, Hawaiische Bibel 1868 (eBible.org)', license: 'Public Domain', href: 'https://ebible.org/find/details.php?id=haw1868' },
  { name: 'Naibbe-Chiffre, Chiffretext von Plinius, Naturalis historia (Greshko 2025, Cryptologia)', license: 'MIT (modifiziert, Zitierpflicht)', href: 'https://github.com/greshko/naibbe-cipher' },
];
