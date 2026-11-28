/** Display helpers for the paint measure (`imageAnalysis.paint` of a folio). */

import { folioImageName } from './folio.data.js';

/**
 * @typedef {'green' | 'blue' | 'red'} PaintColor
 * @typedef {[number, number, number, number]} Frame left, top, right, bottom of the page as shares of the photograph
 * @typedef {{
 *   frame: Frame,
 *   share: Record<PaintColor, number>,
 *   grid: Record<PaintColor, number[][]>,
 *   imageSha256: string,
 * }} Paint share of the measured page per colour, in total and per grid cell (rows top to bottom)
 */

export const PAINT_COLORS = /** @type {PaintColor[]} */ (['green', 'blue', 'red']);

/**
 * The measured page in the pixels of its image, truncated the way the measurement crops.
 * @param {Frame} frame
 * @param {{ width: number, height: number }} size
 */
export function paintArea(frame, { width, height }) {
  const [left, top, right, bottom] = frame.map((share, i) => Math.trunc(share * (i % 2 ? height : width)));
  return { left, top, width: right - left, height: bottom - top };
}

/**
 * Mask of the counted image points, written by scripts/image_analysis/write_paint_masks.py.
 * @param {string} folioId e.g. "f16v"
 */
export function paintMaskUrl(folioId) {
  return `/folios/paint/${folioImageName(folioId)}.png`;
}

/**
 * A share as a percentage in the locale's notation; a share too small to show reads "<0.1%".
 * @param {number} share 0 to 1
 * @param {'en' | 'de'} locale
 */
export function formatShare(share, locale) {
  const format = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  return share > 0 && share < 0.001 ? `<${format.format(0.001)}` : format.format(share);
}
