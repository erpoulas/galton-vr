import assert from "node:assert/strict";
import { test } from "node:test";
import { BALL_RADIUS, BoardLayout, PEG_RADIUS } from "../src/boardLayout.js";
import { BOARD_HEIGHT, getWaitingBallPositions } from "../src/funnelLayout.js";
import { LIMITS } from "../src/settings.js";

const EVERY_LAYOUT = [];
for (let rows = LIMITS.rowCount.min; rows <= LIMITS.rowCount.max; rows++) {
  EVERY_LAYOUT.push(new BoardLayout(rows));
}

test("ten rows make a triangle of 55 pegs and 11 bins", () => {
  const layout = new BoardLayout(10);
  assert.equal(layout.getPegPositions().length, 55);
  assert.equal(layout.binCount, 11);
});

test("the middle of each bin belongs to that bin", () => {
  for (const layout of EVERY_LAYOUT) {
    for (let bin = 0; bin < layout.binCount; bin++) {
      assert.equal(layout.getBinIndexAt(layout.getBinCenterX(bin)), bin);
    }
  }
});

test("a ball always fits between two pegs with room to spare", () => {
  for (const layout of EVERY_LAYOUT) {
    const gap = layout.pegSpacing - 2 * PEG_RADIUS;
    assert.ok(gap > 2 * BALL_RADIUS * 1.2);
  }
});

test("a full funnel of balls fits under the top of the board", () => {
  const positions = getWaitingBallPositions(LIMITS.ballCount.max);
  assert.equal(positions.length, LIMITS.ballCount.max);
  assert.ok(Math.max(...positions.map(({ y }) => y)) + BALL_RADIUS < BOARD_HEIGHT);
});
