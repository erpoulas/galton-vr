import * as THREE from "three";
import { BALL_RADIUS } from "../boardLayout.js";
import { COLORS } from "./colors.js";

/** Draws every ball at once. All of them share one shape, so a full board stays smooth. */
export class BallModels {
  constructor(ballCount) {
    const shape = new THREE.SphereGeometry(BALL_RADIUS, 20, 14);
    const material = new THREE.MeshStandardMaterial({ roughness: 0.4 });

    this.mesh = new THREE.InstancedMesh(shape, material, ballCount);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    // three.js would otherwise hide the balls based on where they were at the start.
    this.mesh.frustumCulled = false;
    this.ballMatrix = new THREE.Matrix4();

    for (let index = 0; index < ballCount; index++) {
      const color = COLORS.balls[index % COLORS.balls.length];
      this.mesh.setColorAt(index, new THREE.Color(color));
    }
  }

  moveTo(positions) {
    positions.forEach(({ x, y, z }, index) => {
      this.mesh.setMatrixAt(index, this.ballMatrix.makeTranslation(x, y, z));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
