/** The buttons, slider and message on the page. It only reports clicks and shows text. */
export class Controls {
  constructor({ onDrop, onReset }) {
    this.dropButtons = [...document.querySelectorAll("[data-drop-count]")];
    this.speedSlider = document.querySelector("#speed");
    this.speedText = document.querySelector("#speed-text");
    this.status = document.querySelector("#status");

    for (const button of this.dropButtons) {
      button.addEventListener("click", () => onDrop(Number(button.dataset.dropCount)));
    }
    document.querySelector("#reset").addEventListener("click", onReset);
    this.speedSlider.addEventListener("input", () => this.#showSpeed());
    window.addEventListener("keydown", (event) => {
      if (isSpaceOutsideAControl(event)) onDrop(1);
    });
    this.#showSpeed();
  }

  /** How many times faster than real life the balls should fall. */
  get speed() {
    return Number(this.speedSlider.value);
  }

  showProgress({ landedCount, ballCount, canDropMore }) {
    for (const button of this.dropButtons) button.disabled = !canDropMore;

    const isFinished = landedCount === ballCount;
    const message = isFinished
      ? `All ${ballCount} balls landed. Reset to go again.`
      : `${landedCount} of ${ballCount} balls landed`;
    if (this.status.textContent !== message) this.status.textContent = message;
  }

  #showSpeed() {
    this.speedText.textContent = `${this.speed}×`;
  }
}

/** Space already "clicks" a button that is selected, so it must not drop a second ball. */
function isSpaceOutsideAControl(event) {
  return event.code === "Space" && !event.repeat && !event.target.closest?.("button, input");
}
