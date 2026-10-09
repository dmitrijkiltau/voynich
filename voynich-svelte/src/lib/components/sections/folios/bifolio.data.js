import { folioSlug } from '$lib/eva-utils.js';
import { FOLIO_PAGES, LACUNA, LOST_BIFOLIOS, folioImageName } from './folio.data.js';

/**
 * Physical model of the manuscript: leaves (two sides each), bifolios (two
 * conjoint leaves), and the "books" a reading-order model arranges them into.
 * A book is an ordered list of leaves; its openings (spreads) follow from it.
 *
 * @typedef {'r' | 'v'} Side
 * @typedef {'leaves' | 'sheet' | 'reading'} BifolioView
 * @typedef {{ leaf: string, side: Side }} LeafSide
 * @typedef {{ left: LeafSide | null, right: LeafSide | null }} Spread
 * @typedef {Spread & { skipped: number }} BifolioSpread - `skipped`: openings of other bifolios since the previous one
 * @typedef {{ id: string, slug: string | null, image: string | null }} PageRef - slug/image are null for lost leaves
 * @typedef {{ id: string, q: string, leaves: [string, string] }} Bifolio
 * @typedef {{
 *   id: string,
 *   kind: 'codex' | 'singulion',
 *   quires?: string[],
 *   leafOrder?: Record<string, string[]>,
 *   sequences?: Record<string, [string, string][]>,
 * }} OrderModel
 * @typedef {{ leaf: string, lost: boolean }} DiagramLeaf
 * @typedef {{ id: string | null, from: number, to: number, lost: boolean }} DiagramArc
 */

// Pages whose single scan/transcription covers sides of two different leaves.
/** @type {Record<string, LeafSide[]>} */
const SPLIT_PAGES = {
  fRos: [{ leaf: 'f85', side: 'v' }, { leaf: 'f86', side: 'r' }],
};

/**
 * Leaf sides a page ID belongs to ("f70r2" → f70 recto, "fRos" → f85v + f86r).
 * Plain leaf IDs ("f57") resolve to nothing.
 * @param {string} pageId
 * @returns {LeafSide[]}
 */
export function pageSides(pageId) {
  if (SPLIT_PAGES[pageId]) return SPLIT_PAGES[pageId];
  const m = pageId.match(/^(f\d+)([rv])/);
  return m ? [{ leaf: m[1], side: /** @type {Side} */ (m[2]) }] : [];
}

/** Page IDs per leaf side in FOLIO_PAGES order (= left-to-right panel order of foldouts). */
/** @type {Map<string, { r: string[], v: string[] }>} */
const LEAF_PAGES = new Map();
for (const quire of FOLIO_PAGES) {
  for (const pageId of quire.pages) {
    for (const { leaf, side } of pageSides(pageId)) {
      if (!LEAF_PAGES.has(leaf)) LEAF_PAGES.set(leaf, { r: [], v: [] });
      LEAF_PAGES.get(leaf)?.[side].push(pageId);
    }
  }
}

/** @param {string} leaf */
export function isLostLeaf(leaf) {
  const pages = LEAF_PAGES.get(leaf);
  return !pages || [...pages.r, ...pages.v].every(id => LACUNA.has(id));
}

/** Leaves as bound today, front to back. Lost leaves are absent from the codex. */
export const BOUND_LEAVES = [...LEAF_PAGES.keys()].filter(leaf => !isLostLeaf(leaf));

/** @param {string} leaf e.g. "f57" → 57 */
export function leafNumber(leaf) {
  return Number(leaf.slice(1));
}

/**
 * Pages shown on one side of a leaf. A lost leaf yields a single placeholder.
 * @param {string} leaf
 * @param {Side} side
 * @returns {PageRef[]}
 */
export function sidePages(leaf, side) {
  if (isLostLeaf(leaf)) return [{ id: `${leaf}${side}`, slug: null, image: null }];
  return (LEAF_PAGES.get(leaf)?.[side] ?? []).map(id => ({ id, slug: folioSlug(id), image: folioImageName(id) }));
}

/** @param {LeafSide | null} a @param {LeafSide | null} b */
function sameSide(a, b) {
  return !!a && !!b && a.leaf === b.leaf && a.side === b.side;
}

/** @param {Spread} spread @param {LeafSide} target */
export function spreadHas(spread, target) {
  return sameSide(spread.left, target) || sameSide(spread.right, target);
}

/**
 * Openings of a book, from the closed front (recto alone) to the closed back.
 * @param {string[]} leaves
 * @returns {Spread[]}
 */
export function bookSpreads(leaves) {
  if (!leaves.length) return [];
  /** @type {Spread[]} */
  const spreads = [{ left: null, right: { leaf: leaves[0], side: 'r' } }];
  leaves.forEach((leaf, i) => {
    const next = leaves[i + 1];
    spreads.push({ left: { leaf, side: 'v' }, right: next ? { leaf: next, side: 'r' } : null });
  });
  return spreads;
}

