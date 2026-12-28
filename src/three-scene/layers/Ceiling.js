/**
 * LAYER 04 — CEILING SYSTEM
 * Concrete soffit (part of the raw structure, lives here so the whole ceiling
 * group can be exploded upward), metal suspension framework, gypsum boards,
 * a perimeter bulkhead with shadow-gap cove LED, downlights, a linear AC
 * slot and a brass ring pendant.
 *
 * During the construction stages the ceiling is cut diagonally (architectural
 * cutaway) by a world-space plane so the camera can see inside; the cut
 * closes for the final interior shot.
 */
import * as THREE from 'three';
import { ROOM } from '../config.js';
import { boxB, box, cyl, showAt, clamp01, easeOut3 } from '../helpers.js';
import { clipped } from '../materials.js';

const IN = { x0: -2.4, x1: 2.4, z0: -1.65, z1: 1.65 };   // central field
const BAND_Y0 = 2.65, BOARD_Y = 2.94;

export function buildCeiling(ctx) {
  const { M, ceiling, quality } = ctx;
  // keeps points where x + z <= k*sqrt2 (back-left half). k animates to "open".
  // assembled model: the ceiling is kept over the back-left part only
  // (architectural cutaway, x + z <= -0.5) so the camera sees into the room
  const cut = new THREE.Plane(new THREE.Vector3(-1, 0, -1).normalize(), -0.5 / Math.SQRT2);
  ctx.planes.ceilingCut = cut;
  const P = [cut];
  const conc = clipped(M.ceilConcrete, P);
  const steel = clipped(M.steel, P);
  const gyp = clipped(M.gypsum, P);
  gyp.side = THREE.DoubleSide;

  /* concrete soffit */
  // (the concrete soffit is omitted in the stacked composition)

  /* metal framework: primary + secondary channels (instanced) and hangers */
  const frame = new THREE.Group();
  frame.name = 'Ceiling_Framework';
  const profiles = [];
  for (let z = -2.1; z <= 2.11; z += 0.6) profiles.push({ x: 0, z, w: 5.9, d: 0.05, y: 2.975 });
  for (let x = -2.8; x <= 2.81; x += 0.4) profiles.push({ x, z: 0, w: 0.03, d: 4.4, y: 2.955 });
  const prof = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.025, 1), steel, profiles.length);
  const m4 = new THREE.Matrix4();
  profiles.forEach((p, i) => {
    m4.compose(new THREE.Vector3(p.x, p.y, p.z), new THREE.Quaternion(), new THREE.Vector3(p.w, 1, p.d));
    prof.setMatrixAt(i, m4);
  });
  prof.castShadow = true;
  frame.add(prof);
  const hangers = [];
  for (let z = -2.1; z <= 2.11; z += 0.6) for (let x = -2.4; x <= 2.41; x += 1.2) hangers.push([x, z]);
  const hang = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), steel, hangers.length);
  hangers.forEach(([x, z], i) => { m4.makeTranslation(x, 2.995, z); hang.setMatrixAt(i, m4); });
  frame.add(hang);
  // bulkhead stud frame (lower edge of perimeter band)
  const studs = [
    [-3, 3, BAND_Y0, BAND_Y0 + 0.02, IN.z0 - 0.02, IN.z0],
    [-3, 3, BAND_Y0, BAND_Y0 + 0.02, IN.z1, IN.z1 + 0.02],
    [IN.x0 - 0.02, IN.x0, BAND_Y0, BAND_Y0 + 0.02, IN.z0, IN.z1],
    [IN.x1, IN.x1 + 0.02, BAND_Y0, BAND_Y0 + 0.02, IN.z0, IN.z1],
  ];
  studs.forEach((s) => frame.add(boxB(...s, steel)));
  ctx.ceilingMep.add(frame); // framework travels with the ceiling services level

  /* gypsum boards — central field split into 8 boards */
  const boards = [];
  const bw = (IN.x1 - IN.x0) / 4, bd = (IN.z1 - IN.z0) / 2;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      const b = boxB(IN.x0 + i * bw + 0.002, IN.x0 + (i + 1) * bw - 0.002, BOARD_Y - 0.0125, BOARD_Y,
        IN.z0 + j * bd + 0.002, IN.z0 + (j + 1) * bd - 0.002, gyp, { name: 'GypsumBoard' });
      boards.push(b);
      ceiling.add(b);
    }
  }
  /* perimeter bulkhead (drops to 2.65) */
  const bands = [
    boxB(-3, 3, BAND_Y0, 2.95, -2.25, IN.z0, gyp, { name: 'Bulkhead_Back' }),
    boxB(-3, 3, BAND_Y0, 2.95, IN.z1, 2.25, gyp, { name: 'Bulkhead_Front' }),
    boxB(-3, IN.x0, BAND_Y0, 2.95, IN.z0, IN.z1, gyp, { name: 'Bulkhead_Left' }),
    boxB(IN.x1, 3, BAND_Y0, 2.95, IN.z0, IN.z1, gyp, { name: 'Bulkhead_Right' }),
  ];
  bands.forEach((b) => ceiling.add(b));
  // linear AC slot on the left bulkhead's inner face
  const slot = boxB(IN.x0 - 0.002, IN.x0 + 0.004, 2.74, 2.8, -0.35, 0.75, M.slot, { name: 'AC_LinearSlot' });
  ceiling.add(slot);

  /* cove LED — shadow-gap strip on the inner vertical faces of the bulkhead */
  const cove = new THREE.Group();
  cove.name = 'Ceiling_CoveLED';
  const ly0 = 2.9, ly1 = 2.925, e = 0.006;
  [
    [IN.x0, IN.x1, ly0, ly1, IN.z0 - e, IN.z0 + e],
    [IN.x0, IN.x1, ly0, ly1, IN.z1 - e, IN.z1 + e],
    [IN.x0 - e, IN.x0 + e, ly0, ly1, IN.z0, IN.z1],
    [IN.x1 - e, IN.x1 + e, ly0, ly1, IN.z0, IN.z1],
  ].forEach((s) => cove.add(boxB(...s, M.led, { cast: false })));
  ceiling.add(cove);
  // seen from above (the stack view), the recess edge and downlights glow too
  const topGlow = new THREE.Group();
  topGlow.name = 'Ceiling_TopGlow';
  const ty = 2.957, tw = 0.04;
  // dark plenum cap so the glowing recess reads from above, like the hero visual
  topGlow.add(boxB(-3, 3, 2.951, 2.955, -2.25, 2.25, M.plenum, { cast: false }));
  [
    [IN.x0, IN.x1, ty, ty + 0.004, IN.z0 - tw, IN.z0 + tw],
    [IN.x0, IN.x1, ty, ty + 0.004, IN.z1 - tw, IN.z1 + tw],
    [IN.x0 - tw, IN.x0 + tw, ty, ty + 0.004, IN.z0, IN.z1],
    [IN.x1 - tw, IN.x1 + tw, ty, ty + 0.004, IN.z0, IN.z1],
  ].forEach((s) => topGlow.add(boxB(...s, M.led, { cast: false })));
  ceiling.add(topGlow);

  /* downlights in the bulkhead soffit */
  const downs = new THREE.Group();
  downs.name = 'Ceiling_Downlights';
  const dl = [];
  [-2.4, -1.2, 0, 1.2, 2.4].forEach((x) => { dl.push([x, -1.95]); dl.push([x, 1.95]); });
  [[-2.7, -0.8], [-2.7, 0.8], [2.7, -0.8], [2.7, 0.8]].forEach((p) => dl.push(p));
  dl.forEach(([x, z]) => {
    const ring = cyl(0.045, 0.045, 0.008, M.brass, { x, y: BAND_Y0 - 0.002, z, seg: 24 });
    const lens = cyl(0.032, 0.032, 0.01, M.downlight, { x, y: BAND_Y0 - 0.004, z, seg: 24 });
    ring.castShadow = lens.castShadow = false;
    downs.add(ring, lens);
  });
  ceiling.add(downs);

  /* ring pendant above the coffee table */
  const pendant = new THREE.Group();
  pendant.name = 'Ceiling_RingPendant';
  const PX = -1.1, PZ = -0.3, PY = 2.12;
  const ringGeo = new THREE.TorusGeometry(0.5, 0.018, 12, 96);
  const ring = new THREE.Mesh(ringGeo, M.brass);
  ring.rotation.x = Math.PI / 2;
  const glow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.008, 8, 96), M.led);
  glow.rotation.x = Math.PI / 2; glow.position.y = -0.016;
  ring.castShadow = true;
  pendant.add(ring, glow);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const wire = cyl(0.0015, 0.0015, BOARD_Y - PY - 0.0125, M.blackMetal, { seg: 4, x: Math.cos(a) * 0.5, z: Math.sin(a) * 0.5, y: (BOARD_Y - PY) / 2 });
    wire.castShadow = false;
    pendant.add(wire);
  }
  pendant.add(cyl(0.06, 0.06, 0.012, M.brass, { y: BOARD_Y - PY - 0.018 }));
  pendant.position.set(PX, PY, PZ);
  ctx.root.add(pendant); // the pendant belongs to the finished room

  function animate(tl) {
    // ----- stage 1: soffit lowers into its exploded "lifted" position

    // ----- stage 4: framework, boards, details, light
    showAt(tl, frame, 42.0);
    tl.fromTo(frame.position, { y: -0.6 }, { y: 0, duration: 1.6, ease: 'power3.out' }, 42.0);

    const bp = { p: 0 };
    const all = [...boards, ...bands];
    const home = all.map((b) => b.position.y);
    all.forEach((b) => { b.visible = false; });
    tl.fromTo(bp, { p: 0 }, {
      p: 1, duration: 4.2, ease: 'none',
      onUpdate: () => {
        all.forEach((b, i) => {
          const local = clamp01((bp.p - (i / all.length) * 0.65) / 0.35);
          b.visible = local > 0;
          b.position.y = home[i] - (1 - easeOut3(local)) * 0.9;
        });
      },
    }, 43.6);
    showAt(tl, slot, 46.6);
    showAt(tl, cove, 46.6);
    showAt(tl, topGlow, 46.6);
    showAt(tl, downs, 46.8);
    showAt(tl, pendant, 47.2);
    tl.fromTo(pendant.position, { y: PY + 0.9 }, { y: PY, duration: 1.8, ease: 'power3.out' }, 47.2);
    tl.fromTo(M.led, { emissiveIntensity: 0 }, { emissiveIntensity: 3.2, duration: 2.6, ease: 'power1.inOut' }, 48.3);
    tl.fromTo(M.downlight, { emissiveIntensity: 0 }, { emissiveIntensity: 4, duration: 2.2, ease: 'power1.inOut' }, 48.6);
    // final look: the cutaway closes — the whole ceiling, as in the finale photograph
    tl.to(cut, { constant: 40, duration: 0.01, ease: 'none' }, 88);

    // ----- stage 7: exploded view closes, cutaway opens for the interior shot
  }

  return { animate, pendantPos: new THREE.Vector3(PX, PY, PZ) };
}
