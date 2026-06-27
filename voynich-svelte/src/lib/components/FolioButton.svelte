<script>
  import { folioSlug } from '$lib/eva-utils.js';
  import Button from './Button.svelte';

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

<Button href={'/folio/' + folioSlug(folio)} variant="ghost" size="sm" {mono}>
  {@render children()}
</Button>