import * as THREE from "three";
import { addChalkGrain } from "./addChalkGrain.js";
import { drawPage } from "./drawPage.js";
import { PageCopy } from "./PageCopy.js";
import { getButtons } from "./pageButtons.js";

const PIXELS_PER_METRE = 900;

/** One half of the blackboard: it shows a page, and the buttons on that page can be pressed. */
export class BlackboardPanel {
  /** `onBackgroundPressed` runs when someone points at the panel, but not at a button. */
  constructor({ name, width, height, onBackgroundPressed }) {
    this.onBackgroundPressed = onBackgroundPressed;
    this.placedButtons = [];
    this.pen = createPen(width, height);
    this.texture = new THREE.CanvasTexture(this.pen.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8; // keeps the writing sharp from the side
    this.hitArea = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: this.texture, transparent: true })
    );
    this.copy = new PageCopy(name, { onFocus: (id) => this.#mark(id) });
  }

  /** Only draws when something is different, because drawing a big picture takes time. */
  show(page) {
    this.page = page;
    const signature = JSON.stringify([page, this.markedButtonId]);
    if (signature === this.shownSignature) return;
    this.shownSignature = signature;

    this.placedButtons = drawPage(this.pen, page, { markedButtonId: this.markedButtonId });
    addChalkGrain(this.pen);
    this.texture.needsUpdate = true;
    this.copy.show(page);
  }

  click({ uv }) {
    const placedButton = this.#getButtonAt(uv);
    if (!placedButton) {
      this.onBackgroundPressed();
      return;
    }
    getButtons(this.page).find(({ id }) => id === placedButton.id).onPress();
  }

  /** Returns whether there is something to press here. */
  hover(hit) {
    const button = hit && this.#getButtonAt(hit.uv);
    this.#mark(button?.id);
    return Boolean(button);
  }

  #mark(buttonId) {
    if (this.markedButtonId === buttonId) return;
    this.markedButtonId = buttonId;
    if (this.page) this.show(this.page);
  }

  /** `uv` says where on the panel a ray hit, from 0 to 1. Its y starts at the bottom. */
  #getButtonAt(uv) {
    const { width, height } = this.pen.canvas;
    const x = uv.x * width;
    const y = (1 - uv.y) * height;
    return this.placedButtons.find(
      (button) =>
        x >= button.x && x <= button.x + button.width && y >= button.y && y <= button.y + button.height
    );
  }
}

function createPen(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width * PIXELS_PER_METRE;
  canvas.height = height * PIXELS_PER_METRE;
  return canvas.getContext("2d");
}
