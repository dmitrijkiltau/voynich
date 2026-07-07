import { STATS } from '$lib';
import { API_CATEGORIES } from '$lib/components/sections/api/api.data.js';

/**
 * @param {string} html
 */
function stripHtml(html) {
  return String(html ?? '')
    .replace(/<strong>(.*?)<\/strong>/g, '**$1**')
    .replace(/<em>(.*?)<\/em>/g, '_$1_')
    .replace(/<code>(.*?)<\/code>/g, '`$1`')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

/**
 * @param {unknown} val
 */
function code(val) {
  return '```json\n' + JSON.stringify(val, null, 2) + '\n```';
}

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
  const origin = url.origin;
  /** @type {string[]} */
  const lines = [];
  const L = (/** @type {string} */ s = '') => lines.push(s);

  L(`# Voynich-Manuskript — JSON-API`);
  L(`> Version ${STATS.version} (${STATS.date})`);
  L();
  L('Diese Seite beschreibt alle JSON-Endpunkte der Voynich-Entzifferungssystem-API in einem für LLM-basierte Retrieval-Systeme optimierten Format.');
  L();
  L('## Übersicht');
  L();
  L(`Basis-URL: \`${origin}\``);
  L();
  L('| Kategorie | Endpunkte | Beschreibung |');
  L('|---|---|---|');
  for (const cat of API_CATEGORIES) {
    L(`| **${cat.label}** | ${cat.endpoints.length} | ${cat.desc} |`);
  }
  L();
  L('## Allgemeine Hinweise');
  L();
  L('- **CORS:** Alle Endpunkte setzen `Access-Control-Allow-Origin: *`.');
  L('- **Content-Type:** `application/json; charset=utf-8`');
  L('- **Fehler:** `400` bei ungültigen Parametern, `500` bei internen Fehlern. Das Fehlerobjekt enthält ein `error`-Feld.');
  L('- **Caching:** Deterministische Endpunkte (`/api/cut`, `/api/gibberish/protocol`, `/api/gibberish/run`) cachen Ergebnisse pro `(seed, parameter)`-Kombination in einem In-Memory-Cache (max. 50 Einträge).');
  L('- **Determinismus:** Gleicher `seed` + gleiche Parameter = identisches Ergebnis (cachebar).');
  L();

  for (const cat of API_CATEGORIES) {
    L(`---`);
    L();
    L(`## ${cat.label}`);
    L();
    L(`${cat.desc}`);
    L();

    for (const ep of cat.endpoints) {
      L(`### \`${ep.method}\` ${ep.path}`);
      L();
      L(`${stripHtml(ep.descHtml)}`);
      L();

      if (ep.params?.length) {
        L('**Parameter:**');
        L();
        L('| Name | Typ | In | Erforderlich | Standard | Beschreibung |');
        L('|---|---|---|---|---|---|');
        for (const p of ep.params) {
          const req = p.required ? 'ja' : 'nein';
          const def = p.default !== undefined ? String(p.default) : '—';
          L(`| \`${p.name}\` | ${p.type} | ${p.in} | ${req} | ${def} | ${p.desc} |`);
        }
        L();
      }

      if (ep.responseExample) {
        L('**Response (Beispiel):**');
        L();
        L(code(ep.responseExample));
        L();
      }

      if (ep.examples?.length) {
        L('**Beispiele:**');
        L();
        for (const ex of ep.examples) {
          L(`- _${ex.label}:_\n  \`\`\`\n  ${ex.code}\n  \`\`\``);
          L();
        }
      }
    }
  }

  L('---');
  L();
  L(`Erzeugt am ${STATS.date} aus Voynich-Entzifferungssystem v${STATS.version}.`);

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="api.md"',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
