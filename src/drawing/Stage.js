import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { COLORS } from "./colors.js";

const FIELD_OF_VIEW = 35;
const EMPTY_SPACE_AROUND_BOARD = 1.04; // 4% breathing room
const MAX_TURN_ANGLE = Math.PI / 4;

/** The "film set": the scene, the camera, the lights and the canvas they are drawn on. */
export class Stage {
  /** `boardBox` is the space the board takes up, which the camera must always fit. */
  constructor(container, boardBox) {
    this.container = container;
    this.boardCenter = boardBox.getCenter(new THREE.Vector3());
    this.boardSize = boardBox.getSize(new THREE.Vector3());

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLORS.paper);
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 100);
    this.camera.position.copy(this.boardCenter).add(new THREE.Vector3(0, 0, 1));

    this.renderer = this.#createRenderer();
    this.orbitControls = this.#createOrbitControls();
    this.#addLights();

    new ResizeObserver(() => this.#fitToContainer()).observe(container);
    this.#fitToContainer();
  }

  /** Calls `drawFrame` with the seconds since the last frame, about 60 times a second. */
  startDrawing(drawFrame) {
    let previousMilliseconds = null;
    this.renderer.setAnimationLoop((milliseconds) => {
      const secondsPassed = (milliseconds - (previousMilliseconds ?? milliseconds)) / 1000;
      previousMilliseconds = milliseconds;

      drawFrame(secondsPassed);
      if (!this.renderer.xr.isPresenting) this.orbitControls.update();
      this.renderer.render(this.scene, this.camera);
    });
  }

  #createRenderer() {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", "A 3D Galton board: balls fall through pegs into bins");
    this.container.append(renderer.domElement);
    return renderer;
  }

  /** Lets people drag to look around, without ever ending up behind the board. */
  #createOrbitControls() {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    controls.target.copy(this.boardCenter);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minAzimuthAngle = -MAX_TURN_ANGLE;
    controls.maxAzimuthAngle = MAX_TURN_ANGLE;
    controls.minPolarAngle = Math.PI / 2 - MAX_TURN_ANGLE;
    controls.maxPolarAngle = Math.PI / 2;
    controls.enableZoom = false; // the mouse wheel and pinching should still work for the page
    this.renderer.domElement.style.touchAction = "pan-y"; // swiping up and down scrolls the page
    return controls;
  }

  #addLights() {
    const skyLight = new THREE.HemisphereLight(0xffffff, 0xfff1d6, 2.1);

    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.copy(this.boardCenter).add(new THREE.Vector3(-2, 3, 5));
    sun.target.position.copy(this.boardCenter);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.01;
    sun.shadow.intensity = 0.35; // soft pencil-grey shadows on the paper
    const halfHeight = this.boardSize.y * 0.6;
    Object.assign(sun.shadow.camera, {
      left: -halfHeight,
      right: halfHeight,
      top: halfHeight,
      bottom: -halfHeight,
    });

    this.scene.add(skyLight, sun, sun.target);
  }

  /** Resize the canvas, then move the camera just far enough away to see the whole board. */
  #fitToContainer() {
    const { clientWidth, clientHeight } = this.container;
    if (this.renderer.xr.isPresenting || !clientWidth || !clientHeight) return;

    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();

    const distance = this.#getDistanceThatFitsBoard();

    const directionToCamera = this.camera.position.clone().sub(this.boardCenter).normalize();
    this.camera.position.copy(this.boardCenter).addScaledVector(directionToCamera, distance);
  }

  #getDistanceThatFitsBoard() {
    const halfViewHeight = Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
    const distanceForHeight = this.boardSize.y / 2 / halfViewHeight;
    const distanceForWidth = this.boardSize.x / 2 / (halfViewHeight * this.camera.aspect);
    const distanceToFront = Math.max(distanceForHeight, distanceForWidth) * EMPTY_SPACE_AROUND_BOARD;
    return distanceToFront + this.boardSize.z / 2;
  }
}
