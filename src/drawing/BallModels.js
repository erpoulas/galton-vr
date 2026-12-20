import * as THREE from "three";
import { BALL_RADIUS, BALL_COUNT } from "../boardLayout.js";
import { COLORS } from "./colors.js";

/** Draws every ball at once. All of them share one shape, so a full board stays smooth. */
export class BallModels {
  constructor() {
    const shape = new THREE.SphereGeometry(BALL_RADIUS, 20, 14);
    const material = new THREE.MeshStandardMaterial({ color: COLORS.ball, roughness: 0.3 });

    this.mesh = new THREE.InstancedMesh(shape, material, BALL_COUNT);
    this.mesh.count = 0;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    // three.js would otherwise hide the balls based on where they were at the start.
    this.mesh.frustumCulled = false;
    this.ballMatrix = new THREE.Matrix4();
  }

  moveTo(positions) {
    this.mesh.count = positions.length;
    positions.forEach(({ x, y, z }, index) => {
      this.mesh.setMatrixAt(index, this.ballMatrix.makeTranslation(x, y, z));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
