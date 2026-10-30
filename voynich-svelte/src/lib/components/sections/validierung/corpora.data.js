// Reference corpora of the static audits (word length, slot grammar, entropy,
// Zipf): one entry per corpus, shared by every check that uses it. Each check
// lists the keys it draws on in its own data file (SOURCE_KEYS).

import { pick } from '$lib/i18n/messages.js';

/** @typedef {string | { de: string, en: string }} L10n */

/**
 * @typedef {Object} Corpus
 * @property {L10n} name
 * @property {L10n} license
 * @property {string} href
 */

/** @typedef {keyof typeof CORPORA} CorpusKey */

export const CORPORA = {
  wlc: {
    name: 'Westminster Leningrad Codex (WLC)',
    license: 'Text: Public Domain · Annotation: CC BY 4.0',
    href: 'https://github.com/openscriptures/morphhb',
  },
  mishnah: {
    name: { de: 'Mischna, Ausgabe Vilna 1913 (Sefaria-Export)', en: 'Mishnah, Vilna edition 1913 (Sefaria export)' },
    license: 'Public Domain',
    href: 'https://github.com/Sefaria/Sefaria-Export',
  },
  mishnehTorah: {
    name: { de: 'Maimonides, Mischne Tora (Wikisource, über Sefaria-Export)', en: 'Maimonides, Mishneh Torah (Wikisource, via the Sefaria export)' },
    license: 'CC BY-SA',
    href: 'https://github.com/Sefaria/Sefaria-Export',
  },
  onkelos: {
    name: { de: 'Targum Onkelos, vokalisiert nach dem jemenitischen Taj (Wikisource, über Sefaria-Export)', en: 'Targum Onkelos, Yemenite Taj vocalization (Wikisource, via the Sefaria export)' },
    license: 'CC BY-SA',
    href: 'https://github.com/Sefaria/Sefaria-Export',
  },
  guide: {
    name: { de: 'Maimonides, Führer der Unschlüssigen, judäo-arabisches Original, Ausgabe Munk, Paris 1856 (Sefaria-Export)', en: 'Maimonides, Guide for the Perplexed, Judeo-Arabic original, Munk edition, Paris 1856 (Sefaria export)' },
    license: 'Public Domain',
    href: 'https://github.com/Sefaria/Sefaria-Export',
  },
  ibnBaytar: {
    name: { de: 'Ibn al-Baiṭār, al-Ǧāmiʿ li-mufradāt al-adwiya wa-l-aġḏiya (OpenITI)', en: 'Ibn al-Bayṭār, al-Jāmiʿ li-mufradāt al-adwiya wa-l-aghdhiya (OpenITI)' },
    license: 'CC BY-NC-SA 4.0',
    href: 'https://github.com/OpenITI/0650AH',
  },
  vergilCaesar: {
    name: { de: 'Vergil, Aeneis / Caesar, De bello Gallico (Perseus Digital Library)', en: 'Virgil, Aeneid / Caesar, De bello Gallico (Perseus Digital Library)' },
    license: 'CC BY-SA 4.0',
    href: 'https://github.com/PerseusDL/canonical-latinLit',
  },
  dante: {
    name: 'Dante, Divina Commedia (Wikisource)',
    license: 'CC BY-SA 4.0',
    href: 'https://it.wikisource.org/wiki/Divina_Commedia',
  },
  boccaccio: {
    name: { de: 'Boccaccio, Decameron, Ausgabe Vittore Branca (Biblioteca italiana, Sapienza Rom)', en: 'Boccaccio, Decameron, Vittore Branca edition (Biblioteca italiana, Sapienza Rome)' },
    license: 'Public Domain',
    href: 'https://github.com/pasta41/decameron',
  },
  macerGesta: {
    name: { de: 'Macer Floridus, De viribus herbarum / Gesta Romanorum, Ausgabe Oesterley 1872 (lateinische Wikisource)', en: 'Macer Floridus, De viribus herbarum / Gesta Romanorum, Oesterley edition 1872 (Latin Wikisource)' },
    license: 'CC BY-SA 4.0',
    href: 'https://la.wikisource.org/wiki/De_viribus_herbarum',
  },
  hawaiian: {
    name: { de: 'Baibala Hemolele, Hawaiische Bibel 1868 (eBible.org)', en: 'Baibala Hemolele, Hawaiian Bible 1868 (eBible.org)' },
    license: 'Public Domain',
    href: 'https://ebible.org/find/details.php?id=haw1868',
  },
  dioscorides: {
    name: { de: 'Dioskurides, De materia medica, Ausgabe Wellmann 1906–1914 (First1KGreek)', en: 'Dioscorides, De materia medica, Wellmann edition 1906–1914 (First1KGreek)' },
    license: 'CC BY-SA 4.0',
    href: 'https://github.com/OpenGreekAndLatin/First1KGreek',
  },
  naibbe: {
    name: { de: 'Naibbe-Chiffre, Chiffretext von Plinius, Naturalis historia (Greshko 2025, Cryptologia)', en: 'Naibbe cipher, ciphertext of Pliny, Naturalis historia (Greshko 2025, Cryptologia)' },
    license: { de: 'MIT (modifiziert, Zitierpflicht)', en: 'MIT (modified, citation required)' },
    href: 'https://github.com/greshko/naibbe-cipher',
  },
};

/**
 * Source list of a check in the given locale.
 * @param {readonly CorpusKey[]} keys
 * @param {'en'|'de'} locale
 * @returns {Array<{ name: string, href: string, license: string }>}
 */
export function corpusSources(keys, locale) {
  return keys.map((key) => {
    const c = CORPORA[key];
    return { name: pick(c.name, locale), license: pick(c.license, locale), href: c.href };
  });
}
