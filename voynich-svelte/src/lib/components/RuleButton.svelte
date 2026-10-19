<script>
  import { RULES } from '$lib';
  import { ruleCards } from '$lib/rule-cards.svelte.js';
  import { page } from '$app/stores';
  import Button from './Button.svelte';
  import { link } from '$lib/i18n/locale.svelte.js';
  import { canonicalize } from '$lib/i18n/link.js';
  import Popover from './Popover.svelte';
  import RuleDetail from './RuleDetail.svelte';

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
  // Canonical (English, unprefixed) path, so the checks hold on /de/… routes too.
  const path = $derived(canonicalize($page.url.pathname));
  const isFolioRoute = $derived(path.startsWith('/folio/'));
  const href = $derived(link('/grammar/' + id));

  /** @type {Popover | undefined} */
  let popoverRef = $state();

  /**
   * @param {{ preventDefault: () => void; }} e
   */
  function handleClick(e) {
    if (path.startsWith('/grammar') || !rule) return;
    e.preventDefault();
    if (isFolioRoute) ruleCards.open(rule);
  }
</script>

{#if rule}
  <Popover hover={true} clickToggle={!isFolioRoute} bind:this={popoverRef}>
    {#snippet trigger()}
      <Button {href} variant="filled" tone="danger" mono onclick={handleClick} class="btn--rule">
        {@render children()}
      </Button>
    {/snippet}
    {#if isFolioRoute}
      <span class="rule-popover-focus">{@html rule.focus}</span>
      {#if note}
        <span class="rule-popover-note">{note}</span>
      {/if}
    {:else}
      <RuleDetail {rule} standalone={false} onNavigate={() => popoverRef?.hide()} />
    {/if}
  </Popover>
{:else}
  <Button {href} variant="filled" tone="danger" mono class="btn--rule">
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