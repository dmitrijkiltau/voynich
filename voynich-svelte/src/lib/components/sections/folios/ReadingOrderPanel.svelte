<script>
  import Button from '$lib/components/Button.svelte';
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import { bifolioContent } from './bifolio.content.js';
  import { READING_DIRECTION, READING_SOURCES } from './reading-order.data.js';

  /**
   * @typedef {import('./reading-order.data.js').ReadingOrder} ReadingOrder
   * @typedef {import('./reading-order.data.js').ReadingEvidence} ReadingEvidence
   * @typedef {import('./reading-order.data.js').EvidenceRow} EvidenceRow
   */

  /**
   * How to read the manuscript, scoped to one bifolio: page-order models that
   * cover its quire, physical evidence touching its leaves, and line direction.
   *
   * @type {{
   *   orders: ReadingOrder[],
   *   activeId: string,
   *   evidence: EvidenceRow[],
   *   onselect: (id: string) => void,
   *   onshow: (row: EvidenceRow) => void,
   * }}
   */
  let { orders, activeId, evidence, onselect, onshow } = $props();

  const locale = $derived(getLocale());
  const C = $derived(bifolioContent(locale));

  /** @param {ReadingEvidence} item */
  function evidenceLabel(item) {
    return (item.pages ?? []).join(' | ');
  }
</script>

{#snippet sources(/** @type {string[]} */ keys)}
  <span class="sources">
    {#each keys as key (key)}
      {@const src = READING_SOURCES[key]}
      {#if src}
        <a href={src.url} target="_blank" rel="noopener noreferrer" title="{src.title} — {src.venue}">{src.label} ↗</a>
      {/if}
    {/each}
  </span>
{/snippet}

{#snippet status(/** @type {keyof typeof C.status} */ value)}
  <span class="status status--{value}">{C.status[value]}</span>
{/snippet}

<section class="reading-panel">
  <h2 class="lbl-xs section-title">{C.sections.models}</h2>
  <ul class="cards">
    {#each orders as order (order.id)}
      {@const active = order.id === activeId}
      <li class="card" class:card--active={active}>
        <div class="card-head">
          <h3 class="card-title">{pick(order.label, locale)}</h3>
          {@render status(order.status)}
        </div>
        <p class="card-text">{pick(order.summary, locale)}</p>
        {#if order.critique}
          <p class="card-text card-text--critique"><strong>{C.critique}:</strong> {pick(order.critique, locale)}</p>
        {/if}
        <div class="card-foot">
          {@render sources(order.sources)}
          {#if !active}
            <Button variant="ghost" size="xs" onclick={() => onselect(order.id)}>{C.useOrder}</Button>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
</section>

{#if evidence.length}
  <section class="reading-panel">
    <h2 class="lbl-xs section-title">{C.sections.evidence}</h2>
    <ul class="evidence">
      {#each evidence as row, i (i)}
        <li class="evidence-item">
          <span class="evidence-kind">{C.evidence.kinds[row.item.kind]}</span>
          {#if row.item.pages}
            <span class="evidence-pages">{evidenceLabel(row.item)}</span>
          {/if}
          <span class="evidence-text">{pick(row.item.text, locale)}</span>
          <span class="evidence-foot">
            {@render sources([row.item.source])}
            {#if row.orderId}
              <Button variant="ghost" size="xs" onclick={() => onshow(row)}>{C.evidence.show}</Button>
            {/if}
          </span>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<section class="reading-panel">
  <h2 class="lbl-xs section-title">{C.sections.direction}</h2>
  <ul class="cards">
    {#each READING_DIRECTION as theory (theory.id)}
      <li class="card">
        <div class="card-head">
          <h3 class="card-title">{pick(theory.label, locale)}</h3>
          {@render status(theory.status)}
        </div>
        <p class="card-text">{pick(theory.summary, locale)}</p>
        <div class="card-foot">{@render sources(theory.sources)}</div>
      </li>
    {/each}
  </ul>
</section>

<style>
  .reading-panel {
    grid-column: 1 / -1;
    color: var(--dark-text);
  }

  .section-title {
    letter-spacing: .2em;
    margin: 0 0 .75rem;
    padding-bottom: .35rem;
    border-bottom: 1px solid var(--dark-border);
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .card {
    display: flex;
    flex-direction: column;
    gap: .5rem;
    padding: .9rem 1rem;
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-md);
    transition: border-color var(--t-fast);

    &.card--active {
      border-color: color-mix(in srgb, var(--gold) 70%, transparent);
      box-shadow: inset 3px 0 0 var(--gold);
    }
  }

  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: .75rem;
  }

  .card-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--text-base);
    font-weight: 600;
  }

  .card-text {
    margin: 0;
    font-size: var(--text-sm);
    line-height: 1.55;
    color: var(--dark-text-dim);

    &.card-text--critique { font-style: italic; }

    & strong { color: var(--dark-text); font-style: normal; }
  }

  .card-foot, .evidence-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: .5rem;
    margin-top: auto;

    & :global(.btn) {
      color: var(--dark-text-dim);
      border-color: color-mix(in srgb, var(--gold) 45%, transparent);

      &:hover { color: white; background: color-mix(in srgb, var(--gold) 20%, transparent); }
    }
  }

  .sources {
    display: flex;
    flex-wrap: wrap;
    gap: .25rem .75rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);

    & a {
      color: var(--dark-text-dim);
      text-decoration: none;
      border-bottom: 1px dotted var(--dark-text-mid);

      &:hover { color: var(--dark-text); }
    }
  }

  .status {
    flex-shrink: 0;
    padding: 1px 6px;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    text-transform: uppercase;
    letter-spacing: .06em;
    color: var(--dark-text-dim);
    border: 1px solid var(--dark-border);

    &.status--established, &.status--consensus {
      color: var(--dark-text);
      background: color-mix(in srgb, var(--green) 45%, transparent);
    }

    &.status--hypothesis { background: color-mix(in srgb, var(--gold) 25%, transparent); }
    &.status--contested  { background: color-mix(in srgb, var(--red) 35%, transparent); }
    &.status--preprint   { border-style: dashed; }
  }

  .evidence {
    display: flex;
    flex-direction: column;
    gap: .75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .evidence-item {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: .25rem .75rem;
    padding-bottom: .75rem;
    border-bottom: 1px solid color-mix(in srgb, var(--dark-border) 60%, transparent);

    &:last-child { border-bottom: none; padding-bottom: 0; }
  }

  .evidence-kind {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--gold);
    white-space: nowrap;
  }

  .evidence-pages {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    font-weight: 600;
  }

  .evidence-text {
    grid-column: 1 / -1;
    font-size: var(--text-sm);
    line-height: 1.5;
    color: var(--dark-text-dim);
  }

  .evidence-foot { grid-column: 1 / -1; }
</style>
