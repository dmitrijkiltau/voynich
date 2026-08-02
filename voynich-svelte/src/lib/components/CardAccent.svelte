<script>
  /**
   * Accent card with colored left border and optional heading.
   *
   * Variants: 'red' (default), 'gold', 'green' — controls border + heading color.
   *
   * @typedef {Object} Props
   * @property {string} [title] - Optional heading text
   * @property {'red'|'gold'|'green'} [variant='red'] - Accent color
   * @property {string} [class] - Additional CSS classes
   * @property {'sm'|'md'|'lg'} [titleSize='md'] - Optional title size
   * @property {import('svelte').Snippet} [children]
   */
  let { title = '', variant = 'red', class: className = '', titleSize = 'md', children } = $props();
</script>

<div class="card-accent {className}" data-variant={variant} data-title-size={titleSize}>
  {#if title}
    <h3>{title}</h3>
  {/if}
  {@render children?.()}
</div>

<style>
  .card-accent {
    padding: 1rem 1.2rem;
    background: var(--parch-l);
    border-left: 3px solid var(--red);
    border-radius: 0 var(--radius-md) var(--radius-md) 0;

    &[data-variant='gold'] { border-left-color: var(--gold); }
    &[data-variant='green'] { border-left-color: var(--green); }

    & h3 {
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-weight: 400;
      color: var(--red);
      margin: 0 0 .35rem;
    }

    &[data-title-size='sm'] h3 { font-size: var(--text-base); }
    &[data-title-size='md'] h3 { font-size: var(--text-lg); }
    &[data-title-size='lg'] h3 { font-size: var(--text-xl); }

    &[data-variant='gold'] h3 { color: var(--gold); }
    &[data-variant='green'] h3 { color: var(--green); }

    & :global(p) {
      font-family: var(--font-serif);
      font-size: var(--text-xs);
      color: var(--ink);
      line-height: 1.55;
      margin: 0;
    }
  }
</style>
