import * as THREE from "three";
import * as board from "../boardLayout.js";
import { BOARD_HEIGHT, FUNNEL_WALL_THICKNESS, getFunnelWalls } from "../funnelLayout.js";
import { COLORS } from "./colors.js";
import { createGraphPaper } from "./createGraphPaper.js";
import { createBox, createMaterial, enableShadows } from "./shapes.js";

export const BASE_HEIGHT = 0.46; // the wooden base that holds the numbers
const BACKBOARD_THICKNESS = 0.04;
const FRAME_DEPTH = board.BOARD_DEPTH + BACKBOARD_THICKNESS;

const materials = {
  paper: new THREE.MeshStandardMaterial({
    map: createGraphPaper(board.BOARD_HALF_WIDTH * 2, BOARD_HEIGHT),
    roughness: 1,
  }),
  wood: createMaterial(COLORS.wood),
  divider: createMaterial(COLORS.divider),
  peg: createMaterial(COLORS.peg, 0.45),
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
  return createBox({
    width: board.BOARD_HALF_WIDTH * 2,
    height: BOARD_HEIGHT,
    depth: BACKBOARD_THICKNESS,
    material: materials.paper,
    position: [0, BOARD_HEIGHT / 2, -FRAME_DEPTH / 2],
  });
}

function createFrame() {
  const thickness = board.WALL_THICKNESS;
  const sideX = board.BOARD_HALF_WIDTH + thickness / 2;
  const beam = { width: (board.BOARD_HALF_WIDTH + thickness) * 2, depth: FRAME_DEPTH, material: materials.wood };
  const side = { width: thickness, height: BOARD_HEIGHT, depth: FRAME_DEPTH, material: materials.wood };
  return [
    createBox({ ...side, position: [-sideX, BOARD_HEIGHT / 2, 0] }),
    createBox({ ...side, position: [sideX, BOARD_HEIGHT / 2, 0] }),
    createBox({ ...beam, height: thickness, position: [0, BOARD_HEIGHT + thickness / 2, 0] }),
    createBox({ ...beam, height: BASE_HEIGHT, position: [0, -BASE_HEIGHT / 2, 0] }),
  ];
}

function createDividers(layout) {
  return layout.getDividerXs().map((x) =>
    createBox({
      width: board.DIVIDER_THICKNESS,
      height: layout.binHeight,
      depth: board.BOARD_DEPTH,
      material: materials.divider,
      position: [x, layout.binHeight / 2, 0],
    })
  );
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
    const wall = createBox({
      width: length,
      height: FUNNEL_WALL_THICKNESS,
      depth: board.BOARD_DEPTH,
      material: materials.wood,
      position: [x, y, 0],
    });
    wall.rotation.z = angle;
    return wall;
  });
}
