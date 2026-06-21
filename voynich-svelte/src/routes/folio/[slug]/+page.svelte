<script>
  import FolioDetail from '$lib/components/sections/folios/FolioDetail.svelte';
  import PageNav from '$lib/components/PageNav.svelte';
  import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import { STATS } from '$lib';
  import PageFooter from '$lib/components/PageFooter.svelte';

  let { data } = $props();

  let activeSection = $state('');
  let menuOpen = $state(false);
</script>

<svelte:head>
  <title>Folio {data.folioId} · Voynich Mapping {STATS.version}</title>
  <meta name="description" content="Voynich-Manuskript Folio {data.folioId} — Transkription, Übersetzung und Analyse." />
</svelte:head>

<div class="app-shell">
  <DashboardSidebar
    bind:activeId={activeSection}
    bind:menuOpen
    stats={STATS}
  />

  <main class="main-content">
    <PageHeader
      kicker="Folio-Analyse"
      title="Folio {data.folioId}"
      subtitle="Voynich-Manuskript — Transkription, Übersetzung und ikonographische Analyse"
    />

    <FolioDetail folioData={data.folioData} folioId={data.folioId} />

    <PageNav prev={data.prev} next={data.next} />

    <PageFooter/>
  </main>
</div>

<style>
  .app-shell {
    display: grid;
    grid-template-columns: var(--sidebar-w) 1fr;
    min-height: 100dvh;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .main-content {
    min-width: 0;
    padding: 0 2.5rem 6rem;

    @media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
    @media (max-width: 768px)  { padding: 0 1rem 4rem; }
  }

  @media print {
    .app-shell { display: block; }
    .main-content { padding: 0; }
  }
</style>
