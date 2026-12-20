// The maths behind the board: where should the balls land if every bounce is a fair coin flip?

/** How many ways there are to choose `chosen` items out of `total`. */
function countCombinations(total, chosen) {
  let combinations = 1;
  for (let i = 1; i <= chosen; i++) {
    combinations = (combinations * (total - chosen + i)) / i;
  }
  return combinations;
}

/**
 * The chance of landing in each bin, from left to right (the binomial distribution).
 * Landing in bin 3 means bouncing right exactly 3 times, in any order.
 */
export function getBinProbabilities(rowCount) {
  const possiblePaths = 2 ** rowCount;
  return Array.from(
    { length: rowCount + 1 },
    (_, bin) => countCombinations(rowCount, bin) / possiblePaths
  );
}

/** How many balls we expect in each bin once `ballCount` balls have landed. */
export function getExpectedCounts(ballCount, rowCount) {
  return getBinProbabilities(rowCount).map((chance) => chance * ballCount);
}
