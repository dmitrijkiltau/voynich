import { deriveStatus, folioSlug } from '$lib/eva-utils.js';
import { sidePages } from './bifolio.data.js';
import { FOLIO_PAGES, LACUNA } from './folio.data.js';
import { getFolioData } from './folio.markdown.js';

/**
 * @typedef {import('./bifolio.data.js').Bifolio} Bifolio
 * @typedef {import('./bifolio.data.js').Side} Side
 * @typedef {{
 *   id: string,
 *   slug: string | null,
 *   leaf: string,
 *   side: Side,
 *   label: string | null,
 *   subject: string | null,
 *   languageClass: string | null,
 *   writerHand: string | number | null,
 *   status: string,
 * }} BifolioPageMeta
 */

/**
 * Bifolio registry built from the `bifolio` header of every folio JSON. Sheets
 * are keyed by their leaf pair; the ID from the first page in binding order is
 * canonical, diverging IDs on later pages (e.g. bA5 on f6 for f3|f6) become
 * aliases.
 */
function buildRegistry() {
  /** @type {Map<string, Bifolio>} */
  const byLeaves = new Map();
  /** @type {Record<string, string>} */
  const aliases = {};

  for (const quire of FOLIO_PAGES) {
    for (const pageId of quire.pages) {
      const raw = getFolioData(folioSlug(pageId))?.bifolio;
      if (!raw?.id || raw.leaves?.length !== 2) continue;
      const key = raw.leaves.join('|');
      const known = byLeaves.get(key);
      if (!known) byLeaves.set(key, { id: raw.id, q: quire.q, leaves: [raw.leaves[0], raw.leaves[1]] });
      else if (known.id !== raw.id) aliases[raw.id] = known.id;
    }
  }

  const list = [...byLeaves.values()];
  return { list, aliases, byId: new Map(list.map(b => [b.id, b])) };
}

const REGISTRY = buildRegistry();

/** All bifolios in binding order. */
export const BIFOLIOS = REGISTRY.list;

/**
 * @param {string} id
 * @returns {{ bifolio: Bifolio | null, canonicalId: string }}
 */
export function findBifolio(id) {
  const canonicalId = REGISTRY.aliases[id] ?? id;
  return { bifolio: REGISTRY.byId.get(canonicalId) ?? null, canonicalId };
}

/**
 * Per-page metadata for the pages of one bifolio (each page once, even when a
 * foldout scan spans two leaves).
 * @param {Bifolio} bifolio
 * @returns {BifolioPageMeta[]}
 */
export function bifolioPageMeta(bifolio) {
  /** @type {Map<string, BifolioPageMeta>} */
  const pages = new Map();
  for (const leaf of bifolio.leaves) {
    for (const side of /** @type {Side[]} */ (['r', 'v'])) {
      for (const page of sidePages(leaf, side)) {
        if (pages.has(page.id)) continue;
        const data = page.slug ? getFolioData(page.slug) : null;
        pages.set(page.id, {
          id: page.id,
          slug: page.slug,
          leaf,
          side,
          label: data?.analysis?.contentLabel ?? null,
          subject: data?.subject ?? null,
          languageClass: data?.languageClass ?? null,
          writerHand: data?.writerHand ?? null,
          status: data ? deriveStatus(data, page.id, LACUNA) : 'lacuna',
        });
      }
    }
  }
  return [...pages.values()];
}
