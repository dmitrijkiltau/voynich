// Audit OP2 (v9.9.7) — Slot-Grammatik-Positionsbindung, formal modelliert und
// gegen zwei hebräische Referenzkorpora kalibriert (Toolkit
// scripts/slot_validation/, op2_slots.py/op2_model.py/op2_mishnah.py u.a.).
// Statische Messergebnisse einer externen Analyse; nicht aus LEXICON/STATS
// ableitbar, daher als Datenkonstanten hinterlegt. Quellcode und Rohdaten:
// siehe Download-Link in SlotGrammarSection.svelte.

// op2_step1.json — Glyphen mit der stärksten Positionsbindung (KL-Divergenz
// vom Positions-Marginal des Korpus), H-Layer, 27.493 Token mit >= 3 Glyphen.
export const GLYPH_POSITIONS = [
  { glyph: 'q', group: 'cons', n: 5025, ini: '99,4', med: '0,6', fin: '0,0', kl: '2,074', single: 'INI' },
  { glyph: 'aiin', group: 'compound', n: 1859, ini: '0,1', med: '0,8', fin: '99,1', kl: '2,044', single: 'FIN' },
  { glyph: 'n', group: 'cons', n: 1922, ini: '0,0', med: '1,5', fin: '98,5', kl: '2,006' },
  { glyph: 'm', group: 'cons', n: 848, ini: '0,2', med: '4,2', fin: '95,5', kl: '1,804' },
  { glyph: 'y', group: 'cons', n: 14184, ini: '10,4', med: '2,6', fin: '87,0', kl: '1,451' },
  { glyph: 'r', group: 'cons', n: 5338, ini: '4,8', med: '18,5', fin: '76,7', kl: '0,949' },
  { glyph: 'sh', group: 'digraph', n: 3631, ini: '69,6', med: '30,2', fin: '0,2', kl: '0,852' },
  { glyph: 'e', group: 'vowel', n: 8893, ini: '0,5', med: '99,1', fin: '0,3', kl: '0,806', single: 'MED' },
  { glyph: 'ii', group: 'vowel', n: 376, ini: '0,8', med: '98,9', fin: '0,3', kl: '0,797', single: 'MED' },
  { glyph: 'ee', group: 'vowel', n: 4056, ini: '1,1', med: '98,7', fin: '0,2', kl: '0,786' },
];

// audit.txt §2 Tabelle 1 / op2_mishnah.py "Direktvergleich" — I(Glyph;Position)
// in bit, längen-stratifiziert, konditionierter Strip (op2_fix.py), gepoolt
// mit den Voynich-Wurzelgewichten.
export const MI_STRATA = [
  { length: '3', voynFull: '0,871', voynRoot: '0,833', mishFull: '0,313', mishRoot: '0,397', wlcFull: '0,326', wlcRoot: '0,318' },
  { length: '4', voynFull: '0,767', voynRoot: '0,632', mishFull: '0,280', mishRoot: '0,365', wlcFull: '0,235', wlcRoot: '0,281' },
  { length: '5', voynFull: '0,717', voynRoot: '0,580', mishFull: '0,307', mishRoot: '0,285', wlcFull: '0,294', wlcRoot: '0,250' },
  { length: '6+', voynFull: '0,658', voynRoot: '0,476', mishFull: '0,415', mishRoot: '0,381', wlcFull: '0,390', wlcRoot: '0,291' },
  { length: 'gepoolt', voynFull: '0,785', voynRoot: '0,685', mishFull: '0,323', mishRoot: '0,368', wlcFull: '0,312', wlcRoot: '0,294', pooled: true },
];

// audit.txt §2 Tabelle 2 — Restriktivität (Durchlassquote zufälliger
// Umstellungen desselben Glyph-Multisets im formalen Slot-Modell,
// op2_model.py; Voynich-Volltoken-Zeile exakt reproduziert in op2_step4.json).
export const RESTRICTIVENESS = [
  { label: 'Voynich Volltoken', n: '27 493', cov: '98,9', restr: '41,7', ratio: '2,37', highlight: 'voynich' },
  { label: 'Voynich Wurzeln (kond.)', n: '10 167', cov: '99,5', restr: '76,0', ratio: '1,31', highlight: 'voynich' },
  { label: 'Mischna Vollwörter', n: '162 094', cov: '100,0', restr: '68,6', ratio: '1,46', highlight: 'ref' },
  { label: 'Mischna Wurzeln (kond.)', n: '121 832', cov: '100,0', restr: '73,5', ratio: '1,36', highlight: 'ref' },
];

export const SOURCES = [
  { name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' },
  { name: 'Mischna, Vilna-Ausgabe 1913 (Sefaria-Export)', license: 'Text: Public Domain', href: 'https://github.com/Sefaria/Sefaria-Export' },
];
