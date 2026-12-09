<script>
  import { CHANNEL_WEIGHTS } from './image-filter.data.js';

  /**
   * The SVG filter behind the viewer's image filters. The viewer points the
   * scan's CSS `filter` at `#{id}`. Lengths are in image pixels, because the
   * filter runs on the unscaled image before the viewer zooms it.
   *
   * @type {{ id: string, settings: import('./image-filter.data.js').FilterSettings }}
   */
  let { id, settings } = $props();

  const weights = $derived(settings.channel === 'color' ? null : CHANNEL_WEIGHTS[settings.channel]);
  const channelMatrix = $derived(
    weights ? [0, 1, 2].map(() => `${weights[0]} ${weights[1]} ${weights[2]} 0 0`).join(' ') + ' 0 0 0 1 0' : ''
  );

  /** Name of the result the next stage reads, so local contrast can use it twice. */
  const base = $derived(settings.smooth > 0 ? 'smoothed' : weights ? 'channel' : 'SourceGraphic');
  const slope = $derived(1 / (settings.white - settings.black));
  const intercept = $derived(-settings.black * slope);
  const levels = $derived(settings.black > 0 || settings.white < 1);
  const toning = $derived(settings.gamma !== 1 || settings.invert);
  const exponent = $derived(1 / settings.gamma);
  const amplitude = $derived(settings.invert ? -1 : 1);
  const offset = $derived(settings.invert ? 1 : 0);
</script>

<svg class="filter-defs" width="0" height="0" aria-hidden="true" focusable="false">
  <filter {id} x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
    {#if weights}
      <feColorMatrix in="SourceGraphic" type="matrix" values={channelMatrix} result="channel" />
    {/if}
    {#if settings.smooth > 0}
      <feGaussianBlur in={weights ? 'channel' : 'SourceGraphic'} stdDeviation={settings.smooth} edgeMode="duplicate" result="smoothed" />
    {/if}
    {#if settings.detail > 0}
      <feGaussianBlur in={base} stdDeviation={settings.radius} edgeMode="duplicate" result="background" />
      <feComposite in={base} in2="background" operator="arithmetic" k1="0" k2={1 + settings.detail} k3={-settings.detail} k4="0" />
    {/if}
    {#if levels}
      <feComponentTransfer>
        <feFuncR type="linear" {slope} {intercept} />
        <feFuncG type="linear" {slope} {intercept} />
        <feFuncB type="linear" {slope} {intercept} />
      </feComponentTransfer>
    {/if}
    {#if toning}
      <feComponentTransfer>
        <feFuncR type="gamma" {amplitude} {exponent} {offset} />
        <feFuncG type="gamma" {amplitude} {exponent} {offset} />
        <feFuncB type="gamma" {amplitude} {exponent} {offset} />
      </feComponentTransfer>
    {/if}
    {#if !weights && settings.smooth <= 0 && settings.detail <= 0 && !levels && !toning}
      <feOffset dx="0" dy="0" />
    {/if}
  </filter>
</svg>

<style>
  .filter-defs {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
    pointer-events: none;
  }
</style>
