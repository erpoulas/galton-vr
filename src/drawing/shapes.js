import * as THREE from "three";

export function createMaterial(color, roughness = 0.8) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

/** A box that casts and catches shadows. `position` is its middle. */
export function createBox({ width, height, depth, material, position = [0, 0, 0] }) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  box.position.set(...position);
  return enableShadows(box);
}

/** An invisible box that makes something small easy to press with a finger. */
export function createHitArea(width, height, depth) {
  return new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ visible: false })
  );
}

export function enableShadows(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
