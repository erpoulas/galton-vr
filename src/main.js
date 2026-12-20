// The starting point: creates each part of the board and connects them.
import * as THREE from "three";
import { BallQueue } from "./BallQueue.js";
import { getExpectedCounts } from "./bellCurve.js";
import { BALL_COUNT, PEG_ROWS } from "./boardLayout.js";
import { Controls } from "./Controls.js";
import { BallModels } from "./drawing/BallModels.js";
import { BellCurveLine } from "./drawing/BellCurveLine.js";
import { BinLabels } from "./drawing/BinLabels.js";
import { BASE_HEIGHT, createBoardModel } from "./drawing/createBoardModel.js";
import { Stage } from "./drawing/Stage.js";
import { enableVirtualReality } from "./enableVirtualReality.js";
import { GaltonSimulation, STEP_SECONDS } from "./GaltonSimulation.js";
import "./style.css";

const SECONDS_BETWEEN_BALLS = 0.14;
const BALLS_DROPPED_AT_START = 30;
const LONGEST_FRAME_SECONDS = 0.05; // after a pause, carry on instead of racing to catch up
const BOARD_DISTANCE_IN_VR = 2.2; // metres in front of the person wearing the headset

const simulation = new GaltonSimulation();
const queue = new BallQueue(SECONDS_BETWEEN_BALLS);

const ballModels = new BallModels();
const bellCurveLine = new BellCurveLine();
const binLabels = new BinLabels();

const board = createBoardModel();
board.add(ballModels.mesh, bellCurveLine.mesh, binLabels.group);
board.position.set(0, BASE_HEIGHT, -BOARD_DISTANCE_IN_VR); // the base stands on the floor

const stage = new Stage(document.querySelector("#stage"), new THREE.Box3().setFromObject(board));
stage.scene.add(board);

const controls = new Controls({ onDrop: requestBalls, onReset: resetBoard });
enableVirtualReality(stage, document.querySelector("#vr"), () => requestBalls(1));

let unsimulatedSeconds = 0;
let shownLandedCount = null;

requestBalls(BALLS_DROPPED_AT_START);
stage.startDrawing((secondsPassed) => {
  advanceSimulation(Math.min(secondsPassed, LONGEST_FRAME_SECONDS) * controls.speed);
  ballModels.moveTo(simulation.getBallPositions());
  showResults();
});

/** Balls in the funnel that nobody has asked for yet. */
function getAvailableBalls() {
  return simulation.waitingCount - queue.waitingCount;
}

function requestBalls(ballCount) {
  queue.add(Math.min(ballCount, getAvailableBalls()));
}

function resetBoard() {
  queue.clear();
  simulation.reset();
}

/** Physics needs small, equal steps, however fast or slow the screen refreshes. */
function advanceSimulation(seconds) {
  unsimulatedSeconds += seconds;
  while (unsimulatedSeconds >= STEP_SECONDS) {
    if (queue.releaseIfReady(STEP_SECONDS)) simulation.releaseBall();
    simulation.step();
    unsimulatedSeconds -= STEP_SECONDS;
  }
}

function showResults() {
  const counts = simulation.countBallsInBins();
  const landedCount = counts.reduce((total, count) => total + count, 0);
  controls.showProgress({ landedCount, ballCount: BALL_COUNT, canDropMore: getAvailableBalls() > 0 });

  if (landedCount === shownLandedCount) return;
  shownLandedCount = landedCount;
  binLabels.update(counts);
  bellCurveLine.update(getExpectedCounts(landedCount, PEG_ROWS));
}
