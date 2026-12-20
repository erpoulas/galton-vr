import { ABACUS_RODS } from "../settings.js";

/** Invisible sliders that do the same as the abacus, for keyboards and screen readers. */
export class KeyboardSliders {
  constructor({ onValueChanged, onFocusChanged }) {
    this.sliders = ABACUS_RODS.map((rod) => createSlider(rod, onValueChanged, onFocusChanged));
  }

  show(values) {
    for (const { input, rod } of this.sliders) {
      input.value = rod.values.indexOf(values[rod.name]);
      input.setAttribute("aria-valuetext", rod.format(values[rod.name]));
    }
  }
}

function createSlider(rod, onValueChanged, onFocusChanged) {
  const input = document.createElement("input");
  input.type = "range";
  input.max = rod.values.length - 1;
  input.dataset.rod = rod.name;
  input.setAttribute("aria-label", rod.label);
  input.addEventListener("input", () => onValueChanged(rod.name, rod.values[input.value]));
  input.addEventListener("focus", () => onFocusChanged(rod.name));
  input.addEventListener("blur", () => onFocusChanged(undefined));
  document.querySelector("#abacus-copy").append(input);
  return { input, rod };
}
