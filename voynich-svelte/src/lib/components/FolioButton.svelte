<script>
  import { folioSlug } from '$lib/eva-utils.js';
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

<Button href={link('/folio/' + folioSlug(folio))} variant="ghost" {mono}>
  {@render children()}
</Button>