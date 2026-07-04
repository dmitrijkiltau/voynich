import { STATS, MAPPING, PREFIXES, RULES, STEM_WORDS, LEXICON_DERIVED, LEXICON } from '$lib/index.js';
import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES, VERB_PARADIGM } from '$lib/components/sections/grammar/grammar.data.js';
import { TESTED, STATS as BACKTEST_STATS } from '$lib/components/sections/methodology/backtest.data.js';
import { deriveBacktestStats, runChecks, deriveCheckCorpus } from '$lib/components/sections/methodology/backtest.runner.js';
import { CLASSES } from '$lib/components/sections/methodology/word-classes.data.js';
import { COMPARISON } from '$lib/components/sections/folios/language-a.data.js';
import { FOLIOS as LANG_A_FOLIOS } from '$lib/components/sections/folios/language-a.meta.js';
import { STAR_TYPES, FOLIOS as STAR_FOLIOS } from '$lib/components/sections/methodology/margin-stars.data.js';
import { REFS } from '$lib/components/sections/home/references.data.js';
import { CONFIDENCE_SCALE, ANCHOR_FOLIOS } from '$lib/components/sections/methodology/methodology.data.js';
import { OPEN_PROBLEMS } from '$lib/components/sections/methodology/open-problems.data.js';
import { getLexiconRules, LEXICON_ALIASES } from '$lib/components/sections/lexicon/lexicon.data.js';
import { runProtocol } from '$lib/components/sections/home/gibberish.utils.js';

const GIBBERISH_SEED = 42;
const _gibberish = runProtocol(LEXICON, 50, 10, GIBBERISH_SEED);

/** @type {Record<string, string[]>} */
const _ALIAS_REVERSE = {};
for (const [alias, canonical] of Object.entries(LEXICON_ALIASES)) {
  (_ALIAS_REVERSE[canonical] ??= []).push(alias);
}

const { numI: _numI, numII: _numII, pctI: _pctI, pctII: _pctII, totalFp: _totalFp, statRows: _derivedStats } =
  deriveBacktestStats(TESTED, BACKTEST_STATS);

/** @param {string} s @param {number} [max] */
function limitFolios(s, max = 3) {
  if (!s) return '—';
  const parts = s.split(/[,;]\s*/);
  if (parts.length <= max) return s;
  return parts.slice(0, max).join(', ') + ' …';
}

