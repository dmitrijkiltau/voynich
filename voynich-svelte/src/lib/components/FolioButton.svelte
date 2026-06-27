<script>
  import { folioSlug } from '$lib/eva-utils.js';
  import Button from './Button.svelte';

  /**
   * @type {{
   *   folio: string,
   *   variant?: 'default' | 'blue' | 'green' | 'gold' | 'red' | 'ghost',
   *   size?: 'sm' | 'md',
   *   mono?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    folio,
    variant = 'default',
    size = 'sm',
    mono = false,
    children,
  } = $props();
</script>

<Button href={'/folio/' + folioSlug(folio)} {variant} {size} {mono}>
  {@render children()}
</Button>
