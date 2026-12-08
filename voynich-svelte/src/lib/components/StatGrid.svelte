<script>
  import StatCard from './StatCard.svelte';

  /**
   * Responsive grid of stat tiles — see StatCard.svelte for the tile shape.
   *
   * @typedef {{
   *   value: string|number,
   *   label: string,
   *   sub?: string,
   *   tone?: 'default' | 'light' | 'gold' | 'green' | 'red' | 'blue',
   *   valueClass?: string,
   *   small?: boolean,
   *   size?: 'md' | 'lg',
   *   dim?: boolean,
   *   href?: string,
   *   title?: string,
   * }} StatItem
   */

  /**
   * @type {{
   *   items: StatItem[],
   *   tone?: 'default' | 'light' | 'gold' | 'green' | 'red' | 'blue',
   *   compact?: boolean,
   *   columns?: number,
   *   small?: boolean,
   *   dark?: boolean,
   *   class?: string,
   * }}
   * `dark` renders every tile on a dark surface (StatCard's dark variant).
   */
  let { items, tone = 'default', compact = false, columns = 4, small = false, dark = false, class: className = '' } = $props();

  // Never reserve more grid columns than there are cells to fill — a fixed
  // column count on a group with fewer items leaves dead space or (in a
  // narrow container) squeezes every cell to fit phantom empty columns.
  const effectiveColumns = $derived(Math.max(1, Math.min(columns, items.length)));
</script>

<div class="stat-grid {className}" class:compact style="grid-template-columns: repeat({effectiveColumns}, 1fr)">
  {#each items as item, i (item.label + i)}
    <StatCard tone={item.tone ?? tone} small={item.small ?? small} {...item} {compact} {dark} />
  {/each}
</div>

<style>
  .stat-grid {
    display: grid;
    gap: 1.5rem;

    &.compact {
      gap: .6rem;
    }

    @media (max-width: 768px) {
      grid-template-columns: repeat(2, 1fr) !important;
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr !important;
      gap: .75rem;
    }
  }
</style>
