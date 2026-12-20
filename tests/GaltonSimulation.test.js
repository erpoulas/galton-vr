import assert from "node:assert/strict";
import { test } from "node:test";
import { getBinProbabilities } from "../src/bellCurve.js";
import * as layout from "../src/boardLayout.js";
import { GaltonSimulation, STEP_SECONDS } from "../src/GaltonSimulation.js";

const SECONDS_BETWEEN_BALLS = 0.15;
const SECONDS_TO_SETTLE = 8;

/** Random numbers that come out the same every time, so a failing test can be repeated. */
function createSeededRandom(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    return seed / 2 ** 32;
  };
}

function runSteps(simulation, seconds) {
  for (let i = 0; i < seconds / STEP_SECONDS; i++) simulation.step();
}

function dropBallsAndWait(ballCount, seed) {
  const simulation = new GaltonSimulation(createSeededRandom(seed));
  for (let i = 0; i < ballCount; i++) {
    simulation.dropBall();
    runSteps(simulation, SECONDS_BETWEEN_BALLS);
  }
  runSteps(simulation, SECONDS_TO_SETTLE);
  return simulation;
}

function sum(numbers) {
  return numbers.reduce((total, number) => total + number, 0);
}

/** The average bin, and how far balls typically land from it. */
function getMeanAndSpread(counts) {
  const total = sum(counts);
  const mean = sum(counts.map((count, bin) => count * bin)) / total;
  const variance = sum(counts.map((count, bin) => count * (bin - mean) ** 2)) / total;
  return { mean, spread: Math.sqrt(variance) };
}

test("a full board forms a bell curve, with every ball in a bin", () => {
  const combinedCounts = new Array(layout.BIN_COUNT).fill(0);

  for (const seed of [1, 2, 3]) {
    const counts = dropBallsAndWait(layout.MAX_BALLS, seed).countBallsInBins();
    assert.equal(sum(counts), layout.MAX_BALLS, "a ball got stuck or escaped");
    counts.forEach((count, bin) => (combinedCounts[bin] += count));
  }

  const actual = getMeanAndSpread(combinedCounts);
  const ideal = getMeanAndSpread(getBinProbabilities(layout.PEG_ROWS));
  assert.ok(Math.abs(actual.mean - ideal.mean) < 0.25, "the curve leans to one side");
  assert.ok(Math.abs(actual.spread / ideal.spread - 1) < 0.15, "the curve is too wide or narrow");
});

test("the fullest bin is about as tall as the drawn curve expects", () => {
  const simulation = dropBallsAndWait(layout.MAX_BALLS, 4);
  const counts = simulation.countBallsInBins();
  const fullestBin = counts.indexOf(Math.max(...counts));
  const heights = simulation
    .getBallPositions()
    .filter(({ x }) => layout.getBinIndexAt(x) === fullestBin)
    .map(({ y }) => y + layout.BALL_RADIUS);

  const actualHeight = Math.max(...heights);
  const expectedHeight = counts[fullestBin] * layout.STACK_HEIGHT_PER_BALL;
  assert.ok(Math.abs(actualHeight / expectedHeight - 1) < 0.15);
  assert.ok(actualHeight < layout.BIN_HEIGHT, "the bin overflowed");
});

test("the board stops accepting balls when it is full", () => {
  const simulation = new GaltonSimulation();
  for (let i = 0; i < layout.MAX_BALLS + 5; i++) simulation.dropBall();
  assert.equal(simulation.balls.length, layout.MAX_BALLS);
  assert.ok(simulation.isFull);
});

test("reset clears the board", () => {
  const simulation = dropBallsAndWait(5, 1);
  assert.equal(sum(simulation.countBallsInBins()), 5);
  simulation.reset();
  assert.equal(sum(simulation.countBallsInBins()), 0);
  assert.equal(simulation.balls.length, 0);
});
