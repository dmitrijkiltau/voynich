/**
 * Markdown helpers shared by the system exports (markdown-export.js) and the exports of
 * the archived model (components/sections/archive/archive-export.js).
 */
import { resolveOpenProblem } from './index.js';
import { docChrome } from './components/sections/decipherment/doc.chrome.js';
import { openProblemsContent } from './components/sections/validierung/open-problems.content.js';
import { modelComparisonContent } from './components/sections/validierung/model-comparison.content.js';

/** @param {string} html */
export function stripHtml(html) {
  return String(html ?? '')
    .replace(/<strong>(.*?)<\/strong>/g, '**$1**')
    .replace(/<em>(.*?)<\/em>/g, '_$1_')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

/** @param {string[]} headers @param {any[][]} rows */
export function tbl(headers, rows) {
  const esc = (/** @type {any} */ s) => String(s ?? '').replace(/\|/g, '\\|').replace(/[\n\r]+/g, ' ');
  return [
    `| ${headers.map(esc).join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((/** @type {any[]} */ r) => `| ${r.map(esc).join(' | ')} |`),
  ].join('\n') + '\n';
}

/**
 * Open problems as Markdown entries: heading, severity and status, then either the
 * findings with their tests and the open questions, or finding and working hypothesis.
 * The method of a structured entry stays on the site.
 * @param {'en'|'de'} locale
 * @param {import('./components/sections/validierung/open-problems.data.js').OpenProblem[]} problems
 * @param {typeof resolveOpenProblem} [resolve] resolveModelProblem for the archived model's problems
 */
export function problemEntries(locale, problems, resolve = resolveOpenProblem) {
  const L = docChrome(locale);
  const C = openProblemsContent(locale);
  /** @type {{ severityShort: Record<string, string>, status: Record<string, string> }} */
  const { severityShort, status } = C;
  /** @type {Record<string, { title: string }>} */
  const tests = modelComparisonContent(locale).tests;
  /** @param {{ text: string, tests: string[] }} f */
  const finding = (f) => `- ${f.text}${f.tests.length ? ` (${C.testsLabel} ${f.tests.map((id) => tests[id].title).join('; ')})` : ''}`;
  return problems.map(op => resolve(op, locale)).flatMap(p => [
    `### ${L.problemTitle(p.id, p.title)}`,
    '',
    `**${L.colSeverity}:** ${severityShort[p.severity] ?? p.severity} · **${L.colStatus}:** ${status[p.status] ?? p.status}`,
    '',
    p.problem,
    '',
    ...(p.findings
      ? (p.findings.length ? [`**${C.findingsLabel}**`, '', ...p.findings.map(finding), ''] : [])
      : [`_${L.colWorkingHyp}: ${p.hypothesis}_`, '']),
    ...(p.open ? [`**${C.openLabel}**`, '', ...p.open.map((q) => `- ${q}`), ''] : []),
  ]);
}
