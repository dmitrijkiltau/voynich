import { linkFor } from '$lib/i18n/link.js';
import { TEST_REGISTER } from '$lib/components/sections/validierung/model-comparison.data.js';

const TOTAL = TEST_REGISTER.length;
const AGAINST = TEST_REGISTER.filter((t) => t.verdict === 'against').length;
const OPEN = TOTAL - AGAINST;

/**
 * Bilingual content of the archive page: the Hebrew reading model is archived.
 * Resolve via {@link archiveContent}.
 */
export const ARCHIVE_CONTENT = {
  de: {
    lead: 'Das hebräische Lesemodell ist archiviert. Seine Lesungen unterscheiden das Manuskript nicht von sinnfreien Kontrolltexten, und auch ein vollständiges, umkehrbares Kodierverfahren bildet die Statistik des Manuskripts nicht nach. Die Bausteine (Übersetzer, Methodik, Lexikon, Grammatik) bleiben als Dokumentation erhalten, werden nicht weiterentwickelt und sind kein Beleg für eine Entzifferung.',
    cards: [
      { title: 'Übersetzer', desc: 'EVA-Text mit dem Lexikon und den Grammatikregeln Wort für Wort ins Hebräisch-Aramäische übertragen.', href: linkFor('de', '/uebersetzer'), linkLabel: '→ Übersetzer öffnen' },
      { title: 'Methodik und Zeichenmapping', desc: 'Konfidenzskala, Anker-Folios, Wortklassen, Randsterne und die vollständige Zuordnung von EVA zu Hebräisch-Aramäisch.', href: linkFor('de', '/methodik'), linkLabel: '→ Methodik öffnen' },
      { title: 'Lexikon', desc: 'Einträge des Modells mit EVA-Form, hebräischer Lesung, Konfidenzstufe und morphologischer Analyse.', href: linkFor('de', '/lexikon'), linkLabel: '→ Lexikon öffnen' },
      { title: 'Grammatik', desc: 'Präfix- und Suffixsystem, Verb-Paradigma und die formalen Regeln des Modells.', href: linkFor('de', '/grammatik'), linkLabel: '→ Grammatik öffnen' },
      { title: 'Validierungen', desc: 'Rückwärtstest, CUT-Test, Gibberish-Test und Affix-Tabelle: die Tests des Modells gegen das Manuskript und Kontrolltexte.', href: linkFor('de', '/archive/validation'), linkLabel: '→ Validierungen öffnen', mdHref: linkFor('de', '/archive/validation.md'), mdLabel: '→ Als Markdown' },
      { title: 'Systemdokument', desc: 'Das Modell in einem Dokument: Zeichenzuordnung, Lexikon, Grammatik, Rückwärtstest und Probleme des Modells.', href: linkFor('de', '/archive/system'), linkLabel: '→ Systemdokument öffnen', mdHref: linkFor('de', '/archive/system.md'), mdLabel: '→ Als Markdown' },
    ],
    whyTitle: 'Warum archiviert',
    why: `${AGAINST} von ${TOTAL} kontrollierten Tests sprechen gegen das Modell, die übrigen ${OPEN} unterscheiden das Modell nicht von den Kontrollen. Zwei vollständige, umkehrbare Kodierverfahren aus den eigenen Tabellen des Modells schneiden schlechter ab als die Naibbe-Chiffre. Auf Wort- und Satzebene werden Markov-Text und Chiffretext fast so oft „gelesen“ wie das Manuskript.`,
    whyLink: linkFor('de', '/validierung?check=model-comparison'),
    whyLinkLabel: '→ Modellvergleich und Testregister',
    notice: {
      title: 'Archiviertes Modell',
      text: 'Diese Seite dokumentiert das hebräische Lesemodell. Es hat die Kontrolltests nicht bestanden und wird nicht weiterentwickelt. Sie ist kein Beleg für eine Entzifferung.',
      hubHref: linkFor('de', '/archive'),
      hubLabel: 'Zum Archiv',
      comparisonHref: linkFor('de', '/validierung?check=model-comparison'),
      comparisonLabel: 'Modellvergleich',
    },
  },
  en: {
    lead: 'The Hebrew reading model is archived. Its readings do not tell the manuscript apart from meaningless control texts, and even a complete, reversible encoding procedure does not reproduce the manuscript’s statistics. The components (translator, methodology, lexicon, grammar) remain as documentation, are no longer developed and are no evidence of a decipherment.',
    cards: [
      { title: 'Translator', desc: 'Renders EVA text word by word into Hebrew-Aramaic with the lexicon and the grammar rules.', href: linkFor('en', '/translator'), linkLabel: '→ Open translator' },
      { title: 'Methodology and character mapping', desc: 'Confidence scale, anchor folios, word classes, margin stars and the full mapping from EVA to Hebrew-Aramaic.', href: linkFor('en', '/methodology'), linkLabel: '→ Open methodology' },
      { title: 'Lexicon', desc: 'The model’s entries with EVA form, Hebrew reading, confidence level and morphological analysis.', href: linkFor('en', '/lexicon'), linkLabel: '→ Open lexicon' },
      { title: 'Grammar', desc: 'Prefix and suffix system, verb paradigm and the formal rules of the model.', href: linkFor('en', '/grammar'), linkLabel: '→ Open grammar' },
      { title: 'Validations', desc: 'Backwards test, CUT test, gibberish test and affix table: the model’s tests against the manuscript and control texts.', href: linkFor('en', '/archive/validation'), linkLabel: '→ Open validations', mdHref: linkFor('en', '/archive/validation.md'), mdLabel: '→ As Markdown' },
      { title: 'System document', desc: 'The model in one document: character mapping, lexicon, grammar, backwards test and the model’s problems.', href: linkFor('en', '/archive/system'), linkLabel: '→ Open system document', mdHref: linkFor('en', '/archive/system.md'), mdLabel: '→ As Markdown' },
    ],
    whyTitle: 'Why archived',
    why: `${AGAINST} of ${TOTAL} controlled tests count against the model, the other ${OPEN} do not distinguish the model from the controls. Two complete, reversible encoding procedures built from the model’s own tables do worse than the Naibbe cipher. At word and sentence level, Markov text and ciphertext are “read” almost as often as the manuscript.`,
    whyLink: linkFor('en', '/validation?check=model-comparison'),
    whyLinkLabel: '→ Model comparison and test register',
    notice: {
      title: 'Archived model',
      text: 'This page documents the Hebrew reading model. It did not pass the control tests and is no longer developed. It is no evidence of a decipherment.',
      hubHref: linkFor('en', '/archive'),
      hubLabel: 'Go to the archive',
      comparisonHref: linkFor('en', '/validation?check=model-comparison'),
      comparisonLabel: 'Model comparison',
    },
  },
};

/**
 * Resolve the archive content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof ARCHIVE_CONTENT.en}
 */
export function archiveContent(locale = 'de') {
  return ARCHIVE_CONTENT[locale] ?? ARCHIVE_CONTENT.de;
}
