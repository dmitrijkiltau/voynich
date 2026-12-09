import { FILTER_DEFAULTS, FILTER_PRESETS, MIN_LEVEL_GAP } from './image-filter.data.js';

/**
 * State of the image filter of one viewer. It lives as long as the viewer, so
 * the settings stay while the reader pages through folios.
 *
 * @typedef {import('./image-filter.data.js').FilterSettings} FilterSettings
 */

/** @param {FilterSettings} s */
function isNeutral(s) {
  const d = FILTER_DEFAULTS;
  return s.channel === d.channel && s.smooth === d.smooth && s.detail === d.detail
    && s.black === d.black && s.white === d.white && s.gamma === d.gamma && !s.invert;
}

export function createImageFilter() {
  let settings = $state(/** @type {FilterSettings} */ ({ ...FILTER_DEFAULTS }));

  /** True when the pixels are unchanged; mirroring alone does not count, it is geometry. */
  const neutral = $derived(isNeutral(settings));
  const changed = $derived(!neutral || settings.mirror);

  /**
   * @template {keyof FilterSettings} K
   * @param {K} key
   * @param {FilterSettings[K]} value
   */
  function set(key, value) {
    const next = { ...settings, [key]: value };
    // The black point stays below the white point whichever slider moved.
    if (key === 'black') next.black = Math.min(/** @type {number} */ (value), next.white - MIN_LEVEL_GAP);
    if (key === 'white') next.white = Math.max(/** @type {number} */ (value), next.black + MIN_LEVEL_GAP);
    settings = next;
  }

  /** @param {keyof FilterSettings & ('invert' | 'mirror')} key */
  function toggle(key) {
    set(key, !settings[key]);
  }

  /** @param {string} id */
  function applyPreset(id) {
    const preset = FILTER_PRESETS.find(p => p.id === id);
    if (preset) settings = { ...FILTER_DEFAULTS, ...preset.values };
  }

  function reset() {
    settings = { ...FILTER_DEFAULTS };
  }

  return {
    get settings() { return settings; },
    get neutral() { return neutral; },
    get changed() { return changed; },
    set,
    toggle,
    applyPreset,
    reset,
  };
}
