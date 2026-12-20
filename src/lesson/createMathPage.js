import * as binomial from "../binomial.js";
import { CHALK } from "../blackboard/chalk.js";

// Each letter has its own colour, and its number gets the same one.
const n = { text: "n", color: CHALK.orange };
const k = { text: "k", color: CHALK.blue };
const p = { text: "p", color: CHALK.green };

/** The binomial equation, filled in with the real numbers for one bin. */
export function createMathPage({ experiment: { settings, counts }, selectedBin, actions }) {
  return {
    blocks: [
      {
        type: "buttons",
        buttons: [
          createBinButton("previous-bin", "<", "Bin to the left", selectedBin - 1),
          { label: `Bin ${selectedBin}` },
          createBinButton("next-bin", ">", "Bin to the right", selectedBin + 1),
        ],
      },
      ...createEquation(selectedBin, settings).map((text) => ({ type: "text", text })),
      { type: "text", text: describeBin(selectedBin, settings, counts) },
      { type: "text", isSmall: true, text: [n, { text: " rows of pegs" }] },
      { type: "text", isSmall: true, text: [k, { text: " times it went right, so also the bin" }] },
      { type: "text", isSmall: true, text: [p, { text: " chance of going right at a peg" }] },
      {
        type: "text",
        isSmall: true,
        text: [{ text: "C(" }, n, { text: ", " }, k, { text: ") paths that lead to the bin" }],
      },
    ],
  };

  function createBinButton(id, label, name, bin) {
    const isDisabled = bin < 0 || bin > settings.rowCount;
    return { id, label, name, isDisabled, onPress: () => actions.selectBin(bin) };
  }
}

/** The equation three times: with letters, with numbers in the same places, and solved. */
function createEquation(bin, { rowCount, chanceOfRight }) {
  const paths = binomial.countPathsToBin(rowCount, bin);
  const chance = binomial.getBinChances(rowCount, chanceOfRight)[bin];
  const binNumber = { ...k, text: String(bin) };
  const right = { ...p, text: formatNumber(chanceOfRight) };
  const left = { ...p, text: formatNumber(1 - chanceOfRight) };
  const leftCount = { ...n, text: String(rowCount - bin) };

  return [
    [
      { text: "P(" }, k, { text: ") = C(" }, n, { text: ", " }, k, { text: ") × " }, p, raise(k),
      { text: " × (1 − " }, p, { text: ")" }, raise(n), raise({ text: "−" }), raise(k),
    ],
    [
      { text: "P(" }, binNumber, { text: `) = ${paths} × ` }, right, raise(binNumber),
      { text: " × " }, left, raise(leftCount),
    ],
    [{ text: "P(" }, binNumber, { text: ") = " }, { text: formatPercent(chance), color: CHALK.yellow }],
  ];
}

function describeBin(bin, { rowCount, chanceOfRight, ballCount }, counts) {
  const paths = binomial.countPathsToBin(rowCount, bin);
  const chance = binomial.getBinChances(rowCount, chanceOfRight)[bin];
  const expectedCount = Math.round(chance * ballCount);
  const landedCount = binomial.sum(counts);
  const pathWords = paths === 1 ? "Only 1 path leads" : `${paths} different paths lead`;

  return `${pathWords} to bin ${bin}. Out of ${ballCount} balls, about *${expectedCount}* should
    land here. So far it has *${counts[bin]}* of ${landedCount}.`;
}

function raise(run) {
  return { ...run, isRaised: true };
}

function formatPercent(fraction) {
  const percent = fraction * 100;
  return `${percent.toFixed(percent < 1 ? 2 : 1)}%`;
}

/** Computers add tiny errors to decimals (1 - 0.8 = 0.19999...), so round them away. */
function formatNumber(number) {
  return String(Number(number.toFixed(2)));
}
