import * as THREE from "three";
import * as board from "../boardLayout.js";
import { BOARD_HEIGHT, FUNNEL_WALL_THICKNESS, getFunnelWalls } from "../funnelLayout.js";
import { COLORS } from "./colors.js";
import { createGraphPaper } from "./createGraphPaper.js";

export const BASE_HEIGHT = 0.46; // the wooden base that holds the numbers
const BACKBOARD_THICKNESS = 0.04;
const FRAME_DEPTH = board.BOARD_DEPTH + BACKBOARD_THICKNESS;

const materials = {
  paper: new THREE.MeshStandardMaterial({
    map: createGraphPaper(board.BOARD_HALF_WIDTH * 2, BOARD_HEIGHT),
    roughness: 1,
  }),
  wood: new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.8 }),
  divider: new THREE.MeshStandardMaterial({ color: COLORS.divider, roughness: 0.8 }),
  peg: new THREE.MeshStandardMaterial({ color: COLORS.peg, roughness: 0.45 }),
};

/** Everything on the board that never moves. The bottom of the bins is at y = 0. */
export function createBoardModel(layout) {
  const model = new THREE.Group();
  model.add(
    createBackboard(),
    ...createFrame(),
    ...createDividers(layout),
    createPegs(layout),
    ...createFunnel()
  );
  return model;
}

function createBackboard() {
  const width = board.BOARD_HALF_WIDTH * 2;
  const backboard = createBox(width, BOARD_HEIGHT, BACKBOARD_THICKNESS, materials.paper);
  backboard.position.set(0, BOARD_HEIGHT / 2, -FRAME_DEPTH / 2);
  return backboard;
}

function createFrame() {
  const thickness = board.WALL_THICKNESS;
  const fullWidth = (board.BOARD_HALF_WIDTH + thickness) * 2;
  const sideX = board.BOARD_HALF_WIDTH + thickness / 2;

  const left = createBox(thickness, BOARD_HEIGHT, FRAME_DEPTH, materials.wood);
  left.position.set(-sideX, BOARD_HEIGHT / 2, 0);
  const right = left.clone();
  right.position.x = sideX;

  const top = createBox(fullWidth, thickness, FRAME_DEPTH, materials.wood);
  top.position.y = BOARD_HEIGHT + thickness / 2;
  const base = createBox(fullWidth, BASE_HEIGHT, FRAME_DEPTH, materials.wood);
  base.position.y = -BASE_HEIGHT / 2;

  return [left, right, top, base];
}

function createDividers(layout) {
  return layout.getDividerXs().map((x) => {
    const divider = createBox(
      board.DIVIDER_THICKNESS,
      layout.binHeight,
      board.BOARD_DEPTH,
      materials.divider
    );
    divider.position.set(x, layout.binHeight / 2, 0);
    return divider;
  });
}

/** An InstancedMesh draws one shape many times in a single go, which keeps it fast. */
function createPegs(layout) {
  const positions = layout.getPegPositions();
  const shape = new THREE.SphereGeometry(board.PEG_RADIUS, 24, 16);
  const pegs = new THREE.InstancedMesh(shape, materials.peg, positions.length);

  positions.forEach(({ x, y }, index) => {
    pegs.setMatrixAt(index, new THREE.Matrix4().makeTranslation(x, y, 0));
  });
  return enableShadows(pegs);
}

function createFunnel() {
  return getFunnelWalls().map(({ x, y, length, angle }) => {
    const wall = createBox(length, FUNNEL_WALL_THICKNESS, board.BOARD_DEPTH, materials.wood);
    wall.position.set(x, y, 0);
    wall.rotation.z = angle;
    return wall;
  });
}

function createBox(width, height, depth, material) {
  return enableShadows(new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material));
}

function enableShadows(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
