<script>
  /** @type {{
   *   navItems?: Array<{id: string, label: string}>,
   *   activeSection?: string,
   *   onNavigate?: (id: string) => void,
   *   stackOffset?: number
   * }} */
  let {
    navItems = [],
    activeSection = $bindable(''),
    onNavigate = (/** @type {string} */ _id) => {},
    stackOffset = 0,
  } = $props();

  import Button from '#lib/components/Button.svelte';
  import { goto } from '$app/navigation';

  /** @type {HTMLElement|null} */
  let navEl = $state(null);

  function getStickyOffset() {
    const sectionNavH = navEl?.offsetHeight ?? 0;
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 52;
    return navH + stackOffset + sectionNavH;
  }

  $effect(() => {
    if (navItems.length < 2) return;

    const topOffset = getStickyOffset();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            activeSection = entry.target.id;
          }
        }
      },
      { threshold: 0.2, rootMargin: `-${topOffset}px 0px -55% 0px` }
    );

    for (const item of navItems) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  });

  /** @param {string} id */
  function handleNav(id) {
    const el = document.getElementById(id);
    if (!el) return;

    const offset = getStickyOffset();
    const rect = el.getBoundingClientRect();

    window.scrollTo({
      top: window.scrollY + rect.top - offset,
      behavior: 'smooth',
    });

    goto('#' + id, { shallow: true });
    onNavigate(id);
    activeSection = id;
  }
</script>

{#if navItems.length > 1}
  <nav class="section-nav" bind:this={navEl}>
    <div class="section-nav-inner">
      {#each navItems as item (item.id)}
        <Button
          variant="ghost"
          size="xs"
          active={activeSection === item.id}
          tone="primary"
          onclick={() => handleNav(item.id)}
        >
          {item.label}
        </Button>
      {/each}
    </div>
  </nav>
{/if}

<style>
  .section-nav {
    position: sticky;
    top: calc(var(--nav-h, 52px) + var(--archive-nav-h, 0px));
    z-index: var(--z-sticky);
    background: var(--parch);
    background-image:
      radial-gradient(ellipse at 30% 10%, color-mix(in srgb, var(--gold) 7%, transparent) 0%, transparent 60%),
      radial-gradient(ellipse at 0% 85%, color-mix(in srgb, var(--gold) 5%, transparent) 0%, transparent 55%);
    border-bottom: 1px solid var(--border);
    margin-bottom: 2.5rem;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar { height: 2px; }
    &::-webkit-scrollbar-thumb { background: var(--parch-dk); }
  }

  .section-nav-inner {
    display: flex;
    gap: .15rem;
    padding: .35rem .8rem;
    max-width: var(--content-max, 860px);
    margin: 0 auto;
    justify-content: center;

    & :global(.btn) {
      flex-shrink: 0;
      padding: .4rem .7rem;
      letter-spacing: .08em;
      white-space: nowrap;
    }
  }

  @media (max-width: 640px) {
    .section-nav-inner {
      justify-content: flex-start;
      padding: .35rem .6rem;
    }
  }

  @media print {
    .section-nav { display: none !important; }
  }
</style>
