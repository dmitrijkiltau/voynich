/**
 * Bilingual API documentation source. Every localizable string is stored as
 * `{ en, de }`. `resolveApiData(locale)` returns a deep copy in which all of
 * those fields are collapsed to plain strings, matching the resolved shapes
 * the UI and the Markdown export consume.
 *
 * @typedef {{ en: string, de: string }} L10n
 *
 * An endpoint has a short description (`descHtml`), the `fields` of its response, a
 * `check` id when a validation check explains the method, and a `responseExample`
 * trimmed to one item per array, with prose strings as '…'.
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
 * @typedef {{ name: string, desc: L10n }} ApiFieldSource - one response field or group of fields
 *
 * @typedef {{
 *   id: string,
 *   method: 'GET' | 'POST',
 *   path: string,
 *   short: L10n,
 *   descHtml: L10n,
 *   check?: string,
 *   fields?: ApiFieldSource[],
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
 * @typedef {{ name: string, desc: string }} ApiField
 *
 * @typedef {{
 *   id: string,
 *   method: 'GET' | 'POST',
 *   path: string,
 *   short: string,
 *   descHtml: string,
 *   check?: string,
 *   fields?: ApiField[],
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
					en: 'Saved results of the entropy check: H1 and H2 of the manuscript, reference texts, a generator and the Naibbe cipher. Static values, not computed live.',
					de: 'Gespeicherte Ergebnisse der Entropieprüfung: H1 und H2 von Manuskript, Referenztexten, Generator und Naibbe-Chiffre. Statische Werte, nicht live berechnet.',
				},
				check: 'entropy',
				fields: [
					{ name: 'stats[]', desc: { en: 'One row per text. h1 and h2 in bit; compare them only together with alphabet, the number of distinct characters.', de: 'Eine Zeile je Text. h1 und h2 in bit; nur zusammen mit alphabet vergleichbar, der Zahl verschiedener Zeichen.' } },
					{ name: 'headline, note, method', desc: { en: 'Key figures and texts of the check.', de: 'Kennzahlen und Texte der Prüfung.' } },
					{ name: 'toolkit.downloadUrl', desc: { en: 'ZIP with the analysis scripts.', de: 'ZIP mit den Analyse-Skripten.' } },
				],
				params: [
					{ name: 'locale', in: 'query', type: 'string', default: 'en', desc: { en: 'Language of labels and texts: en or de.', de: 'Sprache der Labels und Texte: en oder de.' } },
				],
				responseExample: {
					locale: 'en',
					title: '…',
					method: '…',
					headline: [{ value: '2.122 bit', label: 'Voynich H layer H2' }],
					stats: [{ label: 'Voynich H layer: EVA (word-internal)', alphabet: 22, h1: 3.86, h2: 2.122, highlight: 'voynich', corpus: 'voynich' }],
					note: '…',
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: { name: 'Entropy toolkit', downloadUrl: 'https://voynich.kiltau.com/downloads/entropy-validation.zip', scripts: ['op3_entropy_test.py'], note: '…' },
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
					en: 'Rank-frequency (Zipf) statistics: live manuscript curves and a generator control, next to saved reference curves of equal size.',
					de: 'Rang-Häufigkeits-Statistik (Zipf): live berechnete Manuskriptkurven und eine Generator-Kontrolle neben gespeicherten, gleich großen Referenzkurven.',
				},
				check: 'zipf',
				fields: [
					{ name: 'series', desc: { en: 'Live: voynich, voynichA, voynichB (Currier language, every consensus token of the text), voynichBMatched (random sample of B at A’s size, seed meta.matchSeed) and control (generator pseudo-words, as many as the corpus has tokens).', de: 'Live: voynich, voynichA, voynichB (Currier-Sprache, jedes Konsens-Token des Texts), voynichBMatched (Zufallsstichprobe von B in A-Größe, Seed meta.matchSeed) und control (so viele Generator-Pseudowörter, wie das Korpus Tokens hat).' } },
					{ name: 'reference', desc: { en: 'Saved reference texts and the Naibbe ciphertext.', de: 'Gespeicherte Referenztexte und der Naibbe-Chiffretext.' } },
					{ name: 'tokens, types, hapax', desc: { en: 'Counts; hapax is the number of types occurring once.', de: 'Anzahlen; hapax zählt die Typen mit genau einem Vorkommen.' } },
					{ name: 'alpha, r2', desc: { en: 'Negated slope of ln frequency on ln rank over ranks 1–1000 (types seen at least twice), with its R².', de: 'Negierte Steigung von ln Häufigkeit über ln Rang, Ränge 1–1000 (Typen ab zwei Vorkommen), mit R².' } },
					{ name: 'curve', desc: { en: '[rank, relative frequency] at log-spaced ranks.', de: '[Rang, relative Häufigkeit] an logarithmisch verteilten Rängen.' } },
					{ name: 'top', desc: { en: 'The 25 most frequent words of voynich, voynichA and voynichB.', de: 'Die 25 häufigsten Wörter von voynich, voynichA und voynichB.' } },
				],
				params: [
					{ name: 'seed', in: 'query', type: 'number', default: 1, desc: { en: 'Seed of the generator control.', de: 'Seed der Generator-Kontrolle.' } },
				],
				responseExample: {
					params: { seed: 1 },
					meta: { fitMaxRank: 1000, matchSeed: 1 },
					series: {
						voynich: { tokens: 38829, types: 7863, hapax: 5303, alpha: 1.0093, r2: 0.9796, curve: [[1, 0.0233]], top: [{ rank: 1, word: 'daiin', count: 906 }] },
					},
					reference: { wlc: { tokens: 37786, types: 10204, hapax: 6338, alpha: 0.816, r2: 0.9953, corpusTokens: 284635, parts: 25, curve: [[1, 0.0238]] } },
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: { downloadUrl: 'https://voynich.kiltau.com/downloads/zipf-validation.zip', scripts: ['zipf_reference.py'] },
				},
				examples: [
					{ label: { en: 'Curves with the default control', de: 'Kurven mit Standard-Kontrolle' }, code: 'curl http://localhost:5173/api/zipf' },
					{ label: { en: 'Control with another seed', de: 'Kontrolle mit anderem Seed' }, code: "curl 'http://localhost:5173/api/zipf?seed=7'" },
				],
			},
			{
				id: 'api-alphabet-lab',
				method: 'GET',
				path: '/api/alphabet-lab',
				short: { en: 'Alternative readings of the signs', de: 'Alternativlesungen der Zeichen' },
				descHtml: {
					en: 'Rewrites EVA signs by your rules and measures the corpus. POST the same fields as JSON, plus a word list, to compare hit rates with controls. Exploratory.',
					de: 'Liest EVA-Zeichen nach deinen Regeln und misst den Korpus. Per POST (JSON, gleiche Felder) mit Wortliste: Trefferquoten gegen Kontrollen. Explorativ.',
				},
				check: 'alphabet-lab',
				fields: [
					{ name: 'baseline, reading', desc: { en: 'h1, h2, posMI, alpha, hapax, meanLen and types of the EVA text and of the reading.', de: 'h1, h2, posMI, alpha, hapax, meanLen und types des EVA-Texts und der Lesung.' } },
					{ name: 'markov', desc: { en: 'The same figures for meaningless Markov-2 words read with the same rules (seed, default 42).', de: 'Dieselben Kennzahlen für bedeutungslose Markov-2-Wörter mit denselben Regeln (seed, Standard 42).' } },
					{ name: 'changed, merged', desc: { en: 'Changed tokens and most frequent changed words; new words standing for several old ones.', de: 'Geänderte Tokens und häufigste geänderte Wörter; neue Wörter, die für mehrere alte stehen.' } },
					{ name: 'sample', desc: { en: 'The text or folio word by word, line by line.', de: 'Der Text oder das Folio Wort für Wort, zeilenweise.' } },
					{ name: 'wordlist.rates', desc: { en: 'POST only, body up to 4 MB and 100,000 words: share of words in your list from length 1, 3 and 5: manuscript, Markov-2 words, shuffled rules.', de: 'Nur POST, bis 4 MB und 100.000 Wörter: Anteil der Wörter in deiner Liste ab Länge 1, 3 und 5: Manuskript, Markov-2-Wörter, vertauschte Regeln.' } },
					{ name: 'wordlist.mixedScriptTokens', desc: { en: 'Tokens mixing Latin and Cyrillic letters, which never match a list.', de: 'Tokens mit lateinischen und kyrillischen Buchstaben zugleich; sie treffen keine Liste.' } },
				],
				params: [
					{ name: 'preset', in: 'query', type: 'string', default: 'czoqpczy', desc: { en: 'czoqpczy, bench-as-one, gallows-split or all-glyphs.', de: 'czoqpczy, bench-as-one, gallows-split oder all-glyphs.' } },
					{ name: 'rules', in: 'query', type: 'string', placeholder: { en: 'ch=cz,t=qp', de: 'ch=cz,t=qp' }, desc: { en: 'Rules source=target; they extend the preset.', de: 'Regeln alt=neu; sie ergänzen das Preset.' } },
					{ name: 'folio', in: 'query', type: 'string', placeholder: { en: 'f1r', de: 'f1r' }, desc: { en: 'Folio returned in sample.', de: 'Folio für sample.' } },
					{ name: 'text', in: 'query', type: 'string', placeholder: { en: 'chotchy daiin', de: 'chotchy daiin' }, desc: { en: 'Own text for sample, instead of a folio.', de: 'Eigener Text für sample, statt eines Folios.' } },
				],
				responseExample: {
					params: { preset: 'czoqpczy', folio: null, seed: 42 },
					rules: { ch: 'cz', t: 'qp' },
					tokens: 31921,
					baseline: { h1: 3.8494, h2: 2.0635, posMI: 0.7358, alpha: 1.036, hapax: 0.6483, meanLen: 4.949, types: 5917 },
					reading: { h1: 3.9527, h2: 2.0427, posMI: 0.6931, alpha: 1.0361, hapax: 0.6482, meanLen: 5.0964, types: 5916 },
					markov: { h1: 3.9526, h2: 2.0461, posMI: 0.6893, alpha: 1.0822, hapax: 0.6942, meanLen: 5.0916, types: 6384 },
					changed: { tokens: 12697, words: [{ source: 'chedy', target: 'czedy', n: 513 }] },
					merged: { count: 1, groups: [{ target: 'qpol', sources: ['tol', 'qpol'] }] },
					sample: [[{ eva: 'chotchy', read: 'czoqpczy' }]],
				},
				examples: [
					{ label: { en: 'A prepared reading', de: 'Eine vorbereitete Lesung' }, code: "curl 'http://localhost:5173/api/alphabet-lab?preset=czoqpczy&text=chotchy'" },
					{ label: { en: 'Word list against controls; the lab export is a valid body', de: 'Wortliste gegen Kontrollen; der Labor-Export ist ein gültiger Body' }, code: "curl http://localhost:5173/api/alphabet-lab -H 'Content-Type: application/json' \\\n  -d '{\"rules\": {\"o\": \"о\", \"l\": \"д\"}, \"wordlist\": [\"од\", \"ход\"]}'" },
				],
			},
			{
				id: 'api-hapax',
				method: 'GET',
				path: '/api/hapax',
				short: { en: 'Hapax check: are single-occurrence types names?', de: 'Hapax-Check: sind Einmalwörter Namen?' },
				descHtml: {
					en: 'Runs the hapax check (OP16) live: hapax shares by position against a position shuffle, and the distance to frequent words against Markov-2 text. Same seed, same numbers.',
					de: 'Führt den Hapax-Check (OP16) live aus: Hapax-Anteile nach Position gegen einen Positions-Shuffle und den Abstand zu häufigen Wörtern gegen Markov-2-Text. Gleicher Seed, gleiche Zahlen.',
				},
				check: 'hapax',
				fields: [
					{ name: 'observed, bands', desc: { en: 'Hapax share of tokens by position, and the control bands of the shuffle.', de: 'Hapax-Anteil der Tokens nach Position und die Kontrollbänder des Shuffles.' } },
					{ name: 'lineFirst, lineLast, lineMid', desc: { en: 'Start, end and middle of running-text lines; paragraph starts and one-token lines count for none. The verdict ignores them.', de: 'Anfang, Ende und Mitte der Fließtextzeilen; Absatzanfänge und Zeilen mit einem Token zählen für keine. Der Befund nutzt sie nicht.' } },
					{ name: 'distance', desc: { en: 'Mean edit distance to the nearest frequent type, manuscript and Markov-2 control.', de: 'Mittlerer Editierabstand zum nächsten häufigen Typ, Manuskript und Markov-2-Kontrolle.' } },
					{ name: 'verdict', desc: { en: 'names, form or none.', de: 'names, form oder none.' } },
					{ name: 'rows', desc: { en: 'With list=true: paged hapax occurrences with register and paragraph start, with nearest=true also the nearest frequent type.', de: 'Mit list=true: Hapax-Vorkommen seitenweise mit Register und Absatzanfang, mit nearest=true auch dem nächsten häufigen Typ.' } },
				],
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
					params: { seed: 42, shuffles: 200, frequent: 10, sample: 600, cap: 4 },
					totals: { tokens: 35510, types: 6811, hapaxTypes: 4491, hapaxShare: 0.659 },
					observed: { label: 0.291, start: 0.404, otherText: 0.107, lineFirst: 0.146, lineLast: 0.168, lineMid: 0.092 },
					bands: { label: { lo: 0.084, mean: 0.118, hi: 0.159 } },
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
					en: 'Saved word-length distributions of the manuscript, Hebrew, Aramaic and Arabic references, control texts and the Naibbe ciphertext. Static values, not computed live.',
					de: 'Gespeicherte Wortlängenverteilungen von Manuskript, hebräischen, aramäischen und arabischen Referenzen, Kontrolltexten und Naibbe-Chiffretext. Statische Werte, nicht live berechnet.',
				},
				check: 'word-length',
				fields: [
					{ name: 'distStats', desc: { en: 'Per distribution: n, mean, sd, CV, QCD, skewness, excess kurtosis, entropy H.', de: 'Je Verteilung: n, Mittel, sd, CV, QCD, Schiefe, Exzess-Kurtosis, Entropie H.' } },
					{ name: 'windowConcentration', desc: { en: 'Best window of three and of five lengths: from, to and share of tokens in percent.', de: 'Bestes Fenster aus drei und aus fünf Längen: from, to und Token-Anteil in Prozent.' } },
					{ name: 'lengthHistogram', desc: { en: 'Token share per length.', de: 'Token-Anteil je Länge.' } },
					{ name: 'binomialFit', desc: { en: 'Fitted binomial (n, p, shift) and total variation distance.', de: 'Angepasste Binomialverteilung (n, p, shift) und Totalvariationsabstand.' } },
					{ name: 'toolkit.downloadUrl', desc: { en: 'ZIP with the analysis scripts.', de: 'ZIP mit den Analyse-Skripten.' } },
				],
				params: [
					{ name: 'locale', in: 'query', type: 'string', default: 'en', desc: { en: 'Language of labels and texts: en or de.', de: 'Sprache der Labels und Texte: en oder de.' } },
				],
				responseExample: {
					locale: 'en',
					title: '…',
					corpusNote: '…',
					method: '…',
					headline: [{ value: '0.347', label: 'CV Voynich H layer (EVA)' }],
					distStats: { columns: ['Distribution'], rows: [{ label: 'Voynich H layer: EVA glyphs', n: 37049, mean: 5.05, sd: 1.75, cv: 0.347, qcd: 0.2, skew: 0.088, kurt: 0.245, h: 2.836, highlight: 'voynich', corpus: 'voynich' }], note: '…' },
					windowConcentration: { columns: ['Distribution'], rows: [{ label: 'Voynich H layer: EVA glyphs', best3: { from: 4, to: 6, share: 63.19 }, best5: { from: 3, to: 7, share: 84.43 } }], note: '…' },
					lengthHistogram: { columns: ['Voynich EVA'], series: [{ corpus: 'voynich', glyphs: true }], rows: [{ length: '1', values: [2.11] }] },
					binomialFit: { columns: ['Distribution'], rows: [{ label: 'Voynich: EVA glyphs', fit: { n: 11, p: 0.459, shift: 0 }, tvd: 0.0509 }], note: '…' },
					remaining: ['…'],
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: { name: 'Word-length toolkit', downloadUrl: 'https://voynich.kiltau.com/downloads/word-length-validation.zip', scripts: ['op1_length_test.py'], note: '…' },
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
					en: 'Saved results of the slot-grammar check: how strongly EVA glyphs are bound to word positions, against Hebrew references. Static values, not computed live.',
					de: 'Gespeicherte Ergebnisse der Slot-Grammatik-Prüfung: wie stark EVA-Glyphen an Wortpositionen gebunden sind, gegen hebräische Referenzen. Statische Werte, nicht live berechnet.',
				},
				check: 'slot-grammar',
				fields: [
					{ name: 'glyphPositions', desc: { en: 'Per glyph: share initial, medial, final and KL divergence.', de: 'Je Glyphe: Anteil initial, medial, final und KL-Divergenz.' } },
					{ name: 'miStrata', desc: { en: 'Mutual information of glyph and position by word length (length pooled: all lengths), full word and root.', de: 'Transinformation von Glyphe und Position je Wortlänge (length pooled: alle Längen), Vollwort und Wurzel.' } },
					{ name: 'restrictiveness', desc: { en: 'Share of random rearrangements that a formal slot model lets pass.', de: 'Anteil zufälliger Umstellungen, die ein formales Slot-Modell zulässt.' } },
					{ name: 'toolkit.downloadUrl', desc: { en: 'ZIP with the analysis scripts.', de: 'ZIP mit den Analyse-Skripten.' } },
				],
				params: [
					{ name: 'locale', in: 'query', type: 'string', default: 'en', desc: { en: 'Language of labels and texts: en or de.', de: 'Sprache der Labels und Texte: en oder de.' } },
				],
				responseExample: {
					locale: 'en',
					title: '…',
					method: '…',
					headline: [{ value: '0.713 bit', label: 'I(glyph;position), glyph level' }],
					glyphPositions: { columns: ['Glyph'], rows: [{ glyph: 'q', group: 'cons', n: 5025, ini: 99.4, med: 0.6, fin: 0, kl: 2.074, single: 'INI' }], note: '…' },
					miStrata: { columns: ['Length'], rows: [{ length: '3', voynFull: 0.871, voynRoot: 0.833, mishFull: 0.313, mishRoot: 0.397, wlcFull: 0.326, wlcRoot: 0.318 }], note: '…' },
					restrictiveness: { columns: ['Level'], rows: [{ label: 'Voynich full tokens', n: 27493, cov: 98.9, restr: 41.7, ratio: 2.37, highlight: 'voynich' }], note: '…' },
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: { name: 'Slot toolkit', downloadUrl: 'https://voynich.kiltau.com/downloads/slot-validation.zip', scripts: ['op2_slots.py'], note: '…' },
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
					en: 'Learns word building blocks from corpus frequencies (byte-pair encoding, branching factor), reports salient prefixes and suffixes and groups the remaining stems into families.',
					de: 'Lernt Wortbausteine aus der Korpus-Häufigkeit (Byte-Pair-Encoding, Verzweigungsgrad), nennt auffällige Präfixe und Suffixe und gruppiert die übrigen Stämme zu Familien.',
				},
				check: 'segmentation',
				fields: [
					{ name: 'salient', desc: { en: 'Counts of salient prefixes and suffixes; the lists come with detail=true.', de: 'Anzahl auffälliger Präfixe und Suffixe; die Listen kommen mit detail=true.' } },
					{ name: 'clusters', desc: { en: 'Stem families (Jaccard similarity, complete linkage) with shared affixes and positions such as @phraseEnd. Suffix-dominant stems are left out.', de: 'Stammfamilien (Jaccard-Ähnlichkeit, vollständige Verkettung) mit gemeinsamen Affixen und Positionen wie @phraseEnd. Suffix-dominante Stämme fehlen.' } },
					{ name: 'meta.normalizedForms', desc: { en: 'With normalize=true: number of merged word forms.', de: 'Mit normalize=true: Zahl der zusammengeführten Wortformen.' } },
					{ name: 'comparison', desc: { en: 'With archive=1 only: match with the affix table of the archived reading model.', de: 'Nur mit archive=1: Abgleich mit der Affixtabelle des archivierten Lesemodells.' } },
				],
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
						excludeSuffixDominant: true, suffixDominance: 0.8, normalize: false, wordCount: 7863, suffixCandidateCount: 116,
					},
					salient: { prefixCount: 225, suffixCount: 212 },
					clusters: [{ stems: ['ol'], totalSupport: 12579, sharedPrefixes: ['ote'], sharedSuffixes: ['y'], sharedBoundaryTags: ['@phraseEnd'], exampleWords: ['shol'] }],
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
					{ name: 'locale', in: 'query', type: 'string', default: 'en', desc: { en: 'Language of the quire labels: en or de.', de: 'Sprache der Lagelabels: en oder de.' } },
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
					en: 'One folio page with the content of the site and of /folio/:slug.md: metadata, consensus text, raw transcriptions and image data. 404 without data; lacuna: true for missing pages.',
					de: 'Eine Folioseite mit dem Inhalt der Website und von /folio/:slug.md: Metadaten, Konsenstext, Rohtranskriptionen und Bilddaten. 404 ohne Daten; lacuna: true bei fehlenden Seiten.',
				},
				fields: [
					{ name: 'paragraphs', desc: { en: 'Majority-vote consensus of every locus in page order, with class (text, label, circle, radial), role (line, title) and paragraph. Tokens carry signers (transcribers whose reading contains the token), agreedCount and citable (strict majority).', de: 'Mehrheitskonsens jedes Locus in Seitenreihenfolge, mit class (text, label, circle, radial), role (line, title) und paragraph. Tokens tragen signers (Transkriptoren, deren Lesung das Token enthält), agreedCount und citable (strikte Mehrheit).' } },
					{ name: 'transcription', desc: { en: 'Raw interlinear text from voynich.nu, one layer per transcriber (H, C, F and others).', de: 'Roher Interlineartext von voynich.nu, eine Schicht je Transkriptor (H, C, F und weitere).' } },
					{ name: 'page, leaves, panels, bifolio, quire, subsets, subject, colors', desc: { en: 'Codicology from the page headers of the voynich.nu files (Rene, Stolfi, Beinecke, Reeds).', de: 'Kodikologie aus den Seitenköpfen der voynich.nu-Dateien (Rene, Stolfi, Beinecke, Reeds).' } },
					{ name: 'voynichNuLastEdited', desc: { en: 'Last edit of that source file (date, time, editor); says nothing about the folio.', de: 'Letzte Bearbeitung dieser Quelldatei (date, time, editor); sagt nichts über das Folio.' } },
					{ name: 'languageClass, writerHand', desc: { en: 'After Currier; null where unclassified.', de: 'Nach Currier; null ohne Klassifikation.' } },
					{ name: 'iconographic.layoutStructure', desc: { en: 'Adds an automatic TOTUS hint when all four plant zones are free of text.', de: 'Enthält einen automatischen TOTUS-Hinweis, wenn alle vier Pflanzenzonen textfrei sind.' } },
					{ name: 'starSide, stars', desc: { en: 'Side of the margin stars (left by default); stars per paragraph with points and color, null without star diagrams.', de: 'Seite der Marginalsterne (Standard left); Sterne je Absatz mit points und color, null ohne Sterndiagramme.' } },
					{ name: 'imageAnalysis.paint', desc: { en: 'Script measurement of green, blue and red paint: share (0 to 1), grid of 4 rows by 3 columns, frame (measured page within the photograph) and imageSha256. Only herbal pages of language A and B with a single-page image; sees colour and position, not shapes.', de: 'Skriptmessung grüner, blauer und roter Farbe: share (0 bis 1), grid aus 4 Zeilen mal 3 Spalten, frame (gemessene Seite im Foto) und imageSha256. Nur Kräuterseiten der Sprachen A und B mit Einzelseitenbild; erfasst Farbe und Lage, keine Formen.' } },
					{ name: 'archive', desc: { en: 'With archive=1 only: content of the archived reading model (rules, signals, pharmacology, notes) or null. It is no evidence.', de: 'Nur mit archive=1: Inhalt des archivierten Lesemodells (rules, signals, pharmacology, Notizen) oder null. Er ist kein Beleg.' } },
				],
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
					en: 'Returns the lexicon of the reading model as an array. No reading has passed a control test.',
					de: 'Liefert das Lexikon des Lesemodells als Array. Keine Lesung hat einen Kontrolltest bestanden.',
				},
				fields: [
					{ name: 'count, data', desc: { en: 'Number of entries and the entries.', de: 'Anzahl und Einträge.' } },
					{ name: 'data[].eva, heb, de', desc: { en: 'Transcription, Hebrew reading, German gloss.', de: 'Transkription, hebräische Lesart, deutsche Glosse.' } },
					{ name: 'data[].confidenceStars, readingStatus', desc: { en: 'Attestation density of the token, and status of the reading.', de: 'Belegdichte des Tokens und Status der Lesung.' } },
					{ name: 'data[].rulesApplied, isAnchor, evidence', desc: { en: 'Applied grammar rules, anchor flag and attestation text.', de: 'Angewandte Grammatikregeln, Anker-Kennzeichen und Belegtext.' } },
					{ name: 'data[].section', desc: { en: 'Source array of the entry, e.g. STEM_WORDS, PREF_D, SYNTAX_OR.', de: 'Quell-Array des Eintrags, z. B. STEM_WORDS, PREF_D, SYNTAX_OR.' } },
					{ name: 'aliases', desc: { en: 'Alias forms mapped to their canonical EVA.', de: 'Alias-Formen mit ihrem kanonischen EVA.' } },
				],
				params: [
					{ name: 'fields', in: 'query', type: 'string', placeholder: { en: 'eva,heb,de', de: 'eva,heb,de' }, desc: { en: 'Comma-separated field list for filtering (e.g. eva,heb,de).', de: 'Komma-separierte Feldliste zum Filtern (z.B. eva,heb,de).' } },
					{ name: 'minStars', in: 'query', type: 'number', min: 1, max: 5, placeholder: { en: 'e.g. 3', de: 'z. B. 3' }, desc: { en: 'Minimum confidenceStars (e.g. 3).', de: 'Minimale confidenceStars (z.B. 3).' } },
					{ name: 'raw', in: 'query', type: 'boolean', default: false, desc: { en: 'If true, entries are returned as maintained, without build-time enrichment.', de: 'Wenn true, werden die Einträge wie gepflegt geliefert, ohne Anreicherung beim Build.' } },
				],
				responseExample: {
					count: 549,
					data: [{ eva: 'daiin', heb: 'דִּין', de: '…', layer: 'Jüdisch-Aramäisch / Mischna-Hebräisch', rulesApplied: ['R19'], isAnchor: true, anchorFolio: '…', folioCount: 209, evidence: '…', confidenceStars: 5, candidate: false, readingStatus: 'untested', hapax: false, corpusType: 'AB', corpusNote: null, section: 'STEM_WORDS' }],
					aliases: { kedy: 'chedy' },
				},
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
					en: 'Returns one lexicon entry by its EVA form, with corpus data and references. 404 if not found.',
					de: 'Liefert einen Lexikoneintrag zu seiner EVA-Form, mit Korpusdaten und Verweisen. 404, wenn nicht gefunden.',
				},
				fields: [
					{ name: 'data', desc: { en: 'The enriched lexicon entry.', de: 'Der angereicherte Lexikoneintrag.' } },
					{ name: 'frequency', desc: { en: 'Corpus counts as in /api/lexicon/frequencies.', de: 'Korpuszählung wie in /api/lexicon/frequencies.' } },
					{ name: 'segmentation', desc: { en: 'Affix or cluster membership as in /api/segmentation, or null.', de: 'Affix- oder Cluster-Zugehörigkeit wie in /api/segmentation, oder null.' } },
					{ name: 'citingRules', desc: { en: 'Rules whose diagnostic tokens cite the form.', de: 'Regeln, deren Diagnose-Tokens die Form zitieren.' } },
					{ name: 'backtest', desc: { en: 'Backtest result, run live, if the form is a prediction.', de: 'Live ausgeführtes Rückwärtstest-Ergebnis, falls die Form eine Vorhersage ist.' } },
					{ name: 'alias', desc: { en: 'Alias relations in both directions.', de: 'Alias-Beziehungen in beide Richtungen.' } },
					{ name: 'neighbors', desc: { en: 'The 8 most frequent left and right neighbors.', de: 'Die 8 häufigsten linken und rechten Nachbarn.' } },
				],
				params: [
					{ name: 'eva', in: 'path', type: 'string', required: true, placeholder: { en: 'daiin', de: 'daiin' }, desc: { en: 'EVA name of the lexicon entry.', de: 'EVA-Name des Lexikoneintrags.' } },
				],
				responseExample: {
					data: { eva: 'daiin', heb: 'דִּין', de: '…', layer: 'Jüdisch-Aramäisch / Mischna-Hebräisch', rulesApplied: ['R19'], isAnchor: true, anchorFolio: '…', folioCount: 209, evidence: '…', confidenceStars: 5, candidate: false, readingStatus: 'untested', hapax: false, corpusType: 'AB', corpusNote: null },
					frequency: { count: 906, nonParagraphCount: 35, folioCount: 209, lineStart: 157, lineEnd: 136, lineEndPlant: 45, phraseStart: 191, phraseEnd: 135, phraseEndPlant: 63, paragraphEnd: 35, paragraphEndPlant: 10 },
					segmentation: null,
					citingRules: ['R40'],
					backtest: { type: 'I', heb: 'דִּין', context: '…', result: null, checks: [{ pass: true, found: 3, message: '…' }], pass: true },
					alias: null,
					neighbors: { left: [{ word: 'chol', count: 34 }], right: [{ word: 'daiin', count: 21 }] },
				},
				examples: [
					{ label: { en: 'Direct lookup', de: 'Direktes Nachschlagen' }, code: 'curl http://localhost:5173/api/lexicon/daiin\ncurl http://localhost:5173/api/lexicon/chedy' },
				],
			},
			{
				id: 'api-lexicon-search',
				method: 'GET',
				path: '/api/lexicon/search',
				short: { en: 'Substring search', de: 'Substring-Suche' },
				descHtml: {
					en: 'Searches the lexicon for a substring of <code>eva</code>, <code>heb</code> or <code>de</code>.',
					de: 'Durchsucht das Lexikon nach einem Teilstring von <code>eva</code>, <code>heb</code> oder <code>de</code>.',
				},
				fields: [
					{ name: 'query, count', desc: { en: 'Search term and number of hits.', de: 'Suchbegriff und Trefferzahl.' } },
					{ name: 'data', desc: { en: 'Matching lexicon entries.', de: 'Passende Lexikoneinträge.' } },
				],
				params: [
					{ name: 'q', in: 'query', type: 'string', required: true, placeholder: { en: 'daiin', de: 'daiin' }, desc: { en: 'Search term (case-insensitive).', de: 'Suchbegriff (case-insensitive).' } },
				],
				responseExample: {
					query: 'daiin', count: 16,
					data: [{ eva: 'daiin', heb: 'דִּין', de: '…', layer: 'Jüdisch-Aramäisch / Mischna-Hebräisch', rulesApplied: ['R19'], isAnchor: true, anchorFolio: '…', folioCount: 209, evidence: '…', confidenceStars: 5, candidate: false, readingStatus: 'untested', hapax: false, corpusType: 'AB', corpusNote: null }],
				},
				examples: [
					{ label: { en: 'Substring search', de: 'Substring-Suche' }, code: "curl 'http://localhost:5173/api/lexicon/search?q=daiin'\ncurl 'http://localhost:5173/api/lexicon/search?q=blut'" },
				],
			},
			{
				id: 'api-lexicon-frequencies',
				method: 'GET',
				path: '/api/lexicon/frequencies',
				short: { en: 'Word/letter frequency index', de: 'Wort-/Buchstaben-Häufigkeitsindex' },
				descHtml: {
					en: 'Returns frequency lists from the corpus, for whole words or for letter combinations of any length.',
					de: 'Liefert Häufigkeitslisten aus dem Korpus, für ganze Wörter oder Buchstabenkombinationen beliebiger Länge.',
				},
				fields: [
					{ name: 'type, params, total', desc: { en: 'Requested list, applied filters and number of rows.', de: 'Angefragte Liste, angewandte Filter und Zeilenzahl.' } },
					{ name: 'meta', desc: { en: 'Longest word and corpus totals. positionLineCount and positionTokenCount are the base of the boundary counts.', de: 'Längstes Wort und Korpussummen. positionLineCount und positionTokenCount sind die Basis der Grenzzählungen.' } },
					{ name: 'data[].count, folioCount', desc: { en: 'Words: occurrences and folios.', de: 'Wörter: Vorkommen und Folios.' } },
					{ name: 'data[].nonParagraphCount', desc: { en: 'Words: occurrences outside paragraph lines (labels, titles, rings, radial text) and in one-word lines. They count at no boundary.', de: 'Wörter: Vorkommen außerhalb der Absatzzeilen (Labels, Titel, Ringe, Radialtext) und in Einwortzeilen. Sie zählen an keiner Grenze.' } },
					{ name: 'data[].lineStart, lineEnd', desc: { en: 'Words: at the start or end of a text line of at least two words (locus such as P1.3).', de: 'Wörter: am Anfang oder Ende einer Textzeile mit mindestens zwei Wörtern (Locus wie P1.3).' } },
					{ name: 'data[].phraseStart, phraseEnd, paragraphEnd', desc: { en: 'Words: at a Stolfi phrase (-) or paragraph (=) boundary.', de: 'Wörter: an einer Stolfi-Phrasen- (-) oder Paragraphengrenze (=).' } },
					{ name: 'data[].*Plant', desc: { en: 'The same ends directly before a {plant} marker.', de: 'Dieselben Enden unmittelbar vor einer {plant}-Markierung.' } },
					{ name: 'data[].total, prefix, suffix, word', desc: { en: 'Letters: all, word-initial, word-final and standalone occurrences.', de: 'Buchstaben: alle, wortinitiale, wortfinale und eigenständige Vorkommen.' } },
				],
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
					{ name: 'sort', in: 'query', type: 'string', desc: { en: 'Sort field. type=words: count, lineStart, lineEnd, lineEndPlant, phraseStart, phraseEnd, phraseEndPlant, paragraphEnd, paragraphEndPlant, nonParagraphCount, folioCount, item. type=letters: total, prefix, suffix, word, item.', de: 'Sortierfeld. type=words: count, lineStart, lineEnd, lineEndPlant, phraseStart, phraseEnd, phraseEndPlant, paragraphEnd, paragraphEndPlant, nonParagraphCount, folioCount, item. type=letters: total, prefix, suffix, word, item.' } },
					{ name: 'order', in: 'query', type: 'string', default: 'desc', desc: { en: 'asc or desc.', de: 'asc oder desc.' } },
				],
				responseExample: {
					type: 'words', total: 1,
					params: { min: 1, limit: 1, maxLength: 14, minLineStart: 0, minLineEnd: 0, search: '', sort: 'count', order: 'desc' },
					meta: { longestWordLength: 14, maxUsefulNgramLength: 13, lineCount: 5333, paragraphCount: 746, tokenCount: 38829, positionLineCount: 4026, positionTokenCount: 34735 },
					data: [{ item: 'daiin', count: 906, nonParagraphCount: 35, folioCount: 209, lineStart: 157, lineEnd: 136, lineEndPlant: 45, phraseStart: 191, phraseEnd: 135, phraseEndPlant: 63, paragraphEnd: 35, paragraphEndPlant: 10 }],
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
					en: 'Returns how often each glyph or word occurs at each relative position, from the beginning to the end of its word or line. Every consensus token counts.',
					de: 'Liefert, wie oft jede Glyphe oder jedes Wort an jeder relativen Position steht, vom Anfang bis zum Ende des Worts oder der Zeile. Jedes Konsens-Token zählt.',
				},
				fields: [
					{ name: 'data[].item, count, share', desc: { en: 'Glyph or word, occurrences and percentage.', de: 'Glyphe oder Wort, Vorkommen und Prozentanteil.' } },
					{ name: 'data[].bins', desc: { en: 'Occurrences per position interval: index / (length − 1). A single length gets one interval per slot.', de: 'Vorkommen je Positionsintervall: Index / (Länge − 1). Eine einzelne Länge erhält ein Intervall je Platz.' } },
					{ name: 'unit=glyphs', desc: { en: 'Full inventory, alphabetical; cfh, ckh, cph, cth, ch and sh count as one glyph.', de: 'Vollständiges Inventar, alphabetisch; cfh, ckh, cph, cth, ch und sh zählen als eine Glyphe.' } },
					{ name: 'unit=words', desc: { en: 'Most frequent words of paragraph lines, by rank.', de: 'Häufigste Wörter der Paragraphenzeilen, nach Rang.' } },
					{ name: 'meta.lengthHistogram', desc: { en: 'Sequences per length under the lang and uncertain filter. Excluded uncertain units keep their slot.', de: 'Sequenzen je Länge unter dem lang- und uncertain-Filter. Ausgeschlossene unsichere Einheiten behalten ihren Platz.' } },
				],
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
					params: { unit: 'glyphs', minLength: 5, maxLength: 5, bins: 5, lang: 'B', uncertain: false },
					meta: { sequenceCount: 5081, unitCount: 25405, longestSequence: 12, lengthHistogram: { 5: 5081 } },
					data: [{ item: 'a', count: 2065, share: 8.128, bins: [113] }],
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
					en: 'Returns the EVA→Hebrew character table and prefix list of the reading model. The table is <strong>neither complete nor reversible</strong>.',
					de: 'Liefert die EVA→Hebräisch-Zeichentabelle und die Präfixliste des Lesemodells. Die Tabelle ist <strong>weder vollständig noch umkehrbar</strong>.',
				},
				fields: [
					{ name: 'status', desc: { en: 'Completeness, reversibility, missing letters and vowel signs (derived from the table) and a note.', de: 'Vollständigkeit, Umkehrbarkeit, fehlende Buchstaben und Vokalzeichen (aus der Tabelle abgeleitet) und ein Hinweis.' } },
					{ name: 'mapping', desc: { en: 'EVA unit, Hebrew value, name and group.', de: 'EVA-Einheit, hebräischer Wert, Name und Gruppe.' } },
					{ name: 'prefixes', desc: { en: 'Known prefixes with reading and gloss.', de: 'Bekannte Präfixe mit Lesart und Glosse.' } },
				],
				params: [
					{ name: 'group', in: 'query', type: 'string', placeholder: { en: 'cons', de: 'cons' }, desc: { en: 'Filter by group: cons, vowel, digraph, compound.', de: 'Filter nach Gruppe: cons, vowel, digraph, compound.' } },
				],
				responseExample: {
					status: { model: 'Hebrew reading model', complete: false, reversible: false, missingLetters: ['ז'], missingVowels: ['qamats'], note: '…' },
					mapping: [{ eva: 'a', heb: 'אַ', name: 'Alef / Patach', group: 'cons' }],
					prefixes: [{ eva: 'op', heb: 'עַ+פֶּ', de: '…' }],
				},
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
					en: 'Returns the grammar rules of the reading model with folio attestations and control results.',
					de: 'Liefert die Grammatikregeln des Lesemodells mit Folio-Belegen und Kontrollergebnissen.',
				},
				fields: [
					{ name: 'count, data', desc: { en: 'Number of rules and the rules.', de: 'Anzahl und Regeln.' } },
					{ name: 'data[].id, focus, syntax', desc: { en: 'Rule ID and rule text.', de: 'Regel-ID und Regeltext.' } },
					{ name: 'data[].status, confidenceStars, r43', desc: { en: 'Validation status, stars and R43 flag.', de: 'Validierungsstatus, Sterne und R43-Kennzeichen.' } },
					{ name: 'data[].folioIds, folioCount, folioEvidence', desc: { en: 'Folios cited for the rule.', de: 'Zur Regel zitierte Folios.' } },
					{ name: 'data[].control', desc: { en: 'Comparison of the rule evidence with control text, and its verdict.', de: 'Vergleich der Regelbelege mit Kontrolltext samt Befund.' } },
				],
				params: [
					{ name: 'status', in: 'query', type: 'string', placeholder: { en: 'validiert', de: 'validiert' }, desc: { en: 'Filter: validiert or kandidat.', de: 'Filter: validiert oder kandidat.' } },
				],
				responseExample: {
					count: 60,
					data: [{ id: 'R1', corpus: 'AB', focus: '…', syntax: '…', confidenceStars: 5, status: 'validiert', r43: true, folioIds: ['f1r'], folioCount: 85, notesFolioCount: 0, folioEvidence: [{ folio: 'f1r', note: '…' }], evidence: '…', control: { stats: [{ unit: 'folios-B', manuscript: 1, control: 1, lo: 1, hi: 1, verdict: 'description' }], verdict: 'description' } }],
				},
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
					en: 'Returns one grammar rule by its ID, case-insensitive. 404 if not found.',
					de: 'Liefert eine Grammatikregel zu ihrer ID, ohne Beachtung der Schreibung. 404, wenn nicht gefunden.',
				},
				fields: [
					{ name: 'data.id, focus, syntax', desc: { en: 'Rule ID and rule text.', de: 'Regel-ID und Regeltext.' } },
					{ name: 'data.status, confidenceStars, r43', desc: { en: 'Validation status, stars and R43 flag.', de: 'Validierungsstatus, Sterne und R43-Kennzeichen.' } },
					{ name: 'data.folioIds, folioCount, folioEvidence', desc: { en: 'Folios cited for the rule.', de: 'Zur Regel zitierte Folios.' } },
					{ name: 'data.control', desc: { en: 'Comparison of the rule evidence with control text, and its verdict.', de: 'Vergleich der Regelbelege mit Kontrolltext samt Befund.' } },
				],
				params: [
					{ name: 'id', in: 'path', type: 'string', required: true, placeholder: { en: 'R1', de: 'R1' }, desc: { en: 'Rule ID, case-insensitive.', de: 'Regel-ID, case-insensitive.' } },
				],
				responseExample: {
					data: { id: 'R1', corpus: 'AB', focus: '…', syntax: '…', confidenceStars: 5, status: 'validiert', r43: true, folioIds: ['f1r'], folioCount: 85, notesFolioCount: 0, folioEvidence: [{ folio: 'f1r', note: '…' }], evidence: '…', control: { stats: [{ unit: 'folios-B', manuscript: 1, control: 1, lo: 1, hi: 1, verdict: 'description' }], verdict: 'description' } },
				},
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
					en: 'Translates EVA text with the reading model’s lexicon, one sentence per line. The output is no evidence of a reading.',
					de: 'Übersetzt EVA-Text mit dem Lexikon des Lesemodells, ein Satz pro Zeile. Die Ausgabe belegt keine Lesung.',
				},
				fields: [
					{ name: 'paragraphs[].words', desc: { en: 'One result per word; words are separated by spaces or ·.', de: 'Ein Ergebnis je Wort; Wörter durch Leerzeichen oder · getrennt.' } },
					{ name: 'words[].lookup', desc: { en: 'Lexicon hit (direct or by prefix), or null.', de: 'Lexikontreffer (direkt oder über Präfix), oder null.' } },
					{ name: 'words[].grammar', desc: { en: 'R41, R65, R40, D1 and D2 check, or null.', de: 'Prüfung nach R41, R65, R40, D1 und D2, oder null.' } },
					{ name: 'words[].postMarkers', desc: { en: 'Stripped end markers: lineEnd (-), colophon (=).', de: 'Abgetrennte Endmarker: lineEnd (-), colophon (=).' } },
					{ name: 'words[].r6', desc: { en: 'Line-final prognosis: death (sheol, shol) or heal (or); the rule applies to Language B.', de: 'Zeilenfinale Prognose: death (sheol, shol) oder heal (or); die Regel gilt für Sprache B.' } },
					{ name: 'knownCount, totalCount', desc: { en: 'Words with a lexicon hit, and all words.', de: 'Wörter mit Lexikontreffer und alle Wörter.' } },
				],
				params: [
					{ name: 'text', in: 'query', type: 'string', required: true, placeholder: { en: 'qokoldm daiin', de: 'qokoldm daiin' }, desc: { en: 'EVA text (URL-encoded).', de: 'EVA-Text (URL-kodiert).' } },
				],
				responseExample: {
					input: 'qokoldm daiin-',
					paragraphs: [{
						raw: 'qokoldm daiin-',
						words: [{ word: 'qokoldm', postMarkers: [], lookup: null, grammar: { r41: { valid: true }, r65: { valid: true }, r40: 'pass', d1: false, d2: false, rootCons: 4, prefixes: ['qo'], root: 'koldm' }, r6: null }],
						knownCount: 1, totalCount: 2,
					}],
				},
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
					en: 'Checks the reading model’s predictions against the folio transcriptions. Type I: on transcribed folios; type II: word forms unobserved when predicted.',
					de: 'Prüft die Vorhersagen des Lesemodells gegen die Folio-Transkriptionen. Typ I: an transkribierten Folios; Typ II: bei der Vorhersage unbeobachtete Wortformen.',
				},
				check: 'backwards-test',
				fields: [
					{ name: 'stats', desc: { en: 'Passed counts and rates per type.', de: 'Bestandene Anzahl und Quote je Typ.' } },
					{ name: 'entries', desc: { en: 'All predictions, for the double-entry check.', de: 'Alle Vorhersagen, für die Doppel-Eintrags-Prüfung.' } },
					{ name: 'entries[].checks', desc: { en: 'With perEntry=true: result of each check.', de: 'Mit perEntry=true: Ergebnis jeder Einzelprüfung.' } },
				],
				params: [
					{ name: 'perEntry', in: 'query', type: 'boolean', default: false, desc: { en: 'If true, the individual per-check results are listed on each entry.', de: 'Wenn true, werden die Einzelergebnisse pro Constraint-Check zusätzlich an jedem Eintrag aufgelistet.' } },
				],
				responseExample: {
					stats: { numI: '10 / 10', numII: '34 / 37', pctI: 100, pctII: 92, statRows: [{ label: '…', pct: 100, num: '10 / 10', color: 'var(--gold)' }] },
					entries: [{ type: 'I', pred: 'dam', heb: 'דָּם', context: '…', checks: [{ pass: true, found: 2, message: '…' }] }],
				},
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
					en: 'Runs the Candidate Uniqueness Test (CUT): does the reading model’s segmentation give unique readings, or are competing ones equally plausible? Deterministic per seed and sample size.',
					de: 'Führt den Candidate Uniqueness Test (CUT) aus: Liefert die Segmentierung des Lesemodells eindeutige Lesarten, oder sind konkurrierende gleich plausibel? Deterministisch je Seed und Stichprobengröße.',
				},
				check: 'cut',
				fields: [
					{ name: 'meta', desc: { en: 'Seed, sample size, distinct types and date.', de: 'Seed, Stichprobengröße, verschiedene Typen und Datum.' } },
					{ name: 'phase1', desc: { en: 'Lexicon CUT on a weighted token sample.', de: 'Lexikon-CUT auf einer gewichteten Token-Stichprobe.' } },
					{ name: 'phase1.coverage, exclusivityRate, *Collapsed', desc: { en: 'Metrics after reading collapse, over analyzable tokens.', de: 'Kennzahlen nach Lesarten-Kollaps, über analysierbare Tokens.' } },
					{ name: 'phase1.collapsedCitable', desc: { en: 'Whether the sample is large enough to cite.', de: 'Ob die Stichprobe groß genug zum Zitieren ist.' } },
					{ name: 'phase2', desc: { en: 'Generative CUT on the same sample: rejections, branching, rule coverage.', de: 'Generativer CUT auf derselben Stichprobe: Ablehnungen, Verzweigung, Regelabdeckung.' } },
					{ name: 'phase2b', desc: { en: 'Sequence CUT (R19) on paragraph sequences.', de: 'Sequenz-CUT (R19) auf Absatzsequenzen.' } },
				],
				params: [
					{ name: 'seed', in: 'query', type: 'number', default: 42, desc: { en: 'Seed for the Mulberry32 PRNG. Same seed + same sampleSize = identical result (cacheable).', de: 'Seed für den Mulberry32-PRNG. Gleicher Seed + gleiche sampleSize = identisches Ergebnis (cachebar).' } },
					{ name: 'sampleSize', in: 'query', type: 'number', default: 300, min: 50, max: 2000, desc: { en: 'Number of tokens to draw (weighted sample from the corpus for phase 1/2; token budget for the paragraph sample in phase 2b). Allowed range: 50–2000.', de: 'Anzahl der zu ziehenden Tokens (gewichtete Stichprobe aus dem Korpus für Phase 1/2; Token-Budget für die Absatzstichprobe in Phase 2b). Erlaubter Bereich: 50–2000.' } },
					{ name: 'perToken', in: 'query', type: 'boolean', default: true, desc: { en: 'If false, the perToken arrays (phase 1/2) and the perParagraph array (phase 2b) are omitted (response becomes much smaller).', de: 'Wenn false, werden die perToken-Arrays (Phase 1/2) und das perParagraph-Array (Phase 2b) ausgelassen (Antwort wird deutlich kleiner).' } },
				],
				responseExample: {
					meta: { seed: 42, sampleSize: 300, distinctTypeCount: 235, date: '2026-11-29' },
					phase1: {
						topGapMedian: 17.5, top1Quote: 48, ambiguityIndex: 0.9, sampleSize: 300, distinctTypeCount: 235,
						hotspotRules: [{ id: 'R40', count: 65 }], verdict: 'warn',
						coverage: 63, readableSampleSize: 189, exclusivityRate: 81, topGapMedianCollapsed: 46, top1QuoteCollapsed: 87, ambiguityIndexCollapsed: 1.2,
						classes: { OHNE_LESART: 111, EINDEUTIG: 145, GLOSSENGLEICH: 6, KONNEKTIV_FALLBACK: 3, ECHT: 35 }, verdictCollapsed: 'ok', collapsedCitable: false,
						perToken: [{ token: 'chedy', candidates: [{ prefix: '', root: 'chedy', suffix: '', score: 46, entry: null }], metrics: { candidateCount: 1, topGap: 46 } }],
					},
					phase2: {
						rejectRate: 0.3, r41RejectCount: 1, r65RejectCount: 0, meanBranchCount: 0.91, tokensWithBranching: 195, truncatedCount: 0,
						coverage: { rulesFormalized: ['R1'], rulesTotal: 60, coverageRatio: 0.25 },
						perToken: [{ token: 'chedy', candidate: { prefixes: [], r41: { valid: true }, root: 'chedy', r40: 'cap', d1: false, d2: false, readings: ['כֶדיְ'], branchCount: 2, truncated: false }, reject: null }],
					},
					phase2b: {
						paragraphCount: 37, tokenCount: 303, intensificationCount: 5,
						coverage: { rulesFormalized: ['R19'], rulesTotal: 60 },
						perParagraph: [{ folio: 'f101r1', para: 'P.8', words: ['olaiin'], intensification: [{ words: 'chol·chol', type: '×2' }] }],
					},
				},
				examples: [
					{ label: { en: 'Standard (seed 42, 300 tokens, incl. perToken)', de: 'Standard (Seed 42, 300 Tokens, inkl. perToken)' }, code: 'curl http://localhost:5173/api/cut' },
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
					en: 'Runs the gibberish test (GPA-1) several times: how easily do random Markov-chain pseudo-words pass as lexicon entries? Deterministic per seed, word count and run count.',
					de: 'Führt den Gibberish-Test (GPA-1) mehrfach aus: Wie leicht gehen zufällige Markov-Ketten-Pseudowörter als Lexikoneinträge durch? Deterministisch je Seed, Wort- und Laufzahl.',
				},
				check: 'gibberish',
				fields: [
					{ name: 'mean, sd, min, max', desc: { en: 'False-positive rate across the runs.', de: 'False-Positive-Rate über die Läufe.' } },
					{ name: 'meanGraphH, meanGraphH2, meanGraphH_raw, meanWordH', desc: { en: 'Mean entropies; graphH2 is conditional (H2), manuscript reference 2.122 bit.', de: 'Mittlere Entropien; graphH2 ist die Konditionalentropie (H2), Manuskript-Referenz 2,122 bit.' } },
					{ name: 'genValidation', desc: { en: 'Generator against the word types of the lexicon, not the token corpus.', de: 'Generator gegen die Worttypen des Lexikons, nicht gegen das Token-Korpus.' } },
					{ name: 'controls.markov, controls.naibbe', desc: { en: 'Same check on texts without a message: order-2 glyph chain over all corpus tokens, and Naibbe ciphertext of Latin.', de: 'Dieselbe Prüfung auf Texten ohne Botschaft: Glyphenkette 2. Ordnung über alle Korpus-Tokens und Naibbe-Chiffretext aus Latein.' } },
					{ name: 'lexiconShare, generatorLexiconShare', desc: { en: 'Share of first draws that were lexicon entries before the redraw.', de: 'Anteil der Erstziehungen, die vor dem Neuziehen Lexikoneinträge waren.' } },
					{ name: 'runs', desc: { en: 'Statistics and words of each run; with perWord=true full analyses.', de: 'Statistik und Wörter je Lauf; mit perWord=true vollständige Analysen.' } },
				],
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
						meanGraphH: 3.936, meanGraphH2: 2.343, meanGraphH_raw: 3.947, meanWordH: 5.64,
						genValidation: { lengthDelta: 1.05, entropyDelta: 0.023, genMeanLength: 6.51, lexiconMeanLength: 5.46, genEntropy: 4.001, lexiconEntropy: 3.978 },
						controls: {
							markov: { fpRate: 8.8, sd: 4.9, min: 0, max: 18, lexiconShare: 45, rates: [10] },
							naibbe: { fpRate: 1.4, sd: 0.9, min: 0, max: 2, lexiconShare: 40.2, rates: [2] },
							generatorLexiconShare: 1.2,
						},
						runs: [{ run: 1, fpRate: 18, total: 50, lexhits: 0, passed: 9, capped: 39, invalid: 2, d1count: 3, d2count: 0, graphH: 3.997, graphH2: 2.357, wordH: 5.644, graphH_raw: 3.962, words: ['shysaaiin'] }],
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
					en: 'Runs one pass of the gibberish test (GPA-1) for quick checks. It runs no controls.',
					de: 'Führt einen einzelnen Durchlauf des Gibberish-Tests (GPA-1) für schnelle Prüfungen aus, ohne Kontrollen.',
				},
				check: 'gibberish',
				fields: [
					{ name: 'meta', desc: { en: 'Seed and word count.', de: 'Seed und Wortzahl.' } },
					{ name: 'run.fpRate, total, lexhits, passed, capped, invalid', desc: { en: 'False-positive rate and counts per outcome.', de: 'False-Positive-Rate und Anzahl je Ergebnis.' } },
					{ name: 'run.d1count, d2count', desc: { en: 'Words with a D1 or D2 phonotactics flag.', de: 'Wörter mit D1- oder D2-Phonotaktik-Kennzeichen.' } },
					{ name: 'run.graphH, graphH2, wordH', desc: { en: 'Glyph, conditional and word entropy.', de: 'Glyphen-, Konditional- und Wortentropie.' } },
					{ name: 'run.words', desc: { en: 'Word analyses; with perWord=false only the strings.', de: 'Wortanalysen; mit perWord=false nur die Zeichenketten.' } },
				],
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: { en: 'e.g. 42', de: 'z. B. 42' }, desc: { en: 'PRNG seed. Default: Date.now()', de: 'PRNG-Seed. Standard: Date.now()' } },
					{ name: 'wordCount', in: 'query', type: 'number', default: 50, min: 10, max: 500, desc: { en: 'Number of pseudo-words to generate. Range: 10–500.', de: 'Anzahl der zu generierenden Pseudo-Wörter. Bereich: 10–500.' } },
					{ name: 'perWord', in: 'query', type: 'boolean', default: true, desc: { en: 'If true, the generated words are output as full analysis objects (otherwise only a string array).', de: 'Wenn true, werden die generierten Wörter als vollständige Analyse-Objekte ausgegeben (sonst nur String-Array).' } },
				],
				responseExample: {
					meta: { seed: 42, wordCount: 50 },
					run: {
						fpRate: 18, total: 50, lexhits: 0, passed: 9, capped: 39, invalid: 2, d1count: 3, d2count: 0, graphH: 3.997, graphH2: 2.357, wordH: 5.644,
						words: [{ word: 'shysaaiin', inLexicon: false, prefixes: [], root: 'shysaaiin', rootCons: 2, r40: 'cap', r41: { valid: true }, d1: false, d2: false, maxStars: '★★' }],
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
					en: 'Analyzes one EVA word: lexicon membership, prefix stripping, R40/R41 and the D1/D2 phonotactics flags.',
					de: 'Analysiert ein EVA-Wort: Lexikon-Zugehörigkeit, Präfix-Stripping, R40/R41 und die D1/D2-Phonotaktik-Kennzeichen.',
				},
				check: 'gibberish',
				fields: [
					{ name: 'word.inLexicon', desc: { en: 'Lexicon membership.', de: 'Lexikon-Zugehörigkeit.' } },
					{ name: 'word.prefixes, root, rootCons', desc: { en: 'Stripped prefixes, remaining root and its consonant count.', de: 'Abgetrennte Präfixe, Restwurzel und ihre Konsonantenzahl.' } },
					{ name: 'word.r40, r41, d1, d2', desc: { en: 'Rule and phonotactics results.', de: 'Ergebnisse der Regel- und Phonotaktikprüfung.' } },
					{ name: 'word.maxStars', desc: { en: 'Highest star rating the word can reach.', de: 'Höchste erreichbare Sternezahl.' } },
				],
				params: [
					{ name: 'word', in: 'query', type: 'string', required: true, placeholder: { en: 'qokoldm', de: 'qokoldm' }, desc: { en: 'EVA word to analyze.', de: 'EVA-Wort, das analysiert werden soll.' } },
				],
				responseExample: {
					word: { word: 'qokoldm', inLexicon: false, prefixes: ['qo'], root: 'koldm', rootCons: 4, r40: 'pass', r41: { valid: true }, d1: false, d2: false, maxStars: '★★★' },
				},
				examples: [
					{ label: { en: 'Analyze one word', de: 'Ein Wort analysieren' }, code: "curl 'http://localhost:5173/api/gibberish/analyze?word=qokoldm'" },
				],
			},
			{
				id: 'api-gibberish-stats',
				method: 'GET',
				path: '/api/gibberish/stats',
				short: { en: 'Lexicon statistics', de: 'Lexikon-Statistiken' },
				descHtml: {
					en: 'Returns statistics over the word types of the lexicon, each entry once. Token-corpus values differ.',
					de: 'Liefert Statistiken über die Worttypen des Lexikons, jeder Eintrag einmal. Werte des Token-Korpus weichen ab.',
				},
				check: 'gibberish',
				fields: [
					{ name: 'basis', desc: { en: 'Always lexicon.', de: 'Immer lexicon.' } },
					{ name: 'stats.meanLength, wordCount', desc: { en: 'Mean word length and number of entries.', de: 'Mittlere Wortlänge und Zahl der Einträge.' } },
					{ name: 'stats.graphEntropy, conditionalEntropy', desc: { en: 'Grapheme entropy (H1) and conditional entropy (H2); manuscript reference for H2: 2.122 bit, see /api/entropy.', de: 'Graphem-Entropie (H1) und Konditionalentropie (H2); Manuskript-Referenz für H2: 2,122 bit, siehe /api/entropy.' } },
				],
				responseExample: {
					basis: 'lexicon',
					stats: { meanLength: 5.46, graphEntropy: 3.978, conditionalEntropy: 2.601, wordCount: 549 },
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
			fields: ep.fields?.map((f) => ({ ...f, desc: f.desc[locale] })),
			params: ep.params?.map((p) => ({
				...p,
				desc: p.desc[locale],
				placeholder: p.placeholder ? p.placeholder[locale] : undefined,
			})),
			examples: ep.examples?.map((ex) => ({ ...ex, label: ex.label[locale] })),
		})),
	}));
}
