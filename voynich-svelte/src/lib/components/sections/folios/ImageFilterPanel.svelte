<script>
  import { FILTER_CHANNELS, FILTER_PRESETS, FILTER_SLIDERS } from './image-filter.data.js';
  import { tt } from '$lib/i18n/locale.svelte.js';

  /**
   * Controls of the image filter: presets, channel, invert and mirror, sliders.
   * A set of rows below the scan, in the same style as the drawing toolbar.
   *
   * @type {{ filter: ReturnType<typeof import('./image-filter.svelte.js').createImageFilter>, onClose: () => void }}
   */
  let { filter, onClose } = $props();

  const settings = $derived(filter.settings);

  /** @param {import('./image-filter.data.js').FilterSlider} slider */
  function display(slider) {
    const value = settings[slider.key] * slider.scale;
    return `${Number(value.toFixed(2))}${slider.unit}`;
  }
</script>

<div class="filter-panel" role="group" aria-label={tt('filter.panel')}>
  <div class="fp-row" role="group" aria-label={tt('filter.presets')}>
    {#each FILTER_PRESETS as preset (preset.id)}
      <button type="button" class="fp-chip" title={tt(`filter.preset.${preset.id}.tip`)} onclick={() => filter.applyPreset(preset.id)}>
        {tt(`filter.preset.${preset.id}`)}
      </button>
    {/each}
    <button type="button" class="fp-chip fp-chip--plain" disabled={!filter.changed} onclick={() => filter.reset()}>
      {tt('filter.reset')}
    </button>
    <button type="button" class="fp-chip fp-chip--plain fp-close" title={tt('filter.close')} aria-label={tt('filter.close')} onclick={onClose}>×</button>
  </div>

  <div class="fp-row">
    <div class="fp-segment" role="group" aria-label={tt('filter.channel')}>
      {#each FILTER_CHANNELS as channel (channel)}
        <button
          type="button"
          class="fp-chip"
          class:fp-chip--on={settings.channel === channel}
          aria-pressed={settings.channel === channel}
          onclick={() => filter.set('channel', channel)}
        >{tt(`filter.channel.${channel}`)}</button>
      {/each}
    </div>
    <button
      type="button"
      class="fp-chip"
      class:fp-chip--on={settings.invert}
      aria-pressed={settings.invert}
      title={tt('filter.invert.tip')}
      onclick={() => filter.toggle('invert')}
    >{tt('filter.invert')}</button>
    <button
      type="button"
      class="fp-chip"
      class:fp-chip--on={settings.mirror}
      aria-pressed={settings.mirror}
      title={tt('filter.mirror.tip')}
      onclick={() => filter.toggle('mirror')}
    >{tt('filter.mirror')}</button>
  </div>

  <div class="fp-sliders">
    {#each FILTER_SLIDERS as slider (slider.key)}
      <label class="fp-slider">
        <span class="fp-label">{tt(`filter.${slider.key}`)}</span>
        <input
          type="range"
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={settings[slider.key]}
          oninput={e => filter.set(slider.key, e.currentTarget.valueAsNumber)}
        />
        <output class="fp-value">{display(slider)}</output>
      </label>
    {/each}
  </div>
</div>

<style>
  .filter-panel {
    display: flex;
    flex-direction: column;
    gap: .4rem;
    max-height: min(16rem, 40svh);
    overflow-y: auto;
    padding: .4rem .5rem;
    background: color-mix(in srgb, var(--dark-bg) 85%, transparent);
    border: 1px solid var(--dark-border);
  }

  .fp-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .35rem;
  }

  .fp-segment {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
  }

  .fp-chip {
    padding: 2px 8px;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
    background: color-mix(in srgb, var(--dark-surface) 70%, transparent);
    border: 1px solid color-mix(in srgb, var(--dark-text) 12%, transparent);
    cursor: pointer;
    transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

    &:hover:not(:disabled) {
      background: color-mix(in srgb, var(--dark-text) 15%, transparent);
      color: white;
      border-color: color-mix(in srgb, var(--dark-text) 25%, transparent);
    }

    &:disabled { opacity: .5; cursor: default; }

    &.fp-chip--on {
      color: white;
      background: color-mix(in srgb, var(--gold) 28%, transparent);
      border-color: color-mix(in srgb, var(--gold) 60%, white);
    }

    &.fp-chip--plain { background: transparent; }

    /* Touch: the chip stays small, its tap area reaches past it. */
    @media (pointer: coarse) {
      position: relative;
      padding: .35rem .6rem;

      &::after {
        content: '';
        position: absolute;
        inset: -.3rem -.15rem;
      }
    }
  }

  .fp-close {
    margin-inline-start: auto;
    line-height: 1;
  }

  .fp-sliders {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: .25rem .75rem;
  }

  .fp-slider {
    display: grid;
    grid-template-columns: 6rem minmax(0, 1fr) 4.5rem;
    align-items: center;
    gap: .5rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);

    & input[type='range'] {
      min-width: 0;
      height: 1.25rem;
      accent-color: var(--gold);
      cursor: pointer;

      @media (pointer: coarse) { height: 2.5rem; }
    }
  }

  .fp-label { overflow-wrap: break-word; }

  .fp-value {
    text-align: end;
    color: var(--dark-text-mid);
  }

  @media (max-width: 480px) {
    .fp-slider { grid-template-columns: 5.5rem minmax(0, 1fr) 4rem; }
    .fp-sliders { grid-template-columns: minmax(0, 1fr); }
  }
</style>
