import { getMatchScore } from "../binomial.js";
import { CHALK } from "../blackboard/chalk.js";
import { SNAPSHOT_BALL_COUNTS } from "../Experiment.js";

const TOO_FEW_BELOW = 10; // balls
const MESSY_BELOW = 30; // balls
const CLEAR_FROM = 150; // balls

/** Shows how close the balls are to what the maths expects, now and at earlier moments. */
export function createComparePage({ experiment, visibleCurves, actions }) {
  const { counts, binChances, landedCount, snapshots } = experiment;
  return {
    blocks: [
      createCurveSwitch("showExpected", "Blue curve: what math expects", CHALK.blue),
      createCurveSwitch("showActual", "Red line: what really happened", CHALK.red),
      { type: "text", text: describeMatch(counts, binChances, landedCount) },
      {
        type: "charts",
        charts: SNAPSHOT_BALL_COUNTS.map((ballCount, index) =>
          createChart(ballCount, snapshots[index]?.counts, binChances)
        ),
      },
    ],
    footer: [[{ id: "grow", label: "Watch it grow", onPress: actions.watchItGrow }]],
  };

  function createCurveSwitch(curve, label, color) {
    return {
      type: "buttons",
      buttons: [
        {
          id: curve,
          label,
          color,
          isChecked: visibleCurves[curve],
          onPress: () => actions.toggleCurve(curve),
        },
      ],
    };
  }
}

function createChart(ballCount, counts, binChances) {
  const score = counts ? formatScore(counts, binChances) : "";
  return { counts, binChances, caption: [`${ballCount} balls`, score] };
}

function describeMatch(counts, binChances, landedCount) {
  if (landedCount < TOO_FEW_BELOW) return "Drop at least 10 balls to see how close they get.";
  return `*${formatScore(counts, binChances)} match.* ${getMatchNote(landedCount)}`;
}

function formatScore(counts, binChances) {
  return `${Math.round(getMatchScore(counts, binChances) * 100)}%`;
}

function getMatchNote(landedCount) {
  if (landedCount < MESSY_BELOW) return "With so few balls, it still looks random.";
  if (landedCount < CLEAR_FROM) return "A shape is starting to show.";
  return "With this many balls, the pattern is easy to see.";
}
