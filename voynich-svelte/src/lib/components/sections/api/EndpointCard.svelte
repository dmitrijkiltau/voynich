<script>
	import { untrack } from 'svelte';
	import { STATS } from '$lib';
	import Chip from '$lib/components/Chip.svelte';
	import Button from '$lib/components/Button.svelte';
	import ApiCodeBlock from './ApiCodeBlock.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import { endpointCardContent } from './endpoint-card.content.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { SvelteURLSearchParams } from 'svelte/reactivity';

	const C = $derived(endpointCardContent(getLocale()));

	/** @type {{
	 *   endpoint: import('./api.data.js').ApiEndpoint,
	 *   badgeVariant: 'default' | 'red' | 'blue' | 'green' | 'gold',
	 *   badgeLabel: string,
	 * }} */
	let { endpoint, badgeVariant, badgeLabel } = $props();

	let values = $state(
		untrack(() => Object.fromEntries((endpoint.params ?? []).map((p) => [p.name, p.default !== undefined ? String(p.default) : ''])))
	);
	let trying = $state(false);
	let result = $state(/** @type {{ status: number, ok: boolean, body: string } | null} */ (null));
	let tryError = $state('');

	const missingRequired = $derived(
		(endpoint.params ?? []).some((p) => p.required && !String(values[p.name] ?? '').trim())
	);

	function buildUrl() {
		let path = endpoint.path;
		const query = new SvelteURLSearchParams();
		for (const p of endpoint.params ?? []) {
			const raw = String(values[p.name] ?? '').trim();
			if (!raw) continue;
			if (p.in === 'path') {
				path = path.replace(`:${p.name}`, encodeURIComponent(raw));
			} else {
				query.set(p.name, raw);
			}
		}
		const qs = query.toString();
		return qs ? `${path}?${qs}` : path;
	}

	const previewUrl = $derived(buildUrl());

	async function runTry() {
		if (missingRequired || trying) return;
		trying = true;
		tryError = '';
		result = null;
		try {
			const res = await fetch(previewUrl);
			const text = await res.text();
			let body = text;
			try {
				body = JSON.stringify(JSON.parse(text), null, 2);
			} catch { /* not JSON, show as-is */ }
			result = { status: res.status, ok: res.ok, body };
		} catch {
			tryError = C.tryError;
		} finally {
			trying = false;
		}
	}
</script>

