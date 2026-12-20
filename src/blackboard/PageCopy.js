import { toPlainText } from "./chalkText.js";
import { getButtons } from "./pageButtons.js";

/**
 * Chalk is only a picture to a computer, so screen readers and the Tab key can't use it. This
 * keeps an invisible copy of a page, with real text and real buttons, that they can use.
 */
export class PageCopy {
  constructor(name, { onFocus }) {
    this.onFocus = onFocus;
    this.buttons = new Map();
    this.section = document.createElement("section");
    this.section.className = "visually-hidden";
    this.section.setAttribute("aria-label", name);
    this.text = document.createElement("div");
    this.liveText = document.createElement("p");
    this.liveText.setAttribute("aria-live", "polite");
    this.section.append(this.text, this.liveText);
    document.querySelector("#blackboard-copy").append(this.section);
  }

  show(page) {
    const isLive = (block) => block.isLive;
    setText(this.text, page.blocks.filter((block) => !isLive(block)).map(describeBlock).join(" "));
    setText(this.liveText, page.blocks.filter(isLive).map(describeBlock).join(" "));
    this.#showButtons(getButtons(page));
  }

  /** Keeps buttons that are still on the page, so the one being used stays selected. */
  #showButtons(buttons) {
    const ids = buttons.map((button) => button.id);
    for (const [id, element] of this.buttons) {
      if (ids.includes(id)) continue;
      element.remove();
      this.buttons.delete(id);
    }
    for (const { id, label, name, isDisabled, isChecked, isSelected, onPress } of buttons) {
      const element = this.buttons.get(id) ?? this.#addButton(id);
      setText(element, name ?? label);
      element.disabled = Boolean(isDisabled);
      element.onclick = onPress;
      const isOn = isChecked ?? isSelected;
      if (isOn !== undefined) element.setAttribute("aria-pressed", isOn);
    }
  }

  #addButton(id) {
    const element = document.createElement("button");
    element.type = "button";
    element.dataset.button = id;
    element.addEventListener("focus", () => this.onFocus(id));
    element.addEventListener("blur", () => this.onFocus(undefined));
    this.section.append(element);
    this.buttons.set(id, element);
    return element;
  }
}

function describeBlock({ text, rows, charts }) {
  if (text) return toPlainText(text);
  if (rows) return rows.map((cells) => cells.join(", ")).join(". ");
  if (charts) return charts.map((chart) => chart.caption.join(": ")).join(", ");
  return "";
}

/** Only touches the page when the text is new, so screen readers don't repeat themselves. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