/** @param {[string, string]} a @param {[string, string]} b */
function sameLeaves(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}

/** @param {OrderModel} model @param {string} q */
export function modelCovers(model, q) {
  return !model.quires || model.quires.includes(q);
}

/**
 * Arranges the manuscript into books under a reading-order model. A codex model
 * is one book (optionally with quires renested); a singulion model makes every
 * bifolio its own book, sequenced per quire where the model proposes an order.
 * @param {OrderModel} model
 * @param {Bifolio[]} bifolios - all bifolios in binding order
 * @returns {string[][]}
 */
export function readingBooks(model, bifolios) {
  if (model.kind === 'codex') {
    let leaves = [...BOUND_LEAVES];
    for (const order of Object.values(model.leafOrder ?? {})) {
      const moved = new Set(order);
      const start = leaves.findIndex(leaf => moved.has(leaf));
      if (start < 0) continue;
      leaves = leaves.filter(leaf => !moved.has(leaf));
      leaves.splice(start, 0, ...order);
    }
    return [leaves];
  }

  /** @type {string[][]} */
  const books = [];
  const quires = [...new Set(bifolios.map(b => b.q))];
  for (const q of quires) {
    const inQuire = bifolios.filter(b => b.q === q);
    const sequence = model.sequences?.[q] ?? [];
    const proposed = sequence.flatMap(pair => inQuire.filter(b => sameLeaves(b.leaves, pair)));
    const rest = inQuire.filter(b => !proposed.includes(b));
    books.push(...[...proposed, ...rest].map(b => [...b.leaves]));
  }
  return books;
}

/**
 * Openings that show at least one page of the given leaves, in reading order.
 * @param {string[][]} books
 * @param {string[]} leaves
 * @returns {BifolioSpread[]}
 */
export function leafSpreads(books, leaves) {
  /** @type {BifolioSpread[]} */
  const result = [];
  for (const book of books) {
    let last = -1;
    bookSpreads(book).forEach((spread, i) => {
      if (![spread.left, spread.right].some(s => s && leaves.includes(s.leaf))) return;
      result.push({ ...spread, skipped: last < 0 ? 0 : i - last - 1 });
      last = i;
    });
  }
  return result;
}

/**
 * Whether two pages face each other in some opening of the given books.
 * @param {string[][]} books
 * @param {string} a - page ID
 * @param {string} b - page ID
 */
export function pagesFace(books, a, b) {
  const [sa, sb] = [pageSides(a), pageSides(b)];
  return books.some(book => bookSpreads(book).some(spread =>
    sa.some(x => spreadHas(spread, x)) && sb.some(y => spreadHas(spread, y))
    && !sa.some(x => sb.some(y => sameSide(x, y)))));
}

/**
 * Bifolios in the order a reader meets them under the given books.
 * @param {string[][]} books
 * @param {Bifolio[]} bifolios
 * @returns {Bifolio[]}
 */
export function bifolioSequence(books, bifolios) {
  const position = new Map(books.flat().map((leaf, i) => [leaf, i]));
  /** @param {Bifolio} b */
  const first = b => Math.min(...b.leaves.map(l => position.get(l) ?? Infinity));
  return bifolios.filter(b => first(b) < Infinity).sort((a, b) => first(a) - first(b));
}

/**
 * Collation (arc) diagram of one quire: its leaves in reading order and one arc
 * per bifolio. Codex models include sheets lost as a whole; singulion models
 * cannot place those and leave them out.
 * @param {OrderModel} model
 * @param {string[][]} books
 * @param {Bifolio[]} bifolios - all bifolios in binding order
 * @param {string} q
 * @returns {{ leaves: DiagramLeaf[], arcs: DiagramArc[] }}
 */
export function quireDiagram(model, books, bifolios, q) {
  const sheets = [
    ...bifolios.filter(b => b.q === q).map(b => ({ id: b.id, leaves: b.leaves, lost: false })),
    ...(model.kind === 'codex' ? LOST_BIFOLIOS.filter(b => b.q === q).map(b => ({ id: null, leaves: b.leaves, lost: true })) : []),
  ];
  const inQuire = new Set(sheets.flatMap(s => s.leaves));

  /** @type {string[]} */
  let order;
  if (model.kind === 'codex') {
    order = model.leafOrder?.[q] ?? [...inQuire].sort((a, b) => leafNumber(a) - leafNumber(b));
  } else {
    order = books.flat().filter(leaf => inQuire.has(leaf));
  }

  const index = new Map(order.map((leaf, i) => [leaf, i]));
  return {
    leaves: order.map(leaf => ({ leaf, lost: isLostLeaf(leaf) })),
    arcs: sheets
      .filter(s => s.leaves.every(l => index.has(l)))
      .map(s => {
        const [from, to] = s.leaves.map(l => index.get(l) ?? 0).sort((a, b) => a - b);
        return { id: s.id, from, to, lost: s.lost };
      }),
  };
}
