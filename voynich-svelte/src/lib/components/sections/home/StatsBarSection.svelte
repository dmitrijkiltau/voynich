<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { STATS } from '$lib';
  import { statsBarContent } from './stats-bar.content.js';

  const C = $derived(statsBarContent(getLocale()));
</script>

<section class="section stats-bar" id="zahlen">
  <h2>{C.title}</h2>

  <div class="kpi-grid">
    {#each C.kpis as kpi (kpi.href + kpi.label)}
      <a href={kpi.href} class="kpi-card">
        <span class="kpi-value">{typeof kpi.value === 'function' ? kpi.value(STATS) : kpi.value}</span>
        <span class="kpi-label">{kpi.label}</span>
        <span class="kpi-meta" title={kpi.metaTitle?.(STATS) ?? ''}>
          {typeof kpi.meta === 'function' ? kpi.meta(STATS) : kpi.meta}
        </span>
      </a>
    {/each}
  </div>
</section>

<style>
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;

    @media (max-width: 768px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  .kpi-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .25rem;
    padding: 1.2rem .8rem;
    background: var(--parch-l);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    text-decoration: none;
    transition: all var(--t-norm);
    will-change: transform, box-shadow;

    &:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-md);
      border-color: var(--gold);
    }

    & .kpi-value {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: var(--text-2xl);
      color: var(--red);
      line-height: 1;
    }

    & .kpi-label {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .08em;
      color: var(--ink-l);
    }

    & .kpi-meta {
      font-family: var(--font-serif);
      font-size: var(--text-xs);
      color: var(--ink-f);
      line-height: 1.4;
      text-align: center;
    }
  }
</style>
