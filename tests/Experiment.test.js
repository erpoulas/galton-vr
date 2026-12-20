import assert from "node:assert/strict";
import { test } from "node:test";
import { Experiment } from "../src/Experiment.js";
import { DEFAULT_SETTINGS } from "../src/settings.js";

const FRAME_SECONDS = 1 / 60;

function runFor(experiment, seconds) {
  for (let i = 0; i < seconds / FRAME_SECONDS; i++) experiment.advance(FRAME_SECONDS);
}

test("only the balls that were asked for are dropped", () => {
  const experiment = new Experiment({ ...DEFAULT_SETTINGS, ballCount: 20 });
  experiment.requestBalls(5);
  runFor(experiment, 8);
  assert.equal(experiment.landedCount, 5);
  assert.equal(experiment.availableCount, 15);
});

test("asking for too many balls drops the ones that are left", () => {
  const experiment = new Experiment({ ...DEFAULT_SETTINGS, ballCount: 20 });
  experiment.requestBalls(500);
  assert.equal(experiment.availableCount, 0);
  runFor(experiment, 12);
  assert.equal(experiment.landedCount, 20);
});

test("changing a setting starts a fresh board", () => {
  const experiment = new Experiment({ ...DEFAULT_SETTINGS, ballCount: 20 });
  experiment.requestBalls(5);
  runFor(experiment, 8);
  experiment.changeSettings({ rowCount: 6 });
  assert.equal(experiment.landedCount, 0);
  assert.equal(experiment.counts.length, 7);
  assert.equal(experiment.settings.ballCount, 20);
});

test("growing stops at 10, 50, 100 and 300 balls and saves each result", () => {
  const experiment = new Experiment(DEFAULT_SETTINGS);
  experiment.speed = 4;
  experiment.startGrowing();
  runFor(experiment, 45);
  const savedTotals = experiment.snapshots.map(({ counts }) => counts.reduce((a, b) => a + b));
  assert.deepEqual(savedTotals, [10, 50, 100, 300]);
  assert.equal(experiment.isGrowing, false);
});

test("balls pour out while the lever is pulled, and stop when it is let go", () => {
  const experiment = new Experiment({ ...DEFAULT_SETTINGS, ballCount: 50 });
  experiment.moveLever(true);
  runFor(experiment, 1);
  experiment.moveLever(false);
  const pouredCount = 50 - experiment.availableCount;
  assert.ok(pouredCount >= 6 && pouredCount <= 10, `${pouredCount} balls came out`);
  runFor(experiment, 6);
  assert.equal(experiment.landedCount, pouredCount);
});

test("pulling the lever when every ball is down starts over", () => {
  const experiment = new Experiment({ ...DEFAULT_SETTINGS, ballCount: 10 });
  experiment.requestBalls(10);
  runFor(experiment, 10);
  assert.equal(experiment.landedCount, 10);
  experiment.moveLever(true);
  assert.equal(experiment.landedCount, 0);
  assert.equal(experiment.availableCount, 9);
});
