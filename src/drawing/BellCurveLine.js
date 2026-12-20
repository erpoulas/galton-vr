import * as THREE from "three";
import * as layout from "../boardLayout.js";
import { COLORS } from "./colors.js";

const LINE_RADIUS = 0.012;
const LINE_SEGMENTS = 100;
const LINE_Z = layout.BOARD_DEPTH / 2 + 0.03; // just in front of the balls

/** The pink line showing how high each pile should be if the maths is right. */
export class BellCurveLine {
  constructor() {
    this.mesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: COLORS.bellCurve })
    );
    this.mesh.visible = false;
  }

  /** `expectedCounts` is how many balls each bin should hold, from left to right. */
  update(expectedCounts) {
    const points = expectedCounts.map(
      (count, bin) =>
        new THREE.Vector3(layout.getBinCenterX(bin), count * layout.STACK_HEIGHT_PER_BALL, LINE_Z)
    );
    const smoothPath = new THREE.CatmullRomCurve3(points);

    this.mesh.geometry.dispose(); // frees the old line's memory
    this.mesh.geometry = new THREE.TubeGeometry(smoothPath, LINE_SEGMENTS, LINE_RADIUS, 8);
    this.mesh.visible = expectedCounts.some((count) => count > 0);
  }
}
