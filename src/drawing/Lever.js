import * as THREE from "three";
import { BOARD_HALF_WIDTH, WALL_THICKNESS } from "../boardLayout.js";
import { COLORS } from "./colors.js";
import { createHitArea } from "./shapes.js";

const ARM_LENGTH = 0.5;
const PIVOT_HEIGHT = 0.75;
const PULLED_ANGLE = 1.9; // radians, down and towards the person
const SECONDS_TO_MOVE = 0.12;

/** The arm on the side of the board, like the one on a gumball or slot machine. */
export class Lever {
  /** `onMoved` gets true when the lever is pulled, and false when it is let go. */
  constructor({ onMoved }) {
    this.onMoved = onMoved;
    this.isPulled = false;
    this.arm = createArm();
    this.hitArea = createHitArea(0.42, ARM_LENGTH * 2 + 0.3, 0.3);
    this.group = new THREE.Group();
    this.group.add(createMount(), this.arm, this.hitArea);
    this.group.position.set(BOARD_HALF_WIDTH + WALL_THICKNESS + 0.07, PIVOT_HEIGHT, 0);
  }

  press() {
    this.isPulled = true;
    this.onMoved(true);
  }

  release() {
    this.isPulled = false;
    this.onMoved(false);
  }

  /** Swing the arm a little closer to where it should be. Call this every frame. */
  animate(seconds) {
    const targetAngle = this.isPulled ? PULLED_ANGLE : 0;
    const fractionToMove = Math.min(1, seconds / SECONDS_TO_MOVE);
    this.arm.rotation.x += (targetAngle - this.arm.rotation.x) * fractionToMove;
  }
}

function createArm() {
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, ARM_LENGTH, 16),
    new THREE.MeshStandardMaterial({ color: COLORS.peg, roughness: 0.4 })
  );
  rod.position.y = ARM_LENGTH / 2;
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 24, 18),
    new THREE.MeshStandardMaterial({ color: COLORS.leverKnob, roughness: 0.35 })
  );
  knob.position.y = ARM_LENGTH;

  const arm = new THREE.Group();
  arm.add(rod, knob);
  for (const part of arm.children) part.castShadow = true;
  return arm;
}

function createMount() {
  const mount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.8 })
  );
  mount.rotation.z = Math.PI / 2;
  return mount;
}
