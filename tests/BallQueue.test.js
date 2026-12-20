import assert from "node:assert/strict";
import { test } from "node:test";
import { BallQueue } from "../src/BallQueue.js";

test("balls are released one at a time, with a pause in between", () => {
  const queue = new BallQueue(0.5);
  queue.add(2);
  assert.equal(queue.releaseIfReady(0.1), true);
  assert.equal(queue.releaseIfReady(0.1), false);
  assert.equal(queue.releaseIfReady(0.5), true);
  assert.equal(queue.releaseIfReady(0.5), false);
});

test("an empty queue releases nothing", () => {
  assert.equal(new BallQueue(0.5).releaseIfReady(10), false);
});

test("clearing the queue cancels the waiting balls", () => {
  const queue = new BallQueue(0.5);
  queue.add(5);
  queue.clear();
  assert.equal(queue.waitingCount, 0);
  assert.equal(queue.releaseIfReady(1), false);
});
