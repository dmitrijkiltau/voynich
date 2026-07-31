import { STATS, RULES, LEXICON, FOLIO_PAGES, FOLIO_SECTIONS } from '$lib';
import { OPEN_PROBLEMS } from '$lib/components/sections/validierung/open-problems.data.js';
import { REFS } from '$lib/components/sections/home/references.data.js';

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const origin = url.origin;
	const folioLinks = FOLIO_PAGES.flatMap(p => p.pages.map(id => `[${id}](${origin}/folio/${id})`)).join(', ');
	const body = [
		'# Voynich-Manuskript — Entzifferungsanalyse',
		`> Version ${STATS.version} (${STATS.date})`,
		'',
		'> Hypothese: Das Voynich-Manuskript ist in Mischna-Hebräisch mit aramäischen Lehnpartikeln verfasst,',
		'> verschlüsselt durch ein konsonantisches Alphabet mit Niqqud-Markierungen als Vokalhelfer.',
		'',
		'## Seiten',
		`- [Startseite](${origin}/): Übersetzer, Zusammenfassung, Drei-Säulen-Übersicht, Referenzen`,
		`- [Folios](${origin}/folios): Folioregister — ${FOLIO_PAGES.reduce((s, p) => s + p.pages.length, 0)} erfasste Folios, ${STATS.foliosAnalyzed} analysiert (${STATS.folioCoverage}%)`,
		`- [Lexikon](${origin}/lexikon): ${STATS.lexicon} bestätigte Wörter + Kandidaten, mit EVA-Transkription, Morphologie, Belegen`,
		`- [Grammatik](${origin}/grammatik): ${RULES.length} Grammatikregeln (${STATS.validatedRules} validiert), Wortarten, Morphologie, Paradigmen`,
		`- [Methodik](${origin}/methodik): Zeichenmapping, Wortklassen, Randsterne`,
		`- [Validierung](${origin}/validierung): Rückwärtstest, CUT-Test, Edge-Check, Gibberish-Test, Wortlänge, Offene Probleme`,
		`- [Entzifferungssystem](${origin}/voynich-entzifferungssystem): Vollständiges Entzifferungssystem-Dokument (HTML)`,
		`- [Entzifferungssystem (Markdown)](${origin}/voynich-entzifferungssystem.md): Entzifferungssystem als Markdown (text/plain)`,
		'',
		'## Statistik',
		`- Version: ${STATS.version} (${STATS.date})`,
		`- Lexikon: ${LEXICON.filter(e => !e.candidate).length} bestätigte Wörter`,
		`- Grammatikregeln: ${RULES.length} (${STATS.validatedRules} validiert)`,
		`- Rückwärtstest: ${STATS.backtest} — ${STATS.backtestFraction}`,
		`- Gibberish-Rate: ${STATS.gibberishRate}`,
		`- Analysierte Folios: ${STATS.foliosAnalyzed} / ${STATS.foliosTotal} (${STATS.folioCoverage}%)`,
		`- Foliogruppen: ${FOLIO_SECTIONS.join(', ')}`,
		'',
		'## Alle Folios',
		folioLinks,
		'',
		'## Wichtige Ressourcen',
		`- [Entzifferungssystem-Dokument](${origin}/voynich-entzifferungssystem-${STATS.version}.md): Vollständiges Entzifferungssystem als versionierte Markdown-Datei`,
		`- [Grammatikregeln](${origin}/grammatik#grammar-rules): ${RULES.filter(r => !r.candidate).length} validierte Regeln`,
		`- [Rückwärtstest](${origin}/validierung#backwards-test): ${STATS.backtestTotal} getestete Wörter, 0 Falsch-Positive`,
		`- [Sprache A](${origin}/folios#language-a): 10/10 Ankerwörter je Folio — 100 %`,
		'',
		'## Offene Probleme',
		...OPEN_PROBLEMS.map(p => `- ${p.title} (${p.severity}): ${p.problem.replaceAll('{{RULE_COUNT}}', String(STATS.rules)).replaceAll('{{LEXIKON_COUNT}}', String(STATS.lexicon))}`),
		'',
		'## Referenzen',
		...REFS.slice(0, 30).map(r => `- [${r.title}] (${r.folio}): ${r.note}`),
		REFS.length > 30 ? `... und ${REFS.length - 30} weitere` : '',
	].filter(Boolean).join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Access-Control-Allow-Origin': '*',
		},
	});
}
