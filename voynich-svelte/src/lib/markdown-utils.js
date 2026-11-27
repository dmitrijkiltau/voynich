/**
 * Markdown helpers shared by the system exports (markdown-export.js) and the exports of
 * the archived model (components/sections/archive/archive-export.js).
 */
import { resolveOpenProblem } from './index.js';
import { docChrome } from './components/sections/decipherment/doc.chrome.js';
import { openProblemsContent } from './components/sections/validierung/open-problems.content.js';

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
 * Open problems as Markdown entries: heading, severity and status, finding, working hypothesis.
 * @param {'en'|'de'} locale
 * @param {import('./components/sections/validierung/open-problems.data.js').OpenProblem[]} problems
 * @param {typeof resolveOpenProblem} [resolve] resolveModelProblem for the archived model's problems
 */
export function problemEntries(locale, problems, resolve = resolveOpenProblem) {
  const L = docChrome(locale);
  /** @type {{ severityShort: Record<string, string>, status: Record<string, string> }} */
  const { severityShort, status } = openProblemsContent(locale);
  return problems.map(op => resolve(op, locale)).flatMap(p => [
    `### ${L.problemTitle(p.id, p.title)}`,
    '',
    `**${L.colSeverity}:** ${severityShort[p.severity] ?? p.severity} · **${L.colStatus}:** ${status[p.status] ?? p.status}`,
    '',
    p.problem,
    '',
    `_${L.colWorkingHyp}: ${p.hypothesis}_`,
    '',
  ]);
}
