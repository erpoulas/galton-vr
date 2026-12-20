// The maths behind the board: the binomial distribution.
// n = how many rows of pegs (coin flips), p = the chance of going right at each peg,
// k = how many times a ball went right, which is also the number of the bin it lands in.

/** How many different paths lead to a bin: the number of ways to choose k flips out of n. */
export function countPathsToBin(rowCount, bin) {
  let paths = 1;
  for (let i = 1; i <= bin; i++) {
    paths = (paths * (rowCount - bin + i)) / i;
  }
  return paths;
}

/** The chance of taking one particular path to a bin: p^k (1-p)^(n-k). */
export function getChanceOfOnePath(rowCount, chanceOfRight, bin) {
  return chanceOfRight ** bin * (1 - chanceOfRight) ** (rowCount - bin);
}

/** The chance of landing in each bin, from left to right. */
export function getBinChances(rowCount, chanceOfRight) {
  return Array.from(
    { length: rowCount + 1 },
    (_, bin) =>
      countPathsToBin(rowCount, bin) * getChanceOfOnePath(rowCount, chanceOfRight, bin)
  );
}

/** Where the curve is centred, and how far from there balls typically land. */
export function getExpectedAverageAndSpread(rowCount, chanceOfRight) {
  return {
    average: rowCount * chanceOfRight,
    spread: Math.sqrt(rowCount * chanceOfRight * (1 - chanceOfRight)),
  };
}

/** The same two numbers, measured from the balls that really landed. */
export function getActualAverageAndSpread(counts) {
  const total = sum(counts);
  if (total === 0) return { average: 0, spread: 0 };

  const average = sum(counts.map((count, bin) => count * bin)) / total;
  const variance = sum(counts.map((count, bin) => count * (bin - average) ** 2)) / total;
  return { average, spread: Math.sqrt(variance) };
}

/**
 * How well the balls match the maths, from 0 (not at all) to 1 (perfectly).
 * It is the share of balls that landed where the maths says they should.
 */
export function getMatchScore(counts, binChances) {
  const total = sum(counts);
  if (total === 0) return 0;
  return sum(counts.map((count, bin) => Math.min(count / total, binChances[bin])));
}

export function sum(numbers) {
  return numbers.reduce((total, number) => total + number, 0);
}
