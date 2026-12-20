import * as THREE from "three";
import { COLORS } from "../drawing/colors.js";
import { createBox, createHitArea, createMaterial, enableShadows } from "../drawing/shapes.js";
import { clearPicture, createTextPicture, writeLine } from "../drawing/textPicture.js";
import { ABACUS_RODS } from "../settings.js";
import { ABACUS, DESK } from "./classroomLayout.js";

const FRAME_THICKNESS = 0.035;
const FRAME_DEPTH = 0.1;
const LABEL_WIDTH = 0.46;
const VALUE_WIDTH = 0.2;
const BEAD_RADIUS = 0.046;
const ROD_SPACING = (ABACUS.height - FRAME_THICKNESS * 2) / ABACUS_RODS.length;
const ROD_START = -ABACUS.width / 2 + LABEL_WIDTH + 0.09;
const ROD_END = ABACUS.width / 2 - VALUE_WIDTH - 0.09;

/** An abacus with one bead on each rod. Sliding a bead changes something about the board. */
export class Abacus {
  /** `onValueChanged` gets the name of the rod and its new value. */
  constructor({ onValueChanged }) {
    this.group = new THREE.Group();
    this.group.position.set(ABACUS.x, DESK.height, ABACUS.z);
    this.group.add(...createFrame());
    this.rods = ABACUS_RODS.map((rod, index) => {
      const y = ABACUS.height - FRAME_THICKNESS - (index + 0.5) * ROD_SPACING;
      const abacusRod = new AbacusRod(rod, COLORS.beads[index], onValueChanged);
      abacusRod.group.position.y = y;
      this.group.add(abacusRod.group);
      return abacusRod;
    });
  }

  /** `values` holds the value of each rod by name, such as { rowCount: 10, speed: 1 }. */
  show(values) {
    for (const rod of this.rods) rod.show(values[rod.name]);
  }

  /** Make one bead glow, for people who use the keyboard. */
  markRod(name) {
    for (const rod of this.rods) rod.bead.material.emissiveIntensity = rod.name === name ? 0.6 : 0;
  }
}

class AbacusRod {
  constructor({ name, label, values, format }, beadColor, onValueChanged) {
    Object.assign(this, { name, values, format, onValueChanged });
    this.bead = createBead(beadColor);
    this.valueCard = createTextPicture(VALUE_WIDTH, ROD_SPACING);
    this.valueCard.mesh.position.x = ABACUS.width / 2 - VALUE_WIDTH / 2 - FRAME_THICKNESS;
    const labelCard = createTextPicture(LABEL_WIDTH, ROD_SPACING);
    labelCard.mesh.position.x = -ABACUS.width / 2 + LABEL_WIDTH / 2 + FRAME_THICKNESS;
    writeLine(labelCard.pen, label, { color: COLORS.ink, x: 0.03, height: 0.4, align: "left" });

    const length = ROD_END - ROD_START;
    this.hitArea = createHitArea(length + BEAD_RADIUS * 4, ROD_SPACING, FRAME_DEPTH + 0.04);
    this.hitArea.position.x = (ROD_START + ROD_END) / 2;

    this.group = new THREE.Group();
    this.group.add(createRod(length), this.bead, this.valueCard.mesh, labelCard.mesh, this.hitArea);
  }

  show(value) {
    if (value === this.shownValue) return;
    this.shownValue = value;
    const fraction = this.values.indexOf(value) / (this.values.length - 1);
    this.bead.position.x = THREE.MathUtils.lerp(ROD_START, ROD_END, fraction);
    clearPicture(this.valueCard);
    writeLine(this.valueCard.pen, this.format(value), { color: COLORS.ink, height: 0.5 });
  }

  press(ray) {
    this.drag(ray);
  }

  /** Slide the bead to the place on the rod that is closest to where someone is pointing. */
  drag(ray) {
    const start = this.group.localToWorld(new THREE.Vector3(ROD_START, 0, 0));
    const end = this.group.localToWorld(new THREE.Vector3(ROD_END, 0, 0));
    const pointOnRod = new THREE.Vector3();
    ray.distanceSqToSegment(start, end, undefined, pointOnRod);

    const fraction = (pointOnRod.x - start.x) / (end.x - start.x);
    const value = this.values[Math.round(fraction * (this.values.length - 1))];
    if (value !== this.shownValue) this.onValueChanged(this.name, value);
  }
}

function createFrame() {
  const material = createMaterial(COLORS.darkWood);
  const sideX = (ABACUS.width - FRAME_THICKNESS) / 2;
  const bar = { width: ABACUS.width, height: FRAME_THICKNESS, depth: FRAME_DEPTH, material };
  const side = { width: FRAME_THICKNESS, height: ABACUS.height, depth: FRAME_DEPTH, material };
  return [
    createBox({ ...bar, position: [0, FRAME_THICKNESS / 2, 0] }),
    createBox({ ...bar, position: [0, ABACUS.height - FRAME_THICKNESS / 2, 0] }),
    createBox({ ...side, position: [-sideX, ABACUS.height / 2, 0] }),
    createBox({ ...side, position: [sideX, ABACUS.height / 2, 0] }),
    createBox({
      width: ABACUS.width - FRAME_THICKNESS,
      height: ABACUS.height - FRAME_THICKNESS,
      depth: 0.01,
      material: createMaterial(COLORS.card, 1),
      position: [0, ABACUS.height / 2, -0.03], // a paper back, so the labels are easy to read
    }),
  ];
}

function createRod(length) {
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, length + BEAD_RADIUS * 3, 12),
    createMaterial(COLORS.metal, 0.3)
  );
  rod.rotation.z = Math.PI / 2;
  rod.position.x = (ROD_START + ROD_END) / 2;
  return rod;
}

function createBead(color) {
  const bead = new THREE.Mesh(new THREE.SphereGeometry(BEAD_RADIUS, 28, 20), createMaterial(color, 0.35));
  bead.material.emissive.set(color);
  bead.material.emissiveIntensity = 0;
  bead.scale.x = 0.8;
  return enableShadows(bead);
}
