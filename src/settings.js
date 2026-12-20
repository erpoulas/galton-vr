// The variables students can change, and how far each one can go.
export const LIMITS = {
  rowCount: { min: 3, max: 12 },
  chanceOfRight: { min: 0.2, max: 0.8 }, // any further and one bin would overflow
  ballCount: { min: 10, max: 300 },
};

export const DEFAULT_SETTINGS = { rowCount: 10, chanceOfRight: 0.5, ballCount: 300 };

/** Everything on the abacus: what each rod changes, and the values its bead can stop at. */
export const ABACUS_RODS = [
  { name: "rowCount", label: "Rows of pegs (n)", values: listValues(LIMITS.rowCount, 1), format: String },
  {
    name: "chanceOfRight",
    label: "Chance of right (p)",
    values: listValues(LIMITS.chanceOfRight, 0.05),
    format: (chance) => `${Math.round(chance * 100)}%`,
  },
  { name: "ballCount", label: "Number of balls", values: listValues(LIMITS.ballCount, 10), format: String },
  {
    name: "speed",
    label: "Speed",
    values: [0.25, 0.5, 1, 2, 4], // times real life
    format: (speed) => `${speed}×`,
  },
];

/** For example, from 10 to 300 in steps of 10: [10, 20, 30, ... 300]. */
function listValues({ min, max }, step) {
  const stepCount = Math.round((max - min) / step);
  // Computers add tiny errors to decimals (0.2 + 0.05 * 2 = 0.30000000000000004), so round.
  return Array.from({ length: stepCount + 1 }, (_, i) => Number((min + i * step).toFixed(2)));
}
