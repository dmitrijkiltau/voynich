<script>
	import { STATS, PREFIXES, LEXICON, FOLIO_PAGES, isConf5 } from '$lib';
	import Box from '$lib/components/Box.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import { LEXICON_ALIASES, getLexiconKind } from '$lib/components/sections/lexicon/lexicon.data.js';
	import { folioSlug, deriveParagraphInfo } from '$lib/eva-utils.js';
	import { slide } from 'svelte/transition';
	import { TRANSLATOR_CONTENT as C } from './translator.content.js';
	import { toStars } from '$lib';
	import { stripPrefixes, checkR41, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from './gibberish.utils.js';

	let { input = $bindable('') } = $props();

	const EXAMPLES = [
		{ label: 'f103r P.23', text: 'daiin sheckhy lchedy chckhy shol' },
		{ label: 'f57r P.5',   text: 'qokcho daiin cheeodam' },
		{ label: 'f57r P.9',   text: 'sar al daiindy qokaiin taiir' },
		{ label: 'f103r P.17', text: 'or aiin sheol daiin' },
		{ label: 'f103r P.42', text: 'tshey sheol chalal' },
		{ label: 'f6v/f7v',    text: 'lor lshol kaiim' },
		{ label: 'f13r P.1',   text: 'torshor opchy shol dy qopchy shol' },
		{ label: 'f20r P.13',  text: 'chor chor cheey tchey' },
		{ label: 'f77r P.21',  text: 'cheeol daiin sheol' },
		{ label: 'f21r P.7',   text: 'shoeor cheor chokeody cho cthor shy' },
		{ label: 'f21v P.6',   text: 'sho tsho chotshol chol todaiin daiin' },
		{ label: 'f72r1 R1',   text: 'otam otam chotam daiin sheol' },
		{ label: 'f23r P.6',   text: 'tshol daiidal daiin dal' },
		{ label: 'f23v P.6',   text: 'tshol otshor olsar' },
	];

	// ── Folio JSON eager-load (shared pattern with FolioRegister) ────────────
	const _folios = /** @type {Record<string, any>} */ (
		import.meta.glob('../../../folios/*.json', { eager: true })
	);

	/** @param {string} pageId @returns {any} */
	function getLocalFolioData(pageId) {
		const mod = _folios[`../../../folios/${folioSlug(pageId)}.json`];
		return mod ? (mod.default ?? mod) : null;
	}

	// ── Lookup helpers ────────────────────────────────────────────────────────

	/** @param {string} eva */
	function lexLookup(eva) {
		return LEXICON.find(e => e.eva === eva)
			?? LEXICON.find(e => e.eva === LEXICON_ALIASES[eva]);
	}

	/** @param {string} w */
	function lookupWord(w) {
		const wl = w.toLowerCase().trim();

		const direct = lexLookup(wl);
		if (direct) return {
			...direct,
			eva: wl,
			kind: getLexiconKind(direct),
			matchType: 'found',
		};
		for (const pre of PREFIXES) {
			if (wl.startsWith(pre.eva) && wl.length > pre.eva.length) {
				const rest = wl.slice(pre.eva.length);
				const base = lexLookup(rest);
				if (base) return {
					eva: w,
					heb: pre.heb + base.heb,
					de: pre.de + ' + ' + base.de,
					kind: getLexiconKind(base),
					matchType: 'prefix',
				};
			}
		}
		return null;
	}

	// ── Paragraph model ───────────────────────────────────────────────────────
	// Each non-empty line in `input` is one paragraph.

	const paragraphs = $derived(
		input.split('\n').map(s => s.trim()).filter(Boolean)
	);

	const paraResults = $derived(
		paragraphs.map((para, i) => {
			const words = para.split(/[\s·,.]+/).map(s => s.trim()).filter(Boolean);
			// Rich structural metadata from last JSON load, valid while textarea matches.
			const loadedInfo = (input === _inputFromLoad) ? loadedParaInfos?.[i] : null;
			const results = words.map((w, j) => {
				const lt = loadedInfo?.tokens?.[j];
				const match = lt?.word === w;
				return {
					word: w,
					lookup: lookupWord(w),
					grammar: checkWordGrammar(w),
					/** @type {import('$lib/eva-utils.js').EvaMarker[]} */
					postMarkers: match ? (lt?.postMarkers ?? []) : [],
					uncertain: match ? (lt?.uncertain ?? false) : false,
				};
			});
			const knownCount = results.filter(r => r.lookup).length;
			return { id: loadedInfo?.id ?? `P.${i + 1}`, raw: para, words, results, knownCount, totalCount: words.length };
		})
	);

	const totalWords = $derived(paraResults.reduce((s, p) => s + p.totalCount, 0));
	const totalKnown = $derived(paraResults.reduce((s, p) => s + p.knownCount, 0));

	let hideUnknown = $state(false);

	// ── Accordion state ───────────────────────────────────────────────────────
	// Index of the currently open paragraph; -1 = all collapsed.
	let openPara = $state(0);
	let accordionEl = $state(/** @type {HTMLElement | null} */ (null));

	// ── Folio loader ──────────────────────────────────────────────────────────

	let folioMsg     = $state('');
	let folioType    = $state('');
	let loadedFolioId = $state('');

	// Rich paragraph infos from the last JSON-loaded folio.
	// Only valid while `input` matches `_inputFromLoad` (i.e. user has not edited the textarea).
	/** @type {import('$lib/eva-utils.js').ParagraphInfo[] | null} */
	let loadedParaInfos  = $state(null);
	let _inputFromLoad   = $state('');

	/**
	 * Run grammar checks on a word (R41 prefix hierarchy, R40 root cap, D1/D2).
	 * @param {string} word
	 * @returns {{ r41: { valid: boolean, reason?: string }, r40: string | null, d1: boolean, d2: boolean, rootCons: number | null, prefixes: string[], root: string } | null}
	 */
	function checkWordGrammar(word) {
		const w = word.toLowerCase().trim();
		if (LEXICON.some(e => e.eva === w)) return null;
		const { prefixes, root } = stripPrefixes(w);
		if (!prefixes.length) return null;
		const r41 = checkR41(prefixes, root);
		let r40 = null;
		let d1 = false;
		let d2 = false;
		let rootCons = null;
		if (r41.valid) {
			const { count, tokens } = analyzeRoot(root);
			rootCons = count;
			r40 = count <= 3 ? 'cap' : 'pass';
			d1 = tokens.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === tokens[i - 1]);
			d2 = tokens.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(tokens[i - 1]));
		}
		return { r41, r40, d1, d2, rootCons, prefixes, root };
	}

	/**
	 * Extract majority-voted ParagraphInfo objects from a local folio JSON.
	 * Skips erased-key L.* rows; includes P, Q, T and any other paragraph types.
	 * Sorts by section letter, section number, then line number (e.g. P1.3 < P2.1 < Q.9).
	 * @param {any} data
	 * @returns {import('$lib/eva-utils.js').ParagraphInfo[] | null}
	 */
	function extractParaInfosFromJson(data) {
		const paras = data?.transcriptions?.paragraphs;
		if (!paras) return null;

		/** @param {string} k @returns {[string, number, number]} */
		function parseKey(k) {
			const dot = k.indexOf('.');
			const pre  = dot >= 0 ? k.slice(0, dot) : k;
			const line = dot >= 0 ? parseInt(k.slice(dot + 1), 10) : 0;
			const m = pre.match(/^([A-Za-z]+)(\d*)$/);
			return [m?.[1] ?? pre, parseInt(m?.[2] || '0', 10), line];
		}

		return Object.entries(paras)
			.filter(([id]) => !/^L/i.test(id))
			.sort(([a], [b]) => {
				const [la, na, ia] = parseKey(a);
				const [lb, nb, ib] = parseKey(b);
				return la.localeCompare(lb) || na - nb || ia - ib;
			})
			.map(([id, variants]) =>
				deriveParagraphInfo(id, /** @type {Record<string,string>} */ (variants))
			)
			.filter(info => info.tokens.length > 0);
	}

	/** @param {string} pageId */
	function fetchFolio(pageId) {
		const localData = getLocalFolioData(pageId);
		if (localData) {
			const infos = extractParaInfosFromJson(localData);
			if (infos?.length) {
				const text = infos.map(info => info.tokens.map(t => t.word).join(' ')).join('\n');
				_inputFromLoad = text;
				input = text;
				loadedParaInfos = infos;
				loadedFolioId = pageId;
				openPara = 0;
				folioMsg  = C.folioStatus.local(pageId, infos.length);
				folioType = 'ok';
				return;
			}
		}
		folioMsg  = C.folioStatus.error(`${pageId} nicht gefunden`);
		folioType = 'error';
	}
