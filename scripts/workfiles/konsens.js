/**
 * voynich_konsens.tsv: one line per locus (consensus reading of all folios).
 *
 *   f100r.P1.1<TAB>word word?:3/5 word:5/5-
 *
 * Token syntax, in this order:
 *   word        consensus form (EVA)
 *   ?           uncertain glyph reading
 *   :agreed/total  transcriber layers (siglen) reading this word / layers for the locus
 *   !           not citable (agreed is not a strict majority of total)
 *   -           line end (lineEnd), = paragraph end (colophon), {plant} illustration marker
 */

export const KONSENS_FILE = 'voynich_konsens.tsv';

/**
 * @param {any} tok  API paragraph token
 * @param {number} total
 * @returns {string}
 */
function formatToken(tok, total) {
  let s = tok.word;
  if (tok.uncertain) s += '?';
  s += `:${tok.agreedCount}/${total}`;
  if (!tok.citable) s += '!';
  for (const m of tok.postMarkers ?? []) {
    s += m === 'lineEnd' ? '-' : m === 'colophon' ? '=' : m === 'plant' ? '{plant}' : `{${m}}`;
  }
  return s;
}

/**
 * @param {import('./load-api.js').ApiFolio[]} folios
 * @param {{ version: string, date: string }} meta
 * @returns {{ content: string, loci: Map<string, number>, noConsensus: string[] }}
 */
export function buildKonsens(folios, { version, date }) {
  const lines = [
    `# Voynich consensus export · API ${version} · ${date}`,
    '# locus<TAB>tokens; token = word[?][:agreed/total][!][-|=|{plant}]',
    '# ? uncertain · :a/t transcriber layers reading the word · ! not citable (no strict majority) · - line end · = paragraph end',
  ];
  /** @type {Map<string, number>} */
  const loci = new Map();
  /** @type {string[]} */
  const noConsensus = [];

  for (const { id, data } of folios) {
    if (data.lacuna) continue;
    const paras = data.paragraphs;
    if (!paras?.length) { noConsensus.push(id); continue; }
    for (const p of paras) {
      lines.push(`${id}.${p.id}\t${p.tokens.map((/** @type {any} */ t) => formatToken(t, p.totalCount)).join(' ')}`);
    }
    loci.set(id, paras.length);
  }
  return { content: lines.join('\n') + '\n', loci, noConsensus };
}
