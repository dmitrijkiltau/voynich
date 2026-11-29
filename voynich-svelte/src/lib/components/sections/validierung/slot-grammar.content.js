/** Bilingual texts of the slot-grammar check; the figures are in slot-grammar.data.js. */
export const SLOT_GRAMMAR_CONTENT = {
  de: {
    title: 'Slot-Grammatik-Positionsbindung (OP2-Audit)',
    tabs: {
      glyph: 'Glyphebene',
      word: 'Wortebene',
      restr: 'Restriktivität',
    },
    intro:
      'Sind EVA-Glyphen an Wortpositionen gebunden (Slot-Grammatik nach Tiltman und Stolfi)? Auf Wortebene stärker als in hebräischen Referenzen, und die Affixe des archivierten Lesemodells erklären wenig davon. Auf Wurzelebene ist der Befund offen. <a href="/validierung?check=open-problems">OP2</a>',
    headline: [
      { value: '0,713 bit', label: 'I(Glyph;Position), Glyphebene' },
      { value: '2,4–2,5×', label: 'Faktor Voynich/Referenz, Wortebene' },
      { value: '41,7 %', label: 'Restriktivität Volltoken (Mischna 68,6 %)' },
      { value: 'offen', label: 'Wurzelebene: MI und Restriktivität widersprüchlich' },
    ],
    positionChart: {
      positions: ['Wortanfang', 'Wortmitte', 'Wortende'],
      metaLabel: 'KL (bit)',
      aria: 'Positionsanteile der am stärksten gebundenen Glyphen an Wortanfang, -mitte und -ende',
    },
    miChart: {
      axis: 'I(Glyph;Position) in bit, Volltoken',
      aria: 'Positionsbindung je Wortlänge: Voynich deutlich über Mischna und WLC',
      corpora: { voynich: 'Voynich', mishnah: 'Mischna', wlc: 'WLC' },
    },
    glyphPositions: {
      title: 'Glyphebene: Positionsbindung',
      columns: ['Glyph', 'Gruppe', 'N', 'INI %', 'MED %', 'FIN %', 'KL (bit)'],
      note: 'Fett: q, aiin, e und ii stehen nur in einem Slot. Gezeigt sind die zehn Glyphen mit der stärksten Positionsbindung (KL), gezählt in Tokens ab drei Glyphen.',
    },
    miStrata: {
      title: 'Wortebene: MI längen-stratifiziert',
      columns: ['Länge', 'Voyn. voll', 'Voyn. Wz.', 'Misch. voll', 'Misch. Wz.', 'WLC voll', 'WLC Wz.'],
      pooled: 'gepoolt',
        note: 'Ein Affix wird nur abgetrennt, wenn der Rest selbst als Wort belegt ist. Faktor Voynich/Mischna: Vollwort 2,43×, Wurzel 1,86×; Voynich/WLC: 2,51× und 2,33×. Mischna und WLC verhalten sich praktisch gleich.',
    },
    restrictiveness: {
      title: 'Formales Slot-Modell: Restriktivität',
      columns: ['Ebene', 'n', 'Cov %', 'Restr %', 'Cov/Restr'],
      note: 'Restriktivität: Anteil zufälliger Umstellungen, die das Slot-Modell zulässt; niedrig heißt streng. Auf Wortebene bestätigt sie die Transinformation, auf Wurzelebene nicht: Bei kurzen Zeichenketten verbietet das Modell kaum noch etwas.',
    },
    methodNote:
      'Glyph: Einheit der Zeichentabelle des archivierten Lesemodells (längste Übereinstimmung zuerst). Positionsklassen nur bei Tokens ab drei Glyphen (H-Layer, 27.493 Tokens, 99,9 % segmentierbar, H(Position) = 1,450 bit). Slot-Modell: SLOT(g) ⊆ {INI, MED, FIN}, Lizenzschwelle 1 % der Vorkommen. Wurzeln durch denselben lexikalisch konditionierten Strip auf Voynich, WLC und Mischna; am WLC gegen die morphologische Annotation geprüft (0,294 gegen 0,346 bit, brauchbar, leicht konservativ).',
    reproduction: {
      title: 'Reproduktion & Quellen',
      downloadLabel: 'Toolkit herunterladen (.zip)',
      downloadNote: 'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Referenzkorpora (per Skript) und Voynich-Transkription sind nicht enthalten.',
      sourcesTitle: 'Referenzkorpora',
    },
    api: {
      toolkitName: 'Slot-Toolkit',
      toolkitNote: 'Reproduzierbare Analyse (op2_*.py); WLC- und Mischna-Referenzkorpora nicht enthalten, Download per Skript (fetch_wlc_zip.py, fetch_mishnah.py), siehe Toolkit-README.',
    },
  },
  en: {
    title: 'Positional binding in the slot grammar (OP2 audit)',
    tabs: {
      glyph: 'Glyph level',
      word: 'Word level',
      restr: 'Restrictiveness',
    },
    intro:
      'Are EVA glyphs bound to word positions (slot grammar after Tiltman and Stolfi)? At word level more strongly than in Hebrew references, and the archived model’s affixes explain little of it. At root level the result is open. <a href="/validation?check=open-problems">OP2</a>',
    headline: [
      { value: '0.713 bit', label: 'I(glyph;position), glyph level' },
      { value: '2.4–2.5×', label: 'Voynich/reference factor, word level' },
      { value: '41.7 %', label: 'Restrictiveness, full tokens (Mishnah 68.6 %)' },
      { value: 'open', label: 'Root level: MI and restrictiveness disagree' },
    ],
    positionChart: {
      positions: ['Word start', 'Word middle', 'Word end'],
      metaLabel: 'KL (bit)',
      aria: 'Position shares of the most strongly bound glyphs at word start, middle and end',
    },
    miChart: {
      axis: 'I(glyph;position) in bit, full tokens',
      aria: 'Positional binding by word length: Voynich clearly above Mishnah and WLC',
      corpora: { voynich: 'Voynich', mishnah: 'Mishnah', wlc: 'WLC' },
    },
    glyphPositions: {
      title: 'Glyph level: positional binding',
      columns: ['Glyph', 'Group', 'N', 'INI %', 'MED %', 'FIN %', 'KL (bit)'],
      note: 'Bold: q, aiin, e and ii occur in one slot only. Shown are the ten glyphs with the strongest positional binding (KL), counted in tokens of three or more glyphs.',
    },
    miStrata: {
      title: 'Word level: MI by word length',
      columns: ['Length', 'Voyn. full', 'Voyn. root', 'Mishn. full', 'Mishn. root', 'WLC full', 'WLC root'],
      pooled: 'pooled',
      note: 'An affix is stripped only if the remainder is itself attested as a word. Voynich/Mishnah factor: full word 2.43×, root 1.86×; Voynich/WLC: 2.51× and 2.33×. Mishnah and WLC behave practically alike.',
    },
    restrictiveness: {
      title: 'Formal slot model: restrictiveness',
      columns: ['Level', 'n', 'Cov %', 'Restr %', 'Cov/Restr'],
      note: 'Restrictiveness: share of random rearrangements the slot model lets pass; low means strict. At word level it confirms the mutual information, at root level it does not: for short strings the model forbids almost nothing.',
    },
    methodNote:
      'Glyph: unit of the character table of the archived reading model (longest match first). Position classes only for tokens of three or more glyphs (H layer, 27,493 tokens, 99.9 % segmentable, H(position) = 1.450 bit). Slot model: SLOT(g) ⊆ {INI, MED, FIN}, licence threshold 1 % of occurrences. Roots by the same lexically conditioned stripping on Voynich, WLC and Mishnah; checked on the WLC against its morphological annotation (0.294 vs. 0.346 bit, usable, slightly conservative).',
    reproduction: {
      title: 'Reproduction and sources',
      downloadLabel: 'Download toolkit (.zip)',
      downloadNote: 'Scripts, README and license notices; Python standard library only. Reference corpora (by script) and Voynich transcription are not included.',
      sourcesTitle: 'Reference corpora',
    },
    api: {
      toolkitName: 'Slot toolkit',
      toolkitNote: 'Reproducible analysis (op2_*.py); WLC and Mishnah reference corpora not included, download by script (fetch_wlc_zip.py, fetch_mishnah.py), see the toolkit README.',
    },
  },
};

/**
 * Resolve the content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof SLOT_GRAMMAR_CONTENT.en}
 */
export function slotGrammarContent(locale = 'de') {
  return SLOT_GRAMMAR_CONTENT[locale] ?? SLOT_GRAMMAR_CONTENT.de;
}
