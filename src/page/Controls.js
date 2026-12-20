import { LIMITS } from "../settings.js";

const SPEEDS = [0.25, 0.5, 1, 2, 4]; // times real life

/** The drop buttons and sliders. It only reports what was pressed and shows what it is told. */
export class Controls {
  constructor({ onDrop, onReset, onSettingChanged, onSpeedChanged }) {
    this.dropButtons = [...document.querySelectorAll("[data-drop-count]")];
    this.status = document.querySelector("#status");
    this.speedSlider = document.querySelector("#speed");
    this.settingSliders = {
      rowCount: createSlider("#row-count", LIMITS.rowCount, String),
      chanceOfRight: createSlider("#chance", LIMITS.chanceOfRight, formatPercent),
      ballCount: createSlider("#ball-count", LIMITS.ballCount, String),
    };

    for (const button of this.dropButtons) {
      const { dropCount } = button.dataset;
      const ballCount = dropCount === "all" ? Infinity : Number(dropCount);
      button.addEventListener("click", () => onDrop(ballCount));
    }
    document.querySelector("#reset").addEventListener("click", onReset);
    for (const [name, slider] of Object.entries(this.settingSliders)) {
      slider.input.addEventListener("input", () => {
        onSettingChanged({ [name]: Number(slider.input.value) });
      });
    }
    this.speedSlider.addEventListener("input", () => {
      onSpeedChanged(SPEEDS[this.speedSlider.value]);
    });
    window.addEventListener("keydown", (event) => {
      if (isSpaceOutsideAControl(event)) {
        event.preventDefault(); // space would also scroll the page
        onDrop(1);
      }
    });
  }

  showSettings(settings) {
    for (const [name, slider] of Object.entries(this.settingSliders)) {
      slider.input.value = settings[name];
      slider.output.textContent = slider.format(settings[name]);
    }
  }

  showSpeed(speed) {
    this.speedSlider.value = SPEEDS.indexOf(speed);
    document.querySelector("#speed-text").textContent = speed === 1 ? "normal" : `${speed}×`;
  }

  showProgress({ landedCount, ballCount, canDropMore }) {
    for (const button of this.dropButtons) button.disabled = !canDropMore;
    this.status.textContent =
      landedCount === ballCount
        ? `All ${ballCount} balls landed`
        : `${landedCount} of ${ballCount} balls landed`;
  }
}

function createSlider(selector, { min, max }, format) {
  const input = document.querySelector(selector);
  input.min = min;
  input.max = max;
  return { input, output: document.querySelector(`${selector}-text`), format };
}

function formatPercent(fraction) {
  return `${Math.round(fraction * 100)}%`;
}

/** Space already "clicks" a button that is selected, so it must not drop a second ball. */
function isSpaceOutsideAControl(event) {
  const isInsideAControl = event.target.closest?.("button, input, summary");
  return event.code === "Space" && !event.repeat && !isInsideAControl;
}
