import * as binomial from "../binomial.js";

/** Fills in the binomial equation with the real numbers for one bin. */
export class EquationPanel {
  constructor({ onBinChanged }) {
    this.previousButton = document.querySelector("#previous-bin");
    this.nextButton = document.querySelector("#next-bin");
    this.previousButton.addEventListener("click", () => onBinChanged(this.bin - 1));
    this.nextButton.addEventListener("click", () => onBinChanged(this.bin + 1));
  }

  show({ bin, settings, counts }) {
    this.bin = bin;
    this.previousButton.disabled = bin === 0;
    this.nextButton.disabled = bin === settings.rowCount;
    document.querySelector("#selected-bin").textContent = bin;
    document.querySelector("#formula").innerHTML = createFormula(bin, settings);
    document.querySelector("#equation-words").innerHTML = describeBin(bin, settings, counts);
    this.#showAverageAndSpread(settings, counts);
  }

  #showAverageAndSpread({ rowCount, chanceOfRight }, counts) {
    const expected = binomial.getExpectedAverageAndSpread(rowCount, chanceOfRight);
    const actual = binomial.getActualAverageAndSpread(counts);
    const hasBalls = binomial.sum(counts) > 0;
    for (const name of ["average", "spread"]) {
      document.querySelector(`#expected-${name}`).textContent = expected[name].toFixed(1);
      document.querySelector(`#actual-${name}`).textContent = hasBalls
        ? actual[name].toFixed(1)
        : "–";
    }
  }
}

/** The equation twice: first with letters, then with numbers in the same places and colours. */
function createFormula(bin, { rowCount, chanceOfRight }) {
  const chanceOfLeft = formatNumber(1 - chanceOfRight);
  const right = formatNumber(chanceOfRight);
  const paths = binomial.countPathsToBin(rowCount, bin);
  const chance = binomial.getBinChances(rowCount, chanceOfRight)[bin];
  const n = '<var class="n">n</var>';
  const k = '<var class="k">k</var>';
  const p = '<var class="p">p</var>';
  const kValue = `<b class="k">${bin}</b>`;
  const pValue = `<b class="p">${right}</b>`;

  return `
    <p>P(${k}) = C(${n}, ${k}) &times; ${p}<sup>${k}</sup> &times; (1 &minus; ${p})<sup>${n} &minus; ${k}</sup></p>
    <p>P(${kValue}) = <b>${paths}</b> &times; ${pValue}<sup>${kValue}</sup> &times; <b class="p">${chanceOfLeft}</b><sup><b class="n">${rowCount - bin}</b></sup></p>
    <p>P(${kValue}) = <mark>${formatPercent(chance)}</mark></p>`;
}

function describeBin(bin, { rowCount, chanceOfRight, ballCount }, counts) {
  const paths = binomial.countPathsToBin(rowCount, bin);
  const chance = binomial.getBinChances(rowCount, chanceOfRight)[bin];
  const expectedCount = Math.round(chance * ballCount);
  const landedCount = binomial.sum(counts);
  const pathWords = paths === 1 ? "Only 1 path leads" : `${paths} different paths lead`;

  return `${pathWords} to bin ${bin}. Out of ${ballCount} balls, about
    <b>${expectedCount}</b> should land here. So far it has <b>${counts[bin]}</b> of
    ${landedCount}.`;
}

function formatPercent(fraction) {
  const percent = fraction * 100;
  return `${percent.toFixed(percent < 1 ? 2 : 1)}%`;
}

/** Computers add tiny errors to decimals (1 - 0.8 = 0.19999...), so round them away. */
function formatNumber(number) {
  return String(Number(number.toFixed(2)));
}
