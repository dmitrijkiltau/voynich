// EVA → Hebrew character mapping
// group: 'cons' | 'vowel' | 'digraph' | 'compound'
export const MAPPING = [
  // Konsonanten
  { eva: 'a',    heb: 'אַ',    name: 'Alef / Patach',        group: 'cons' },
  { eva: 'b',    heb: 'בּ',    name: 'Bet',                   group: 'cons' },
  { eva: 'c',    heb: 'כּ',    name: 'Kaf (stark)',           group: 'cons' },
  { eva: 'd',    heb: 'ד',    name: 'Dalet',                  group: 'cons' },
  { eva: 'f',    heb: 'פ/ף',  name: 'Pe (schwach)',           group: 'cons' },
  { eva: 'g',    heb: 'ג',    name: 'Gimel',                  group: 'cons' },
  { eva: 'h',    heb: 'ה',    name: 'He',                     group: 'cons' },
  { eva: 'k',    heb: 'כ',    name: 'Kaf (weich)',            group: 'cons' },
  { eva: 'l',    heb: 'ל',    name: 'Lamed',                  group: 'cons' },
  { eva: 'm',    heb: 'מ',    name: 'Mem',                    group: 'cons' },
  { eva: 'n',    heb: 'נ',    name: 'Nun',                    group: 'cons' },
  { eva: 'p',    heb: 'פּ',   name: 'Pe (stark)',              group: 'cons' },
  { eva: 'q',    heb: 'ק',    name: 'Qof',                    group: 'cons' },
  { eva: 'r',    heb: 'ר',    name: 'Reš',                    group: 'cons' },
  { eva: 's',    heb: 'שׂ/ס', name: 'Sin / Samech',            group: 'cons' },
  { eva: 't',    heb: 'ת/ט',  name: 'Tav / Ṭet',              group: 'cons' },
  { eva: 'y',    heb: 'יְ/וֹ', name: 'Yod-Vav / Verb-Präfix',   group: 'cons' },
  // Vokalmarker
  { eva: 'e',    heb: 'ֶ',    name: 'Vokal: Segol',           group: 'vowel' },
  { eva: 'ee',   heb: 'ֵ',    name: 'Vokal: Ṣere',            group: 'vowel' },
  { eva: 'i',    heb: 'י',   name: 'Yod / Ḥiriq',            group: 'vowel' },
  { eva: 'ii',   heb: 'יִ',   name: 'Yod + Ḥiriq',            group: 'vowel' },
  { eva: 'o',    heb: 'ע/ֹ',  name: 'Ayin / Ḥolam',           group: 'vowel' },
  { eva: 'oo',   heb: 'וֹ',   name: 'Vav Ḥolam',              group: 'vowel' },
  // Digraphen
  { eva: 'ch',   heb: 'כ/ח', name: 'Kaf / Ḥet',              group: 'digraph' },
  { eva: 'sh',   heb: 'שׁ',   name: 'Šin',                    group: 'digraph' },
  // Ligaturen & Composite
  { eva: 'ai',   heb: 'ַי',   name: 'Patach + Yod',           group: 'compound' },
  { eva: 'aiin', heb: 'עַיִן', name: 'Auge-Suffix',            group: 'compound' },
  // c-Bank-Ligatur (R66, grammar-rules.data.js): c-Komparativpräfix + Galgenkonsonant
  // als erster Wurzelkonsonant, h stumm (Bestandteil der Bank, nicht mitgelesen).
  { eva: 'cth',  heb: 'כְּת',  name: 'c-Bank + Tav (Galgenkonsonant, h stumm)', group: 'compound' },
  { eva: 'ckh',  heb: 'כְּכ',  name: 'c-Bank + Kaf (Galgenkonsonant, h stumm)', group: 'compound' },
  { eva: 'cph',  heb: 'כְּפּ',  name: 'c-Bank + Pe stark (Galgenkonsonant, h stumm)', group: 'compound' },
  { eva: 'cfh',  heb: 'כְּפ',  name: 'c-Bank + Pe schwach (Galgenkonsonant, h stumm)', group: 'compound' },
];

import { GRAMMAR_PREFIXES } from '../grammar/grammar.data.js';

// Morphological prefix table (sorted longest-first for greedy matching).
// Derived from the canonical GRAMMAR_PREFIXES (grammar.data.js) — do not hand-maintain
// a parallel list here. Excludes non-mechanical display-only entries (sh-/she-; op-/of-
// and k- became mechanical in v9.9.3's OP14 correction and are included here now).
export const PREFIXES = GRAMMAR_PREFIXES
  .filter(p => p.mechanical && p.heb && p.de)
  .flatMap(p => p.surfaceForms.map(sf => ({ eva: sf, heb: p.hebShort ?? p.heb, de: p.de })))
  .sort((a, b) => b.eva.length - a.eva.length);
