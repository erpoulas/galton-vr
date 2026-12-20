/** Holds the balls waiting to drop, and lets them go one at a time so they don't jam. */
export class BallQueue {
  constructor(secondsBetweenBalls) {
    this.secondsBetweenBalls = secondsBetweenBalls;
    this.secondsUntilNextBall = 0;
    this.waitingCount = 0;
  }

  add(ballCount) {
    this.waitingCount += ballCount;
  }

  clear() {
    this.waitingCount = 0;
  }

  /** Call this as time passes. Returns true when it is time to drop the next ball. */
  releaseIfReady(secondsPassed) {
    this.secondsUntilNextBall = Math.max(0, this.secondsUntilNextBall - secondsPassed);
    if (this.waitingCount === 0 || this.secondsUntilNextBall > 0) return false;

    this.waitingCount--;
    this.secondsUntilNextBall = this.secondsBetweenBalls;
    return true;
  }
}
