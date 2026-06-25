<script>
  import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import PageFooter from '$lib/components/PageFooter.svelte';

  /** @type {{
   *   navItems?: Array<{id:string,label:string}>,
   *   activeSection?: string,
   *   menuOpen?: boolean,
   *   stats?: any,
   *   onNavigate?: (id:string) => void,
   *   headerKicker?: string,
   *   headerTitle?: string,
   *   headerSubtitle?: string,
   *   headerChildren?: import('svelte').Snippet,
   *   footerSubtitle?: string,
   *   footerDisclaimer?: string,
   *   children?: import('svelte').Snippet,
   * }} */
  let {
    navItems = [],
    activeSection = $bindable(''),
    menuOpen = $bindable(false),
    stats = {},
    onNavigate = (/** @type {string} */ id) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      activeSection = id;
      menuOpen = false;
    },
    headerKicker = '',
    headerTitle = '',
    headerSubtitle = '',
    headerChildren,
    footerSubtitle = '',
    footerDisclaimer = '',
    children,
  } = $props();
</script>

<div class="app-shell">
  <DashboardSidebar
    bind:activeId={activeSection}
    bind:menuOpen
    {navItems}
    {stats}
    {onNavigate}
  />

  <main class="main-content">
    <PageHeader
      kicker={headerKicker}
      title={headerTitle}
      subtitle={headerSubtitle}
    >
      {@render headerChildren?.()}
    </PageHeader>

    {@render children?.()}

    <PageFooter subtitle={footerSubtitle} disclaimer={footerDisclaimer} />
  </main>
</div>
