import { PEG_SPACING, ROW_HEIGHT } from "./boardLayout.js";

export const GRAVITY_STRENGTH = 9.81;

// How fast a ball hops up off a peg, in metres per second.
const SLOWEST_HOP = 0.4;
const FASTEST_HOP = 0.65;

/**
 * A Galton board only makes a bell curve if every peg is a fair coin flip.
 * Ordinary bouncing is not fair: a ball that goes left once keeps its speed and
 * tends to go left again, which piles the balls up at the edges.
 * So each peg flips a coin, and gives the ball the push it needs to reach the next
 * peg on that side. Gravity and collisions do the rest.
 */
export function getPegBounceVelocity(ballX, pegX, random) {
  const direction = random() < 0.5 ? -1 : 1;
  const hopSpeed = SLOWEST_HOP + random() * (FASTEST_HOP - SLOWEST_HOP);
  const nextPegX = pegX + (direction * PEG_SPACING) / 2;

  return {
    x: (nextPegX - ballX) / getSecondsToFallOneRow(hopSpeed),
    y: hopSpeed,
    z: 0,
  };
}

/** How long a ball takes to hop up and then fall to the row below. */
function getSecondsToFallOneRow(hopSpeed) {
  return (hopSpeed + Math.sqrt(hopSpeed ** 2 + 2 * GRAVITY_STRENGTH * ROW_HEIGHT)) / GRAVITY_STRENGTH;
}
