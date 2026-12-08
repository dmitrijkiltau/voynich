<script>
  import PageFooter from '$lib/components/PageFooter.svelte';
  import ArchiveNav from '$lib/components/ArchiveNav.svelte';
  import ArchiveNotice from '$lib/components/ArchiveNotice.svelte';

  /**
   * Full-viewport shell for app-like pages (translator, folio register): a
   * compact sticky bar with the page title and optional actions replaces the
   * large centered PageHeader, and the tool area fills the remaining viewport.
   *
   * The bar's height is exposed as `--tool-bar-h` so sticky elements inside the
   * tool can offset themselves below it.
   *
   * @type {{
   *   title: string,
   *   subtitle?: string,
   *   actions?: import('svelte').Snippet,
   *   footerSubtitle?: string,
   *   children?: import('svelte').Snippet,
   * }}
   */
  let { title, subtitle = '', actions, footerSubtitle = '', children } = $props();

  let barHeight = $state(0);
</script>

<div class="tool-shell" style:--tool-bar-h="{barHeight}px">
  <div class="tool-sticky" bind:offsetHeight={barHeight}>
    <ArchiveNav dark sticky={false} />
    <header class="tool-bar">
    <div class="tool-bar-title">
      <h1>{title}</h1>
      {#if subtitle}<span class="tool-bar-subtitle">{subtitle}</span>{/if}
    </div>
    {#if actions}
      <div class="tool-bar-actions">
        {@render actions()}
      </div>
    {/if}
    </header>
  </div>

  <main class="tool-main">
    <ArchiveNotice dark />
    {@render children?.()}
  </main>

  <PageFooter subtitle={footerSubtitle} />
</div>

<style>
  /* Both properties inherit, so every scroll area inside the tool (lists, side panels) gets a thin dark scrollbar. */
  .tool-shell {
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--dark-text) 22%, transparent) transparent;
  }

  /* Archive bar (archived pages only) and title bar stick together; --tool-bar-h covers both. */
  .tool-sticky {
    position: sticky;
    top: var(--nav-h);
    z-index: var(--z-sidebar);
  }

  .tool-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .5rem 1rem;
    padding: .6rem 2.5rem;
    background: var(--dark-surface);
    border-bottom: 1px solid var(--dark-border);
    color: var(--dark-text);

    @media (max-width: 1200px) { padding-inline: 1.8rem; }
    @media (max-width: 480px) { padding-inline: 1rem; }
  }

  .tool-bar-title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .2rem .9rem;
    min-width: 0;

    & h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 400;
      white-space: nowrap;
      line-height: 1.2;
      color: var(--dark-text);
    }
  }

  .tool-bar-subtitle {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--dark-text-dim);
  }

  /* Beside the title while there is room, otherwise a full-width row below it
     (never a narrow column squeezed next to the title). */
  .tool-bar-actions {
    flex: 1 1 24rem;
    justify-content: flex-end;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .4rem;
  }

  .tool-main {
    display: flex;
    flex-direction: column;
    min-height: calc(100dvh - var(--nav-h) - var(--tool-bar-h, 0px));
    background: var(--dark-bg);
  }
</style>
