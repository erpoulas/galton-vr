import * as THREE from "three";

const LONGEST_CLICK_MOVEMENT = 6; // pixels. Anything longer is a drag
const ARM_REACH = 0.18; // metres between a hand in VR and something it can grab

/**
 * Lets people use the things in the classroom with a mouse, a finger or a VR controller.
 *
 * Everything that can be used has a `hitArea`, and one or more of these:
 *   press(ray), drag(ray), release()   for things you hold on to, such as the lever
 *   click(hit)                         for things you press once, such as the eraser
 *   hover(hit)                         returns whether a press here would do something
 */
export class TouchInput {
  /** `onHoldingChanged` is told when something is held, so that dragging won't turn the camera. */
  constructor({ canvas, camera, touchables, onHoldingChanged }) {
    Object.assign(this, { canvas, camera, touchables, onHoldingChanged });
    this.hands = [];
    this.heldByPointer = null;
    this.#listenToPointer();
  }

  /** In VR, things can be grabbed up close or used from a distance by pointing at them. */
  addHand(controller) {
    const hand = { controller, held: null };
    this.hands.push(hand);
    controller.addEventListener("selectstart", () => {
      const ray = getControllerRay(controller);
      hand.held = this.#findWithinReach(ray.origin) ?? null;
      if (hand.held) hand.held.press(ray);
      else hand.held = this.#use(this.#findHit(ray), ray);
    });
    controller.addEventListener("selectend", () => {
      hand.held?.release?.();
      hand.held = null;
    });
  }

  /** Call this every frame in VR, because controllers don't announce that they moved. */
  updateHands() {
    for (const { controller, held } of this.hands) held?.drag?.(getControllerRay(controller));
  }

  #listenToPointer() {
    let pressed = null;

    // `capture` makes this run before the camera controls, so they never start to turn.
    const options = { capture: true };
    this.canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.isPrimary) return;
        const ray = this.#aimAt(event);
        const hit = this.#findHit(ray);
        if (hit?.touchable.press) {
          this.onHoldingChanged(true);
          this.heldByPointer = this.#use(hit, ray);
        } else {
          pressed = { x: event.clientX, y: event.clientY };
        }
      },
      options
    );
    window.addEventListener("pointermove", (event) => {
      if (this.heldByPointer) this.heldByPointer.drag?.(this.#aimAt(event));
      else if (event.pointerType === "mouse" && !event.buttons) this.#hover(event);
    });
    window.addEventListener("pointerup", (event) => {
      this.#letGo();
      if (!pressed || !event.isPrimary) return;
      const movement = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y);
      pressed = null;
      if (movement < LONGEST_CLICK_MOVEMENT) this.#use(this.#findHit(this.#aimAt(event)));
    });
    window.addEventListener("pointercancel", () => {
      this.#letGo();
      pressed = null;
    });
  }

  /** Returns the thing that is now being held, if it is one you hold on to. */
  #use(hit, ray) {
    if (!hit) return null;
    const { touchable } = hit;
    if (!touchable.press) {
      touchable.click(hit);
      return null;
    }
    touchable.press(ray);
    return touchable;
  }

  #letGo() {
    if (!this.heldByPointer) return;
    this.heldByPointer.release?.();
    this.heldByPointer = null;
    this.onHoldingChanged(false);
  }

  #hover(event) {
    const hit = event.target === this.canvas ? this.#findHit(this.#aimAt(event)) : null;
    let isUsable = Boolean(hit?.touchable.press);
    for (const touchable of this.touchables) {
      const hitHere = touchable === hit?.touchable ? hit : null;
      if (touchable.hover?.(hitHere)) isUsable = true;
    }
    this.canvas.style.cursor = isUsable ? "pointer" : "";
  }

  /** A straight line from the camera through a point on the screen. */
  #aimAt({ clientX, clientY }) {
    const { left, top, width, height } = this.canvas.getBoundingClientRect();
    const pointOnScreen = new THREE.Vector2(
      ((clientX - left) / width) * 2 - 1,
      1 - ((clientY - top) / height) * 2
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointOnScreen, this.camera);
    return raycaster.ray;
  }

  /** The closest usable thing that a ray hits, so nothing can be pressed through the board. */
  #findHit(ray) {
    const raycaster = new THREE.Raycaster(ray.origin, ray.direction);
    const hits = this.touchables.flatMap((touchable) =>
      raycaster.intersectObject(touchable.hitArea, false).map((hit) => ({ ...hit, touchable }))
    );
    return hits.sort((a, b) => a.distance - b.distance)[0];
  }

  #findWithinReach(handPosition) {
    const getDistance = ({ hitArea }) => new THREE.Box3().setFromObject(hitArea).distanceToPoint(handPosition);
    return this.touchables
      .filter((touchable) => touchable.press && getDistance(touchable) < ARM_REACH)
      .sort((a, b) => getDistance(a) - getDistance(b))[0];
  }
}

function getControllerRay(controller) {
  const raycaster = new THREE.Raycaster();
  raycaster.setFromXRController(controller);
  return raycaster.ray;
}
