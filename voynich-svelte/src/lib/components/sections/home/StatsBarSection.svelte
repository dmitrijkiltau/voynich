<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { STATS } from '$lib';
  import StatGrid from '$lib/components/StatGrid.svelte';
  import { statsBarContent } from './stats-bar.content.js';

  const C = $derived(statsBarContent(getLocale()));

  const items = $derived(C.kpis.map(kpi => ({
    value: typeof kpi.value === 'function' ? kpi.value(STATS) : kpi.value,
    label: kpi.label,
    sub: typeof kpi.meta === 'function' ? kpi.meta(STATS) : kpi.meta,
    title: kpi.metaTitle?.(STATS) ?? '',
    href: kpi.href,
  })));
</script>

<section class="section stats-bar" id="zahlen" aria-label={C.title}>
  <StatGrid {items} />
</section>

<style>
  .stats-bar {
    margin-inline: calc(-1 * (max(0px, (100vw - 1200px) / 2) + 2.5rem));
    padding: 3rem calc(max(0px, (100vw - 1200px) / 2) + 2.5rem);
    background: var(--parch-l);
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);

    @media (max-width: 1200px) {
      margin-inline: -1.8rem;
      padding-inline: 1.8rem;
    }

    @media (max-width: 768px) {
      margin-inline: -1rem;
      padding-inline: 1rem;
    }
  }
</style>
