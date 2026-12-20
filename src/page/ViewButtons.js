/** The bar under the classroom: which thing to look at, and what is happening on the board. */
export class ViewButtons {
  constructor({ onViewChosen }) {
    this.caption = document.querySelector("#caption");
    this.buttons = [...document.querySelectorAll("[data-view]")];
    for (const button of this.buttons) {
      button.addEventListener("click", () => onViewChosen(button.dataset.view));
    }
  }

  showView(viewName) {
    for (const button of this.buttons) {
      button.setAttribute("aria-pressed", button.dataset.view === viewName);
    }
  }

  showCaption(text) {
    if (this.caption.textContent !== text) this.caption.textContent = text;
  }
}
