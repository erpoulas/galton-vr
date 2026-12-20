import * as THREE from "three";
import * as layout from "../boardLayout.js";
import { COLORS } from "./colors.js";

export const BASE_HEIGHT = 0.3; // the wooden base that holds the bin counts
const BACKBOARD_THICKNESS = 0.04;
const FRAME_DEPTH = layout.BOARD_DEPTH + BACKBOARD_THICKNESS;
const FUNNEL_HALF_WIDTH = 0.34;
const FUNNEL_THROAT_HALF_WIDTH = 0.06;
const FUNNEL_HEIGHT = 0.2;

const materials = {
  backboard: new THREE.MeshStandardMaterial({ color: COLORS.backboard, roughness: 0.9 }),
  frame: new THREE.MeshStandardMaterial({ color: COLORS.frame, roughness: 0.7 }),
  divider: new THREE.MeshStandardMaterial({ color: COLORS.divider, roughness: 0.6 }),
  peg: new THREE.MeshStandardMaterial({ color: COLORS.peg, roughness: 0.35 }),
};

/** Everything on the board that never moves. The bottom of the bins is at y = 0. */
export function createBoardModel() {
  const board = new THREE.Group();
  board.add(createBackboard(), ...createFrame(), ...createDividers(), createPegs(), ...createFunnel());
  return board;
}

function createBackboard() {
  const backboard = createBox(
    layout.BOARD_HALF_WIDTH * 2,
    layout.BOARD_HEIGHT,
    BACKBOARD_THICKNESS,
    materials.backboard
  );
  backboard.position.set(0, layout.BOARD_HEIGHT / 2, -FRAME_DEPTH / 2);
  return backboard;
}

function createFrame() {
  const fullWidth = (layout.BOARD_HALF_WIDTH + layout.WALL_THICKNESS) * 2;
  const sideX = layout.BOARD_HALF_WIDTH + layout.WALL_THICKNESS / 2;

  const left = createBox(layout.WALL_THICKNESS, layout.BOARD_HEIGHT, FRAME_DEPTH, materials.frame);
  left.position.set(-sideX, layout.BOARD_HEIGHT / 2, 0);
  const right = left.clone();
  right.position.x = sideX;

  const top = createBox(fullWidth, layout.WALL_THICKNESS, FRAME_DEPTH, materials.frame);
  top.position.y = layout.BOARD_HEIGHT + layout.WALL_THICKNESS / 2;
  const base = createBox(fullWidth, BASE_HEIGHT, FRAME_DEPTH, materials.frame);
  base.position.y = -BASE_HEIGHT / 2;

  return [left, right, top, base];
}

function createDividers() {
  return layout.getDividerXs().map((x) => {
    const divider = createBox(
      layout.DIVIDER_THICKNESS,
      layout.BIN_HEIGHT,
      layout.BOARD_DEPTH,
      materials.divider
    );
    divider.position.set(x, layout.BIN_HEIGHT / 2, 0);
    return divider;
  });
}

/** An InstancedMesh draws one shape many times in a single go, which keeps it fast. */
function createPegs() {
  const positions = layout.getPegPositions();
  const shape = new THREE.SphereGeometry(layout.PEG_RADIUS, 24, 16);
  const pegs = new THREE.InstancedMesh(shape, materials.peg, positions.length);

  positions.forEach(({ x, y }, index) => {
    pegs.setMatrixAt(index, new THREE.Matrix4().makeTranslation(x, y, 0));
  });
  return enableShadows(pegs);
}

/** Two slanted planks that show where the balls come from. */
function createFunnel() {
  const plankWidth = FUNNEL_HALF_WIDTH - FUNNEL_THROAT_HALF_WIDTH;
  const plankLength = Math.hypot(plankWidth, FUNNEL_HEIGHT);
  const plankAngle = Math.atan2(FUNNEL_HEIGHT, plankWidth);

  return [-1, 1].map((side) => {
    const plank = createBox(plankLength, 0.03, layout.BOARD_DEPTH, materials.frame);
    plank.position.set(
      side * (FUNNEL_THROAT_HALF_WIDTH + plankWidth / 2),
      layout.DROP_Y + FUNNEL_HEIGHT / 2,
      0
    );
    plank.rotation.z = side * plankAngle;
    return plank;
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
