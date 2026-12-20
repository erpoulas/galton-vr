import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { BoardInput } from "../src/BoardInput.js";
import { Lever } from "../src/drawing/Lever.js";

globalThis.window = new EventTarget();

/** A board at the same place as in the real scene, with a stand-in for a VR controller. */
function setUpHand(position) {
  const board = new THREE.Group();
  board.position.set(0, 0.46, -2.2);
  const lever = new Lever();
  board.add(lever.group);
  board.updateMatrixWorld(true);

  const calls = [];
  const input = new BoardInput({
    stage: { renderer: { domElement: new EventTarget() } },
    board,
    lever,
    onLeverMoved: (isPulled) => calls.push(isPulled ? "pull" : "let go"),
    onBoardClicked: ({ x, y }) => calls.push(`board ${x.toFixed(1)}, ${y.toFixed(1)}`),
  });

  const hand = new THREE.Group(); // points straight ahead, like a controller held level
  hand.position.set(...position);
  hand.updateMatrixWorld(true);
  input.addController(hand);
  return { hand, calls };
}

test("a hand next to the lever pulls it until the trigger is let go", () => {
  const { hand, calls } = setUpHand([1.5, 1.6, -2.0]);
  hand.dispatchEvent({ type: "selectstart" });
  hand.dispatchEvent({ type: "selectend" });
  assert.deepEqual(calls, ["pull", "let go"]);
});

test("the lever can also be pulled by pointing at it from far away", () => {
  const { hand, calls } = setUpHand([1.5, 1.3, 0]);
  hand.dispatchEvent({ type: "selectstart" });
  assert.deepEqual(calls, ["pull"]);
});

test("pointing at the board picks the spot straight ahead", () => {
  const { hand, calls } = setUpHand([0.5, 0.96, 0]);
  hand.dispatchEvent({ type: "selectstart" });
  assert.deepEqual(calls, ["board 0.5, 0.5"]);
});
