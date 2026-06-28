<script>
  let { id = crypto.randomUUID(), trigger, children, class: className = '', hover = false } = $props();

  /** @type {HTMLElement | null} */
  let triggerEl = $state(null);
  /** @type {HTMLDivElement | null} */
  let popoverEl = $state(null);

  function position() {
    if (!triggerEl || !popoverEl) return;
    const tr = triggerEl.getBoundingClientRect();
    const pw = popoverEl.offsetWidth || 320;
    const pad = 8;
    let left = tr.left;
    if (left + pw > window.innerWidth - pad) left = window.innerWidth - pw - pad;
    if (left < pad) left = pad;
    popoverEl.style.top = `${tr.bottom + 4}px`;
    popoverEl.style.left = `${left}px`;
  }

  function show() {
    if (!popoverEl) return;
    position();
    popoverEl.showPopover();
  }

  function hide() {
    popoverEl?.hidePopover();
  }

  /** @param {ToggleEvent} e */
  function onToggle(e) {
    if (e.newState !== 'open') return;
    position();
  }
</script>

{#if hover}
<span
  bind:this={triggerEl}
  role="presentation"
  class="popover-trigger {className}"
  onmouseenter={show}
  onmouseleave={hide}
>
  {@render trigger()}
</span>
{:else}
<button
  bind:this={triggerEl}
  popovertarget={id}
  class="popover-trigger {className}"
>
  {@render trigger()}
</button>
{/if}

<div
  bind:this={popoverEl}
  popover="auto"
  {id}
  class="popover-content"
  ontoggle={onToggle}
>
  {@render children()}
</div>

<style>
  .popover-trigger {
    all: unset;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
  }

  .popover-content {
    font-family: var(--font-serif);
    font-size: var(--text-sm);
    text-align: start;
    color: var(--ink);
    background: var(--parch);
    border: 1px solid var(--border);
    padding: .6rem .8rem;
    max-width: 20rem;
    line-height: 1.5;
    box-shadow: var(--shadow-md);
    position: fixed;
    inset: unset;
    top: 0;
    left: 0;
    margin: 0;
  }

  .popover-content::backdrop {
    background: transparent;
  }
</style>
