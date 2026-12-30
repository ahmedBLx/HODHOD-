/**
 * Camera framing as plain math (no three.js), shared by:
 *  - CameraRig: turns the tweened state into the live camera
 *  - ExperienceOverlay: places the landing image so the model in it sits
 *    exactly where the live model will be drawn, on any screen size — the
 *    scroll hand-over from image to 3D is then a pure dissolve, no shift.
 */
import { ROOM, STACK } from './config.js';

const AZ = 27 * Math.PI / 180;   // around Y, from the open front (+Z) toward +X
const EL = 14 * Math.PI / 180;   // above the horizon: looks into the room past the ceiling cutaway

/** state from target (x,y,z) + distance, at the fixed hero angle */
function at(tx, ty, tz, d, fov = 28) {
  return {
    tx, ty, tz, fov, shift: 1, fit: 1, center: 0, photo: 0, sx: 0, sy: 0, near: 0,
    px: tx + d * Math.sin(AZ) * Math.cos(EL),
    py: ty + d * Math.sin(EL),
    pz: tz + d * Math.cos(AZ) * Math.cos(EL),
  };
}

/** state from target + distance at a given azimuth/elevation (degrees) */
function atAE(tx, ty, tz, d, az, el, fov) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return { tx, ty, tz, fov, shift: 1, fit: 1, center: 1, photo: 1, near: 0,
    px: tx + d * Math.sin(a) * Math.cos(e), py: ty + d * Math.sin(e), pz: tz + d * Math.cos(a) * Math.cos(e) };
}

/** close-up on one detail: its own angle, real distance (no layout pull-back) */
function close(tx, ty, tz, d, az = 27, el = 14, fov = 30) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return { tx, ty, tz, fov, shift: 1, fit: 1, center: 0, photo: 0, sx: 0, sy: 0, near: 1,
    px: tx + d * Math.sin(a) * Math.cos(e), py: ty + d * Math.sin(e), pz: tz + d * Math.cos(a) * Math.cos(e) };
}

export const CAMERA_STATES = {
  stack: at(0, 1.25, -0.1, 22.5),     // hero + final: the whole assembled room
  // each stage moves in on what matters most in it, at the same angle
  base: at(-0.7, 0.9, -1.0, 18),      // structure: the brick shell rising in the back corner
  mep: at(-0.7, 1.6, -1.3, 16.5),      // engineering: conduits on the walls, services overhead
  wall: at(0.1, 1.25, -1.6, 16),       // wall preparation: the back wall, layer over layer
  lift: at(-0.2, 2.1, -0.6, 17),      // ceiling: cove light, downlights and the pendant
  room: at(-0.8, 0.85, -0.7, 17.5),    // materials: travertine floor, stone and fluted oak
  furn: at(0.3, 0.7, 0, 16.5),      // furniture: the lounge group
  // close-ups (zoom tour): each detail named on screen (see Callouts)
  elec: close(-0.8, 1.5, -2.2, 7.6, 20, 9),          // conduits chased into the back wall
  prep: close(-0.5, 1.3, -2.2, 8.4, 16, 7),          // plaster & paint coats sweeping across
  prepOut: close(-0.3, 1.35, -2.0, 11.5, 20, 9),        // between coats: a breath back
  ceil: close(-2.2, 2.5, -1.4, 5.3, 38, -10, 34),  // up into the ceiling corner: LED cove
  floor: close(0.2, 0.1, 0.3, 7.8, 27, 32),          // screed and tiles, from above
  fin: close(0.6, 1.3, -1.9, 8.4, 22, 8),            // slats, stone, door
  sofa: close(-0.3, 0.6, -0.5, 9.2, 27, 16),         // the lounge group
  decor: close(-0.6, 1.25, -1.5, 8.8, 24, 11),        // artwork, plants, cushions
  // final look: eye level, from the front — lines up with the finale photograph (finale.webp)
  // solved from the photo's room edges: 27° from the side, level, lens-shifted
  final: { ...atAE(0.8367, 1.6174, -0.7648, 7, 27.047, 0, 33.786), sx: -0.29953, sy: 0.19388 },
};

/** Scroll scale (0..100 of the section). */
export const HANDOFF = 1.8; // 0..HANDOFF: the landing image dissolves into the live blueprint
export const REWIND = HANDOFF; // the build starts as soon as the image has gone (no teardown)
export const buildToScroll = (p) => REWIND + p * (100 - REWIND) / 100;

const NARROW_MIN_D = 14;

/** The landing composition was rendered from the live scene at this viewport. */
export const POSTER = { w: 1600, h: 1000 };

/**
 * Known landing images, by pixel size → how they sit on that 1600×1000 render:
 * image px = o + render px × s. An image of any other size falls back to a
 * plain cover fit (re-measure it and add a line here to pixel-match it).
 */
const HERO_IMAGES = [
  // e.g. { w: 1600, h: 1000, s: 1, ox: 0, oy: 0 } for a render taken from the hero camera at 1600×1000
];
export const heroCalibration = (w, h) => HERO_IMAGES.find((c) => c.w === w && c.h === h) || null;

/** Aspect of the finale photograph (finale.webp). */
export const FINALE_ASPECT = 1670 / 942;
/** Vertical fov that frames the photograph the way CSS shows it:
 *  cover on landscape screens, contain (full width) on portrait ones. */
/** Portrait screens show a full-height crop of the photo, framed on the
 *  seating group (0 = left edge, 1 = right edge of the photograph). */
