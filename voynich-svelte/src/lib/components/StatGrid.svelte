<script>
  /**
   * Responsive grid of KPI-style stat tiles — big display-font value over a small
   * smallcaps label, optional colored value class, optional link.
   *
   * @typedef {{ value: string|number, label: string, valueClass?: string, small?: boolean, href?: string, title?: string }} StatItem
   */

  /** @type {{ items: StatItem[], compact?: boolean }} */
  let { items, compact = false } = $props();
</script>

<div class="stat-grid" class:compact>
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

<style>
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;

    @media (max-width: 768px) { grid-template-columns: repeat(2, 1fr); }
    @media (max-width: 480px) { grid-template-columns: 1fr; }

    &.compact {
      grid-template-columns: repeat(auto-fit, minmax(5.5rem, 1fr));
      gap: .6rem;
    }
  }

  .stat-card {
    display: grid;
    place-items: center;
    gap: .25rem;
    padding: 1.2rem .8rem;
    background: var(--parch-d);
    border: 1px solid var(--border);
    border-top: 3px solid var(--red);
    text-decoration: none;
    transition: transform var(--t-norm), box-shadow var(--t-norm);

    &:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-md);
    }

    .compact & {
      padding: .7rem .5rem;
      border-top-width: 2px;
    }
  }

  .stat-value {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    color: var(--red);
    line-height: 1;

    &.stat-value--text {
      font-size: var(--text-xl);
      margin-top: .3rem;
    }
  }

  .stat-label {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--ink-l);
  }

  .val-ok { color: var(--green); }
  .val-no { color: var(--ink-f); }
  .val-partial { color: var(--gold); }
</style>
