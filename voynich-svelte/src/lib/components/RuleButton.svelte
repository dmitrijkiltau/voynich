<script>
  import { RULES } from '$lib';
  import { contextPanel } from '$lib/context-panel.svelte.js';
  import { ruleCards } from '$lib/rule-cards.svelte.js';
  import { page } from '$app/stores';
  import Button from './Button.svelte';

  /**
   * @type {{
   *   id: string,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    id,
    children,
  } = $props();

  const rule = $derived(RULES.find(r => r.id === id));

  /**
   * @param {{ preventDefault: () => void; }} e
   */
  function handleClick(e) {
    if ($page.url.pathname.startsWith('/grammatik') || !rule) return;
    e.preventDefault();
    if ($page.url.pathname.startsWith('/folio/')) ruleCards.open(rule);
    else contextPanel.openRule(rule);
  }
</script>

<Button href={'/grammatik#' + id} variant="filled" tone="danger" size="sm" mono onclick={handleClick} class="btn--rule">
  {@render children()}
</Button>

<style>
  :global(.btn--rule) {
    width: 2.3rem;
  }
</style>