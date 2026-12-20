import * as THREE from "three";
import * as layout from "../boardLayout.js";
import { COLORS } from "./colors.js";
import { BASE_HEIGHT } from "./createBoardModel.js";

const TEXTURE_SIZE = 128; // pixels
const LABEL_SIZE = layout.PEG_SPACING;
const LABEL_Z = layout.BOARD_DEPTH / 2 + 0.03;

/** The number under each bin. They are part of the 3D board, so they show up in VR too. */
export class BinLabels {
  constructor() {
    this.group = new THREE.Group();
    this.labels = Array.from({ length: layout.BIN_COUNT }, (_, bin) => {
      const label = new NumberLabel();
      label.mesh.position.set(layout.getBinCenterX(bin), -BASE_HEIGHT / 2, LABEL_Z);
      this.group.add(label.mesh);
      return label;
    });
  }

  update(counts) {
    counts.forEach((count, bin) => this.labels[bin].show(count));
  }
}

/** One number, written on a small see-through square. */
class NumberLabel {
  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = TEXTURE_SIZE;
    canvas.height = TEXTURE_SIZE;
    this.pen = canvas.getContext("2d");
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(LABEL_SIZE, LABEL_SIZE),
      new THREE.MeshBasicMaterial({ map: this.texture, transparent: true })
    );
    this.show(0);
  }

  show(number) {
    if (number === this.shownNumber) return;
    this.shownNumber = number;

    this.pen.clearRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    this.pen.fillStyle = COLORS.label;
    this.pen.font = "bold 72px system-ui, sans-serif";
    this.pen.textAlign = "center";
    this.pen.textBaseline = "middle";
    this.pen.fillText(number, TEXTURE_SIZE / 2, TEXTURE_SIZE / 2);
    this.texture.needsUpdate = true;
  }
}
