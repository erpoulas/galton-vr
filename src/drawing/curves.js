// The two lines on the board: what the maths expects, and what the balls really did.
import * as THREE from "three";
import { BOARD_DEPTH } from "../boardLayout.js";
import { COLORS } from "./colors.js";

const CURVE_Z = BOARD_DEPTH / 2 + 0.04; // just in front of the balls
const LINE_RADIUS = 0.012;
const DOT_RADIUS = 0.018;
const DOT_COUNT = 60;

/** A row of dots, so it can be told apart from the solid line without relying on colour. */
export class ExpectedCurve {
  constructor(layout) {
    this.layout = layout;
    this.mesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(DOT_RADIUS, 12, 8),
      new THREE.MeshBasicMaterial({ color: COLORS.expectedCurve }),
      DOT_COUNT
    );
    this.mesh.frustumCulled = false;
  }

  update(expectedCounts) {
    const dots = createPath(this.layout, expectedCounts).getSpacedPoints(DOT_COUNT - 1);
    dots.forEach(({ x, y, z }, index) => {
      this.mesh.setMatrixAt(index, new THREE.Matrix4().makeTranslation(x, y, z));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** A solid line that runs along the tops of the piles. */
export class ActualCurve {
  constructor(layout) {
    this.layout = layout;
    this.mesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: COLORS.actualCurve })
    );
  }

  update(counts) {
    const path = createPath(this.layout, counts);
    this.mesh.geometry.dispose(); // frees the old line's memory
    this.mesh.geometry = new THREE.TubeGeometry(path, counts.length * 10, LINE_RADIUS, 8);
  }
}

/** A smooth path through the middle of every bin, as high as that many balls would reach. */
function createPath(layout, counts) {
  const points = counts.map(
    (count, bin) =>
      new THREE.Vector3(layout.getBinCenterX(bin), count * layout.stackHeightPerBall, CURVE_Z)
  );
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.35);
}
