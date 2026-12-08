<script>
  import { page } from '$app/state';

  /**
   * Print-friendly frame of a long document page: title block, table of contents,
   * body and footer. Used by the system document and the archive system document.
   * Tables in the body are styled here, so bodies rendered from Markdown look the
   * same as hand-written ones.
   *
   * @type {{
   *   title: string,
   *   version: string,
   *   meta: string[],
   *   tocTitle: string,
   *   toc: Array<{ id: string, label: string }>,
   *   footer: string[],
   *   note: string,
   *   top?: import('svelte').Snippet,
   *   children: import('svelte').Snippet,
   * }}
   */
  let { title, version, meta, tocTitle, toc, footer, note, top, children } = $props();

  $effect(() => {
    if (page.url.hash === '#print') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.print();
        });
      });
    }
  });
</script>

<svelte:head>
  <title>{title} v{version}</title>
</svelte:head>

{@render top?.()}

<div class="doc">
  <header class="doc-header">
    <h1>{title}</h1>
    {#each meta as line (line)}
      <p class="doc-meta">{line}</p>
    {/each}
  </header>

  <!-- ── TOC ── -->
  <nav class="toc hidden-print">
    <h2>{tocTitle}</h2>
    <ol>
      {#each toc as item (item.id)}
        <li><a href="#{item.id}">{item.label}</a></li>
      {/each}
    </ol>
  </nav>

  {@render children()}

  <!-- ── Footer ── -->
  <footer class="doc-footer">
    {#each footer as line (line)}
      <p>{line}</p>
    {/each}
    <p class="note"><em>{note}</em></p>
  </footer>
</div>

<style>
  .doc {
    max-width: var(--content-max);
    margin: 0 auto;
    padding: 2rem 2rem 4rem;

    /* ── Tables (body content is not scoped to this component) ── */
    & :global(table) {
      border-collapse: collapse;
      width: 100%;
      margin: .8rem 0;
      font-size: var(--text-xs);
      font-family: var(--font-serif);
    }

    & :global(th) {
      background: var(--parch-d);
      color: var(--ink-l);
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .07em;
      padding: .4em .7em;
      border: 1px solid var(--parch-dk);
      text-align: left;
    }

    & :global(td) {
      padding: .35em .7em;
      border: 1px solid var(--parch-dk);
      vertical-align: top;
    }

    /* Row labels stay readable; on narrow screens the table scrolls instead (.table-wrap). */
    & :global(td:first-child) { min-width: 9rem; }

    & :global(tr:nth-child(even) td) {
      background: var(--tint-xs);
    }
  }

  /* ── Header ── */
  .doc-header {
    text-align: center;
    margin-bottom: 2.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 2px solid var(--red);

    & h1 {
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      font-weight: 400;
      color: var(--red);
      margin: 0 0 .5rem;
    }
  }

  .doc-meta {
    font-size: var(--text-xs);
    color: var(--ink-f);
    margin: .15rem 0;
  }

  /* ── TOC ── */
  .toc {
    margin-bottom: 2.5rem;
    padding: 1.2rem 1.5rem;
    background: var(--parch-d);
    border: 1px solid var(--parch-dk);

    & h2 {
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 400;
      margin: 0 0 .6rem;
      color: var(--ink);
    }

    & ol {
      columns: 2;
      column-gap: 2rem;
      margin: 0;
      padding-left: 1.2rem;
      font-size: var(--text-xs);
      line-height: 1.8;
    }

    & a {
      color: var(--ink-l);
      text-decoration: none;

      &:hover {
        color: var(--red);
        text-decoration: underline;
      }
    }
  }

  /* ── Footer ── */
  .doc-footer {
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--parch-dk);
    text-align: center;
    font-size: var(--text-xs);
    color: var(--ink-f);
    line-height: 1.7;

    & p { margin: .2rem 0; }
  }

  .note { color: var(--ink-l); }

  /* ── Print ── */
  @media print {
    .doc {
      padding: 0;
      max-width: 100%;

      & :global(table) { font-size: var(--text-xs); }
      & :global(:is(th, td)) { padding: .25em .5em; }
    }

    .toc { display: none !important; }
  }
</style>
