import * as THREE from "three";
import { BOARD_DEPTH } from "../boardLayout.js";
import { COLORS } from "./colors.js";
import { BASE_HEIGHT } from "./createBoardModel.js";
import { clearPicture, createTextPicture, writeLine } from "./textPicture.js";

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
  writeLine(picture.pen, bin, { color: COLORS.binNumber, y: 0.5, height: 0.8 });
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

    clearPicture(this);
    writeLine(this.pen, actual, { color: COLORS.actualNumber, y: 0.3, height: 0.36 });
    writeLine(this.pen, expected, { color: COLORS.expectedNumber, y: 0.72, height: 0.36 });
  }
}
