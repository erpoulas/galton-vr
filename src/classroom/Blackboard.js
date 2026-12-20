import * as THREE from "three";
import { BlackboardPanel } from "../blackboard/BlackboardPanel.js";
import { createLessonPage } from "../lesson/createLessonPage.js";
import { createResultsPage } from "../lesson/createResultsPage.js";
import { LESSON_PANEL, RESULTS_PANEL } from "./classroomLayout.js";

const SECONDS_BETWEEN_UPDATES = 0.12; // the balls land too quickly to rewrite the board each time

/** Both sides of the blackboard: the lesson on the left and the results on the right. */
export class Blackboard {
  /** `getState` returns everything the pages need to know. */
  constructor({ getState, onPanelPressed }) {
    this.getState = getState;
    this.secondsUntilUpdate = 0;
    this.lessonPanel = createPanel("Lesson", LESSON_PANEL, () => onPanelPressed("lesson"));
    this.resultsPanel = createPanel("Results", RESULTS_PANEL, () => onPanelPressed("results"));
    this.group = new THREE.Group();
    this.group.add(this.lessonPanel.hitArea, this.resultsPanel.hitArea);
  }

  /** Call this every frame. */
  update(secondsPassed) {
    this.secondsUntilUpdate -= secondsPassed;
    if (this.secondsUntilUpdate <= 0) this.rewrite();
  }

  rewrite() {
    this.secondsUntilUpdate = SECONDS_BETWEEN_UPDATES;
    const state = this.getState();
    this.lessonPanel.show(createLessonPage(state));
    this.resultsPanel.show(createResultsPage(state));
  }
}

function createPanel(name, { x, y, z, width, height }, onBackgroundPressed) {
  const panel = new BlackboardPanel({ name, width, height, onBackgroundPressed });
  panel.hitArea.position.set(x, y, z);
  return panel;
}
