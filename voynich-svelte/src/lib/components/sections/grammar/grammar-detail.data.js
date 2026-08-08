/**
 * Detail overrides for the expandable grammar grid (GrammarSection).
 *
 * The grid rows are built from GRAMMAR_PREFIXES_DISPLAY / GRAMMAR_SUFFIXES
 * (grammar.data.js — the single source of truth for the entries themselves).
 * Every `fn` there follows a "gloss — elaboration" convention (short label,
 * optional em-dash, longer explanation); GrammarSection splits on that dash
 * so the grid row shows only the gloss and the expanded panel shows the
 * elaboration — do not repeat that elaboration here via `content`, or it
 * shows up twice. This file only carries detail that ISN'T already in `fn`:
 * an optional example override (when the entry's own ex_eva/ex_heb wouldn't
 * produce the right translation) and optional labeled stat blocks
 * ("Corpus-Daten", "Verteilung", …). Use `content` only for prose that has
 * no home in `fn` at all.
 *
 * @typedef {{ label: string, lines: string[] }} DetailBlock
 * @typedef {{
 *   example?: { eva: string, heb: string, de: string },
 *   stats?: DetailBlock[],
 *   content?: string,
 * }} GrammarDetailOverride
 * @type {Record<string, GrammarDetailOverride>}
 */
export const GRAMMAR_DETAIL = {
  'd-': {
    example: {
      eva: 'dsholdy',
      heb: 'דְּשׁוֹל+דִּי',
      de: '„von/dessen/welches“ (R45)',
    },
  },
  'k-': {
    stats: [
      {
        label: 'Corpus-Daten',
        lines: ['Verzweigungsgrad: 84', 'Support: 485', 'Korpus: 1145–1352'],
      },
    ],
  },
  'op-/of-': {
    stats: [
      {
        label: 'Verteilung',
        lines: ['Schwerpunkt: Rezeptteil', 'Folios: f103–f116'],
      },
    ],
  },
};
