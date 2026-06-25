/** @type {{ cls: string, words: string[], fn: string, rules?: string[] }[]} */
export const CLASSES = [
  { cls: 'Diagnose-Nomina', words: ['dal', 'ckhy', 'dam', 'chalal', 'or', 'ram', 'char', 'chor'], fn: 'Symptome, Befunde, klinische Termini' },
  { cls: 'Prognose-Formeln', words: ['sheol', 'daiin', 'or·aiin', 'shol·chaiin', 'lor', 'lshol'], fn: 'Ausgangsformeln: Tod / Heilung / Urteil' },
  { cls: 'Syntaktische Konnektoren', words: ['chedy', 'shedy', 'dy', 'lchedy', 'chal'], fn: 'Zweck-, Relativ- und Applikationsklauseln', rules: ['R2'] },
  { cls: 'Verbformen', words: ['taiir', 'ykchaiin', 'ycheor', 'ychor', 'yshdal'], fn: 'y-/t-initiale Imperfekt-Formen', rules: ['R41'] },
  { cls: 'Diagnostik-Termini', words: ['okaiin', 'qokaiin', 'qotal', 'dain', 'chkar'], fn: 'Untersuchungsakt: Auge, Schweiß, Erscheinung' },
  { cls: 'Akteure & Relationen', words: ['sar', 'saiin', 'al', 'ol', 'daiin'], fn: 'Subjekte, Präpositionen, Fallmarker', rules: ['R45'] },
  { cls: 'Therapeutika', words: ['sam', 'chkar', 'tsheoarom'], fn: 'Rezeptur, Untersuchung, Heilungsformeln' },
  { cls: 'Botanische Terme', words: ['pol', 'shty', 'chokeos', 'otoaiin'], fn: 'Pflanzenteile, Früchte, Wirkorgane' },
  { cls: 'Kolophon-Formeln', words: ['kaiim', 'dom', 'daiin', 'chckhan', 'ocho·daiin'], fn: 'Abschlussformeln: rechtlich / diagnostisch / Titel', rules: ['R43'] },
];

/**
 * Build a flat word → class name lookup.
 * @param {{ cls: string, words: string[] }[]} classes
 * @returns {Record<string, string>}
 */
export function buildWordClassMap(classes = CLASSES) {
  /** @type {Record<string, string>} */
  const map = {};
  for (const c of classes) {
    for (const w of c.words) {
      map[w] = c.cls;
    }
  }
  return map;
}
