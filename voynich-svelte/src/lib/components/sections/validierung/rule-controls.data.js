/**
 * Control run for the automatically derived rule evidence (OP15): per rule, the share of eligible
 * folios (R52a: of star labels) that show the trigger, in the manuscript against order-2 glyph
 * Markov text with the same structure, trained per Currier class (20 runs, seed 42). Frozen output
 * of scripts/audit_tools/rule_controls.py on the workfiles of API 9.14.0; rerun the script and paste
 * its `--json` output when the corpus changes.
 *
 * verdict: `evidence` = the manuscript shows the pattern at least 5 percentage points more often
 * than the control mean and above every control run; `against` = at least 5 points less and below
 * every run; `description` = inside the control range or closer than 5 points. Only `evidence`
 * counts as support for the rule's pattern; the others are a tally of what the text contains.
 *
 * Not covered: R8 (needs the Hebrew glosses), R41 (prefix-chain checker, a model rule), R43
 * (derived from the folio count), R14, R38 and R60 (read from the image annotations, not the text).
 */

/** @typedef {'evidence' | 'against' | 'description'} ControlVerdict */
/** @typedef {{ unit: 'folios' | 'folios-A' | 'folios-B' | 'star-labels', manuscript: number, control: number, lo: number, hi: number, verdict: ControlVerdict }} ControlStat */

export const RULE_CONTROL_RUN = { seeds: 20, seed: 42, minPoints: 5, controls: 'order-2 glyph Markov per Currier class' };

/** @type {Record<string, ControlStat[]>} */
export const RULE_CONTROLS = {
  R1: [
    { unit: 'folios-B', manuscript: 1.000, control: 1.000, lo: 1.000, hi: 1.000, verdict: 'description' },
    { unit: 'folios-A', manuscript: 0.009, control: 0.000, lo: 0.000, hi: 0.009, verdict: 'description' },
  ],
  R2: [
    { unit: 'folios', manuscript: 1.000, control: 0.999, lo: 0.996, hi: 1.000, verdict: 'description' },
  ],
  R6: [
    { unit: 'folios-B', manuscript: 0.179, control: 0.389, lo: 0.321, hi: 0.488, verdict: 'against' },
  ],
  R7: [
    { unit: 'folios', manuscript: 0.447, control: 0.409, lo: 0.363, hi: 0.447, verdict: 'description' },
  ],
  R9: [
    { unit: 'folios', manuscript: 0.164, control: 0.215, lo: 0.177, hi: 0.248, verdict: 'against' },
  ],
  R10: [
    { unit: 'folios-B', manuscript: 0.024, control: 0.002, lo: 0.000, hi: 0.012, verdict: 'description' },
  ],
  R11: [
    { unit: 'folios', manuscript: 1.000, control: 1.000, lo: 1.000, hi: 1.000, verdict: 'description' },
  ],
  R15: [
    { unit: 'folios', manuscript: 0.920, control: 0.803, lo: 0.761, hi: 0.850, verdict: 'evidence' },
  ],
  R17: [
    { unit: 'folios', manuscript: 0.469, control: 0.470, lo: 0.416, hi: 0.522, verdict: 'description' },
  ],
  R19: [
    { unit: 'folios', manuscript: 0.717, control: 0.460, lo: 0.412, hi: 0.504, verdict: 'evidence' },
  ],
  R24: [
    { unit: 'folios', manuscript: 0.009, control: 0.000, lo: 0.000, hi: 0.000, verdict: 'description' },
  ],
  R34: [
    { unit: 'folios-A', manuscript: 0.018, control: 0.036, lo: 0.009, hi: 0.053, verdict: 'description' },
  ],
  R52a: [
    { unit: 'star-labels', manuscript: 0.493, control: 0.398, lo: 0.356, hi: 0.450, verdict: 'evidence' },
  ],
  R58: [
    { unit: 'folios', manuscript: 0.044, control: 0.037, lo: 0.018, hi: 0.066, verdict: 'description' },
  ],
};

/**
 * Overall verdict of a rule: `evidence` only when every statistic separates, `against` when any
 * statistic is below the control, otherwise `description`.
 * @param {ControlStat[]} stats
 * @returns {ControlVerdict}
 */
export function controlVerdict(stats) {
  if (stats.some((s) => s.verdict === 'against')) return 'against';
  return stats.every((s) => s.verdict === 'evidence') ? 'evidence' : 'description';
}
