import assert from "node:assert/strict";
import { test } from "node:test";
import { getBinProbabilities } from "../src/bellCurve.js";
import * as layout from "../src/boardLayout.js";
import { GaltonSimulation, STEP_SECONDS } from "../src/GaltonSimulation.js";

const SECONDS_BETWEEN_BALLS = 0.14;
const SECONDS_TO_FILL_FUNNEL = 1;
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

function releaseBallsAndWait(ballCount, seed) {
  const simulation = new GaltonSimulation(createSeededRandom(seed));
  runSteps(simulation, SECONDS_TO_FILL_FUNNEL);
  for (let i = 0; i < ballCount; i++) {
    simulation.releaseBall();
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
    const counts = releaseBallsAndWait(layout.BALL_COUNT, seed).countBallsInBins();
    assert.equal(sum(counts), layout.BALL_COUNT, "a ball got stuck or escaped");
    counts.forEach((count, bin) => (combinedCounts[bin] += count));
  }

  const actual = getMeanAndSpread(combinedCounts);
  const ideal = getMeanAndSpread(getBinProbabilities(layout.PEG_ROWS));
  assert.ok(Math.abs(actual.mean - ideal.mean) < 0.25, "the curve leans to one side");
  assert.ok(Math.abs(actual.spread / ideal.spread - 1) < 0.15, "the curve is too wide or narrow");
});

test("the fullest bin is about as tall as the drawn curve expects", () => {
  const simulation = releaseBallsAndWait(layout.BALL_COUNT, 4);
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

test("every ball waits in the funnel until it is released", () => {
  const simulation = releaseBallsAndWait(0, 1);
  assert.equal(simulation.waitingCount, layout.BALL_COUNT);
  for (const { x, y } of simulation.getBallPositions()) {
    assert.ok(y > layout.FUNNEL_OPENING_Y && y < layout.BOARD_HEIGHT, "a ball left the funnel");
    assert.ok(Math.abs(x) < layout.BOARD_HALF_WIDTH, "a ball went through the side");
  }
});

test("released balls leave from the funnel's opening", () => {
  const simulation = releaseBallsAndWait(0, 1);
  for (let i = 0; i < layout.BALL_COUNT; i++) {
    const waitingBefore = simulation.balls.filter((ball) => ball.isWaiting);
    simulation.releaseBall();
    const { x, y } = waitingBefore.find((ball) => !ball.isWaiting).body.translation();
    assert.ok(Math.abs(x) < 0.08, `ball ${i} left from the side, at x = ${x}`);
    assert.ok(y - layout.FUNNEL_OPENING_Y < 0.12, `ball ${i} left from too high up`);
    runSteps(simulation, SECONDS_BETWEEN_BALLS);
  }
});

test("an empty funnel has nothing left to release", () => {
  const simulation = new GaltonSimulation();
  for (let i = 0; i < layout.BALL_COUNT + 5; i++) simulation.releaseBall();
  assert.equal(simulation.waitingCount, 0);
  assert.equal(simulation.balls.length, layout.BALL_COUNT);
});

test("reset puts every ball back in the funnel", () => {
  const simulation = releaseBallsAndWait(5, 1);
  assert.equal(sum(simulation.countBallsInBins()), 5);
  simulation.reset();
  assert.equal(sum(simulation.countBallsInBins()), 0);
  assert.equal(simulation.waitingCount, layout.BALL_COUNT);
});
