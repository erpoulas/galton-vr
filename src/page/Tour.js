import { TOUR_STEPS } from "./tourSteps.js";

/** The sticky note that walks students through the board, one step at a time. */
export class Tour {
  /** `setUpStep` gets the board ready for a step. `getState` returns what is happening on it. */
  constructor({ setUpStep, getState }) {
    this.setUpStep = setUpStep;
    this.getState = getState;
    this.stepIndex = null; // null means the tour is not running

    this.note = document.querySelector("#tour");
    this.title = document.querySelector("#tour-title");
    this.result = document.querySelector("#tour-result");
    this.actionButton = document.querySelector("#tour-action");
    this.backButton = document.querySelector("#tour-back");
    this.nextButton = document.querySelector("#tour-next");
    this.startButton = document.querySelector("#start-tour");

    this.startButton.addEventListener("click", () => this.#goTo(0));
    this.backButton.addEventListener("click", () => this.#goTo(this.stepIndex - 1));
    this.nextButton.addEventListener("click", () => this.#goTo(this.stepIndex + 1));
    document.querySelector("#tour-close").addEventListener("click", () => this.#close());
    this.actionButton.addEventListener("click", () => this.#runAction());
  }

  get step() {
    return TOUR_STEPS[this.stepIndex];
  }

  /** Call this whenever something changes on the board. */
  update() {
    if (!this.step) return;
    const { getResult, action } = this.step;
    setText(this.result, getResult?.(this.getState()) ?? "");
    setText(this.actionButton, action?.getLabel(this.getState()) ?? "");
  }

  #goTo(stepIndex) {
    if (stepIndex >= TOUR_STEPS.length) {
      this.#close();
      return;
    }
    this.stepIndex = stepIndex;
    const { title, text, action, panel } = this.step;

    this.title.textContent = title;
    document.querySelector("#tour-text").innerHTML = text;
    document.querySelector("#tour-progress").textContent = `${stepIndex + 1} of ${TOUR_STEPS.length}`;
    this.actionButton.hidden = !action;
    this.backButton.disabled = stepIndex === 0;
    this.nextButton.textContent = stepIndex === TOUR_STEPS.length - 1 ? "Finish" : "Next";

    this.note.hidden = false;
    document.body.classList.add("is-touring");
    this.setUpStep(this.step);
    this.update();
    this.#showPanel(panel);
    this.title.focus({ preventScroll: true }); // so screen readers read the new step
  }

  /** On a phone the board can be below the note, so bring the results into view. */
  #runAction() {
    this.step.action.run(this.getState());
    const placeToWatch =
      document.querySelector(".is-highlighted") ?? document.querySelector("#stage");
    placeToWatch.scrollIntoView({ block: "start" });
  }

  /** Draw attention to the part of the page this step talks about, if there is one. */
  #showPanel(panelId) {
    this.#clearHighlight();
    window.scrollTo({ top: 0 });
    if (!panelId) return;
    const panel = document.querySelector(`#${panelId}`);
    panel.classList.add("is-highlighted");
    panel.parentElement.scrollTo({ top: 0 });
  }

  #clearHighlight() {
    document.querySelector(".is-highlighted")?.classList.remove("is-highlighted");
  }

  #close() {
    this.stepIndex = null;
    this.note.hidden = true;
    document.body.classList.remove("is-touring");
    this.#clearHighlight();
    this.startButton.focus({ preventScroll: true });
  }
}

/** Only touches the page when the text is new, so screen readers don't repeat themselves. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
