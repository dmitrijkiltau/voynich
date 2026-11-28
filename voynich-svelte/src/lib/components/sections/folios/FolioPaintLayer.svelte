<script>
  import { paintMaskUrl, paintArea } from './paint.utils.js';

  /**
   * Paint measure lying on the folio scan, inside the viewer's pan layer (all lengths
   * are image pixels): a sheet that pales the scan, the image points counted as paint
   * on top of it, and a frame around the measured page. The counted points stay above
   * the text layers, so render this layer before them.
   *
   * @type {{
   *   folioId: string,
   *   frame: import('./paint.utils.js').Frame,
   *   imageSize: { width: number, height: number },
   *   opacity?: number,
   * }}
   */
  let { folioId = '', frame, imageSize, opacity = 80 } = $props();

  const area = $derived(paintArea(frame, imageSize));
</script>

<div
  class="paint-layer"
  style:width="{imageSize.width}px"
  style:height="{imageSize.height}px"
  style:--sheet-opacity="{opacity}%"
>
  <div class="pl-sheet"></div>
  <!-- Frame and mask share the measured page. -->
  <div class="pl-area" style:left="{area.left}px" style:top="{area.top}px" style:width="{area.width}px" style:height="{area.height}px">
    <img src={paintMaskUrl(folioId)} alt="" draggable="false" />
  </div>
</div>

<style>
  .paint-layer {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
  }

  .pl-sheet {
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, var(--parch) var(--sheet-opacity), transparent);
  }

  .pl-area {
    position: absolute;
    z-index: var(--z-base);
    /* Counter-scaled: the frame keeps its width at any zoom. */
    outline: calc(2px / var(--zoom)) dashed var(--red);

    & img {
      display: block;
      width: 100%;
      height: 100%;
      max-width: none;
      /* Zoomed in, every measured point stays a sharp square. */
      image-rendering: pixelated;
    }
  }
</style>
