<script>
  /**
   * Renders drawing strokes as SVG exactly over the folio scan. Pointer input is
   * handled at the viewer-canvas level (see FolioImageViewer), so drawing also
   * works when a stroke starts outside the image.
   *
   * @type {{
   *   store: any,
   *   imageEl: HTMLImageElement | null,
   *   hoverPt: [number, number] | null,
   * }}
   */
  let {
    store,
    imageEl = null,
    hoverPt = null,
  } = $props();

  const naturalWidth = $derived(imageEl?.naturalWidth ?? 0);
  const naturalHeight = $derived(imageEl?.naturalHeight ?? 0);

  /** @param {any} stroke @returns {string} */
  function pathData(stroke) {
    const pts = stroke.points;
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]} l 0.01 0`;
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i += 1) {
      d += ` L ${pts[i][0]} ${pts[i][1]}`;
    }
    return d;
  }
</script>

<svg
  class="drawing-layer"
  width={naturalWidth}
  height={naturalHeight}
  aria-hidden="true"
>
  {#if store.visible}
    {#each store.strokes as stroke (stroke.id)}
      <path
        class="stroke stroke--{stroke.tool} stroke--{stroke.color}"
        d={pathData(stroke)}
        style="stroke-width: {stroke.width}"
      />
    {/each}
    {#if store.activeStroke && store.activeStroke.points.length > 0}
      <path
        class="stroke stroke--{store.activeStroke.tool} stroke--{store.activeStroke.color}"
        d={pathData(store.activeStroke)}
        style="stroke-width: {store.activeStroke.width}"
      />
    {/if}
  {/if}
  {#if hoverPt}
    <circle
      class="cursor-preview cursor-preview--{store.tool}{store.tool !== 'eraser' ? ' cursor-preview--' + store.color : ''}"
      cx={hoverPt[0]}
      cy={hoverPt[1]}
      r={store.width / 2}
    />
  {/if}
</svg>

<style>
  .drawing-layer {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
    overflow: visible;
  }

  .stroke {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;

    &.stroke--pen { stroke-opacity: .95; }
    &.stroke--highlighter { stroke-opacity: .35; }

    &.stroke--red   { stroke: color-mix(in srgb, var(--red)   55%, white); }
    &.stroke--blue  { stroke: color-mix(in srgb, var(--blue)  60%, white); }
    &.stroke--green { stroke: color-mix(in srgb, var(--green) 60%, white); }
    &.stroke--gold  { stroke: color-mix(in srgb, var(--gold)  70%, white); }
    &.stroke--parch { stroke: var(--parch-l); }
  }

  .cursor-preview {
    fill: none;
    stroke-width: 1.5;
    pointer-events: none;

    &.cursor-preview--highlighter {
      fill: color-mix(in srgb, var(--dark-text) 10%, transparent);
    }

    &.cursor-preview--eraser {
      stroke: color-mix(in srgb, var(--dark-text) 70%, transparent);
      stroke-dasharray: 3 3;
      fill: color-mix(in srgb, var(--dark-text) 6%, transparent);
    }

    &.cursor-preview--red   { stroke: color-mix(in srgb, var(--red)   55%, white); }
    &.cursor-preview--blue  { stroke: color-mix(in srgb, var(--blue)  60%, white); }
    &.cursor-preview--green { stroke: color-mix(in srgb, var(--green) 60%, white); }
    &.cursor-preview--gold  { stroke: color-mix(in srgb, var(--gold)  70%, white); }
    &.cursor-preview--parch { stroke: var(--parch-l); }
  }
</style>
