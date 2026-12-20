import * as THREE from "three";
import { COLORS } from "../drawing/colors.js";
import { createBox, createMaterial } from "../drawing/shapes.js";
import { ROOM } from "./classroomLayout.js";
import { createFloorTexture } from "./createFloorTexture.js";

const LOWER_WALL_HEIGHT = 1.07;
const RAIL_HEIGHT = 0.06;
const WINDOW = { width: 1.5, height: 1.5, y: 1.95 };
const WINDOW_ZS = [-0.6, 1.5];

const width = ROOM.halfWidth * 2;
const depth = ROOM.backZ - ROOM.frontZ;
const middleZ = (ROOM.backZ + ROOM.frontZ) / 2;

/** The empty classroom: floor, ceiling, four walls, windows and a door at the back. */
export function createRoom() {
  const room = new THREE.Group();
  room.add(
    createFloor(),
    createCeiling(),
    createWall({ length: width, x: 0, z: ROOM.frontZ, turn: 0 }),
    createWall({ length: width, x: 0, z: ROOM.backZ, turn: Math.PI }),
    createWall({ length: depth, x: -ROOM.halfWidth, z: middleZ, turn: Math.PI / 2 }),
    createWall({ length: depth, x: ROOM.halfWidth, z: middleZ, turn: -Math.PI / 2 }),
    ...WINDOW_ZS.map(createWindow),
    createDoor()
  );
  return room;
}

function createFloor() {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: createFloorTexture(width, depth), roughness: 0.75 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = middleZ;
  floor.receiveShadow = true;
  return floor;
}

function createCeiling() {
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), createMaterial(0xffffff, 1));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ROOM.height, middleZ);
  return ceiling;
}

/** A wall with a coloured lower half and a wooden rail, facing into the room. */
function createWall({ length, x, z, turn }) {
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(length, ROOM.height), createMaterial(COLORS.wall, 1));
  surface.position.y = ROOM.height / 2;
  const lowerHalf = new THREE.Mesh(
    new THREE.PlaneGeometry(length, LOWER_WALL_HEIGHT),
    createMaterial(COLORS.lowerWall, 1)
  );
  lowerHalf.position.set(0, LOWER_WALL_HEIGHT / 2, 0.005);
  const rail = createBox({
    width: length,
    height: RAIL_HEIGHT,
    depth: 0.04,
    material: createMaterial(COLORS.darkWood),
    position: [0, LOWER_WALL_HEIGHT, 0.01],
  });

  const wall = new THREE.Group();
  wall.add(surface, lowerHalf, rail);
  wall.position.set(x, 0, z);
  wall.rotation.y = turn;
  surface.receiveShadow = true;
  return wall;
}

/** A bright window with four panes, on the wall to the left. */
function createWindow(z) {
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(WINDOW.width, WINDOW.height),
    new THREE.MeshBasicMaterial({ color: COLORS.sky })
  );
  const material = createMaterial(COLORS.windowFrame);
  const bar = { depth: 0.06, material };
  const [halfWidth, halfHeight] = [WINDOW.width / 2, WINDOW.height / 2];
  const bars = [-halfWidth, 0, halfWidth]
    .map((x) => createBox({ ...bar, width: 0.06, height: WINDOW.height, position: [x, 0, 0.02] }))
    .concat(
      [-halfHeight, 0, halfHeight].map((y) =>
        createBox({ ...bar, width: WINDOW.width + 0.06, height: 0.06, position: [0, y, 0.02] })
      )
    );

  const window = new THREE.Group();
  window.add(glass, ...bars);
  window.position.set(-ROOM.halfWidth + 0.01, WINDOW.y, z);
  window.rotation.y = Math.PI / 2;
  return window;
}

function createDoor() {
  const material = createMaterial(COLORS.darkWood);
  const door = new THREE.Group();
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), createMaterial(COLORS.metal, 0.3));
  knob.position.set(0.38, 1.02, -0.08);
  door.add(createBox({ width: 0.95, height: 2.1, depth: 0.06, material, position: [0, 1.05, 0] }), knob);
  door.position.set(2.6, 0, ROOM.backZ - 0.03);
  return door;
}
