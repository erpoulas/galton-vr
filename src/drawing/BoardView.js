import * as THREE from "three";
import { BOARD_DEPTH, DIVIDER_THICKNESS } from "../boardLayout.js";
import { BallModels } from "./BallModels.js";
import { BinLabels } from "./BinLabels.js";
import { COLORS } from "./colors.js";
import { createBoardModel } from "./createBoardModel.js";
import { ActualCurve, ExpectedCurve } from "./curves.js";

/** Draws one experiment: its board, its balls and its results. */
export class BoardView {
  constructor(layout, ballCount) {
    this.layout = layout;
    this.hasResults = false;
    this.visibleCurves = { showExpected: true, showActual: true };
    this.balls = new BallModels(ballCount);
    this.labels = new BinLabels(layout);
    this.expectedCurve = new ExpectedCurve(layout);
    this.actualCurve = new ActualCurve(layout);
    this.highlight = createBinHighlight(layout);

    this.group = createBoardModel(layout);
    this.group.add(
      this.balls.mesh,
      this.labels.group,
      this.expectedCurve.mesh,
      this.actualCurve.mesh,
      this.highlight
    );
  }

  showResults(counts, expectedCounts) {
    this.hasResults = counts.some((count) => count > 0);
    this.#updateCurveVisibility();
    this.labels.update(counts, expectedCounts);
    this.expectedCurve.update(expectedCounts);
    this.actualCurve.update(counts);
  }

  showCurves(visibleCurves) {
    this.visibleCurves = visibleCurves;
    this.#updateCurveVisibility();
  }

  selectBin(bin) {
    this.highlight.position.x = this.layout.getBinCenterX(bin);
  }

  /** With no balls in the bins both curves would be flat, so there is nothing to show. */
  #updateCurveVisibility() {
    this.expectedCurve.mesh.visible = this.hasResults && this.visibleCurves.showExpected;
    this.actualCurve.mesh.visible = this.hasResults && this.visibleCurves.showActual;
  }

  /** Free the memory of shapes that belong only to this board. */
  dispose() {
    this.group.traverse((object) => object.geometry?.dispose());
    this.labels.group.traverse((object) => object.material?.map.dispose());
  }
}

/** A stripe of highlighter pen behind the selected bin. */
function createBinHighlight(layout) {
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(layout.pegSpacing - DIVIDER_THICKNESS, layout.binHeight),
    new THREE.MeshBasicMaterial({ color: COLORS.highlighter, transparent: true, opacity: 0.45 })
  );
  stripe.position.set(0, layout.binHeight / 2, -BOARD_DEPTH / 2 + 0.005);
  return stripe;
}
