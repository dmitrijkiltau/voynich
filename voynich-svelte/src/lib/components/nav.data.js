import { t } from '#lib/i18n/messages.js';
import { linkFor, canonicalize } from '#lib/i18n/link.js';

/**
 * @typedef {{ labelKey: string, href: string, match?: string, archived?: boolean, children?: NavItem[] }} NavItem
 * `archived` entries (the archived Hebrew reading model) stay in the tree, so the in-page
 * section navigation keeps working, but are left out of the header navigation: the archive
 * page links to them.
 */

/** @type {NavItem[]} */
const NAV_TREE_RAW = [
	{ labelKey: 'nav.home', href: '/' },
	{
		labelKey: 'nav.folios', href: '/folios', match: '/folio',
	},
	{ labelKey: 'nav.translator', href: '/translator', archived: true },
	{ labelKey: 'nav.lexicon', href: '/lexicon', archived: true },
	{
		labelKey: 'nav.grammar', href: '/grammar', archived: true, children: [
			{ labelKey: 'nav.grammar-grammar', href: '/grammar#grammar' },
			{ labelKey: 'nav.grammar-rules', href: '/grammar#grammar-rules' },
			{ labelKey: 'nav.grammar-languages', href: '/grammar#language-a-b' },
		],
	},
	{
		labelKey: 'nav.methodology', href: '/methodology', archived: true, children: [
			{ labelKey: 'nav.methodology-intro', href: '/methodology#methodology' },
			{ labelKey: 'nav.methodology-mapping', href: '/methodology#mapping' },
			{ labelKey: 'nav.methodology-word-classes', href: '/methodology#word-classes' },
			{ labelKey: 'nav.methodology-margin-stars', href: '/methodology#margin-stars' },
		],
	},
	{
		labelKey: 'nav.validation', href: '/validation', children: [
			// One view per check (?check=…), in CHECK_GROUPS order (validation.data.js).
			// The tests of the archived model live under /archive/validation.
			{ labelKey: 'nav.validation-model-comparison', href: '/validation?check=model-comparison' },
			{ labelKey: 'nav.validation-tests', href: '/validation?check=tests' },
			{ labelKey: 'nav.validation-segmentation', href: '/validation?check=segmentation' },
			{ labelKey: 'nav.validation-edge-check', href: '/validation?check=edge-check' },
			{ labelKey: 'nav.validation-slot-grammar', href: '/validation?check=slot-grammar' },
			{ labelKey: 'nav.validation-word-length', href: '/validation?check=word-length' },
			{ labelKey: 'nav.validation-entropy', href: '/validation?check=entropy' },
			{ labelKey: 'nav.validation-zipf', href: '/validation?check=zipf' },
			{ labelKey: 'nav.validation-hapax', href: '/validation?check=hapax' },
			{ labelKey: 'nav.validation-alphabet-lab', href: '/validation?check=alphabet-lab' },
			{ labelKey: 'nav.validation-open-problems', href: '/validation?check=open-problems' },
		],
	},
	{
		labelKey: 'nav.archive-validation', href: '/archive/validation', archived: true, children: [
			{ labelKey: 'nav.validation-backwards-test', href: '/archive/validation?check=backwards-test' },
			{ labelKey: 'nav.validation-cut', href: '/archive/validation?check=cut' },
			{ labelKey: 'nav.validation-gibberish', href: '/archive/validation?check=gibberish' },
			{ labelKey: 'nav.validation-segmentation-grammar', href: '/archive/validation?check=segmentation-grammar' },
		],
	},
	{ labelKey: 'nav.archive-system', href: '/archive/system', archived: true },
	{ labelKey: 'nav.archive', href: '/archive' },
];

/**
 * Localized navigation tree.
 * @param {'en'|'de'} locale
 * @returns {Array<{ label: string, href: string, match?: string, children?: Array<{ label: string, href: string }> }>}
 */
export function getNavTree(locale) {
	return NAV_TREE_RAW.filter((item) => !item.archived).map((item) => ({
		label: t(locale, item.labelKey),
		href: linkFor(locale, item.href),
		match: item.match ? linkFor(locale, item.match) : undefined,
		children: item.children?.map((c) => ({ label: t(locale, c.labelKey), href: linkFor(locale, c.href) })),
	}));
}

/**
 * Leitet die SectionNav-Items ({id, label}) eines Routen-Eintrags
 * aus dessen NAV_TREE-Kindern ab, damit Header-Navigation und
 * In-Page-Nav nicht getrennt gepflegt werden müssen. Kinder adressieren
 * ihren Abschnitt per Anker (`#id`) oder als eigene Ansicht (`?check=id`).
 * @param {'en'|'de'} locale
 * @param {string} canonicalHref canonical English href (e.g. "/lexicon")
 * @returns {Array<{id: string, label: string}>}
 */
export function getSectionNavItems(locale, canonicalHref) {
	const entry = NAV_TREE_RAW.find((item) => item.href === canonicalHref);
	return (entry?.children ?? [])
		.map((child) => ({ id: child.href.split(/#|\?check=/)[1], label: t(locale, child.labelKey) }))
		.filter((item) => item.id);
}

/**
 * Entries of the archive's sub navigation bar: the hub, then every archived page
 * in tree order. `match` is the canonical prefix that keeps an entry active on its
 * sub pages (lexeme and rule pages).
 * @param {'en'|'de'} locale
 * @returns {Array<{ label: string, href: string, match: string }>}
 */
export function getArchiveNav(locale) {
	const entries = [
		{ labelKey: 'nav.archive-overview', href: '/archive' },
		...NAV_TREE_RAW.filter((item) => item.archived),
	];
	return entries.map((item) => ({
		label: t(locale, item.labelKey),
		href: linkFor(locale, item.href),
		match: item.href,
	}));
}

/** Canonical hrefs of the archived Hebrew reading model: every `archived` entry plus the archive hub. */
const ARCHIVED_HREFS = [...NAV_TREE_RAW.filter((item) => item.archived).map((item) => item.href), '/archive'];

/**
 * True when the pathname belongs to the archived Hebrew reading model, in either locale:
 * archive hub, translator, lexicon and lexeme pages, grammar and rule pages, methodology,
 * validations and system document.
 * Drives the robots noindex meta (SeoLinks) and the archive notice.
 * @param {string} pathname e.g. "/de/lexikon/koldm"
 * @returns {boolean}
 */
export function isArchivedPath(pathname) {
	const path = canonicalize(pathname);
	return ARCHIVED_HREFS.some((href) => path === href || path.startsWith(`${href}/`));
}

/**
 * True for the archive hub itself (either locale).
 * @param {string} pathname
 * @returns {boolean}
 */
export function isArchiveHubPath(pathname) {
	return canonicalize(pathname) === '/archive';
}
