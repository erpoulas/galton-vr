import assert from "node:assert/strict";
import { test } from "node:test";
import { getBinProbabilities, getExpectedCounts } from "../src/bellCurve.js";

test("two rows give the familiar 1-2-1 split", () => {
  assert.deepEqual(getBinProbabilities(2), [0.25, 0.5, 0.25]);
});

test("the chances of all the bins add up to 1", () => {
  const total = getBinProbabilities(10).reduce((sum, chance) => sum + chance, 0);
  assert.ok(Math.abs(total - 1) < 1e-12);
});

test("the expected counts add up to the number of balls", () => {
  assert.deepEqual(getExpectedCounts(8, 3), [1, 3, 3, 1]);
});
