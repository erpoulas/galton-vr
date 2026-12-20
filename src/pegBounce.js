export const GRAVITY_STRENGTH = 9.81;

// How fast a ball hops up off a peg, in metres per second.
const SLOWEST_HOP = 0.4;
const FASTEST_HOP = 0.65;

/** The coin flip at each peg. Returns true for right and false for left. */
export function flipCoin(chanceOfRight, random) {
  return random() < chanceOfRight;
}

/**
 * The push that sends a ball from one peg to the next one down, on the side it picked.
 *
 * The pegs need this help because ordinary bouncing is not a fair coin flip: a ball that
 * goes left once keeps its speed and tends to go left again, which piles the balls up at
 * the edges. Here every flip is independent. Gravity and collisions do the rest.
 */
export function getBounceVelocity({ ballX, pegX, goesRight, layout, random }) {
  const hopSpeed = SLOWEST_HOP + random() * (FASTEST_HOP - SLOWEST_HOP);
  const nextPegX = pegX + (goesRight ? 0.5 : -0.5) * layout.pegSpacing;

  return {
    x: (nextPegX - ballX) / getSecondsToFall(layout.rowHeight, hopSpeed),
    y: hopSpeed,
    z: 0,
  };
}

/** How long a ball takes to hop up and then fall to the row below. */
function getSecondsToFall(rowHeight, hopSpeed) {
  return (hopSpeed + Math.sqrt(hopSpeed ** 2 + 2 * GRAVITY_STRENGTH * rowHeight)) / GRAVITY_STRENGTH;
}
