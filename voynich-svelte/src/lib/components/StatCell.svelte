<script>
  /** @type {{ value: string|number, label: string, valueClass?: string }} */
  let { value, label, valueClass = '' } = $props();
</script>

<div class="stat-cell">
  <span class="sc-n {valueClass}">{value}</span>
  <span class="lbl-2xs sc-l">{label}</span>
</div>

<style>
  .stat-cell {
    display: grid;
    place-content: center;
    text-align: center;
    padding: .5rem .75rem;
    border: 1px solid var(--parch-dk);
    background: color-mix(in srgb, var(--cell-bg, var(--parch-l)) 40%, transparent);
  }

  .sc-n {
    display: block;
    font-family: var(--cell-num-font, var(--font-mono));
    font-size: var(--cell-num-size, var(--text-xl));
    font-weight: var(--cell-num-weight, 700);
    color: var(--cell-num-color, var(--red));
    line-height: var(--cell-num-lh, initial);
    margin-top: .1rem;

    &.sc-fail { color: var(--red); }
    &.sc-ok   { color: var(--green); }
    &.sc-warn { color: var(--gold); }
  }

  .sc-l {
    display: block;
    letter-spacing: .08em;
    margin-top: .1rem;
  }
</style>
