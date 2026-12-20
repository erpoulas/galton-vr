// Every measurement of the board lives here, in metres.
// The physics and the drawing both read from this file, so they can never disagree.

export const PEG_ROWS = 10;
export const PEG_SPACING = 0.25; // distance between neighbouring pegs, and the width of one bin
export const PEG_RADIUS = 0.04;
export const ROW_HEIGHT = 0.21;

export const BALL_RADIUS = 0.03;
export const BALL_COUNT = 300; // more than this and the middle bin would overflow

// A ball goes left or right once per row, so 10 rows can end in 11 different places.
export const BIN_COUNT = PEG_ROWS + 1;
export const BIN_HEIGHT = 1.2;
export const STACK_HEIGHT_PER_BALL = 0.0128; // how much one more ball raises the pile in a bin
export const DIVIDER_THICKNESS = 0.012;

export const BOARD_HALF_WIDTH = (BIN_COUNT * PEG_SPACING) / 2;
export const BOARD_DEPTH = 0.12;
export const WALL_THICKNESS = 0.05;

export const BOTTOM_PEG_Y = BIN_HEIGHT + 0.06;
export const TOP_PEG_Y = BOTTOM_PEG_Y + (PEG_ROWS - 1) * ROW_HEIGHT;

// The funnel holds every ball at the start. Its opening is right above the top peg.
export const FUNNEL_OPENING_Y = TOP_PEG_Y + 0.2;
export const FUNNEL_OPENING_HALF_WIDTH = 0.045;
export const FUNNEL_SLOPE_HEIGHT = 0.62;
export const FUNNEL_TOP_Y = FUNNEL_OPENING_Y + FUNNEL_SLOPE_HEIGHT;
export const FUNNEL_WALL_THICKNESS = 0.03;

const SPACE_ABOVE_FUNNEL = 0.3; // the pile of waiting balls is a little taller than the funnel
export const BOARD_HEIGHT = FUNNEL_TOP_Y + SPACE_ABOVE_FUNNEL;

/** The two slanted walls of the funnel: where their middle is, how long and how tilted. */
export function getFunnelWalls() {
  const wallWidth = BOARD_HALF_WIDTH - FUNNEL_OPENING_HALF_WIDTH;
  const length = Math.hypot(wallWidth, FUNNEL_SLOPE_HEIGHT);
  const angle = Math.atan2(FUNNEL_SLOPE_HEIGHT, wallWidth);

  return [-1, 1].map((side) => ({
    x: side * (FUNNEL_OPENING_HALF_WIDTH + wallWidth / 2),
    y: FUNNEL_OPENING_Y + FUNNEL_SLOPE_HEIGHT / 2,
    length,
    angle: side * angle,
  }));
}

/** A starting place in the funnel for every ball, filled in rows from the bottom up. */
export function getWaitingBallPositions() {
  const spacing = BALL_RADIUS * 2.05; // a hair apart, so no two balls start inside each other
  const rowHeight = spacing * 0.87; // rows nestle into the gaps of the row below
  const positions = [];

  for (let row = 0; positions.length < BALL_COUNT; row++) {
    const y = FUNNEL_OPENING_Y + 0.12 + row * rowHeight;
    const ballsInRow = Math.floor((2 * getFunnelHalfWidthAt(y)) / spacing);
    for (let column = 0; column < ballsInRow && positions.length < BALL_COUNT; column++) {
      positions.push({ x: (column - (ballsInRow - 1) / 2) * spacing, y });
    }
  }
  return positions;
}

/** How far from the middle the edge of a ball can be without touching the funnel. */
function getFunnelHalfWidthAt(y) {
  const wallWidth = BOARD_HALF_WIDTH - FUNNEL_OPENING_HALF_WIDTH;
  const heightFraction = Math.min(1, (y - FUNNEL_OPENING_Y) / FUNNEL_SLOPE_HEIGHT);
  const roomForTilt = 0.08; // a ball touches a tilted wall with its side, not its bottom
  return FUNNEL_OPENING_HALF_WIDTH + wallWidth * heightFraction - roomForTilt;
}

/** The height of a row of pegs. Row 0 is the top row. */
export function getRowY(row) {
  return TOP_PEG_Y - row * ROW_HEIGHT;
}

/** The pegs form a triangle: 1 peg in the top row, 2 in the next, and so on. */
export function getPegPositions() {
  const pegs = [];
  for (let row = 0; row < PEG_ROWS; row++) {
    const pegsInRow = row + 1;
    const leftmostX = (-(pegsInRow - 1) * PEG_SPACING) / 2;
    for (let column = 0; column < pegsInRow; column++) {
      pegs.push({
        x: leftmostX + column * PEG_SPACING,
        y: getRowY(row),
      });
    }
  }
  return pegs;
}

/** The x position of the peg closest to `x` in one row. Row 0 is the top row. */
export function getNearestPegX(row, x) {
  const leftmostX = (-row * PEG_SPACING) / 2;
  const column = Math.round((x - leftmostX) / PEG_SPACING);
  return leftmostX + Math.min(row, Math.max(0, column)) * PEG_SPACING;
}

/** The x position of every thin wall between two bins. Each one sits under a bottom peg. */
export function getDividerXs() {
  return Array.from(
    { length: BIN_COUNT - 1 },
    (_, index) => -BOARD_HALF_WIDTH + (index + 1) * PEG_SPACING
  );
}

/** The x position of the middle of a bin. Bin 0 is the one on the far left. */
export function getBinCenterX(binIndex) {
  return -BOARD_HALF_WIDTH + (binIndex + 0.5) * PEG_SPACING;
}

/** Which bin an x position belongs to. */
export function getBinIndexAt(x) {
  const index = Math.floor((x + BOARD_HALF_WIDTH) / PEG_SPACING);
  return Math.min(BIN_COUNT - 1, Math.max(0, index));
}
