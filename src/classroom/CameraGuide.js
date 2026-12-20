import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DISTANCE_FROM_WALLS, NARROW_BELOW, ROOM, VIEWS } from "./classroomLayout.js";
import { getViewDistance } from "./getViewDistance.js";

const SHORT_BELOW = 450; // pixels, such as a phone held sideways
const GLIDE_SECONDS = 0.9;
const WALK_IN_SECONDS = 2.2;
const CLOSEST = 0.6; // metres
const MAX_TURN_ANGLE = Math.PI / 3.2;

/** Moves the camera around the classroom: on its own, or when someone drags or scrolls. */
export class CameraGuide {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.glide = null;
    this.viewName = "room";
    this.orbitControls = this.#createOrbitControls();
    canvas.addEventListener("wheel", () => this.#stopGlide(), { passive: true });
  }

  /** On a phone, things are only big enough to read and press when they fill the screen. */
  get isSmallScreen() {
    return this.camera.aspect < NARROW_BELOW || this.canvas.clientHeight < SHORT_BELOW;
  }

  set isDragAllowed(isAllowed) {
    this.orbitControls.enabled = isAllowed;
  }

  /** The screen changed shape, so things need a different distance to fit. */
  fitView() {
    this.#jumpTo(this.#getPlaceFor(this.viewName));
  }

  goTo(viewName, seconds = GLIDE_SECONDS) {
    this.viewName = viewName;
    const end = this.#getPlaceFor(viewName);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.#jumpTo(end);
      return;
    }
    const start = { position: this.camera.position.clone(), target: this.orbitControls.target.clone() };
    this.glide = { start, end, seconds, secondsPassed: 0 };
  }

  /** Start at the back of the classroom and walk towards the first view. */
  walkIn(viewName) {
    this.#jumpTo({
      position: new THREE.Vector3(1.4, 2, ROOM.backZ - DISTANCE_FROM_WALLS),
      target: new THREE.Vector3(0, 1.6, ROOM.frontZ),
    });
    this.goTo(viewName, WALK_IN_SECONDS);
  }

  /** Call this every frame. */
  update(secondsPassed) {
    if (this.glide) this.#moveAlongGlide(secondsPassed);
    this.orbitControls.update();
    this.#stayInsideRoom();
  }

  #moveAlongGlide(secondsPassed) {
    const { start, end, seconds } = this.glide;
    this.glide.secondsPassed += secondsPassed;
    const progress = Math.min(1, this.glide.secondsPassed / seconds);
    const smoothProgress = THREE.MathUtils.smootherstep(progress, 0, 1); // slow at both ends
    this.camera.position.lerpVectors(start.position, end.position, smoothProgress);
    this.orbitControls.target.lerpVectors(start.target, end.target, smoothProgress);
    if (progress === 1) this.glide = null;
  }

  #stopGlide() {
    this.glide = null;
  }

  #jumpTo({ position, target }) {
    this.glide = null;
    this.camera.position.copy(position);
    this.orbitControls.target.copy(target);
    this.orbitControls.update();
  }

  #getPlaceFor(viewName) {
    const view = VIEWS[viewName];
    const { fov: fieldOfView, aspect } = this.camera;
    const longestDistance = ROOM.backZ - DISTANCE_FROM_WALLS - view.z;
    const distance = Math.min(longestDistance, getViewDistance(view, { fieldOfView, aspect }));
    const target = new THREE.Vector3(view.x, view.y, view.z);
    return { target, position: target.clone().add(new THREE.Vector3(0, 0, distance)) };
  }

  #stayInsideRoom() {
    const { position } = this.camera;
    const sideLimit = ROOM.halfWidth - DISTANCE_FROM_WALLS;
    position.x = THREE.MathUtils.clamp(position.x, -sideLimit, sideLimit);
    position.y = THREE.MathUtils.clamp(position.y, DISTANCE_FROM_WALLS, ROOM.height - DISTANCE_FROM_WALLS);
    position.z = Math.min(position.z, ROOM.backZ - DISTANCE_FROM_WALLS);
  }

  #createOrbitControls() {
    const controls = new OrbitControls(this.camera, this.canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.rotateSpeed = 0.5;
    controls.minDistance = CLOSEST;
    controls.minAzimuthAngle = -MAX_TURN_ANGLE;
    controls.maxAzimuthAngle = MAX_TURN_ANGLE;
    controls.minPolarAngle = Math.PI / 2 - 0.4;
    controls.maxPolarAngle = Math.PI / 2 + 0.15;
    controls.addEventListener("start", () => this.#stopGlide());
    return controls;
  }
}