<article class="endpoint" id={endpoint.id}>
	<div class="endpoint-grid">
		<header class="endpoint-head">
			<span class="http-method" class:method-get={endpoint.method === 'GET'} class:method-post={endpoint.method === 'POST'}>{endpoint.method}</span>
			<h3 class="endpoint-path">{endpoint.path}</h3>
			<Chip variant={badgeVariant}>{badgeLabel}</Chip>
		</header>

		<div class="endpoint-main">
			<p class="endpoint-desc">{@html endpoint.descHtml}</p>

			{#if endpoint.responseExample}
				<h4 class="ep-h">{C.responseHeading}</h4>
				<ApiCodeBlock code={JSON.stringify({ version: STATS.version, ...endpoint.responseExample }, null, 2)} />
			{/if}

			{#if endpoint.params?.length}
				<h4 class="ep-h">{C.paramsHeading}</h4>
				<DataTable class="def-table">
					<thead><tr><th>{C.paramsTable.param}</th><th>{C.paramsTable.type}</th><th>{C.paramsTable.default}</th><th>{C.paramsTable.desc}</th></tr></thead>
					<tbody>
						{#each endpoint.params as p (p.name)}
							<tr>
								<td><code>{p.in === 'path' ? `:${p.name}` : p.name}</code></td>
								<td>{p.type}{p.required ? ` ${C.paramsTable.required}` : ''}</td>
								<td>{p.default !== undefined ? `${p.default}` : '—'}</td>
								<td>{p.desc}</td>
							</tr>
						{/each}
					</tbody>
				</DataTable>
			{/if}
		</div>

		<aside class="endpoint-aside">
			{#if endpoint.examples?.length}
				<h4 class="ep-h">{C.examplesHeading}</h4>
				<div class="examples">
					{#each endpoint.examples as ex (ex.label)}
						<div class="example">
							<strong>{ex.label}</strong>
							<ApiCodeBlock code={ex.code} lang="bash" />
						</div>
					{/each}
				</div>
			{/if}

			<h4 class="ep-h">{C.tryHeading}</h4>
			<div class="try-it">
				{#if endpoint.params?.length}
					<div class="try-fields">
						{#each endpoint.params as p (p.name)}
							<label class="try-field">
								<span class="lbl-xs try-label">{p.in === 'path' ? `:${p.name}` : p.name}{p.required ? ' *' : ''}</span>
								{#if p.type === 'boolean'}
									<select class="try-input" bind:value={values[p.name]}>
										<option value="">—</option>
										<option value="true">true</option>
										<option value="false">false</option>
									</select>
								{:else if p.type === 'number'}
									<input class="try-input" type="number" min={p.min} max={p.max} placeholder={p.placeholder ?? ''} bind:value={values[p.name]} />
								{:else}
									<input class="try-input" type="text" placeholder={p.placeholder ?? ''} bind:value={values[p.name]} />
								{/if}
							</label>
						{/each}
					</div>
				{/if}

				<div class="try-actions">
					<Button variant="filled" tone="primary" onclick={runTry} disabled={trying || missingRequired}>
						{trying ? C.tryRunning : C.tryButton}
					</Button>
					<code class="try-url">{previewUrl}</code>
				</div>

				{#if missingRequired}
					<p class="try-hint">{C.tryHint}</p>
				{/if}

				{#if tryError}
					<p class="try-error">{tryError}</p>
				{/if}

				{#if result}
					<div class="try-result">
						<span class="status-badge" class:status-ok={result.ok} class:status-err={!result.ok}>{result.status}</span>
						<ApiCodeBlock code={result.body} />
					</div>
				{/if}
			</div>
		</aside>
	</div>
</article>

<style>
	.endpoint {
		scroll-margin-top: 1.5rem;
	}

	.endpoint-grid {
		display: grid;
		grid-template-columns: minmax(0, 40rem) minmax(0, 40rem);
		grid-template-areas:
			'head .'
			'main aside';
		column-gap: 2.5rem;
		row-gap: 1rem;
		align-items: start;

		@media (max-width: 1200px) {
			grid-template-columns: 1fr;
			grid-template-areas:
				'head'
				'main'
				'aside';
		}
	}

	.endpoint-main {
		grid-area: main;
		min-width: 0;
	}

	.endpoint-aside {
		grid-area: aside;
		min-width: 0;
		position: sticky;
		top: calc(var(--nav-h) + 1.5rem);

		& > .ep-h:first-child {
			margin-top: 0;
		}

		@media (max-width: 1200px) {
			position: static;
			margin-top: 1rem;
		}
	}

	.endpoint-head {
		grid-area: head;
		display: flex;
		align-items: center;
		gap: .8rem;
		flex-wrap: wrap;
		margin-bottom: 1rem;

		& .http-method {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			font-weight: 700;
			letter-spacing: .05em;
			display: inline-block;
			flex-shrink: 0;
			padding: .2rem .6rem;
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius-sm);
			background: var(--parch-l);
			color: var(--ink-l);
		}

		& .http-method.method-get {
			background: var(--method-get-bg);
			color: var(--method-get-text);
			border-color: var(--method-get-border);
		}

		& .http-method.method-post {
			background: var(--method-post-bg);
			color: var(--method-post-text);
			border-color: var(--method-post-border);
		}

		& .endpoint-path {
			font-family: var(--font-mono);
			font-size: var(--text-lg);
			font-weight: 400;
			color: var(--ink);
			margin: 0;
			word-break: break-word;
		}
	}

	.endpoint-desc {
		font-size: var(--text-sm);
		color: var(--ink-l);
		line-height: 1.75;
		margin-bottom: 0;
	}

	.examples {
		display: flex;
		flex-direction: column;
		gap: .8rem;

		& .example {
			font-size: var(--text-xs);
			color: var(--ink-l);
			line-height: 1.7;

			& strong {
				display: block;
				margin-bottom: .25rem;
				font-family: var(--font-mono);
			}
		}
	}

	/* ── Live-Test panel ────────────────────────────── */

	.try-it {
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-lg);
		background: var(--glass-sm);
		padding: .8rem;
	}

	.try-fields {
		display: flex;
		flex-wrap: wrap;
		gap: .7rem;
		margin-bottom: .8rem;
	}

	.try-field {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.try-label {
		font-family: var(--font-mono);
		letter-spacing: .04em;
		color: var(--ink-f);
	}

	.try-input {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: var(--glass-lg);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		padding: .28rem .5rem;
		min-width: 9rem;
		outline: none;

		&:focus {
			border-color: var(--gold);
			background: var(--glass-xl);
		}
	}

	.try-actions {
		display: flex;
		align-items: center;
		gap: .7rem;
		flex-wrap: wrap;
	}

	.try-url {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		overflow-wrap: anywhere;
	}

	.try-hint {
		font-size: var(--text-xs);
		color: var(--gold);
		margin-top: .5rem;
	}

	.try-error {
		font-size: var(--text-xs);
		color: var(--red);
		margin-top: .5rem;
	}

	.try-result {
		margin-top: .8rem;
		display: flex;
		flex-direction: column;
		gap: .4rem;
		align-items: flex-start;
	}

	.status-badge {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 700;
		padding: .1rem .5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}

	.status-ok {
		color: var(--green);
		border-color: color-mix(in srgb, var(--green) 40%, transparent);
		background: color-mix(in srgb, var(--green) 8%, transparent);
	}

	.status-err {
		color: var(--red);
		border-color: color-mix(in srgb, var(--red) 40%, transparent);
		background: color-mix(in srgb, var(--red) 8%, transparent);
	}

	.try-result :global(.code-block-wrapper) {
		width: 100%;
	}
</style>
