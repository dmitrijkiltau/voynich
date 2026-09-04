<script>
  let { id = crypto.randomUUID(), trigger, children, class: className = '', hover = false, clickToggle = false, theme = 'light' } = $props();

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

  export function show() {
    if (!popoverEl) return;
    cancelHide();
    position();
    popoverEl.showPopover();
  }

  export function hide() {
    cancelHide();
    popoverEl?.hidePopover();
  }

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let hideTimer;

  function cancelHide() {
    clearTimeout(hideTimer);
    hideTimer = undefined;
  }

  /** Grace period so moving the pointer from the trigger to the content doesn't close it mid-hop. */
  function scheduleHide() {
    cancelHide();
    hideTimer = setTimeout(() => popoverEl?.hidePopover(), 200);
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
  onmouseleave={scheduleHide}
  onclick={clickToggle ? show : undefined}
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
  role="presentation"
  class="popover-content"
  class:popover-content--dark={theme === 'dark'}
  ontoggle={onToggle}
  onmouseenter={hover ? cancelHide : undefined}
  onmouseleave={hover ? scheduleHide : undefined}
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
    font-size: var(--text-xs);
    text-align: start;
    color: var(--ink);
    background: var(--parch);
    border: 1px solid var(--border);
    padding: .6rem .8rem;
    max-width: 22rem;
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

  .popover-content--dark {
    color: var(--dark-text-dim);
    background: var(--dark-bg);
    border-color: var(--dark-border);
    box-shadow: 0 4px 20px color-mix(in srgb, var(--ink) 45%, transparent);
  }
</style>
