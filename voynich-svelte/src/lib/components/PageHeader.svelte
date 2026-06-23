<script>
  let { kicker, title, subtitle, children } = $props();
</script>

<header class="page-header">
  <div class="lbl-xs kicker">{kicker}</div>
  <h1>{title}</h1>
  <p class="subtitle">{subtitle}</p>
  {@render children?.()}
</header>

<style>
  .page-header {
    text-align: center;
    padding: 4rem 0 1.5rem;
    margin-bottom: 2rem;
    border-bottom: 1.5px solid var(--border);

    & .kicker {
      letter-spacing: .22em;
      margin-bottom: .9rem;
    }

    & h1 {
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      font-weight: 400;
      line-height: 1.2;
      margin-bottom: .45rem;
      color: var(--red);
    }

    & .subtitle {
      font-family: var(--font-display);
      font-style: italic;
      font-size: var(--text-md);
      color: var(--ink-l);
    }
  }
</style>
