<script>
  import { RULES } from '$lib';
  import { contextPanel } from '$lib/context-panel.svelte.js';
  import { page } from '$app/stores';
  import Button from './Button.svelte';

  /**
   * @type {{
   *   id: string,
   *   size?: 'sm' | 'md',
   *   mono?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    id,
    size = 'sm',
    mono = false,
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

<Button href={'/grammatik#' + id} variant="red" {size} {mono} onclick={handleClick}>
  {@render children()}
</Button>
