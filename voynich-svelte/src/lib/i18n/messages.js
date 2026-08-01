import { DEFAULT_LOCALE } from './locales.js';

/**
 * UI chrome message dictionary. Research content (lexicon glosses, rule prose,
 * section content) lives in its own bilingual data/content files, not here.
 *
 * @type {Record<string, Record<'en'|'de', string>>}
 */
export const MESSAGES = {
	// ── Navigation ───────────────────────────────────────────────
	'nav.home': { en: 'Home', de: 'Startseite' },
	'nav.folios': { en: 'Folios', de: 'Folios' },
	'nav.lexicon': { en: 'Lexicon', de: 'Lexikon' },
	'nav.grammar': { en: 'Grammar', de: 'Grammatik' },
	'nav.methodology': { en: 'Methodology', de: 'Methodik' },
	'nav.validation': { en: 'Validation', de: 'Validierung' },

	'nav.folio-register': { en: 'Folio register', de: 'Folio-Register' },
	'nav.language-a': { en: 'Language A', de: 'Sprache A' },
	'nav.lexicon-overview': { en: 'Overview', de: 'Übersicht' },
	'nav.lexicon-stems': { en: 'Stem words', de: 'Stammwörter' },
	'nav.lexicon-derived': { en: 'Derived words', de: 'Abgeleitete Wörter' },
	'nav.lexicon-frequencies': { en: 'Frequencies', de: 'Häufigkeiten' },
	'nav.grammar-grammar': { en: 'Grammar', de: 'Grammatik' },
	'nav.grammar-rules': { en: 'Grammar rules', de: 'Grammatikregeln' },
	'nav.methodology-intro': { en: 'Methodology', de: 'Methodik' },
	'nav.methodology-mapping': { en: 'Character mapping', de: 'Zeichenmapping' },
	'nav.methodology-word-classes': { en: 'Word classes', de: 'Wortklassen' },
	'nav.methodology-margin-stars': { en: 'Margin stars', de: 'Randsterne' },
	'nav.validation-backwards-test': { en: 'Backwards test', de: 'Rückwärtstest' },
	'nav.validation-cut': { en: 'CUT test', de: 'CUT-Test' },
	'nav.validation-segmentation': { en: 'Segmentation', de: 'Segmentierung' },
	'nav.validation-edge-check': { en: 'Edge check', de: 'Edge-Check' },
	'nav.validation-gibberish': { en: 'Gibberish test', de: 'Gibberish-Test' },
	'nav.validation-word-length': { en: 'Word length', de: 'Wortlänge' },
	'nav.validation-entropy': { en: 'Entropy', de: 'Entropie' },
	'nav.validation-open-problems': { en: 'Open problems', de: 'Offene Probleme' },

	// ── Header / search ──────────────────────────────────────────
	'header.nav': { en: 'Main navigation', de: 'Hauptnavigation' },
	'header.search': { en: 'Search', de: 'Suche' },
	'header.search.open': { en: 'Open search', de: 'Suche öffnen' },
	'header.nav.toggle': { en: 'Toggle navigation', de: 'Navigation öffnen/schließen' },
	'header.lang': { en: 'Language', de: 'Sprache' },
	'layout.readingProgress': { en: 'Reading progress', de: 'Lesefortschritt' },

	// ── Footer ───────────────────────────────────────────────────
	'footer.print': { en: 'Print', de: 'Drucken' },
	'footer.markdown': { en: 'Markdown', de: 'Markdown' },
	'footer.api': { en: 'API', de: 'API' },
	'footer.export.title': { en: 'Export or print', de: 'Exportieren oder drucken' },
	'footer.markdown.title': { en: 'System document as Markdown', de: 'Entzifferungssystem als Markdown' },
	'footer.validation.title': { en: 'Validation protocols as Markdown', de: 'Validierungsprotokolle als Markdown' },
	'footer.api.title': { en: 'API documentation as Markdown', de: 'API-Dokumentation als Markdown' },

	// ── Error page ───────────────────────────────────────────────
	'error.notFound.title': { en: 'Page not found', de: 'Seite nicht gefunden' },
	'error.server.title': { en: 'Server error', de: 'Serverfehler' },
	'error.notFound.body': { en: "This page does not exist. Like a lacuna in the manuscript.", de: 'Diese Seite existiert nicht. Wie eine Lücke im Manuskript.' },
	'error.server.body': { en: 'Something went wrong on the server. Like a corrupted folio.', de: 'Auf dem Server ist etwas schiefgelaufen. Wie ein beschädigtes Folio.' },
	'error.unknown.body': { en: 'Something went wrong.', de: 'Etwas ist schiefgelaufen.' },
	'error.quote': { en: 'New quote', de: 'Neues Zitat' },
	'error.toFolio': { en: 'To the folio', de: 'Zum Folio' },
	'error.home': { en: 'Home', de: 'Startseite' },
	'error.search.hint': { en: 'or search with ⌘K', de: 'Oder mit ⌘K durchsuchen' },
	'error.search.hint.alt': { en: 'or search with Ctrl+K', de: 'Oder mit Strg+K durchsuchen' },

	// ── Language switcher ────────────────────────────────────────
	'lang.en': { en: 'English', de: 'English' },
	'lang.de': { en: 'Deutsch', de: 'Deutsch' },
	'lang.switchTo': { en: 'Switch to {lang}', de: 'Zu {lang} wechseln' },

	// ── Section page chrome ──────────────────────────────────────
	'page.lexicon.title': { en: 'Lexicon', de: 'Lexikon' },
	'page.lexicon.desc': {
		en: 'Complete lexicon of the Voynich manuscript with Hebrew-Aramaic entries, EVA transcription, confidence levels and morphological analysis.',
		de: 'Vollständiges Lexikon des Voynich-Manuskripts mit hebräisch-aramäischen Einträgen, EVA-Transkription, Konfidenzstufen und morphologischer Analyse.',
	},
	'page.grammar.title': { en: 'Grammar', de: 'Grammatik' },
	'page.grammar.desc': {
		en: 'Grammar rules of the Voynich manuscript: prefix system, suffix system, verb paradigm and formal grammar rules.',
		de: 'Grammatikregeln des Voynich-Manuskripts: Präfix-System, Suffix-System, Verb-Paradigma und formale Grammatikregeln.',
	},
	'page.methodology.title': { en: 'Methodology & character mapping', de: 'Methodik & Zeichenmapping' },
	'page.methodology.desc': {
		en: 'Methodology and character mapping of the Voynich manuscript: EVA → Hebrew-Aramaic. Confidence scale, anchor folios, word classes, margin stars and the full EVA character mapping.',
		de: 'Methodik und Zeichenmapping des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch. Konfidenzskala, Anker-Folios, Wortklassen, Randsterne und vollständiges EVA-Zeichenmapping.',
	},
	'page.validation.title': { en: 'Validation', de: 'Validierung' },
	'page.validation.desc': {
		en: 'Falsification protocols of the Voynich decipherment system: backtest, CUT test, edge check, gibberish test, word-length validation, entropy audit and open problems.',
		de: 'Falsifikationsprotokolle des Voynich-Entzifferungssystems: Rückwärtstest, CUT-Test, Edge-Check, Gibberish-Test, Wortlängen-Validierung, Entropie-Audit und offene Probleme.',
	},
	'page.validation.kicker': { en: 'Empirical validation', de: 'Empirische Validierung' },
	'page.validation.subtitle': {
		en: 'Backtest · CUT test · Edge check · Gibberish test · Word length · Entropy · Open problems',
		de: 'Rückwärtstest · CUT-Test · Edge-Check · Gibberish-Test · Wortlänge · Entropie · Offene Probleme',
	},
	'page.folios.title': { en: 'Folio register', de: 'Folio-Register' },
	'page.folios.desc': {
		en: 'Analysis progress of the Voynich manuscript by quire and folio.',
		de: 'Analysefortschritt des Voynich-Manuskripts nach Lage und Folio.',
	},
	'page.folios.subtitle': { en: 'Analysis progress by quire and folio', de: 'Analysefortschritt nach Lage und Folio' },
	'page.folios.kicker': { en: 'Voynich manuscript · {n} analyzable folios', de: 'Voynich-Manuskript · {n} auswertbare Folios' },
	'page.folios.footer': {
		en: '{confirmed} first-analyzed folios · {partial} transcribed · {none} pending',
		de: '{confirmed} erstanalysierte Folios · {partial} transkribiert · {none} ausstehend',
	},
	'page.lexicon.subtitle': {
		en: '{count} confirmed entries · Hebrew-Aramaic',
		de: '{count} bestätigte Einträge · Hebräisch-Aramäisch',
	},
	'page.grammar.subtitle': {
		en: '{rules} rules ({validated} validated)',
		de: '{rules} Regeln ({validated} validiert)',
	},
	'page.methodology.subtitle': {
		en: 'EVA → Hebrew-Aramaic — foundations & formal mapping',
		de: 'EVA → Hebräisch-Aramäisch — Grundlagen & formales Mapping',
	},
	'page.methodology.footer': {
		en: 'Lexicon: {lexicon} entries · {rules} grammar rules · Backtest match: {backtest}',
		de: 'Lexikon: {lexicon} Einträge · {rules} Grammatikregeln · {backtest} Rückwärtstest-Übereinstimmung',
	},
	'page.validation.footer': {
		en: 'Backtest: {backtest} · Lexicon: {lexicon} entries · {rules} grammar rules',
		de: 'Rückwärtstest: {backtest} · Lexikon: {lexicon} Einträge · {rules} Grammatikregeln',
	},
	'page.home.title': {
		en: 'Decipherment analysis of the Voynich manuscript: EVA → Hebrew-Aramaic',
		de: 'Entzifferungsanalyse des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch',
	},
	'page.home.desc': {
		en: 'Formal character mapping of the Voynich manuscript (EVA → Mishnaic Hebrew / Jewish Aramaic). Transparent, falsifiable decipherment approach.',
		de: 'Formales Zeichenmapping des Voynich-Manuskripts (EVA → Mischna-Hebräisch / Jüdisch-Aramäisch). Transparenter, falsifizierbarer Entzifferungsansatz.',
	},

	// ── API page ─────────────────────────────────────────────────
	'api.page.title': { en: 'API', de: 'API' },
	'api.page.desc': {
		en: 'JSON API for the Voynich manuscript — every endpoint documented, live-testable directly in the browser.',
		de: 'JSON-API für das Voynich-Manuskript — alle Endpunkte dokumentiert, mit Live-Test direkt im Browser.',
	},
	'api.endpoints.sub': { en: 'JSON endpoints — documented and live-testable', de: 'JSON-Endpunkte — dokumentiert und live testbar' },
	'api.overview.intro': {
		en: 'The Voynich decipherment system application provides JSON API endpoints. All endpoints return <code>Content-Type: application/json</code> and set <code>Access-Control-Allow-Origin: *</code>. Every endpoint can be executed directly in this documentation — without an external tool.',
		de: 'Die Voynich-Entzifferungssystem-Anwendung stellt JSON-API-Endpunkte zur Verfügung. Alle Endpunkte geben <code>Content-Type: application/json</code> zurück und setzen <code>Access-Control-Allow-Origin: *</code>. Jeder Endpunkt kann direkt in dieser Dokumentation ausgeführt werden — ohne externes Tool.',
	},
	'api.general': { en: 'General notes', de: 'Allgemeine Hinweise' },
	'api.generalTable.errors.label': { en: 'Errors', de: 'Fehler' },
	'api.generalTable.cors': {
		en: 'All endpoints set <code>Access-Control-Allow-Origin: *</code>.',
		de: 'Alle Endpunkte setzen <code>Access-Control-Allow-Origin: *</code>.',
	},
	'api.generalTable.caching': {
		en: 'Deterministic endpoints (<code>/api/cut</code>, <code>/api/gibberish/protocol</code>, <code>/api/gibberish/run</code>) cache results per <code>(seed, parameter)</code> combination in an in-memory cache (max. 50 entries).',
		de: 'Deterministische Endpunkte (<code>/api/cut</code>, <code>/api/gibberish/protocol</code>, <code>/api/gibberish/run</code>) cachen Ergebnisse pro <code>(seed, parameter)</code>-Kombination in einem In-Memory-Cache (max. 50 Einträge).',
	},
	'api.generalTable.contentType': {
		en: '<code>application/json; charset=utf-8</code>',
		de: '<code>application/json; charset=utf-8</code>',
	},
	'api.generalTable.errors': {
		en: '<code>400</code> on invalid parameters, <code>500</code> on internal errors. The error object contains an <code>error</code> field.',
		de: '<code>400</code> bei ungültigen Parametern, <code>500</code> bei internen Fehlern. Das Fehlerobjekt enthält ein <code>error</code>-Feld.',
	},
	'api.sidebar.search': { en: 'Search endpoints…', de: 'Endpunkte durchsuchen…' },
	'api.sidebar.overview': { en: 'Overview', de: 'Übersicht' },
	'api.sidebar.empty': { en: 'No endpoints found.', de: 'Keine Endpunkte gefunden.' },
	'api.noResults': { en: 'No endpoints found for “{q}”.', de: 'Keine Endpunkte gefunden für „{q}“.' },

	// ── Markdown / API doc chrome ────────────────────────────────
	'md.api.title': { en: 'Voynich manuscript — JSON API', de: 'Voynich-Manuskript — JSON-API' },
	'md.api.intro': {
		en: 'This page documents every JSON endpoint of the Voynich decipherment system API in a format optimized for LLM-based retrieval systems.',
		de: 'Diese Seite beschreibt alle JSON-Endpunkte der Voynich-Entzifferungssystem-API in einem für LLM-basierte Retrieval-Systeme optimierten Format.',
	},
	'md.api.overview': { en: 'Overview', de: 'Übersicht' },
	'md.api.baseUrl': { en: 'Base URL', de: 'Basis-URL' },
	'md.api.general': { en: 'General notes', de: 'Allgemeine Hinweise' },
	'md.api.category': { en: 'Category', de: 'Kategorie' },
	'md.api.endpoints': { en: 'Endpoints', de: 'Endpunkte' },
	'md.api.description': { en: 'Description', de: 'Beschreibung' },
	'md.api.parameters': { en: 'Parameters', de: 'Parameter' },
	'md.api.name': { en: 'Name', de: 'Name' },
	'md.api.type': { en: 'Type', de: 'Typ' },
	'md.api.in': { en: 'In', de: 'In' },
	'md.api.required': { en: 'Required', de: 'Erforderlich' },
	'md.api.default': { en: 'Default', de: 'Standard' },
	'md.api.required.yes': { en: 'yes', de: 'ja' },
	'md.api.required.no': { en: 'no', de: 'nein' },
	'md.api.response.example': { en: 'Response (example)', de: 'Response (Beispiel)' },
	'md.api.examples': { en: 'Examples', de: 'Beispiele' },
	'md.api.generated': { en: 'Generated on {date} from Voynich decipherment system v{version}.', de: 'Erzeugt am {date} aus Voynich-Entzifferungssystem v{version}.' },

	// ── Page title suffix / kicker / footer ──────────────────────
	'brand.system': { en: 'Voynich Decipherment System', de: 'Voynich Entzifferungssystem' },
	'brand.manuscript': { en: 'Voynich manuscript', de: 'Voynich-Manuskript' },
	'brand.pageSuffix': { en: 'Voynich Manuscript Decipherment System', de: 'Voynich Entzifferungssystem' },
	'brand.kicker': { en: 'Voynich Manuscript · Version {v}', de: 'Voynich-Manuskript · Version {v}' },
	'footer.titleLine': { en: 'Voynich Manuscript Decipherment System', de: 'Voynich-Manuskript Entzifferungssystem' },
	'footer.legal': { en: 'Legal notice & privacy', de: 'Impressum & Datenschutz' },

	// ── Decipherment-system document ─────────────────────────────
	'doc.title': { en: 'Decipherment system document v{v}', de: 'Entzifferungssystem-Dokument v{v}' },
	'doc.heading': { en: 'Voynich Manuscript — Formal Decipherment System', de: 'Voynich-Manuskript — Formales Entzifferungssystem' },
	'doc.meta.eva': { en: 'EVA → Hebrew-Aramaic · Version {v} · {date}', de: 'EVA → Hebräisch-Aramäisch · Version {v} · {date}' },
	'doc.meta.folios': { en: 'Languages A & B · Folios {folios}', de: 'Sprachen A & B · Folios {folios}' },
	'doc.toc': { en: 'Table of contents', de: 'Inhaltsangabe' },
	'doc.sec.abstract': { en: 'Summary', de: 'Zusammenfassung' },
	'doc.sec.mapping': { en: 'Character mapping EVA → Hebrew', de: 'Zeichenmapping EVA → Hebräisch' },
	'doc.sec.lexicon': { en: 'Confirmed lexicon ({n} entries)', de: 'Bestätigtes Lexikon ({n} Einträge)' },
	'doc.sec.grammar': { en: 'Grammar — prefixes, suffixes & schemata', de: 'Grammatik — Präfixe, Suffixe & Schemata' },
	'doc.sec.rules': { en: 'Grammar rules', de: 'Grammatikregeln' },
	'doc.sec.backtest': { en: 'Backtest statistics', de: 'Rückwärtstest-Statistik' },
	'doc.sec.gibberish': { en: 'Gibberish test', de: 'Gibberish-Test' },
	'doc.sec.references': { en: 'Anchored reference sequences', de: 'Verankerte Referenz-Sequenzen' },
	'doc.sec.wordClasses': { en: 'Word-class system', de: 'Wortklassen-System' },
	'doc.sec.languageA': { en: 'Language A — Quires A–D ({n})', de: 'Sprache A — Quires A–D ({n})' },
	'doc.sec.marginStars': { en: 'The margin-star system', de: 'Das Randstern-System' },
	'doc.sec.openProblems': { en: 'Open problems and unresolved contradictions', de: 'Offene Probleme und ungelöste Widersprüche' },
	'doc.keyFindings': { en: 'Key findings', de: 'Kernbefunde' },
	'doc.footer.note': {
		en: 'This document is a research aid. All translations are hypotheses and are open to falsification.',
		de: 'Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein.',
	},
};

