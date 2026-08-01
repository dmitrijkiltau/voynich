/**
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
 *   method: 'GET',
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
 *   endpoints: ApiEndpoint[],
 * }} ApiCategory
 */

/** @type {ApiCategory[]} */
export const API_CATEGORIES = [
	{
		id: 'core-tests',
		label: 'Kern-Tests',
		desc: 'Statistische Tests zur Validierung der Morphologie-Hypothese',
		color: 'red',
		badge: 'Kern-Test',
		endpoints: [
			{
				id: 'api-cut',
				method: 'GET',
				path: '/api/cut',
				short: 'Candidate Uniqueness Test (CUT)',
				descHtml: 'Führt den <strong>Candidate Uniqueness Test (CUT)</strong> aus — den zentralen Test der Morphologie-Hypothese: Er prüft, ob die vorgeschlagene Präfix-/Suffix-Segmentierung tatsächlich eindeutige Lesarten liefert oder ob konkurrierende Zerlegungen ebenso plausibel wären. Drei Phasen laufen dafür nacheinander: Phase 1 (Lexikon-CUT) und Phase 2 (Generativer CUT) über eine gewichtete Stichprobe aus dem Token-Index, Phase 2b (Sequenzbasierter CUT, R19) über echte Absatzsequenzen. Das Ergebnis ist für eine gegebene <code>seed</code>-<code>sampleSize</code>-Kombination deterministisch und wird serverseitig zwischengespeichert.',
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: 'z. B. 42', desc: 'Seed für den Mulberry32-PRNG. Gleicher Seed + gleiche sampleSize = identisches Ergebnis (cachebar). Standard: Date.now()' },
					{ name: 'sampleSize', in: 'query', type: 'number', default: 300, min: 50, max: 1000, desc: 'Anzahl der zu ziehenden Tokens (gewichtete Stichprobe aus dem Korpus für Phase 1/2; Token-Budget für die Absatzstichprobe in Phase 2b). Erlaubter Bereich: 50–1000.' },
					{ name: 'perToken', in: 'query', type: 'boolean', default: true, desc: 'Wenn false, werden die perToken-Arrays (Phase 1/2) und das perParagraph-Array (Phase 2b) ausgelassen (Antwort wird deutlich kleiner).' },
				],
				responseExample: {
					meta: { seed: 42, sampleSize: 300, distinctTypeCount: 87, date: '2026-07-04' },
					phase1: {
						topGapMedian: 7.0, top1Quote: 12, ambiguityIndex: 3.5,
						hotspotRules: [{ id: 'R19', count: 45 }, { id: 'R2', count: 32 }, { id: 'R43', count: 28 }, { id: 'R41', count: 15 }, { id: 'R40', count: 10 }],
						verdict: 'fail',
						perToken: [{ token: 'qokoldm', candidateCount: 3, topGap: 25, winner: { prefix: 'qo-', root: 'koldm', suffix: '', score: 40, entry: { eva: 'koldm', heb: 'כֹּל+דָּם', de: 'alles Blut', confidenceStars: 4, rulesApplied: ['R2', 'R43'] } }, candidates: [{ prefix: 'qo-', root: 'koldm', suffix: '', score: 40, entry: null }, { prefix: '', root: 'qokoldm', suffix: '', score: -25, entry: null }] }],
					},
					phase2: {
						rejectRate: 12.5, r41RejectCount: 30, r65RejectCount: 8, meanBranchCount: 1.2, tokensWithBranching: 35, truncatedCount: 2,
						coverage: { rulesFormalized: ['R1', 'R2', 'R3', 'R4', 'R40', 'R41', 'R45', 'R65', 'D1/D2'], rulesTotal: 60, coverageRatio: 0.15 },
						perToken: [{ token: 'qokoldm', candidate: { prefixes: ['qo-'], root: 'koldm', r40: 'pass', d1: false, d2: false, branchCount: 0, truncated: false, readings: ['קוֹכֹּלדם'] }, reject: null }],
					},
					phase2b: {
						paragraphCount: 48, tokenCount: 302, intensificationCount: 6,
						coverage: { rulesFormalized: ['R19'], rulesTotal: 60 },
						perParagraph: [{ folio: 'f1r', para: 'P1', words: ['qokedy', 'qokedy', 'shol'], intensification: [{ words: 'qokedy qokedy', type: '×2' }] }],
					},
				},
				examples: [
					{ label: 'Standard (Zufalls-Seed, 300 Tokens, inkl. perToken)', code: 'curl http://localhost:5173/api/cut' },
					{ label: 'Deterministisch (Seed 42, 500 Tokens)', code: "curl 'http://localhost:5173/api/cut?seed=42&sampleSize=500'" },
					{ label: 'Nur Aggregate (ohne perToken/perParagraph-Arrays)', code: "curl 'http://localhost:5173/api/cut?seed=42&perToken=false'" },
					{ label: 'Fehlerhafter Parameter', code: 'curl http://localhost:5173/api/cut?sampleSize=10\n# → 400 { "error": "sampleSize must be between 50 and 1000" }' },
				],
			},
			{
				id: 'api-entropy',
				method: 'GET',
				path: '/api/entropy',
				short: 'OP3 entropy audit (saved results)',
				descHtml: 'Liefert die <strong>gespeicherten Ergebnisse des OP3-Entropie-Audits</strong>: die Konditionalentropie H2 (und H1) des Voynich-Manuskripts (H-Layer, wortintern) im Vergleich zur WLC-Referenz (Hebräisch + Aramäisch, je voll vokalisiert / nur Niqqud / unvokalisiert) sowie einen Generator-Kontrollwert aus <code>/api/gibberish/protocol</code> (Ø 3 Seeds). Die Werte stammen aus dem reproduzierbaren Entropie-Toolkit (<code>op3_entropy_test.py</code>) — <strong>statische Messergebnisse, nicht live berechnet</strong>. Kernbefund: Das Manuskript liegt mit H2 = 2,122 bit rund 1,22 bit unter dem vokalisierten WLC; Vokalmarkierung allein erklärt die niedrige Entropie also nicht hinreichend. <code>toolkit.downloadUrl</code> im Response verweist auf das ZIP mit den Analyse-Skripten. Keine Parameter erforderlich.',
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
						{ label: 'Voynich H-Layer — EVA (wortintern)', h1: '3,860', h2: '2,122', highlight: 'voynich' },
						{ label: 'WLC Hebräisch — vokalisiert (Niqqud, ohne Kantillation)', h1: '4,833', h2: '3,338', highlight: 'ref' },
						{ label: 'WLC Hebräisch — unvokalisiert', h1: '4,232', h2: '3,896', highlight: 'ref' },
						{ label: 'WLC Aramäisch — vokalisiert (Niqqud)', h1: '4,757', h2: '3,150', highlight: 'ref' },
						{ label: 'WLC Aramäisch — unvokalisiert', h1: '4,242', h2: '3,647', highlight: 'ref' },
						{ label: 'Generator /api/gibberish/protocol (Ø 3 Seeds)', h1: '3,811', h2: '2,451', highlight: 'control' },
					],
					note: 'Niqqud-Vokalisierung senkt H2 im Referenzkorpus um 0,56 bit (3,896 → 3,338). …',
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: {
						name: 'Entropie-Toolkit',
						downloadUrl: 'https://voynich.kiltau.com/downloads/entropy-validation.zip',
						scripts: ['op3_entropy_test.py', 'fetch_wlc.py', 'stolfi.py'],
						note: 'Reproduzierbare Analyse (op3_entropy_test.py); WLC-Referenzkorpus nicht enthalten — Download per Skript (fetch_wlc.py), siehe Toolkit-README.',
					},
				},
				examples: [
					{ label: 'Gespeicherte OP3-Entropie-Kennzahlen abrufen', code: 'curl http://localhost:5173/api/entropy' },
				],
			},
			{
				id: 'api-word-length',
				method: 'GET',
				path: '/api/word-length',
				short: 'OP1 word-length audit (saved results)',
				descHtml: 'Liefert die <strong>gespeicherten Ergebnisse des OP1-Wortlängen-Audits</strong>: vergleicht die Wortlängenverteilung des Voynich-Manuskripts (H-/C-/F-Layer, EVA und hebr. Buchstaben) mit semitischen Referenzen (Mischna, WLC Hebräisch/Aramäisch) und italienisch/lateinischen Kontrolltexten — je mit Kennzahlen (n, Mittel, sd, CV, QCD, Schiefe, ExKurt, Entropie H), Fensterkonzentration, Längenhistogramm, verschobenem Binomialfit (TVD) und Affigierungstiefe. Gemessen mit dem reproduzierbaren OP1-Toolkit (<code>op1_length_test.py</code>) — <strong>statische Messergebnisse, nicht live berechnet</strong>. Kernbefund: Der Voynich-Variationskoeffizient (CV 0,347) liegt im Bereich der Referenzen (0,326–0,363), und das 4–8-Glyphen-Fenster deckt 79,69 % aller Tokens ab. <code>toolkit.downloadUrl</code> im Response verweist auf das ZIP mit den Analyse-Skripten. Keine Parameter erforderlich.',
				responseExample: {
					version: '9.9.6',
					title: 'Wortlängenverteilung (OP1-Audit)',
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
							{ label: 'Voynich H-Layer — EVA-Glyphen', n: '37.049', mean: '5,05', sd: '1,75', cv: '0,347', qcd: '0,200', skew: '+0,088', kurt: '+0,245', h: '2,836', highlight: 'voynich' },
							{ label: 'WLC Hebräisch — Token, Buchstaben', n: '284.635', mean: '3,92', sd: '1,28', cv: '0,326', qcd: '0,250', skew: '+0,393', kurt: '−0,094', h: '2,345', highlight: 'ref' },
							{ label: 'Mischna (Sefaria) — Token, Buchstaben', n: '187.055', mean: '4,02', sd: '1,33', cv: '0,331', qcd: '0,250', skew: '+0,409', kurt: '−0,080', h: '2,409', highlight: 'ref' },
						],
						note: 'Der Variationskoeffizient (CV) des Voynich-Korpus liegt oberhalb des mischnischen …',
					},
					windowConcentration: {
						columns: ['Verteilung', 'bestes 3er-Fenster', 'bestes 5er-Fenster'],
						rows: [
							{ label: 'Voynich H-Layer — EVA-Glyphen', best3: '4–6: 63,19 %', best5: '3–7: 84,43 %' },
							{ label: 'WLC Hebräisch — Token, Buchstaben', best3: '3–5: 74,27 %', best5: '2–6: 97,32 %', highlight: 'ref' },
						],
						note: 'Das in OP1 genannte Fenster 4–8 EVA-Glyphen fasst 79,69 % der Tokens …',
					},
					lengthHistogram: {
						columns: ['Voynich EVA', 'Voynich hebr.', 'Mischna', 'WLC Hebr.'],
						rows: [
							{ length: '1', values: ['2,11', '3,64', '0,05', '0,00'] },
							{ length: '5', values: ['25,27', '14,82', '19,98', '19,67'] },
						],
					},
					binomialFit: {
						columns: ['Verteilung', 'Fit', 'TVD'],
						rows: [
							{ label: 'Voynich — EVA-Glyphen', fit: 'Binomial(11; 0,459)', tvd: '0,0509' },
							{ label: 'Mischna', fit: 'Binomial(8; 0,378) + 1', tvd: '0,0396', highlight: 'ref' },
						],
						note: 'Die oft zitierte Binomialnähe …',
					},
					affixDepth: {
						columns: ['Voynich (R41-Kette, Obergrenze)', 'WLC Hebräisch (Proklitika)'],
						rows: [
							{ label: 'Mittel je Wort', values: ['0,81', '0,43'] },
							{ label: 'Maximaltiefe', values: ['5', '4'] },
						],
						note: 'Voynich-Werte sind eine Obergrenze …',
					},
					remaining: ['Im Konsonantenskelett sind Voynich-Wörter im Mittel 0,54 Buchstaben (≈13 %) kürzer als mischnische.', '3,64 % der Tokens sind einbuchstabig …'],
					sources: [{ name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' }],
					toolkit: {
						name: 'OP1-Toolkit',
						downloadUrl: 'https://voynich.kiltau.com/downloads/word-length-validation.zip',
						scripts: ['op1_length_test.py', 'fetch_all.py', 'fetch_wlc.py', 'fetch_mishnah.py', 'fetch_italian.py', 'fetch_latin.py', 'stolfi.py'],
						note: 'Reproduzierbare Analyse (op1_length_test.py); Referenzkorpora nicht enthalten — Download per Skript (fetch_*.py), siehe Toolkit-README.',
					},
				},
				examples: [
					{ label: 'Gespeicherte OP1-Wortlängen-Kennzahlen abrufen', code: 'curl http://localhost:5173/api/word-length' },
				],
			},
			{
				id: 'api-gibberish-protocol',
				method: 'GET',
				path: '/api/gibberish/protocol',
				short: 'Multi-run gibberish protocol',
				descHtml: 'Führt den mehrläufigen <strong>Gibberish-Test (GPA-1)</strong> aus — einen Kontrolltest, der prüft, wie leicht zufällig erzeugte Pseudo-Wörter fälschlich als gültige Lexikoneinträge durchgehen würden: Generiert in <code>runCount</code> Durchläufen je <code>wordCount</code> Pseudo-Wörter via Markov-Kette, prüft sie gegen das Lexikon (False-Positive-Rate) und berechnet Entropie-Kennzahlen zur Validierung — H1 (Unigramm-Entropie, <code>graphH</code>/<code>graphH_raw</code>) und H2 (Konditionalentropie, <code>graphH2</code>; OP3-Benchmark gegen die Manuskript-Referenz 2,122 bit). Ergebnis ist deterministisch für <code>seed</code> + <code>wordCount</code> + <code>runCount</code>.',
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: 'z. B. 42', desc: 'PRNG-Seed. Gleicher Seed + gleiche Parameter = identisches Ergebnis. Standard: Date.now()' },
					{ name: 'wordCount', in: 'query', type: 'number', default: 50, min: 10, max: 500, desc: 'Pseudo-Wörter pro Durchlauf. Bereich: 10–500.' },
					{ name: 'runCount', in: 'query', type: 'number', default: 10, min: 1, max: 100, desc: 'Anzahl der Durchläufe. Bereich: 1–100.' },
					{ name: 'perWord', in: 'query', type: 'boolean', default: false, desc: 'Wenn true, werden die generierten Wörter pro Durchlauf als vollständige Analyse-Objekte ausgegeben (sonst nur String-Array).' },
				],
				responseExample: {
					meta: { seed: 42, wordCount: 50, runCount: 10 },
					protocol: {
						mean: 8.6, sd: 3.2, min: 4.0, max: 14.0,
						meanGraphH: 3.55, meanGraphH2: 2.54, meanGraphH_raw: 3.82, meanWordH: 8.12,
						genValidation: {
							lengthDelta: -0.2, entropyDelta: 0.05,
							genMeanLength: 5.2, corpusMeanLength: 5.4,
							genEntropy: 3.65, corpusEntropy: 3.60,
						},
						runs: [
							{ run: 1, fpRate: 8.0, total: 50, lexhits: 4, passed: 0, capped: 2, invalid: 1, d1count: 3, d2count: 1, graphH: 3.55, graphH2: 2.57, wordH: 8.10 },
							{ run: 2, fpRate: 6.0, total: 50, lexhits: 3, passed: 0, capped: 1, invalid: 0, d1count: 2, d2count: 1, graphH: 3.61, graphH2: 2.64, wordH: 8.22 },
						],
					},
				},
				examples: [
					{ label: 'Standard (Seed 42, 50 Wörter, 10 Durchläufe)', code: "curl 'http://localhost:5173/api/gibberish/protocol?seed=42'" },
					{ label: 'Mit perWord-Analyse', code: "curl 'http://localhost:5173/api/gibberish/protocol?seed=42&perWord=true'" },
				],
			},
			{
				id: 'api-gibberish-run',
				method: 'GET',
				path: '/api/gibberish/run',
				short: 'Single gibberish run',
				descHtml: 'Führt einen einzelnen <strong>Gibberish-Test (GPA-1)</strong> Durchlauf aus: Generiert <code>wordCount</code> Pseudo-Wörter und gibt die aggregierte Statistik zurück. Gedacht für schnelle Einzeltests.',
				params: [
					{ name: 'seed', in: 'query', type: 'number', placeholder: 'z. B. 42', desc: 'PRNG-Seed. Standard: Date.now()' },
					{ name: 'wordCount', in: 'query', type: 'number', default: 50, min: 10, max: 500, desc: 'Anzahl der zu generierenden Pseudo-Wörter. Bereich: 10–500.' },
					{ name: 'perWord', in: 'query', type: 'boolean', default: true, desc: 'Wenn true, werden die generierten Wörter als vollständige Analyse-Objekte ausgegeben (sonst nur String-Array).' },
				],
				responseExample: {
					meta: { seed: 42, wordCount: 50 },
					run: {
						fpRate: 8.0, total: 50, lexhits: 4, passed: 0, capped: 2, invalid: 1,
						d1count: 3, d2count: 1, graphH: 3.55, graphH2: 2.57, wordH: 8.10,
					},
				},
				examples: [
					{ label: 'Einzeltest (Seed 42, 100 Wörter)', code: "curl 'http://localhost:5173/api/gibberish/run?seed=42&wordCount=100'" },
				],
			},
			{
				id: 'api-gibberish-analyze',
				method: 'GET',
				path: '/api/gibberish/analyze',
				short: 'Analyze single EVA word',
				descHtml: 'Analysiert ein einzelnes <strong>EVA-Wort</strong>: Prüft auf Lexikon-Zugehörigkeit, führt Präfix-Stripping durch, validiert R40/R41 und ermittelt D1/D2-Phonotaktik-Flags. Gedacht für schnelle Wort-Analysen ohne UI.',
				params: [
					{ name: 'word', in: 'query', type: 'string', required: true, placeholder: 'qokoldm', desc: 'EVA-Wort, das analysiert werden soll.' },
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
					{ label: 'Analyse eines bekannten Lexems', code: "curl 'http://localhost:5173/api/gibberish/analyze?word=qokoldm'" },
				],
			},
			{
				id: 'api-gibberish-stats',
				method: 'GET',
				path: '/api/gibberish/stats',
				short: 'Corpus statistics',
				descHtml: 'Gibt Korpus-Statistiken zurück: mittlere Wortlänge, Graphem-Entropie (H1, <code>graphEntropy</code>), Konditionalentropie (H2, <code>conditionalEntropy</code> — OP3-Benchmark gegen die Manuskript-Referenz 2,122 bit, siehe <code>/api/entropy</code>) und Gesamtzahl der Lexikoneinträge. Keine Parameter erforderlich.',
				responseExample: {
					stats: { meanLength: 5.4, graphEntropy: 3.6, conditionalEntropy: 2.81, wordCount: 486 },
				},
				examples: [
					{ label: 'Korpus-Statistiken abrufen', code: 'curl http://localhost:5173/api/gibberish/stats' },
				],
			},
			{
				id: 'api-segmentation',
				method: 'GET',
				path: '/api/segmentation',
				short: 'Statistical morpheme segmentation',
				descHtml: 'Lernt Wortbausteine rein aus der Korpus-Häufigkeit (frequenzgewichtetes Byte-Pair-Encoding + Trie-Verzweigungsgrad), gleicht die gefundenen Präfix-/Suffix-Kandidaten gegen die von Hand erschlossene Grammatiktabelle ab und clustert die verbleibenden Stämme per Jaccard-Ähnlichkeit (vollständige Verkettung) zu Stammfamilien. Vor dem Clustering werden suffix-dominante Einheiten (z.B. <code>dy</code>, <code>ol</code>, <code>ey</code> — gebundener Suffixanteil ≥ <code>suffixDominance</code>) als Funktions-Morphem-Hub erkannt und ausgeschlossen (Suffix-Dominanz-Vorfilter, Section-C-Test 1), sonst verschmelzen sie über die Jaccard-Kette unabhängige Stammfamilien zu einem Cluster. Zusätzlich zu Präfix-/Suffix-Kontext fließt die dominante Positionsrolle jedes Wortes (Phrasen-/Paragraphenende, ggf. unmittelbar vor einer <code>{plant}</code>-Illustration — <code>@phraseEnd</code>, <code>@paragraphEnd</code>, <code>@phraseEndPlant</code>, <code>@lineEndPlant</code>, <code>@paragraphEndPlant</code>) als Kontextmerkmal ins Clustering ein. Das BPE-Training wird serverseitig pro <code>numMerges</code> zwischengespeichert.',
				params: [
					{ name: 'numMerges', in: 'query', type: 'number', default: 250, min: 10, max: 2000, desc: 'Anzahl der BPE-Merge-Schritte. Bereich: 10–2000.' },
					{ name: 'minBranchingFactor', in: 'query', type: 'number', default: 5, desc: 'Mindest-Verzweigungsgrad, damit ein Präfix-/Suffix-Kandidat als statistisch auffällig gilt.' },
					{ name: 'minSupport', in: 'query', type: 'number', default: 10, desc: 'Mindest-Beleghäufigkeit für einen Kandidaten.' },
					{ name: 'minSimilarity', in: 'query', type: 'number', default: 0.3, min: 0.05, max: 1, desc: 'Jaccard-Schwelle für das Stammfamilien-Clustering (vollständige Verkettung).' },
					{ name: 'minStemSupport', in: 'query', type: 'number', default: 15, desc: 'Mindest-Beleghäufigkeit eines Stamms, um am Clustering teilzunehmen.' },
					{ name: 'excludeSuffixDominant', in: 'query', type: 'boolean', default: true, desc: 'Schließt suffix-dominante Kandidatstämme (Suffix-Dominanz-Vorfilter) vom Clustering aus.' },
					{ name: 'suffixDominance', in: 'query', type: 'number', default: 0.8, min: 0, max: 1, desc: 'Schwellwert für den gebundenen Suffixanteil, ab dem ein Stamm als suffix-dominant gilt (nur bei excludeSuffixDominant=true).' },
					{ name: 'detail', in: 'query', type: 'boolean', default: false, desc: 'Wenn true, werden die vollständigen novelPrefixes/novelSuffixes/suffixCandidates-Arrays ausgegeben (können in die Hunderte gehen); sonst nur die Zähler.' },
				],
				responseExample: {
					meta: {
						numMerges: 250, minBranchingFactor: 5, minSupport: 10, minSimilarity: 0.3, minStemSupport: 15,
						excludeSuffixDominant: true, suffixDominance: 0.8, wordCount: 7492, suffixCandidateCount: 110,
					},
					comparison: {
						matchRate: 1,
						confirmedPrefixes: [{ form: 'qo', position: 'prefix', branchingFactor: 85, support: 567 }, { form: 'sh', position: 'prefix', branchingFactor: 97, support: 479 }],
						confirmedSuffixes: [{ form: 'dy', position: 'suffix', branchingFactor: 96, support: 752 }],
						unconfirmedPrefixes: [], unconfirmedSuffixes: [],
						novelPrefixCount: 210, novelSuffixCount: 201,
					},
					clusters: [{ stems: ['ch', 'cho', 'ed'], totalSupport: 566, sharedPrefixes: ['qo', 'o'], sharedSuffixes: ['dy'], sharedBoundaryTags: ['@phraseEnd'], exampleWords: ['qokedy', 'ochedy'] }],
				},
				examples: [
					{ label: 'Standard (250 Merges, Zähler statt voller Novel-Listen)', code: 'curl http://localhost:5173/api/segmentation' },
					{ label: 'Mit vollständigen Novel-Kandidaten', code: "curl 'http://localhost:5173/api/segmentation?detail=true'" },
					{ label: 'Strengeres Clustering', code: "curl 'http://localhost:5173/api/segmentation?minSimilarity=0.5&minStemSupport=25'" },
					{ label: 'Fehlerhafter Parameter', code: 'curl http://localhost:5173/api/segmentation?numMerges=5\n# → 400 { "error": "numMerges must be between 10 and 2000" }' },
				],
			},
		],
	},
	{
		id: 'lexicon',
		label: 'Lexikon',
		desc: 'Zugriff auf das Voynich-Lexikon mit Filter- und Suchfunktionen',
		color: 'blue',
		badge: 'Lexikon',
		endpoints: [
			{
				id: 'api-lexicon',
				method: 'GET',
				path: '/api/lexicon',
				short: 'Full enriched lexicon',
				descHtml: 'Gibt das vollständige, angereicherte Lexikon als Array zurück — dieselbe Datenbasis, die auch die Lexikon-Seite der Anwendung anzeigt. Jeder Eintrag enthält u.a. <code>eva</code> (Transkription), <code>heb</code> (hebräische Lesart), <code>de</code> (deutsche Übersetzung), <code>confidenceStars</code>, <code>rulesApplied</code> (angewandte Grammatikregeln), <code>isAnchor</code> und <code>evidence</code>.',
				params: [
					{ name: 'fields', in: 'query', type: 'string', placeholder: 'eva,heb,de', desc: 'Komma-separierte Feldliste zum Filtern (z.B. eva,heb,de).' },
					{ name: 'minStars', in: 'query', type: 'number', min: 1, max: 5, placeholder: 'z. B. 3', desc: 'Minimale confidenceStars (z.B. 3).' },
				],
				examples: [
					{ label: 'Gefiltert nach Feldern & Konfidenz', code: "curl 'http://localhost:5173/api/lexicon?fields=eva,heb,de&minStars=5'\ncurl http://localhost:5173/api/lexicon?fields=eva,heb" },
				],
			},
			{
				id: 'api-lexicon-eva',
				method: 'GET',
				path: '/api/lexicon/:eva',
				short: 'Single entry lookup',
				descHtml: 'Gibt einen einzelnen Lexikoneintrag anhand seines EVA-Namens zurück, angereichert mit allem im kompilierten Stand, das zu diesem Eintrag gehört: <code>data</code> (der Lexikoneintrag samt kompiliertem <code>rulesApplied</code>), <code>frequency</code> (Korpuszählung wie <code>/api/lexicon/frequencies</code>), <code>segmentation</code> (Affix-/Cluster-Zugehörigkeit aus der Standard-Segmentierungsanalyse wie <code>/api/segmentation</code>, oder <code>null</code>), <code>citingRules</code> (Grammatikregeln, deren Diagnose-Tokens dieses EVA zitieren), <code>backtest</code> (live ausgeführtes Rückwärtstest-Ergebnis, falls das EVA eine Vorhersage ist), <code>alias</code> (Alias-Beziehungen in beide Richtungen) und <code>neighbors</code> (die 8 häufigsten unmittelbaren linken und rechten Nachbarn im Korpus). 404 wenn nicht gefunden.',
				params: [
					{ name: 'eva', in: 'path', type: 'string', required: true, placeholder: 'koldm', desc: 'EVA-Name des Lexikoneintrags.' },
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
					{ label: 'Direktes Nachschlagen', code: 'curl http://localhost:5173/api/lexicon/koldm\ncurl http://localhost:5173/api/lexicon/qokoldm' },
				],
			},
			{
				id: 'api-lexicon-search',
				method: 'GET',
				path: '/api/lexicon/search',
				short: 'Substring search',
				descHtml: 'Durchsucht das Lexikon per Substring-Match auf <code>eva</code>, <code>heb</code>, <code>de</code>. Gibt alle Treffer als Array zurück.',
				params: [
					{ name: 'q', in: 'query', type: 'string', required: true, placeholder: 'koldm', desc: 'Suchbegriff (case-insensitive).' },
				],
				examples: [
					{ label: 'Substring-Suche', code: "curl 'http://localhost:5173/api/lexicon/search?q=koldm'\ncurl 'http://localhost:5173/api/lexicon/search?q=blut'" },
				],
			},
			{
				id: 'api-lexicon-frequencies',
				method: 'GET',
				path: '/api/lexicon/frequencies',
				short: 'Word/letter frequency index',
				descHtml: 'Gibt Häufigkeitslisten aus dem Korpus zurück: <code>type=words</code> für ganze Wortformen — mit Positionszählern je Vorkommen: <code>lineStart</code>/<code>lineEnd</code> (Zeilen-/Locus-Einheit wie "P1.3"), <code>phraseStart</code>/<code>phraseEnd</code> (Stolfi-Phrasengrenze <code>-</code>) und <code>paragraphEnd</code> (Stolfi-Paragraphengrenze <code>=</code>), sowie deren <code>*Plant</code>-Varianten (<code>lineEndPlant</code>, <code>phraseEndPlant</code>, <code>paragraphEndPlant</code>) für Grenzen unmittelbar vor einer <code>{plant}</code>-Illustrationsmarkierung — plus Folio-Anzahl; <code>type=letters</code> für Buchstabenkombinationen jeder Länge (aus einem einmalig beim Modul-Load berechneten Index).',
				params: [
					{ name: 'type', in: 'query', type: 'string', default: 'words', desc: 'words oder letters.' },
					{ name: 'min', in: 'query', type: 'number', default: 1, desc: 'Mindest-Gesamthäufigkeit.' },
					{ name: 'limit', in: 'query', type: 'number', default: 1000, max: 10000, desc: 'Maximale Anzahl Ergebnisse.' },
					{ name: 'maxLength', in: 'query', type: 'number', desc: 'Maximale Wortlänge (nur type=words).' },
					{ name: 'length', in: 'query', type: 'number', default: 1, desc: 'Exakte Länge der Buchstabenkombination (nur type=letters).' },
					{ name: 'minLineStart', in: 'query', type: 'number', default: 0, desc: 'Mindestanzahl zeilen-initialer Vorkommen (nur type=words).' },
					{ name: 'minLineEnd', in: 'query', type: 'number', default: 0, desc: 'Mindestanzahl zeilen-finaler Vorkommen (nur type=words).' },
					{ name: 'minPrefix', in: 'query', type: 'number', default: 0, desc: 'Mindestanzahl wort-initialer Vorkommen der Buchstabenkombination (nur type=letters).' },
					{ name: 'minSuffix', in: 'query', type: 'number', default: 0, desc: 'Mindestanzahl wort-finaler Vorkommen der Buchstabenkombination (nur type=letters).' },
					{ name: 'minWord', in: 'query', type: 'number', default: 0, desc: 'Mindestanzahl als eigenständiges Wort (nur type=letters).' },
					{ name: 'search', in: 'query', type: 'string', desc: 'Substring-Filter.' },
					{ name: 'sort', in: 'query', type: 'string', desc: 'Sortierfeld. type=words: count, lineStart, lineEnd, lineEndPlant, phraseStart, phraseEnd, phraseEndPlant, paragraphEnd, paragraphEndPlant, folioCount, item. type=letters: total, prefix, suffix, word, item.' },
					{ name: 'order', in: 'query', type: 'string', default: 'desc', desc: 'asc oder desc.' },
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
					{ label: 'Häufigste Wörter', code: "curl 'http://localhost:5173/api/lexicon/frequencies?type=words&limit=10'" },
					{ label: 'Buchstabenkombinationen der Länge 2', code: "curl 'http://localhost:5173/api/lexicon/frequencies?type=letters&length=2&limit=20'" },
				],
			},
		],
	},
	{
		id: 'grammar',
		label: 'Grammatik',
		desc: 'EVA→Hebräisch-Mapping und Grammatikregeln',
		color: 'green',
		badge: 'Grammatik',
		endpoints: [
			{
				id: 'api-mapping',
				method: 'GET',
				path: '/api/mapping',
				short: 'EVA→Hebrew character mapping',
				descHtml: 'Gibt die zugrundeliegende EVA→Hebräisch-Zeichentabelle zurück — die Basis für Transliteration und Übersetzung in der gesamten Anwendung — sowie die Liste bekannter Präfixe.',
				params: [
					{ name: 'group', in: 'query', type: 'string', placeholder: 'cons', desc: 'Filter nach Gruppe: cons, vowel, digraph, compound.' },
				],
				examples: [
					{ label: 'Vollständiges Mapping / gefiltert nach Gruppe', code: "curl http://localhost:5173/api/mapping\ncurl 'http://localhost:5173/api/mapping?group=cons'" },
				],
			},
			{
				id: 'api-rules',
				method: 'GET',
				path: '/api/rules',
				short: 'All grammar rules',
				descHtml: 'Gibt alle Grammatikregeln der Morphologie-Hypothese als Array zurück, angereichert mit Folio-Belegstellen, Validierungsstatus und R43-Metadaten.',
				params: [
					{ name: 'status', in: 'query', type: 'string', placeholder: 'validiert', desc: 'Filter: validiert oder kandidat.' },
				],
				examples: [
					{ label: 'Alle Regeln / gefiltert nach Status', code: "curl http://localhost:5173/api/rules\ncurl 'http://localhost:5173/api/rules?status=validiert'" },
				],
			},
			{
				id: 'api-rules-id',
				method: 'GET',
				path: '/api/rules/:id',
				short: 'Single rule by ID',
				descHtml: 'Gibt eine einzelne Grammatikregel anhand ihrer ID zurück (z.B. R1, R42). Case-insensitive. 404 wenn nicht gefunden.',
				params: [
					{ name: 'id', in: 'path', type: 'string', required: true, placeholder: 'R1', desc: 'Regel-ID, case-insensitive.' },
				],
				examples: [
					{ label: 'Regel nach ID', code: 'curl http://localhost:5173/api/rules/R1\ncurl http://localhost:5173/api/rules/r40' },
				],
			},
		],
	},
	{
		id: 'folios',
		label: 'Folios',
		desc: 'Transkriptionsdaten der Folioseiten',
		color: 'gold',
		badge: 'Folios',
		endpoints: [
			{
				id: 'api-folios',
				method: 'GET',
				path: '/api/folios',
				short: 'Folio pages by quire',
				descHtml: 'Gibt alle Folioseiten gruppiert nach Lage (Quire) zurück. Jeder Eintrag enthält das Lagelabel und die Seiten-IDs.',
				params: [
					{ name: 'lang', in: 'query', type: 'string', placeholder: 'A', desc: 'Filter: A (Quires 1–7) oder B (Quires 7–20).' },
				],
				examples: [
					{ label: 'Alle Folios / gefiltert nach Sprache', code: "curl http://localhost:5173/api/folios\ncurl 'http://localhost:5173/api/folios?lang=A'" },
				],
			},
			{
				id: 'api-folio-slug',
				method: 'GET',
				path: '/api/folio/:slug',
				short: 'Single folio page',
				descHtml: 'Gibt den kompilierten Stand einer Folioseite zurück — denselben, den auch die UI und der Markdown-Export (<code>/folio/:slug.md</code>) anzeigen, nicht nur die Rohdaten aus dem JSON: <code>iconographic.rules</code> enthält zusätzlich automatisch abgeleitete Regelbelege — aus strukturellen Generatoren und aus Diagnose-Token-Vorkommen der Regeln (manuelle Einträge haben Vorrang), <code>iconographic.layoutStructure</code> enthält den automatisch abgeleiteten TOTUS-Hinweis, wenn alle vier Pflanzenzonen textfrei sind. Neben den Metadaten liefert die Antwort zwei Textrepräsentationen: <code>paragraphs</code> (abgeleiteter Majority-Vote-Konsens mit Tokens, Agreement-Scores) und <code>transcription</code> (Roh-Interlinear-Spiegel von voynich.nu, mehrschichtig H/C/F/…) — beide dienen ausschließlich der Sichtprüfung, für Korpus-Aussagen bleiben trotzdem ausschließlich die lokalen Skripte maßgeblich. <code>starSide</code> (<code>left</code> als Default, oder <code>right</code>) gibt die Seite der Marginalsterne an; <code>stars</code> (Marginalsterne je Absatz mit <code>points</code> und <code>color</code>) ist <code>null</code>, außer bei Folios mit Astronomie-/Sternen-Diagrammen. 404 wenn kein JSON existiert; <code>lacuna: true</code> für physikalisch fehlende Folios.',
				params: [
					{ name: 'slug', in: 'path', type: 'string', required: true, placeholder: 'f103r', desc: 'Folio-Slug, z.B. f103r.' },
				],
				examples: [
					{ label: 'Folioseite abrufen', code: 'curl http://localhost:5173/api/folio/f103r\ncurl http://localhost:5173/api/folio/f57r' },
				],
			},
		],
	},
	{
		id: 'services',
		label: 'Dienste',
		desc: 'Übersetzung und Rückwärtstest',
		color: 'default',
		badge: 'Dienst',
		endpoints: [
			{
				id: 'api-translate',
				method: 'GET',
				path: '/api/translate',
				short: 'EVA→Hebrew translation',
				descHtml: 'Übersetzt EVA-Text ins Hebräische. Ein Satz pro Zeile, Wörter durch Leerzeichen oder <code>·</code> getrennt. Für jedes Wort wird eine Lexikon-Suche (Direkt- und Präfix-Fallback) sowie eine Grammatik-Prüfung (R41/R65/R40/D1/D2) durchgeführt. Strukturmarker am Wortende werden abgetrennt und als <code>postMarkers</code> zurückgegeben (<code>-</code> = Zeilenende, <code>=</code> = Kolophon); zeilenfinale Prognose-Terme tragen ein <code>r6</code>-Feld (<code>death</code> für sheol/shol, <code>heal</code> für or — Regel gilt für Sprache B).',
				params: [
					{ name: 'text', in: 'query', type: 'string', required: true, placeholder: 'qokoldm daiin', desc: 'EVA-Text (URL-kodiert).' },
				],
				examples: [
					{ label: 'EVA-Text übersetzen', code: "curl 'http://localhost:5173/api/translate?text=qokoldm+daiin'\ncurl 'http://localhost:5173/api/translate?text=sheol+daiin'" },
				],
			},
			{
				id: 'api-backtest',
				method: 'GET',
				path: '/api/backtest',
				short: 'Backtest check runner',
				descHtml: 'Führt den vollständigen Rückwärtstest aus — den Härtetest der Morphologie-Hypothese gegen echte Belege: Prüft alle Typ-I-Vorhersagen (an bereits transkribierten Folios) und Typ-II-Vorhersagen (vorab prognostizierte, zum Zeitpunkt der Vorhersage noch unbeobachtete Wortformen) gegen die Folio-Transkriptionen. Gibt aggregierte Statistiken (Pass-Quote pro Typ) und optional die Einzelergebnisse pro Vorhersage zurück. Ergebnis wird serverseitig gecached.',
				params: [
					{ name: 'perEntry', in: 'query', type: 'boolean', default: false, desc: 'Wenn true, werden die Einzelergebnisse pro Vorhersage mit aufgelistet.' },
				],
				examples: [
					{ label: 'Rückwärtstest ausführen', code: 'curl http://localhost:5173/api/backtest\ncurl \'http://localhost:5173/api/backtest?perEntry=true\'' },
				],
			},
		],
	},
];
