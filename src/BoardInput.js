import * as THREE from "three";

const LONGEST_CLICK_MOVEMENT = 6; // pixels. Anything longer is a drag
const ARM_REACH = 0.3; // metres between a hand in VR and the lever

/** Turns mouse, finger and VR presses into two things: using the lever, and picking a bin. */
export class BoardInput {
  constructor({ stage, board, lever, onLeverMoved, onBoardClicked }) {
    Object.assign(this, { stage, board, lever, onLeverMoved, onBoardClicked });
    this.canvas = stage.renderer.domElement;
    this.#listenToPointer();
  }

  /** A VR controller pulls the lever by touching it or pointing at it. */
  addController(controller) {
    controller.addEventListener("selectstart", () => {
      const raycaster = new THREE.Raycaster();
      raycaster.setFromXRController(controller);
      if (this.#isNearLever(controller) || this.#isLeverHit(raycaster)) {
        this.onLeverMoved(true);
      } else {
        this.#clickBoard(raycaster);
      }
    });
    controller.addEventListener("selectend", () => this.onLeverMoved(false));
  }

  #listenToPointer() {
    let pressedAt = null;

    this.canvas.addEventListener("pointerdown", (event) => {
      if (this.#isLeverHit(this.#aimAt(event))) {
        this.stage.orbitControls.enabled = false; // pulling the lever must not turn the board
        this.onLeverMoved(true);
      } else {
        pressedAt = { x: event.clientX, y: event.clientY };
      }
    });
    window.addEventListener("pointerup", (event) => {
      this.#letGo();
      if (!pressedAt) return;
      const movement = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y);
      pressedAt = null;
      if (movement < LONGEST_CLICK_MOVEMENT) this.#clickBoard(this.#aimAt(event));
    });
    window.addEventListener("pointercancel", () => {
      this.#letGo();
      pressedAt = null;
    });

    // Pulling the lever down with a finger must not scroll the page.
    this.canvas.addEventListener(
      "touchstart",
      (event) => {
        if (this.#isLeverHit(this.#aimAt(event.touches[0]))) event.preventDefault();
      },
      { passive: false }
    );
    this.canvas.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || event.buttons) return;
      this.canvas.style.cursor = this.#isLeverHit(this.#aimAt(event)) ? "pointer" : "";
    });
  }

  #letGo() {
    this.stage.orbitControls.enabled = true;
    this.onLeverMoved(false);
  }

  /** A straight line from the camera through a point on the screen. */
  #aimAt({ clientX, clientY }) {
    const { left, top, width, height } = this.canvas.getBoundingClientRect();
    const pointOnScreen = new THREE.Vector2(
      ((clientX - left) / width) * 2 - 1,
      1 - ((clientY - top) / height) * 2
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointOnScreen, this.stage.camera);
    return raycaster;
  }

  #isLeverHit(raycaster) {
    return raycaster.intersectObject(this.lever.hitArea).length > 0;
  }

  #isNearLever(controller) {
    const hand = controller.getWorldPosition(new THREE.Vector3());
    const leverBox = new THREE.Box3().setFromObject(this.lever.arm);
    return leverBox.distanceToPoint(hand) < ARM_REACH;
  }

  #clickBoard(raycaster) {
    const surface = new THREE.Plane(new THREE.Vector3(0, 0, 1), -this.board.position.z);
    const point = raycaster.ray.intersectPlane(surface, new THREE.Vector3());
    if (point) this.onBoardClicked(this.board.worldToLocal(point));
  }
}
