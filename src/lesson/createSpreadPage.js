import { getActualAverageAndSpread, getExpectedAverageAndSpread } from "../binomial.js";

/** An extra page that compares the average and the spread of the balls with the maths. */
export function createSpreadPage({ experiment: { settings, counts, landedCount } }) {
  const expected = getExpectedAverageAndSpread(settings.rowCount, settings.chanceOfRight);
  const actual = getActualAverageAndSpread(counts);
  const createRow = (label, name) => [
    label,
    expected[name].toFixed(1),
    landedCount > 0 ? actual[name].toFixed(1) : "–",
  ];

  return {
    blocks: [
      { type: "heading", text: "Average and spread" },
      {
        type: "table",
        rows: [
          ["", "Expected", "Actual"],
          createRow("Average", "average"),
          createRow("Spread", "spread"),
        ],
      },
      { type: "text", text: "The *average* is the middle of the bell: n × p." },
      {
        type: "text",
        text: "The *spread* is how far balls usually land from the average: √(n × p × (1 − p)).",
      },
      { type: "text", text: "About two thirds of the balls land within one spread of the average." },
    ],
  };
}
