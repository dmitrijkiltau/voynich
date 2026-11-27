<script>
  import { archivedFolioPath } from '$lib/eva-utils.js';
  import Button from './Button.svelte';
  import { link } from '$lib/i18n/locale.svelte.js';

  /**
   * @type {{
   *   folio: string,
   *   mono?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    folio,
    mono = true,
    children,
  } = $props();
</script>

<!-- Used by the rule details of the archived model: the folio opens with its archive on. -->
<Button href={link(archivedFolioPath(folio))} variant="ghost" {mono}>
  {@render children()}
</Button>