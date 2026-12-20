// Every measurement of the board lives here, in metres.
// The physics and the drawing both read from this file, so they can never disagree.

export const PEG_ROWS = 10;
export const PEG_SPACING = 0.25; // distance between neighbouring pegs, and the width of one bin
export const PEG_RADIUS = 0.04;
export const ROW_HEIGHT = 0.21;

export const BALL_RADIUS = 0.03;
export const MAX_BALLS = 300; // more than this and the middle bin would overflow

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

// Balls are released right above the top peg, never from the sides.
export const DROP_Y = TOP_PEG_Y + 0.22;
export const BOARD_HEIGHT = DROP_Y + 0.28;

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
