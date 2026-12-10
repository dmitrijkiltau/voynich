import { LEXICON } from './components/sections/archive/model.js';
import { STEM_WORDS, LEXICON_DERIVED } from './components/sections/archive/model.js';
import { WORD_INDEX } from '$lib/token-index.js';
import { releaseGibberish } from './components/sections/validierung/protocol.cache.js';
import { LEXICON_ALIASES } from './components/sections/lexicon/lexicon.data.js';
import { TESTED, STATS as BACKTEST_STATS } from './components/sections/validierung/backtest.data.js';
import { deriveBacktestStats } from './components/sections/validierung/backtest.runner.js';

// The same seeded run as the validation overview and the check's first run.
const _gibberishRun = releaseGibberish(LEXICON);
export const _gibberish = _gibberishRun.protocol;
export const _gibberishControls = _gibberishRun.controls;

/** @type {Record<string, string[]>} */
export const _ALIAS_REVERSE = {};
for (const [alias, canonical] of Object.entries(LEXICON_ALIASES)) {
  (_ALIAS_REVERSE[canonical] ??= []).push(alias);
}

export const { numI: _numI, numII: _numII, pctI: _pctI, pctII: _pctII, totalFp: _totalFp } =
  deriveBacktestStats(TESTED, BACKTEST_STATS);

/** @param {any} e */
export function _ragDe(e) {
  return (e.de || '—') + (e.uncertain ? ' ≈' : '');
}

/** @param {any} e */
export function _ragContext(e) {
  const parts = [];
  if (e.register) parts.push(e.register);
  if (e.textFunc) parts.push(e.textFunc);
  if (e.note) parts.push(e.note);
  if (e.relatedTo) parts.push(`${e.relatedTo.type}: ${e.relatedTo.eva}`);
  return parts.join(' / ') || 'Keine zusätzlichen Kontextinformationen';
}

export const _allLexEntries = /** @type {any[]} */([
  ...STEM_WORDS.map(e => ({ ...e, _kind: 'Stammwort' })),
  ...LEXICON_DERIVED.map(e => ({ ...e, _kind: 'Ableitung' })),
]);

/**
 * Line-position profile of a word over every corpus occurrence (majority
 * reading): counts and percentages at line start, line end (of which
 * paragraph end) and in the middle. Shared by the Sheol statistics of the
 * document page and the Markdown export.
 * @param {string} word
 */
export function _positionProfile(word) {
  const w = WORD_INDEX[word];
  const count = w?.count ?? 0;
  // WORD_INDEX.lineStart/lineEnd are the first/last token of a locus block; the manuscript's
  // physical line breaks are the phrase boundaries ('-' = phrase end, '=' = paragraph end).
  const lineStart = w?.phraseStart ?? 0;
  const paragraphEnd = w?.paragraphEnd ?? 0;
  const lineEnd = (w?.phraseEnd ?? 0) + paragraphEnd;
  // Occurrences outside paragraph text carry no position (WORD_INDEX.nonParagraphCount),
  // so they are not medial either. A one-token line counts as both line start and line
  // end, so medial is a floor.
  const medial = Math.max(0, count - (w?.nonParagraphCount ?? 0) - lineStart - lineEnd);
  /** @param {number} n */
  const pct = (n) => (count ? `${n} (${Math.round(n / count * 100)} %)` : '0');
  return { count, lineStart, lineEnd, paragraphEnd, medial, pct };
}
