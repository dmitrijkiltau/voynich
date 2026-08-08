import { t } from '$lib/i18n/messages.js';
import { linkFor } from '$lib/i18n/link.js';

/**
 * @typedef {{ labelKey: string, href: string, match?: string, children?: NavItem[] }} NavItem
 */

/** @type {NavItem[]} */
const NAV_TREE_RAW = [
	{ labelKey: 'nav.home', href: '/' },
	{
		labelKey: 'nav.folios', href: '/folios', match: '/folio', children: [
			{ labelKey: 'nav.folio-register', href: '/folios#folio-register' },
			{ labelKey: 'nav.language-a', href: '/folios#language-a' },
		],
	},
	{
		labelKey: 'nav.lexicon', href: '/lexicon', children: [
			{ labelKey: 'nav.lexicon-overview', href: '/lexicon#lexicon-filter' },
			{ labelKey: 'nav.lexicon-stems', href: '/lexicon#lexicon-stems' },
			{ labelKey: 'nav.lexicon-derived', href: '/lexicon#lexicon-derived' },
			{ labelKey: 'nav.lexicon-frequencies', href: '/lexicon#lexicon-frequencies' },
		],
	},
	{
		labelKey: 'nav.grammar', href: '/grammar', children: [
			{ labelKey: 'nav.grammar-grammar', href: '/grammar#grammar' },
			{ labelKey: 'nav.grammar-rules', href: '/grammar#grammar-rules' },
		],
	},
	{
		labelKey: 'nav.methodology', href: '/methodology', children: [
			{ labelKey: 'nav.methodology-intro', href: '/methodology#methodology' },
			{ labelKey: 'nav.methodology-mapping', href: '/methodology#mapping' },
			{ labelKey: 'nav.methodology-word-classes', href: '/methodology#word-classes' },
			{ labelKey: 'nav.methodology-margin-stars', href: '/methodology#margin-stars' },
		],
	},
	{
		labelKey: 'nav.validation', href: '/validation', children: [
			{ labelKey: 'nav.validation-backwards-test', href: '/validation#backwards-test' },
			{ labelKey: 'nav.validation-cut', href: '/validation#cut' },
			{ labelKey: 'nav.validation-segmentation', href: '/validation#segmentation' },
			{ labelKey: 'nav.validation-edge-check', href: '/validation#edge-check' },
			{ labelKey: 'nav.validation-gibberish', href: '/validation#gibberish' },
			{ labelKey: 'nav.validation-word-length', href: '/validation#word-length' },
			{ labelKey: 'nav.validation-slot-grammar', href: '/validation#slot-grammar' },
			{ labelKey: 'nav.validation-entropy', href: '/validation#entropy' },
			{ labelKey: 'nav.validation-open-problems', href: '/validation#open-problems' },
		],
	},
];

/**
 * Localized navigation tree.
 * @param {'en'|'de'} locale
 * @returns {Array<{ label: string, href: string, match?: string, children?: Array<{ label: string, href: string }> }>}
 */
export function getNavTree(locale) {
	return NAV_TREE_RAW.map((item) => ({
		label: t(locale, item.labelKey),
		href: linkFor(locale, item.href),
		match: item.match ? linkFor(locale, item.match) : undefined,
		children: item.children?.map((c) => ({ label: t(locale, c.labelKey), href: linkFor(locale, c.href) })),
	}));
}

/**
 * Leitet die SectionNav-Items ({id, label}) eines Routen-Eintrags
 * aus dessen NAV_TREE-Kindern ab, damit Header-Navigation und
 * In-Page-Nav nicht getrennt gepflegt werden müssen.
 * @param {'en'|'de'} locale
 * @param {string} canonicalHref canonical English href (e.g. "/lexicon")
 * @returns {Array<{id: string, label: string}>}
 */
export function getSectionNavItems(locale, canonicalHref) {
	const entry = NAV_TREE_RAW.find((item) => item.href === canonicalHref);
	return (entry?.children ?? [])
		.filter((child) => child.href.includes('#'))
		.map((child) => ({ id: child.href.split('#')[1], label: t(locale, child.labelKey) }));
}
