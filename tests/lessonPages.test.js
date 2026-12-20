import assert from "node:assert/strict";
import { test } from "node:test";
import { getButtons } from "../src/blackboard/pageButtons.js";
import { toPlainText } from "../src/blackboard/chalkText.js";
import { Experiment } from "../src/Experiment.js";
import { createLessonPage } from "../src/lesson/createLessonPage.js";
import { createResultsPage } from "../src/lesson/createResultsPage.js";
import { Tour } from "../src/lesson/Tour.js";
import { TOUR_STEPS } from "../src/lesson/tourSteps.js";
import { DEFAULT_SETTINGS } from "../src/settings.js";

function createState(changes = {}) {
  const calls = [];
  const write = (action) => (value) => calls.push([action, value]);
  return {
    calls,
    experiment: new Experiment(DEFAULT_SETTINGS),
    selectedBin: 5,
    openPage: "compare",
    visibleCurves: { showExpected: true, showActual: false },
    tour: new Tour({ onStepChanged: () => {} }),
    actions: {
      dropBalls: write("drop"),
      openPage: write("open"),
      selectBin: write("select"),
      toggleCurve: write("toggle"),
    },
    ...changes,
  };
}

const press = (page, id) => getButtons(page).find((button) => button.id === id).onPress();
const read = (page) => page.blocks.map((block) => block.text && toPlainText(block.text)).join(" ");

test("the tour walks through every step, and then the welcome page is back", () => {
  const state = createState();
  press(createLessonPage(state), "start-tour");
  for (const { title } of TOUR_STEPS) {
    assert.equal(createLessonPage(state).blocks[0].text, title);
    press(createLessonPage(state), "next");
  }
  assert.equal(createLessonPage(state).blocks[0].text, "Galton Board");
});

test("there is no going back from the first step of the tour", () => {
  const state = createState();
  state.tour.start();
  state.tour.goBack();
  assert.equal(state.tour.stepIndex, 0);
});

test("the tour explains the difference between more balls and more rows", () => {
  const { paragraphs } = TOUR_STEPS.find((step) => step.title === "Why a bell?");
  const text = paragraphs.join(" ");
  for (const idea of ["Central Limit Theorem", "More balls", "More rows"]) assert.ok(text.includes(idea));
});

test("the drop buttons can't be pressed when the funnel is empty", () => {
  const state = createState();
  const isDropDisabled = () =>
    getButtons(createLessonPage(state)).find((button) => button.id === "Drop 1").isDisabled;
  assert.equal(isDropDisabled(), false);
  state.experiment.requestBalls(Infinity);
  assert.equal(isDropDisabled(), true);
});

test("the math page fills in the equation for the chosen bin", () => {
  const page = createResultsPage(createState({ openPage: "math" }));
  assert.match(read(page), /P\(5\) = 252 × 0\.5\^5 × 0\.5\^5/);
  assert.match(read(page), /P\(5\) = 24\.6%/);
});

test("the bin buttons stop at the first and last bin", () => {
  const getDisabledButtons = (selectedBin) =>
    getButtons(createResultsPage(createState({ openPage: "math", selectedBin })))
      .filter((button) => button.isDisabled)
      .map((button) => button.id);
  assert.deepEqual(getDisabledButtons(0), ["previous-bin"]);
  assert.deepEqual(getDisabledButtons(5), []);
  assert.deepEqual(getDisabledButtons(10), ["next-bin"]);
});

test("the results side can switch pages and curves", () => {
  const state = createState();
  const page = createResultsPage(state);
  press(page, "spread");
  press(page, "showActual");
  assert.deepEqual(state.calls, [["open", "spread"], ["toggle", "showActual"]]);
});
