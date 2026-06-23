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
  { eva: 'p',    heb: 'פּ',   name: 'Pe (stark)',             group: 'cons' },
  { eva: 'q',    heb: 'ק',    name: 'Qof',                    group: 'cons' },
  { eva: 'r',    heb: 'ר',    name: 'Reš',                    group: 'cons' },
  { eva: 's',    heb: 'שׂ/ס', name: 'Sin / Samech',           group: 'cons' },
  { eva: 't',    heb: 'ת/ט',  name: 'Tav / Ṭet',             group: 'cons' },
  { eva: 'y',    heb: 'יְ/וֹ', name: 'Yod-Vav / Verb-Präfix', group: 'cons' },
  // Vokalmarker
  { eva: 'e',    heb: 'ֶ',    name: 'Vokal: Segol',           group: 'vowel' },
  { eva: 'ee',   heb: 'ֵ',    name: 'Vokal: Ṣere',            group: 'vowel' },
  { eva: 'i',    heb: 'י',    name: 'Yod / Ḥiriq',            group: 'vowel' },
  { eva: 'ii',   heb: 'יִ',   name: 'Yod + Ḥiriq',            group: 'vowel' },
  { eva: 'o',    heb: 'ע/ֹ',  name: 'Ayin / Ḥolam',           group: 'vowel' },
  { eva: 'oo',   heb: 'וֹ',   name: 'Vav Ḥolam',              group: 'vowel' },
  // Digraphen
  { eva: 'ch',   heb: 'כ/ח',  name: 'Kaf / Ḥet',             group: 'digraph' },
  { eva: 'sh',   heb: 'שׁ',   name: 'Šin',                    group: 'digraph' },
  // Ligaturen & Composite
  { eva: 'ai',   heb: 'ַי',   name: 'Patach + Yod',           group: 'compound' },
  { eva: 'aiin', heb: 'עַיִן', name: 'Auge-Suffix',            group: 'compound' },
];

// Morphological prefix table (sorted longest-first for greedy matching)
export const PREFIXES = [
  { eva: 'qok', heb: 'וְכְּ', de: 'und wie' },
  { eva: 'qod', heb: 'וְדְּ', de: 'und von' },
  { eva: 'qo',  heb: 'וְ',   de: 'und/auch' },
  { eva: 'o',   heb: 'עַ',   de: 'auf/bei' },
  { eva: 'l',   heb: 'לְ',   de: 'zu/für' },
  { eva: 'd',   heb: 'דְּ',  de: 'von/aus' },
  { eva: 'p',   heb: 'פְּ',  de: 'Pe-Präfix' },
  { eva: 'y',   heb: 'יְ',   de: 'Imperfekt 3.Sg.m.' },
  { eva: 't',   heb: 'תָּ',  de: 'Imperfekt 3.Sg.f./2.Sg.' },
];
