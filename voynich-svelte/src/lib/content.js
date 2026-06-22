import { SUMMARY_CONTENT }      from './components/sections/home/summary.content.js';
import { TRANSLATOR_CONTENT }   from './components/sections/home/translator.content.js';
import { REFERENCES_CONTENT }   from './components/sections/home/references.content.js';
import { GIBBERISH_CONTENT }    from './components/sections/home/gibberish.content.js';
import { LEXICON_CONTENT }      from './components/sections/lexicon/lexicon.content.js';
import { METHODOLOGY_CONTENT }  from './components/sections/methodology/methodology.content.js';
import { MAPPING_CONTENT }      from './components/sections/methodology/mapping.content.js';
import { BACKTEST_CONTENT }     from './components/sections/methodology/backtest.content.js';
import { WORD_CLASSES_CONTENT } from './components/sections/methodology/word-classes.content.js';
import { MARGIN_STARS_CONTENT } from './components/sections/methodology/margin-stars.content.js';
import { OPEN_PROBLEMS_CONTENT }from './components/sections/methodology/open-problems.content.js';

const _NAV = [
  { id: 'abstract',        label: 'Zusammenfassung',  route: '/' },
  { id: 'methodology',     label: 'Methodik',         route: '/methodik' },
  { id: 'translator-tool', label: 'Übersetzer',       route: '/' },
  { id: 'mapping',         label: 'Zeichenmapping',   route: '/methodik#mapping' },
  { id: 'lexicon',         label: 'Lexikon',          route: '/lexikon/' },
  { id: 'grammar',         label: 'Grammatik',        route: '/grammatik/' },
  { id: 'grammar-rules',   label: 'Grammatikregeln',  route: '/grammatik#grammar-rules' },
  { id: 'backwards-test',  label: 'Rückwärtstest',    route: '/methodik#backwards-test' },
  { id: 'references',      label: 'Referenzen',       route: '/' },
  { id: 'word-classes',    label: 'Wortklassen',      route: '/' },
  { id: 'language-a',      label: 'Sprache A',        route: '/folios#language-a' },
  { id: 'margin-stars',    label: 'Randsterne',       route: '/' },
  { id: 'gibberish',       label: 'Gibberish-Test',   route: '/' },
  { id: 'open-problems',   label: 'Offene Probleme',  route: '/' },
];

export const CONTENT = {
  nav:          _NAV,
  summary:      SUMMARY_CONTENT,
  methodology:  METHODOLOGY_CONTENT,
  translator:   TRANSLATOR_CONTENT,
  mapping:      MAPPING_CONTENT,
  lexicon:      LEXICON_CONTENT,
  backtest:     BACKTEST_CONTENT,
  references:   REFERENCES_CONTENT,
  wordClasses:  WORD_CLASSES_CONTENT,
  marginStars:  MARGIN_STARS_CONTENT,
  gibberish:    GIBBERISH_CONTENT,
  openProblems: OPEN_PROBLEMS_CONTENT,
};
