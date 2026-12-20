// Where everything in the classroom stands, in metres. The floor is at y = 0, and someone who
// puts on a headset stands at x = 0, z = 0, looking towards the blackboard (towards -z).

export const ROOM = { halfWidth: 4.4, height: 3.6, frontZ: -2.3, backZ: 5 };

export const DESK = { width: 4.6, depth: 1.15, height: 0.72, z: -1.4 };

/** The Galton board is twice as big in the physics, where bigger balls behave better. */
export const GALTON_BOARD_SCALE = 0.5;
export const GALTON_BOARD_Z = -1.5;

const PANEL_SIZE = { width: 1.6, height: 1.75 };
const PANEL_Y = 2.12;
export const BLACKBOARD = { width: 5.5, height: 1.95, y: PANEL_Y, z: ROOM.frontZ + 0.05 };
export const LESSON_PANEL = { ...PANEL_SIZE, x: -1.78, y: PANEL_Y, z: BLACKBOARD.z + 0.01 };
export const RESULTS_PANEL = { ...PANEL_SIZE, x: 1.82, y: PANEL_Y, z: BLACKBOARD.z + 0.01 };

export const ABACUS = { width: 1.36, height: 0.5, x: -1.47, z: -1.1 };
export const ERASER = { x: 1.2, z: -1.1 };

/** The camera never gets closer to a wall than this. */
export const DISTANCE_FROM_WALLS = 0.3;

/** Screens with a smaller width / height than this can't show the whole room at once. */
export const NARROW_BELOW = 1.35;

/** What the camera can look at: the middle of each thing and the space it takes up. */
export const VIEWS = {
  room: { x: 0, y: 1.8, z: BLACKBOARD.z, width: 5.72, height: 3.2 },
  board: { x: 0.05, y: 1.84, z: GALTON_BOARD_Z, width: 1.75, height: 2.3 },
  lesson: { ...LESSON_PANEL, width: 1.72, height: 1.85 },
  results: { ...RESULTS_PANEL, width: 1.72, height: 1.85 },
  abacus: { x: ABACUS.x, y: DESK.height + ABACUS.height / 2, z: ABACUS.z, width: 1.5, height: 0.75 },
};
