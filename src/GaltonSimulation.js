import RAPIER from "@dimforge/rapier3d-compat";
import * as board from "./boardLayout.js";
import * as funnel from "./funnelLayout.js";
import { flipCoin, getBounceVelocity, GRAVITY_STRENGTH } from "./pegBounce.js";

// The physics engine is a WebAssembly file that has to load before it can be used.
await RAPIER.init();

export const STEP_SECONDS = 1 / 60;

const SOLVER_ITERATIONS = 2; // fewer is faster, which keeps 300 balls smooth on a phone
const GRAVITY = { x: 0, y: -GRAVITY_STRENGTH, z: 0 };
const TOUCH_DISTANCE = board.PEG_RADIUS + board.BALL_RADIUS + 0.01;
const START_NUDGE = 0.0005; // tiny random shift, so the balls settle differently each time
const PEG_SURFACE = { friction: 0.2, restitution: 0.3 };
const WALL_SURFACE = { friction: 0.3, restitution: 0.1 };
const FUNNEL_SURFACE = { friction: 0.02, restitution: 0.1 }; // slippery, so balls slide down
const BALL_SURFACE = { friction: 0.2, restitution: 0.3 };


// Which things can touch each other. Waiting balls are held by the funnel. Once a ball is let
// out, it ignores the funnel and the waiting balls, so the opening can never get jammed.
const WAITING_BALL = 0b0001;
const FALLING_BALL = 0b0010;
const FUNNEL = 0b0100;
const BOARD = 0b1000;
const COLLISIONS = {
  waitingBall: createCollisionGroup(WAITING_BALL, WAITING_BALL | FUNNEL | BOARD),
  fallingBall: createCollisionGroup(FALLING_BALL, FALLING_BALL | BOARD),
  funnel: createCollisionGroup(FUNNEL, WAITING_BALL),
  board: createCollisionGroup(BOARD, WAITING_BALL | FALLING_BALL),
};

/** The physical board: pegs, walls and falling balls. It knows nothing about drawing. */
export class GaltonSimulation {
  /** `random` can be replaced in tests, so that every run gives the same result. */
  constructor({ layout, ballCount, chanceOfRight, random = Math.random }) {
    this.layout = layout;
    this.ballCount = ballCount;
    this.chanceOfRight = chanceOfRight;
    this.random = random;
    this.balls = [];
    this.world = new RAPIER.World(GRAVITY);
    this.world.timestep = STEP_SECONDS;
    this.world.numSolverIterations = SOLVER_ITERATIONS;
    this.#addPegs();
    this.#addWalls();
    this.#addFunnel();
    this.reset();
  }

  /** How many balls are still in the funnel. */
  get waitingCount() {
    return this.balls.filter((ball) => ball.isWaiting).length;
  }

  /** Let the ball closest to the opening out of the funnel. Does nothing when the funnel is empty. */
  releaseBall() {
    const waitingBalls = this.balls.filter((ball) => ball.isWaiting);
    if (waitingBalls.length === 0) return;

    const nextBall = waitingBalls.reduce((closest, ball) =>
      getDistanceToOpening(ball) < getDistanceToOpening(closest) ? ball : closest
    );
    this.lastReleasedBall = nextBall;
    nextBall.isWaiting = false;
    nextBall.body.enableCcd(true); // stops fast balls from passing through thin walls
    nextBall.shape.setCollisionGroups(COLLISIONS.fallingBall);
    // Balls that lie still are "asleep". Wake them so they slide down into the gap.
    for (const ball of waitingBalls) ball.body.wakeUp();
  }

  /** Move the physics forward by one small, fixed amount of time. */
  step() {
    for (const ball of this.balls) {
      if (!ball.isWaiting) this.#bounceOffPeg(ball);
    }
    this.world.step();
  }

