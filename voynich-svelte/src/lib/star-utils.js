export const STAR_COUNT = 5;

/** @param {number} n */
export function toStars(n) {
  return '★'.repeat(Math.min(Math.max(Number(n ?? 0), 0), STAR_COUNT));
}

/** @param {number} n */
export function isConf5(n) {
  return Number(n) >= STAR_COUNT;
}

/** @param {number} n */
export function starRating(n) {
  const count = Math.min(Math.max(Number(n ?? 0), 0), STAR_COUNT);
  return `${count} von ${STAR_COUNT} Sternen (${toStars(n)}${'☆'.repeat(STAR_COUNT - count)})`;
}