export const FINALE_FOCUS_PORTRAIT = 0.36;
export const finaleFocus = (aspect) => (aspect < 1 ? FINALE_FOCUS_PORTRAIT : 0.5);
/** Horizontal offset (as a fraction of screen height) of that crop from the photo's centre. */
function focusShift(aspect) {
  const cw = aspect / FINALE_ASPECT;          // crop width as a fraction of the photo width
  if (cw >= 1) return 0;
  return (finaleFocus(aspect) - 0.5) * (1 - cw) * FINALE_ASPECT;
}
function photoFov(fov, aspect, ph) {
  if (!ph) return fov;
  // the photo is shown as `cover` on every screen
  const f = Math.min(1, FINALE_ASPECT / aspect);
  const t = Math.tan(fov * Math.PI / 360) * f;
  const out = (Math.atan(t) * 360) / Math.PI;
  return fov + (out - fov) * ph;
}

/** Lens shift is measured on the photograph; scale it to how big the photo is on this screen. */
function shiftK(fov, aspect) {
  const t0 = Math.tan(fov * Math.PI / 360);
  return t0 / Math.tan(photoFov(fov, aspect, 1) * Math.PI / 360);
}

/** Camera for a rig state on a w×h screen: position, target, fov, view offset. */
export function cameraFor(rig, w, h) {
  const aspect = w / h;
  const narrow = aspect < 1;
  // portrait screens: the room is wide, so pull back until it fits across
  const fitMax = aspect < 1.3 ? Math.min(3, Math.pow(1.3 / aspect, 0.85)) : 1;
  // desktop: the room sits between the left text and the right stage list
  const side = narrow ? 1 : 1 + Math.max(0, (1500 - w) / 1500) * 0.45;
  const c = rig.center ?? 0;                   // 0 = sits in the layout's open area, 1 = centred, full-width
  // keep the model inside the open middle of the drafting-table backdrop
  const roomy = narrow ? 1.06 : 1.12;
  const k = (1 + (fitMax - 1) * rig.fit) * (1 + (side - 1) * rig.fit * (1 - c)) * (1 + (roomy - 1) * (1 - c));
  // photo (finale): the exact viewpoint of the finale photograph — no layout fitting
  const ph = rig.photo ?? 0;
  const nr = rig.near ?? 0;
  // close-ups keep their real distance; tall screens step back a little to fit the width
  const kNear = narrow ? 1 + (fitMax - 1) * 0.6 : 1;
  const kk = ((narrow ? k * 0.9 : k) * (1 - ph) + ph) * (1 - nr) + kNear * nr;
  let ox = rig.px - rig.tx, oy = rig.py - rig.ty, oz = rig.pz - rig.tz;
  // phones: close-ups crop too hard on a tall screen, so keep a minimum distance
  if (narrow) {
    const d = Math.hypot(ox, oy, oz);
    const minD = (NARROW_MIN_D * (1 - ph) + d * ph) * (1 - nr);
    if (d < minD) { const m = minD / d; ox *= m; oy *= m; oz *= m; }
  }
  const z = rig.zoom ?? 1; // scroll dolly: < 1 pushes in, > 1 pulls back
  ox *= kk * z; oy *= kk * z; oz *= kk * z;
  // narrow screens: drop the room below the caption at the top;
  // desktop: nudge it right, between caption and stage list (wider without the list)
  const dx = w <= 1180 ? 0.15 : 0.07;
  // Arabic (RTL): text sits on the right and the stage list on the left, so the model shifts the other way
  const side2 = typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? -1 : 1;
  return {
    pos: [rig.tx + ox, rig.ty + oy, rig.tz + oz],
    target: [rig.tx, rig.ty, rig.tz],
    fov: photoFov(rig.fov * (narrow ? 1 + 0.32 * (1 - rig.fit) : 1), aspect, ph),
    aspect,
    offX: (narrow ? 0 : -w * dx * rig.fit * side2 * (1 - c)) + h * ((rig.sx ?? 0) * shiftK(rig.fov, aspect) + focusShift(aspect)) * ph,
    offY: (narrow ? -h * 0.08 * rig.fit : h * 0.02) * (1 - c) + h * (rig.sy ?? 0) * ph * shiftK(rig.fov, aspect),
  };
}

/** Screen rectangle of the stack's gold frame for the hero state on a w×h screen. */
export function stackRect(w, h) {
  const c = cameraFor(CAMERA_STATES.stack, w, h);
  const [cx, cy, cz] = c.pos;
  let fx = c.target[0] - cx, fy = c.target[1] - cy, fz = c.target[2] - cz;
  const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, rz = fx; // forward × up(0,1,0)
  const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy; // right × forward
  const t = Math.tan((c.fov * Math.PI) / 360);
  const xs = [ROOM.x0 - 0.42, ROOM.x1 + 0.37], ys = [-0.22, STACK.top], zs = [ROOM.z0 - 0.42, ROOM.z1 + 0.22];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const X of xs) for (const Y of ys) for (const Z of zs) {
    const vx = X - cx, vy = Y - cy, vz = Z - cz;
    const d = vx * fx + vy * fy + vz * fz;
    const sx = ((vx * rx + vz * rz) / (d * t * c.aspect) + 1) / 2 * w - c.offX;
    const sy = (1 - (vx * ux + vy * uy + vz * uz) / (d * t)) / 2 * h - c.offY;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  return { x0, x1, y0, y1 };
}
