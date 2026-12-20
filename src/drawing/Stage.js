import * as THREE from "three";
import { DESK } from "../classroom/classroomLayout.js";
import { COLORS } from "./colors.js";

const FIELD_OF_VIEW = 35;
const SHADOW_AREA = { halfWidth: 2.9, halfHeight: 2.1 }; // metres around the desk

/** The "film set": the scene, the camera, the lights and the canvas they are drawn on. */
export class Stage {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLORS.wall);
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 30);
    this.renderer = this.#createRenderer();
    this.#addLights();
  }

  /** Calls `drawFrame` with the seconds since the last frame, about 60 times a second. */
  startDrawing(drawFrame) {
    let previousMilliseconds = null;
    this.renderer.setAnimationLoop((milliseconds) => {
      const secondsPassed = (milliseconds - (previousMilliseconds ?? milliseconds)) / 1000;
      previousMilliseconds = milliseconds;
      drawFrame(secondsPassed);
      this.renderer.render(this.scene, this.camera);
    });
  }

  /** Keeps the canvas as big as the space it is in, and calls `onResize` after each change. */
  fitToContainer(onResize) {
    const fit = () => {
      const { clientWidth, clientHeight } = this.container;
      if (this.renderer.xr.isPresenting || !clientWidth || !clientHeight) return;
      this.renderer.setSize(clientWidth, clientHeight);
      this.camera.aspect = clientWidth / clientHeight;
      this.camera.updateProjectionMatrix();
      onResize();
    };
    new ResizeObserver(fit).observe(this.container);
    this.renderer.xr.addEventListener("sessionend", fit);
    fit();
  }

  #createRenderer() {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute(
      "aria-label",
      "A 3D classroom with a Galton board on the teacher's desk: balls fall through pegs into bins"
    );
    this.container.append(renderer.domElement);
    return renderer;
  }

  #addLights() {
    const roomLight = new THREE.HemisphereLight(0xffffff, 0xe8d3b0, 1.9);

    const sun = new THREE.DirectionalLight(0xfff4dd, 2);
    sun.position.set(-3.2, 4.6, 4);
    sun.target.position.set(0, DESK.height + 0.8, DESK.z);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.01;
    sun.shadow.intensity = 0.45;
    Object.assign(sun.shadow.camera, {
      left: -SHADOW_AREA.halfWidth,
      right: SHADOW_AREA.halfWidth,
      top: SHADOW_AREA.halfHeight,
      bottom: -SHADOW_AREA.halfHeight,
    });
    this.scene.add(roomLight, sun, sun.target);
  }
}
