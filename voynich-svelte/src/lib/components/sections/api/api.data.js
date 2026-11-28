/**
 * Bilingual API documentation source. Every localizable string is stored as
 * `{ en, de }`. `resolveApiData(locale)` returns a deep copy in which all of
 * those fields are collapsed to plain strings, matching the resolved shapes
 * the UI and the Markdown export consume.
 *
 * @typedef {{ en: string, de: string }} L10n
 *
 * Categories serving the archived Hebrew reading model carry `archived`: one sentence shown
 * under the category heading and in the Markdown export, which lists them only briefly.
 * They come last.
 *
 * @typedef {{
 *   name: string,
 *   in: 'path' | 'query',
 *   type: 'string' | 'number' | 'boolean',
 *   required?: boolean,
 *   default?: string | number | boolean,
 *   placeholder?: L10n,
 *   min?: number,
 *   max?: number,
 *   desc: L10n,
 * }} ApiParamSource
 *
 * @typedef {{ label: L10n, code: string }} ApiExampleSource
 *
 * @typedef {{
 *   id: string,
 *   method: 'GET' | 'POST',
 *   path: string,
 *   short: L10n,
 *   descHtml: L10n,
 *   params?: ApiParamSource[],
 *   responseExample?: Record<string, unknown>,
 *   examples?: ApiExampleSource[],
 * }} ApiEndpointSource
 *
 * @typedef {{
 *   id: string,
 *   label: L10n,
 *   desc: L10n,
 *   color: 'red' | 'blue' | 'green' | 'gold' | 'default',
 *   badge: L10n,
 *   archived?: L10n,
 *   endpoints: ApiEndpointSource[],
 * }} ApiCategorySource
 *
 * @typedef {{
 *   name: string,
 *   in: 'path' | 'query',
 *   type: 'string' | 'number' | 'boolean',
 *   required?: boolean,
 *   default?: string | number | boolean,
 *   placeholder?: string,
 *   min?: number,
 *   max?: number,
 *   desc: string,
 * }} ApiParam
 *
 * @typedef {{ label: string, code: string }} ApiExample
 *
 * @typedef {{
 *   id: string,
 *   method: 'GET' | 'POST',
 *   path: string,
 *   short: string,
 *   descHtml: string,
 *   params?: ApiParam[],
 *   responseExample?: Record<string, unknown>,
 *   examples?: ApiExample[],
 * }} ApiEndpoint
 *
 * @typedef {{
 *   id: string,
 *   label: string,
 *   desc: string,
 *   color: 'red' | 'blue' | 'green' | 'gold' | 'default',
 *   badge: string,
 *   archived?: string,
 *   endpoints: ApiEndpoint[],
 * }} ApiCategory
 */

