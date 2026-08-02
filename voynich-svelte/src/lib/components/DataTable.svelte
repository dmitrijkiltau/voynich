<script>
	/** @type {{ class?: string, children: import('svelte').Snippet }} */
	let { class: cls = '', children } = $props();
</script>

<div class="table-wrap">
	<table class="dt {cls}">
		{@render children()}
	</table>
</div>
