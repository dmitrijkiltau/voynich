/**
 * Bilingual morphology-builder chrome. Resolve per-locale via
 * {@link morphologyBuilderContent}.
 */
export const MORPHOLOGY_BUILDER_CONTENT = {
  de: {
    title: 'Morphologie-Baukasten',
    intro:  'Kombiniere Schalen, Präfixe, Modifikator, Wurzel und Suffix zu einem vollständigen Voynich-Wort und sieh die hebräische Entsprechung in Echtzeit.',
    slots: {
      sch1:   'SCH1',
      sch2:   'SCH2',
      praf:   'PRÄF',
      mod:    'MOD',
      chPre:  'CH-',
      wurzel: 'WURZEL',
      suff:   'SUFF',
    },
    controls: {
      examples:   'Beispiele',
      shell1:     'Schale 1',
      shell2:     'Schale 2',
      verbPrefix: 'Verb-Präfix',
      modifier:   'Modifikator',
      chPre:      'CH-',
      root:       'Wurzel',
      suffix:     'Suffix',
      none:       'Keines',
    },
    note: 'EVA näherungsweise — Vokalhelfer und Phonemassimilation nicht abgebildet.',
  },
  en: {
    title: 'Morphology builder',
    intro:  'Combine shells, prefixes, modifier, root and suffix into a complete Voynich word and see the Hebrew equivalent in real time.',
    slots: {
      sch1:   'SH1',
      sch2:   'SH2',
      praf:   'PREF',
      mod:    'MOD',
      chPre:  'CH-',
      wurzel: 'ROOT',
      suff:   'SUFF',
    },
    controls: {
      examples:   'Examples',
      shell1:     'Shell 1',
      shell2:     'Shell 2',
      verbPrefix: 'Verb prefix',
      modifier:   'Modifier',
      chPre:      'CH-',
      root:       'Root',
      suffix:     'Suffix',
      none:       'None',
    },
    note: 'EVA approximate — vowel helpers and phoneme assimilation are not modelled.',
  },
};

/**
 * Resolve the morphology-builder chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof MORPHOLOGY_BUILDER_CONTENT.en}
 */
export function morphologyBuilderContent(locale = 'de') {
  return MORPHOLOGY_BUILDER_CONTENT[locale] ?? MORPHOLOGY_BUILDER_CONTENT.de;
}
