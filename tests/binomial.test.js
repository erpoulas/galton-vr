import assert from "node:assert/strict";
import { test } from "node:test";
import * as binomial from "../src/binomial.js";

function assertClose(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
}

test("three coin flips can come out 1, 3, 3 and 1 ways", () => {
  const paths = [0, 1, 2, 3].map((bin) => binomial.countPathsToBin(3, bin));
  assert.deepEqual(paths, [1, 3, 3, 1]);
});

test("252 paths lead to the middle of a 10-row board", () => {
  assert.equal(binomial.countPathsToBin(10, 5), 252);
});

test("the chances of all the bins add up to 1, even with an unfair coin", () => {
  for (const chanceOfRight of [0.2, 0.5, 0.8]) {
    assertClose(binomial.sum(binomial.getBinChances(12, chanceOfRight)), 1);
  }
});

test("an unfair coin moves the most likely bin to one side", () => {
  const chances = binomial.getBinChances(10, 0.7);
  assert.equal(chances.indexOf(Math.max(...chances)), 7);
});

test("the average and spread follow the textbook formulas", () => {
  const { average, spread } = binomial.getExpectedAverageAndSpread(10, 0.5);
  assertClose(average, 5);
  assertClose(spread, Math.sqrt(2.5));
});

test("the measured average and spread come from the balls", () => {
  assert.deepEqual(binomial.getActualAverageAndSpread([0, 1, 0, 1]), { average: 2, spread: 1 });
  assert.deepEqual(binomial.getActualAverageAndSpread([0, 0]), { average: 0, spread: 0 });
});

test("the match score goes from 0 to 1", () => {
  assertClose(binomial.getMatchScore([1, 2, 1], [0.25, 0.5, 0.25]), 1);
  assertClose(binomial.getMatchScore([4, 0, 0], [0.25, 0.5, 0.25]), 0.25);
  assert.equal(binomial.getMatchScore([0, 0, 0], [0.25, 0.5, 0.25]), 0);
});
