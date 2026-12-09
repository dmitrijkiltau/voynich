/**
 * Non-destructive image filters of the folio viewer, for reading faded ink,
 * erased writing and show-through. The scan is never changed: the filter is
 * rendered by the browser as one SVG filter (see ImageFilter.svelte).
 *
 * Pipeline order: channel, blur, local contrast, levels, gamma, invert.
 *
 * @typedef {'color' | 'gray' | 'red' | 'green' | 'blue'} FilterChannel
 * @typedef {{
 *   channel: FilterChannel,
 *   invert: boolean,
 *   mirror: boolean,
 *   smooth: number,
 *   detail: number,
 *   radius: number,
 *   black: number,
 *   white: number,
 *   gamma: number,
 * }} FilterSettings
 * @typedef {{ key: 'smooth' | 'detail' | 'radius' | 'black' | 'white' | 'gamma', min: number, max: number, step: number, unit: string, scale: number }} FilterSlider
 */

/** @type {FilterSettings} */
export const FILTER_DEFAULTS = {
  channel: 'color',
  invert: false,
  mirror: false,
  smooth: 0,
  detail: 0,
  radius: 15,
  black: 0,
  white: 1,
  gamma: 1,
};

/** @type {FilterChannel[]} */
export const FILTER_CHANNELS = ['color', 'gray', 'red', 'green', 'blue'];

/**
 * Slider ranges. `scale` converts the stored value into the displayed one,
 * `unit` is appended to it. Blur and radius are in image pixels.
 * @type {FilterSlider[]}
 */
export const FILTER_SLIDERS = [
  { key: 'smooth', min: 0, max: 6, step: 0.5, unit: ' px', scale: 1 },
  { key: 'detail', min: 0, max: 8, step: 0.5, unit: '×', scale: 1 },
  { key: 'radius', min: 3, max: 60, step: 1, unit: ' px', scale: 1 },
  { key: 'black', min: 0, max: 0.95, step: 0.01, unit: '%', scale: 100 },
  { key: 'white', min: 0.05, max: 1, step: 0.01, unit: '%', scale: 100 },
  { key: 'gamma', min: 0.3, max: 3, step: 0.05, unit: '', scale: 1 },
];

/** Smallest distance between black and white point, so the levels stay invertible. */
export const MIN_LEVEL_GAP = 0.03;

/**
 * Starting points, each a set of changes against the defaults.
 * - `ink`: the blue channel holds most contrast of iron-gall ink on parchment;
 *   local contrast removes stains and shading.
 * - `showthrough`: the same, mirrored, to read ink of the reverse side.
 * @type {{ id: string, values: Partial<FilterSettings> }[]}
 */
export const FILTER_PRESETS = [
  { id: 'negative', values: { invert: true } },
  { id: 'gray', values: { channel: 'gray', black: 0.3, white: 0.85 } },
  { id: 'ink', values: { channel: 'blue', smooth: 1.5, detail: 3, radius: 15, black: 0.35, white: 0.75 } },
  { id: 'showthrough', values: { channel: 'blue', smooth: 2, detail: 4, radius: 18, black: 0.4, white: 0.7, mirror: true } },
];

/**
 * Rows of the channel matrix (feColorMatrix, 5 values per output channel).
 * Gray uses Rec. 709 luminance.
 * @type {Record<Exclude<FilterChannel, 'color'>, [number, number, number]>}
 */
export const CHANNEL_WEIGHTS = {
  gray: [0.2126, 0.7152, 0.0722],
  red: [1, 0, 0],
  green: [0, 1, 0],
  blue: [0, 0, 1],
};
