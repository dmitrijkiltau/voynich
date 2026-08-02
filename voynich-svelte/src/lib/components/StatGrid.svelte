<script>
  /**
   * Responsive grid of stat tiles — big mono-font value over a small label.
   * Variants: "card" (KPI tiles with background+hover), "segmentation" (glass bg).
   *
   * @typedef {{ value: string|number, label: string, valueClass?: string, small?: boolean, href?: string, title?: string }} StatItem
   */

  /** @type {{ items: StatItem[], variant?: 'card'|'segmentation', compact?: boolean, columns?: number, class?: string }} */
  let { items, variant = 'segmentation', compact = false, columns = 4, class: className = '' } = $props();

  import StatCell from './StatCell.svelte';

  // Never reserve more grid columns than there are cells to fill — a fixed
  // column count on a group with fewer items leaves dead space or (in a
  // narrow container) squeezes every cell to fit phantom empty columns.
  const effectiveColumns = $derived(Math.max(1, Math.min(columns, items.length)));
</script>

{#if variant === 'card'}
  <div class="stat-grid {className}" class:compact>
    {#each items as item, i (item.label + i)}
      {#if item.href}
        <a href={item.href} class="stat-card" title={item.title}>
          <span class="stat-value {item.valueClass ?? ''}" class:stat-value--text={item.small}>{item.value}</span>
          <span class="stat-label">{item.label}</span>
        </a>
      {:else}
        <div class="stat-card" title={item.title}>
          <span class="stat-value {item.valueClass ?? ''}" class:stat-value--text={item.small}>{item.value}</span>
          <span class="stat-label">{item.label}</span>
        </div>
      {/if}
    {/each}
  </div>
{:else}
  <div class="stat-grid {className}" style="grid-template-columns: repeat({effectiveColumns}, 1fr)">
    {#each items as item, i (item.label + i)}
      <StatCell value={item.value} label={item.label} valueClass={item.valueClass} />
    {/each}
  </div>
{/if}

<style>
  .stat-grid {
    display: grid;
    gap: .4rem;
  }

  /* ── Card variant ────────────────────────────────────── */

  .stat-grid:not([style]) {
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;

    @media (max-width: 768px) { grid-template-columns: repeat(2, 1fr); }
    @media (max-width: 480px) { grid-template-columns: 1fr; }
  }

  .stat-grid.compact {
    grid-template-columns: repeat(auto-fit, minmax(5.5rem, 1fr));
    gap: .6rem;
  }

  .stat-card {
    display: grid;
    place-items: center;
    gap: .25rem;
    padding: 1.2rem .8rem;
    background: var(--parch-l);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    text-decoration: none;
    transition: transform var(--t-norm), box-shadow var(--t-norm);

    &:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-md);
      border-color: var(--gold);
    }

    .compact & {
      padding: .7rem .5rem;
      border-radius: var(--radius-md);
    }
  }

  .stat-value {
    font-family: var(--font-mono);
    font-size: var(--text-2xl);
    font-weight: 600;
    color: var(--red);
    line-height: 1;
    margin-bottom: -0.2em;

    &.stat-value--text {
      font-size: var(--text-xl);
    }
  }

  .stat-label {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--ink-l);
  }

  .val-ok     { color: var(--green); }
  .val-no     { color: var(--ink-f); }
  .val-partial { color: var(--gold); }
</style>
