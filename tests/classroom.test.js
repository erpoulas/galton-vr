import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BLACKBOARD,
  DISTANCE_FROM_WALLS,
  LESSON_PANEL,
  NARROW_BELOW,
  RESULTS_PANEL,
  ROOM,
  VIEWS,
} from "../src/classroom/classroomLayout.js";
import { getViewDistance } from "../src/classroom/getViewDistance.js";
import { ABACUS_RODS, DEFAULT_SETTINGS } from "../src/settings.js";

test("the camera stands further back when the screen is narrow", () => {
  const board = { width: 2, height: 2 };
  const wide = getViewDistance(board, { fieldOfView: 90, aspect: 2 });
  const narrow = getViewDistance(board, { fieldOfView: 90, aspect: 0.5 });
  assert.ok(Math.abs(wide - 1) < 1e-9);
  assert.ok(Math.abs(narrow - 2) < 1e-9);
});

test("the writing stays inside the blackboard", () => {
  for (const panel of [LESSON_PANEL, RESULTS_PANEL]) {
    assert.ok(Math.abs(panel.x) + panel.width / 2 < BLACKBOARD.width / 2);
    assert.ok(panel.height < BLACKBOARD.height);
  }
});

test("every screen that shows the whole room can do so without walking through the back wall", () => {
  const distance = getViewDistance(VIEWS.room, { fieldOfView: 35, aspect: NARROW_BELOW });
  assert.ok(VIEWS.room.z + distance < ROOM.backZ - DISTANCE_FROM_WALLS);
});

test("every bead has a place on its rod for the starting value", () => {
  for (const { name, values } of ABACUS_RODS) {
    assert.ok(values.includes({ ...DEFAULT_SETTINGS, speed: 1 }[name]), name);
  }
});
