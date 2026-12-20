import { BallQueue } from "./BallQueue.js";
import { getBinChances, sum } from "./binomial.js";
import { BoardLayout } from "./boardLayout.js";
import { GaltonSimulation, STEP_SECONDS } from "./GaltonSimulation.js";

/** The results are saved each time this many balls have landed, to compare them later. */
export const SNAPSHOT_BALL_COUNTS = [10, 50, 100, 300];

const SECONDS_BETWEEN_BALLS = 0.14;
const SECONDS_TO_LOOK_AT_SNAPSHOT = 2.5;

/** One run of the board: its settings, its balls and its results. It knows nothing about the page. */
export class Experiment {
  constructor(settings) {
    this.settings = settings;
    this.speed = 1;
    this.restart();
  }

  changeSettings(changes) {
    this.settings = { ...this.settings, ...changes };
    this.restart();
  }

  /** Begin again with a fresh board and every ball back in the funnel. */
  restart() {
    const { rowCount, chanceOfRight, ballCount } = this.settings;
    this.simulation?.dispose();
    this.layout = new BoardLayout(rowCount);
    this.simulation = new GaltonSimulation({ layout: this.layout, ballCount, chanceOfRight });
    this.binChances = getBinChances(rowCount, chanceOfRight);
    this.queue = new BallQueue(SECONDS_BETWEEN_BALLS);
    this.counts = this.simulation.countBallsInBins();
    this.snapshots = [];
    this.unsimulatedSeconds = 0;
    this.isGrowing = false;
    this.isPouring = false;
  }

  get landedCount() {
    return sum(this.counts);
  }

  /** Balls in the funnel that nobody has asked for yet. */
  get availableCount() {
    return this.simulation.waitingCount - this.queue.waitingCount;
  }

  requestBalls(ballCount) {
    this.queue.add(Math.min(ballCount, this.availableCount));
  }

  /** Balls keep pouring out for as long as the lever is pulled. */
  moveLever(isPulled) {
    const isEveryBallDown = this.landedCount === this.settings.ballCount;
    if (isPulled && isEveryBallDown) this.restart();
    this.isPouring = isPulled;
    if (isPulled) this.requestBalls(1); // even a quick tap drops one ball
  }

  /** Drop a few balls, pause, drop more, pause... so the curve can be seen taking shape. */
  startGrowing() {
    this.restart();
    this.isGrowing = true;
    this.secondsUntilGrowth = 0;
  }

  /** Move time forward. Physics needs small, equal steps, however fast the screen refreshes. */
  advance(seconds) {
    this.unsimulatedSeconds += seconds * this.speed;
    while (this.unsimulatedSeconds >= STEP_SECONDS) {
      if (this.isPouring && this.queue.waitingCount === 0) this.requestBalls(1);
      if (this.queue.releaseIfReady(STEP_SECONDS)) this.simulation.releaseBall();
      this.simulation.step();
      this.unsimulatedSeconds -= STEP_SECONDS;
    }
    this.counts = this.simulation.countBallsInBins();
    this.#takeSnapshotIfReady();
    if (this.isGrowing) this.#growWhenReady(seconds);
  }

  #takeSnapshotIfReady() {
    const nextBallCount = SNAPSHOT_BALL_COUNTS[this.snapshots.length];
    if (this.landedCount >= nextBallCount) {
      this.snapshots.push({ ballCount: nextBallCount, counts: this.counts });
      this.secondsUntilGrowth = SECONDS_TO_LOOK_AT_SNAPSHOT;
    }
  }

  #growWhenReady(seconds) {
    const releasedCount = this.simulation.ballCount - this.availableCount;
    if (this.landedCount < releasedCount) return; // some balls are still falling

    this.secondsUntilGrowth -= seconds;
    if (this.secondsUntilGrowth > 0) return;

    const nextBallCount = SNAPSHOT_BALL_COUNTS[this.snapshots.length];
    this.isGrowing = nextBallCount !== undefined && this.availableCount > 0;
    if (this.isGrowing) this.requestBalls(nextBallCount - releasedCount);
  }
}
