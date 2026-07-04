import { LEXICON } from './index.js';
import { STEM_WORDS, LEXICON_DERIVED } from './index.js';
import { runProtocol } from './components/sections/home/gibberish.utils.js';
import { LEXICON_ALIASES } from './components/sections/lexicon/lexicon.data.js';
import { TESTED, STATS as BACKTEST_STATS } from './components/sections/methodology/backtest.data.js';
import { deriveBacktestStats } from './components/sections/methodology/backtest.runner.js';

export const GIBBERISH_SEED = 42;
export const _gibberish = runProtocol(LEXICON, 50, 10, GIBBERISH_SEED);

/** @type {Record<string, string[]>} */
export const _ALIAS_REVERSE = {};
for (const [alias, canonical] of Object.entries(LEXICON_ALIASES)) {
  (_ALIAS_REVERSE[canonical] ??= []).push(alias);
}

export const { numI: _numI, numII: _numII, pctI: _pctI, pctII: _pctII, totalFp: _totalFp, statRows: _derivedStats } =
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
