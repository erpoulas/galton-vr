// The starting point: creates each part of the page and connects them.
import * as THREE from "three";
import { BoardInput } from "./BoardInput.js";
import { BoardView } from "./drawing/BoardView.js";
import { BASE_HEIGHT } from "./drawing/createBoardModel.js";
import { Lever } from "./drawing/Lever.js";
import { Stage } from "./drawing/Stage.js";
import { enableVirtualReality } from "./enableVirtualReality.js";
import { Experiment } from "./Experiment.js";
import { ComparePanel } from "./page/ComparePanel.js";
import { Controls } from "./page/Controls.js";
import { EquationPanel } from "./page/EquationPanel.js";
import { Tour } from "./page/Tour.js";
import { DEFAULT_SETTINGS } from "./settings.js";
import "./style.css";

const BALLS_DROPPED_AT_START = 30;
const LONGEST_FRAME_SECONDS = 0.05; // after a pause, carry on instead of racing to catch up
const BOARD_DISTANCE_IN_VR = 2.2; // metres in front of the person wearing the headset

// The numbers on the board are drawn as pictures, so their font has to be ready first.
await document.fonts.load('bold 20px "Atkinson Hyperlegible"').catch(() => {});

const experiment = new Experiment(DEFAULT_SETTINGS);
let selectedBin = 5;
let shownSimulation = null;
let shownLandedCount = null;
let shownSnapshotCount = null;
let boardView = null;

const board = new THREE.Group(); // stays in place while the boards inside it are swapped
board.position.set(0, BASE_HEIGHT, -BOARD_DISTANCE_IN_VR); // the base stands on the floor
const lever = new Lever();
board.add(lever.group);
replaceBoardView();
const stage = new Stage(document.querySelector("#stage"), new THREE.Box3().setFromObject(board));
stage.scene.add(board);
const boardInput = new BoardInput({
  stage,
  board,
  lever,
  onLeverMoved: moveLever,
  onBoardClicked: ({ x, y }) => {
    if (y < experiment.layout.binHeight) selectBin(experiment.layout.getBinIndexAt(x));
  },
});

const controls = new Controls({
  onDrop: (ballCount) => experiment.requestBalls(ballCount),
  onReset: () => experiment.restart(),
  onSettingChanged: (changes) => experiment.changeSettings(changes),
  onSpeedChanged: setSpeed,
});
const comparePanel = new ComparePanel({
  onGrow: () => {
    experiment.changeSettings({ ballCount: DEFAULT_SETTINGS.ballCount });
    experiment.startGrowing();
  },
  onCurvesChanged: (visibleCurves) => boardView.showCurves(visibleCurves),
});
const equationPanel = new EquationPanel({ onBinChanged: selectBin });
const tour = new Tour({ setUpStep: setUpTourStep, getState: () => ({ experiment, selectedBin }) });
enableVirtualReality({ stage, buttonContainer: document.querySelector("#vr"), boardInput });

setSpeed(1);
showNewExperiment();
experiment.requestBalls(BALLS_DROPPED_AT_START);
stage.startDrawing((secondsPassed) => {
  experiment.advance(Math.min(secondsPassed, LONGEST_FRAME_SECONDS));
  if (experiment.simulation !== shownSimulation) showNewExperiment();
  lever.animate(secondsPassed);
  boardView.balls.moveTo(experiment.simulation.getBallPositions());
  showProgress();
  if (experiment.landedCount !== shownLandedCount) showResults();
  if (experiment.snapshots.length !== shownSnapshotCount) showSnapshots();
  tour.update();
});

function replaceBoardView() {
  if (boardView) {
    board.remove(boardView.group);
    boardView.dispose();
  }
  boardView = new BoardView(experiment.layout, experiment.settings.ballCount);
  board.add(boardView.group);
}

/** The settings changed or the board was reset, so everything on the page has to follow. */
function showNewExperiment() {
  shownSimulation = experiment.simulation;
  replaceBoardView();
  boardView.showCurves(comparePanel.visibleCurves);
  controls.showSettings(experiment.settings);
  selectedBin = Math.min(selectedBin, experiment.settings.rowCount);
  boardView.selectBin(selectedBin);
  showResults();
  showSnapshots();
}

function showProgress() {
  controls.showProgress({
    landedCount: experiment.landedCount,
    ballCount: experiment.settings.ballCount,
    canDropMore: experiment.availableCount > 0,
  });
}

function showResults() {
  const { counts, binChances, landedCount, settings } = experiment;
  shownLandedCount = landedCount;
  boardView.showResults(counts, binChances.map((chance) => chance * landedCount));
  comparePanel.showMatch(counts, binChances);
  equationPanel.show({ bin: selectedBin, settings, counts });
}

function showSnapshots() {
  shownSnapshotCount = experiment.snapshots.length;
  comparePanel.showSnapshots(experiment.snapshots, experiment.binChances);
}

function moveLever(isPulled) {
  if (lever.isPulled === isPulled) return;
  lever.isPulled = isPulled;
  experiment.moveLever(isPulled);
}

function selectBin(bin) {
  selectedBin = bin;
  boardView.selectBin(bin);
  showResults();
}

function setSpeed(speed) {
  experiment.speed = speed;
  controls.showSpeed(speed);
}

function setUpTourStep({ settings, speed, selectedBin: bin, dropsAtStart }) {
  if (settings) experiment.changeSettings(settings);
  if (speed) setSpeed(speed);
  if (dropsAtStart) experiment.requestBalls(experiment.settings.ballCount);
  if (bin !== undefined) selectedBin = bin;
  showNewExperiment();
}
