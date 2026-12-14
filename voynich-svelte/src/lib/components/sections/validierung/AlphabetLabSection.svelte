<script>
	import { onMount } from 'svelte';
	import Section from '$lib/components/Section.svelte';
	import Button from '$lib/components/Button.svelte';
	import VoynichWord from '$lib/components/VoynichWord.svelte';
	import DotPlot from './DotPlot.svelte';
	import { alphabetLabContent } from './alphabet-lab.content.js';
	import { applyReading, lociByFolio, makeReader, markovGenerator, measureWords, parseSettings, presetRules } from './alphabet-lab.utils.js';
	import { createRng } from './random-text.utils.js';
	import { ENTROPY_STATS } from './entropy.data.js';
	import { CORPUS_COLORS, RELEASE_RUN } from './validation.data.js';
	import { corpusView } from '$lib/corpus.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';

	const locale = $derived(getLocale());
	const C = $derived(alphabetLabContent(locale));

	const words = corpusView('textCertain').flatMap((l) => l.tokens.map((t) => t.word));
	const baseline = measureWords(words);
	const markov = markovGenerator(words)(createRng(RELEASE_RUN.seed));
	const PRESETS = presetRules(words);

	let nextId = 0;
	/** @param {Record<string, string>} rules */
	const toRows = (rules) => Object.entries(rules).map(([from, to]) => ({ id: nextId++, from, to }));

	let rows = $state(toRows(PRESETS.czoqpczy));
	// Sample text: typed, pasted or loaded from a folio (consensus reading, text lines only).
	const pages = lociByFolio(corpusView('text'));

	let text = $state('chotchy');
	let folio = $state('');
	let paragraph = $state('');

	const paragraphs = $derived([...new Set((pages.get(folio) ?? []).flatMap((l) => (l.paragraph ? [l.paragraph] : [])))]);
	const sample = $derived(text.split('\n')
		.map((line) => line.split(/[\s.,=-]+/).filter(Boolean))
		.filter((line) => line.length));

	function loadFolio() {
		const loci = (pages.get(folio) ?? []).filter((l) => !paragraph || l.paragraph === paragraph);
		if (loci.length) text = loci.map((l) => l.tokens.map((t) => t.word).join(' ')).join('\n');
	}

	/** @param {import('./alphabet-lab.utils.js').Settings} settings */
	function applySettings(settings) {
		rows = settings.rules.map(([from, to]) => ({ id: nextId++, from, to }));
		text = settings.text;
		folio = pages.has(settings.folio) ? settings.folio : '';
		paragraph = folio ? settings.paragraph : '';
	}

	// Rules and sample text survive a reload. Read after mount: the server renders the preset.
	const STORAGE_KEY = 'voynich-alphabet-lab';
	let restored = $state(false);

	onMount(() => {
		try {
			const settings = parseSettings(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
			if (settings) applySettings(settings);
		} catch { /* blocked or unreadable storage: keep the preset */ }
		restored = true;
	});

	$effect(() => {
		const payload = JSON.stringify({ rules: rows.map((r) => [r.from, r.to]), text, folio, paragraph });
		if (!restored) return;
		try { localStorage.setItem(STORAGE_KEY, payload); } catch { /* storage is optional */ }
	});

	/** @type {HTMLInputElement | undefined} */
	let fileInput = $state();
	/** Where the last import went wrong. @type {'' | 'file' | 'text'} */
	let importFailed = $state('');
	/** Edited text of the JSON field; null while it follows the lab. @type {string | null} */
	let draft = $state(null);
	let showJson = $state(false);

	/** @param {string} json @returns {boolean} whether it held rules and was applied */
	function importJson(json) {
		let settings = null;
		try { settings = parseSettings(JSON.parse(json)); } catch { /* reported by the caller */ }
		if (settings) {
			applySettings(settings);
			draft = null;
		}
		return Boolean(settings);
	}

	function copySettings() {
		navigator.clipboard?.writeText(draft ?? exportJson).catch(() => { /* the field can still be selected */ });
	}

	function exportSettings() {
		const file = new Blob([exportJson], { type: 'application/json' });
		const url = URL.createObjectURL(file);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'alphabet-reading.json';
		a.click();
		URL.revokeObjectURL(url);
	}

	/** @param {HTMLInputElement} input */
	async function importSettings(input) {
		const file = input.files?.[0];
		if (!file) return;
		importFailed = importJson(await file.text()) ? '' : 'file';
		input.value = ''; // the same file can be imported again
	}

	// Half-typed rows (one side empty) do not count yet.
	const rules = $derived(Object.fromEntries(rows
		.map((r) => [r.from.trim(), r.to.trim()])
		.filter(([from, to]) => from && to)));
	// File and text field double as the request body of /api/alphabet-lab, hence rules as an object.
	const exportJson = $derived(JSON.stringify({ rules, text, folio, paragraph }, null, '\t'));
	const result = $derived(applyReading(words, rules));
	const control = $derived(applyReading(markov, rules).stats);
	const read = $derived(makeReader(rules));

	/** @param {Record<string, string>} preset */
	const isActive = (preset) => JSON.stringify(preset) === JSON.stringify(rules);

	const METRICS = /** @type {const} */ (['h1', 'h2', 'posMI', 'alpha', 'hapax', 'meanLen', 'types']);
	const WORD_LIMIT = 10;

	/** @param {import('./alphabet-lab.utils.js').ReadingStats} stats @param {typeof METRICS[number]} key */
	const figure = (stats, key) => stats[key].toLocaleString(locale, key === 'types'
		? undefined
		: { minimumFractionDigits: 3, maximumFractionDigits: 3 });

	/** @param {typeof METRICS[number]} key */
	function delta(key) {
		const digits = key === 'types' ? 0 : 3;
		return (result.stats[key] - baseline[key]).toLocaleString(locale, {
			minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: 'exceptZero',
		});
	}

	const ENTITIES = $derived({
		eva: { label: C.rows.eva, color: CORPUS_COLORS.voynich },
		reading: { label: C.rows.reading, color: CORPUS_COLORS.medieval },
		languages: { label: C.rows.languages, color: CORPUS_COLORS.wlc },
		cipher: { label: C.rows.cipher, color: CORPUS_COLORS.cipher },
	});

	/** @param {typeof ENTROPY_STATS} list @param {string} entity */
	const points = (list, entity) => list.map((r) => ({ entity, value: r.h2, name: r.label[locale] }));

	const H2_ROWS = $derived([
		{ label: C.rows.eva, points: [{ entity: 'eva', value: baseline.h2 }], emphasis: true },
		{ label: C.rows.reading, points: [{ entity: 'reading', value: result.stats.h2 }], emphasis: true },
		{ label: C.rows.languages, points: points(ENTROPY_STATS.filter((r) => (r.highlight === 'ref' || r.highlight === 'control') && !r.generator), 'languages') },
		{ label: C.rows.cipher, points: points(ENTROPY_STATS.filter((r) => r.highlight === 'cipher'), 'cipher') },
	]);
</script>

<Section id="alphabet-lab">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>
	<p class="al-note">{C.note}</p>

	<div class="al-presets" role="group" aria-label={C.presets}>
		<span class="lbl-xs">{C.presets}</span>
		{#each Object.entries(PRESETS) as [id, preset] (id)}
			<Button variant="outline" active={isActive(preset)} activeVariant="soft" aria-pressed={isActive(preset)}
				onclick={() => { rows = toRows(preset); }}>{/** @type {Record<string, string>} */ (C.presetNames)[id] ?? id}</Button>
		{/each}
	</div>

	<div class="al-presets">
		<Button variant="outline" onclick={exportSettings}>{C.file.export}</Button>
		<Button variant="outline" onclick={() => fileInput?.click()}>{C.file.import}</Button>
		<Button variant="outline" active={showJson} activeVariant="soft" aria-expanded={showJson} aria-controls="al-json"
			onclick={() => { showJson = !showJson; }}>{C.file.asText}</Button>
		<input bind:this={fileInput} type="file" accept=".json,application/json" hidden onchange={(e) => importSettings(e.currentTarget)} />
		{#if importFailed === 'file'}<span class="al-error" role="alert">{C.file.failed}</span>{/if}
	</div>

	<div class="al-json" id="al-json" hidden={!showJson}>
		<textarea aria-label={C.file.asText} rows="8" autocapitalize="off" spellcheck="false"
			value={draft ?? exportJson} oninput={(e) => { draft = e.currentTarget.value; importFailed = ''; }}></textarea>
		<div class="al-presets">
			<Button variant="outline" disabled={draft === null} onclick={() => { importFailed = importJson(draft ?? '') ? '' : 'text'; }}>{C.file.apply}</Button>
			<Button variant="outline" onclick={copySettings}>{C.file.copy}</Button>
			{#if draft !== null}
				<Button variant="ghost" onclick={() => { draft = null; importFailed = ''; }}>{C.file.reset}</Button>
			{/if}
			{#if importFailed === 'text'}<span class="al-error" role="alert">{C.file.failed}</span>{/if}
		</div>
	</div>

	<fieldset class="al-rules">
		<legend class="lbl-xs">{C.rules}</legend>
		<div class="al-grid">
			{#each rows as row, i (row.id)}
				<div class="al-rule">
					<span class="al-glyph">{#if row.from.trim()}<VoynichWord eva={row.from.trim()} />{/if}</span>
					<input aria-label="{C.source} {i + 1}" placeholder={C.source} autocapitalize="off" spellcheck="false" bind:value={row.from} />
					<span aria-hidden="true">→</span>
					<input aria-label="{C.target} {i + 1}" placeholder={C.target} autocapitalize="off" spellcheck="false" bind:value={row.to} />
					<Button variant="ghost" size="icon" aria-label={C.remove} title={C.remove}
						onclick={() => { rows = rows.filter((r) => r.id !== row.id); }}>×</Button>
				</div>
			{/each}
		</div>
		<Button variant="outline" onclick={() => { rows.push({ id: nextId++, from: '', to: '' }); }}>{C.add}</Button>
	</fieldset>

	<h3>{C.sample.title}</h3>
	<div class="al-source">
		<label>
			<span class="lbl-xs">{C.sample.folio}</span>
			<select value={folio} onchange={(e) => { folio = e.currentTarget.value; paragraph = ''; loadFolio(); }}>
				<option value="">{C.sample.own}</option>
				{#each pages.keys() as id (id)}<option value={id}>{id}</option>{/each}
			</select>
		</label>
		{#if paragraphs.length > 1}
			<label>
				<span class="lbl-xs">{C.sample.paragraph}</span>
				<select value={paragraph} onchange={(e) => { paragraph = e.currentTarget.value; loadFolio(); }}>
					<option value="">{C.sample.all}</option>
					{#each paragraphs as id, i (id)}<option value={id}>{i + 1}</option>{/each}
				</select>
			</label>
		{/if}
	</div>
	<textarea aria-label={C.sample.title} rows="4" autocapitalize="off" spellcheck="false" bind:value={text}
		oninput={() => { folio = ''; paragraph = ''; }}></textarea>

	{#if sample.length}
		<div class="al-preview">
			{#each sample as line, i (i)}
				<p class="al-line">
					{#each line as token, k (k)}
						{@const reading = read(token)}
						<span class="al-token">
							<VoynichWord eva={token} showEva />
							<output class="al-read" class:al-read--changed={reading !== token}>{reading}</output>
						</span>
					{/each}
				</p>
			{/each}
		</div>
	{/if}
	<p class="al-note">{C.sample.note}</p>

	<h3>{C.h2Title}</h3>
	<DotPlot rows={H2_ROWS} entities={ENTITIES} step={0.5} axisLabel={C.h2Axis} ariaLabel={C.h2Title} legend={false} />
	<p class="al-note">{C.h2Note}</p>

	<div class="table-wrap">
		<table class="dt">
			<thead>
				<tr>
					<th>{C.columns.metric}</th>
					<th>{C.source}</th>
					<th>{C.target}</th>
					<th>{C.columns.delta}</th>
					<th>{C.columns.markov}</th>
				</tr>
			</thead>
			<tbody>
				{#each METRICS as key (key)}
					<tr>
						<td>{C.metrics[key]}</td>
						<td class="al-n">{figure(baseline, key)}</td>
						<td class="al-n">{figure(result.stats, key)}</td>
						<td class="al-n">{delta(key)}</td>
						<td class="al-n">{figure(control, key)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="al-note">{C.markovNote}</p>

	<h3>{C.changedTitle}</h3>
	{#if result.changed.length}
		<p>{C.changedShare((result.changedTokens / words.length).toLocaleString(locale, { style: 'percent', maximumFractionDigits: 1 }))}</p>
		<div class="table-wrap">
			<table class="dt">
				<thead>
					<tr><th>{C.source}</th><th>{C.target}</th><th>{C.count}</th></tr>
				</thead>
				<tbody>
					{#each result.changed.slice(0, WORD_LIMIT) as c (c.source)}
						<tr>
							<td class="al-mono">{c.source}</td>
							<td class="al-mono">{c.target}</td>
							<td class="al-n">{c.n}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<p>{C.unchanged}</p>
	{/if}

	{#if result.merged.length}
		<details class="al-merged">
			<summary>{C.merged(result.merged.length)}</summary>
			<ul>
				{#each result.merged as m (m.target)}
					<li class="al-mono">{m.sources.join(', ')} → {m.target}</li>
				{/each}
			</ul>
		</details>
	{/if}

	<p class="al-note">{tt('font.credit')}</p>
</Section>

<style>
	.al-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-l);
	}

	.al-presets {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem;
		margin-block: 1rem;
	}

	.al-error {
		font-size: var(--text-xs);
		color: var(--red);
	}

	.al-json {
		margin-bottom: 1rem;

		& .al-presets { margin-block: .5rem 0; }
	}

	.al-rules {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: .5rem;
		margin: 0 0 1rem;
		padding: 0;
		border: none;

		& legend { margin-bottom: .4rem; }
	}

	/* One column on phones, more as the sheet widens: the full glyph table has many rows. */
	.al-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
		gap: .5rem 2rem;
		inline-size: 100%;
	}

	.al-rule {
		display: flex;
		align-items: center;
		gap: .5rem;
		min-width: 0;

		& input {
			flex: 1 1 0;
			max-inline-size: 7rem;
		}
	}

	/* Fixed slot, so the inputs stay aligned across rules. */
	.al-glyph {
		display: flex;
		flex-shrink: 0;
		justify-content: flex-end;
		min-inline-size: 3.5rem;
	}

	input, select, textarea {
		min-width: 0;
		box-sizing: border-box;
		block-size: 2rem;
		padding: .28rem .5rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink);
		background: var(--glass-lg);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);

		&:focus-visible { outline: 2px solid var(--gold); }

		@media (pointer: coarse) { block-size: 2.5rem; }
	}

	.al-source {
		display: flex;
		flex-wrap: wrap;
		gap: .5rem 1.5rem;
		margin-bottom: .5rem;

		& label {
			display: flex;
			align-items: center;
			gap: .5rem;
		}
	}

	textarea {
		display: block;
		inline-size: 100%;
		block-size: auto;
		line-height: 1.5;
		resize: vertical;

		@media (pointer: coarse) { block-size: auto; }
	}

	/* A whole page is long: it scrolls in its own box so the figures stay close. */
	.al-preview {
		max-block-size: 24rem;
		overflow-y: auto;
		margin-top: .8rem;

		@media print { max-block-size: none; }
	}

	.al-line {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: .5rem 1.2rem;
		margin: 0;
		padding-block: .5rem;
		border-bottom: 1px solid var(--parch-d);
	}

	.al-token {
		display: flex;
		flex-direction: column;
		max-inline-size: 100%;
		min-width: 0;
	}

	.al-read {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		overflow-wrap: break-word;

		&.al-read--changed {
			color: var(--gold);
			font-weight: 700;
		}
	}

	.al-mono { font-family: var(--font-mono); }

	.al-n {
		font-family: var(--font-mono);
		text-align: right;
		white-space: nowrap;
	}

	.al-merged {
		margin-block: 1rem;

		& summary { cursor: pointer; }
	}
</style>
