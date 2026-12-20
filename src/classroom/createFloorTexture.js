import * as THREE from "three";
import { COLORS } from "../drawing/colors.js";

const TILE_PIXELS = 512;
const TILE_METRES = 1.6;
const BOARD_COUNT = 10; // floorboards side by side in one tile

/** A picture of wooden floorboards, repeated to cover the floor. */
export function createFloorTexture(width, depth) {
  const canvas = document.createElement("canvas");
  canvas.width = TILE_PIXELS;
  canvas.height = TILE_PIXELS;
  const pen = canvas.getContext("2d");
  const boardWidth = TILE_PIXELS / BOARD_COUNT;

  for (let i = 0; i < BOARD_COUNT; i++) {
    const colors = COLORS.floorBoards;
    pen.fillStyle = colors[i % colors.length];
    pen.fillRect(i * boardWidth, 0, boardWidth, TILE_PIXELS);
    pen.fillStyle = "rgb(60 35 15 / 0.45)";
    pen.fillRect(i * boardWidth, 0, 2, TILE_PIXELS); // the gap between two boards
    pen.fillRect(i * boardWidth, (i * 197) % TILE_PIXELS, boardWidth, 2); // where a board ends
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / TILE_METRES, depth / TILE_METRES);
  texture.anisotropy = 8;
  return texture;
}
