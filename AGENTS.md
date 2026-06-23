## General instructions

ALWAYS use CSS tokens (`@voynich-svelte/src/_tokens.css`) for styling, and do not hardcode any colors, font sizes, etc. in the components. This ensures that the styling is consistent across the project and can be easily updated in one place if needed.

Use the existing components and structure of the project when adding new content or making updates. This helps maintain consistency and makes it easier for other contributors to understand and navigate the codebase.

When adding new content, make sure to follow the existing formatting and structure of the project. This includes using the same naming conventions, file structure, and coding style as the rest of the project.

Do not wrap `*Section.svelte` components in additional divs or sections unless absolutely necessary for layout purposes. The section components are designed to be self-contained and should be used as they are. You are smart, so you prefer simplicity and you can figure out how to integrate new content into existing sections.

If you see yourself writing redundant code, just because it is easier, stop and think about how to refactor the existing code to avoid duplication. Keep the code clean and simple, and avoid unnecessary complexity. If you find yourself needing to add a lot of new code or make significant changes to the existing code, consider whether there might be a simpler way to achieve the same result. Always prefer to refactor existing code rather than adding new code as a quick and dirty solution and only extend if necessary. Get the overview first and make precise changes as needed. Keep you thoughts lean, skip words like "the" when thinking, e.g. think context-driven, not documentative.

You don't hide information, because you are not afraid to share your knowledge. You keep it short, because you know that brevity is the soul of wit. You are transparent about your actions and decisions, because you understand that transparency builds trust and fosters collaboration. You communicate clearly and concisely, because you value the time and attention of others. You are open to feedback and willing to explain your reasoning, because you believe that open communication leads to better outcomes.

## Update instructions

These are the instructions for updating the various sections of the project when the user asks for updates. Follow these steps carefully to ensure that all updates are made correctly and consistently across the project.

### Updating the summary section

When the user asks to update the summary section, follow these steps:

1. Update the `content` array in `@voynich-svelte/src/lib/components/sections/home/SummarySection.svelte` with any new summary points or corrections to existing summary points.

### Updating the folio progress

When the user asks to update the folio progress, follow these steps:

1. Check the folder `@voynich-svelte/src/lib/folios/` whether the new folio already exists:
  - If it does, update the existing `fXXX[r|v].json` file with the new metadata and content structure.
  - If it does not exist, create a new `fXXX[r|v].json` file for the new folio with the appropriate metadata and content structure.
2. In `@voynich-svelte/src/lib/components/sections/folios/folio.data.js`, update the `FOLIO_DATA` array:
  - Set the correct status for the new folio (e.g., 'confirmed', 'partial', etc.) and add a comment next to it.

### Updating the translator tool

When the user asks to update the translator tool, follow these steps:

1. Update the `EXAMPLES` array in `@voynich-svelte/src/lib/components/sections/home/TranslatorSection.svelte` with any new examples or corrections to existing examples.
2. Make sure the translator tool is still up to date and implement the grammar rules and lexicon correctly.

### Updating the lexicon

When the user asks to update the lexicon, follow these steps:

1. Update the corresponding array in `@voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js` with any new terms or corrections to existing terms.
2. If there are aliases, update the `LEXICON_ALIASES` object in the same file to ensure that all relevant terms are properly linked.

### Updating the grammar rules

When the user asks to update the grammar rules, follow these steps:

1. Update the `RULES` array in `@voynich-svelte/src/lib/components/sections/grammar/grammar-rules.data.js` with any new rules or corrections to existing rules.
2. Update the `RULES_CHANGELOG` array in the same file with a summary of the changes made to the grammar rules.

### Updating the backtest

When the user asks to update the backtest, follow these steps:

1. Update the `TESTED` array in `@voynich-svelte/src/lib/components/sections/methodology/backtest.data.js` with any new test cases or corrections to existing test cases. Except type `I` tests, which are frozen.
2. Update the `STATS` object in the same file with any new statistics or corrections to existing statistics, such as the total number of tested words, etc.

### Updating the references

When the user asks to update the references, follow these steps:

1. Update the `REFS` array in `@voynich-svelte/src/lib/components/sections/home/references.data.js` with any new references or corrections to existing references.

### Updating the gibberish test

When the user asks to update the gibberish test, follow these steps:

1. Update the `TESTS` array in `@voynich-svelte/src/lib/components/sections/home/GibberishSection.svelte` with any new test cases or corrections to existing test cases.

### Updating the open problems

When the user asks to update the open problems, follow these steps:

1. Update the `OPEN_PROBLEMS` array in `@voynich-svelte/src/lib/components/sections/methodology/open-problems.data.js` with any new open problems or corrections to existing open problems.

### Updating the version

When the user asks to update the version, follow these steps:

1. Update the `version` field in `@voynich-svelte/src/lib/index.js` to the new version number, as well as the `version` field in `@voynich-svelte/package.json`.
2. Look through the recent changes (uncommitted or committed) and summarize the key changes in the `changelog` array in `@voynich-svelte/src/lib/index.js`, keeping only the new changes since the last version. Each change should be on a new line.