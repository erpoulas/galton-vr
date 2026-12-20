import assert from "node:assert/strict";
import { test } from "node:test";
import * as binomial from "../src/binomial.js";
import { BALL_RADIUS, BOARD_HALF_WIDTH, BoardLayout } from "../src/boardLayout.js";
import { BOARD_HEIGHT, OPENING_Y } from "../src/funnelLayout.js";
import { GaltonSimulation, STEP_SECONDS } from "../src/GaltonSimulation.js";
import { DEFAULT_SETTINGS, LIMITS } from "../src/settings.js";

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

function createSimulation({ seed = 1, ...changes } = {}) {
  const { rowCount, ...settings } = { ...DEFAULT_SETTINGS, ...changes };
  const simulation = new GaltonSimulation({
    ...settings,
    layout: new BoardLayout(rowCount),
    random: createSeededRandom(seed),
  });
  runFor(simulation, SECONDS_TO_FILL_FUNNEL);
  return simulation;
}

function runFor(simulation, seconds) {
  for (let i = 0; i < seconds / STEP_SECONDS; i++) simulation.step();
}

function releaseBalls(simulation, ballCount) {
  for (let i = 0; i < ballCount; i++) {
    simulation.releaseBall();
    runFor(simulation, SECONDS_BETWEEN_BALLS);
  }
  runFor(simulation, SECONDS_TO_SETTLE);
}

/** Runs a full board three times and checks the combined result against the maths. */
function assertFollowsTheMaths({ rowCount, chanceOfRight }) {
  const combinedCounts = new Array(rowCount + 1).fill(0);
  for (const seed of [1, 2, 3]) {
    const simulation = createSimulation({ rowCount, chanceOfRight, seed });
    releaseBalls(simulation, simulation.ballCount);
    const counts = simulation.countBallsInBins();
    assert.equal(binomial.sum(counts), simulation.ballCount, "a ball got stuck or escaped");
    counts.forEach((count, bin) => (combinedCounts[bin] += count));
  }

  const actual = binomial.getActualAverageAndSpread(combinedCounts);
  const expected = binomial.getExpectedAverageAndSpread(rowCount, chanceOfRight);
  const match = binomial.getMatchScore(
    combinedCounts,
    binomial.getBinChances(rowCount, chanceOfRight)
  );
  const summary = `${combinedCounts.join(" ")} (${(match * 100).toFixed(0)}% match)`;
  assert.ok(Math.abs(actual.average - expected.average) < 0.25, `off-centre: ${summary}`);
  assert.ok(match > 0.9, `the shape is wrong: ${summary}`);
}

test("a fair board forms a bell curve", () => {
  assertFollowsTheMaths({ rowCount: 10, chanceOfRight: 0.5 });
});

test("an unfair board leans to one side", () => {
  assertFollowsTheMaths({ rowCount: 10, chanceOfRight: 0.7 });
});

test("the smallest board works", () => {
  assertFollowsTheMaths({ rowCount: LIMITS.rowCount.min, chanceOfRight: 0.5 });
});

test("the fullest bin possible does not overflow", () => {
  assertFollowsTheMaths({
    rowCount: LIMITS.rowCount.max,
    chanceOfRight: LIMITS.chanceOfRight.max,
  });
});

test("one ball lands in the bin that matches how many times it went right", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const simulation = createSimulation({ seed, ballCount: 10 });
    releaseBalls(simulation, 1);
    const { path } = simulation.lastReleasedBall;
    const timesRight = path.filter((direction) => direction === "right").length;
    assert.equal(path.length, 10);
    assert.equal(simulation.countBallsInBins()[timesRight], 1, `seed ${seed}: ${path}`);
  }
});

test("piles are about as tall as the drawn curve expects", () => {
  for (const rowCount of [4, 10, 12]) {
    const simulation = createSimulation({ rowCount, seed: 4 });
    releaseBalls(simulation, simulation.ballCount);
    const { layout } = simulation;
    const counts = simulation.countBallsInBins();
    const fullestBin = counts.indexOf(Math.max(...counts));
    const heights = simulation
      .getBallPositions()
      .filter(({ x }) => layout.getBinIndexAt(x) === fullestBin)
      .map(({ y }) => y + BALL_RADIUS);

    const ratio = Math.max(...heights) / (counts[fullestBin] * layout.stackHeightPerBall);
    assert.ok(Math.abs(ratio - 1) < 0.15, `${rowCount} rows: the pile is ${ratio} times as tall`);
  }
});

test("every ball waits in the funnel until it is released", () => {
  const simulation = createSimulation();
  assert.equal(simulation.waitingCount, simulation.ballCount);
  for (const { x, y } of simulation.getBallPositions()) {
    assert.ok(y > OPENING_Y && y < BOARD_HEIGHT, "a ball left the funnel");
    assert.ok(Math.abs(x) < BOARD_HALF_WIDTH, "a ball went through the side");
  }
});

test("released balls leave from the funnel's opening", () => {
  const simulation = createSimulation();
  for (let i = 0; i < simulation.ballCount; i++) {
    simulation.releaseBall();
    const { x, y } = simulation.lastReleasedBall.body.translation();
    assert.ok(Math.abs(x) < 0.09, `ball ${i} left from the side, at x = ${x}`);
    assert.ok(y - OPENING_Y < 0.12, `ball ${i} left from too high up`);
    runFor(simulation, SECONDS_BETWEEN_BALLS);
  }
});

test("an empty funnel has nothing left to release", () => {
  const simulation = createSimulation({ ballCount: 10 });
  for (let i = 0; i < 15; i++) simulation.releaseBall();
  assert.equal(simulation.waitingCount, 0);
  assert.equal(simulation.balls.length, 10);
});

test("reset puts every ball back in the funnel", () => {
  const simulation = createSimulation({ ballCount: 10 });
  releaseBalls(simulation, 5);
  assert.equal(binomial.sum(simulation.countBallsInBins()), 5);
  simulation.reset();
  assert.equal(binomial.sum(simulation.countBallsInBins()), 0);
  assert.equal(simulation.waitingCount, 10);
});
