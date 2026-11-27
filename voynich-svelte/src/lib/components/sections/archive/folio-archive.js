/**
 * The folio's content of the archived model as Markdown, requested with ?archive=1.
 */
import { computeFolioReadability } from '$lib/lexicon-lookup.js';
import { buildFolioArchive } from '../lexicon/lexicon.meta.js';

/**
 * Fields of the archived model, as their own closing section.
 * @param {any} data folio JSON
 * @param {any} archive the folio's archive object (buildFolioArchive)
 * @returns {string[]}
 */
function archiveLines(data, archive) {
  const lines = ['', '---', '', '## Archiviertes Modell (Hebräisches Lesemodell)', '',
    '> Nicht gestützt: Das Modell hat die Kontrolltests nicht bestanden. Diese Angaben sind kein Beleg.', ''];
  const readability = computeFolioReadability(data);
  if (readability) {
    lines.push(`- **Lesbarkeit:** ${readability.pct} % (${readability.known}/${readability.total} Tokens)`);
  }
  if (archive.contentLabel) lines.push(`- **Bezeichnung:** ${archive.contentLabel}`);
  if (archive.petersenRef) lines.push(`- **Petersen:** ${archive.petersenRef}`);
  if (archive.taxonNote) lines.push(`- **Alternative Bestimmung:** ${archive.taxonNote}`);
  if (archive.signals) lines.push('', `**Signale:** ${archive.signals}`);
  if (archive.pharmacology) lines.push('', `**Pharmakologie:** ${archive.pharmacology}`);
  if (archive.rules) {
    lines.push('', '**Regeln:**');
    for (const [id, note] of Object.entries(archive.rules)) lines.push(`- **${id}:** ${note}`);
  }
  if (archive.layout) lines.push('', `**Layout:** ${archive.layout}`);
  if (archive.r60) {
    lines.push('', `**R60:** ${archive.r60.applicable ? 'aktiv' : 'nicht aktiv'}; ${archive.r60.note}`);
  }
  return lines;
}

/**
 * The closing Markdown section of a folio; empty when it has nothing archived.
 * @param {any} data folio JSON
 * @param {string} folioId short folio id, e.g. "f5v"
 * @returns {string[]}
 */
export function folioArchiveLines(data, folioId) {
  const archive = buildFolioArchive(data, folioId);
  return archive ? archiveLines(data, archive) : [];
}
