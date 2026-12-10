/**
 * voynich_corpus.tsv, voynich_corpus.manifest.json and voynich_wordfreq.json: the corpus
 * base of the app (voynich-svelte/src/lib/corpus.js, spec scripts/CORPUS.md) for scripts.
 *
 *   f1r.P1.1<TAB>text<TAB>line<TAB>f1r#1<TAB>fachys:3/3 ykal:3/3 …
 *
 * One row per locus, folios in manuscript order, loci in page order, every class.
 * Columns: locus, class (text|label|circle|radial), role (line|title|-), paragraph of the
 * first token (f1r#1 or -), tokens in the syntax of voynich_konsens.tsv:
 *   word[?][:agreed/total][!][-|=][{plant}]
 * The manifest gives, per view, the number of loci and tokens and the SHA-256 of the
 * view's token stream (one line per locus: "<folio>.<locus>\t<word> <word> …\n"), so a
 * reader can prove it rebuilt the same views.
 */
import { createHash } from 'crypto';

export const CORPUS_FILE = 'voynich_corpus.tsv';
export const MANIFEST_FILE = 'voynich_corpus.manifest.json';
export const WORDFREQ_FILE = 'voynich_wordfreq.json';

/**
 * @param {import('./load-api.js').CorpusRecord['tokens'][number]} tok
 * @param {number} total
 */
function formatToken(tok, total) {
  let s = tok.word;
  if (tok.uncertain) s += '?';
  s += `:${tok.agreedCount}/${total}`;
  if (!(tok.agreedCount > total / 2)) s += '!';
  for (const m of tok.postMarkers) {
    s += m === 'lineEnd' ? '-' : m === 'colophon' ? '=' : m === 'plant' ? '{plant}' : `{${m}}`;
  }
  return s;
}

/**
 * Token stream of a view, the input of its manifest hash.
 * @param {import('./load-api.js').CorpusRecord[]} loci
 */
export function viewStream(loci) {
  return loci.map((l) => `${l.folio}.${l.locus}\t${l.tokens.map((t) => t.word).join(' ')}\n`).join('');
}

/**
 * Data rows of voynich_corpus.tsv (without the # header).
 * @param {import('./load-api.js').CorpusRecord[]} corpus
 * @returns {string[]}
 */
export function corpusRows(corpus) {
  return corpus.map((l) => [
    `${l.folio}.${l.locus}`, l.cls, l.role ?? '-', l.paragraph ?? '-',
    l.tokens.map((t) => formatToken(t, l.totalCount)).join(' '),
  ].join('\t'));
}

/**
 * Manifest entry of every view: loci, tokens and the hash of its token stream.
 * @param {Record<string, import('./load-api.js').CorpusRecord[]>} views
 * @returns {Record<string, { loci: number, tokens: number, sha256: string }>}
 */
export function viewSummary(views) {
  return Object.fromEntries(Object.entries(views).map(([name, loci]) => [name, {
    loci: loci.length,
    tokens: loci.reduce((n, l) => n + l.tokens.length, 0),
    sha256: createHash('sha256').update(viewStream(loci)).digest('hex'),
  }]));
}

/**
 * @param {import('./load-api.js').CorpusRecord[]} corpus
 * @param {Record<string, import('./load-api.js').CorpusRecord[]>} views
 * @param {{ version: string, date: string }} meta
 * @returns {{ corpus: string, manifest: string, wordfreq: string }}
 */
export function buildCorpus(corpus, views, { version, date }) {
  const rows = [
    `# Voynich corpus base · API ${version} · ${date} · spec scripts/CORPUS.md`,
    '# locus<TAB>class<TAB>role<TAB>paragraph<TAB>tokens; token = word[?][:agreed/total][!][-|=][{plant}]',
    '# class text|label|circle|radial · role line|title|- · paragraph of the first token or - · ? uncertain · ! not citable · - line segment end · = paragraph end',
    ...corpusRows(corpus),
  ];
  const content = rows.join('\n') + '\n';

  const manifest = {
    version,
    date,
    file: CORPUS_FILE,
    sha256: createHash('sha256').update(content).digest('hex'),
    views: viewSummary(views),
  };

  /** @param {import('./load-api.js').CorpusRecord[]} loci */
  const freq = (loci) => {
    /** @type {Map<string, number>} */
    const counts = new Map();
    for (const l of loci) for (const t of l.tokens) counts.set(t.word, (counts.get(t.word) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  };
  const wordfreq = { version, date, views: { all: freq(views.all), text: freq(views.text) } };

  return {
    corpus: content,
    manifest: JSON.stringify(manifest, null, 2) + '\n',
    wordfreq: JSON.stringify(wordfreq) + '\n',
  };
}
