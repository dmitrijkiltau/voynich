<script>
  import Section from "./Section.svelte";

  let { kicker, title, subtitle, children } = $props();
</script>

<Section class="page-header">
  {#if kicker}
    <div class="lbl-xs kicker">{kicker}</div>
  {/if}
  <h1>{title}</h1>
  {#if subtitle}
    <p class="subtitle">{subtitle}</p>
  {/if}
  {@render children?.()}
</Section>

<style>
  :global(.page-header) {
    text-align: center;
    padding: 6rem 0;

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
      font-family: var(--font-ui);
      font-size: var(--text-base);
      color: var(--ink-l);
    }
  }
</style>
