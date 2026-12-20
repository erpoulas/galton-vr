import * as THREE from "three";
import { COLORS } from "../drawing/colors.js";
import { createBox, createMaterial } from "../drawing/shapes.js";
import { BLACKBOARD, DESK } from "./classroomLayout.js";
import { createDie } from "./createDie.js";

const TABLE_TOP_THICKNESS = 0.05;
const STUDENT_DESK = { width: 1, depth: 0.5, height: 0.62 };
const STUDENT_DESK_PLACES = [-2.5, -1.25, 1.25, 2.5].flatMap((x) => [1.3, 2.7].map((z) => ({ x, z })));

/** Everything that stands or hangs in the room, apart from the things that can be used. */
export function createFurniture() {
  const furniture = new THREE.Group();
  furniture.add(
    createBlackboard(),
    createTeachersDesk(),
    ...STUDENT_DESK_PLACES.map(createStudentDesk),
    createBooks(),
    ...createDice(),
    createStrawberryClock()
  );
  return furniture;
}

/** The empty blackboard. The writing is on see-through panels right in front of it. */
function createBlackboard() {
  const { width, height } = BLACKBOARD;
  const slate = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: createSlateTexture(), roughness: 1 })
  );
  slate.position.z = 0.001;
  slate.receiveShadow = true;

  const material = createMaterial(COLORS.darkWood);
  const beam = { width: width + 0.12, height: 0.06, depth: 0.07, material };
  const post = { width: 0.06, height, depth: 0.07, material };
  const blackboard = new THREE.Group();
  blackboard.add(
    slate,
    createBox({ ...beam, position: [0, height / 2 + 0.03, 0] }),
    createBox({ ...beam, depth: 0.16, position: [0, -height / 2 - 0.03, 0.05] }), // the chalk tray
    createBox({ ...post, position: [-width / 2 - 0.03, 0, 0] }),
    createBox({ ...post, position: [width / 2 + 0.03, 0, 0] }),
    ...createChalkSticks(-height / 2 + 0.012)
  );
  blackboard.position.set(0, BLACKBOARD.y, BLACKBOARD.z);
  return blackboard;
}

function createChalkSticks(y) {
  return [0xffffff, 0xffe27a, 0x8fc7ff].map((color, index) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 10), createMaterial(color, 1));
    stick.rotation.set(0, 0.2 * index, Math.PI / 2);
    stick.position.set(1.1 + index * 0.16, y, 0.09);
    return stick;
  });
}

/** Dark slate with pale clouds of old chalk that was never quite wiped off. */
function createSlateTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const pen = canvas.getContext("2d");
  pen.fillStyle = COLORS.blackboard;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 46; i++) {
    const [x, y] = [Math.random() * canvas.width, Math.random() * canvas.height];
    const radius = 50 + Math.random() * 130;
    const cloud = pen.createRadialGradient(x, y, 0, x, y, radius);
    cloud.addColorStop(0, `rgb(${COLORS.chalkDust} / 0.035)`);
    cloud.addColorStop(1, `rgb(${COLORS.chalkDust} / 0)`);
    pen.fillStyle = cloud;
    pen.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createTeachersDesk() {
  const material = createMaterial(COLORS.desk);
  const panelHeight = DESK.height - TABLE_TOP_THICKNESS;
  const desk = new THREE.Group();
  desk.add(
    createBox({
      width: DESK.width,
      height: TABLE_TOP_THICKNESS,
      depth: DESK.depth,
      material,
      position: [0, DESK.height - TABLE_TOP_THICKNESS / 2, 0],
    }),
    createBox({
      width: DESK.width - 0.2,
      height: panelHeight,
      depth: DESK.depth - 0.2,
      material: createMaterial(COLORS.darkWood),
      position: [0, panelHeight / 2, 0],
    })
  );
  desk.position.z = DESK.z;
  return desk;
}

function createStudentDesk({ x, z }) {
  const { width, depth, height } = STUDENT_DESK;
  const metal = createMaterial(COLORS.metal, 0.4);
  const desk = new THREE.Group();
  desk.add(
    createBox({ width, height: 0.04, depth, material: createMaterial(COLORS.wood), position: [0, height, 0] })
  );
  for (const legX of [-width / 2 + 0.06, width / 2 - 0.06]) {
    for (const legZ of [-depth / 2 + 0.06, depth / 2 - 0.06]) {
      desk.add(
        createBox({ width: 0.03, height, depth: 0.03, material: metal, position: [legX, height / 2, legZ] })
      );
    }
  }
  desk.position.set(x, 0, z);
  return desk;
}

function createBooks() {
  const books = new THREE.Group();
  const sizes = [
    { width: 0.36, height: 0.06, color: 0x3f7fc4, turn: 0.1 },
    { width: 0.32, height: 0.045, color: 0xd8433b, turn: -0.12 },
    { width: 0.28, height: 0.05, color: 0xf2c230, turn: 0.2 },
  ];
  let y = 0;
  for (const { width, height, color, turn } of sizes) {
    const book = createBox({ width, height, depth: 0.24, material: createMaterial(color), position: [0, y + height / 2, 0] });
    book.rotation.y = turn;
    books.add(book);
    y += height;
  }
  books.position.set(1.95, DESK.height, -1.3);
  return books;
}

/** Dice, because every peg is a little game of chance. */
function createDice() {
  const places = [
    { x: 1.56, z: -1.02, turn: 0.5 },
    { x: 1.68, z: -0.96, turn: -0.3 },
  ];
  return places.map(({ x, z, turn }) => {
    const die = createDie(0.075);
    die.position.set(x, DESK.height + 0.0375, z);
    die.rotation.y = turn;
    return die;
  });
}

/** The strawberry alarm clock from The Mindful Planner, on top of the books. */
function createStrawberryClock() {
  const picture = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}art/strawberry-clock.png`);
  picture.colorSpace = THREE.SRGBColorSpace;
  const clock = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.26),
    new THREE.MeshBasicMaterial({ map: picture, transparent: true })
  );
  clock.position.set(1.95, DESK.height + 0.155 + 0.095, -1.28);
  return clock;
}
