// Every measurement of the board lives here, in metres.
// The physics and the drawing both read from this file, so they can never disagree.

export const BALL_RADIUS = 0.026;
export const PEG_RADIUS = 0.04;
export const DIVIDER_THICKNESS = 0.012;
export const WALL_THICKNESS = 0.05;

export const BOARD_HALF_WIDTH = 1.375;
export const BOARD_DEPTH = 0.12;

// The wooden board never changes size. More rows just means the pegs sit closer together.
const SHORTEST_BIN_HEIGHT = 1.25;
const PEG_AREA_HEIGHT = 1.65;
const TALLEST_ROW = 0.3;
const GAP_ABOVE_DIVIDERS = 0.06;
export const TOP_PEG_Y = SHORTEST_BIN_HEIGHT + GAP_ABOVE_DIVIDERS + PEG_AREA_HEIGHT;

// How much of the space in a pile is ball rather than air.
const PACKING_DENSITY = 0.85;

/** Where the pegs and bins go on a board with a certain number of rows. */
export class BoardLayout {
  constructor(rowCount) {
    this.rowCount = rowCount;
    // A ball goes left or right once per row, so 10 rows can end in 11 different places.
    this.binCount = rowCount + 1;
    this.pegSpacing = (2 * BOARD_HALF_WIDTH) / this.binCount;
    this.rowHeight = Math.min(TALLEST_ROW, PEG_AREA_HEIGHT / (rowCount - 1));
    this.binHeight = this.getRowY(rowCount - 1) - GAP_ABOVE_DIVIDERS;
    this.stackHeightPerBall = this.#getStackHeightPerBall();
  }

  /** The height of a row of pegs. Row 0 is the top row. */
  getRowY(row) {
    return TOP_PEG_Y - row * this.rowHeight;
  }

  /** The pegs form a triangle: 1 peg in the top row, 2 in the next, and so on. */
  getPegPositions() {
    const pegs = [];
    for (let row = 0; row < this.rowCount; row++) {
      for (let column = 0; column <= row; column++) {
        pegs.push({ x: this.#getPegX(row, column), y: this.getRowY(row) });
      }
    }
    return pegs;
  }

  /** The x position of the peg closest to `x` in one row. */
  getNearestPegX(row, x) {
    const column = Math.round((x - this.#getPegX(row, 0)) / this.pegSpacing);
    return this.#getPegX(row, Math.min(row, Math.max(0, column)));
  }

  /** The x position of every thin wall between two bins. Each one sits under a bottom peg. */
  getDividerXs() {
    const bottomRow = this.rowCount - 1;
    return Array.from({ length: this.rowCount }, (_, column) => this.#getPegX(bottomRow, column));
  }

  /** The x position of the middle of a bin. Bin 0 is the one on the far left. */
  getBinCenterX(bin) {
    return -BOARD_HALF_WIDTH + (bin + 0.5) * this.pegSpacing;
  }

  /** Which bin an x position belongs to. */
  getBinIndexAt(x) {
    const bin = Math.floor((x + BOARD_HALF_WIDTH) / this.pegSpacing);
    return Math.min(this.binCount - 1, Math.max(0, bin));
  }

  #getPegX(row, column) {
    return (column - row / 2) * this.pegSpacing;
  }

  /** How much one more ball raises the pile in a bin. Wide bins fill up more slowly. */
  #getStackHeightPerBall() {
    const ballArea = Math.PI * BALL_RADIUS ** 2;
    const binWidth = this.pegSpacing - DIVIDER_THICKNESS;
    return ballArea / PACKING_DENSITY / binWidth;
  }
}
