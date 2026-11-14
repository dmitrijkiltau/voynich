# Position-aware, reversible encoding procedure: frozen test design (test 2)

**Design hash (SHA-256 of `frozen/design.json`):** `c9ac93ad736caa1a95a1aecc2542de1780b6d8906795d236bff6117342dda853`

**Status:** measured once on 2026-11-14 (`result.json`). Rule A against Naibbe: **worse** (farther on H1, H2, positional binding, Zipf α and mean length; closer on hapax share). Rule B: **FAIL** (1 of 6 metrics within the worst Naibbe seed distance). Against Markov-2: farther on all six. Means: H1 3.855, H2 2.949, positional binding 0.295, α 0.855, hapax 0.605, mean length 8.02. The prediction in section 5 held (H2 and positional binding moved by less than 0.1; H2 went up, not down). Descriptive parse share: Voynich types 46.3 %, Markov-2 44.3 %; decoded forms attested in the pool 0.2 % for both. The design below is unchanged. Before the measurement: none of the six metrics was computed on the encoded text before freezing. `run_test.py` aborts if the design, codebooks, plaintext, `hebcode.py`, `hebcode2.py`, `metrics.py`, the control runs, the consensus file or test 1's `run_test.py` change, and it runs only once (`result.json` is the lock).

**Designed after test 1.** The result of test 1 (`../reversible_code_test/`, verdict worse than Naibbe) was known when this design was made. The test is pre-registered but not independent of it. Test 1 stays in the register unchanged.

## 1. Question

Test 1 gave the Hebrew model a complete, reversible *letter* code and it failed (H2 2.86 bit, positional binding 0.31, mean length 8.2). The model, however, also claims positional morphology: prefixes at the word start (`qo-`, `l-`, `d-`, `y-` …) and a suffix at the word end (`-aiin`). Does a reversible code that includes these documented affixes reproduce the manuscript's six metrics better than the Naibbe cipher and the other controls?

## 2. The procedure

**Base.** Vowel tokens and medial consonant tokens are exactly the codebook of test 1 (`../reversible_code_test/frozen/codebook.json`, hash pinned). Nothing there is changed.

**Affix tokens.** Taken from the model snapshot `voynich_model_snapshot_9.15.0.json`: prefix and suffix entries flagged documented and mechanical, in table order. Excluded: `sh-/she-` (not mechanical), suffixes with a vowel helper (`-ody`, `-aly`, `-ary`, `-edy`; the Hebrew column carries a `+`). The table's `c-`/`k-` pair is split by dagesh (`c-` = kaf with dagesh), `op-`/`of-` by pe with or without dagesh. A prefix token stands for a fixed list of letter units at the word start, a suffix token for one at the word end:

| Prefix | Hebrew units | Suffix | Hebrew units |
|---|---|---|---|
| `op` | ע+patach, פּ+segol | `dy` | ד+hiriq, י |
| `of` | ע+patach, פ+segol | `dam` | ד+qamats, מ |
| `d` | ד+shva | `dal` | ד+patach, ל |
| `qo` | ו+shva | `aiin` | ע+patach, י+hiriq, נ |
| `o` | ע+patach | `t` | ת+qamats, מ |
| `l` | ל+shva | | |
| `ol` | ע+patach, ל | | |
| `k` / `c` | כ+shva / כּ+shva | | |
| `p` | פּ+shva | | |
| `y` | י+shva | | |
| `t` | ת+qamats | | |

Rule R2 of the model (word-initial `o` is ayin) is covered by the prefix `o-`.

**Position variants.** Every consonant token also exists in four positional classes: initial, medial, final, solo (one plain unit only), each in a bare and a vowelled form. All variants start on the medial string of test 1.

**Resolution of collisions.** The table gives most affixes the same string as a letter sequence at the word edge (`qo` = vav+shva, but also qof+holam; `y` = yod+shva, but also a bare yod; `dam` = qamats-dalet-mem, but also patach-dalet-mem). Reversibility forbids both readings. The fixed rule: **the affix wins and the letter variant at that position gives way.**

1. Start with every affix at its table string and every variant at its medial string.
2. While some EVA string has two parses (exact test: product automaton of the token grammar), take the tokens on the diverging parses: if a consonant variant is among them, move it, the least frequent consonant first, to the next unused escape string; otherwise drop the latest affix on the diverging parses.
3. Escape strings are length 2, then 3, in alphabetical order, built from vowel glyphs only: word-start variants begin with `a`, `e` or `i` (no prefix begins with those), word-end variants with `e`, `i` or `o` (the suffix `aiin` begins with `a`).
4. After convergence, every moved variant that stays unambiguous on its medial string is put back, last move first.