/**
 * Translate a chrome message key.
 * @param {'en'|'de'} locale
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function t(locale, key, vars) {
	const entry = MESSAGES[key];
	if (!entry) return key;
	let out = entry[locale] ?? entry[DEFAULT_LOCALE] ?? key;
	if (vars) {
		for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
	}
	return out;
}

/**
 * Pick a localized value from an inline-bilingual string. Accepts a plain
 * string (language-neutral) or a { de, en } object.
 * @param {string | { de: string, en: string } | null | undefined} value
 * @param {'en'|'de'} locale
 * @returns {string}
 */
export function pick(value, locale) {
	if (value == null) return '';
	if (typeof value === 'string') return value;
	return value[locale] ?? value[DEFAULT_LOCALE] ?? '';
}

/**
 * Format a number with the locale's decimal separator.
 * @param {number} n
 * @param {'en'|'de'} locale
 * @param {number} [digits]
 * @returns {string}
 */
export function fmtNumber(n, locale, digits = 1) {
	const s = n.toFixed(digits);
	return locale === 'de' ? s.replace('.', ',') : s;
}

/**
 * Localized month-year label for STATS.date.
 * @param {'en'|'de'} locale
 * @returns {string}
 */
export function dateLabel(locale) {
	return locale === 'de' ? 'August 2026' : 'August 2026';
}

/**
 * Bilingual error-page quips (randomly picked).
 * @type {Array<{ en: string, de: string }>}
 */
export const ERROR_QUIPS = [
	{
		en: "This page does not exist. Like a lacuna in the manuscript.",
		de: 'Diese Seite existiert nicht. Wie eine Lücke im Manuskript.',
	},
	{
		en: 'The requested route could not be found. Maybe it is hidden in another quire?',
		de: 'Die angefragte Route konnte nicht gefunden werden. Vielleicht ist sie in einer anderen Lage verborgen?',
	},
	{
		en: 'This page cannot be deciphered. Like a folio in an unknown script.',
		de: 'Diese Seite ist nicht entzifferbar. Wie ein Folio in unbekannter Schrift.',
	},
	{
		en: 'There is a lacuna in the codex. This page has not survived.',
		de: 'Hier klafft eine Lücke im Codex. Diese Seite ist nicht überliefert.',
	},
	{
		en: 'Not found. Maybe the search helps — or a look at a neighboring folio.',
		de: 'Nicht gefunden. Vielleicht hilft die Suche, oder ein Blick in ein benachbartes Folio.',
	},
];

