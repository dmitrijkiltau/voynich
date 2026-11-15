import { getStats, resolveOpenProblem, STATS, RULES, LEXICON, FOLIO_PAGES, FOLIO_SECTIONS } from '$lib';
import { OPEN_PROBLEMS } from '$lib/components/sections/validierung/open-problems.data.js';
import { openProblemsContent } from '$lib/components/sections/validierung/open-problems.content.js';
import { refsForLocale } from '$lib/components/sections/home/references.data.js';
import { linkFor } from '$lib/i18n/link.js';

const M = {
	title: { en: '# Voynich Manuscript Research Framework', de: '# Voynich Manuscript Research Framework' },
	version: { en: (/** @type {string} */ v, /** @type {string} */ d) => `> Version ${v} (${d})`, de: (/** @type {string} */ v, /** @type {string} */ d) => `> Version ${v} (${d})` },
	framing: {
		en: [
			'> The Voynich Manuscript is undeciphered. This framework compares competing models of how the text',
			'> came about with the same statistics and against control texts. The Hebrew reading model is archived.',
		],
		de: [
			'> Das Voynich-Manuskript ist nicht entziffert. Dieses Framework vergleicht konkurrierende Modelle zur',
			'> Entstehung des Textes mit denselben Kennzahlen und gegen Kontrolltexte. Das hebräische Lesemodell ist archiviert.',
		],
	},
	pages: { en: '## Pages', de: '## Seiten' },
	home: { en: 'Home: project framing, research state in numbers, manuscript overview, history, assumptions, methodological care, explore further', de: 'Startseite: Projektrahmen, Forschungsstand in Zahlen, Manuskriptüberblick, Geschichte, Grundannahmen, methodische Sorgfalt, weiterführende Bereiche' },
	foliosLine: {
		en: (/** @type {number} */ n) => `Folio register: ${n} recorded folios, ${STATS.foliosAnalyzed} analyzed (${STATS.folioCoverage}%)`,
		de: (/** @type {number} */ n) => `Folioregister: ${n} erfasste Folios, ${STATS.foliosAnalyzed} analysiert (${STATS.folioCoverage}%)`,
	},
	lexiconLine: {
		en: () => `Archived Hebrew reading model: ${STATS.lexicon} confirmed words + candidates (overview & filter), stem words, derived words, word/letter frequencies`,
		de: () => `Archiviertes hebräisches Lesemodell: ${STATS.lexicon} bestätigte Wörter + Kandidaten (Übersicht & Filter), Stammwörter, abgeleitete Wörter, Wort-/Buchstabenfrequenzen`,
	},
	grammarLine: {
		en: () => `Archived Hebrew reading model: ${RULES.length} grammar rules (${STATS.validatedRules} validated), prefixes, suffixes, verb paradigm`,
		de: () => `Archiviertes hebräisches Lesemodell: ${RULES.length} Grammatikregeln (${STATS.validatedRules} validiert), Präfixe, Suffixe, Verbparadigma`,
	},
	methodologyLine: { en: 'Character mapping, word classes, margin stars', de: 'Zeichenmapping, Wortklassen, Randsterne' },
	validationLine: {
		en: 'Backtest, CUT test, segmentation, edge check, gibberish test, word length, entropy, open problems',
		de: 'Rückwärtstest, CUT-Test, Segmentierung, Edge-Check, Gibberish-Test, Wortlänge, Entropie, Offene Probleme',
	},
	systemLine: { en: 'Complete research-framework document (HTML)', de: 'Vollständiges Framework-Dokument (HTML)' },
	systemMdLine: { en: 'Research-framework document as Markdown (text/plain)', de: 'Framework-Dokument als Markdown (text/plain)' },
	apiHtml: { en: 'API documentation: REST endpoint reference with request/response examples', de: 'API-Dokumentation: REST-Endpunkt-Referenz mit Request-/Response-Beispielen' },
	apiMd: { en: 'API documentation as Markdown (text/plain)', de: 'API-Dokumentation als Markdown (text/plain)' },
	stats: { en: '## Statistics', de: '## Statistik' },
	versionStat: { en: (/** @type {string} */ v, /** @type {string} */ d) => `Version: ${v} (${d})`, de: (/** @type {string} */ v, /** @type {string} */ d) => `Version: ${v} (${d})` },
	lexiconStat: { en: () => `${LEXICON.filter((/** @type {any} */ e) => !e.candidate).length} confirmed words`, de: () => `${LEXICON.filter((/** @type {any} */ e) => !e.candidate).length} bestätigte Wörter` },
	grammarStat: { en: () => `Grammar rules: ${RULES.length} (${STATS.validatedRules} validated)`, de: () => `Grammatikregeln: ${RULES.length} (${STATS.validatedRules} validiert)` },
	backtestStat: { en: (/** @type {any} */ s) => `Backtest: ${s.backtest} · ${s.backtestFraction}`, de: (/** @type {any} */ s) => `Rückwärtstest: ${s.backtest} · ${s.backtestFraction}` },
	gibberishStat: { en: (/** @type {any} */ s) => `Gibberish rate: ${s.gibberishRate}`, de: (/** @type {any} */ s) => `Gibberish-Rate: ${s.gibberishRate}` },
	foliosStat: {
		en: () => `Analyzed folios: ${STATS.foliosAnalyzed} / ${STATS.foliosTotal} (${STATS.folioCoverage}%)`,
		de: () => `Analysierte Folios: ${STATS.foliosAnalyzed} / ${STATS.foliosTotal} (${STATS.folioCoverage}%)`,
	},
	folioGroups: { en: () => `Folio groups: ${FOLIO_SECTIONS.map(s => s.en).join(', ')}`, de: () => `Foliogruppen: ${FOLIO_SECTIONS.map(s => s.de).join(', ')}` },
	allFolios: { en: '## All folios', de: '## Alle Folios' },
	resources: { en: '## Important resources', de: '## Wichtige Ressourcen' },
	grammarRules: { en: () => `Grammar rules: ${RULES.filter((/** @type {any} */ r) => !r.candidate).length} validated rules`, de: () => `Grammatikregeln: ${RULES.filter((/** @type {any} */ r) => !r.candidate).length} validierte Regeln` },
	backtestRes: {
		en: () => `Backtest: ${STATS.backtestTotal} tested words, 0 false positives`,
		de: () => `Rückwärtstest: ${STATS.backtestTotal} getestete Wörter, 0 Falsch-Positive`,
	},
	languageA: { en: 'Language A: 10/10 anchor words per folio, 100%', de: 'Sprache A: 10/10 Ankerwörter je Folio, 100 %' },
	openProblems: { en: '## Open problems', de: '## Offene Probleme' },
	references: { en: '## References', de: '## Referenzen' },
	moreRefs: { en: (/** @type {number} */ n) => `... and ${n} more`, de: (/** @type {number} */ n) => `... und ${n} weitere` },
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

	const folioLinks = FOLIO_PAGES.flatMap(p => p.pages.map(id => `[${id}](${origin}${link('/folio/')}${id})`)).join(', ');
	const refs = refsForLocale(locale);
	/** @type {Record<string, string>} */
	const severity = openProblemsContent(locale).severityShort;

	const body = [
		pick(M.title),
		pick(M.version)(S.version, S.date),
		'',
		...pick(M.framing),
		'',
		pick(M.pages),
		`- [${pick(M.home)}](${origin}${link('/')})`,
		`- [${pick(M.foliosLine)(FOLIO_PAGES.reduce((s, p) => s + p.pages.length, 0))}](${origin}${link('/folios')})`,
		`- [${pick(M.lexiconLine)()}](${origin}${link('/lexicon')})`,
		`- [${pick(M.grammarLine)()}](${origin}${link('/grammar')})`,
		`- [${pick(M.methodologyLine)}](${origin}${link('/methodology')})`,
		`- [${pick(M.validationLine)}](${origin}${link('/validation')})`,
		`- [${pick(M.systemLine)}](${origin}${link('/decipherment-system')})`,
		`- [${pick(M.systemMdLine)}](${origin}${link('/decipherment-system.md')})`,
		`- [${pick(M.apiHtml)}](${origin}${link('/api')})`,
		`- [${pick(M.apiMd)}](${origin}${link('/api.md')})`,
		'',
		pick(M.stats),
		`- ${pick(M.versionStat)(S.version, S.date)}`,
		`- ${pick(M.lexiconStat)()}`,
		`- ${pick(M.grammarStat)()}`,
		`- ${pick(M.backtestStat)(S)}`,
		`- ${pick(M.gibberishStat)(S)}`,
		`- ${pick(M.foliosStat)()}`,
		`- ${pick(M.folioGroups)()}`,
		'',
		pick(M.allFolios),
		folioLinks,
		'',
		pick(M.resources),
		`- [${pick(M.grammarRules)()}](${origin}${link('/grammar')}#grammar-rules)`,
		`- [${pick(M.backtestRes)()}](${origin}${link('/validation?check=backwards-test')})`,
		`- [${pick(M.languageA)}](${origin}${link('/grammar')}#language-a-b)`,
		'',
		pick(M.openProblems),
		...OPEN_PROBLEMS.map(op => resolveOpenProblem(op, locale)).map(p => `- ${p.title} (${severity[p.severity] ?? p.severity}): ${p.problem}`),
		'',
		pick(M.references),
		...refs.slice(0, 30).map(r => `- ${r.title} (${r.folio}): ${r.note}`),
		refs.length > 30 ? pick(M.moreRefs)(refs.length - 30) : '',
	].filter(Boolean).join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Access-Control-Allow-Origin': '*',
		},
	});
}