**Result.**
- **Admitted affixes (12 of 17):** `op of d qo l ol k c p t y` and `-aiin`, each at its table string.
- **Dropped (5):** `o-` (collides with `ol-` and `op-` followed by a bare lamed or pe), and the suffixes `-dy`, `-dam`, `-dal`, `-t` (each collides with a letter sequence that cannot be moved without moving medial tokens, which are fixed).
- **Displaced variants (18):** bare initial and solo yod, lamed, tav, dalet, kaf, pe and chet; vowelled initial and solo chet and qof (`ch` = het collides with `c-` + he, `qo` with qof + holam). Their strings are listed in `frozen/codebook2.json`.
- **Use in the plaintext:** upper bound of affix matches in the 40,000 pool words: `qo` 3,201, `l` 986, `y` 763, `ol` 581, `c` 177, `p` 100, `t` 77, `d` 28, `k` 18, `-aiin` 3, `op`/`of` 0. About a sixth of the words carry a prefix.

**Reversibility, shown twice.** (1) The exact ambiguity test above accepted the final code: no EVA string has two accepting parses, for any string, not only the corpus. (2) Round trip `decode(encode(w)) = N(w)` on all 40,000 pool words: no ambiguous and no wrongly decoded string. The plaintext normal form N is the one of test 1.

The test is deterministic (verified across hash seeds).

## 3. Plaintext, sampling, controls

Identical to test 1: first 40,000 WLC words of Genesis, Exodus and Leviticus (same file, same hash), 34,000-word random samples for seeds 0 to 9, the same Voynich reference and the same stored Naibbe-Latin runs from `naibbe_cipher_test/results.json`, the same Markov-2 control (generator and parser imported from test 1's `run_test.py`, hash pinned).

## 4. Decision rules (fixed in advance)

- **Rule A, as in test 1** (decisive for the register): per metric closer/farther/tied against the 10 Naibbe-Latin seeds; **worse** = farther on ≥ 4 of 6 and closer on ≤ 1; **better** = closer on ≥ 4 and farther on ≤ 1; otherwise **equivalent**. Markov-2 is evaluated with the same rule and reported, not decisive.
- **Rule B, absolute, added after test 1:** a metric passes if the largest seed distance |value − Voynich| of the code is at most the largest seed distance of the Naibbe-Latin runs on that metric. **PASS** if ≥ 5 of 6 metrics pass, otherwise **FAIL**. Rule B was added because Naibbe lies within 0.01 of the manuscript on H1 and positional binding, so rule A cannot return "better" for any word-wise code. It is chosen after seeing test 1 and is reported next to rule A, not instead of it.

**Consequences, in advance.** Register verdict follows rule A (worse → "against", equivalent → "undecided", better → "for"); rule B is stated in the result text. A result of "worse" and "FAIL" closes the question for word-wise reversible codes built from the model's own tables.

## 5. Prediction (recorded before measurement)

Expected: rule A **worse**, rule B **FAIL** with at most 2 of 6 metrics passing.

- **Zipf α and hapax share are unchanged** from test 1 (α about 0.855, hapax about 0.605). They are invariants of any word-wise uniquely decodable code. Both are practically decided before measurement.
- **H1, H2, positional binding, mean length** should move only slightly. About a sixth of the words carry a prefix, which shortens them and binds a few glyphs to the word start, but the other five sixths are coded as in test 1 (mean length 8.2, H2 2.86, positional binding 0.31). A change of more than about 0.1 bit in H2 or 0.1 in positional binding would be a surprise.

If the result contradicts this, that is the finding. A changed codebook is a new test.

## 6. Descriptive, no decision

As in test 1: share of Voynich types and tokens that parse as a valid code word with exactly one decomposition, and of those the share whose decoded Hebrew form occurs in the pool; the same for Markov-2 words (seed 0) and for the encoded pool.

## 7. Limits (stated in advance)

- **The conflict resolution is one rule among several.** "Affix wins" is the reading that gives the model's positional claims the best chance. The opposite ("letter wins") would admit almost no affix and be close to test 1.
- **Medial tokens are fixed.** Suffixes that collide with medial letter sequences are dropped rather than forcing a change to the medial code (that would be a different test).
- **The variant repair is coarse.** A vowelled initial qof or chet moves to an escape string in all vowels, although only qof + holam and chet + he collide. The refinement would need more token classes and is not done.
- **Affix use is limited.** About 15 % of the words in a biblical plaintext start with one of these prefixes; the manuscript's word structure may rely on them more.
- **Everything else from test 1 holds:** word-wise coding, biblical vocalized Hebrew, random-sample Voynich reference, lexicon entries not part of the test.

## 8. Procedure

```bash
cd scripts/hypothesis_tests/reversible_code_test_2
python3 run_test.py --verify-only   # checks the hashes, measures nothing
python3 run_test.py                 # the only measurement, writes result.json
```

`freeze.py` produced the codebook and design from test 1's frozen package. Do not run `run_test.py` again after the measurement: a second run aborts.
