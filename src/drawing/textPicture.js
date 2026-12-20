import * as THREE from "three";

/** A see-through rectangle in the 3D scene, and the pen to write on it. */
export function createTextPicture(width, height, pixelsPerMetre = 700) {
  const canvas = document.createElement("canvas");
  canvas.width = width * pixelsPerMetre;
  canvas.height = height * pixelsPerMetre;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true })
  );
  return { pen: canvas.getContext("2d"), mesh };
}

export function clearPicture({ pen, mesh }) {
  pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
  mesh.material.map.needsUpdate = true;
}

/** Writes one line. `x`, `y` and `height` are fractions of the size of the picture. */
export function writeLine(pen, text, { color, x = 0.5, y = 0.5, height, align = "center" }) {
  const { canvas } = pen;
  pen.fillStyle = color;
  pen.font = `bold ${canvas.height * height}px "Atkinson Hyperlegible", sans-serif`;
  pen.textAlign = align;
  pen.textBaseline = "middle";
  pen.fillText(text, canvas.width * x, canvas.height * y, canvas.width * 0.94);
}
