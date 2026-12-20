import * as THREE from "three";
import { BOARD_DEPTH, BOARD_HALF_WIDTH, WALL_THICKNESS } from "../boardLayout.js";
import { BoardView } from "../drawing/BoardView.js";
import { BASE_HEIGHT } from "../drawing/createBoardModel.js";
import { createHitArea } from "../drawing/shapes.js";
import { BOARD_HEIGHT } from "../funnelLayout.js";
import { DESK, GALTON_BOARD_SCALE, GALTON_BOARD_Z } from "./classroomLayout.js";

const TILT_PER_CHANCE = 0.28; // radians. An unfair board visibly leans to one side

/** The board on the desk. It keeps its place while the model inside is swapped for a new one. */
export class GaltonBoard {
  /** `onPressed` gets the bin someone pointed at, or undefined if they pointed above the bins. */
  constructor({ lever, onPressed }) {
    this.onPressed = onPressed;
    this.view = null;
    this.hitArea = createBoardHitArea();
    this.group = new THREE.Group();
    this.group.scale.setScalar(GALTON_BOARD_SCALE);
    this.group.add(lever.group, this.hitArea);
  }

  showNewExperiment({ layout, settings }) {
    if (this.view) {
      this.group.remove(this.view.group);
      this.view.dispose();
    }
    this.layout = layout;
    this.view = new BoardView(layout, settings.ballCount);
    this.group.add(this.view.group);
    this.#tilt(settings.chanceOfRight);
  }

  click({ point }) {
    const { x, y } = this.group.worldToLocal(point.clone());
    const isInBins = y < this.layout.binHeight;
    this.onPressed(isInBins ? this.layout.getBinIndexAt(x) : undefined);
  }

  /** Lean towards the side that balls prefer, resting on the lower corner. */
  #tilt(chanceOfRight) {
    const angle = (0.5 - chanceOfRight) * TILT_PER_CHANCE;
    const cornerDrop = Math.abs(Math.sin(angle)) * BOARD_HALF_WIDTH;
    const baseY = DESK.height + (BASE_HEIGHT + cornerDrop) * GALTON_BOARD_SCALE;
    this.group.rotation.z = angle;
    this.group.position.set(0, baseY, GALTON_BOARD_Z);
  }
}

function createBoardHitArea() {
  const height = BOARD_HEIGHT + BASE_HEIGHT;
  const hitArea = createHitArea((BOARD_HALF_WIDTH + WALL_THICKNESS) * 2, height, BOARD_DEPTH);
  hitArea.position.y = height / 2 - BASE_HEIGHT;
  return hitArea;
}
