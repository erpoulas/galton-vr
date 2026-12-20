import assert from "node:assert/strict";
import { test } from "node:test";
import { getPegBounceVelocity } from "../src/pegBounce.js";

test("a low coin flip goes left and a high one goes right", () => {
  assert.ok(getPegBounceVelocity(0, 0, () => 0.2).x < 0);
  assert.ok(getPegBounceVelocity(0, 0, () => 0.8).x > 0);
});

test("a ball that is off-centre is pushed harder to reach the same peg", () => {
  const centred = getPegBounceVelocity(0, 0, () => 0.8).x;
  const tooFarLeft = getPegBounceVelocity(-0.02, 0, () => 0.8).x;
  assert.ok(tooFarLeft > centred);
});
