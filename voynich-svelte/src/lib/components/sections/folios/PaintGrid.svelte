<script>
  import { PAINT_COLORS, formatShare } from './paint.utils.js';
  import { getLocale } from '$lib/i18n/locale.svelte.js';

  /**
   * Paint measure of a page: one table per colour, laid out like the measured grid
   * and shaded by the share of paint in each cell.
   * @type {{
   *   paint: import('./paint.utils.js').Paint,
   *   colorLabels: Record<import('./paint.utils.js').PaintColor, string>,
   * }}
   */
  let { paint, colorLabels } = $props();
</script>

<div class="paint-grid">
  {#each PAINT_COLORS as color (color)}
    <table class="paint paint--{color}">
      <caption>{colorLabels[color]}: {formatShare(paint.share[color], getLocale())}</caption>
      <tbody>
        {#each paint.grid[color] as row, i (i)}
          <tr>
            {#each row as share, j (j)}
              <!-- Square root, so that small shares stay visible. -->
              <td style:--level="{Math.sqrt(share) * 100}%">{formatShare(share, getLocale())}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  {/each}
</div>

<style>
  .paint-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 15rem));
    gap: 1rem 1.5rem;

    & .paint {
      /* A fixed layout needs a set width: it keeps the three grid columns equal. */
      width: 100%;
      table-layout: fixed;
      border-collapse: separate;
      border-spacing: .125rem;
      font-family: var(--font-mono);
      font-size: var(--text-2xs);

      &.paint--green { --tone: var(--green); }
      &.paint--blue  { --tone: var(--blue); }
      &.paint--red   { --tone: var(--red); }

      & caption {
        padding-bottom: .25rem;
        text-align: left;
        font-size: var(--text-mono);
        color: var(--dark-text);
      }

      & td {
        padding: .5rem .25rem;
        text-align: center;
        color: var(--dark-text);
        border: 1px solid var(--dark-border);
        border-radius: var(--radius-sm);
        /* The tones are dark inks: lifted towards white to stand out on the dark surface. */
        background: color-mix(in srgb, color-mix(in srgb, var(--tone) 80%, white) var(--level), transparent);
      }
    }
  }
</style>
