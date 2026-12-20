// The starting point: creates each part of the classroom and connects them.
import { Abacus } from "./classroom/Abacus.js";
import { Blackboard } from "./classroom/Blackboard.js";
import { CameraGuide } from "./classroom/CameraGuide.js";
import { createFurniture } from "./classroom/createFurniture.js";
import { createRoom } from "./classroom/createRoom.js";
import { Eraser } from "./classroom/Eraser.js";
import { GaltonBoard } from "./classroom/GaltonBoard.js";
import { Lever } from "./drawing/Lever.js";
import { Stage } from "./drawing/Stage.js";
import { enableVirtualReality } from "./enableVirtualReality.js";
import { Experiment } from "./Experiment.js";
import { describeProgress } from "./lesson/createLessonPage.js";
import { Tour } from "./lesson/Tour.js";
import { KeyboardSliders } from "./page/KeyboardSliders.js";
import { ViewButtons } from "./page/ViewButtons.js";
import { DEFAULT_SETTINGS } from "./settings.js";
import { TouchInput } from "./TouchInput.js";
import "./style.css";

const BALLS_DROPPED_AT_START = 30;
const LONGEST_FRAME_SECONDS = 0.05; // after a pause, carry on instead of racing to catch up
const FONTS = ['20px "Patrick Hand"', '20px "Fredericka the Great"', 'bold 20px "Atkinson Hyperlegible"'];

// Writing in the classroom is drawn as pictures, so the fonts have to be ready first.
await Promise.all(FONTS.map((font) => document.fonts.load(font))).catch(() => {});

const experiment = new Experiment(DEFAULT_SETTINGS);
let selectedBin = 5;
let openPage = "compare";
let hasChosenView = false;
let visibleCurves = { showExpected: true, showActual: true };
let shownSimulation = null;
let shownLandedCount = null;

const stage = new Stage(document.querySelector("#stage"));
const cameraGuide = new CameraGuide(stage.camera, stage.renderer.domElement);
const tour = new Tour({ onStepChanged: setUpTourStep });
const lever = new Lever({ onMoved: (isPulled) => experiment.moveLever(isPulled) });
const galtonBoard = new GaltonBoard({ lever, onPressed: pressGaltonBoard });
const abacus = new Abacus({ onValueChanged: changeValue });
const eraser = new Eraser({ onPressed: () => experiment.restart() });
const blackboard = new Blackboard({
  onPanelPressed: lookAt,
  getState: () => ({
    experiment, selectedBin, tour, openPage, visibleCurves,
    actions: { dropBalls, runTourAction, watchItGrow, toggleCurve, selectBin, openPage: showPage },
  }),
});
stage.scene.add(
  createRoom(), createFurniture(), galtonBoard.group, abacus.group, eraser.group, blackboard.group
);

const keyboardSliders = new KeyboardSliders({
  onValueChanged: changeValue,
  onFocusChanged: (name) => abacus.markRod(name),
});
const viewButtons = new ViewButtons({ onViewChosen: lookAt });
const touchInput = new TouchInput({
  canvas: stage.renderer.domElement,
  camera: stage.camera,
  touchables: [lever, galtonBoard, eraser, ...abacus.rods, blackboard.lessonPanel, blackboard.resultsPanel],
  onHoldingChanged: (isHolding) => (cameraGuide.isDragAllowed = !isHolding),
});
enableVirtualReality({ stage, buttonContainer: document.querySelector("#vr"), touchInput });
window.addEventListener("keydown", dropBallWithSpaceBar);

stage.fitToContainer(() => (hasChosenView ? cameraGuide.fitView() : showFirstView()));
experiment.requestBalls(BALLS_DROPPED_AT_START);
stage.startDrawing((secondsPassed) => {
  experiment.advance(Math.min(secondsPassed, LONGEST_FRAME_SECONDS));
  if (experiment.simulation !== shownSimulation) showNewExperiment();
  if (experiment.landedCount !== shownLandedCount) showResults();
  galtonBoard.view.balls.moveTo(experiment.simulation.getBallPositions());
  lever.animate(secondsPassed);
  eraser.animate(secondsPassed);
  blackboard.update(secondsPassed);
  viewButtons.showCaption(describeWhatHappened());
  if (stage.renderer.xr.isPresenting) touchInput.updateHands();
  else cameraGuide.update(secondsPassed);
});

/** The settings changed or the board was wiped, so the board and the abacus have to follow. */
function showNewExperiment() {
  shownSimulation = experiment.simulation;
  selectedBin = Math.min(selectedBin, experiment.settings.rowCount);
  galtonBoard.showNewExperiment(experiment);
  galtonBoard.view.showCurves(visibleCurves);
  galtonBoard.view.selectBin(selectedBin);
  showValues();
  showResults();
}

function showResults() {
  const { counts, binChances, landedCount } = experiment;
  shownLandedCount = landedCount;
  galtonBoard.view.showResults(counts, binChances.map((chance) => chance * landedCount));
}

function showValues() {
  const values = { ...experiment.settings, speed: experiment.speed };
  abacus.show(values);
  keyboardSliders.show(values);
}

function describeWhatHappened() {
  return tour.step?.getResult?.({ experiment, selectedBin }) || describeProgress(experiment);
}

function changeValue(name, value) {
  if (name === "speed") experiment.speed = value;
  else experiment.changeSettings({ [name]: value });
  showValues();
}

function dropBalls(ballCount) {
  experiment.requestBalls(ballCount);
  watchBoard();
}

function runTourAction() {
  tour.step.action.run({ experiment, selectedBin });
  watchBoard();
}

function watchItGrow() {
  experiment.changeSettings({ ballCount: DEFAULT_SETTINGS.ballCount });
  experiment.startGrowing();
}

/** A phone shows one thing at a time, and the falling balls are the thing to look at. */
function watchBoard() {
  if (cameraGuide.isSmallScreen) lookAt("board");
}

/** A page inside a pop-up can start out tiny and grow, so this can run more than once. */
function showFirstView() {
  const viewName = cameraGuide.isSmallScreen ? "board" : "room";
  cameraGuide.walkIn(viewName);
  viewButtons.showView(viewName);
}

function lookAt(viewName) {
  hasChosenView = true;
  cameraGuide.goTo(viewName);
  viewButtons.showView(viewName);
}

function pressGaltonBoard(bin) {
  if (bin === undefined) lookAt("board");
  else selectBin(bin);
}

function selectBin(bin) {
  selectedBin = bin;
  galtonBoard.view.selectBin(bin);
  blackboard.rewrite();
}

function showPage(page) {
  openPage = page;
  blackboard.rewrite();
}

function toggleCurve(curve) {
  visibleCurves = { ...visibleCurves, [curve]: !visibleCurves[curve] };
  galtonBoard.view.showCurves(visibleCurves);
  blackboard.rewrite();
}

function setUpTourStep(step) {
  if (step) {
    const { settings, speed, selectedBin: bin, dropsAtStart, panel } = step;
    if (bin !== undefined) selectedBin = bin;
    if (speed) experiment.speed = speed;
    if (panel) openPage = panel;
    if (settings) experiment.changeSettings(settings);
    if (dropsAtStart) experiment.requestBalls(experiment.settings.ballCount);
  }
  showNewExperiment();
  blackboard.rewrite();
}

/** Space already "clicks" a button that is selected, so it must not drop a second ball. */
function dropBallWithSpaceBar(event) {
  if (event.code !== "Space" || event.repeat || event.target.closest?.("button, input")) return;
  event.preventDefault();
  dropBalls(1);
}
