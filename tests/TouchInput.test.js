import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { TouchInput } from "../src/TouchInput.js";

globalThis.window = new EventTarget();

/** Something to use, 2 metres in front of where the hands start, that writes down what happens. */
function createTouchable(name, { x = 0, z = -2, isHeld }, calls) {
  const hitArea = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.1), new THREE.MeshBasicMaterial());
  hitArea.position.set(x, 0, z);
  hitArea.updateMatrixWorld(true);
  const write = (action) => () => calls.push(`${action} ${name}`);
  return isHeld
    ? { hitArea, press: write("press"), drag: write("drag"), release: write("release") }
    : { hitArea, click: write("click") };
}

/** A stand-in for a VR controller that points straight ahead. */
function setUpHand(position, createTouchables) {
  const calls = [];
  const input = new TouchInput({
    canvas: new EventTarget(),
    camera: new THREE.PerspectiveCamera(),
    touchables: createTouchables(calls),
    onHoldingChanged: () => {},
  });
  const hand = new THREE.Group();
  hand.position.set(...position);
  hand.updateMatrixWorld(true);
  input.addHand(hand);
  return { input, hand, calls };
}

test("a hand holds the lever until the trigger is let go", () => {
  const { input, hand, calls } = setUpHand([0, 0, 0], (calls) => [
    createTouchable("lever", { isHeld: true }, calls),
  ]);
  hand.dispatchEvent({ type: "selectstart" });
  input.updateHands();
  hand.dispatchEvent({ type: "selectend" });
  input.updateHands();
  assert.deepEqual(calls, ["press lever", "drag lever", "release lever"]);
});

test("a hand can grab something next to it without pointing at it", () => {
  const { hand, calls } = setUpHand([0.3, 0, -2], (calls) => [
    createTouchable("lever", { isHeld: true }, calls),
  ]);
  hand.dispatchEvent({ type: "selectstart" });
  assert.deepEqual(calls, ["press lever"]);
});

test("only the closest thing is used, so nothing is pressed through the board", () => {
  const { hand, calls } = setUpHand([0, 0, 0], (calls) => [
    createTouchable("blackboard", { z: -3 }, calls),
    createTouchable("board", { z: -2 }, calls),
  ]);
  hand.dispatchEvent({ type: "selectstart" });
  assert.deepEqual(calls, ["click board"]);
});

test("pointing at nothing does nothing", () => {
  const { hand, calls } = setUpHand([2, 0, 0], (calls) => [createTouchable("board", {}, calls)]);
  hand.dispatchEvent({ type: "selectstart" });
  hand.dispatchEvent({ type: "selectend" });
  assert.deepEqual(calls, []);
});
