import { STATS, getStats } from '$lib';
import { resolveApiData } from '$lib/components/sections/api/api.data.js';
import { t } from '$lib/i18n/messages.js';
import { linkFor } from '$lib/i18n/link.js';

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
  const locale = url.pathname.startsWith('/de') ? 'de' : 'en';
  const API_CATEGORIES = resolveApiData(locale);
  /** @type {string[]} */
  const lines = [];
  const L = (/** @type {string} */ s = '') => lines.push(s);

  L(`# ${t(locale, 'md.api.title')}`);
  L(`> Version ${STATS.version} (${getStats(locale).date})`);
  L();
  L(t(locale, 'md.api.intro'));
  L();
  L(`## ${t(locale, 'md.api.overview')}`);
  L();
  L(`${t(locale, 'md.api.baseUrl')}: \`${origin}\``);
  L();
  L(`| ${t(locale, 'md.api.category')} | ${t(locale, 'md.api.endpoints')} | ${t(locale, 'md.api.description')} |`);
  L('|---|---|---|');
  for (const cat of API_CATEGORIES) {
    L(`| **${cat.label}** | ${cat.endpoints.length} | ${cat.desc} |`);
  }
  L();
  L(`## ${t(locale, 'md.api.general')}`);
  L();
  L(`- **CORS:** ${locale === 'de' ? 'Alle Endpunkte setzen `Access-Control-Allow-Origin: *`.' : 'All endpoints set `Access-Control-Allow-Origin: *`.'}`);
  L(`- **Content-Type:** \`application/json; charset=utf-8\``);
  L(`- **Fehler/Errors:** ${locale === 'de' ? '`400` bei ungültigen Parametern, `500` bei internen Fehlern. Das Fehlerobjekt enthält ein `error`-Feld.' : '`400` on invalid parameters, `500` on internal errors. The error object contains an `error` field.'}`);
  L(`- **Caching:** ${locale === 'de' ? 'Endpunkte mit Seed cachen Ergebnisse pro `(seed, parameter)`-Kombination in einem In-Memory-Cache.' : 'Seeded endpoints cache results per `(seed, parameter)` combination in an in-memory cache.'}`);
  L(`- **Determinismus/Determinism:** ${locale === 'de' ? 'Gleicher `seed` + gleiche Parameter = identisches Ergebnis (cachebar).' : 'Same `seed` + same parameters = identical result (cacheable).'}`);
  L();

  for (const cat of API_CATEGORIES) {
    L(`---`);
    L();
    L(`## ${cat.label}`);
    L();
    L(`${cat.desc}`);
    L();
    // Archived categories are only listed; the HTML documentation describes them in full.
    if (cat.archived) {
      L(`> ${cat.archived}`);
      L();
      for (const ep of cat.endpoints) L(`- \`${ep.method} ${ep.path}\`: ${ep.short}`);
      L();
      continue;
    }

    for (const ep of cat.endpoints) {
      L(`### \`${ep.method}\` ${ep.path}`);
      L();
      L(`${stripHtml(ep.descHtml)}`);
      L();

      if (ep.check) {
        L(`[${t(locale, 'md.api.check')}](${origin}${linkFor(locale, `/validation?check=${ep.check}`)})`);
        L();
      }

      if (ep.fields?.length) {
        L(`**${t(locale, 'md.api.fields')}:**`);
        L();
        L(`| ${t(locale, 'md.api.field')} | ${t(locale, 'md.api.description')} |`);
        L('|---|---|');
        for (const f of ep.fields) L(`| \`${f.name}\` | ${f.desc} |`);
        L();
      }

      if (ep.params?.length) {
        L(`**${t(locale, 'md.api.parameters')}:**`);
        L();
        L(`| ${t(locale, 'md.api.name')} | ${t(locale, 'md.api.type')} | ${t(locale, 'md.api.in')} | ${t(locale, 'md.api.required')} | ${t(locale, 'md.api.default')} | ${t(locale, 'md.api.description')} |`);
        L('|---|---|---|---|---|---|');
        for (const p of ep.params) {
          const req = p.required ? t(locale, 'md.api.required.yes') : t(locale, 'md.api.required.no');
          const def = p.default !== undefined ? String(p.default) : '—';
          L(`| \`${p.name}\` | ${p.type} | ${p.in} | ${req} | ${def} | ${p.desc} |`);
        }
        L();
      }

      if (ep.responseExample) {
        L(`**${t(locale, 'md.api.response.example')}:**`);
        L();
        L(code(ep.responseExample));
        L();
      }

      if (ep.examples?.length) {
        L(`**${t(locale, 'md.api.examples')}:**`);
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
  L(t(locale, 'md.api.generated', { date: getStats(locale).date, version: STATS.version }));

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="api.md"',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
