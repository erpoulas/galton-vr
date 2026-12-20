const TILE_SIZE = 256;
const SPECK_COUNT = 5200;

let speckles = null;

/** Rubs tiny holes into everything that was drawn, the way rough slate does with chalk. */
export function addChalkGrain(pen) {
  speckles ??= createSpeckles();
  pen.save();
  pen.globalCompositeOperation = "destination-out"; // "draw" by erasing
  pen.fillStyle = pen.createPattern(speckles, "repeat");
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  pen.restore();
}

function createSpeckles() {
  const canvas = document.createElement("canvas");
  canvas.width = TILE_SIZE;
  canvas.height = TILE_SIZE;
  const pen = canvas.getContext("2d");
  for (let i = 0; i < SPECK_COUNT; i++) {
    pen.fillStyle = `rgb(0 0 0 / ${Math.random() * 0.4})`;
    pen.fillRect(Math.random() * TILE_SIZE, Math.random() * TILE_SIZE, 2.5, 2.5);
  }
  return canvas;
}
