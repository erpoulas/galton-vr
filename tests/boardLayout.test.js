import assert from "node:assert/strict";
import { test } from "node:test";
import * as layout from "../src/boardLayout.js";

test("ten rows make a triangle of 55 pegs", () => {
  assert.equal(layout.getPegPositions().length, 55);
});

test("every divider sits right under a bottom peg", () => {
  const bottomPegXs = layout.getPegPositions().slice(-layout.PEG_ROWS).map((peg) => peg.x);
  assert.deepEqual(layout.getDividerXs(), bottomPegXs);
});

test("the middle of each bin belongs to that bin", () => {
  for (let bin = 0; bin < layout.BIN_COUNT; bin++) {
    assert.equal(layout.getBinIndexAt(layout.getBinCenterX(bin)), bin);
  }
});

test("a ball fits between two pegs with room to spare", () => {
  const gap = layout.PEG_SPACING - 2 * layout.PEG_RADIUS;
  assert.ok(gap > 2 * layout.BALL_RADIUS * 1.2);
});