/** @type {ApiCategorySource[]} */
export const API_CATEGORIES = [
	{
		id: 'core-tests',
		label: { en: 'Core tests', de: 'Kern-Tests' },
		desc: { en: 'Measurements of the manuscript text, with controls', de: 'Messungen am Manuskripttext, mit Kontrollen' },
		color: 'red',
		badge: { en: 'Core test', de: 'Kern-Test' },
		endpoints: [
			{
				id: 'api-entropy',
				method: 'GET',
				path: '/api/entropy',
				short: { en: 'OP3 entropy audit (saved results)', de: 'OP3-Entropie-Audit (gespeicherte Ergebnisse)' },
				descHtml: {
					en: 'Returns the <strong>saved results of the OP3 entropy audit</strong>: the conditional entropy H2 (and H1) of the Voynich manuscript (H layer, word-internal) compared with the WLC reference (Hebrew + Aramaic, each fully vocalized / only Niqqud / unvocalized), plus a generator control value from <code>/api/gibberish/protocol</code> (Ø 3 seeds) and the Naibbe cipher as a competing cipher model. Each row in <code>stats</code> also gives <code>alphabet</code>, the number of distinct characters; H1 and H2 are only comparable together with it. The values come from the reproducible entropy toolkit (<code>op3_entropy_test.py</code>): <strong>static measurements, not computed live</strong>. Key finding: with H2 = 2.122 bit the manuscript lies about 1.22 bit below the vocalized WLC; vowel marking alone therefore does not sufficiently explain the low entropy. <code>toolkit.downloadUrl</code> in the response points to the ZIP with the analysis scripts. No parameters required.',
					de: 'Liefert die <strong>gespeicherten Ergebnisse des OP3-Entropie-Audits</strong>: die Konditionalentropie H2 (und H1) des Voynich-Manuskripts (H-Layer, wortintern) im Vergleich zur WLC-Referenz (Hebräisch + Aramäisch, je voll vokalisiert / nur Niqqud / unvokalisiert) sowie einen Generator-Kontrollwert aus <code>/api/gibberish/protocol</code> (Ø 3 Seeds) und die Naibbe-Chiffre als konkurrierendes Chiffre-Modell. Jede Zeile in <code>stats</code> nennt zusätzlich <code>alphabet</code>, die Zahl verschiedener Zeichen; H1 und H2 sind nur zusammen damit vergleichbar. Die Werte stammen aus dem reproduzierbaren Entropie-Toolkit (<code>op3_entropy_test.py</code>): <strong>statische Messergebnisse, nicht live berechnet</strong>. Kernbefund: Das Manuskript liegt mit H2 = 2,122 bit rund 1,22 bit unter dem vokalisierten WLC; Vokalmarkierung allein erklärt die niedrige Entropie also nicht hinreichend. <code>toolkit.downloadUrl</code> im Response verweist auf das ZIP mit den Analyse-Skripten. Keine Parameter erforderlich.',
				},
				responseExample: {
					version: '9.9.6',
					title: 'Konditionalentropie H2 (OP3-Audit)',
					method: 'Methode: Konditionalentropie H(cᵢ|cᵢ₋₁), ausschließlich wortintern …',
					headline: [
						{ value: '2,122 bit', label: 'Voynich H-Layer H2' },
						{ value: '3,338 bit', label: 'WLC Hebr. vokalisiert (Niqqud) H2' },
						{ value: '3,896 bit', label: 'WLC Hebr. unvokalisiert H2' },
						{ value: '+0,33 bit', label: 'Generator-Abstand zum Manuskript' },
					],
					stats: [
						{ label: 'Voynich H-Layer: EVA (wortintern)', h1: '3,860', h2: '2,122', highlight: 'voynich' },
						{ label: 'WLC Hebräisch: vokalisiert (Niqqud, ohne Kantillation)', h1: '4,833', h2: '3,338', highlight: 'ref' },
						{ label: 'WLC Hebräisch: unvokalisiert', h1: '4,232', h2: '3,896', highlight: 'ref' },
						{ label: 'WLC Aramäisch: vokalisiert (Niqqud)', h1: '4,757', h2: '3,150', highlight: 'ref' },
						{ label: 'WLC Aramäisch: unvokalisiert', h1: '4,242', h2: '3,647', highlight: 'ref' },
						{ label: 'Generator /api/gibberish/protocol (Ø 3 Seeds)', h1: '3,811', h2: '2,451', highlight: 'control' },
					],
					note: 'Niqqud-Vokalisierung senkt H2 im Referenzkorpus um 0,56 bit (3,896 → 3,338). …',
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: {
						name: 'Entropie-Toolkit',
						downloadUrl: 'https://voynich.kiltau.com/downloads/entropy-validation.zip',
						scripts: ['op3_entropy_test.py', 'fetch_wlc.py', 'stolfi.py'],
						note: 'Reproduzierbare Analyse (op3_entropy_test.py); WLC-Referenzkorpus nicht enthalten, Download per Skript (fetch_wlc.py), siehe Toolkit-README.',
					},
				},
				examples: [
					{ label: { en: 'Fetch saved OP3 entropy metrics', de: 'Gespeicherte OP3-Entropie-Kennzahlen abrufen' }, code: 'curl http://localhost:5173/api/entropy' },
				],
			},
			{
				id: 'api-zipf',
				method: 'GET',
				path: '/api/zipf',
				short: { en: 'Zipf rank-frequency curves', de: 'Zipf-Rang-Häufigkeitskurven' },
				descHtml: {
					en: 'Returns rank-frequency (Zipf) statistics: <code>series</code> holds the <strong>live</strong> Voynich curves (<code>voynich</code>, <code>voynichA</code>, <code>voynichB</code> by Currier language, every consensus token counted; <code>voynichBMatched</code> = a random sample of B\'s tokens of A\'s size, seed <code>meta.matchSeed</code>, because α, types and hapax depend strongly on corpus size) and a <code>control</code> of as many pseudo-words from the project\'s Markov generator as the corpus has tokens; <code>reference</code> holds the <strong>static</strong> size-matched reference curves from the Zipf toolkit (Hebrew, Aramaic, Arabic in two scripts, and the Naibbe ciphertext as a competing cipher model). Each series has <code>tokens</code>, <code>types</code>, <code>hapax</code>, <code>alpha</code> (negated least-squares slope of ln f on ln rank over ranks 1–1000, types with f ≥ 2), <code>r2</code> and <code>curve</code> ([rank, relative frequency] at log-spaced ranks); Voynich series also list their 25 most frequent words in <code>top</code>.',
					de: 'Liefert Rang-Häufigkeits-Statistiken (Zipf): <code>series</code> enthält die <strong>live</strong> berechneten Voynich-Kurven (<code>voynich</code>, <code>voynichA</code>, <code>voynichB</code> nach Currier-Sprache, jedes Konsens-Token zählt; <code>voynichBMatched</code> = Zufallsstichprobe der B-Tokens in A-Größe, Seed <code>meta.matchSeed</code>, weil α, Typen und Hapax stark von der Korpusgröße abhängen) und eine <code>control</code> aus so vielen Pseudowörtern des projekteigenen Markov-Generators, wie das Korpus Tokens hat; <code>reference</code> enthält die <strong>statischen</strong>, größenabgeglichenen Referenzkurven aus dem Zipf-Toolkit (Hebräisch, Aramäisch, Arabisch in zwei Schriften und den Naibbe-Chiffretext als konkurrierendes Chiffre-Modell). Jede Serie hat <code>tokens</code>, <code>types</code>, <code>hapax</code>, <code>alpha</code> (negierte Kleinste-Quadrate-Steigung von ln f auf ln Rang über die Ränge 1–1000, Typen mit f ≥ 2), <code>r2</code> und <code>curve</code> ([Rang, relative Häufigkeit] an logarithmisch verteilten Rängen); Voynich-Serien nennen zusätzlich ihre 25 häufigsten Wörter in <code>top</code>.',
				},
				params: [
					{ name: 'seed', in: 'query', type: 'number', default: 1, desc: { en: 'Seed of the generator control.', de: 'Seed der Generator-Kontrolle.' } },
				],
				responseExample: {
					version: '9.12.0',
					params: { seed: 1 },
					meta: { fitMaxRank: 1000 },
					series: {
						voynich: { tokens: 39144, types: 7870, hapax: 5226, alpha: 1.011, r2: 0.979, curve: [[1, 0.0232], [2, 0.0148]], top: [{ rank: 1, word: 'daiin', count: 908 }] },
						control: { tokens: 39144, types: 21629, hapax: 14951, alpha: 0.405, r2: 0.972, curve: [[1, 0.0013]] },
					},
					reference: { wlc: { tokens: 37786, types: 10204, hapax: 6338, alpha: 0.816, r2: 0.9953, corpusTokens: 284635, parts: 25, curve: [[1, 0.0238]] } },
					toolkit: { downloadUrl: 'https://voynich.kiltau.com/downloads/zipf-validation.zip', scripts: ['zipf_reference.py', 'fetch_wlc.py', 'fetch_mishnah.py'] },
				},
				examples: [
					{ label: { en: 'Curves with the default control', de: 'Kurven mit Standard-Kontrolle' }, code: 'curl http://localhost:5173/api/zipf' },
					{ label: { en: 'Control with another seed', de: 'Kontrolle mit anderem Seed' }, code: "curl 'http://localhost:5173/api/zipf?seed=7'" },
				],
			},
			{
				id: 'api-hapax',
				method: 'GET',
				path: '/api/hapax',
				short: { en: 'Hapax check: are single-occurrence types names?', de: 'Hapax-Check: sind Einmalwörter Namen?' },
				descHtml: {
					en: 'Runs the <strong>hapax check</strong> (OP16) live on the majority consensus with certain tokens: the hapax share of tokens in labels and at paragraph starts against a position shuffle of the same tokens, and the edit distance of hapax types to the nearest frequent type against a Markov-2 control. It also reports the share at the start, the end and in the middle of running-text lines against the same shuffle (<code>lineFirst</code>, <code>lineLast</code>, <code>lineMid</code>; paragraph starts and lines with a single token count for none of the three). Returns shares, token counts, control bands, the distance comparison and a verdict (<code>names</code>, <code>form</code> or <code>none</code>); the verdict does not use the line positions. With <code>list=true</code> it returns the hapax occurrences as a filterable, paged table (register, paragraph start, nearest frequent type). Same seed, same numbers; the Python audit tool reproduces them exactly.',
					de: 'Führt den <strong>Hapax-Check</strong> (OP16) live auf dem Mehrheitskonsens mit sicheren Tokens aus: den Hapax-Anteil der Tokens in Labels und am Absatzanfang gegen einen Positions-Shuffle derselben Tokens sowie den Editierabstand der Hapax-Typen zum nächsten häufigen Typ gegen eine Markov-2-Kontrolle. Dazu kommt der Anteil am Anfang, am Ende und in der Mitte der Fließtextzeilen gegen denselben Shuffle (<code>lineFirst</code>, <code>lineLast</code>, <code>lineMid</code>; Absatzanfänge und Zeilen mit nur einem Token zählen für keine der drei). Liefert Anteile, Tokenzahlen, Kontrollbänder, den Abstandsvergleich und einen Befund (<code>names</code>, <code>form</code> oder <code>none</code>); der Befund nutzt die Zeilenpositionen nicht. Mit <code>list=true</code> kommen die Hapax-Vorkommen als filterbare, seitenweise Tabelle (Register, Absatzanfang, nächster häufiger Typ). Gleicher Seed, gleiche Zahlen; das Python-Audit-Werkzeug reproduziert sie exakt.',
				},
				params: [
					{ name: 'seed', in: 'query', type: 'number', default: 42, desc: { en: 'Seed of the shuffle and the sampling.', de: 'Seed von Shuffle und Stichprobe.' } },
					{ name: 'shuffles', in: 'query', type: 'number', default: 200, desc: { en: 'Position shuffles (20 to 1000).', de: 'Positions-Shuffles (20 bis 1000).' } },
					{ name: 'sample', in: 'query', type: 'number', default: 600, desc: { en: 'Hapax types sampled for the distance test (50 to 2000).', de: 'Für den Abstandstest gezogene Hapax-Typen (50 bis 2000).' } },
					{ name: 'frequent', in: 'query', type: 'number', default: 10, desc: { en: 'Minimum occurrences of a frequent type (3 to 100).', de: 'Mindestvorkommen eines häufigen Typs (3 bis 100).' } },
					{ name: 'list', in: 'query', type: 'boolean', desc: { en: 'true returns the table of hapax occurrences instead of the test.', de: 'true liefert die Tabelle der Hapax-Vorkommen statt des Tests.' } },
					{ name: 'register', in: 'query', type: 'string', placeholder: { en: 'label', de: 'label' }, desc: { en: 'Table filter: label, text or other.', de: 'Tabellenfilter: label, text oder other.' } },
					{ name: 'start', in: 'query', type: 'boolean', desc: { en: 'Table filter: only paragraph starts.', de: 'Tabellenfilter: nur Absatzanfänge.' } },
					{ name: 'q', in: 'query', type: 'string', desc: { en: 'Table filter: EVA substring.', de: 'Tabellenfilter: EVA-Teilstring.' } },
					{ name: 'nearest', in: 'query', type: 'boolean', desc: { en: 'Add the nearest frequent type and its distance to each row.', de: 'Nächsten häufigen Typ und Abstand je Zeile ergänzen.' } },
					{ name: 'limit', in: 'query', type: 'number', default: 100, desc: { en: 'Rows per page (1 to 500).', de: 'Zeilen pro Seite (1 bis 500).' } },
					{ name: 'offset', in: 'query', type: 'number', default: 0, desc: { en: 'First row of the page.', de: 'Erste Zeile der Seite.' } },
				],
				responseExample: {
					version: '9.17.0',
					params: { seed: 42, shuffles: 200, frequent: 10, sample: 600, cap: 4 },
					totals: { tokens: 35510, types: 6811, hapaxTypes: 4491, hapaxShare: 0.659, labelTokens: 320, startTokens: 713, lineFirstTokens: 3177, lineLastTokens: 3890, lineMidTokens: 22968 },
					observed: { label: 0.291, text: 0.114, start: 0.404, otherText: 0.107, lineFirst: 0.146, lineLast: 0.168, lineMid: 0.092, startPlain: 0.214 },
					bands: {
						label: { lo: 0.084, mean: 0.118, hi: 0.159 },
						start: { lo: 0.095, mean: 0.117, hi: 0.14 },
						lineFirst: { lo: 0.106, mean: 0.116, hi: 0.126 },
						lineLast: { lo: 0.107, mean: 0.116, hi: 0.126 },
						lineMid: { lo: 0.114, mean: 0.116, hi: 0.119 },
					},
					distance: { real: { hapax: 1.82, other: 1.33, n: 598 }, control: { hapax: 2.23, other: 1.64, n: 583, hapaxShare: 0.7 } },
					holds: { labels: true, starts: true, startsPlain: true, form: false },
					verdict: 'names',
				},
				examples: [
					{ label: { en: 'The test with the release seed', de: 'Der Test mit dem Release-Seed' }, code: 'curl http://localhost:5173/api/hapax' },
					{ label: { en: 'Hapaxes in labels with their nearest frequent type', de: 'Hapaxe in Labels mit ihrem nächsten häufigen Typ' }, code: "curl 'http://localhost:5173/api/hapax?list=true&register=label&nearest=true&limit=20'" },
				],
			},
			{
				id: 'api-word-length',
				method: 'GET',
				path: '/api/word-length',
				short: { en: 'Word-length distribution (saved results)', de: 'Wortlängenverteilung (gespeicherte Ergebnisse)' },
				descHtml: {
					en: 'Returns the <strong>saved results of the word-length measurement</strong>: compares the word-length distribution of the Voynich manuscript (H/C/F layers, in EVA and mapped to Hebrew letters) with Hebrew and Aramaic references (Mishnah, WLC Hebrew/Aramaic) and Italian/Latin control texts, each with metrics (n, mean, sd, CV, QCD, skewness, excess kurtosis, entropy H), window concentration, length histogram, and shifted binomial fit (TVD). Measured with the reproducible toolkit (<code>op1_length_test.py</code>): <strong>static measurements, not computed live</strong>. Key finding: the Voynich coefficient of variation (CV 0.347) lies within the reference range (0.326–0.363), and the 4–8 glyph window covers 79.69% of all tokens. <code>toolkit.downloadUrl</code> in the response points to the ZIP with the analysis scripts. No parameters required.',
					de: 'Liefert die <strong>gespeicherten Ergebnisse der Wortlängenmessung</strong>: vergleicht die Wortlängenverteilung des Voynich-Manuskripts (H-/C-/F-Layer, in EVA und auf hebräische Buchstaben zugeordnet) mit hebräischen und aramäischen Referenzen (Mischna, WLC Hebräisch/Aramäisch) und italienisch/lateinischen Kontrolltexten, je mit Kennzahlen (n, Mittel, sd, CV, QCD, Schiefe, ExKurt, Entropie H), Fensterkonzentration, Längenhistogramm, und verschobenem Binomialfit (TVD). Gemessen mit dem reproduzierbaren Toolkit (<code>op1_length_test.py</code>): <strong>statische Messergebnisse, nicht live berechnet</strong>. Kernbefund: Der Voynich-Variationskoeffizient (CV 0,347) liegt im Bereich der Referenzen (0,326–0,363), und das 4–8-Glyphen-Fenster deckt 79,69 % aller Tokens ab. <code>toolkit.downloadUrl</code> im Response verweist auf das ZIP mit den Analyse-Skripten. Keine Parameter erforderlich.',
				},
				responseExample: {
					version: '9.9.6',
					title: 'Wortlängenverteilung',
					corpusNote: '226 lokale Stolfi-Transkriptionen (224 Folios), H-/C-/F-Layer, …',
					method: 'Methode: EVA-Tokens über stolfi.tokenize() …',
					headline: [
						{ value: '0,347', label: 'CV Voynich H-Layer (EVA)' },
						{ value: '0,331', label: 'CV Mischna' },
						{ value: '0,326 / 0,363', label: 'CV WLC Hebr. / Aram.' },
						{ value: '79,69 %', label: '4–8-Fenster (Voynich)' },
					],
					distStats: {
						columns: ['Verteilung', 'n', 'Mittel', 'sd', 'CV', 'QCD', 'Schiefe', 'ExKurt', 'H (bit)'],
						rows: [
							{ label: 'Voynich H-Layer: EVA-Glyphen', n: '37.049', mean: '5,05', sd: '1,75', cv: '0,347', qcd: '0,200', skew: '+0,088', kurt: '+0,245', h: '2,836', highlight: 'voynich' },
							{ label: 'WLC Hebräisch: Token, Buchstaben', n: '284.635', mean: '3,92', sd: '1,28', cv: '0,326', qcd: '0,250', skew: '+0,393', kurt: '−0,094', h: '2,345', highlight: 'ref' },
							{ label: 'Mischna (Sefaria): Token, Buchstaben', n: '187.055', mean: '4,02', sd: '1,33', cv: '0,331', qcd: '0,250', skew: '+0,409', kurt: '−0,080', h: '2,409', highlight: 'ref' },
						],
						note: 'Der Variationskoeffizient (CV) des Voynich-Korpus liegt oberhalb des mischnischen …',
					},
					windowConcentration: {
						columns: ['Verteilung', 'bestes 3er-Fenster', 'bestes 5er-Fenster'],
						rows: [
							{ label: 'Voynich H-Layer: EVA-Glyphen', best3: '4–6: 63,19 %', best5: '3–7: 84,43 %' },
							{ label: 'WLC Hebräisch: Token, Buchstaben', best3: '3–5: 74,27 %', best5: '2–6: 97,32 %', highlight: 'ref' },
						],
						note: 'Das Fenster 4–8 EVA-Glyphen fasst 79,69 % der Tokens …',
					},
					lengthHistogram: {
						columns: ['Voynich EVA', 'Voynich zugeordnet', 'Mischna', 'WLC Hebr.'],
						rows: [
							{ length: '1', values: ['2,11', '3,64', '0,05', '0,00'] },
							{ length: '5', values: ['25,27', '14,82', '19,98', '19,67'] },
						],
					},
					binomialFit: {
						columns: ['Verteilung', 'Fit', 'TVD'],
						rows: [
							{ label: 'Voynich: EVA-Glyphen', fit: 'Binomial(11; 0,459)', tvd: '0,0509' },
							{ label: 'Mischna', fit: 'Binomial(8; 0,378) + 1', tvd: '0,0396', highlight: 'ref' },
						],
						note: 'Die oft zitierte Binomialnähe …',
					},
					remaining: ['Im Konsonantenskelett sind Voynich-Wörter im Mittel 0,54 Buchstaben (≈13 %) kürzer als mischnische.', '3,64 % der Tokens sind einbuchstabig …'],
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: {
						name: 'Wortlängen-Toolkit',
						downloadUrl: 'https://voynich.kiltau.com/downloads/word-length-validation.zip',
						scripts: ['op1_length_test.py', 'fetch_all.py', 'fetch_wlc.py', 'fetch_mishnah.py', 'fetch_italian.py', 'fetch_latin.py', 'stolfi.py'],
						note: 'Reproduzierbare Analyse (op1_length_test.py); Referenzkorpora nicht enthalten, Download per Skript (fetch_*.py), siehe Toolkit-README.',
					},
				},
				examples: [
					{ label: { en: 'Fetch saved word-length metrics', de: 'Gespeicherte Wortlängen-Kennzahlen abrufen' }, code: 'curl http://localhost:5173/api/word-length' },
				],
			},
			{
				id: 'api-slot-grammar',
				method: 'GET',
				path: '/api/slot-grammar',
				short: { en: 'OP2 slot-grammar audit (saved results)', de: 'OP2-Slot-Grammatik-Audit (gespeicherte Ergebnisse)' },
				descHtml: {
					en: 'Returns the <strong>saved results of the OP2 slot-grammar audit</strong>: how strongly EVA glyphs are bound to word positions (INI/MED/FIN), on the glyph level (<code>I(Glyph;Position)</code>) and, length-stratified, on the word/root level, calibrated against two independent Hebrew references, Biblical Hebrew (WLC) and Mishnaic Hebrew (Sefaria). Includes a second, independent measure (restrictiveness of a formal slot-constraint model) for cross-checking. Measured with the reproducible slot toolkit (<code>op2_slots.py</code>, <code>op2_model.py</code>, <code>op2_mishnah.py</code> among others): <strong>static measurements, not computed live</strong>. Key finding: word-level binding is 2.4–2.5× the Hebrew references and robust across both measures; root-level binding is unsettled because mutual information and restrictiveness disagree there. <code>toolkit.downloadUrl</code> in the response points to the ZIP with the analysis scripts. No parameters required.',
					de: 'Liefert die <strong>gespeicherten Ergebnisse des OP2-Slot-Grammatik-Audits</strong>: wie stark EVA-Glyphen an Wortpositionen gebunden sind (INI/MED/FIN), auf Glyphebene (<code>I(Glyph;Position)</code>) und, längen-stratifiziert, auf Wort-/Wurzelebene, kalibriert gegen zwei unabhängige hebräische Referenzen, Biblisches Hebräisch (WLC) und Mischna-Hebräisch (Sefaria). Enthält zusätzlich ein zweites, unabhängiges Maß (Restriktivität eines formalen Slot-Constraint-Modells) zur Gegenprobe. Gemessen mit dem reproduzierbaren Slot-Toolkit (<code>op2_slots.py</code>, <code>op2_model.py</code>, <code>op2_mishnah.py</code> u. a.): <strong>statische Messergebnisse, nicht live berechnet</strong>. Kernbefund: Die Wortebenen-Bindung liegt beim 2,4- bis 2,5-Fachen der hebräischen Referenzen und ist über beide Maße robust; die Wurzelebene ist offen, weil MI und Restriktivität sich dort widersprechen. <code>toolkit.downloadUrl</code> im Response verweist auf das ZIP mit den Analyse-Skripten. Keine Parameter erforderlich.',
				},
				responseExample: {
					version: '9.10.0',
					title: 'Slot-Grammatik-Positionsbindung (OP2-Audit)',
					method: 'Methode: Glyph = Einheit der Zeichentabelle des archivierten Lesemodells (longest-match-first) …',
					headline: [
						{ value: '0,713 bit', label: 'I(Glyph;Position), Glyphebene' },
						{ value: '2,4–2,5×', label: 'Faktor Voynich/Referenz, Wortebene' },
						{ value: '41,7 %', label: 'Restriktivität Volltoken (Mischna 68,6 %)' },
						{ value: 'offen', label: 'Wurzelebene: MI und Restriktivität widersprüchlich' },
					],
					glyphPositions: {
						columns: ['Glyph', 'Gruppe', 'N', 'INI %', 'MED %', 'FIN %', 'KL (bit)'],
						rows: [
							{ glyph: 'q', group: 'cons', n: 5025, ini: '99,4', med: '0,6', fin: '0,0', kl: '2,074', single: 'INI' },
							{ glyph: 'aiin', group: 'compound', n: 1859, ini: '0,1', med: '0,8', fin: '99,1', kl: '2,044', single: 'FIN' },
							{ glyph: 'e', group: 'vowel', n: 8893, ini: '0,5', med: '99,1', fin: '0,3', kl: '0,806', single: 'MED' },
						],
						note: 'I(Glyph;Position) = 0,713 bit bei H(Pos) = 1,450 bit …',
					},
					miStrata: {
						columns: ['Länge', 'Voyn. voll', 'Voyn. Wz.', 'Misch. voll', 'Misch. Wz.', 'WLC voll', 'WLC Wz.'],
						rows: [
							{ length: '3', voynFull: '0,871', voynRoot: '0,833', mishFull: '0,313', mishRoot: '0,397', wlcFull: '0,326', wlcRoot: '0,318' },
							{ length: 'gepoolt', voynFull: '0,785', voynRoot: '0,685', mishFull: '0,323', mishRoot: '0,368', wlcFull: '0,312', wlcRoot: '0,294', pooled: true },
						],
						note: 'Faktor Voynich/Mischna: Vollwort 2,43× · Wurzel 1,86× …',
					},
					restrictiveness: {
						columns: ['Ebene', 'n', 'Cov %', 'Restr %', 'Cov/Restr'],
						rows: [
							{ label: 'Voynich Volltoken', n: '27 493', cov: '98,9', restr: '41,7', ratio: '2,37', highlight: 'voynich' },
							{ label: 'Mischna Vollwörter', n: '162 094', cov: '100,0', restr: '68,6', ratio: '1,46', highlight: 'ref' },
						],
						note: 'Restriktivität = Durchlassquote zufälliger Umstellungen desselben Glyph-Multisets …',
					},
					sources: [
						{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' },
						{ name: 'Mischna, Vilna-Ausgabe 1913 (Sefaria-Export)', license: 'Text: Public Domain', href: 'https://github.com/Sefaria/Sefaria-Export' },
					],
					toolkit: {
						name: 'Slot-Toolkit',
						downloadUrl: 'https://voynich.kiltau.com/downloads/slot-validation.zip',
						scripts: ['op2_slots.py', 'op2_strip.py', 'op2_hebrew.py', 'op2_hebrew2.py', 'op2_fix.py', 'op2_mishnah.py', 'op2_model.py', 'op2_ch.py', 'stolfi.py', 'morphology.py'],
						note: 'Reproduzierbare Analyse (op2_*.py); WLC- und Mischna-Referenzkorpora nicht enthalten, Download per Skript (fetch_wlc_zip.py, fetch_mishnah.py), siehe Toolkit-README.',
					},
				},
				examples: [
					{ label: { en: 'Fetch saved OP2 slot-grammar metrics', de: 'Gespeicherte OP2-Slot-Grammatik-Kennzahlen abrufen' }, code: 'curl http://localhost:5173/api/slot-grammar' },
				],
			},
			{
				id: 'api-segmentation',
				method: 'GET',
				path: '/api/segmentation',
				short: { en: 'Statistical morpheme segmentation', de: 'Statistische Morphemsegmentierung' },
				descHtml: {
					en: 'Learns word building blocks purely from corpus frequency (frequency-weighted byte-pair encoding + trie branching factor), reports the salient prefix/suffix candidates (<code>salient</code>) and clusters the remaining stems by Jaccard similarity (complete linkage) into stem families. Before clustering, suffix-dominant units (e.g. <code>dy</code>, <code>ol</code>, <code>ey</code>: bound suffix share ≥ <code>suffixDominance</code>) are recognized as function-morpheme hubs and excluded (suffix-dominance prefilter, section-C test 1), otherwise they would merge independent stem families into one cluster via the Jaccard chain. In addition to prefix/suffix context, the dominant positional role of each word (phrase/paragraph end, possibly immediately before a <code>{plant}</code> illustration: <code>@phraseEnd</code>, <code>@paragraphEnd</code>, <code>@phraseEndPlant</code>, <code>@lineEndPlant</code>, <code>@paragraphEndPlant</code>) flows into the clustering as a context feature. BPE training is cached server-side per <code>numMerges</code>. With <code>archive=1</code> the response adds <code>comparison</code>, the match of the candidates with the affix table of the archived Hebrew reading model.',
					de: 'Lernt Wortbausteine rein aus der Korpus-Häufigkeit (frequenzgewichtetes Byte-Pair-Encoding + Trie-Verzweigungsgrad), nennt die auffälligen Präfix-/Suffix-Kandidaten (<code>salient</code>) und clustert die verbleibenden Stämme per Jaccard-Ähnlichkeit (vollständige Verkettung) zu Stammfamilien. Vor dem Clustering werden suffix-dominante Einheiten (z.B. <code>dy</code>, <code>ol</code>, <code>ey</code>: gebundener Suffixanteil ≥ <code>suffixDominance</code>) als Funktions-Morphem-Hub erkannt und ausgeschlossen (Suffix-Dominanz-Vorfilter, Section-C-Test 1), sonst verschmelzen sie über die Jaccard-Kette unabhängige Stammfamilien zu einem Cluster. Zusätzlich zu Präfix-/Suffix-Kontext fließt die dominante Positionsrolle jedes Wortes (Phrasen-/Paragraphenende, ggf. unmittelbar vor einer <code>{plant}</code>-Illustration: <code>@phraseEnd</code>, <code>@paragraphEnd</code>, <code>@phraseEndPlant</code>, <code>@lineEndPlant</code>, <code>@paragraphEndPlant</code>) als Kontextmerkmal ins Clustering ein. Das BPE-Training wird serverseitig pro <code>numMerges</code> zwischengespeichert. Mit <code>archive=1</code> kommt <code>comparison</code> hinzu, der Abgleich der Kandidaten mit der Affixtabelle des archivierten hebräischen Lesemodells.',
				},
				params: [
					{ name: 'numMerges', in: 'query', type: 'number', default: 250, min: 10, max: 2000, desc: { en: 'Number of BPE merge steps. Range: 10–2000.', de: 'Anzahl der BPE-Merge-Schritte. Bereich: 10–2000.' } },
					{ name: 'minBranchingFactor', in: 'query', type: 'number', default: 5, desc: { en: 'Minimum branching factor for a prefix/suffix candidate to count as statistically conspicuous.', de: 'Mindest-Verzweigungsgrad, damit ein Präfix-/Suffix-Kandidat als statistisch auffällig gilt.' } },
					{ name: 'minSupport', in: 'query', type: 'number', default: 10, desc: { en: 'Minimum attestation count for a candidate.', de: 'Mindest-Beleghäufigkeit für einen Kandidaten.' } },
					{ name: 'minSimilarity', in: 'query', type: 'number', default: 0.3, min: 0.05, max: 1, desc: { en: 'Jaccard threshold for the stem-family clustering (complete linkage).', de: 'Jaccard-Schwelle für das Stammfamilien-Clustering (vollständige Verkettung).' } },
					{ name: 'minStemSupport', in: 'query', type: 'number', default: 15, desc: { en: 'Minimum attestation count of a stem to participate in clustering.', de: 'Mindest-Beleghäufigkeit eines Stamms, um am Clustering teilzunehmen.' } },
					{ name: 'excludeSuffixDominant', in: 'query', type: 'boolean', default: true, desc: { en: 'Excludes suffix-dominant candidate stems (suffix-dominance prefilter) from clustering.', de: 'Schließt suffix-dominante Kandidatstämme (Suffix-Dominanz-Vorfilter) vom Clustering aus.' } },
					{ name: 'suffixDominance', in: 'query', type: 'number', default: 0.8, min: 0, max: 1, desc: { en: 'Threshold for the bound suffix share above which a stem counts as suffix-dominant (only when excludeSuffixDominant=true).', de: 'Schwellwert für den gebundenen Suffixanteil, ab dem ein Stamm als suffix-dominant gilt (nur bei excludeSuffixDominant=true).' } },
					{ name: 'normalize', in: 'query', type: 'boolean', default: false, desc: { en: 'OP-A normalisation before segmentation: word forms that are mostly line-initial and equal a short prefix plus an attested edge-neutral stem are merged into that stem (meta.normalizedForms counts them).', de: 'OP-A-Normalisierung vor der Segmentierung: Wortformen, die überwiegend zeileninitial stehen und einem kurzen Präfix plus einem belegten randneutralen Stamm entsprechen, werden mit dem Stamm zusammengeführt (meta.normalizedForms zählt sie).' } },
					{ name: 'detail', in: 'query', type: 'boolean', default: false, desc: { en: 'If true, the full candidate arrays (salient.prefixes/suffixes, suffixCandidates and, with archive=1, novelPrefixes/novelSuffixes) are output (can run into the hundreds); otherwise only the counters.', de: 'Wenn true, werden die vollständigen Kandidatenlisten (salient.prefixes/suffixes, suffixCandidates und mit archive=1 novelPrefixes/novelSuffixes) ausgegeben (können in die Hunderte gehen); sonst nur die Zähler.' } },
					{ name: 'archive', in: 'query', type: 'number', placeholder: { en: '1', de: '1' }, desc: { en: '1 adds the comparison with the affix table of the archived reading model.', de: '1 ergänzt den Abgleich mit der Affixtabelle des archivierten Lesemodells.' } },
				],
				responseExample: {
					meta: {
						numMerges: 250, minBranchingFactor: 5, minSupport: 10, minSimilarity: 0.3, minStemSupport: 15,
						excludeSuffixDominant: true, suffixDominance: 0.8, wordCount: 7492, suffixCandidateCount: 110,
					},
					salient: { prefixCount: 225, suffixCount: 212 },
					clusters: [{ stems: ['ch', 'cho', 'ed'], totalSupport: 566, sharedPrefixes: ['qo', 'o'], sharedSuffixes: ['dy'], sharedBoundaryTags: ['@phraseEnd'], exampleWords: ['qokedy', 'ochedy'] }],
				},
				examples: [
					{ label: { en: 'Standard (250 merges, counters instead of full lists)', de: 'Standard (250 Merges, Zähler statt voller Listen)' }, code: 'curl http://localhost:5173/api/segmentation' },
					{ label: { en: 'With full candidate lists', de: 'Mit vollständigen Kandidatenlisten' }, code: "curl 'http://localhost:5173/api/segmentation?detail=true'" },
					{ label: { en: 'Stricter clustering', de: 'Strengeres Clustering' }, code: "curl 'http://localhost:5173/api/segmentation?minSimilarity=0.5&minStemSupport=25'" },
					{ label: { en: 'Invalid parameter', de: 'Fehlerhafter Parameter' }, code: 'curl http://localhost:5173/api/segmentation?numMerges=5\n# → 400 { "error": "numMerges must be between 10 and 2000" }' },
				],
			},
		],
	},
	{
		id: 'folios',
		label: { en: 'Folios', de: 'Folios' },
		desc: { en: 'Transcription data of the folio pages', de: 'Transkriptionsdaten der Folioseiten' },
		color: 'gold',
		badge: { en: 'Folios', de: 'Folios' },
		endpoints: [
			{
				id: 'api-folios',
				method: 'GET',
				path: '/api/folios',
				short: { en: 'Folio pages by quire', de: 'Folioseiten nach Lage' },
				descHtml: {
					en: 'Returns all folio pages grouped by quire. Each entry contains the quire label and the page IDs.',
					de: 'Gibt alle Folioseiten gruppiert nach Lage (Quire) zurück. Jeder Eintrag enthält das Lagelabel und die Seiten-IDs.',
				},
				params: [
					{ name: 'lang', in: 'query', type: 'string', placeholder: { en: 'A', de: 'A' }, desc: { en: 'Filter: A (quires 1–7) or B (quires 7–20).', de: 'Filter: A (Quires 1–7) oder B (Quires 7–20).' } },
				],
				examples: [
					{ label: { en: 'All folios / filtered by language', de: 'Alle Folios / gefiltert nach Sprache' }, code: "curl http://localhost:5173/api/folios\ncurl 'http://localhost:5173/api/folios?lang=A'" },
				],
			},
			{
				id: 'api-folio-slug',
				method: 'GET',
				path: '/api/folio/:slug',
				short: { en: 'Single folio page', de: 'Einzelne Folioseite' },
				descHtml: {
					en: 'Returns the compiled snapshot of a folio page, the same one the UI and the Markdown export (<code>/folio/:slug.md</code>) show, not just the raw JSON data: <code>iconographic.layoutStructure</code> contains the automatically derived TOTUS hint when all four plant zones are text-free. Besides the metadata, the response provides two text representations: <code>paragraphs</code> (derived majority-vote consensus with tokens and agreement scores; each token additionally carries <code>signers</code> (the transcriptors whose reading of the paragraph contains it), <code>agreedCount</code> and <code>citable</code>, true for a strict majority of the available transcriptors) and <code>transcription</code> (raw interlinear mirror of voynich.nu, multilayered H/C/F/…). <code>starSide</code> (<code>left</code> as default, or <code>right</code>) gives the side of the margin stars; <code>stars</code> (margin stars per paragraph with <code>points</code> and <code>color</code>) is <code>null</code> except for folios with astronomy/star diagrams. <code>imageAnalysis.paint</code> is a script measurement on the page image (<code>share</code> of green, blue and red paint from 0 to 1, in total and as a <code>grid</code> of 4 rows by 3 columns over the measured page; <code>frame</code> gives that page as left, top, right and bottom shares of the photograph, <code>imageSha256</code> identifies the measured image). It exists for herbal pages of language A and B with a single-page image and is <code>null</code> elsewhere; it sees colour and position, not shapes. The codicological fields <code>page</code>, <code>leaves</code>, <code>panels</code>, <code>bifolio</code>, <code>quire</code>, <code>subsets</code>, <code>subject</code> and <code>colors</code> come from the page headers of the voynich.nu interlinear files (Rene, Stolfi, Beinecke, Reeds); <code>voynichNuLastEdited</code> (<code>date</code>, <code>time</code>, <code>editor</code>) is the last-edit stamp of that voynich.nu source file: metadata about the transcription file, not about the folio; <code>languageClass</code> and <code>writerHand</code> follow Currier and are <code>null</code> where Currier left the page unclassified. 404 if no JSON exists; <code>lacuna: true</code> for physically missing folios. With <code>archive=1</code> the response adds <code>archive</code>, the content of the archived Hebrew reading model for this page (<code>rules</code> including automatically derived rule attestations, <code>signals</code>, <code>pharmacology</code> and further notes; <code>null</code> if there is none). It is not part of the response otherwise and is no evidence.',
					de: 'Gibt den kompilierten Stand einer Folioseite zurück, denselben, den auch die UI und der Markdown-Export (<code>/folio/:slug.md</code>) anzeigen, nicht nur die Rohdaten aus dem JSON: <code>iconographic.layoutStructure</code> enthält den automatisch abgeleiteten TOTUS-Hinweis, wenn alle vier Pflanzenzonen textfrei sind. Neben den Metadaten liefert die Antwort zwei Textrepräsentationen: <code>paragraphs</code> (abgeleiteter Majority-Vote-Konsens mit Tokens und Agreement-Scores; jedes Token trägt zusätzlich <code>signers</code> (die Transkriptoren, deren Lesung des Absatzes es enthält), <code>agreedCount</code> und <code>citable</code>, true bei strikter Mehrheit der verfügbaren Transkriptoren) und <code>transcription</code> (Roh-Interlinear-Spiegel von voynich.nu, mehrschichtig H/C/F/…). <code>starSide</code> (<code>left</code> als Default, oder <code>right</code>) gibt die Seite der Marginalsterne an; <code>stars</code> (Marginalsterne je Absatz mit <code>points</code> und <code>color</code>) ist <code>null</code>, außer bei Folios mit Astronomie-/Sternen-Diagrammen. <code>imageAnalysis.paint</code> ist eine Skriptmessung am Seitenbild (<code>share</code> der grünen, blauen und roten Farbe von 0 bis 1, gesamt und als <code>grid</code> aus 4 Zeilen mal 3 Spalten über die gemessene Seite; <code>frame</code> gibt diese Seite als linken, oberen, rechten und unteren Anteil der Fotografie an, <code>imageSha256</code> bezeichnet das gemessene Bild). Es gibt sie für Kräuterseiten der Sprachklassen A und B mit Einzelseitenbild, sonst ist das Feld <code>null</code>; sie erfasst Farbe und Lage, keine Formen. Die kodikologischen Felder <code>page</code>, <code>leaves</code>, <code>panels</code>, <code>bifolio</code>, <code>quire</code>, <code>subsets</code>, <code>subject</code> und <code>colors</code> stammen aus den Seitenköpfen der voynich.nu-Interlinear-Dateien (Rene, Stolfi, Beinecke, Reeds); <code>voynichNuLastEdited</code> (<code>date</code>, <code>time</code>, <code>editor</code>) ist der Bearbeitungsstempel dieser voynich.nu-Quelldatei: Metadaten der Transkriptionsdatei, nicht des Folios; <code>languageClass</code> und <code>writerHand</code> folgen Currier und sind <code>null</code>, wo Currier die Seite nicht klassifiziert hat. 404 wenn kein JSON existiert; <code>lacuna: true</code> für physikalisch fehlende Folios. Mit <code>archive=1</code> kommt <code>archive</code> hinzu, der Inhalt des archivierten hebräischen Lesemodells zu dieser Seite (<code>rules</code> samt automatisch abgeleiteten Regelbelegen, <code>signals</code>, <code>pharmacology</code> und weitere Notizen; <code>null</code>, wenn es keinen gibt). Sonst ist er nicht Teil der Antwort. Er ist kein Beleg.',
				},
				params: [
					{ name: 'slug', in: 'path', type: 'string', required: true, placeholder: { en: 'f103r', de: 'f103r' }, desc: { en: 'Folio slug, e.g. f103r.', de: 'Folio-Slug, z.B. f103r.' } },
					{ name: 'archive', in: 'query', type: 'number', placeholder: { en: '1', de: '1' }, desc: { en: '1 adds the content of the archived reading model.', de: '1 ergänzt den Inhalt des archivierten Lesemodells.' } },
				],
				examples: [
					{ label: { en: 'Fetch a folio page', de: 'Folioseite abrufen' }, code: 'curl http://localhost:5173/api/folio/f103r\ncurl http://localhost:5173/api/folio/f57r' },
				],
			},
		],
	},
	{
		id: 'lexicon',
		label: { en: 'Lexicon', de: 'Lexikon' },
		desc: { en: 'Access to the Voynich lexicon with filter and search functions', de: 'Zugriff auf das Voynich-Lexikon mit Filter- und Suchfunktionen' },
		color: 'blue',
		badge: { en: 'Lexicon', de: 'Lexikon' },
		archived: {
			en: 'Archived: these endpoints serve the lexicon of the Hebrew reading model, which did not pass the control tests and is no longer developed.',
			de: 'Archiviert: Diese Endpunkte liefern das Lexikon des hebräischen Lesemodells, das die Kontrolltests nicht bestanden hat und nicht weiterentwickelt wird.',
		},
		endpoints: [
			{
				id: 'api-lexicon',
				method: 'GET',
				path: '/api/lexicon',
				short: { en: 'Full enriched lexicon', de: 'Vollständiges angereichertes Lexikon' },
				descHtml: {
					en: 'Returns the full, enriched lexicon as an array, the same data the lexicon page shows. Each entry contains among others <code>eva</code> (transcription), <code>heb</code> (Hebrew reading), <code>de</code> (German translation), <code>confidenceStars</code>, <code>rulesApplied</code> (applied grammar rules), <code>isAnchor</code>, <code>evidence</code> and <code>section</code> (the lexicon array the entry is defined in, e.g. <code>STEM_WORDS</code>, <code>PREF_D</code>, <code>SYNTAX_OR</code>). <code>aliases</code> maps alias forms to their canonical EVA. With <code>raw=true</code> the entries are returned exactly as maintained (manual <code>rulesApplied</code> and <code>confidenceStars</code>, no build-time enrichment), for external tools that must not see automatically derived values.',
					de: 'Gibt das vollständige, angereicherte Lexikon als Array zurück, dieselben Daten wie die Lexikon-Seite. Jeder Eintrag enthält u.a. <code>eva</code> (Transkription), <code>heb</code> (hebräische Lesart), <code>de</code> (deutsche Übersetzung), <code>confidenceStars</code>, <code>rulesApplied</code> (angewandte Grammatikregeln), <code>isAnchor</code>, <code>evidence</code> und <code>section</code> (das Lexikon-Array, in dem der Eintrag definiert ist, z. B. <code>STEM_WORDS</code>, <code>PREF_D</code>, <code>SYNTAX_OR</code>). <code>aliases</code> ordnet Alias-Formen ihrem kanonischen EVA zu. Mit <code>raw=true</code> werden die Einträge genau so geliefert, wie sie gepflegt sind (manuelle <code>rulesApplied</code> und <code>confidenceStars</code>, ohne Anreicherung beim Build), für externe Werkzeuge, die keine automatisch abgeleiteten Werte sehen dürfen.',
				},
				params: [
					{ name: 'fields', in: 'query', type: 'string', placeholder: { en: 'eva,heb,de', de: 'eva,heb,de' }, desc: { en: 'Comma-separated field list for filtering (e.g. eva,heb,de).', de: 'Komma-separierte Feldliste zum Filtern (z.B. eva,heb,de).' } },
					{ name: 'minStars', in: 'query', type: 'number', min: 1, max: 5, placeholder: { en: 'e.g. 3', de: 'z. B. 3' }, desc: { en: 'Minimum confidenceStars (e.g. 3).', de: 'Minimale confidenceStars (z.B. 3).' } },
					{ name: 'raw', in: 'query', type: 'boolean', default: false, desc: { en: 'If true, entries are returned as maintained, without build-time enrichment.', de: 'Wenn true, werden die Einträge wie gepflegt geliefert, ohne Anreicherung beim Build.' } },
				],
				examples: [
					{ label: { en: 'Filtered by fields & confidence', de: 'Gefiltert nach Feldern & Konfidenz' }, code: "curl 'http://localhost:5173/api/lexicon?fields=eva,heb,de&minStars=5'\ncurl http://localhost:5173/api/lexicon?fields=eva,heb" },
					{ label: { en: 'Raw entries for external tools', de: 'Rohe Einträge für externe Werkzeuge' }, code: "curl 'http://localhost:5173/api/lexicon?raw=true'" },
				],
			},
			{
				id: 'api-lexicon-eva',
				method: 'GET',
				path: '/api/lexicon/:eva',
				short: { en: 'Single entry lookup', de: 'Einzeleintrag nachschlagen' },
				descHtml: {
					en: 'Returns a single lexicon entry by its EVA name, enriched with everything in the compiled snapshot that belongs to this entry: <code>data</code> (the lexicon entry including compiled <code>rulesApplied</code>), <code>frequency</code> (corpus count like <code>/api/lexicon/frequencies</code>), <code>segmentation</code> (affix/cluster membership from the standard segmentation analysis like <code>/api/segmentation</code>, or <code>null</code>), <code>citingRules</code> (grammar rules whose diagnostic tokens cite this EVA), <code>backtest</code> (live executed backtest result if the EVA is a prediction), <code>alias</code> (alias relationships in both directions) and <code>neighbors</code> (the 8 most frequent immediate left and right neighbors in the corpus). 404 if not found.',
					de: 'Gibt einen einzelnen Lexikoneintrag anhand seines EVA-Namens zurück, angereichert mit allem im kompilierten Stand, das zu diesem Eintrag gehört: <code>data</code> (der Lexikoneintrag samt kompiliertem <code>rulesApplied</code>), <code>frequency</code> (Korpuszählung wie <code>/api/lexicon/frequencies</code>), <code>segmentation</code> (Affix-/Cluster-Zugehörigkeit aus der Standard-Segmentierungsanalyse wie <code>/api/segmentation</code>, oder <code>null</code>), <code>citingRules</code> (Grammatikregeln, deren Diagnose-Tokens dieses EVA zitieren), <code>backtest</code> (live ausgeführtes Rückwärtstest-Ergebnis, falls das EVA eine Vorhersage ist), <code>alias</code> (Alias-Beziehungen in beide Richtungen) und <code>neighbors</code> (die 8 häufigsten unmittelbaren linken und rechten Nachbarn im Korpus). 404 wenn nicht gefunden.',
				},
				params: [
					{ name: 'eva', in: 'path', type: 'string', required: true, placeholder: { en: 'koldm', de: 'koldm' }, desc: { en: 'EVA name of the lexicon entry.', de: 'EVA-Name des Lexikoneintrags.' } },
				],
				responseExample: {
					version: '9.7.10',
					data: { eva: 'koldm', heb: 'כֹּל+דָּם', de: 'alles Blut', confidenceStars: 4 },
					frequency: { count: 307, folioCount: 87, lineStart: 12, lineEnd: 133 },
					neighbors: {
						left: [{ word: 'ot', count: 28 }, { word: 'qo', count: 15 }],
						right: [{ word: 'dy', count: 56 }, { word: 'shey', count: 12 }],
					},
					segmentation: null,
					citingRules: ['R2', 'R15'],
					backtest: null,
					alias: null,
				},
				examples: [
					{ label: { en: 'Direct lookup', de: 'Direktes Nachschlagen' }, code: 'curl http://localhost:5173/api/lexicon/koldm\ncurl http://localhost:5173/api/lexicon/qokoldm' },
				],
			},
			{
				id: 'api-lexicon-search',
				method: 'GET',
				path: '/api/lexicon/search',
				short: { en: 'Substring search', de: 'Substring-Suche' },
				descHtml: {
					en: 'Searches the lexicon by substring match on <code>eva</code>, <code>heb</code>, <code>de</code>. Returns all hits as an array.',
					de: 'Durchsucht das Lexikon per Substring-Match auf <code>eva</code>, <code>heb</code>, <code>de</code>. Gibt alle Treffer als Array zurück.',
				},
				params: [
					{ name: 'q', in: 'query', type: 'string', required: true, placeholder: { en: 'koldm', de: 'koldm' }, desc: { en: 'Search term (case-insensitive).', de: 'Suchbegriff (case-insensitive).' } },
				],
				examples: [
					{ label: { en: 'Substring search', de: 'Substring-Suche' }, code: "curl 'http://localhost:5173/api/lexicon/search?q=koldm'\ncurl 'http://localhost:5173/api/lexicon/search?q=blut'" },
				],
			},
			{
				id: 'api-lexicon-frequencies',
				method: 'GET',
				path: '/api/lexicon/frequencies',
				short: { en: 'Word/letter frequency index', de: 'Wort-/Buchstaben-Häufigkeitsindex' },
				descHtml: {
					en: 'Returns frequency lists from the corpus: <code>type=words</code> for whole word forms, with positional counters per occurrence: <code>lineStart</code>/<code>lineEnd</code> (line/locus unit like "P1.3"), <code>phraseStart</code>/<code>phraseEnd</code> (Stolfi phrase boundary <code>-</code>) and <code>paragraphEnd</code> (Stolfi paragraph boundary <code>=</code>), plus their <code>*Plant</code> variants (<code>lineEndPlant</code>, <code>phraseEndPlant</code>, <code>paragraphEndPlant</code>) for boundaries immediately before a <code>{plant}</code> illustration marker, plus folio count; <code>type=letters</code> for letter combinations of any length (from an index computed once at module load).',
					de: 'Gibt Häufigkeitslisten aus dem Korpus zurück: <code>type=words</code> für ganze Wortformen, mit Positionszählern je Vorkommen: <code>lineStart</code>/<code>lineEnd</code> (Zeilen-/Locus-Einheit wie "P1.3"), <code>phraseStart</code>/<code>phraseEnd</code> (Stolfi-Phrasengrenze <code>-</code>) und <code>paragraphEnd</code> (Stolfi-Paragraphengrenze <code>=</code>), sowie deren <code>*Plant</code>-Varianten (<code>lineEndPlant</code>, <code>phraseEndPlant</code>, <code>paragraphEndPlant</code>) für Grenzen unmittelbar vor einer <code>{plant}</code>-Illustrationsmarkierung, plus Folio-Anzahl; <code>type=letters</code> für Buchstabenkombinationen jeder Länge (aus einem einmalig beim Modul-Load berechneten Index).',
				},
				params: [
					{ name: 'type', in: 'query', type: 'string', default: 'words', desc: { en: 'words or letters.', de: 'words oder letters.' } },
					{ name: 'min', in: 'query', type: 'number', default: 1, desc: { en: 'Minimum total frequency.', de: 'Mindest-Gesamthäufigkeit.' } },
					{ name: 'limit', in: 'query', type: 'number', default: 1000, max: 10000, desc: { en: 'Maximum number of results.', de: 'Maximale Anzahl Ergebnisse.' } },
					{ name: 'maxLength', in: 'query', type: 'number', desc: { en: 'Maximum word length (only type=words).', de: 'Maximale Wortlänge (nur type=words).' } },
					{ name: 'length', in: 'query', type: 'number', default: 1, desc: { en: 'Exact length of the letter combination (only type=letters).', de: 'Exakte Länge der Buchstabenkombination (nur type=letters).' } },
					{ name: 'minLineStart', in: 'query', type: 'number', default: 0, desc: { en: 'Minimum number of line-initial occurrences (only type=words).', de: 'Mindestanzahl zeilen-initialer Vorkommen (nur type=words).' } },
					{ name: 'minLineEnd', in: 'query', type: 'number', default: 0, desc: { en: 'Minimum number of line-final occurrences (only type=words).', de: 'Mindestanzahl zeilen-finaler Vorkommen (nur type=words).' } },
					{ name: 'minPrefix', in: 'query', type: 'number', default: 0, desc: { en: 'Minimum number of word-initial occurrences of the letter combination (only type=letters).', de: 'Mindestanzahl wort-initialer Vorkommen der Buchstabenkombination (nur type=letters).' } },
					{ name: 'minSuffix', in: 'query', type: 'number', default: 0, desc: { en: 'Minimum number of word-final occurrences of the letter combination (only type=letters).', de: 'Mindestanzahl wort-finaler Vorkommen der Buchstabenkombination (nur type=letters).' } },
					{ name: 'minWord', in: 'query', type: 'number', default: 0, desc: { en: 'Minimum number as a standalone word (only type=letters).', de: 'Mindestanzahl als eigenständiges Wort (nur type=letters).' } },
					{ name: 'search', in: 'query', type: 'string', desc: { en: 'Substring filter.', de: 'Substring-Filter.' } },
					{ name: 'sort', in: 'query', type: 'string', desc: { en: 'Sort field. type=words: count, lineStart, lineEnd, lineEndPlant, phraseStart, phraseEnd, phraseEndPlant, paragraphEnd, paragraphEndPlant, folioCount, item. type=letters: total, prefix, suffix, word, item.', de: 'Sortierfeld. type=words: count, lineStart, lineEnd, lineEndPlant, phraseStart, phraseEnd, phraseEndPlant, paragraphEnd, paragraphEndPlant, folioCount, item. type=letters: total, prefix, suffix, word, item.' } },
					{ name: 'order', in: 'query', type: 'string', default: 'desc', desc: { en: 'asc or desc.', de: 'asc oder desc.' } },
				],
				responseExample: {
					version: '9.7.5', type: 'words', total: 1,
					meta: { longestWordLength: 14, maxUsefulNgramLength: 13, lineCount: 5449, paragraphCount: 512, tokenCount: 40060 },
					data: [{
						item: 'daiin', count: 817, folioCount: 211,
						lineStart: 163, lineEnd: 148, lineEndPlant: 45,
						phraseStart: 195, phraseEnd: 135, phraseEndPlant: 61,
						paragraphEnd: 41, paragraphEndPlant: 9,
					}],
				},
				examples: [
					{ label: { en: 'Most frequent words', de: 'Häufigste Wörter' }, code: "curl 'http://localhost:5173/api/lexicon/frequencies?type=words&limit=10'" },
					{ label: { en: 'Letter combinations of length 2', de: 'Buchstabenkombinationen der Länge 2' }, code: "curl 'http://localhost:5173/api/lexicon/frequencies?type=letters&length=2&limit=20'" },
				],
			},
			{
				id: 'api-lexicon-positions',
				method: 'GET',
				path: '/api/lexicon/positions',
				short: { en: 'Position profiles (glyphs in words, words in lines)', de: 'Positionsprofile (Glyphen im Wort, Wörter in der Zeile)' },
				descHtml: {
					en: 'Returns position profiles: how often each item occurs at each relative position within its sequence (beginning → end). <code>unit=glyphs</code>: EVA glyphs within words (cfh, ckh, cph, cth, ch, sh as longest-match groups), full inventory, alphabetical. <code>unit=words</code>: EVA words within running-text lines (paragraph loci only), the <code>limit</code> most frequent words by rank. Every consensus token counts. Position = index / (length − 1), split into <code>bins</code> equal intervals; a single length (<code>minLength</code> = <code>maxLength</code>) defaults to one bin per slot. Excluded uncertain units keep their slot. <code>meta.lengthHistogram</code> counts sequences per length under the current <code>lang</code>/<code>uncertain</code> filter.',
					de: 'Liefert Positionsprofile: wie oft jede Einheit an jeder relativen Position ihrer Sequenz steht (Anfang → Ende). <code>unit=glyphs</code>: EVA-Glyphen im Wort (cfh, ckh, cph, cth, ch, sh als Gruppen per längster Übereinstimmung), vollständiges Inventar, alphabetisch. <code>unit=words</code>: EVA-Wörter in Fließtextzeilen (nur Paragraphen-Loci), die <code>limit</code> häufigsten Wörter nach Rang. Jedes Konsens-Token zählt. Position = Index / (Länge − 1), aufgeteilt in <code>bins</code> gleiche Intervalle; eine einzelne Länge (<code>minLength</code> = <code>maxLength</code>) nutzt standardmäßig eine Spalte je Platz. Ausgeschlossene unsichere Einheiten behalten ihren Platz. <code>meta.lengthHistogram</code> zählt Sequenzen je Länge unter dem aktuellen <code>lang</code>-/<code>uncertain</code>-Filter.',
				},
				params: [
					{ name: 'unit', in: 'query', type: 'string', default: 'glyphs', desc: { en: 'glyphs (glyphs within words) or words (words within lines).', de: 'glyphs (Glyphen im Wort) oder words (Wörter in der Zeile).' } },
					{ name: 'minLength', in: 'query', type: 'number', default: 1, desc: { en: 'Minimum sequence length (glyphs per word or words per line).', de: 'Minimale Sequenzlänge (Glyphen je Wort bzw. Wörter je Zeile).' } },
					{ name: 'maxLength', in: 'query', type: 'number', desc: { en: 'Maximum sequence length (default: longest sequence).', de: 'Maximale Sequenzlänge (Standard: längste Sequenz).' } },
					{ name: 'bins', in: 'query', type: 'number', default: 15, max: 30, desc: { en: 'Number of position bins (2–30). Default 15, or the length for a single length.', de: 'Anzahl der Positionsintervalle (2–30). Standard 15, bei einer einzelnen Länge die Länge.' } },
					{ name: 'limit', in: 'query', type: 'number', default: 40, max: 200, desc: { en: 'Number of most frequent words (only unit=words).', de: 'Anzahl der häufigsten Wörter (nur unit=words).' } },
					{ name: 'lang', in: 'query', type: 'string', default: 'all', desc: { en: 'Currier language: all, A or B (AB folios count as A).', de: 'Currier-Sprache: all, A oder B (AB-Folios zählen als A).' } },
					{ name: 'uncertain', in: 'query', type: 'number', default: 0, desc: { en: '1 includes tokens whose consensus reading is uncertain.', de: '1 bezieht Tokens mit unsicherer Konsenslesung ein.' } },
				],
				responseExample: {
					version: '9.12.0',
					params: { unit: 'glyphs', minLength: 5, maxLength: 5, bins: 5, lang: 'B', uncertain: false },
					meta: { sequenceCount: 5132, unitCount: 25660, longestSequence: 12, lengthHistogram: { 4: 5259, 5: 5132, 6: 3713 } },
					data: [{ item: 'y', count: 2847, share: 11.095, bins: [272, 8, 4, 8, 2555] }],
				},
				examples: [
					{ label: { en: 'All words, 15 bins', de: 'Alle Wörter, 15 Intervalle' }, code: "curl 'http://localhost:5173/api/lexicon/positions'" },
					{ label: { en: 'Five-glyph words in Currier B', de: 'Fünf-Glyphen-Wörter in Currier B' }, code: "curl 'http://localhost:5173/api/lexicon/positions?minLength=5&maxLength=5&lang=B'" },
					{ label: { en: 'Top 20 words in 10-word lines', de: 'Top-20-Wörter in Zeilen mit 10 Wörtern' }, code: "curl 'http://localhost:5173/api/lexicon/positions?unit=words&minLength=10&maxLength=10&limit=20'" },
				],
			},
		],
	},
	{
		id: 'grammar',
		label: { en: 'Grammar', de: 'Grammatik' },
		desc: { en: 'EVA→Hebrew mapping and grammar rules', de: 'EVA→Hebräisch-Mapping und Grammatikregeln' },
		color: 'green',
		badge: { en: 'Grammar', de: 'Grammatik' },
		archived: {
			en: 'Archived: these endpoints serve the character mapping and grammar rules of the Hebrew reading model, which did not pass the control tests and is no longer developed.',
			de: 'Archiviert: Diese Endpunkte liefern das Zeichenmapping und die Grammatikregeln des hebräischen Lesemodells, das die Kontrolltests nicht bestanden hat und nicht weiterentwickelt wird.',
		},
		endpoints: [
			{
				id: 'api-mapping',
				method: 'GET',
				path: '/api/mapping',
				short: { en: 'EVA→Hebrew character mapping (reading model)', de: 'EVA→Hebräisch-Zeichenmapping (Lesemodell)' },
				descHtml: {
					en: 'Returns the EVA→Hebrew character table of the Hebrew reading model (the basis for transliteration and translation in lexicon and translator), plus the list of known prefixes. <code>status</code> marks the table as <strong>neither complete nor reversible</strong>: it lists the Hebrew letters and vowel signs without an entry (derived from the table itself), and the lexicon follows further rules not in the table.',
					de: 'Gibt die EVA→Hebräisch-Zeichentabelle des hebräischen Lesemodells zurück (Basis für Transliteration und Übersetzung in Lexikon und Übersetzer) sowie die Liste bekannter Präfixe. <code>status</code> kennzeichnet die Tabelle als <strong>weder vollständig noch umkehrbar</strong>: Es nennt die hebräischen Buchstaben und Vokalzeichen ohne Eintrag (aus der Tabelle selbst abgeleitet), und das Lexikon folgt weiteren Regeln, die nicht in der Tabelle stehen.',
				},
				params: [
					{ name: 'group', in: 'query', type: 'string', placeholder: { en: 'cons', de: 'cons' }, desc: { en: 'Filter by group: cons, vowel, digraph, compound.', de: 'Filter nach Gruppe: cons, vowel, digraph, compound.' } },
				],
				examples: [
					{ label: { en: 'Full mapping / filtered by group', de: 'Vollständiges Mapping / gefiltert nach Gruppe' }, code: "curl http://localhost:5173/api/mapping\ncurl 'http://localhost:5173/api/mapping?group=cons'" },
				],
			},
			{
				id: 'api-rules',
				method: 'GET',
				path: '/api/rules',
				short: { en: 'All grammar rules', de: 'Alle Grammatikregeln' },
				descHtml: {
					en: 'Returns all grammar rules of the morphology hypothesis as an array, enriched with folio attestations, validation status and R43 metadata.',
					de: 'Gibt alle Grammatikregeln der Morphologie-Hypothese als Array zurück, angereichert mit Folio-Belegstellen, Validierungsstatus und R43-Metadaten.',
				},
				params: [
					{ name: 'status', in: 'query', type: 'string', placeholder: { en: 'validiert', de: 'validiert' }, desc: { en: 'Filter: validiert or kandidat.', de: 'Filter: validiert oder kandidat.' } },
				],
				examples: [
					{ label: { en: 'All rules / filtered by status', de: 'Alle Regeln / gefiltert nach Status' }, code: "curl http://localhost:5173/api/rules\ncurl 'http://localhost:5173/api/rules?status=validiert'" },
				],
			},
			{
				id: 'api-rules-id',
				method: 'GET',
				path: '/api/rules/:id',
				short: { en: 'Single rule by ID', de: 'Einzelne Regel nach ID' },
				descHtml: {
					en: 'Returns a single grammar rule by its ID (e.g. R1, R42). Case-insensitive. 404 if not found.',
					de: 'Gibt eine einzelne Grammatikregel anhand ihrer ID zurück (z.B. R1, R42). Case-insensitive. 404 wenn nicht gefunden.',
				},
				params: [
					{ name: 'id', in: 'path', type: 'string', required: true, placeholder: { en: 'R1', de: 'R1' }, desc: { en: 'Rule ID, case-insensitive.', de: 'Regel-ID, case-insensitive.' } },
				],
				examples: [
					{ label: { en: 'Rule by ID', de: 'Regel nach ID' }, code: 'curl http://localhost:5173/api/rules/R1\ncurl http://localhost:5173/api/rules/r40' },
				],
			},
		],
	},
	{
		id: 'services',
		label: { en: 'Services', de: 'Dienste' },
		desc: { en: 'Translation and backtest', de: 'Übersetzung und Rückwärtstest' },
		color: 'default',
		badge: { en: 'Service', de: 'Dienst' },
		archived: {
			en: 'Archived: translate and backtest belong to the Hebrew reading model, which did not pass the control tests and is no longer developed.',
			de: 'Archiviert: Übersetzung und Rückwärtstest gehören zum hebräischen Lesemodell, das die Kontrolltests nicht bestanden hat und nicht weiterentwickelt wird.',
		},
		endpoints: [
			{
				id: 'api-translate',
				method: 'GET',
				path: '/api/translate',
				short: { en: 'EVA→Hebrew translation', de: 'EVA→Hebräisch-Übersetzung' },
				descHtml: {
					en: 'Translates EVA text into Hebrew. One sentence per line, words separated by spaces or <code>·</code>. For each word a lexicon lookup (direct and prefix fallback) as well as a grammar check (R41/R65/R40/D1/D2) is performed. Structural markers at the end of words are stripped and returned as <code>postMarkers</code> (<code>-</code> = line end, <code>=</code> = colophon); line-final prognosis terms carry an <code>r6</code> field (<code>death</code> for sheol/shol, <code>heal</code> for or; the rule applies to language B).',
					de: 'Übersetzt EVA-Text ins Hebräische. Ein Satz pro Zeile, Wörter durch Leerzeichen oder <code>·</code> getrennt. Für jedes Wort wird eine Lexikon-Suche (Direkt- und Präfix-Fallback) sowie eine Grammatik-Prüfung (R41/R65/R40/D1/D2) durchgeführt. Strukturmarker am Wortende werden abgetrennt und als <code>postMarkers</code> zurückgegeben (<code>-</code> = Zeilenende, <code>=</code> = Kolophon); zeilenfinale Prognose-Terme tragen ein <code>r6</code>-Feld (<code>death</code> für sheol/shol, <code>heal</code> für or; die Regel gilt für Sprache B).',
				},
				params: [
					{ name: 'text', in: 'query', type: 'string', required: true, placeholder: { en: 'qokoldm daiin', de: 'qokoldm daiin' }, desc: { en: 'EVA text (URL-encoded).', de: 'EVA-Text (URL-kodiert).' } },
				],
				examples: [
					{ label: { en: 'Translate EVA text', de: 'EVA-Text übersetzen' }, code: "curl 'http://localhost:5173/api/translate?text=qokoldm+daiin'\ncurl 'http://localhost:5173/api/translate?text=sheol+daiin'" },
				],
			},
			{
				id: 'api-backtest',
				method: 'GET',
				path: '/api/backtest',
				short: { en: 'Backtest check runner', de: 'Rückwärtstest-Ausführung' },
				descHtml: {
					en: 'Runs the complete backtest, the stress test of the morphology hypothesis against real attestations. Checks all type-I predictions (on already transcribed folios) and type-II predictions (previously predicted word forms that were still unobserved at the time of prediction) against the folio transcriptions. Returns aggregated statistics (pass rate per type) and the list of all existing entries (`entries`, incl. `pred`), which enable the double-entry check. With `perEntry=true` the individual per-check results are additionally listed on each entry. The result is cached server-side.',
					de: 'Führt den vollständigen Rückwärtstest aus, den Härtetest der Morphologie-Hypothese gegen echte Belege. Prüft alle Typ-I-Vorhersagen (an bereits transkribierten Folios) und Typ-II-Vorhersagen (vorab prognostizierte, zum Zeitpunkt der Vorhersage noch unbeobachtete Wortformen) gegen die Folio-Transkriptionen. Gibt aggregierte Statistiken (Pass-Quote pro Typ) und die Liste aller bestehenden Einträge (`entries`, inkl. `pred`) zurück, die die Doppel-Eintrags-Prüfung ermöglichen. Mit `perEntry=true` werden zusätzlich die Einzelergebnisse pro Constraint-Check an jedem Eintrag aufgelistet. Ergebnis wird serverseitig gecached.',
				},
				params: [
					{ name: 'perEntry', in: 'query', type: 'boolean', default: false, desc: { en: 'If true, the individual per-check results are listed on each entry.', de: 'Wenn true, werden die Einzelergebnisse pro Constraint-Check zusätzlich an jedem Eintrag aufgelistet.' } },
				],
				examples: [
					{ label: { en: 'Run the backtest', de: 'Rückwärtstest ausführen' }, code: 'curl http://localhost:5173/api/backtest\ncurl \'http://localhost:5173/api/backtest?perEntry=true\'' },
				],
			},
		],
	},
	{
		id: 'archived-tests',
		label: { en: 'Reading-model tests', de: 'Tests des Lesemodells' },
		desc: { en: 'CUT and gibberish test of the Hebrew reading model', de: 'CUT- und Gibberish-Test des hebräischen Lesemodells' },
		color: 'red',
		badge: { en: 'Model test', de: 'Modelltest' },
		archived: {
			en: 'Archived: these endpoints test the Hebrew reading model, which did not pass the control tests and is no longer developed.',
			de: 'Archiviert: Diese Endpunkte prüfen das hebräische Lesemodell, das die Kontrolltests nicht bestanden hat und nicht weiterentwickelt wird.',
		},
		endpoints: [
			{
				id: 'api-cut',
				method: 'GET',
				path: '/api/cut',
				short: { en: 'Candidate Uniqueness Test (CUT)', de: 'Candidate Uniqueness Test (CUT)' },
				descHtml: {
					en: 'Runs the <strong>Candidate Uniqueness Test (CUT)</strong>, the central test of the reading model’s morphology. It checks whether the proposed prefix/suffix segmentation actually yields unique readings, or whether competing segmentations would be equally plausible. Three phases run in sequence: phase 1 (lexicon CUT) and phase 2 (generative CUT) over a weighted sample from the token index, phase 2b (sequence-based CUT, R19) over real paragraph sequences. The result is deterministic for a given <code>seed</code>/<code>sampleSize</code> combination and is cached server-side.',
					de: 'Führt den <strong>Candidate Uniqueness Test (CUT)</strong> aus, den zentralen Test der Morphologie des Lesemodells. Er prüft, ob die vorgeschlagene Präfix-/Suffix-Segmentierung tatsächlich eindeutige Lesarten liefert oder ob konkurrierende Zerlegungen ebenso plausibel wären. Drei Phasen laufen dafür nacheinander: Phase 1 (Lexikon-CUT) und Phase 2 (Generativer CUT) über eine gewichtete Stichprobe aus dem Token-Index, Phase 2b (Sequenzbasierter CUT, R19) über echte Absatzsequenzen. Das Ergebnis ist für eine gegebene <code>seed</code>-<code>sampleSize</code>-Kombination deterministisch und wird serverseitig zwischengespeichert.',
				},
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: { en: 'e.g. 42', de: 'z. B. 42' }, desc: { en: 'Seed for the Mulberry32 PRNG. Same seed + same sampleSize = identical result (cacheable). Default: Date.now()', de: 'Seed für den Mulberry32-PRNG. Gleicher Seed + gleiche sampleSize = identisches Ergebnis (cachebar). Standard: Date.now()' } },
					{ name: 'sampleSize', in: 'query', type: 'number', default: 300, min: 50, max: 2000, desc: { en: 'Number of tokens to draw (weighted sample from the corpus for phase 1/2; token budget for the paragraph sample in phase 2b). Allowed range: 50–2000.', de: 'Anzahl der zu ziehenden Tokens (gewichtete Stichprobe aus dem Korpus für Phase 1/2; Token-Budget für die Absatzstichprobe in Phase 2b). Erlaubter Bereich: 50–2000.' } },
					{ name: 'perToken', in: 'query', type: 'boolean', default: true, desc: { en: 'If false, the perToken arrays (phase 1/2) and the perParagraph array (phase 2b) are omitted (response becomes much smaller).', de: 'Wenn false, werden die perToken-Arrays (Phase 1/2) und das perParagraph-Array (Phase 2b) ausgelassen (Antwort wird deutlich kleiner).' } },
				],
				responseExample: {
					meta: { seed: 42, sampleSize: 300, distinctTypeCount: 231, date: '2026-10-28' },
					phase1: {
						topGapMedian: 22, top1Quote: 50, ambiguityIndex: 0.9,
						hotspotRules: [{ id: 'R19', count: 45 }, { id: 'R2', count: 32 }, { id: 'R43', count: 28 }, { id: 'R41', count: 15 }, { id: 'R40', count: 10 }],
						verdict: 'ok',
						perToken: [{ token: 'qokoldm', candidateCount: 3, topGap: 25, winner: { prefix: 'qo-', root: 'koldm', suffix: '', score: 40, entry: { eva: 'koldm', heb: 'כֹּל+דָּם', de: 'alles Blut', confidenceStars: 4, rulesApplied: ['R2', 'R43'] } }, candidates: [{ prefix: 'qo-', root: 'koldm', suffix: '', score: 40, entry: null }, { prefix: '', root: 'qokoldm', suffix: '', score: -25, entry: null }] }],
					},
					phase2: {
						rejectRate: 12.5, r41RejectCount: 30, r65RejectCount: 8, meanBranchCount: 1.2, tokensWithBranching: 35, truncatedCount: 2,
						coverage: { rulesFormalized: ['R1', 'R2', 'R3', 'R4', 'R40', 'R41', 'R45', 'R65', 'D1-D2'], rulesTotal: 60, coverageRatio: 0.15 },
						perToken: [{ token: 'qokoldm', candidate: { prefixes: ['qo-'], root: 'koldm', r40: 'pass', d1: false, d2: false, branchCount: 0, truncated: false, readings: ['קוֹכֹּלדם'] }, reject: null }],
					},
					phase2b: {
						paragraphCount: 48, tokenCount: 302, intensificationCount: 6,
						coverage: { rulesFormalized: ['R19'], rulesTotal: 60 },
						perParagraph: [{ folio: 'f1r', para: 'P1', words: ['qokedy', 'qokedy', 'shol'], intensification: [{ words: 'qokedy qokedy', type: '×2' }] }],
					},
				},
				examples: [
					{ label: { en: 'Standard (random seed, 300 tokens, incl. perToken)', de: 'Standard (Zufalls-Seed, 300 Tokens, inkl. perToken)' }, code: 'curl http://localhost:5173/api/cut' },
					{ label: { en: 'Deterministic (seed 42, 500 tokens)', de: 'Deterministisch (Seed 42, 500 Tokens)' }, code: "curl 'http://localhost:5173/api/cut?seed=42&sampleSize=500'" },
					{ label: { en: 'Aggregates only (without perToken/perParagraph arrays)', de: 'Nur Aggregate (ohne perToken/perParagraph-Arrays)' }, code: "curl 'http://localhost:5173/api/cut?seed=42&perToken=false'" },
					{ label: { en: 'Invalid parameter', de: 'Fehlerhafter Parameter' }, code: 'curl http://localhost:5173/api/cut?sampleSize=10\n# → 400 { "error": "sampleSize must be between 50 and 2000" }' },
				],
			},
			{
				id: 'api-gibberish-protocol',
				method: 'GET',
				path: '/api/gibberish/protocol',
				short: { en: 'Multi-run gibberish protocol', de: 'Mehrläufiges Gibberish-Protokoll' },
				descHtml: {
					en: 'Runs the multi-run <strong>gibberish test (GPA-1)</strong>, a control test that checks how easily randomly generated pseudo-words would pass as valid lexicon entries: in <code>runCount</code> runs it generates <code>wordCount</code> pseudo-words each via a Markov chain, checks them against the lexicon (false-positive rate) and computes entropy metrics for validation: H1 (unigram entropy, <code>graphH</code>/<code>graphH_raw</code>) and H2 (conditional entropy, <code>graphH2</code>; OP3 benchmark against the manuscript reference 2.122 bit). <code>controls</code> runs the same check on two Voynich-like texts without a message, <code>markov</code> (order-2 glyph chain trained on all corpus tokens) and <code>naibbe</code> (Naibbe ciphertext of a Latin plaintext), and reports their <code>fpRate</code> plus <code>lexiconShare</code> (share of first draws that were lexicon entries before the GPA-1 redraw; <code>generatorLexiconShare</code> for the generator). <code>genValidation</code> compares the generator with the lexicon\'s word types (<code>lexicon*</code>), not with the token corpus. The result is deterministic for <code>seed</code> + <code>wordCount</code> + <code>runCount</code>.',
					de: 'Führt den mehrläufigen <strong>Gibberish-Test (GPA-1)</strong> aus, einen Kontrolltest, der prüft, wie leicht zufällig erzeugte Pseudo-Wörter fälschlich als gültige Lexikoneinträge durchgehen würden: Generiert in <code>runCount</code> Durchläufen je <code>wordCount</code> Pseudo-Wörter via Markov-Kette, prüft sie gegen das Lexikon (False-Positive-Rate) und berechnet Entropie-Kennzahlen zur Validierung: H1 (Unigramm-Entropie, <code>graphH</code>/<code>graphH_raw</code>) und H2 (Konditionalentropie, <code>graphH2</code>; OP3-Benchmark gegen die Manuskript-Referenz 2,122 bit). <code>controls</code> führt dieselbe Prüfung auf zwei Voynich-ähnlichen Texten ohne Botschaft aus, <code>markov</code> (Glyphenkette 2. Ordnung, auf alle Korpus-Tokens trainiert) und <code>naibbe</code> (Naibbe-Chiffretext eines lateinischen Klartexts), und meldet deren <code>fpRate</code> sowie <code>lexiconShare</code> (Anteil der Erstziehungen, die vor dem GPA-1-Neuziehen Lexikoneinträge waren; <code>generatorLexiconShare</code> für den Generator). <code>genValidation</code> vergleicht den Generator mit den Worttypen des Lexikons (<code>lexicon*</code>), nicht mit dem Token-Korpus. Ergebnis ist deterministisch für <code>seed</code> + <code>wordCount</code> + <code>runCount</code>.',
				},
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: { en: 'e.g. 42', de: 'z. B. 42' }, desc: { en: 'PRNG seed. Same seed + same parameters = identical result. Default: Date.now()', de: 'PRNG-Seed. Gleicher Seed + gleiche Parameter = identisches Ergebnis. Standard: Date.now()' } },
					{ name: 'wordCount', in: 'query', type: 'number', default: 50, min: 10, max: 500, desc: { en: 'Pseudo-words per run. Range: 10–500.', de: 'Pseudo-Wörter pro Durchlauf. Bereich: 10–500.' } },
					{ name: 'runCount', in: 'query', type: 'number', default: 10, min: 1, max: 100, desc: { en: 'Number of runs. Range: 1–100.', de: 'Anzahl der Durchläufe. Bereich: 1–100.' } },
					{ name: 'perWord', in: 'query', type: 'boolean', default: false, desc: { en: 'If true, the generated words are output per run as full analysis objects (otherwise only a string array).', de: 'Wenn true, werden die generierten Wörter pro Durchlauf als vollständige Analyse-Objekte ausgegeben (sonst nur String-Array).' } },
				],
				responseExample: {
					meta: { seed: 42, wordCount: 50, runCount: 10 },
					protocol: {
						mean: 11.8, sd: 3.7, min: 6, max: 18,
						meanGraphH: 3.55, meanGraphH2: 2.54, meanGraphH_raw: 3.82, meanWordH: 8.12,
						genValidation: {
							lengthDelta: -0.2, entropyDelta: 0.05,
							genMeanLength: 5.2, lexiconMeanLength: 5.4,
							genEntropy: 3.65, lexiconEntropy: 3.60,
						},
						controls: {
							markov: { fpRate: 7.8, sd: 4.8, min: 0, max: 16, lexiconShare: 43.2, rates: [6, 10] },
							naibbe: { fpRate: 1.4, sd: 0.9, min: 0, max: 2, lexiconShare: 40.2, rates: [2, 0] },
							generatorLexiconShare: 1.2,
						},
						runs: [
							{ run: 1, fpRate: 8.0, total: 50, lexhits: 4, passed: 0, capped: 2, invalid: 1, d1count: 3, d2count: 1, graphH: 3.55, graphH2: 2.57, wordH: 8.10 },
							{ run: 2, fpRate: 6.0, total: 50, lexhits: 3, passed: 0, capped: 1, invalid: 0, d1count: 2, d2count: 1, graphH: 3.61, graphH2: 2.64, wordH: 8.22 },
						],
					},
				},
				examples: [
					{ label: { en: 'Standard (seed 42, 50 words, 10 runs)', de: 'Standard (Seed 42, 50 Wörter, 10 Durchläufe)' }, code: "curl 'http://localhost:5173/api/gibberish/protocol?seed=42'" },
					{ label: { en: 'With perWord analysis', de: 'Mit perWord-Analyse' }, code: "curl 'http://localhost:5173/api/gibberish/protocol?seed=42&perWord=true'" },
				],
			},
			{
				id: 'api-gibberish-run',
				method: 'GET',
				path: '/api/gibberish/run',
				short: { en: 'Single gibberish run', de: 'Einzelner Gibberish-Durchlauf' },
				descHtml: {
					en: 'Runs a single <strong>gibberish test (GPA-1)</strong> pass: generates <code>wordCount</code> pseudo-words and returns the aggregated statistics. Intended for quick single tests.',
					de: 'Führt einen einzelnen <strong>Gibberish-Test (GPA-1)</strong> Durchlauf aus: Generiert <code>wordCount</code> Pseudo-Wörter und gibt die aggregierte Statistik zurück. Gedacht für schnelle Einzeltests.',
				},
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: { en: 'e.g. 42', de: 'z. B. 42' }, desc: { en: 'PRNG seed. Default: Date.now()', de: 'PRNG-Seed. Standard: Date.now()' } },
					{ name: 'wordCount', in: 'query', type: 'number', default: 50, min: 10, max: 500, desc: { en: 'Number of pseudo-words to generate. Range: 10–500.', de: 'Anzahl der zu generierenden Pseudo-Wörter. Bereich: 10–500.' } },
					{ name: 'perWord', in: 'query', type: 'boolean', default: true, desc: { en: 'If true, the generated words are output as full analysis objects (otherwise only a string array).', de: 'Wenn true, werden die generierten Wörter als vollständige Analyse-Objekte ausgegeben (sonst nur String-Array).' } },
				],
				responseExample: {
					meta: { seed: 42, wordCount: 50 },
					run: {
						fpRate: 8.0, total: 50, lexhits: 4, passed: 0, capped: 2, invalid: 1,
						d1count: 3, d2count: 1, graphH: 3.55, graphH2: 2.57, wordH: 8.10,
					},
				},
				examples: [
					{ label: { en: 'Single test (seed 42, 100 words)', de: 'Einzeltest (Seed 42, 100 Wörter)' }, code: "curl 'http://localhost:5173/api/gibberish/run?seed=42&wordCount=100'" },
				],
			},
			{
				id: 'api-gibberish-analyze',
				method: 'GET',
				path: '/api/gibberish/analyze',
				short: { en: 'Analyze single EVA word', de: 'Einzelnes EVA-Wort analysieren' },
				descHtml: {
					en: 'Analyzes a single <strong>EVA word</strong>: checks lexicon membership, performs prefix stripping, validates R40/R41 and determines D1/D2 phonotactics flags. Intended for quick word analyses without a UI.',
					de: 'Analysiert ein einzelnes <strong>EVA-Wort</strong>: Prüft auf Lexikon-Zugehörigkeit, führt Präfix-Stripping durch, validiert R40/R41 und ermittelt D1/D2-Phonotaktik-Flags. Gedacht für schnelle Wort-Analysen ohne UI.',
				},
				params: [
					{ name: 'word', in: 'query', type: 'string', required: true, placeholder: { en: 'qokoldm', de: 'qokoldm' }, desc: { en: 'EVA word to analyze.', de: 'EVA-Wort, das analysiert werden soll.' } },
				],
				responseExample: {
					word: {
						word: 'qokoldm', inLexicon: true,
						lexEntry: { eva: 'koldm', heb: 'כֹּל+דָּם', de: 'alles Blut', morph: 'qo+', confidenceStars: 4 },
						prefixes: [], root: 'qokoldm', rootCons: null, r40: 'lexikon', r41: { valid: true },
						d1: false, d2: false, maxStars: '★★★★',
					},
				},
				examples: [
					{ label: { en: 'Analyze a known lexeme', de: 'Analyse eines bekannten Lexems' }, code: "curl 'http://localhost:5173/api/gibberish/analyze?word=qokoldm'" },
				],
			},
			{
				id: 'api-gibberish-stats',
				method: 'GET',
				path: '/api/gibberish/stats',
				short: { en: 'Lexicon statistics', de: 'Lexikon-Statistiken' },
				descHtml: {
					en: 'Returns statistics over the lexicon\'s word types (each entry once, <code>basis: "lexicon"</code>), not over the token corpus, whose values differ: mean word length, grapheme entropy (H1, <code>graphEntropy</code>), conditional entropy (H2, <code>conditionalEntropy</code>; OP3 benchmark against the manuscript reference 2.122 bit, see <code>/api/entropy</code>) and total number of lexicon entries. No parameters required.',
					de: 'Gibt Statistiken über die Worttypen des Lexikons zurück (jeder Eintrag einmal, <code>basis: "lexicon"</code>), nicht über das Token-Korpus, dessen Werte abweichen: mittlere Wortlänge, Graphem-Entropie (H1, <code>graphEntropy</code>), Konditionalentropie (H2, <code>conditionalEntropy</code>; OP3-Benchmark gegen die Manuskript-Referenz 2,122 bit, siehe <code>/api/entropy</code>) und Gesamtzahl der Lexikoneinträge. Keine Parameter erforderlich.',
				},
				responseExample: {
					basis: 'lexicon',
					stats: { meanLength: 5.4, graphEntropy: 3.6, conditionalEntropy: 2.81, wordCount: 486 },
				},
				examples: [
					{ label: { en: 'Fetch lexicon statistics', de: 'Lexikon-Statistiken abrufen' }, code: 'curl http://localhost:5173/api/gibberish/stats' },
				],
			},
		],
	},
];

/**
 * Deep copy of the API documentation with all bilingual strings resolved to
 * plain strings for the given locale. Matching resolved shapes: ApiCategory,
 * ApiEndpoint, ApiParam, ApiExample.
 *
 * @param {'en'|'de'} locale
 * @returns {ApiCategory[]}
 */
export function resolveApiData(locale) {
	return API_CATEGORIES.map((cat) => ({
		...cat,
		label: cat.label[locale],
		desc: cat.desc[locale],
		badge: cat.badge[locale],
		archived: cat.archived?.[locale],
		endpoints: cat.endpoints.map((ep) => ({
			...ep,
			short: ep.short[locale],
			descHtml: ep.descHtml[locale],
			params: ep.params?.map((p) => ({
				...p,
				desc: p.desc[locale],
				placeholder: p.placeholder ? p.placeholder[locale] : undefined,
			})),
			examples: ep.examples?.map((ex) => ({ ...ex, label: ex.label[locale] })),
		})),
	}));
}
