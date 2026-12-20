import * as THREE from "three";
import { BOARD_DEPTH } from "../boardLayout.js";
import { COLORS } from "./colors.js";
import { BASE_HEIGHT } from "./createBoardModel.js";

const PIXELS_PER_METRE = 700;
const WIDEST_LABEL = 0.3;
const WIDEST_BIN_NUMBER = 0.17;
const LABEL_Z = BOARD_DEPTH / 2 + 0.03;

/** The numbers under each bin. They are part of the 3D board, so they show up in VR too. */
export class BinLabels {
  constructor(layout) {
    this.group = new THREE.Group();
    this.labels = Array.from({ length: layout.binCount }, (_, bin) => {
      const label = new BinLabel(Math.min(WIDEST_LABEL, layout.pegSpacing));
      label.mesh.position.set(layout.getBinCenterX(bin), -BASE_HEIGHT / 2, LABEL_Z);
      this.group.add(label.mesh, createBinNumber(layout, bin));
      return label;
    });
  }

  update(counts, expectedCounts) {
    this.labels.forEach((label, bin) => label.show(counts[bin], Math.round(expectedCounts[bin])));
  }
}

/** The bin's own number, pencilled on the paper at the top of the bin. */
function createBinNumber(layout, bin) {
  const size = Math.min(WIDEST_BIN_NUMBER, layout.pegSpacing * 0.7);
  const picture = createTextPicture(size, size);
  writeText(picture.pen, bin, { color: COLORS.binNumber, y: 0.5, height: 0.8 });
  picture.mesh.position.set(
    layout.getBinCenterX(bin),
    layout.binHeight - size / 2 - 0.02,
    -BOARD_DEPTH / 2 + 0.01
  );
  return picture.mesh;
}

/** How many balls really landed, in ink, with the expected number in blue below it. */
class BinLabel {
  constructor(width) {
    Object.assign(this, createTextPicture(width, BASE_HEIGHT));
  }

  show(actual, expected) {
    const text = `${actual}/${expected}`;
    if (text === this.shownText) return;
    this.shownText = text;

    this.pen.clearRect(0, 0, this.pen.canvas.width, this.pen.canvas.height);
    writeText(this.pen, actual, { color: COLORS.actualNumber, y: 0.3, height: 0.36 });
    writeText(this.pen, expected, { color: COLORS.expectedNumber, y: 0.72, height: 0.36 });
    this.mesh.material.map.needsUpdate = true;
  }
}

/** A see-through rectangle in the 3D scene, and the pen to write on it. */
function createTextPicture(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width * PIXELS_PER_METRE;
  canvas.height = height * PIXELS_PER_METRE;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true })
  );
  return { pen: canvas.getContext("2d"), mesh };
}

/** Writes in the middle of the picture. `y` and `height` are fractions of its height. */
function writeText(pen, text, { color, y, height }) {
  const { canvas } = pen;
  pen.fillStyle = color;
  pen.font = `bold ${canvas.height * height}px "Atkinson Hyperlegible", sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText(text, canvas.width / 2, canvas.height * y, canvas.width * 0.94);
}
