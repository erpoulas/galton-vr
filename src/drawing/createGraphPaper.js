import * as THREE from "three";
import { COLORS } from "./colors.js";

const SQUARE_PIXELS = 64;
const SQUARE_METRES = 0.125;

/** A picture of one square of graph paper, repeated to cover a surface. */
export function createGraphPaper(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = SQUARE_PIXELS;
  canvas.height = SQUARE_PIXELS;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, SQUARE_PIXELS, SQUARE_PIXELS);
  pen.strokeStyle = COLORS.gridLine;
  pen.lineWidth = 4;
  pen.strokeRect(0, 0, SQUARE_PIXELS, SQUARE_PIXELS);

  const paper = new THREE.CanvasTexture(canvas);
  paper.colorSpace = THREE.SRGBColorSpace;
  paper.wrapS = THREE.RepeatWrapping;
  paper.wrapT = THREE.RepeatWrapping;
  paper.repeat.set(width / SQUARE_METRES, height / SQUARE_METRES);
  paper.anisotropy = 8; // keeps thin lines sharp when the board is turned
  return paper;
}
