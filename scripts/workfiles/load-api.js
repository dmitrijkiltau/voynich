/**
 * Loads every folio through the app's own API handler (routes/api/folio/[slug]/+server.js),
 * in-process via Vite's module loader: no HTTP server, no port. The exports therefore
 * carry exactly the consensus the API (and AUDIT_ARCHIVE.md section 3) defines; no second
 * consensus algorithm lives here.
 */

import { readdirSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

/**
 * @typedef {{ q: string | null, quire: string | null }} QuireRef
 * @typedef {{ id: string, q: string | null, quireLabel: string | null, data: any }} ApiFolio
 * @typedef {{
 *   folio: string, locus: string, cls: string, role: string | null, paragraph: string | null,
 *   totalCount: number,
 *   tokens: { word: string, uncertain: boolean, agreedCount: number, paragraphStart: boolean, postMarkers: string[] }[],
 * }} CorpusRecord
 */

/**
 * Starts Vite in middleware mode for in-process module loading and runs fn with it.
 * @template T
 * @param {string} appDir  absolute path of voynich-svelte/
 * @param {(vite: any) => Promise<T>} fn
 * @returns {Promise<T>}
 */
async function withVite(appDir, fn) {
  // SvelteKit resolves svelte.config.js and src/ from the working directory.
  process.chdir(appDir);
  const { createServer } = await import(pathToFileURL(resolve(appDir, 'node_modules/vite/dist/node/index.js')).href);
  const vite = await createServer({
    root: appDir,
    configFile: resolve(appDir, 'vite.config.js'),
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    return await fn(vite);
  } finally {
    await vite.close();
  }
}

/**
 * The corpus base (src/lib/corpus.js) as plain records: every locus, and every view.
 * @param {any} vite
 * @returns {Promise<{ corpus: CorpusRecord[], views: Record<string, CorpusRecord[]> }>}
 */
async function corpusRecords(vite) {
  const { CORPUS, VIEWS, corpusView } = await vite.ssrLoadModule('/src/lib/corpus.js');
  /** @param {any} l @returns {CorpusRecord} */
  const record = (l) => ({
    folio: l.folio, locus: l.locus, cls: l.cls, role: l.role, paragraph: l.paragraph, totalCount: l.totalCount,
    tokens: l.tokens.map((/** @type {any} */ t) => ({
      word: t.word, uncertain: t.uncertain, agreedCount: t.agreedCount, paragraphStart: t.paragraphStart,
      postMarkers: l.info.tokens[l.tokens.indexOf(t)]?.postMarkers ?? [],
    })),
  });
  const corpus = CORPUS.map(record);
  const views = Object.fromEntries(Object.keys(VIEWS).map((name) => [name, corpusView(name).map((/** @type {any} */ l) => ({
    ...record(l),
    // A view may drop tokens (textCertain): markers are looked up on the full record.
    tokens: l.tokens.map((/** @type {any} */ t) => ({ word: t.word, uncertain: t.uncertain, agreedCount: t.agreedCount, paragraphStart: t.paragraphStart, postMarkers: [] })),
  }))]));
  return { corpus, views };
}

/**
 * Only the corpus base and the app version, without the folio API.
 * @param {string} appDir  absolute path of voynich-svelte/
 * @returns {Promise<{ version: string, corpus: CorpusRecord[], views: Record<string, CorpusRecord[]> }>}
 */
export async function loadCorpus(appDir) {
  return withVite(appDir, async (vite) => {
    const { STATS } = await vite.ssrLoadModule('/src/lib/index.js');
    return { version: STATS.version, ...(await corpusRecords(vite)) };
  });
}

/**
 * @param {string} appDir  absolute path of voynich-svelte/
 * @returns {Promise<{ version: string, folios: ApiFolio[], unregistered: string[], duplicates: string[], corpus: CorpusRecord[], views: Record<string, CorpusRecord[]> }>}
 */
export async function loadApiFolios(appDir) {
  return withVite(appDir, async (vite) => {
    const { FOLIO_PAGES, LACUNA } = await vite.ssrLoadModule('/src/lib/index.js');
    const { GET } = await vite.ssrLoadModule('/src/routes/api/folio/[slug]/+server.js');
    const { pick } = await vite.ssrLoadModule('/src/lib/i18n/messages.js');
    const { folioSlug } = await vite.ssrLoadModule('/src/lib/eva-utils.js');
    const { corpus, views } = await corpusRecords(vite);

    /** @type {Map<string, { q: string, label: string }>} */
    const registered = new Map();
    for (const quire of FOLIO_PAGES) {
      for (const id of quire.pages) registered.set(id, { q: quire.q, label: pick(quire.label, 'de') });
    }
    for (const id of LACUNA) if (!registered.has(id)) registered.set(id, { q: null, label: '' });

    // Folio JSONs that no quire lists (e.g. pages added but not yet registered).
    const jsonIds = readdirSync(resolve(appDir, 'src/lib/folios'))
      .filter(f => f.endsWith('.json'))
      .map(f => f.slice(0, -'.json'.length));
    // JSON names are zero-padded (f085v2), quire ids are not (f85v2): compare via folioSlug.
    const known = new Set([...registered.keys()].map(id => folioSlug(id).toLowerCase()));
    const unregistered = jsonIds.filter(id => !known.has(id.toLowerCase())).sort();

    /** @type {ApiFolio[]} */
    const folios = [];
    let version = '';
    const ids = [...registered.keys(), ...unregistered];
    for (const id of ids) {
      const res = await GET({ params: { slug: id }, url: new URL(`http://localhost/api/folio/${id}`) });
      if (res.status !== 200) throw new Error(`API lookup failed for ${id}: HTTP ${res.status}`);
      const data = await res.json();
      version = data.version;
      const reg = registered.get(id);
      folios.push({ id, q: reg?.q ?? null, quireLabel: reg?.label || null, data });
    }

    // An unregistered JSON that repeats a registered folio's transcription (f085v2 = fRos) would
    // count every token twice in corpus-wide statistics: keep the registered one only.
    /** @type {Map<string, string>} */
    const seen = new Map();
    for (const f of folios) {
      const paras = f.data.transcription?.paragraphs;
      if (f.q !== null && paras) seen.set(JSON.stringify(paras), f.id);
    }
    /** @type {string[]} */
    const duplicates = [];
    const kept = folios.filter(f => {
      const paras = f.data.transcription?.paragraphs;
      const of = f.q === null && paras ? seen.get(JSON.stringify(paras)) : undefined;
      if (of) duplicates.push(`${f.id} (= ${of})`);
      return !of;
    });
    return { version, folios: kept, unregistered: unregistered.filter(id => !duplicates.some(d => d.startsWith(`${id} `))), duplicates, corpus, views };
  });
}
