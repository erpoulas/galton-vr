import * as THREE from "three";
import { COLORS } from "../drawing/colors.js";
import { createBox, createHitArea, createMaterial } from "../drawing/shapes.js";
import { createTextPicture, writeLine } from "../drawing/textPicture.js";
import { DESK, ERASER } from "./classroomLayout.js";

const WIDTH = 0.26;
const FELT_HEIGHT = 0.045;
const HANDLE_HEIGHT = 0.04;
const WIPE_SECONDS = 0.5;
const WIPE_WIDTH = 0.09;

/** The blackboard eraser on the desk. Pressing it empties the bins and starts over. */
export class Eraser {
  constructor({ onPressed }) {
    this.onPressed = onPressed;
    this.secondsLeftToWipe = 0;
    this.eraser = createEraserModel();
    this.hitArea = createHitArea(0.4, 0.34, 0.24);
    this.hitArea.position.y = 0.16;
    this.group = new THREE.Group();
    this.group.position.set(ERASER.x, DESK.height, ERASER.z);
    this.group.add(this.eraser, createSign(), this.hitArea);
  }

  click() {
    this.secondsLeftToWipe = WIPE_SECONDS;
    this.onPressed();
  }

  /** Wipe left and right once. Call this every frame. */
  animate(seconds) {
    this.secondsLeftToWipe = Math.max(0, this.secondsLeftToWipe - seconds);
    const progress = this.secondsLeftToWipe / WIPE_SECONDS;
    this.eraser.position.x = Math.sin(progress * Math.PI * 2) * WIPE_WIDTH;
  }
}

function createEraserModel() {
  const eraser = new THREE.Group();
  const size = { width: WIDTH, depth: 0.11 };
  eraser.add(
    createBox({
      ...size,
      height: FELT_HEIGHT,
      material: createMaterial(COLORS.felt, 1),
      position: [0, FELT_HEIGHT / 2, 0],
    }),
    createBox({
      ...size,
      height: HANDLE_HEIGHT,
      material: createMaterial(COLORS.wood),
      position: [0, FELT_HEIGHT + HANDLE_HEIGHT / 2, 0],
    })
  );
  return eraser;
}

/** A folded paper card that says what the eraser does. */
function createSign() {
  const [width, height] = [0.36, 0.22];
  const sign = new THREE.Group();
  const text = createTextPicture(width, height);
  writeLine(text.pen, "Start over", { color: COLORS.ink, y: 0.3, height: 0.3 });
  text.mesh.position.z = 0.006;
  sign.add(createBox({ width, height, depth: 0.008, material: createMaterial(COLORS.card, 1) }), text.mesh);
  sign.position.set(0, height / 2 + 0.005, -0.14);
  sign.rotation.x = -0.15;
  return sign;
}
