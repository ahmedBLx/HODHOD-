/**
 * Illustrative room definition (metres). Interior 6.0 L x 4.5 W x 3.0 H.
 * These are visual-demo dimensions — not construction drawings.
 *
 * Axes: X = length (-3..3), Z = width (-2.25..2.25, back wall at -Z),
 *       Y = up (finished floor ~0.054, structural ceiling soffit 3.0).
 * Cutaway: the back wall (-Z) and left wall (-X) are modelled; the front
 * and right walls are omitted so the camera can look in.
 */
export const ROOM = {
  x0: -3, x1: 3,
  z0: -2.25, z1: 2.25,
  h: 3,
  wallH: 2.65,     // brick height under the concrete beam
  t: 0.25,         // wall thickness
};

/** Total thickness of the wall-preparation build-up (mesh → paint). */
export const PREP_T = 0.04;
export const FINISH_Z = ROOM.z0 + PREP_T;   // finished face of back wall
export const FINISH_X = ROOM.x0 + PREP_T;   // finished face of left wall
export const FLOOR_Y = 0.054;               // top of finished floor

/** Window in the left wall (world Z range). */
export const WINDOW = { z0: 0.1, z1: 1.9, y0: 0.45, y1: 2.45 };
/** Door in the back wall (world X range). */
export const DOOR = { x0: 1.95, x1: 2.85, h: 2.2 };

/** Exploded-view offsets. */
export const EXPLODE = { ceiling: 1.2, wall: 0.3 };

/** Scroll timeline (percent of the transformation section). */
export const STAGE_BOUNDS = [0, 12, 25, 40, 52, 67, 84, 100];

/**
 * Vertical exploded stack (final composition, matches the hero visual):
 *   level 0  finished room on its plinth (floor, finished walls, furniture)
 *   level 1  raw brick shell + wall services, lifted by STACK.brick
 *   level 2  ceiling services & metal framework, lifted by STACK.ceilMep
 *   level 3  finished gypsum ceiling with cove light, lifted by STACK.ceilFinish
 * Offsets are added to each group's built (assembled) position.
 */
export const STACK = { brick: 3.6, ceilMep: 4.65, ceilFinish: 5.75, mepPreview: 0.55, top: 8.8 };
