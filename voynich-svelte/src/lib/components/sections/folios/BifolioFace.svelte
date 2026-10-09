<script>
  import { SvelteSet } from 'svelte/reactivity';
  import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
  import { bifolioContent } from './bifolio.content.js';

  /**
   * @typedef {import('./bifolio.data.js').PageRef} PageRef
   * @typedef {import('./bifolio.server.js').BifolioPageMeta} BifolioPageMeta
   */

  /**
   * One side of a leaf (or both sides of an opening that share a foldout scan):
   * its scan(s) plus a caption linking each page to its folio view.
   *
   * @type {{
   *   pages: PageRef[],
   *   align?: 'start' | 'end' | 'center',
   *   context?: boolean,
   *   meta?: Record<string, BifolioPageMeta>,
   *   onactivate?: () => void,
   *   activateLabel?: string,
   * }}
   */
  let {
    pages,
    align = 'center',
    context = false,
    meta = {},
    onactivate,
    activateLabel = '',
  } = $props();

  const C = $derived(bifolioContent(getLocale()));

  const images = $derived([...new Set(pages.map(p => p.image).filter(Boolean))]);
  const lost = $derived(pages.every(p => !p.image));

  const loaded = new SvelteSet();
  const failed = new SvelteSet();

  /** @param {BifolioPageMeta | undefined} m */
  function metaLabel(m) {
    if (!m) return '';
    return [m.languageClass && tt('folioDetail.currier', { class: m.languageClass }), m.writerHand != null && `Hand ${m.writerHand}`]
      .filter(Boolean)
      .join(' · ');
  }
</script>

{#snippet scans()}
  {#if lost}
    <span class="face-placeholder">{C.lostLeaf}</span>
  {:else}
    {#each images as image (image)}
      {#if failed.has(image)}
        <span class="face-placeholder">{C.imageMissing}</span>
      {:else}
        <img
          src="/folios/images/{image}.webp"
          alt={pages.map(p => p.id).join(', ')}
          loading="lazy"
          decoding="async"
          draggable="false"
          class:loaded={loaded.has(image)}
          onload={() => loaded.add(image)}
          onerror={() => failed.add(image)}
        />
      {/if}
    {/each}
  {/if}
{/snippet}

<figure class="face face--{align}" class:face--context={context}>
  {#if onactivate}
    <button type="button" class="face-images" aria-label={activateLabel} title={activateLabel} onclick={onactivate}>
      {@render scans()}
    </button>
  {:else}
    <div class="face-images">{@render scans()}</div>
  {/if}

  <figcaption class="face-caption">
    {#each pages as page (page.id)}
      <span class="caption-page">
        {#if page.slug}
          <a href={link('/folio/' + page.slug)}>{page.id}</a>
        {:else}
          <span class="caption-lost">{page.id}</span>
        {/if}
        {#if metaLabel(meta[page.id])}
          <span class="caption-meta">{metaLabel(meta[page.id])}</span>
        {/if}
      </span>
    {/each}
  </figcaption>
</figure>

<style>
  .face {
    --face-justify: center;

    display: grid;
    /* minmax(0, …): a plain 1fr row would grow to the scan's intrinsic height. */
    grid-template-rows: minmax(0, 1fr) auto;
    gap: .35rem;
    height: 100%;
    min-width: 0;
    margin: 0;
    transition: opacity var(--t-slow), filter var(--t-slow);

    &.face--start { --face-justify: flex-start; }
    &.face--end   { --face-justify: flex-end; }

    /* Scans of an opening meet at the gutter; their captions must not. */
    &.face--start .face-caption { padding-left: .75rem; }
    &.face--end .face-caption   { padding-right: .75rem; }

    /* Pages of neighbouring bifolios stay readable but recede. */
    &.face--context {
      opacity: .45;
      filter: grayscale(.6);

      &:hover, &:focus-within { opacity: .8; filter: none; }
    }
  }

  .face-images {
    display: flex;
    justify-content: var(--face-justify);
    align-items: stretch;
    min-width: 0;
    min-height: 0;
    height: 100%;
    overflow: hidden;
    padding: 0;
    font: inherit;
    color: inherit;
    background: none;
    border: none;

    &:is(button) {
      cursor: pointer;

      &:focus-visible {
        outline: 2px solid var(--gold);
        outline-offset: 2px;
      }
    }

    & img {
      flex: 0 1 auto;
      min-width: 0;
      height: 100%;
      max-width: 100%;
      object-fit: contain;
      box-shadow: var(--shadow-xl);
      opacity: 0;
      transition: opacity var(--t-slow);
      -webkit-user-drag: none;

      &.loaded { opacity: 1; }
    }
  }

  .face-placeholder {
    display: grid;
    place-items: center;
    flex: 1;
    max-width: 24rem;
    padding: 1rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
    border: 1px dashed var(--dark-border);
    background: color-mix(in srgb, var(--dark-text) 4%, transparent);
  }

  .face-caption {
    display: flex;
    flex-wrap: wrap;
    justify-content: var(--face-justify);
    gap: .15rem .75rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
  }

  .caption-page {
    display: inline-flex;
    gap: .4rem;
    align-items: baseline;

    & a {
      color: var(--dark-text);
      text-decoration: none;
      border-bottom: 1px solid color-mix(in srgb, var(--gold) 60%, transparent);

      &:hover { color: white; border-bottom-color: var(--gold); }
    }
  }

  .caption-lost { color: var(--dark-text-mid); text-decoration: line-through; }

  .caption-meta { color: var(--dark-text-mid); }
</style>
