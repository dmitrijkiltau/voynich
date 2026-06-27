<script>
  import { RULES } from '$lib';
  import { contextPanel } from '$lib/context-panel.svelte.js';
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
    if (!$page.url.pathname.startsWith('/grammatik') && rule) {
      e.preventDefault();
      contextPanel.openRule(rule);
    }
  }
</script>

<Button href={'/grammatik#' + id} variant="filled" tone="danger" size="sm" mono onclick={handleClick}>
  {@render children()}
</Button>