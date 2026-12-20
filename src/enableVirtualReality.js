import * as THREE from "three";
import { VRButton } from "three/examples/jsm/webxr/VRButton.js";
import { COLORS } from "./drawing/colors.js";

const CONTROLLER_COUNT = 2; // left hand and right hand
const POINTER_LENGTH = 3; // metres

/** Adds an "Enter VR" button, but only on devices that can actually show VR. */
export async function enableVirtualReality({ stage, buttonContainer, boardInput }) {
  const isSupported = await navigator.xr?.isSessionSupported("immersive-vr").catch(() => false);
  if (!isSupported) return;

  stage.renderer.xr.enabled = true;
  buttonContainer.append(VRButton.createButton(stage.renderer));

  for (let hand = 0; hand < CONTROLLER_COUNT; hand++) {
    const controller = stage.renderer.xr.getController(hand);
    controller.add(createPointer());
    boardInput.addController(controller);
    stage.scene.add(controller);
  }
}

/** A thin line that shows where a hand is pointing, with a ball where the hand is. */
function createPointer() {
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(0, 0, -POINTER_LENGTH),
    ]),
    new THREE.LineBasicMaterial({ color: COLORS.expectedCurve })
  );
  line.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 16, 12),
      new THREE.MeshBasicMaterial({ color: COLORS.expectedCurve })
    )
  );
  return line;
}
