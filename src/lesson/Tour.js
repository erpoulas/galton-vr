import { TOUR_STEPS } from "./tourSteps.js";

/** Keeps track of where students are in the guided tour. */
export class Tour {
  /** `onStepChanged` gets the new step, or undefined when the tour ends. */
  constructor({ onStepChanged }) {
    this.onStepChanged = onStepChanged;
    this.stepIndex = null; // null means the tour is not running
  }

  get step() {
    return TOUR_STEPS[this.stepIndex];
  }

  get isFirstStep() {
    return this.stepIndex === 0;
  }

  get isLastStep() {
    return this.stepIndex === TOUR_STEPS.length - 1;
  }

  get progress() {
    return `${this.stepIndex + 1} of ${TOUR_STEPS.length}`;
  }

  start() {
    this.#goTo(0);
  }

  goBack() {
    if (!this.isFirstStep) this.#goTo(this.stepIndex - 1);
  }

  goForward() {
    if (this.isLastStep) this.leave();
    else this.#goTo(this.stepIndex + 1);
  }

  leave() {
    this.#goTo(null);
  }

  #goTo(stepIndex) {
    this.stepIndex = stepIndex;
    this.onStepChanged(this.step);
  }
}
