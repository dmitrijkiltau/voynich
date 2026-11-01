/**
 * voynich_folio_meta.json: per-folio metadata without the transcription text
 * (codicology, language/hand, subject, colors, scan URL, transcription source, lacuna flag).
 */

export const META_FILE = 'voynich_folio_meta.json';

/**
 * @param {import('./load-api.js').ApiFolio[]} folios
 * @param {{ version: string, date: string }} meta
 * @returns {string}
 */
export function buildFolioMeta(folios, { version, date }) {
  const entries = folios.map(({ id, q, quireLabel, data }) => {
    if (data.lacuna) return { folio: id, q, quireLabel, lacuna: true };
    const t = data.transcription;
    return {
      folio: id,
      q,
      quireLabel,
      lacuna: false,
      page: data.page,
      leaves: data.leaves,
      panels: data.panels,
      bifolio: data.bifolio,
      quire: data.quire,
      registerType: data.registerType,
      languageClass: data.languageClass,
      writerHand: data.writerHand,
      subsets: data.subsets,
      subject: data.subject,
      colors: data.colors,
      scanUrl: data.scanUrl,
      transcriptionSource: t ? { source: t.source ?? null, date: t.date ?? null, time: t.time ?? null, editor: t.editor ?? null } : null,
      voynichNuLastEdited: data.voynichNuLastEdited,
    };
  });
  // Null fields are dropped to keep the file small; a missing key means "not set".
  const dropNull = (/** @type {string} */ _k, /** @type {unknown} */ v) => (v === null ? undefined : v);
  return JSON.stringify({ version, exported: date, count: entries.length, folios: entries }, dropNull) + '\n';
}
