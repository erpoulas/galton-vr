// The two lines on the board: what the maths expects, and what the balls really did.
// They differ in shape as well as colour, so they can be told apart without seeing colours.
import * as THREE from "three";
import { BOARD_DEPTH } from "../boardLayout.js";
import { COLORS } from "./colors.js";

const CURVE_Z = BOARD_DEPTH / 2 + 0.04; // just in front of the balls
const PAPER_Z = -BOARD_DEPTH / 2 + 0.003; // on the graph paper, behind the balls
const LINE_RADIUS = 0.014;
const OUTLINE_RADIUS = 0.024;
const DOT_RADIUS = 0.034;
const POINTS_PER_BIN = 8;
const SMOOTH = 0.35;
const STRAIGHT = 0;

/** A smooth bell, with the space under it lightly coloured in. */
export class ExpectedCurve {
  constructor(layout) {
    this.layout = layout;
    this.line = createLine(COLORS.expectedCurve);
    this.shading = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: COLORS.expectedCurve, transparent: true, opacity: 0.16 })
    );
    this.shading.position.z = PAPER_Z;
    this.mesh = new THREE.Group();
    this.mesh.add(this.line, this.shading);
  }

  update(expectedCounts) {
    const path = createPath(this.layout, expectedCounts, SMOOTH);
    redrawLine(this.line, path, expectedCounts.length);

    const points = path.getPoints(expectedCounts.length * POINTS_PER_BIN);
    const bottomCorners = [
      { x: points.at(-1).x, y: 0 },
      { x: points[0].x, y: 0 },
    ];
    this.shading.geometry.dispose(); // frees the old shape's memory
    this.shading.geometry = new THREE.ShapeGeometry(new THREE.Shape([...points, ...bottomCorners]));
  }
}

/** A dot on top of every pile, joined by straight lines, like a graph drawn with a ruler. */
export class ActualCurve {
  constructor(layout) {
    this.layout = layout;
    this.line = createLine(COLORS.actualCurve);
    this.dots = new THREE.InstancedMesh(
      new THREE.SphereGeometry(DOT_RADIUS, 18, 12),
      new THREE.MeshBasicMaterial({ color: COLORS.actualCurve }),
      layout.binCount
    );
    this.dots.frustumCulled = false;
    this.mesh = new THREE.Group();
    this.mesh.add(this.line, this.dots);
  }

  update(counts) {
    redrawLine(this.line, createPath(this.layout, counts, STRAIGHT), counts.length);
    getPileTops(this.layout, counts).forEach(({ x, y, z }, bin) => {
      this.dots.setMatrixAt(bin, new THREE.Matrix4().makeTranslation(x, y, z));
    });
    this.dots.instanceMatrix.needsUpdate = true;
  }
}

/** A coloured line with a pale outline, so it stands out from the colourful balls. */
function createLine(color) {
  const line = new THREE.Group();
  const outline = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ color: COLORS.curveOutline })
  );
  outline.position.z = -OUTLINE_RADIUS; // behind the line, so only its edges show
  line.add(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color })), outline);
  return line;
}

function redrawLine(line, path, binCount) {
  const [inside, outline] = line.children;
  for (const [mesh, radius] of [[inside, LINE_RADIUS], [outline, OUTLINE_RADIUS]]) {
    mesh.geometry.dispose();
    mesh.geometry = new THREE.TubeGeometry(path, binCount * POINTS_PER_BIN, radius, 8);
  }
}

/** A path through the middle of every bin, as high as that many balls would reach. */
function createPath(layout, counts, roundness) {
  return new THREE.CatmullRomCurve3(getPileTops(layout, counts), false, "catmullrom", roundness);
}

function getPileTops(layout, counts) {
  return counts.map(
    (count, bin) =>
      new THREE.Vector3(layout.getBinCenterX(bin), count * layout.stackHeightPerBall, CURVE_Z)
  );
}