</script>

<section class="section" id="translator-tool">
	<h2>{C.title}</h2>

	<div class="tool">
		<div class="tool-intro">
			<p class="dropcap">{@html C.intro}</p>
		</div>
		
		<Box variant="red" title={C.methodNote.title} class="method-note">
			<p style="margin:0">{@html C.methodNote.text(STATS.lexicon.toString())}</p>
		</Box>

		<div class="tool-area" aria-label={C.title}>
			<!-- ── Top grid: Input | Folio ── -->
			<div class="top-grid">

				<!-- Col 1: Input -->
				<div class="input-col">
					<header class="col-header">
						<span class="lbl-2xs panel-label" id="lbl-input">{C.panels.input}</span>
						<div class="input-col-badges">
							{#if input === _inputFromLoad && _inputFromLoad && loadedFolioId}
								<Chip folio={loadedFolioId} corpus={getLocalFolioData(loadedFolioId)?.languageClass}>{loadedFolioId}</Chip>
							{/if}
							{#if totalWords > 0}
								<Chip mono title={C.coverageAriaLabel(totalKnown, totalWords)}>{totalKnown}/{totalWords}</Chip>
							{/if}
						</div>
					</header>
					<div class="textarea-wrap">
						<textarea
							class="eva-input"
							bind:value={input}
							placeholder={C.inputPlaceholder}
							rows="6"
							aria-labelledby="lbl-input"
						></textarea>
						{#if input}
							<button class="clear-btn" onclick={() => input = ''} aria-label={C.clearAriaLabel}>✕</button>
						{/if}
					</div>
					<div class="example-btns" role="group" aria-label={C.examplesAriaLabel}>
						{#each EXAMPLES as ex (ex.label)}
							<button class="ex-btn" onclick={() => input = ex.text} title={ex.text}>{ex.label}</button>
						{/each}
					</div>
				</div>

				<!-- Col 2: Folio loader -->
				<div class="folio-col" aria-label={C.folioAreaAriaLabel}>
					<header class="col-header">
						<span class="lbl-2xs panel-label" id="lbl-folio">{C.panels.folio}</span>
					</header>

					<div class="folio-keyboard" role="navigation" aria-labelledby="lbl-folio">
						{#each FOLIO_PAGES as group (group.label)}
							<details class="folio-group">
								<summary class="folio-group-label">{group.label}</summary>
								<div class="folio-btns">
									{#each group.pages as page (page)}
										<button
											class="folio-btn"
											class:folio-btn--active={loadedFolioId === page && input === _inputFromLoad && Boolean(_inputFromLoad)}
											onclick={() => fetchFolio(page)}
											aria-label={C.folioLoadAriaLabel(page)}
										>{page}</button>
									{/each}
								</div>
							</details>
						{/each}
					</div>

					{#if input === _inputFromLoad && _inputFromLoad && loadedParaInfos?.length}
						<div class="folio-para-list">
							{#each loadedParaInfos as info, i (info.id)}
								<button
									class="folio-para-btn"
									class:folio-para-btn--active={openPara === i}
									onclick={() => { openPara = i; accordionEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }}
								>{info.id}</button>
							{/each}
						</div>
					{/if}

					{#if folioMsg}
						<p class="folio-status" class:ok={folioType === 'ok'} class:error={folioType === 'error'}>
							{folioMsg}
						</p>
					{/if}
				</div>

			</div>

			<!-- ── Paragraph accordion ── -->
			{#if paraResults.length > 0}
				<div class="para-accordion" bind:this={accordionEl}>

					<!-- Accordion control bar -->
					<div class="para-acc-bar">
						<span class="lbl-2xs panel-label">
							{C.panels.analysis}
							{#if paraResults.length > 1}
								<span class="para-acc-count">{C.panels.paragraphCount(paraResults.length)}</span>
							{/if}
						</span>
						<div class="para-acc-controls">
							<label class="lbl-2xs hide-unknown-toggle">
								<input type="checkbox" bind:checked={hideUnknown} />
								<span>{C.panels.hideUnknown}</span>
							</label>
						</div>
					</div>

					{#each paraResults as p, i (i)}
						<div class="para-item">

							<!-- Accordion header (only when multiple paragraphs) -->
							{#if paraResults.length > 1}
								<button
									class="para-hd"
									class:para-hd--open={openPara === i}
									onclick={() => { openPara = openPara === i ? -1 : i; }}
									aria-expanded={openPara === i}
								>
									<span class="para-hd-chevron">{openPara === i ? '▼' : '▶'}</span>
									<span class="para-hd-id">{p.id}</span>
									<span class="para-hd-preview">{p.raw.length > 60 ? p.raw.slice(0, 60) + '…' : p.raw}</span>
									<span class="para-hd-cov" title={C.paraCountTitle(p.knownCount, p.totalCount)}>{p.knownCount}/{p.totalCount}</span>
								</button>
							{/if}

							<!-- Accordion body -->
							{#if paraResults.length === 1 || openPara === i}
								<div class="para-body" transition:slide={{ duration: 150 }}>

									<!-- Hebrew -->
									<div class="para-subsec">
										<span class="lbl-2xs panel-label" id="lbl-heb-{i}">{C.panels.hebrew}</span>
										<div
											class="result-heb"
											aria-labelledby="lbl-heb-{i}"
											aria-live="polite"
											lang="he"
											dir="rtl"
										>
											{p.results.map(r => r.lookup ? r.lookup.heb : `[${r.word}?]`).join('  ·  ')}
										</div>
									</div>

									<!-- German -->
									<div class="para-subsec">
										<span class="lbl-2xs panel-label" id="lbl-de-{i}">{C.panels.german}</span>
										<div
											class="result-de"
											aria-labelledby="lbl-de-{i}"
											aria-live="polite"
										>
											{p.results.map(r => r.lookup ? r.lookup.de : '???').join(' | ')}
										</div>
									</div>

									<!-- Token analysis -->
									<div class="para-subsec">
										<span class="lbl-2xs panel-label">{C.panels.tokens}</span>
										<div class="token-row" role="list" aria-label={C.tokensAriaLabel(p.id)}>
											{#each p.results as r, j (r.word + '-' + j)}
												<span
													class="tok"
													class:found={r.lookup?.matchType === 'found'}
													class:prefix={r.lookup?.matchType === 'prefix'}
													class:unknown={!r.lookup}
													class:tok--uncertain={r.uncertain}
													role="listitem"
													title={r.lookup ? r.lookup.de : C.unknown}
												>
													<span class="tok-eva">{r.word}{r.uncertain ? '·' : ''}</span>
													<span class="tok-heb" lang="he" dir="rtl">{r.lookup ? r.lookup.heb : '?'}</span>
													{#if r.grammar}
														<span class="tok-grammar">
															{#if !r.grammar.r41.valid}
																<span class="gr-flag gr-invalid" title={C.grammar.r41Fail(r.grammar.r41.reason ?? '')}>R41</span>
															{/if}
															{#if r.grammar.r40 === 'cap'}
																<span class="gr-flag gr-cap" title={C.grammar.r40Cap}>R40</span>
															{/if}
															{#if r.grammar.d1}
																<span class="gr-flag gr-warn" title={C.grammar.d1}>D1</span>
															{/if}
															{#if r.grammar.d2}
																<span class="gr-flag gr-warn" title={C.grammar.d2}>D2</span>
															{/if}
														</span>
													{/if}
												</span>
												{#if r.postMarkers.includes('plant')}
													<span class="tok-mrk tok-mrk--plant" aria-hidden="true" title={"{plant}"}>✿</span>
												{/if}
												{#if r.postMarkers.includes('lineEnd')}
													<span class="tok-mrk tok-mrk--line-end" aria-hidden="true" title="Zeilenende (-)">↵</span>
												{/if}
												{#if r.postMarkers.includes('colophon')}
													<span class="tok-mrk tok-mrk--colophon" aria-hidden="true" title="Kolophon (=)">⊢</span>
												{/if}
											{/each}
										</div>
									</div>

									<!-- Word-for-word table -->
									<div class="para-subsec">
										<span class="lbl-2xs panel-label">{C.panels.gloss}</span>
										<div class="gloss-scroll">
											<table class="gloss-table" aria-label={C.glossAriaLabel(p.id)}>
												<thead>
													<tr>
														<th scope="col">{C.glossColumns.eva}</th>
														<th scope="col">{C.glossColumns.heb}</th>
														<th scope="col">{C.glossColumns.de}</th>
														<th scope="col">{C.glossColumns.conf}</th>
														<th scope="col">{C.glossColumns.type}</th>
													</tr>
												</thead>
												<tbody>
													{#each (hideUnknown ? p.results.filter(r => r.lookup) : p.results) as r, j ('g-' + p.id + '-' + r.word + '-' + j)}
														<tr class:row-unknown={!r.lookup}>
															<td class="g-eva" class:g-eva--uncertain={r.uncertain}>{r.word}</td>
															<td class="g-heb" lang="he" dir="rtl">{r.lookup ? r.lookup.heb : '—'}</td>
															<td class="g-de">{r.lookup ? r.lookup.de : C.unknown}</td>
															<td class="g-st" class:g5={r.lookup && isConf5(r.lookup.confidenceStars)}>{r.lookup ? toStars(r.lookup.confidenceStars) : '—'}</td>
															<td class="lbl-2xs g-kind">
																{r.lookup ? (r.lookup.kind ?? getLexiconKind(r.lookup)) : '—'}
																{#if r.postMarkers.includes('plant')}<span class="g-mrk g-mrk--plant" title={"{plant}"}>✿</span>{/if}
																{#if r.postMarkers.includes('lineEnd')}<span class="g-mrk g-mrk--line-end" title="Zeilenende">↵</span>{/if}
																{#if r.postMarkers.includes('colophon')}<span class="g-mrk g-mrk--colophon" title="Kolophon">⊢</span>{/if}
															</td>
														</tr>
													{/each}
												</tbody>
											</table>
										</div>
									</div>

								</div>
							{/if}
						</div>
					{/each}

				</div>
			{/if}
		</div>
	</div>
</section>

<style>
  .tool {
    display: flex;
		justify-content: space-between;
    flex-wrap: wrap;
    gap: 0 2rem;

    & > .tool-intro, & > :global(.method-note) {
      flex: 0 1 480px;
    }

    & :global(.method-note) {
      margin-top: 0;
      font-size: var(--text-sm);
    }
  }

	/* ── Shell ─────────────────────────────────────────── */

	.tool-area {
		flex: 1 1 960px;
		container-type: inline-size;
		background: rgba(255, 255, 255, .22);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		padding: 1.25rem 1.5rem 1rem;
		margin: 1rem 0 1.5rem;
	}

	/* ── Top grid ─────────────────────────────────────── */

	.top-grid {
		display: grid;
		grid-template-columns: 1fr minmax(220px, 320px);
		gap: 1.2rem;
		align-items: start;

		@container (max-width: 680px) {
			grid-template-columns: 1fr;
		}
	}

	.col-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: .4rem;
		min-height: 1.4rem;
	}

	/* ── Panel labels ─────────────────────────────────── */

	.panel-label {
		letter-spacing: .16em;
	}

	/* ── Coverage + folio badges ─────────────────────── */

	.input-col-badges {
		display: flex;
		align-items: center;
		gap: .3rem;
	}

	/* ── EVA input ────────────────────────────────────── */

	.eva-input {
		width: 100%;
		font-family: var(--font-mono);
		font-size: .93rem;
		color: var(--ink);
		background: rgba(255, 255, 255, .55);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: .55rem .75rem;
		resize: vertical;
		min-height: 100px;
		line-height: 1.7;
		outline: none;
		transition: border-color var(--t-norm), background var(--t-norm);

		&:focus {
			border-color: var(--gold);
			background: rgba(255, 255, 255, .8);
			box-shadow: 0 0 0 3px color-mix(in srgb, var(--gold) 12%, transparent);
		}

		&::placeholder {
			color: var(--ink-f);
			opacity: .55;
			font-style: italic;
		}
	}

	/* ── Example buttons ──────────────────────────────── */

	.example-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
		margin-top: .6rem;
	}

	.ex-btn {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-l);
		background: rgba(255, 255, 255, .45);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		padding: .18rem .55rem;
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover, &:focus-visible {
			background: rgba(255, 255, 255, .88);
			border-color: var(--border);
			color: var(--ink);
			outline: none;
		}
	}

	/* ── Textarea wrapper + clear icon ───────────────────── */

	.textarea-wrap {
		position: relative;

		&:hover .clear-btn,
		&:focus-within .clear-btn {
			opacity: 1;
		}
	}

	.clear-btn {
		position: absolute;
		top: .4rem;
		right: .4rem;
		font-size: var(--text-sm);
		line-height: 1;
		color: var(--red);
		background: rgba(255, 255, 255, .75);
		border: 1px solid color-mix(in srgb, var(--red) 20%, transparent);
		border-radius: var(--radius);
		padding: .2rem .35rem;
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--t-norm), background var(--t-fast), border-color var(--t-fast);

		&:hover, &:focus-visible {
			background: rgba(255, 255, 255, .97);
			border-color: var(--red);
			outline: none;
		}
	}

	/* ── Hebrew / German output ───────────────────────── */

	.result-heb {
		max-height: 10rem;
		font-family: var(--font-hebrew);
		font-size: var(--text-xl);
		direction: rtl;
		line-height: 2.1;
		color: var(--blue);
		background: rgba(255, 255, 255, .38);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		padding: .45rem .75rem;
		word-break: break-word;
		overflow: auto;
	}

	.result-de {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: var(--text-md);
		color: var(--ink-l);
		padding: .45rem 0 .45rem .75rem;
		border-left: 2px solid var(--gold);
		min-height: 1.8rem;
		line-height: 1.5;
	}

	/* ── Folio panel ──────────────────────────────────── */

	.folio-col {
		display: flex;
		flex-direction: column;
		gap: 0;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		overflow: hidden;
		background: rgba(255, 255, 255, .18);
	}

	.folio-col .col-header {
		background: var(--parch-d);
		border-bottom: 1px solid var(--parch-dk);
		padding: .38rem .7rem;
		margin-bottom: 0;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50%       { opacity: .35; }
	}

	.folio-keyboard {
		display: flex;
		flex-direction: column;
		gap: 0;
		overflow: auto;
		max-height: 260px;
	}

	.folio-group {
		border-bottom: 1px solid var(--parch-dk);

		&:last-child { border-bottom: none; }
	}

	.folio-group-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		color: var(--ink-l);
		background: var(--parch-d);
		padding: .3rem .6rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		transition: background var(--t-fast);

		&::after {
			content: '▶';
			font-size: var(--text-2xs);
			opacity: .4;
			transition: transform var(--t-fast);
			flex-shrink: 0;
		}

		.folio-group[open] &::after { transform: rotate(90deg); }
		&:hover { background: var(--parch-dk); }

		&:focus-visible {
			outline: 2px solid var(--gold);
			outline-offset: -2px;
		}
	}

	.folio-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
		padding: .4rem .6rem;
		background: rgba(255, 255, 255, .25);
	}

	.folio-btn {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-l);
		background: rgba(255, 255, 255, .5);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		padding: .15rem .4rem;
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover, &:focus-visible {
			background: rgba(255, 255, 255, .9);
			border-color: var(--border);
			color: var(--ink);
			outline: none;
		}

		&.folio-btn--active {
			background: color-mix(in srgb, var(--gold) 12%, transparent);
			border-color: var(--gold);
			color: var(--gold);
			font-weight: 600;
		}
	}

	.folio-para-list {
		display: flex;
		flex-wrap: wrap;
		gap: .2rem;
		padding: .4rem .6rem;
		border-top: 1px solid var(--parch-dk);
		background: rgba(255, 255, 255, .12);
	}

	.folio-para-btn {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		background: rgba(255, 255, 255, .4);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		padding: .1rem .35rem;
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover, &:focus-visible {
			background: rgba(255, 255, 255, .85);
			border-color: var(--border);
			color: var(--ink);
			outline: none;
		}

		&.folio-para-btn--active {
			background: color-mix(in srgb, var(--gold) 10%, transparent);
			border-color: var(--gold);
			color: var(--gold);
		}
	}

	.folio-status {
		padding: .3rem .7rem;
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		border-top: 1px solid var(--parch-dk);
		background: rgba(255, 255, 255, .2);
		margin: 0;
		line-height: 1.4;

		&.ok    { color: var(--green); }
		&.error { color: var(--red); }
	}

	/* ── Paragraph accordion ─────────────────────────── */

	.para-accordion {
		margin-top: 1.1rem;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		overflow: hidden;
	}

	.para-acc-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .75rem;
		padding: .38rem .75rem;
		background: var(--parch-d);
		border-bottom: 1px solid var(--parch-dk);
	}

	.para-acc-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		margin-left: .2rem;
		font-variant: normal;
		text-transform: none;
		letter-spacing: 0;
	}

	.para-acc-controls {
		display: flex;
		align-items: center;
		gap: .55rem;
		flex-shrink: 0;
	}

	.para-item {
		border-bottom: 1px solid color-mix(in srgb, var(--parch-dk) 70%, transparent);

		&:last-child { border-bottom: none; }
	}

	.para-hd {
		width: 100%;
		display: flex;
		align-items: center;
		gap: .55rem;
		padding: .33rem .75rem;
		background: rgba(255, 255, 255, .1);
		border: none;
		cursor: pointer;
		text-align: left;
		transition: background var(--t-fast);

		&:hover { background: rgba(255, 255, 255, .28); }
		&.para-hd--open { background: rgba(255, 255, 255, .18); }
	}

	.para-hd-chevron {
		font-size: var(--text-2xs);
		color: var(--ink-f);
		flex-shrink: 0;
		width: 1ch;
		line-height: 1;
	}

	.para-hd-id {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--gold);
		font-weight: 700;
		flex-shrink: 0;
		min-width: 3.5ch;
	}

	.para-hd-preview {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		flex: 1;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.para-hd-cov {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		background: rgba(0, 0, 0, .04);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		padding: 0 .35rem;
		flex-shrink: 0;
	}

	.para-body {
		padding: .75rem .75rem .9rem;
		background: rgba(255, 255, 255, .18);
		display: flex;
		flex-direction: column;
		gap: .9rem;
		border-top: 1px solid color-mix(in srgb, var(--parch-dk) 60%, transparent);
	}

	.para-subsec {
		display: flex;
		flex-direction: column;
		gap: .28rem;
	}

	/* ── Token row ────────────────────────────────────── */

	.token-row {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
		padding: .35rem .4rem;
		background: rgba(0, 0, 0, .02);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		min-height: 2.2rem;
		align-items: center;
	}

	.tok {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
		padding: .2rem .4rem;
		border-radius: var(--radius);
		border: 1px solid transparent;
		cursor: default;
		transition: transform var(--t-fast);

		&:hover { transform: translateY(-1px); }

		&.found   { background: color-mix(in srgb, var(--green) 7%, transparent);   border-color: color-mix(in srgb, var(--green) 25%, transparent); }
		&.prefix  { background: color-mix(in srgb, var(--gold) 9%, transparent); border-color: color-mix(in srgb, var(--gold) 28%, transparent); }
		&.unknown { background: color-mix(in srgb, var(--red) 5%, transparent);  border-color: color-mix(in srgb, var(--red) 20%, transparent); }

		&.tok--uncertain { opacity: .72; }
	}

	.tok-eva {
		font-family: var(--font-mono);
		color: var(--ink-f);
		font-size: var(--text-xs);
		line-height: 1.2;
	}

	.tok-heb {
		font-family: var(--font-hebrew);
		font-size: .9rem;
		color: var(--blue);
		line-height: 1.3;
	}

	/* ── Grammar flags in token row ────────────────────── */

	.tok-grammar {
		display: flex;
		gap: .15rem;
		margin-top: .1rem;
	}

	.gr-flag {
		font-family: var(--font-mono);
		font-size: .6rem;
		line-height: 1;
		padding: .08rem .22rem;
		border-radius: var(--radius-sm);
		white-space: nowrap;
	}

	.gr-invalid { background: color-mix(in srgb, var(--red) 12%, transparent); color: var(--red); }
	.gr-cap     { background: color-mix(in srgb, var(--gold) 12%, transparent); color: var(--gold); }
	.gr-warn    { background: color-mix(in srgb, var(--gold) 8%, transparent); color: var(--gold); }

	/* Structural marker glyphs in the token row */

	.tok-mrk {
		display: inline-flex;
		align-items: center;
		font-size: var(--text-2xs);
		line-height: 1;
		opacity: .55;
		user-select: none;
		flex-shrink: 0;

		&.tok-mrk--plant    { color: var(--green); opacity: .7; font-size: var(--text-xs); }
		&.tok-mrk--line-end { color: var(--ink-f); }
		&.tok-mrk--colophon { color: var(--gold);  opacity: .8; }
	}

	/* Marker glyphs in the type column */

	.g-mrk {
		margin-left: .25rem;
		font-size: var(--text-2xs);
		opacity: .6;
		cursor: default;

		&.g-mrk--plant    { color: var(--green); }
		&.g-mrk--line-end { color: var(--ink-f); }
		&.g-mrk--colophon { color: var(--gold); }
	}

	/* ── Gloss table ──────────────────────────────────── */

	.gloss-scroll {
		overflow-x: auto;
	}

	.gloss-table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-sm);

		& th {
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .1em;
			text-transform: uppercase;
			color: var(--ink-f);
			padding: .3rem .5rem;
			border-bottom: 1.5px solid var(--border);
			text-align: left;
			background: rgba(0, 0, 0, .02);
			white-space: nowrap;
		}

		& td {
			padding: .28rem .5rem;
			border-bottom: 1px solid var(--parch-dk);
			vertical-align: baseline;
		}

		& tr:last-child td  { border-bottom: none; }
		& tr:hover td       { background: rgba(255, 255, 255, .45); }
		& tr.row-unknown td { opacity: .6; }

		& .g-eva { font-family: var(--font-mono); color: var(--ink-eva); white-space: nowrap;
			&.g-eva--uncertain { opacity: .72; font-style: italic; }
		}
		& .g-heb { font-family: var(--font-hebrew); font-size: .98rem; color: var(--blue); }
		& .g-de  { font-style: italic; color: var(--ink-l); }
		& .g-st  {
			color: var(--gold);
			font-size: var(--text-xs);
			white-space: nowrap;
			&.g5 { color: var(--red-dk); }
		}
		& .g-kind {
			letter-spacing: .08em;
			white-space: nowrap;
		}
	}

	/* ── Hide-unknown toggle ──────────────────────────── */

	.hide-unknown-toggle {
		display: flex;
		align-items: center;
		gap: .3rem;
		cursor: pointer;
		user-select: none;

		& input[type="checkbox"] {
			accent-color: var(--gold);
			width: .85rem;
			height: .85rem;
			cursor: pointer;
		}

		&:hover span { color: var(--ink-l); }
	}

	@media print {
		#translator-tool {
			display: none;
		}
	}
</style>
