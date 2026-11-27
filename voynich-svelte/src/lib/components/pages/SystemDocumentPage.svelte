<script>
  import DocumentShell from '$lib/components/DocumentShell.svelte';
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { docChrome } from '$lib/components/sections/decipherment/doc.chrome.js';

  /**
   * @type {{ data: {
   *   version: string,
   *   date: string,
   *   foliosAll: string | number,
   *   intro: string,
   *   html: string,
   *   toc: Array<{ id: string, label: string }>,
   * } }}
   */
  let { data } = $props();

  const L = $derived(docChrome(getLocale()));
</script>

<DocumentShell
  title={L.title}
  version={data.version}
  meta={[L.subtitle(data.version, data.date), L.languages(data.foliosAll)]}
  tocTitle={L.toc}
  toc={data.toc}
  footer={[`${L.title} · Version ${data.version} · ${data.date}`]}
  note={L.docNote}
>
  <p>{data.intro}</p>
  <!-- Rendered from the same Markdown the export serves. -->
  {@html data.html}
</DocumentShell>
