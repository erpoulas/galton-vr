import RAPIER from "@dimforge/rapier3d-compat";
import * as layout from "./boardLayout.js";
import { getPegBounceVelocity, GRAVITY_STRENGTH } from "./pegBounce.js";

// The physics engine is a WebAssembly file that has to load before it can be used.
await RAPIER.init();

export const STEP_SECONDS = 1 / 120;

const GRAVITY = { x: 0, y: -GRAVITY_STRENGTH, z: 0 };
const TOUCH_DISTANCE = layout.PEG_RADIUS + layout.BALL_RADIUS + 0.01;
const RELEASE_JITTER = 0.01; // a tiny random nudge, so no two balls fall the same way
const PEG_SURFACE = { friction: 0.2, restitution: 0.3 };
const WALL_SURFACE = { friction: 0.3, restitution: 0.1 };
const BALL_SURFACE = { friction: 0.2, restitution: 0.3 };

/** The physical board: pegs, walls and falling balls. It knows nothing about drawing. */
export class GaltonSimulation {
  /** `random` can be replaced in tests, so that every run gives the same result. */
  constructor(random = Math.random) {
    this.random = random;
    this.balls = [];
    this.nextRows = []; // for each ball, the next row of pegs it will reach
    this.world = new RAPIER.World(GRAVITY);
    this.world.timestep = STEP_SECONDS;
    this.#addPegs();
    this.#addWalls();
  }

  get isFull() {
    return this.balls.length >= layout.MAX_BALLS;
  }

  /** Release one ball above the top peg. Does nothing when the board is full. */
  dropBall() {
    if (this.isFull) return;

    const nudge = (this.random() * 2 - 1) * RELEASE_JITTER;
    const ball = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(nudge, layout.DROP_Y, 0)
        // Balls move in a flat plane, as if behind glass, so they can never fall off the board.
        .enabledTranslations(true, true, false)
        .enabledRotations(false, false, true)
        .setCcdEnabled(true) // stops fast balls from passing through thin walls
    );
    this.world.createCollider(
      applySurface(RAPIER.ColliderDesc.ball(layout.BALL_RADIUS), BALL_SURFACE),
      ball
    );
    this.balls.push(ball);
    this.nextRows.push(0);
  }

  /** Move the physics forward by one small, fixed amount of time. */
  step() {
    this.balls.forEach((ball, index) => this.#bounceOffPeg(ball, index));
    this.world.step();
  }

  /** Take every ball off the board. */
  reset() {
    for (const ball of this.balls) this.world.removeRigidBody(ball);
    this.balls = [];
    this.nextRows = [];
  }

  getBallPositions() {
    return this.balls.map((ball) => ball.translation());
  }

  /** How many balls are inside each bin right now, from left to right. */
  countBallsInBins() {
    const counts = new Array(layout.BIN_COUNT).fill(0);
    for (const { x, y } of this.getBallPositions()) {
      if (y < layout.BIN_HEIGHT) counts[layout.getBinIndexAt(x)]++;
    }
    return counts;
  }

  /** When a ball reaches a new row of pegs, send it left or right with equal chance. */
  #bounceOffPeg(ball, index) {
    const row = this.nextRows[index];
    if (row >= layout.PEG_ROWS) return;

    const { x, y } = ball.translation();
    if (y > layout.getRowY(row) + TOUCH_DISTANCE) return;
    this.nextRows[index]++;

    const pegX = layout.getNearestPegX(row, x);
    const isTouchingPeg = Math.abs(x - pegX) < TOUCH_DISTANCE;
    if (isTouchingPeg) ball.setLinvel(getPegBounceVelocity(x, pegX, this.random), true);
  }

  #addPegs() {
    for (const { x, y } of layout.getPegPositions()) {
      this.#addFixedShape(RAPIER.ColliderDesc.ball(layout.PEG_RADIUS), x, y, PEG_SURFACE);
    }
  }

  #addWalls() {
    const halfWall = layout.WALL_THICKNESS / 2;
    const sideX = layout.BOARD_HALF_WIDTH + halfWall;
    const middleY = layout.BOARD_HEIGHT / 2;

    this.#addWall(-sideX, middleY, halfWall, middleY);
    this.#addWall(sideX, middleY, halfWall, middleY);
    this.#addWall(0, -halfWall, layout.BOARD_HALF_WIDTH, halfWall);

    for (const x of layout.getDividerXs()) {
      this.#addWall(x, layout.BIN_HEIGHT / 2, layout.DIVIDER_THICKNESS / 2, layout.BIN_HEIGHT / 2);
    }
  }

  #addWall(x, y, halfWidth, halfHeight) {
    const shape = RAPIER.ColliderDesc.cuboid(halfWidth, halfHeight, layout.BOARD_DEPTH / 2);
    this.#addFixedShape(shape, x, y, WALL_SURFACE);
  }

  #addFixedShape(shape, x, y, surface) {
    this.world.createCollider(applySurface(shape, surface).setTranslation(x, y, 0));
  }
}

function applySurface(shape, { friction, restitution }) {
  return shape.setFriction(friction).setRestitution(restitution);
}
