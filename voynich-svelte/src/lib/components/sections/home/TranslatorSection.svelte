<script>
import { STATS, isConf5 } from '$lib';
import InfoCard from '$lib/components/InfoCard.svelte';
import Chip from '$lib/components/Chip.svelte';
import Button from '$lib/components/Button.svelte';
import Section from '$lib/components/Section.svelte';
import { deriveParagraphInfo } from '$lib/eva-utils.js';
import { lookupWord, lexLookup, computeFolioReadability, r6Prognosis } from '$lib/lexicon-lookup.js';
import { getLexiconKind } from '$lib/components/sections/lexicon/lexicon.data.js';
import { buildTokenRuleMap } from '$lib/components/sections/grammar/grammar-rules.data.js';
import { MAPPING } from '$lib/components/sections/methodology/mapping.data.js';
import { buildWordClassMap } from '$lib/components/sections/methodology/word-classes.data.js';
import { slide } from 'svelte/transition';
import { untrack } from 'svelte';
import { page } from '$app/state';
import { goto } from '$app/navigation';
import { getLocale } from '$lib/i18n/locale.svelte.js';
import { pick } from '$lib/i18n/messages.js';
import { translatorContent } from './translator.content.js';
import { EXAMPLES, LOADABLE_FOLIO_GROUPS, getLocalFolioData } from './translator.data.js';
import { toStars } from '$lib';
import { stripPrefixes, checkR41, checkR65, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from './gibberish.utils.js';

	const C = $derived(translatorContent(getLocale()));

	let { input = $bindable('') } = $props();

	// ── Lookup helpers ────────────────────────────────────────────────────────
	// lexLookup and lookupWord are imported from $lib/lexicon-lookup.js

	// Curated semantic word classes (methodology/word-classes.data.js), shared
	// with the CUT-generative validator's analyzeWord().
	const WORD_CLASS_MAP = buildWordClassMap();

	// Grammar rules with an explicit token exemplar list (grammar-rules.data.js).
	const TOKEN_RULE_MAP = buildTokenRuleMap();

	/**
	 * Fallback for lone EVA graphemes (e.g. inserted from the mapping grid):
	 * shows the character mapping instead of [x?]. Deliberately not part of
	 * lookupWord — readability stats and the API must keep lexicon semantics.
	 * @param {string} w
	 * @returns {{ eva: string, heb: string, de: string, matchType: 'grapheme' } | null}
	 */
	function graphemeLookup(w) {
		const m = MAPPING.find(e => e.eva === w);
		return m ? { eva: w, heb: m.heb, de: m.name, matchType: 'grapheme' } : null;
	}

	// ── Folio loader state ────────────────────────────────────────────────────

	let folioMsg      = $state('');
	let folioType     = $state('');
	let loadedFolioId = $state('');
	let folioFilter   = $state('');

	// Rich paragraph infos from the last JSON-loaded folio.
	// Only valid while `input` matches `_inputFromLoad` (i.e. user has not edited the textarea).
	/** @type {import('$lib/eva-utils.js').ParagraphInfo[] | null} */
	let loadedParaInfos = $state(null);
	let _inputFromLoad  = $state('');

	// ── Paragraph model ───────────────────────────────────────────────────────
	// Each non-empty line in `input` is one paragraph.

	const paragraphs = $derived(
		input.split(/[\n=]+/).map(s => s.trim()).filter(Boolean)
	);

	const paraResults = $derived(
		paragraphs.map((para, i) => {
			const words = para.split(/[\s·,.]+/).map(s => s.trim()).filter(Boolean);
			// Rich structural metadata from last JSON load, valid while textarea matches.
			const loadedInfo = (input === _inputFromLoad) ? loadedParaInfos?.[i] : null;
			const results = words.map((w, j) => {
				const lt = loadedInfo?.tokens?.[j];
				let wordText = w;
				/** @type {import('$lib/eva-utils.js').EvaMarker[]} */
				const extraMarkers = [];
				while (wordText.endsWith('-') || wordText.endsWith('=')) {
					if (wordText.endsWith('-')) {
						wordText = wordText.slice(0, -1);
						if (!extraMarkers.includes('lineEnd')) extraMarkers.push('lineEnd');
					}
					if (wordText.endsWith('=')) {
						wordText = wordText.slice(0, -1);
						if (!extraMarkers.includes('colophon')) extraMarkers.push('colophon');
					}
				}
				const match = lt?.word === wordText;
				return {
					word: wordText,
					lookup: lookupWord(wordText) ?? graphemeLookup(wordText),
					grammar: checkWordGrammar(wordText),
					wordClass: WORD_CLASS_MAP[wordText.toLowerCase().trim()] ?? null,
					matchedRules: TOKEN_RULE_MAP[wordText.toLowerCase().trim()] ?? [],
					postMarkers: match ? (lt?.postMarkers ?? []) : extraMarkers,
					uncertain: match ? (lt?.uncertain ?? false) : false,
				};
			});
			// Grapheme fallbacks don't count as known — coverage means lexicon-known words.
			const knownCount = results.filter(r => r.lookup && r.lookup.matchType !== 'grapheme').length;
			const isLineEnd = results.some(r => r.postMarkers.includes('lineEnd'));
			const isColophon = results.some(r => r.postMarkers.includes('colophon'));
			const ratio = words.length > 0 ? knownCount / words.length : 0;
			return { id: loadedInfo?.id ?? `P.${i + 1}`, raw: para, words, results, knownCount, totalCount: words.length, ratio, isLineEnd, isColophon };
		})
	);

	const _totalWords = $derived(paraResults.reduce((s, p) => s + p.totalCount, 0));
	const _totalKnown = $derived(paraResults.reduce((s, p) => s + p.knownCount, 0));

	const _coverage = $derived.by(() => ({
		total: _totalWords,
		known: _totalKnown,
		pct: _totalWords > 0 ? (_totalKnown / _totalWords) * 100 : 0,
	}));

	// True while the textarea still matches the last loaded folio (i.e. the
	// user has not edited it since), so `loadedFolioId`/`loadedParaInfos`
	// remain valid to read from.
	const isLoadedInput = $derived(input === _inputFromLoad && Boolean(_inputFromLoad));

	const loadedReadability = $derived.by(() => {
		if (!isLoadedInput || !loadedFolioId) return null;
		const data = getLocalFolioData(loadedFolioId);
		return data ? computeFolioReadability(data) : null;
	});

	// ── Paragraph/title grouping ──────────────────────────────────────────────
	// Phrases (P.n) are grouped into paragraphs, and titles (T.n) into their own
	// single-phrase group, at the manuscript's `=` marker (colophon post-marker):
	// consecutive phrases share one group until a colophon closes it. Without a
	// loaded folio structure to source that marker from, every phrase closes its
	// own paragraph.
	const analysis = $derived.by(() => {
		const usingLoadedStructure = isLoadedInput && Boolean(loadedParaInfos?.length);
		let closed = true;
		let paraNum = 0;
		let titleNum = 0;
		let paragraphCount = 0;
		let titleCount = 0;
		let phraseCount = 0;
		const groupHeaders = paraResults.map(p => {
			const isTitle = p.id.startsWith('T');
			let header = null;
			if (closed) {
				header = isTitle ? C.panels.titleLabel(++titleNum) : C.panels.paragraphLabel(++paraNum);
				isTitle ? titleCount++ : paragraphCount++;
			}
			if (!isTitle) phraseCount++;
			closed = !usingLoadedStructure || p.isColophon;
			return header;
		});
		return { groupHeaders, paragraphCount, titleCount, phraseCount };
	});

	// ── Folio browser filter ──────────────────────────────────────────────────

	const filteredFolioGroups = $derived.by(() => {
		const q = folioFilter.trim().toLowerCase();
		if (!q) return LOADABLE_FOLIO_GROUPS;
		return LOADABLE_FOLIO_GROUPS
			.map(g => ({ ...g, pages: g.pages.filter(p => p.toLowerCase().includes(q)) }))
			.filter(g => g.pages.length > 0);
	});

	// ── Accordion state ───────────────────────────────────────────────────────
	// Index of the currently open phrase; -1 = all collapsed. `expandAll`
	// overrides it and opens every phrase.
	let openPhrase = $state(0);
	let expandAll  = $state(false);
	let accordionEl = $state(/** @type {HTMLElement | null} */ (null));

	/** @param {number} i */
	const isOpen = (i) => paraResults.length === 1 || expandAll || openPhrase === i;

	/** @param {number} i */
	function togglePhrase(i) {
		if (expandAll) {
			expandAll = false;
			openPhrase = -1;
			return;
		}
		openPhrase = openPhrase === i ? -1 : i;
	}

	const R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy'];

	/**
	 * Run grammar checks on a word (R41 prefix hierarchy, R65 glyph position classes,
	 * R40 root cap, D1/D2).
	 * Detects R41 connective tokens (prefix chain + relative suffix, no lexical root).
	 * @param {string} word
	 * @returns {{ r41: { valid: boolean, reason?: string }, r65: { valid: boolean, reason?: string }, r40: string | null, d1: boolean, d2: boolean, rootCons: number | null, prefixes: string[], root: string, connective: boolean } | null}
	 */
	function checkWordGrammar(word) {
		const w = word.toLowerCase().trim();
		if (lexLookup(w)) return null;
		// R65 checks the full token (frequency base collected over raw word forms)
		const r65 = checkR65(w);
		const { prefixes, root } = stripPrefixes(w);
		if (!prefixes.length && r65.valid) return null;
		if (!prefixes.length) {
			return { r41: { valid: true }, r65, r40: null, d1: false, d2: false, rootCons: null, prefixes: [], root: w, connective: false };
		}
		const r41 = checkR41(prefixes);

		// R41 connective: prefix chain + relative suffix, no lexical root
		if (r41.valid && R41_RELATIVE_SUFFIXES.includes(root)) {
			return { r41, r65, r40: null, d1: false, d2: false, rootCons: null, prefixes, root, connective: true };
		}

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
		return { r41, r65, r40, d1, d2, rootCons, prefixes, root, connective: false };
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
		const infos = localData ? extractParaInfosFromJson(localData) : null;
		if (infos?.length) {
			const text = infos.map(info => info.tokens.map(t => {
				let w = t.word;
				if (t.postMarkers.includes('lineEnd')) w += '-';
				if (t.postMarkers.includes('colophon')) w += '=';
				return w;
			}).join(' ')).join('\n');
			_inputFromLoad = text;
			input = text;
			loadedParaInfos = infos;
			loadedFolioId = pageId;
			openPhrase = 0;
			expandAll = false;
			folioMsg  = C.folioStatus.local(pageId, infos.length);
			folioType = 'ok';
			return;
		}
		folioMsg  = C.folioStatus.error(pageId);
		folioType = 'error';
	}

	/**
	 * Folio buttons navigate to `?load=<id>` so the loaded folio is reflected
	 * in the URL (shareable, back-button aware); the effect below does the load.
	 * @param {string} pageId
	 */
	function selectFolio(pageId) {
		if (page.url.searchParams.get('load') === pageId) {
			fetchFolio(pageId);
			return;
		}
		const url = new URL(page.url);
		url.searchParams.delete('q');
		url.searchParams.set('load', pageId);
		goto(url, { replaceState: true, noScroll: true, keepFocus: true });
	}

	// React to `?load=<folio>` and `?q=<eva text>` whenever the URL changes
	// (initial visit, launcher submits, in-page folio selection).
	$effect(() => {
		const load = page.url.searchParams.get('load');
		const q = page.url.searchParams.get('q');
		untrack(() => {
			if (load) fetchFolio(load);
			else if (q) input = q;
		});
	});
</script>

<Section id="translator-tool" full paddingTop="0" paddingBottom="0">
	<div class="tr-lab">
		<!-- ── Intro + methodology ─────────────────────────── -->
		<div class="tr-meta">
			<p class="tr-intro">{@html C.intro}</p>
			<InfoCard dark tone="gold" title={C.methodNote.title} class="tr-method-note">
				<p style="margin:0">{@html C.methodNote.text(STATS.lexicon.toString())}</p>
			</InfoCard>
		</div>

		<!-- ── Workbench: main (input + results) | folio browser ── -->
		<div class="tr-workbench" aria-label={C.title}>

			<div class="tr-main">
				<!-- Input -->
				<div class="input-col">
					<header class="col-header">
						<span class="lbl-xs panel-label" id="lbl-input">{C.panels.input}</span>
						{#if isLoadedInput && loadedFolioId}
							<Chip dark corpus={getLocalFolioData(loadedFolioId)?.languageClass}>{loadedFolioId}</Chip>
						{/if}
					</header>
					<div class="textarea-wrap">
						<textarea
							class="eva-input"
							bind:value={input}
							placeholder={C.inputPlaceholder}
							rows="6"
							spellcheck="false"
							autocomplete="off"
							aria-labelledby="lbl-input"
						></textarea>
						{#if input}
							<button class="tr-clear" onclick={() => input = ''} aria-label={C.clearAriaLabel} title={C.clearAriaLabel}>✕</button>
						{/if}
					</div>
					<div class="example-btns" role="group" aria-label={C.examplesAriaLabel}>
						{#each EXAMPLES as ex (ex.label)}
							<Button variant="ghost" size="xs" mono dark active={input === ex.text} activeVariant="soft" tone="warning" onclick={() => input = ex.text} title={ex.text}>{ex.label}</Button>
						{/each}
					</div>
				</div>

				{#if paraResults.length > 0}
					<!-- ── Coverage summary ─────────────────────────── -->
					<div
						class="tr-summary"
						class:tr-summary--high={_coverage.pct >= 80}
						class:tr-summary--mid={_coverage.pct >= 50 && _coverage.pct < 80}
						class:tr-summary--low={_coverage.pct < 50}
					>
						<div class="tr-sum-left">
							<span class="tr-sum-value">{_coverage.pct.toFixed(1)}&thinsp;%</span>
							<span class="tr-sum-label">{C.coverageLabel}</span>
						</div>
						<div class="tr-sum-bar" title={C.coverageAriaLabel(_coverage.known, _coverage.total)}>
							<span class="tr-sum-bar-fill" style="width:{_coverage.pct}%"></span>
						</div>
						<span class="tr-sum-frac">{_coverage.known}/{_coverage.total}</span>
						{#if loadedReadability}
							<span
								class="tr-sum-read"
								title={C.readabilityFolioLabel(loadedReadability.pct, loadedReadability.known, loadedReadability.total)}
							>L&thinsp;{loadedReadability.pct}&thinsp;%</span>
						{/if}
					</div>

					<!-- ── Paragraph accordion ── -->
					<div class="para-accordion" bind:this={accordionEl}>

						<!-- Accordion control bar -->
						<div class="para-acc-bar">
							<span class="lbl-xs panel-label">{C.panels.analysis}</span>
							<div class="para-acc-chips">
								<Chip dark mono>{C.panels.paragraphCountLabel(analysis.paragraphCount)}</Chip>
								<Chip dark mono>{C.panels.titleCountLabel(analysis.titleCount)}</Chip>
								<Chip dark mono>{C.panels.phraseCountLabel(analysis.phraseCount)}</Chip>
								{#if paraResults.length > 1}
									<Button variant="ghost" size="2xs" dark onclick={() => { expandAll = !expandAll; if (!expandAll) openPhrase = -1; }}>
										{expandAll ? C.collapseAll : C.expandAll}
									</Button>
								{/if}
							</div>
						</div>

						{#each paraResults as p, i (i)}
							{#if analysis.groupHeaders[i]}
								<div class="para-group-hd">{analysis.groupHeaders[i]}</div>
							{/if}
							<div class="para-item">

								<!-- Accordion header (only when multiple phrases) -->
								{#if paraResults.length > 1}
									<Button
										variant="ghost"
										fullWidth
										dark
										tone="warning"
										active={isOpen(i)}
										activeVariant="soft"
										onclick={() => togglePhrase(i)}
										aria-expanded={isOpen(i)}
									>
										<span class="para-hd-chevron">{isOpen(i) ? '▼' : '▶'}</span>
										<span class="para-hd-id">{isLoadedInput ? p.id : C.panels.phraseLabel(i + 1)}</span>
										<span class="para-hd-preview">{p.raw}{p.isColophon ? '=' : ''}</span>
										<span
											class="para-hd-cov"
											class:para-hd-cov--high={p.ratio >= .8}
											class:para-hd-cov--mid={p.ratio >= .5 && p.ratio < .8}
											class:para-hd-cov--low={p.ratio < .5}
											title={C.paraCountTitle(p.knownCount, p.totalCount)}
										>{p.knownCount}/{p.totalCount}</span>
									</Button>
								{/if}

								<!-- Accordion body -->
								{#if isOpen(i)}
									<div class="para-body" transition:slide={{ duration: 150 }}>

										<div class="para-reading">
											<!-- Hebrew -->
											<div class="para-subsec">
												<span class="lbl-xs panel-label" id="lbl-heb-{i}">{C.panels.hebrew}</span>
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
												<span class="lbl-xs panel-label" id="lbl-de-{i}">{C.panels.german}</span>
												<div
													class="result-de"
													aria-labelledby="lbl-de-{i}"
													aria-live="polite"
												>
													{p.results.map(r => r.lookup ? r.lookup.de : '???').join(' | ')}
												</div>
											</div>
										</div>

										<!-- Token analysis -->
										<div class="para-subsec">
											<span class="lbl-xs panel-label">{C.panels.tokens}</span>
											<div class="token-row" role="list" aria-label={C.tokensAriaLabel(p.id)}>
												{#each p.results as r, j (r.word + '-' + j)}
													{@const r6 = r6Prognosis(r.word, r.postMarkers)}
													<span
														class="tok"
														class:found={r.lookup?.matchType === 'found'}
														class:prefix={r.lookup?.matchType === 'prefix'}
														class:grapheme={r.lookup?.matchType === 'grapheme'}
														class:unknown={!r.lookup}
														class:tok--uncertain={r.uncertain}
														role="listitem"
														title={r.lookup ? r.lookup.de : C.unknown}
													>
														<span class="tok-eva">{r.word}{r.uncertain ? '·' : ''}</span>
														<span class="tok-heb" lang="he" dir="rtl">{r.lookup ? r.lookup.heb : '?'}</span>
														{#if r.grammar || r6 || r.wordClass || r.matchedRules.length}
															<span class="tok-grammar">
																{#if r6}
																	<span class="gr-flag {r6 === 'death' ? 'gr-prog-death' : 'gr-prog-heal'}" title={r6 === 'death' ? C.grammar.r6Death : C.grammar.r6Heal}>R6</span>
																{/if}
																{#if r.wordClass}
																	<span class="gr-flag gr-class" title={C.grammar.wordClass(r.wordClass)}>WKL</span>
																{/if}
																{#each r.matchedRules as mr (mr.id)}
																	<span class="gr-flag gr-rule" title={mr.focus}>{mr.id}</span>
																{/each}
																{#if r.grammar}
																	{#if !r.grammar.r65.valid}
																		<span class="gr-flag gr-invalid" title={C.grammar.r65Fail(r.grammar.r65.reason ?? '')}>R65</span>
																	{/if}
																	{#if r.grammar.connective}
																		<span class="gr-flag gr-connective" title={C.grammar.connective}>KON</span>
																	{:else}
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
																	{/if}
																{/if}
															</span>
														{/if}
													</span>
													{#if r.postMarkers.includes('plant')}
														<span class="tok-mrk tok-mrk--plant" aria-hidden="true" title={"{plant}"}>✿</span>
													{/if}
													{#if r.postMarkers.includes('lineEnd')}
														<span class="tok-mrk tok-mrk--line-end" aria-hidden="true" title={C.markLineEnd}>↵</span>
													{/if}
													{#if r.postMarkers.includes('colophon')}
														<span class="tok-mrk tok-mrk--colophon" aria-hidden="true" title={C.markColophon}>⊢</span>
													{/if}
												{/each}
											</div>
										</div>

										<!-- Word-for-word table -->
										<div class="para-subsec">
											<span class="lbl-xs panel-label">{C.panels.gloss}</span>
											<div class="table-wrap">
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
														{#each p.results as r, j ('g-' + p.id + '-' + r.word + '-' + j)}
															<tr class:row-unknown={!r.lookup}>
																<td class="g-eva" class:g-eva--uncertain={r.uncertain}>{r.word}</td>
																<td class="g-heb" lang="he" dir="rtl">{r.lookup ? r.lookup.heb : '—'}</td>
																<td class="g-de">{r.lookup ? r.lookup.de : C.unknown}</td>
																<td class="g-st" class:g5={r.lookup && isConf5(r.lookup.confidenceStars)}>{r.lookup ? toStars(r.lookup.confidenceStars) : '—'}</td>
																<td class="lbl-xs g-kind">
																	{r.lookup ? (r.lookup.kind ?? getLexiconKind(r.lookup)) : '—'}
																	{#if r.wordClass}<span class="g-class" title={C.grammar.wordClass(r.wordClass)}>· {r.wordClass}</span>{/if}
																	{#each r.matchedRules as mr (mr.id)}<span class="g-class g-rule" title={mr.focus}>· {mr.id}</span>{/each}
																	{#if r.postMarkers.includes('plant')}<span class="g-mrk g-mrk--plant" title={"{plant}"}>✿</span>{/if}
																	{#if r.postMarkers.includes('lineEnd')}<span class="g-mrk g-mrk--line-end" title={C.markLineEnd}>↵</span>{/if}
																	{#if r.postMarkers.includes('colophon')}<span class="g-mrk g-mrk--colophon" title={C.markColophon}>⊢</span>{/if}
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

			<!-- Folio browser (sticky sidebar) -->
			<aside class="folio-col" aria-label={C.folioAreaAriaLabel}>
				<header class="col-header">
					<span class="lbl-xs panel-label" id="lbl-folio">{C.panels.folio}</span>
				</header>

				<input
					class="folio-filter"
					type="search"
					bind:value={folioFilter}
					placeholder={C.folioFilterPlaceholder}
					aria-label={C.folioFilterAriaLabel}
					spellcheck="false"
					autocomplete="off"
				/>

				<nav class="folio-keyboard" aria-labelledby="lbl-folio">
					{#each filteredFolioGroups as group (group.q)}
						<details class="folio-group" open={Boolean(folioFilter.trim()) || group.pages.includes(loadedFolioId)}>
							<summary class="folio-group-label">{pick(group.label, getLocale())}</summary>
							<div class="folio-btns">
								{#each group.pages as folioId (folioId)}
									<Button
										variant="ghost"
										size="xs"
										mono
										dark
										active={loadedFolioId === folioId && isLoadedInput}
										activeVariant="soft"
										tone="warning"
										onclick={() => selectFolio(folioId)}
										aria-label={C.folioLoadAriaLabel(folioId)}
									>{folioId}</Button>
								{/each}
							</div>
						</details>
					{:else}
						<p class="folio-empty">{C.folioNoMatch}</p>
					{/each}
				</nav>

				{#if isLoadedInput && loadedParaInfos?.length}
					<div class="folio-para-list">
						{#each loadedParaInfos as info, i (info.id)}
							<Button
								variant="ghost"
								size="2xs"
								mono
								dark
								active={isOpen(i)}
								activeVariant="soft"
								tone="warning"
								onclick={() => { expandAll = false; openPhrase = i; accordionEl?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
							>{info.id}</Button>
						{/each}
					</div>
				{/if}

				{#if folioMsg}
					<p class="folio-status" class:ok={folioType === 'ok'} class:error={folioType === 'error'}>
						{folioMsg}
					</p>
				{/if}
			</aside>

		</div>
	</div>
</Section>

<style>
	/* ── Dark lab panel ───────────────────────────────── */

	.tr-lab {
		padding: 1.5rem 2.5rem;
		background: var(--dark-bg);
		color: var(--dark-text);
		container-type: inline-size;

		& :global(a) {
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
			text-decoration-color: color-mix(in srgb, var(--gold) 40%, transparent);

			&:hover, &:focus-visible {
				color: var(--dark-text);
				text-decoration-color: var(--dark-border);
			}
		}
	}

	/* ── Intro / methodology ──────────────────────────── */

	.tr-meta {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(260px, 380px);
		gap: 1.4rem 2rem;
		align-items: start;
		padding-bottom: 1.2rem;
		margin-bottom: 1.2rem;
		border-bottom: 1px solid var(--dark-border);

		@container (max-width: 760px) {
			grid-template-columns: 1fr;
		}
	}

	.tr-intro {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: 1.65;
		color: var(--dark-text-dim);

		&::first-letter {
			float: left;
			font-family: var(--font-display);
			font-size: 3.2rem;
			line-height: .8;
			margin: .08rem .22rem 0 0;
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		}
	}

	:global(.tr-method-note) {
		margin: 0;
		font-size: var(--text-xs);
	}

	/* ── Panel labels ─────────────────────────────────── */

	.panel-label {
		letter-spacing: .16em;
		color: var(--dark-text-dim);
	}

	/* ── Workbench grid ───────────────────────────────── */

	.tr-workbench {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(320px, 442px);
		gap: 1.2rem;
		align-items: start;

		@container (max-width: 760px) {
			grid-template-columns: 1fr;

			& .folio-col { order: -1; position: static; }
		}
	}

	.tr-main {
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
		min-width: 0;
	}

	.col-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .5rem;
		margin-bottom: .4rem;
		min-height: 1.4rem;
	}

	/* ── EVA input ────────────────────────────────────── */

	.input-col {
		display: flex;
		flex-direction: column;
		gap: .45rem;
	}

	.eva-input {
		width: 100%;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--dark-text);
		background: var(--dark-surface);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		padding: .55rem .75rem;
		resize: vertical;
		min-height: 140px;
		line-height: 1.7;
		outline: none;
		transition: border-color var(--t-norm), background var(--t-norm);

		&:focus {
			border-color: color-mix(in srgb, var(--gold) 55%, transparent);
			background: color-mix(in srgb, var(--dark-text) 4%, var(--dark-surface));
			box-shadow: 0 0 0 3px color-mix(in srgb, var(--gold) 12%, transparent);
		}

		&::placeholder {
			color: var(--dark-text-mid);
			opacity: .65;
			font-style: italic;
		}
	}

	/* ── Textarea wrapper / clear ─────────────────────── */

	.textarea-wrap {
		position: relative;

		& .tr-clear {
			position: absolute;
			top: .35rem;
			right: .35rem;
			display: grid;
			place-content: center;
			width: 1.6rem;
			height: 1.6rem;
			padding: 0;
			border: 1px solid transparent;
			border-radius: var(--radius-md);
			background: transparent;
			color: var(--dark-text-mid);
			font-family: var(--font-ui);
			font-size: var(--text-sm);
			line-height: 1;
			cursor: pointer;
			opacity: 0;
			transition: opacity var(--t-norm), color var(--t-fast), background var(--t-fast), border-color var(--t-fast);

			&:hover, &:focus-visible {
				background: color-mix(in srgb, var(--red) 16%, transparent);
				border-color: color-mix(in srgb, var(--red) 45%, transparent);
				color: color-mix(in srgb, var(--red) 75%, var(--dark-text));
			}

			&:focus-visible {
				outline: 2px solid color-mix(in srgb, var(--gold) 65%, var(--dark-text));
				outline-offset: 1px;
			}
		}

		&:hover .tr-clear,
		&:focus-within .tr-clear {
			opacity: 1;
		}
	}

	/* ── Example buttons ──────────────────────────────── */

	.example-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
	}

	/* ── Hebrew / German output ───────────────────────── */

	.result-heb {
		max-height: 10rem;
		font-family: var(--font-hebrew);
		font-size: var(--text-xl);
		direction: rtl;
		line-height: 2.1;
		color: color-mix(in srgb, var(--blue) 70%, var(--dark-text));
		background: color-mix(in srgb, var(--dark-text) 4%, var(--dark-bg));
		border: 1px solid color-mix(in srgb, var(--blue) 32%, transparent);
		border-radius: var(--radius-md);
		padding: .45rem .75rem;
		word-break: break-word;
		overflow: auto;
	}

	.result-de {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: var(--text-base);
		color: var(--dark-text-dim);
		padding: .45rem 0 .45rem .75rem;
		border-left: 2px solid color-mix(in srgb, var(--gold) 60%, transparent);
		min-height: 1.8rem;
		line-height: 1.5;
	}

	/* ── Folio panel ──────────────────────────────────── */

	.folio-col {
		position: sticky;
		top: calc(var(--nav-h) + var(--tool-bar-h, 0px) + 1rem);
		display: flex;
		flex-direction: column;
		gap: 0;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		overflow: hidden;
		background: var(--dark-surface);
	}

	.folio-col .col-header {
		background: color-mix(in srgb, var(--dark-text) 6%, var(--dark-surface));
		border-bottom: 1px solid var(--dark-border);
		padding: .4rem .7rem;
		margin-bottom: 0;
	}

	.folio-filter {
		margin: .5rem .6rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text);
		background: var(--dark-bg);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		padding: .3rem .55rem;
		outline: none;
		transition: border-color var(--t-norm);

		&:focus { border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
		&::placeholder { color: var(--dark-text-mid); opacity: .65; }
	}

	.folio-keyboard {
		display: flex;
		flex-direction: column;
		gap: 0;
		overflow: auto;
		max-height: min(36vh, 300px);
		border-top: 1px solid var(--dark-border);
	}

	.folio-empty {
		margin: 0;
		padding: .6rem .7rem;
		font-size: var(--text-xs);
		color: var(--dark-text-mid);
		font-style: italic;
	}

	.folio-group {
		border-bottom: 1px solid var(--dark-border);

		&:last-child { border-bottom: none; }
	}

	.folio-group-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		color: var(--dark-text-dim);
		background: color-mix(in srgb, var(--dark-text) 3%, var(--dark-surface));
		padding: .25rem .6rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: .5rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		cursor: pointer;
		transition: background var(--t-fast);

		&::after {
			content: '▸';
			font-size: var(--text-xs);
			opacity: .45;
			transition: transform var(--t-fast);
			flex-shrink: 0;
		}

		.folio-group[open] &::after { transform: rotate(90deg); }
		&:hover { background: color-mix(in srgb, var(--dark-text) 7%, var(--dark-surface)); }

		&:focus-visible {
			outline: 2px solid color-mix(in srgb, var(--gold) 65%, var(--dark-text));
			outline-offset: -2px;
		}
	}

	.folio-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
		padding: .4rem .6rem;
		background: var(--dark-bg);
	}

	.folio-para-list {
		max-height: 9rem;
		overflow: auto;
		display: flex;
		flex-wrap: wrap;
		gap: .2rem;
		padding: .4rem .6rem;
		border-top: 1px solid var(--dark-border);
		background: color-mix(in srgb, var(--dark-text) 3%, var(--dark-surface));
	}

	.folio-status {
		padding: .3rem .7rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);
		border-top: 1px solid var(--dark-border);
		background: var(--dark-surface);
		margin: 0;
		line-height: 1.4;

		&.ok    { color: color-mix(in srgb, var(--green) 62%, var(--dark-text)); }
		&.error { color: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }
	}

	/* ── Coverage summary ─────────────────────────────── */

	.tr-summary {
		display: grid;
		grid-template-columns: auto minmax(7rem, 1fr) auto auto;
		align-items: center;
		gap: .4rem .9rem;
		padding: .7rem .8rem;
		background: var(--dark-surface);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);

		@container (max-width: 620px) {
			grid-template-columns: auto 1fr auto;
			& .tr-sum-read { grid-column: 2 / -1; }
		}
	}

	.tr-sum-left {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: .15rem;
		min-width: 4.6rem;
	}

	.tr-sum-value {
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: var(--text-xl);
		line-height: 1;
	}

	.tr-sum-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .1em;
		text-transform: uppercase;
		color: var(--dark-text-mid);
	}

	.tr-sum-bar {
		position: relative;
		height: 10px;
		background: var(--dark-bg);
		border: 1px solid var(--dark-border);
		overflow: hidden;
	}

	.tr-sum-bar-fill {
		display: block;
		height: 100%;
		background: color-mix(in srgb, var(--gold) 55%, var(--dark-text));
		transition: width var(--t-slower) ease;
	}

	.tr-summary--high .tr-sum-value { color: color-mix(in srgb, var(--green) 60%, var(--dark-text)); }
	.tr-summary--high .tr-sum-bar-fill { background: color-mix(in srgb, var(--green) 60%, var(--dark-text)); }

	.tr-summary--low .tr-sum-value { color: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }
	.tr-summary--low .tr-sum-bar-fill { background: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }

	.tr-sum-frac {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);
		white-space: nowrap;
	}

	.tr-sum-read {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		white-space: nowrap;
		cursor: default;
	}

	/* ── Paragraph accordion ─────────────────────────── */

	.para-accordion {
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		overflow: hidden;
	}

	.para-acc-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .75rem;
		padding: .4rem .75rem;
		background: color-mix(in srgb, var(--dark-text) 6%, var(--dark-surface));
		border-bottom: 1px solid var(--dark-border);
	}

	.para-acc-chips {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: .3rem;
	}

	.para-group-hd {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--dark-text-mid);
		background: color-mix(in srgb, var(--dark-text) 3%, transparent);
		padding: .3rem .75rem;
		border-bottom: 1px solid var(--dark-border);
	}

	.para-item {
		border-bottom: 1px solid color-mix(in srgb, var(--dark-border) 70%, transparent);

		&:last-child { border-bottom: none; }

		& :global(.btn--full) {
			justify-content: flex-start;
			gap: .55rem;
			padding: .33rem .75rem;
		}
	}

	.para-hd-chevron {
		font-size: var(--text-xs);
		color: var(--dark-text-mid);
		flex-shrink: 0;
		width: 1ch;
		line-height: 1;
	}

	.para-hd-id {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		font-weight: 700;
		flex-shrink: 0;
		white-space: nowrap;
	}

	.para-hd-preview {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);
		flex: 1;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.para-hd-cov {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);
		background: color-mix(in srgb, var(--dark-text) 8%, transparent);
		border: 1px solid var(--dark-border);
		padding: 0 .35rem;
		flex-shrink: 0;

		&.para-hd-cov--high {
			background: color-mix(in srgb, var(--green) 16%, transparent);
			border-color: color-mix(in srgb, var(--green) 40%, transparent);
			color: color-mix(in srgb, var(--green) 62%, var(--dark-text));
		}

		&.para-hd-cov--mid {
			background: color-mix(in srgb, var(--gold) 18%, transparent);
			border-color: color-mix(in srgb, var(--gold) 42%, transparent);
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		}

		&.para-hd-cov--low {
			background: color-mix(in srgb, var(--red) 16%, transparent);
			border-color: color-mix(in srgb, var(--red) 40%, transparent);
			color: color-mix(in srgb, var(--red) 62%, var(--dark-text));
		}
	}

	.para-body {
		padding: .8rem .85rem .95rem;
		background: var(--dark-surface);
		display: flex;
		flex-direction: column;
		gap: .9rem;
		border-top: 1px solid color-mix(in srgb, var(--dark-border) 60%, transparent);
	}

	.para-reading {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
		gap: .9rem 1.2rem;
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
		padding: .4rem;
		background: color-mix(in srgb, var(--dark-text) 3%, var(--dark-bg));
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		min-height: 2.2rem;
		align-items: center;
	}

	.tok {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
		padding: .2rem .4rem;
		border: 1px solid transparent;
		cursor: default;
		transition: transform var(--t-fast);

		&:hover { transform: translateY(-1px); }

		&.found   { background: color-mix(in srgb, var(--green) 15%, transparent); border-color: color-mix(in srgb, var(--green) 35%, transparent); }
		&.prefix  { background: color-mix(in srgb, var(--gold) 17%, transparent); border-color: color-mix(in srgb, var(--gold) 40%, transparent); }
		&.grapheme { background: color-mix(in srgb, var(--dark-text) 5%, transparent); border-color: var(--dark-border); }
		&.unknown { background: color-mix(in srgb, var(--red) 14%, transparent);  border-color: color-mix(in srgb, var(--red) 32%, transparent); }

		&.tok--uncertain { opacity: .72; }
	}

	.tok-eva {
		font-family: var(--font-mono);
		color: var(--dark-text);
		font-size: var(--text-mono);
		line-height: 1.2;
	}

	.tok-heb {
		font-family: var(--font-hebrew);
		font-size: var(--text-sm);
		color: color-mix(in srgb, var(--blue) 70%, var(--dark-text));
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
		font-size: var(--text-mono);
		line-height: 1;
		padding: .08rem .22rem;
		white-space: nowrap;
	}

	.gr-invalid   { background: color-mix(in srgb, var(--red) 18%, transparent); color: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }
	.gr-cap       { background: color-mix(in srgb, var(--gold) 18%, transparent); color: color-mix(in srgb, var(--gold) 70%, var(--dark-text)); }
	.gr-warn      { background: color-mix(in srgb, var(--gold) 13%, transparent); color: color-mix(in srgb, var(--gold) 65%, var(--dark-text)); }
	.gr-connective { background: color-mix(in srgb, var(--blue) 16%, transparent); color: color-mix(in srgb, var(--blue) 70%, var(--dark-text)); }
	.gr-class      { background: color-mix(in srgb, var(--violet) 18%, transparent); color: color-mix(in srgb, var(--violet) 75%, var(--dark-text)); }
	.gr-rule       { background: color-mix(in srgb, var(--teal) 18%, transparent); color: color-mix(in srgb, var(--teal) 75%, var(--dark-text)); }
	.gr-prog-death { background: color-mix(in srgb, var(--red) 14%, transparent); color: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }
	.gr-prog-heal  { background: color-mix(in srgb, var(--green) 17%, transparent); color: color-mix(in srgb, var(--green) 62%, var(--dark-text)); }

	/* Structural marker glyphs in the token row */

	.tok-mrk {
		display: inline-flex;
		align-items: center;
		font-size: var(--text-xs);
		line-height: 1;
		opacity: .55;
		user-select: none;
		flex-shrink: 0;

		&.tok-mrk--plant    { color: color-mix(in srgb, var(--green) 62%, var(--dark-text)); opacity: .7; font-size: var(--text-xs); }
		&.tok-mrk--line-end { color: var(--dark-text-mid); }
		&.tok-mrk--colophon { color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));  opacity: .8; }
	}

	/* Marker glyphs in the type column */

	.g-mrk {
		margin-left: .25rem;
		font-size: var(--text-xs);
		opacity: .6;
		cursor: default;

		&.g-mrk--plant    { color: color-mix(in srgb, var(--green) 62%, var(--dark-text)); }
		&.g-mrk--line-end { color: var(--dark-text-mid); }
		&.g-mrk--colophon { color: color-mix(in srgb, var(--gold) 70%, var(--dark-text)); }
	}

	/* ── Gloss table ──────────────────────────────────── */

	.gloss-table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-xs);

		& th {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .1em;
			text-transform: uppercase;
			color: var(--dark-text-dim);
			padding: .3rem .5rem;
			border-bottom: 1.5px solid var(--dark-border);
			text-align: left;
			background: color-mix(in srgb, var(--dark-text) 5%, var(--dark-surface));
			white-space: nowrap;
		}

		& td {
			padding: .28rem .5rem;
			border-bottom: 1px solid var(--dark-border);
			vertical-align: baseline;
		}

		& tr:last-child td  { border-bottom: none; }
		& tr:hover td       { background: color-mix(in srgb, var(--dark-text) 4%, transparent); }
		& tr.row-unknown td { opacity: .6; }

		& .g-eva { font-family: var(--font-mono); color: var(--dark-text); white-space: nowrap;
			&.g-eva--uncertain { opacity: .72; font-style: italic; }
		}
		& .g-heb { font-family: var(--font-hebrew); font-size: var(--text-sm); color: color-mix(in srgb, var(--blue) 70%, var(--dark-text)); }
		& .g-de  { font-style: italic; color: var(--dark-text-dim); }
		& .g-st  {
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
			font-size: var(--text-xs);
			white-space: nowrap;
			&.g5 { color: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }
		}
		& .g-kind {
			letter-spacing: .08em;
			white-space: nowrap;
		}
		& .g-class {
			margin-left: .3rem;
			letter-spacing: normal;
			color: color-mix(in srgb, var(--violet) 75%, var(--dark-text));
			cursor: default;

			&.g-rule { color: color-mix(in srgb, var(--teal) 75%, var(--dark-text)); }
		}
	}

	/* ── Mobile ───────────────────────────────────────── */

	@media (max-width: 1200px) {
		.tr-lab { padding-inline: 1.8rem; }
	}

	@container (max-width: 480px) {
		.tr-lab { padding: 1rem; }
	}

	@media print {
		#translator-tool {
			display: none;
		}
	}
</style>