  /** Put every ball back in the funnel, like turning a real board upside down. */
  reset() {
    for (const ball of this.balls) this.world.removeRigidBody(ball.body);
    this.lastReleasedBall = null;
    this.balls = funnel.getWaitingBallPositions(this.ballCount).map((position) => this.#createBall(position));
  }

  /** Free the memory of the physics engine. The simulation can't be used after this. */
  dispose() {
    this.world.free();
  }

  getBallPositions() {
    return this.balls.map((ball) => ball.body.translation());
  }

  /** How many balls are inside each bin right now, from left to right. */
  countBallsInBins() {
    const counts = new Array(this.layout.binCount).fill(0);
    for (const { x, y } of this.getBallPositions()) {
      if (y < this.layout.binHeight) counts[this.layout.getBinIndexAt(x)]++;
    }
    return counts;
  }

  #createBall({ x, y }) {
    const nudge = (this.random() * 2 - 1) * START_NUDGE;
    const body = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(x + nudge, y, 0)
        // Balls move in a flat plane, as if behind glass, so they can never fall off the board.
        .enabledTranslations(true, true, false)
        .enabledRotations(false, false, true)
    );
    const shape = this.world.createCollider(
      applySurface(RAPIER.ColliderDesc.ball(board.BALL_RADIUS), BALL_SURFACE).setCollisionGroups(
        COLLISIONS.waitingBall
      ),
      body
    );
    return { body, shape, isWaiting: true, nextRow: 0, path: [] };
  }

  /** When a ball reaches a new row of pegs, flip a coin to send it left or right. */
  #bounceOffPeg(ball) {
    if (ball.nextRow >= this.layout.rowCount) return;

    const { x, y } = ball.body.translation();
    if (y > this.layout.getRowY(ball.nextRow) + TOUCH_DISTANCE) return;

    const pegX = this.layout.getNearestPegX(ball.nextRow, x);
    ball.nextRow++;
    const isTouchingPeg = Math.abs(x - pegX) < TOUCH_DISTANCE;
    if (!isTouchingPeg) return;

    const goesRight = flipCoin(this.chanceOfRight, this.random);
    ball.path.push(goesRight ? "right" : "left");
    ball.body.setLinvel(
      getBounceVelocity({ ballX: x, pegX, goesRight, layout: this.layout, random: this.random }),
      true
    );
  }

  #addPegs() {
    for (const { x, y } of this.layout.getPegPositions()) {
      this.#addFixedShape(RAPIER.ColliderDesc.ball(board.PEG_RADIUS), x, y, PEG_SURFACE);
    }
  }

  #addWalls() {
    const halfWall = board.WALL_THICKNESS / 2;
    const sideX = board.BOARD_HALF_WIDTH + halfWall;
    const middleY = funnel.BOARD_HEIGHT / 2;

    this.#addWall(-sideX, middleY, halfWall, middleY);
    this.#addWall(sideX, middleY, halfWall, middleY);
    this.#addWall(0, -halfWall, board.BOARD_HALF_WIDTH, halfWall);

    for (const x of this.layout.getDividerXs()) {
      const halfHeight = this.layout.binHeight / 2;
      this.#addWall(x, halfHeight, board.DIVIDER_THICKNESS / 2, halfHeight);
    }
  }

  #addFunnel() {
    const halfThickness = funnel.FUNNEL_WALL_THICKNESS / 2;
    const halfDepth = board.BOARD_DEPTH / 2;

    for (const { x, y, length, angle } of funnel.getFunnelWalls()) {
      const wall = RAPIER.ColliderDesc.cuboid(length / 2, halfThickness, halfDepth);
      wall.setRotation({ x: 0, y: 0, z: Math.sin(angle / 2), w: Math.cos(angle / 2) });
      this.#addFixedShape(wall, x, y, FUNNEL_SURFACE, COLLISIONS.funnel);
    }

    const gate = RAPIER.ColliderDesc.cuboid(
      funnel.OPENING_HALF_WIDTH * 2,
      halfThickness,
      halfDepth
    );
    this.#addFixedShape(gate, 0, funnel.OPENING_Y, FUNNEL_SURFACE, COLLISIONS.funnel);
  }

  #addWall(x, y, halfWidth, halfHeight) {
    const shape = RAPIER.ColliderDesc.cuboid(halfWidth, halfHeight, board.BOARD_DEPTH / 2);
    this.#addFixedShape(shape, x, y, WALL_SURFACE);
  }

  #addFixedShape(shape, x, y, surface, collisionGroup = COLLISIONS.board) {
    this.world.createCollider(
      applySurface(shape, surface).setTranslation(x, y, 0).setCollisionGroups(collisionGroup)
    );
  }
}

function getDistanceToOpening(ball) {
  const { x, y } = ball.body.translation();
  return Math.hypot(x, y - funnel.OPENING_Y);
}

function applySurface(shape, { friction, restitution }) {
  return shape.setFriction(friction).setRestitution(restitution);
}

/** Rapier packs both facts into one number: what something is, then what it can touch. */
function createCollisionGroup(whatItIs, whatItTouches) {
  return (whatItIs << 16) | whatItTouches;
}
