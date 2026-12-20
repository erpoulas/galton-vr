import { getMatchScore, sum } from "../binomial.js";
import { SNAPSHOT_BALL_COUNTS } from "../Experiment.js";
import { createMiniChart } from "./createMiniChart.js";

const TOO_FEW_BELOW = 10; // balls
const MESSY_BELOW = 30; // balls
const CLEAR_FROM = 150; // balls

/** Shows how close the balls are to what the maths expects, now and at earlier moments. */
export class ComparePanel {
  constructor({ onGrow, onCurvesChanged }) {
    this.showExpected = document.querySelector("#show-expected");
    this.showActual = document.querySelector("#show-actual");
    this.snapshots = document.querySelector("#snapshots");

    document.querySelector("#grow").addEventListener("click", onGrow);
    for (const checkbox of [this.showExpected, this.showActual]) {
      checkbox.addEventListener("change", () => onCurvesChanged(this.visibleCurves));
    }
  }

  get visibleCurves() {
    return { showExpected: this.showExpected.checked, showActual: this.showActual.checked };
  }

  showMatch(counts, binChances) {
    const landedCount = sum(counts);
    document.querySelector("#match-score").textContent =
      landedCount < TOO_FEW_BELOW ? "" : `${Math.round(getMatchScore(counts, binChances) * 100)}% match.`;
    document.querySelector("#match-note").textContent = getMatchNote(landedCount);
  }

  showSnapshots(snapshots, binChances) {
    this.snapshots.innerHTML = SNAPSHOT_BALL_COUNTS.map((ballCount, index) => {
      const counts = snapshots[index]?.counts;
      const score = counts ? `${Math.round(getMatchScore(counts, binChances) * 100)}%` : "";
      return `<figure>
        ${createMiniChart(counts, binChances)}
        <figcaption>${ballCount} balls<br /><b>${score}</b></figcaption>
      </figure>`;
    }).join("");
  }
}

function getMatchNote(landedCount) {
  if (landedCount < TOO_FEW_BELOW) return "Drop at least 10 balls to see how close they get.";
  if (landedCount < MESSY_BELOW) return "With so few balls, it still looks random.";
  if (landedCount < CLEAR_FROM) return "A shape is starting to show.";
  return "With this many balls, the pattern is easy to see.";
}
