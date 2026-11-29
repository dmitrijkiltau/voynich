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
					{ name: 'series', desc: { en: 'Live: voynich, voynichA, voynichB (Currier language, every consensus token), voynichBMatched (random sample of B at A’s size, seed meta.matchSeed) and control (generator pseudo-words, as many as the corpus has tokens).', de: 'Live: voynich, voynichA, voynichB (Currier-Sprache, jedes Konsens-Token), voynichBMatched (Zufallsstichprobe von B in A-Größe, Seed meta.matchSeed) und control (so viele Generator-Pseudowörter, wie das Korpus Tokens hat).' } },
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
					{ name: 'paragraphs', desc: { en: 'Majority-vote consensus: tokens with agreement score, signers (transcribers whose reading contains the token), agreedCount and citable (strict majority).', de: 'Mehrheitskonsens: Tokens mit Agreement-Score, signers (Transkriptoren, deren Lesung das Token enthält), agreedCount und citable (strikte Mehrheit).' } },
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
