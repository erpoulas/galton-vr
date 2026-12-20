import { VRButton } from "three/examples/jsm/webxr/VRButton.js";

const CONTROLLER_COUNT = 2; // left hand and right hand

/** Adds an "Enter VR" button, but only on devices that can actually show VR. */
export async function enableVirtualReality(stage, buttonContainer, onTriggerPressed) {
  const isSupported = await navigator.xr?.isSessionSupported("immersive-vr").catch(() => false);
  if (!isSupported) return;

  stage.renderer.xr.enabled = true;
  buttonContainer.append(VRButton.createButton(stage.renderer));

  for (let hand = 0; hand < CONTROLLER_COUNT; hand++) {
    const controller = stage.renderer.xr.getController(hand);
    controller.addEventListener("select", onTriggerPressed);
    stage.scene.add(controller);
  }
}