export function load() {
  const _ragDe = (/** @type {any} */ e) => (e.de || '—') + (e.uncertain ? ' ≈' : '');
  const _ragContext = (/** @type {any} */ e) => {
    const parts = [];
    if (e.register) parts.push(e.register);
    if (e.textFunc) parts.push(e.textFunc);
    if (e.note) parts.push(e.note);
    if (e.relatedTo) parts.push(`${e.relatedTo.type}: ${e.relatedTo.eva}`);
    return parts.join(' / ') || 'Keine zusätzlichen Kontextinformationen';
  };

  const _allLexEntries = /** @type {any[]} */([
    ...STEM_WORDS.map(e => ({ ...e, _kind: 'Stammwort' })),
    ...LEXICON_DERIVED.map(e => ({ ...e, _kind: 'Ableitung' })),
  ]).map(e => ({
    eva: e.eva,
    heb: e.heb,
    de: _ragDe(e),
    kind: e._kind + (e.candidate && e.confidenceStars === 3 ? ' (R43)' : ''),
    folio: limitFolios(e.evidence || e.anchorFolio || ''),
    context: _ragContext(e),
    layer: e.layer || 'Nicht zugewiesen / Unbekannt',
    anchor: e.isAnchor ? 'Anker-Typ I' : 'Kein Anker',
    stars: e.confidenceStars,
    morph: e.morph || null,
    aliases: _ALIAS_REVERSE[e.eva] || null,
    rules: getLexiconRules(e).join(', ') || '—',
    corpus: e.corpusType ? `${e.corpusType}${e.corpusNote ? ` (${e.corpusNote})` : ''}` : null,
  }));

  const g = _gibberish;
  const overAbbruch = g.runs.filter(r => r.fpRate > 15).length;
  const inWarnzone = g.runs.filter(r => r.fpRate > 10 && r.fpRate <= 15).length;
  const inZielkorr = g.runs.filter(r => r.fpRate <= 10).length;
  const abstandRaw = g.mean - 15;
  const deltaH_total = +(g.meanGraphH - 3.6).toFixed(3);
  const deltaH_bias = +(g.meanGraphH_raw - 3.6).toFixed(3);
  const deltaH_grammatik = +(deltaH_total - deltaH_bias).toFixed(3);

  return {
    version: STATS.version,
    date: STATS.date,
    foliosAll: STATS.foliosAll,
    lexiconCount: STATS.lexicon,
    mapping: MAPPING,
    prefixes: PREFIXES,
    lexicalEntries: _allLexEntries,
    grammarPrefixes: GRAMMAR_PREFIXES,
    grammarSuffixes: GRAMMAR_SUFFIXES,
    verbParadigm: VERB_PARADIGM,
    rules: RULES.map(r => ({
      id: r.id,
      focus: r.focus.replace(/<[^>]+>/g, '').trim(),
      syntax: r.syntax.replace(/<[^>]+>/g, '').trim(),
      evidence: limitFolios((r.evidence || r.notes || '').replace(/<[^>]+>/g, '').trim()),
      stars: r.confidenceStars,
      corpus: r.corpus || null,
    })),
    backtestStats: _derivedStats.map(st => ({ label: st.label, num: st.num })),
    backtestTotal: STATS.backtestTotal,
    numI: _numI, pctI: _pctI,
    numII: _numII, pctII: _pctII,
    tested: TESTED.map(t => ({
      pred: t.pred,
      heb: t.heb,
      result: (t.result ?? runChecks(t.checks).slice(0, 3).map(r =>
        `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`
      ).join('; ')),
      context: t.context,
      type: t.type,
    })),
    gibberish: {
      runs: g.runs.map(run => ({
        run: run.run, total: run.total, fpRate: run.fpRate,
        passed: run.passed, lexhits: run.lexhits, capped: run.capped,
        invalid: run.invalid, d1count: run.d1count, d2count: run.d2count,
      })),
      mean: g.mean, sd: g.sd, min: g.min, max: g.max,
      meanGraphH: g.meanGraphH, meanGraphH_raw: g.meanGraphH_raw, meanWordH: g.meanWordH,
      genValidation: g.genValidation,
      overAbbruch, inWarnzone, inZielkorr, abstandRaw,
      deltaH_total, deltaH_bias, deltaH_grammatik,
    },
    refs: REFS.map(ref => ({
      id: ref.id, folio: ref.folio, title: ref.title,
      badge: ('badge' in ref && ref.badge) ? ` (${ref.badge})` : '',
      heb: ref.sides ? ref.sides.map(s => `${s.heb}: ${s.de}`).join('; ') : (ref.heb || ''),
      stars: ref.confidenceStars ?? null,
      note: ref.note || null,
    })),
    classes: CLASSES,
    comparison: COMPARISON,
    langAFolios: LANG_A_FOLIOS,
    starTypes: STAR_TYPES,
    starFolios: STAR_FOLIOS,
    confidenceScale: CONFIDENCE_SCALE,
    anchorFolios: ANCHOR_FOLIOS,
    openProblems: OPEN_PROBLEMS.map(p => ({
      ...p,
      problem: p.problem.replace('{{LEXIKON_COUNT}}', String(STATS.lexicon)),
      hypothesis: p.hypothesis
        .replace('{{CUT_TOPGAP_MEDIAN}}', STATS.cutTopGapMedian)
        .replace('{{CUT_RULE_COVERAGE}}', STATS.cutRuleCoverage)
        .replace('{{EDGE_MERGE_CANDIDATES}}', STATS.edgeMergeCandidates),
    })),
  };
}
