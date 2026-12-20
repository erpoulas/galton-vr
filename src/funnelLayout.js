// The measurements of the funnel, which holds every ball at the start.
import { BALL_RADIUS, BOARD_HALF_WIDTH, TOP_PEG_Y } from "./boardLayout.js";

export const OPENING_Y = TOP_PEG_Y + 0.2; // right above the top peg
export const OPENING_HALF_WIDTH = 0.045;
export const FUNNEL_WALL_THICKNESS = 0.03;

const SLOPE_WIDTH = BOARD_HALF_WIDTH - OPENING_HALF_WIDTH;
const SLOPE_HEIGHT = 0.55;
const SPACE_ABOVE_SLOPE = 0.22;
export const BOARD_HEIGHT = OPENING_Y + SLOPE_HEIGHT + SPACE_ABOVE_SLOPE;

/** The two slanted walls of the funnel: where their middle is, how long and how tilted. */
export function getFunnelWalls() {
  const length = Math.hypot(SLOPE_WIDTH, SLOPE_HEIGHT);
  const angle = Math.atan2(SLOPE_HEIGHT, SLOPE_WIDTH);

  return [-1, 1].map((side) => ({
    x: side * (OPENING_HALF_WIDTH + SLOPE_WIDTH / 2),
    y: OPENING_Y + SLOPE_HEIGHT / 2,
    length,
    angle: side * angle,
  }));
}

/** A starting place in the funnel for every ball, filled in rows from the bottom up. */
export function getWaitingBallPositions(ballCount) {
  const spacing = BALL_RADIUS * 2.05; // a hair apart, so no two balls start inside each other
  const rowHeight = spacing * 0.87; // rows nestle into the gaps of the row below
  const positions = [];

  for (let row = 0; positions.length < ballCount; row++) {
    const y = OPENING_Y + 0.12 + row * rowHeight;
    const ballsInRow = Math.floor((2 * getHalfWidthAt(y)) / spacing);
    for (let column = 0; column < ballsInRow && positions.length < ballCount; column++) {
      positions.push({ x: (column - (ballsInRow - 1) / 2) * spacing, y });
    }
  }
  return positions;
}

/** How far from the middle a ball can be at a certain height without touching the funnel. */
function getHalfWidthAt(y) {
  const heightFraction = Math.min(1, (y - OPENING_Y) / SLOPE_HEIGHT);
  const roomForTilt = 0.08; // a ball touches a tilted wall with its side, not its bottom
  return OPENING_HALF_WIDTH + SLOPE_WIDTH * heightFraction - roomForTilt;
}
