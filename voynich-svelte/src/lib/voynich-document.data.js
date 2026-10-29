import { STATS, MAPPING, PREFIXES, RULES } from './index.js';
import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES, VERB_PARADIGM } from './components/sections/grammar/grammar.data.js';
import { TESTED } from './components/sections/validierung/backtest.data.js';
import { runChecks } from './components/sections/validierung/backtest.runner.js';
import { CLASSES } from './components/sections/methodology/word-classes.data.js';
import { comparisonRows } from './components/sections/grammar/language-comparison.data.js';
import { FOLIOS as LANG_A_FOLIOS } from './components/sections/folios/language-a.meta.js';
import { STAR_TYPES, FOLIOS as STAR_FOLIOS } from './components/sections/methodology/margin-stars.data.js';
import { refsForLocale } from './components/sections/home/references.data.js';
import { CONFIDENCE_SCALE, ANCHOR_FOLIOS } from './components/sections/methodology/methodology.data.js';
import { OPEN_PROBLEMS, localizedProblem } from './components/sections/validierung/open-problems.data.js';
import { openProblemsContent } from './components/sections/validierung/open-problems.content.js';
import { getLexiconRules } from './components/sections/lexicon/lexicon.data.js';
import { _gibberish, _ALIAS_REVERSE, _numI, _numII, _pctI, _pctII, _derivedStats, _ragDe, _ragContext, _allLexEntries } from './mapping-data.js';

/** @param {string} s @param {number} [max] */
function limitFolios(s, max = 3) {
  if (!s) return '—';
  const parts = s.split(/[,;]\s*/);
  if (parts.length <= max) return s;
  return parts.slice(0, max).join(', ') + ' …';
}

/**
 * Shared data preparation for the Voynich document page and markdown export.
 * Returns a normalized data object consumed by both renderers.
 * @param {'en'|'de'} [locale]
 */
export function buildDocumentData(locale = 'de') {
  /** @type {Record<string, string>} */
  const severityLabels = openProblemsContent(locale).severityShort;
  /** @type {Record<string, string>} */
  const statusLabels = openProblemsContent(locale).status;
  const lexicalEntries = _allLexEntries.map(e => ({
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
    lexicalEntries,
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
    refs: refsForLocale(locale).map(ref => ({
      id: ref.id, folio: ref.folio, title: ref.title,
      badge: ('badge' in ref && ref.badge) ? ` (${ref.badge})` : '',
      heb: ref.sides ? ref.sides.map(s => `${s.heb}: ${s.de}`).join('; ') : (ref.heb || ''),
      stars: ref.confidenceStars ?? null,
      note: ref.note || null,
    })),
    classes: CLASSES,
    comparison: comparisonRows(locale),
    langAFolios: LANG_A_FOLIOS,
    starTypes: STAR_TYPES,
    starFolios: STAR_FOLIOS,
    confidenceScale: CONFIDENCE_SCALE,
    anchorFolios: ANCHOR_FOLIOS,
    openProblems: OPEN_PROBLEMS.map(op => localizedProblem(op, locale)).map(p => ({
      ...p,
      severity: severityLabels[p.severity] ?? p.severity,
      status: statusLabels[p.status] ?? p.status,
      problem: p.problem
        .replaceAll('{{RULE_COUNT}}', String(STATS.rules))
        .replaceAll('{{LEXIKON_COUNT}}', String(STATS.lexicon)),
      hypothesis: p.hypothesis
        .replaceAll('{{CUT_TOPGAP_MEDIAN}}', STATS.cutTopGapMedian)
        .replaceAll('{{CUT_RULE_COVERAGE}}', STATS.cutRuleCoverage)
        .replaceAll('{{EDGE_MERGE_CANDIDATES}}', STATS.edgeMergeCandidates),
    })),
  };
}
