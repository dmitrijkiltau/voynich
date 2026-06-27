<script>
  import Button from './Button.svelte';

  /**
   * @type {{
   *   eva: string,
   *   variant?: 'default' | 'blue' | 'green' | 'gold' | 'red' | 'ghost',
   *   size?: 'sm' | 'md',
   *   mono?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    eva,
    variant = 'default',
    size = 'sm',
    mono = false,
    children,
  } = $props();
</script>

<Button href={'/lexikon/' + encodeURIComponent(eva)} {variant} {size} {mono}>
  {@render children()}
</Button>