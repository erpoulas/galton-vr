// What the guided tour says and does. Each step can have:
//   settings      how to set up the board when the step starts
//   speed         how fast the balls fall
//   dropsAtStart  whether the balls drop as soon as the step starts
//   paragraphs    what it says, where *stars* make words stand out
//   table         a small table under the text
//   panel         the page to open on the right side of the blackboard
//   action        a button: its label and what it does. The label can change with the board
//   getResult     a sentence about what just happened on the board
import { DEFAULT_SETTINGS, LIMITS } from "../settings.js";

export const TOUR_STEPS = [
  {
    title: "Start with one ball",
    paragraphs: [
      "This board has 3 rows of pegs. At each peg, the ball goes left or right. It's pure chance, like flipping a coin.",
      "Drop a ball and follow it down.",
    ],
    settings: { rowCount: 3, chanceOfRight: 0.5, ballCount: 50 },
    speed: 0.5,
    action: { getLabel: () => "Drop 1 ball", run: ({ experiment }) => dropBalls(experiment, 1) },
    getResult: ({ experiment }) => describeLastPath(experiment),
  },
  {
    title: "Count the paths",
    paragraphs: [
      "To reach bin 0, a ball has to go left, left, left. That's the only way.",
      "Bin 1 needs one right, and it can come first, second or third. That's 3 ways.",
      "Drop 40 balls. Do the piles look like 1, 3, 3, 1?",
    ],
    table: [
      ["Bin", "0", "1", "2", "3"],
      ["Paths", "1", "3", "3", "1"],
    ],
    settings: { rowCount: 3, chanceOfRight: 0.5, ballCount: 50 },
    speed: 2,
    action: { getLabel: () => "Drop 40 balls", run: ({ experiment }) => dropBalls(experiment, 40) },
  },
  {
    title: "Make a guess",
    paragraphs: [
      "Now there are 10 rows and 11 bins, numbered 0 to 10.",
      "*Tap the bin* you think will get the most balls. Then drop 100 and see.",
    ],
    settings: { rowCount: 10, chanceOfRight: 0.5, ballCount: 100 },
    speed: 2,
    selectedBin: 0,
    action: { getLabel: () => "Drop 100 balls", run: ({ experiment }) => dropBalls(experiment, 100) },
    getResult: ({ experiment, selectedBin }) => describeGuess(experiment, selectedBin),
  },
  {
    title: "Why the middle wins",
    paragraphs: [
      "There's 1 path to bin 0: go left all 10 times.",
      "There are *252 paths* to bin 5. Any mix of 5 lefts and 5 rights gets you there.",
      "Every path is equally likely. So the bin with the most paths gets the most balls.",
    ],
    selectedBin: 5,
  },
  {
    title: "Write it as math",
    paragraphs: [
      "This equation gives the chance of landing in any bin. In words:",
      "*number of paths × chance of one path*",
      "Tap different bins and watch the numbers change.",
    ],
    selectedBin: 5,
    panel: "math",
  },
  {
    title: "More balls, clearer shape",
    paragraphs: [
      "The smooth blue curve shows what math expects. The red line shows the real piles.",
      "With only 10 balls, the match comes down to luck. Watch what happens as you add more.",
    ],
    settings: DEFAULT_SETTINGS,
    speed: 4,
    panel: "compare",
    action: { getLabel: () => "Watch it grow", run: ({ experiment }) => experiment.startGrowing() },
    getResult: ({ experiment }) =>
      experiment.snapshots.length === 4
        ? "Each ball is random, but a big group is easy to predict. That's called the law of large numbers."
        : "",
  },
  {
    title: "Why a bell?",
    paragraphs: [
      "Each peg is only left or right. But a ball's final spot adds up *all* of its lefts and rights.",
      "Adding up lots of small random things makes a bell curve. That's the *Central Limit Theorem*. Add rows and watch it happen.",
      "*More balls* make the piles match the blue curve better. *More rows* change the blue curve itself into a smoother bell.",
    ],
    settings: { rowCount: 3, chanceOfRight: 0.5, ballCount: 200 },
    speed: 4,
    dropsAtStart: true,
    action: {
      getLabel: ({ experiment }) => (hasMostRows(experiment) ? "Back to 3 rows" : "Add 3 rows"),
      run: ({ experiment }) => addRows(experiment),
    },
    getResult: ({ experiment }) =>
      hasMostRows(experiment)
        ? "12 rows, and now it looks like a bell."
        : `${experiment.settings.rowCount} rows`,
  },
  {
    title: "Use an unfair coin",
    paragraphs: [
      "Now every peg sends the ball right 70% of the time.",
      "Where do you think the biggest pile will be? Drop the balls to check.",
    ],
    settings: { rowCount: 10, chanceOfRight: 0.7, ballCount: 200 },
    speed: 4,
    action: { getLabel: () => "Drop 200 balls", run: ({ experiment }) => dropBalls(experiment, 200) },
    getResult: ({ experiment }) =>
      experiment.landedCount === 200
        ? `Bin ${getFullestBin(experiment.counts)} won. 70% of 10 rows is 7, so math expects bin 7.`
        : "",
  },
  {
    title: "Your turn",
    paragraphs: [
      "Slide the beads on the abacus to change the rows, the chance and the number of balls. Before you drop them, guess what the shape will look like.",
      "You can also hold down the red lever to pour balls. How few do you need to see a bell?",
    ],
    settings: DEFAULT_SETTINGS,
    speed: 1,
  },
];

/** Drops more balls, starting over when the funnel doesn't have enough left. */
function dropBalls(experiment, ballCount) {
  if (experiment.availableCount < ballCount) experiment.restart();
  experiment.requestBalls(ballCount);
}

const ROWS_ADDED = 3;

function hasMostRows(experiment) {
  return experiment.settings.rowCount === LIMITS.rowCount.max;
}

/** Goes from 3 to 6, 9 and 12 rows, then back to 3, dropping every ball each time. */
function addRows(experiment) {
  const rowCount = hasMostRows(experiment)
    ? LIMITS.rowCount.min
    : experiment.settings.rowCount + ROWS_ADDED;
  experiment.changeSettings({ rowCount });
  experiment.requestBalls(experiment.settings.ballCount);
}

/** For example: "Right, left, right. That's 2 rights, so it landed in bin 2." */
function describeLastPath(experiment) {
  const path = experiment.simulation.lastReleasedBall?.path ?? [];
  if (path.length === 0) return "";

  const words = path.join(", ");
  const sentence = `${words[0].toUpperCase()}${words.slice(1)}`;
  if (path.length < experiment.settings.rowCount) return `${sentence}...`;

  const rightCount = path.filter((direction) => direction === "right").length;
  const rights = rightCount === 1 ? "1 right" : `${rightCount} rights`;
  return `${sentence}. That's ${rights}, so it goes to bin ${rightCount}.`;
}

function describeGuess(experiment, selectedBin) {
  if (experiment.landedCount < experiment.settings.ballCount) return `Your guess: bin ${selectedBin}`;

  const fullestBin = getFullestBin(experiment.counts);
  const winner = `Bin ${fullestBin} won with ${experiment.counts[fullestBin]} balls.`;
  return selectedBin === fullestBin
    ? `You got it! ${winner}`
    : `${winner} Your bin ${selectedBin} got ${experiment.counts[selectedBin]}.`;
}

function getFullestBin(counts) {
  return counts.indexOf(Math.max(...counts));
}
