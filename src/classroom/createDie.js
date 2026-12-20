import * as THREE from "three";
import { enableShadows } from "../drawing/shapes.js";

const FACE_PIXELS = 96;
const FACES = [3, 4, 5, 2, 1, 6]; // the order three.js wants: right, left, top, bottom, front, back
// Which places on a 3 by 3 grid have a dot, for each number on a die.
const DOT_PLACES = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function createDie(size) {
  const materials = FACES.map(
    (number) => new THREE.MeshStandardMaterial({ map: createFace(number), roughness: 0.5 })
  );
  return enableShadows(new THREE.Mesh(new THREE.BoxGeometry(size, size, size), materials));
}

function createFace(number) {
  const canvas = document.createElement("canvas");
  canvas.width = FACE_PIXELS;
  canvas.height = FACE_PIXELS;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#fffdf6";
  pen.fillRect(0, 0, FACE_PIXELS, FACE_PIXELS);
  pen.fillStyle = "#343434";
  for (const place of DOT_PLACES[number]) {
    const [column, row] = [place % 3, Math.floor(place / 3)];
    pen.beginPath();
    pen.arc((column + 0.5) * (FACE_PIXELS / 3), (row + 0.5) * (FACE_PIXELS / 3), 10, 0, Math.PI * 2);
    pen.fill();
  }
  const face = new THREE.CanvasTexture(canvas);
  face.colorSpace = THREE.SRGBColorSpace;
  return face;
}
