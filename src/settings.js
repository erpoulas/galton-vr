// The variables students can change, and how far each one can go.
export const LIMITS = {
  rowCount: { min: 3, max: 12 },
  chanceOfRight: { min: 0.2, max: 0.8 }, // any further and one bin would overflow
  ballCount: { min: 10, max: 300 },
};

export const DEFAULT_SETTINGS = { rowCount: 10, chanceOfRight: 0.5, ballCount: 300 };
