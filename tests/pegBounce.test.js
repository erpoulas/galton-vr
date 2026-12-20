import assert from "node:assert/strict";
import { test } from "node:test";
import { BoardLayout } from "../src/boardLayout.js";
import { flipCoin, getBounceVelocity } from "../src/pegBounce.js";

const layout = new BoardLayout(10);

function getSidewaysSpeed({ ballX = 0, goesRight }) {
  return getBounceVelocity({ ballX, pegX: 0, goesRight, layout, random: () => 0.5 }).x;
}

test("a fair coin is right half of the time", () => {
  assert.equal(flipCoin(0.5, () => 0.49), true);
  assert.equal(flipCoin(0.5, () => 0.51), false);
});

test("an unfair coin follows its chance", () => {
  assert.equal(flipCoin(0.7, () => 0.69), true);
  assert.equal(flipCoin(0.2, () => 0.21), false);
});

test("a ball is pushed to the side it picked", () => {
  assert.ok(getSidewaysSpeed({ goesRight: true }) > 0);
  assert.ok(getSidewaysSpeed({ goesRight: false }) < 0);
});

test("a ball that is off-centre is pushed harder to reach the same peg", () => {
  const centred = getSidewaysSpeed({ goesRight: true });
  const tooFarLeft = getSidewaysSpeed({ ballX: -0.02, goesRight: true });
  assert.ok(tooFarLeft > centred);
});
