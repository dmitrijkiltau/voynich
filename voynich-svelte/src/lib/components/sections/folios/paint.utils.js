/** Display helpers for the paint measure (`imageAnalysis.paint` of a folio). */

/**
 * @typedef {'green' | 'blue' | 'red'} PaintColor
 * @typedef {{
 *   share: Record<PaintColor, number>,
 *   grid: Record<PaintColor, number[][]>,
 *   imageSha256: string,
 * }} Paint share of the measured image part per colour, in total and per grid cell (rows top to bottom)
 */

export const PAINT_COLORS = /** @type {PaintColor[]} */ (['green', 'blue', 'red']);

/**
 * A share as a percentage in the locale's notation; a share too small to show reads "<0.1%".
 * @param {number} share 0 to 1
 * @param {'en' | 'de'} locale
 */
export function formatShare(share, locale) {
  const format = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  return share > 0 && share < 0.001 ? `<${format.format(0.001)}` : format.format(share);
}
