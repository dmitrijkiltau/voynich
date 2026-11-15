<script>
  import SectionNav from '$lib/components/SectionNav.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import PageFooter from '$lib/components/PageFooter.svelte';
  import ArchiveNav from '$lib/components/ArchiveNav.svelte';
  import ArchiveNotice from '$lib/components/ArchiveNotice.svelte';

  /** @type {{
   *   navItems?: Array<{id:string,label:string}>,
   *   activeSection?: string,
   *   onNavigate?: (id:string) => void,
   *   headerKicker?: string,
   *   headerTitle?: string,
   *   headerSubtitle?: string,
   *   headerChildren?: import('svelte').Snippet,
   *   hero?: import('svelte').Snippet,
   *   footerSubtitle?: string,
   *   footerDisclaimer?: string,
   *   children?: import('svelte').Snippet,
   * }} */
  let {
    navItems = [],
    activeSection = $bindable(''),
    onNavigate = (/** @type {string} */ id) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      activeSection = id;
    },
    headerKicker = '',
    headerTitle = '',
    headerSubtitle = '',
    headerChildren,
    hero,
    footerSubtitle = '',
    footerDisclaimer = '',
    children,
  } = $props();

  let archiveNavHeight = $state(0);
</script>

<div class="app-shell no-sidebar" style:--archive-nav-h="{archiveNavHeight}px">
  <main class="main-content">
    <ArchiveNav bind:height={archiveNavHeight} />

    {#if hero}
      {@render hero()}
    {:else}
      <PageHeader
        kicker={headerKicker}
        title={headerTitle}
        subtitle={headerSubtitle}
      >
        {@render headerChildren?.()}
      </PageHeader>
    {/if}

    <SectionNav bind:activeSection {navItems} {onNavigate} stackOffset={archiveNavHeight} />

    <ArchiveNotice />

    {@render children?.()}

    <PageFooter subtitle={footerSubtitle} disclaimer={footerDisclaimer} />
  </main>
</div>
