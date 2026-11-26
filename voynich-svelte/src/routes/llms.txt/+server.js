import { getStats, resolveOpenProblem, STATS, RULES, FOLIO_PAGES, FOLIO_SECTIONS } from '$lib';
import { MODELS, MODEL_COUNT, TEST_COUNT, PREREGISTERED_COUNT } from '$lib/components/sections/validierung/model-comparison.data.js';
import { docChrome } from '$lib/components/sections/decipherment/doc.chrome.js';
import { MANUSCRIPT_PROBLEMS, ARCHIVED_PROBLEMS } from '$lib/components/sections/validierung/open-problems.data.js';
import { openProblemsContent } from '$lib/components/sections/validierung/open-problems.content.js';
import { refsForLocale } from '$lib/components/sections/home/references.data.js';
import { linkFor } from '$lib/i18n/link.js';
import { folioSlug } from '$lib/eva-utils.js';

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
	validationLine: {
		en: 'Model comparison, segmentation, edge check, hapax, Zipf, entropy, slot grammar, word length, open problems',
		de: 'Modellvergleich, Segmentierung, Edge-Check, Hapax, Zipf, Entropie, Slot-Grammatik, Wortlänge, Offene Probleme',
	},
	archiveValidationLine: {
		en: 'Validations of the archived model: backwards test, CUT test, gibberish test, affix table',
		de: 'Validierungen des archivierten Modells: Rückwärtstest, CUT-Test, Gibberish-Test, Affix-Tabelle',
	},
	systemLine: { en: 'System document (HTML): model-independent findings, then the archived Hebrew reading model', de: 'Systemdokument (HTML): modellunabhängige Befunde, danach das archivierte hebräische Lesemodell' },
	systemMdLine: { en: 'System document as Markdown (text/plain)', de: 'Systemdokument als Markdown (text/plain)' },
	apiHtml: { en: 'API documentation: REST endpoint reference with request/response examples', de: 'API-Dokumentation: REST-Endpunkt-Referenz mit Request-/Response-Beispielen' },
	apiMd: { en: 'API documentation as Markdown (text/plain)', de: 'API-Dokumentation als Markdown (text/plain)' },
	archived: { en: '### Archived model', de: '### Archiviertes Modell' },
	archivedNote: {
		en: 'Hebrew reading model, status: not supported. The readings did not pass the control tests (Markov-2, Naibbe). Kept as documentation, not developed further, not evidence.',
		de: 'Hebräisches Lesemodell, Status: nicht gestützt. Die Lesungen haben die Kontrolltests (Markov-2, Naibbe) nicht bestanden. Als Dokumentation erhalten, nicht weiterentwickelt, kein Beleg.',
	},
	archiveLine: { en: 'Archive: entry point to the archived model', de: 'Archiv: Einstieg in das archivierte Modell' },
	lexiconLine: {
		en: () => `Lexicon of the archived model: ${STATS.lexiconAll} entries (overview & filter), stem words, derived words, word/letter frequencies; reading status of all entries: untested`,
		de: () => `Lexikon des archivierten Modells: ${STATS.lexiconAll} Einträge (Übersicht & Filter), Stammwörter, abgeleitete Wörter, Wort-/Buchstabenfrequenzen; Lesungsstatus aller Einträge: ungetestet`,
	},
	grammarLine: {
		en: () => `Grammar of the archived model: ${RULES.length} rules (${STATS.validatedRules} attested in at least 2 corpus places), prefixes, suffixes, verb paradigm`,
		de: () => `Grammatik des archivierten Modells: ${RULES.length} Regeln (${STATS.validatedRules} mit mindestens 2 Korpusbelegen), Präfixe, Suffixe, Verbparadigma`,
	},
	methodologyLine: { en: 'Methodology of the archived model: character mapping, word classes, margin stars', de: 'Methodik des archivierten Modells: Zeichenmapping, Wortklassen, Randsterne' },
	translatorLine: { en: 'Translator of the archived model: EVA text rendered word by word with lexicon and grammar rules', de: 'Übersetzer des archivierten Modells: EVA-Text Wort für Wort mit Lexikon und Grammatikregeln' },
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
	archivedStats: { en: '### Statistics of the archived model (status: not supported)', de: '### Statistik des archivierten Modells (Status: nicht gestützt)' },
	lexiconStat: {
		en: () => `Lexicon entries: ${STATS.lexiconAll} listed, ${STATS.lexicon} with R43 (at least 2 folios); reading status of all entries: untested`,
		de: () => `Lexikoneinträge: ${STATS.lexiconAll} gelistet, ${STATS.lexicon} mit R43 (mindestens 2 Folios); Lesungsstatus aller Einträge: ungetestet`,
	},
	grammarStat: {
		en: () => `Grammar rules: ${RULES.length} (${STATS.validatedRules} attested in at least 2 corpus places, the rest candidates)`,
		de: () => `Grammatikregeln: ${RULES.length} (${STATS.validatedRules} mit mindestens 2 Korpusbelegen, der Rest Kandidaten)`,
	},
	backtestStat: {
		en: (/** @type {any} */ s) => `Backwards test: ${STATS.backtestTotal} tested words, ${s.backtestFraction}; random Markov-2 strings of equal length reach ${STATS.backtestNull.typeI.markov} % (Type I)`,
		de: (/** @type {any} */ s) => `Rückwärtstest: ${STATS.backtestTotal} getestete Wörter, ${s.backtestFraction}; zufällige Markov-2-Strings gleicher Länge erreichen ${STATS.backtestNull.typeI.markov} % (Typ I)`,
	},
	gibberishStat: { en: (/** @type {any} */ s) => `Gibberish false-positive rate (pseudoword generator): ${s.gibberishRate}`, de: (/** @type {any} */ s) => `Gibberish-Falsch-Positiv-Rate (Pseudowort-Generator): ${s.gibberishRate}` },
	controlStat: { en: (/** @type {string} */ v) => `Control tests: ${v}`, de: (/** @type {string} */ v) => `Kontrolltests: ${v}` },
	allFolios: { en: '## All folios', de: '## Alle Folios' },
	openProblems: { en: '## Open problems about the manuscript', de: '## Offene Probleme am Manuskript' },
	archivedProblems: { en: '## Problems of the archived model', de: '## Probleme des archivierten Modells' },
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

	const folioLinks = FOLIO_PAGES.flatMap(p => p.pages.map(id => `[${id}](${origin}${link('/folio/' + folioSlug(id))})`)).join(', ');
	const refs = refsForLocale(locale);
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
		'',
		pick(M.archived),
		`> ${pick(M.archivedNote)}`,
		`- [${pick(M.archiveLine)}](${origin}${link('/archive')})`,
		`- [${pick(M.lexiconLine)()}](${origin}${link('/lexicon')})`,
		`- [${pick(M.grammarLine)()}](${origin}${link('/grammar')})`,
		`- [${pick(M.methodologyLine)}](${origin}${link('/methodology')})`,
		`- [${pick(M.translatorLine)}](${origin}${link('/translator')})`,
		`- [${pick(M.archiveValidationLine)}](${origin}${link('/archive/validation')})`,
		'',
		pick(M.stats),
		`- ${pick(M.versionStat)(S.version, S.date)}`,
		`- ${pick(M.modelsStat)()}`,
		`- ${pick(M.testsStat)()}`,
		`- ${pick(M.hapaxStat)(hapaxShare)}`,
		`- ${pick(M.foliosStat)()}`,
		`- ${pick(M.folioGroups)()}`,
		'',
		pick(M.archivedStats),
		`- ${pick(M.lexiconStat)()}`,
		`- ${pick(M.grammarStat)()}`,
		`- ${pick(M.backtestStat)(S)}`,
		`- ${pick(M.gibberishStat)(S)}`,
		`- ${pick(M.controlStat)(docChrome(locale).controlRowValue)}`,
		'',
		pick(M.allFolios),
		folioLinks,
		'',
		pick(M.openProblems),
		...problemLines(MANUSCRIPT_PROBLEMS),
		'',
		pick(M.archivedProblems),
		...problemLines(ARCHIVED_PROBLEMS),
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
