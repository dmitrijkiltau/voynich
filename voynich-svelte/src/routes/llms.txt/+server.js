import { getStats, resolveOpenProblem, STATS, FOLIO_PAGES, FOLIO_SECTIONS } from '$lib';
import { MODELS, MODEL_COUNT, TEST_COUNT, PREREGISTERED_COUNT } from '$lib/components/sections/validierung/model-comparison.data.js';
import { MANUSCRIPT_PROBLEMS } from '$lib/components/sections/validierung/open-problems.data.js';
import { openProblemsContent } from '$lib/components/sections/validierung/open-problems.content.js';
import { linkFor } from '$lib/i18n/link.js';
import { folioSlug } from '$lib/eva-utils.js';

const M = {
	title: { en: '# Voynich Manuscript Research Framework', de: '# Voynich Manuscript Research Framework' },
	version: { en: (/** @type {string} */ v, /** @type {string} */ d) => `> Version ${v} (${d})`, de: (/** @type {string} */ v, /** @type {string} */ d) => `> Version ${v} (${d})` },
	framing: {
		en: [
			'> The Voynich Manuscript is undeciphered. This framework compares competing models of how the text',
			'> came about with the same statistics and against control texts.',
		],
		de: [
			'> Das Voynich-Manuskript ist nicht entziffert. Dieses Framework vergleicht konkurrierende Modelle zur',
			'> Entstehung des Textes mit denselben Kennzahlen und gegen Kontrolltexte.',
		],
	},
	pages: { en: '## Pages', de: '## Seiten' },
	home: { en: 'Home: project framing, research state in numbers, manuscript overview, history, assumptions, methodological care, explore further', de: 'Startseite: Projektrahmen, Forschungsstand in Zahlen, Manuskriptüberblick, Geschichte, Grundannahmen, methodische Sorgfalt, weiterführende Bereiche' },
	foliosLine: {
		en: (/** @type {number} */ n) => `Folio register: ${n} recorded folios, ${STATS.foliosAnalyzed} analyzed (${STATS.folioCoverage}%)`,
		de: (/** @type {number} */ n) => `Folioregister: ${n} erfasste Folios, ${STATS.foliosAnalyzed} analysiert (${STATS.folioCoverage}%)`,
	},
	validationLine: {
		en: 'Model comparison, segmentation, edge check, hapax, Zipf, entropy, slot grammar, word length, open problems',
		de: 'Modellvergleich, Segmentierung, Edge-Check, Hapax, Zipf, Entropie, Slot-Grammatik, Wortlänge, Offene Probleme',
	},
	systemLine: { en: 'System document (HTML): model-independent findings', de: 'Systemdokument (HTML): modellunabhängige Befunde' },
	systemMdLine: { en: 'System document as Markdown (text/plain)', de: 'Systemdokument als Markdown (text/plain)' },
	apiHtml: { en: 'API documentation: REST endpoint reference with request/response examples', de: 'API-Dokumentation: REST-Endpunkt-Referenz mit Request-/Response-Beispielen' },
	apiMd: { en: 'API documentation as Markdown (text/plain)', de: 'API-Dokumentation als Markdown (text/plain)' },
	archiveLine: {
		en: 'Archive: documentation of an earlier reading model that is not supported by the control tests',
		de: 'Archiv: Dokumentation eines früheren Lesemodells, das die Kontrolltests nicht stützen',
	},
	stats: { en: '## Statistics', de: '## Statistik' },
	versionStat: { en: (/** @type {string} */ v, /** @type {string} */ d) => `Version: ${v} (${d})`, de: (/** @type {string} */ v, /** @type {string} */ d) => `Version: ${v} (${d})` },
	modelsStat: {
		en: () => `Model variants: ${MODEL_COUNT}, measured with the same six statistics as the manuscript`,
		de: () => `Modellvarianten: ${MODEL_COUNT}, gemessen mit denselben sechs Kennzahlen wie das Manuskript`,
	},
	testsStat: {
		en: () => `Controlled tests: ${TEST_COUNT}, ${PREREGISTERED_COUNT} of them pre-registered`,
		de: () => `Kontrollierte Tests: ${TEST_COUNT}, davon ${PREREGISTERED_COUNT} vorregistriert`,
	},
	hapaxStat: {
		en: (/** @type {string} */ share) => `Hapax share of the manuscript: ${share}, not reached by any model together with Zipf α`,
		de: (/** @type {string} */ share) => `Hapax-Anteil des Manuskripts: ${share}, von keinem Modell zusammen mit Zipf α erreicht`,
	},
	foliosStat: {
		en: () => `Analyzed folios: ${STATS.foliosAnalyzed} / ${STATS.foliosTotal} (${STATS.folioCoverage}%)`,
		de: () => `Analysierte Folios: ${STATS.foliosAnalyzed} / ${STATS.foliosTotal} (${STATS.folioCoverage}%)`,
	},
	folioGroups: { en: () => `Folio groups: ${FOLIO_SECTIONS.map(s => s.en).join(', ')}`, de: () => `Foliogruppen: ${FOLIO_SECTIONS.map(s => s.de).join(', ')}` },
	allFolios: { en: '## All folios', de: '## Alle Folios' },
	openProblems: { en: '## Open problems about the manuscript', de: '## Offene Probleme am Manuskript' },
};

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const origin = url.origin;
	const locale = url.pathname.startsWith('/de') ? 'de' : 'en';
	const S = getStats(locale);

	/** @param {{ en: any, de: any }} pair */
	const pick = (pair) => pair[locale];
	/** @param {string} canonical */
	const link = (canonical) => linkFor(locale, canonical);

	const folioLinks = FOLIO_PAGES.flatMap(p => p.pages.map(id => `[${id}](${origin}${link('/folio/' + folioSlug(id))})`)).join(', ');
	const hapaxShare = Number(MODELS[0].values.hapax).toLocaleString(locale, { minimumFractionDigits: 3 });
	/** @type {Record<string, string>} */
	const severity = openProblemsContent(locale).severityShort;
	/** @param {import('$lib/components/sections/validierung/open-problems.data.js').OpenProblem[]} problems */
	const problemLines = (problems) => problems.map((op) => resolveOpenProblem(op, locale))
		.map((p) => `- ${p.title} (${severity[p.severity] ?? p.severity}): ${p.problem}`);

	const body = [
		pick(M.title),
		pick(M.version)(S.version, S.date),
		'',
		...pick(M.framing),
		'',
		pick(M.pages),
		`- [${pick(M.home)}](${origin}${link('/')})`,
		`- [${pick(M.foliosLine)(FOLIO_PAGES.reduce((s, p) => s + p.pages.length, 0))}](${origin}${link('/folios')})`,
		`- [${pick(M.validationLine)}](${origin}${link('/validation')})`,
		`- [${pick(M.systemLine)}](${origin}${link('/decipherment-system')})`,
		`- [${pick(M.systemMdLine)}](${origin}${link('/decipherment-system.md')})`,
		`- [${pick(M.apiHtml)}](${origin}${link('/api')})`,
		`- [${pick(M.apiMd)}](${origin}${link('/api.md')})`,
		`- [${pick(M.archiveLine)}](${origin}${link('/archive')})`,
		'',
		pick(M.stats),
		`- ${pick(M.versionStat)(S.version, S.date)}`,
		`- ${pick(M.modelsStat)()}`,
		`- ${pick(M.testsStat)()}`,
		`- ${pick(M.hapaxStat)(hapaxShare)}`,
		`- ${pick(M.foliosStat)()}`,
		`- ${pick(M.folioGroups)()}`,
		'',
		pick(M.allFolios),
		folioLinks,
		'',
		pick(M.openProblems),
		...problemLines(MANUSCRIPT_PROBLEMS),
	].filter(Boolean).join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Access-Control-Allow-Origin': '*',
		},
	});
}
