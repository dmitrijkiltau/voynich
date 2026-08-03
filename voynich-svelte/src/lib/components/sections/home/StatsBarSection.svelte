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

<section class="section stats-bar" id="zahlen">
  <h2>{C.title}</h2>

  <StatGrid {items} />
</section>
