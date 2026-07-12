<script>
  import { RULES } from '$lib';
  import { contextPanel } from '$lib/context-panel.svelte.js';
  import { ruleCards } from '$lib/rule-cards.svelte.js';
  import { page } from '$app/stores';
  import Button from './Button.svelte';
  import Popover from './Popover.svelte';

  /**
   * @type {{
   *   id: string,
   *   note?: string,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    id,
    note = '',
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

{#if rule}
  <Popover hover={true}>
    {#snippet trigger()}
      <Button href={'/grammatik#' + id} variant="filled" tone="danger" size="sm" mono onclick={handleClick} class="btn--rule">
        {@render children()}
      </Button>
    {/snippet}
    <span class="rule-popover-focus">{@html rule.focus}</span>
    {#if note}
      <span class="rule-popover-note">{note}</span>
    {/if}
  </Popover>
{:else}
  <Button href={'/grammatik#' + id} variant="filled" tone="danger" size="sm" mono class="btn--rule">
    {@render children()}
  </Button>
{/if}

<style>
  :global(.btn--rule) {
    width: 2.3rem;
  }

  .rule-popover-focus {
    display: block;
    font-weight: 600;
    line-height: 1.4;
  }

  .rule-popover-note {
    display: block;
    margin-top: .3rem;
    font-size: var(--text-xs);
    color: var(--ink-f);
    font-style: italic;
    line-height: 1.4;
  }
</style>