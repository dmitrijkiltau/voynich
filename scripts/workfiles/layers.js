/**
 * voynich_layers_*.tsv: every transcriber layer (siglen) of every locus, raw EVA.
 *
 *   f1r.P1.1;H<TAB>fachys.ykal.ar.ataiin...
 *
 * Split by quire group so each file stays small enough to read in one go.
 * Folios no quire lists (unregistered JSONs) go into the last file.
 */

/** @type {{ file: string, quires: string[] }[]} */
export const LAYER_GROUPS = [
  { file: 'voynich_layers_kraeuter_a.tsv',          quires: ['q01', 'q02', 'q03', 'q04'] },
  { file: 'voynich_layers_kraeuter_ab_b.tsv',       quires: ['q05', 'q06', 'q07'] },
  { file: 'voynich_layers_astro_zodiak_bio1.tsv',   quires: ['q08', 'q09', 'q10', 'q11', 'q12'] },
  { file: 'voynich_layers_bio2.tsv',                quires: ['q13'] },
  { file: 'voynich_layers_kosmo_pharma.tsv',        quires: ['q14', 'q15', 'q16', 'q17', 'q18', 'q19'] },
  { file: 'voynich_layers_rezepte_sterne.tsv',      quires: ['q20'] },
];

/** Group that also takes folios without a quire. */
const REST_FILE = 'voynich_layers_kosmo_pharma.tsv';

/**
 * @param {import('./load-api.js').ApiFolio[]} folios
 * @param {{ version: string, date: string }} meta
 * @returns {{ files: Map<string, string>, layers: Map<string, number> }}  layers: folio -> number of layer lines
 */
export function buildLayers(folios, { version, date }) {
  /** @type {Map<string, string[]>} */
  const files = new Map(LAYER_GROUPS.map(g => [g.file, [
    `# Voynich transcriber layers export · API ${version} · ${date}`,
    '# locus;siglen<TAB>raw EVA line',
  ]]));
  /** @type {Map<string, number>} */
  const layers = new Map();

  for (const { id, q, data } of folios) {
    if (data.lacuna) continue;
    const paras = data.transcription?.paragraphs;
    if (!paras) continue;
    const file = q === null ? REST_FILE : LAYER_GROUPS.find(g => g.quires.includes(q))?.file;
    if (!file) throw new Error(`No layer group for ${id} (quire ${q})`);
    const out = /** @type {string[]} */ (files.get(file));

    let n = 0;
    for (const [locus, variants] of Object.entries(paras)) {
      for (const [siglen, line] of Object.entries(/** @type {Record<string, string>} */ (variants))) {
        out.push(`${id}.${locus};${siglen}\t${line}`);
        n++;
      }
    }
    layers.set(id, n);
  }
  return { files: new Map([...files].map(([f, l]) => [f, l.join('\n') + '\n'])), layers };
}
