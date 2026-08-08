<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import Section from '$lib/components/Section.svelte';
  import { manuscriptOverviewContent } from './manuscript-overview.content.js';

  const C = $derived(manuscriptOverviewContent(getLocale()));
</script>

<Section id="manuskript">
  <h2>{C.title}</h2>

  <div class="overview-grid">
    <p>{@html C.bodyHtml}</p>

    <dl class="facts-box">
      {#each C.facts as fact (fact.label)}
        <div class="fact-row">
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      {/each}
    </dl>
  </div>
</Section>

<style>
  .overview-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 2rem;
    align-items: start;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .overview-grid p {
    font-family: var(--font-serif);
    font-size: var(--text-base);
    color: var(--ink);
    line-height: 1.65;
    margin: 0;
  }

  .facts-box {
    display: flex;
    flex-direction: column;
    gap: .6rem;
    padding: 1.2rem 1.4rem;
    background: var(--parch-l);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    margin: 0;
  }

  .fact-row {
    display: flex;
    flex-direction: column;
    gap: .1rem;

    & + .fact-row {
      padding-top: .6rem;
      border-top: 1px dotted var(--parch-dk);
    }
  }

  dt {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--ink-l);
  }

  dd {
    font-family: var(--font-serif);
    font-size: var(--text-xs);
    color: var(--ink);
    margin: 0;
    line-height: 1.4;
  }
</style>
