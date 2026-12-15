/**
 * LAYER 02 — ELECTRICAL & HVAC (illustrative routing, not an MEP design)
 * Wall conduits are chased into the brick (half-embedded) so the plaster
 * build-up covers them later. Ceiling conduits, lighting connection points,
 * a concealed ducted AC unit, refrigerant pair and condensate drain live in
 * the ceiling group, hidden later inside the gypsum bulkhead.
 * No water supply / waste plumbing — not relevant to a living room.
 */
import * as THREE from 'three';
import { ROOM } from '../config.js';
import { tube, setDraw, box, boxB, cyl } from '../helpers.js';

const BZ = ROOM.z0 + 0.006; // conduit centre on back wall
const LX = ROOM.x0 + 0.006; // conduit centre on left wall

export function buildElectrical(ctx) {
  const { M } = ctx;
  const tubes = [];   // { mesh, at, dur }
  const pops = [];    // { obj, at }

  const onBack = (pts) => pts.map(([x, y]) => [x, y, BZ]);
  const onLeft = (pts) => pts.map(([z, y]) => [LX, y, z]);

  const addTube = (parent, pts, mat, at, dur, r = 0.016) => {
    const m = tube(pts, r, mat);
    m.name = 'Conduit';
    parent.add(m);
    tubes.push({ mesh: m, at, dur });
    return m;
  };
  const socketBox = (parent, pos, rotY, at) => {
    const b = cyl(0.034, 0.034, 0.045, M.mepBox, { seg: 20 });
    b.rotation.x = Math.PI / 2;
    const g = new THREE.Group();
    g.add(b); g.position.set(...pos); g.rotation.y = rotY;
    g.name = 'SocketBox';
    parent.add(g);
    pops.push({ obj: g, at });
    return g;
  };
  const jBox = (parent, pos, rotY, at) => {
    const b = box(0.11, 0.11, 0.05, M.mepBox);
    const g = new THREE.Group();
    g.add(b); g.position.set(...pos); g.rotation.y = rotY;
    g.name = 'JunctionBox';
    parent.add(g);
    pops.push({ obj: g, at });
  };

  /* ---------- back wall ---------- */
  const B = ctx.brick.back; // wall services belong to the raw shell
  addTube(B, onBack([[-2.95, 2.45], [1.75, 2.45]]), M.conduit, 13.2, 3.2);
  addTube(B, onBack([[-2.4, 2.45], [-2.4, 0.35]]), M.conduit, 15.0, 2.2);
  addTube(B, onBack([[-0.6, 2.45], [-0.6, 0.35]]), M.conduit, 15.4, 2.2);
  addTube(B, onBack([[1.7, 2.45], [1.7, 1.12]]), M.conduit, 15.8, 1.8);
  addTube(B, onBack([[-2.95, 2.33], [-1.55, 2.33], [-1.55, 0.35]]), M.conduitData, 14.6, 2.8, 0.013);
  jBox(B, [-1.2, 2.45, ROOM.z0 + 0.0], 0, 15.6);
  jBox(B, [0.9, 2.45, ROOM.z0 + 0.0], 0, 16.0);
  socketBox(B, [-2.4, 0.35, ROOM.z0], 0, 17.0);
  socketBox(B, [-2.32, 0.35, ROOM.z0], 0, 17.0);
  socketBox(B, [-0.6, 0.35, ROOM.z0], 0, 17.3);
  socketBox(B, [-1.55, 0.35, ROOM.z0], 0, 17.5);
  socketBox(B, [1.7, 1.12, ROOM.z0], 0, 17.4);

  /* ---------- left wall (coords given as [z, y]) ---------- */
  const L = ctx.brick.left;
  addTube(L, onLeft([[-2.25, 2.52], [2.05, 2.52]]), M.conduit, 13.8, 3.4);
  addTube(L, onLeft([[-1.35, 2.52], [-1.35, 0.42]]), M.conduit, 15.6, 2.2);
  addTube(L, onLeft([[-1.05, 2.52], [-1.05, 1.02]]), M.conduit, 16.0, 1.8);
  addTube(L, onLeft([[-0.15, 2.52], [-0.15, 0.35]]), M.conduit, 16.4, 2.2);
  addTube(L, onLeft([[-2.25, 2.4], [-0.85, 2.4], [-0.85, 1.02]]), M.conduitData, 15.2, 2.6, 0.013);
  jBox(L, [ROOM.x0, 2.52, -1.7], Math.PI / 2, 16.4);
  jBox(L, [ROOM.x0, 2.52, 0.6], Math.PI / 2, 16.6);
  socketBox(L, [ROOM.x0, 0.42, -1.35], Math.PI / 2, 17.6);
  socketBox(L, [ROOM.x0, 1.02, -1.05], Math.PI / 2, 17.8);
  socketBox(L, [ROOM.x0, 1.02, -0.85], Math.PI / 2, 17.9);
  socketBox(L, [ROOM.x0, 0.35, -0.15], Math.PI / 2, 18.0);

  /* ---------- ceiling (lives in the ceiling group) ---------- */
  const C = ctx.ceilingMep;
  const cy = ROOM.h - 0.02;
  addTube(C, [[-2.7, cy, -1.95], [2.4, cy, -1.95]], M.conduit, 17.6, 2.6);
  addTube(C, [[-2.7, cy, -1.95], [-2.7, cy, 1.95], [2.4, cy, 1.95]], M.conduit, 18.0, 3.0);
  addTube(C, [[-2.7, cy, -0.3], [-1.1, cy, -0.3]], M.conduit, 19.2, 1.4);
  addTube(C, [[2.4, cy, -1.95], [2.7, cy, -1.95], [2.7, cy, 1.95]], M.conduit, 19.6, 1.8);
  const lightPts = [];
  [-2.4, -1.2, 0, 1.2, 2.4].forEach((x) => { lightPts.push([x, -1.95]); lightPts.push([x, 1.95]); });
  [[-2.7, -0.8], [-2.7, 0.8], [2.7, -0.8], [2.7, 0.8], [-1.1, -0.3]].forEach((p) => lightPts.push(p));
  lightPts.forEach(([x, z], i) => {
    const b = box(0.08, 0.04, 0.08, M.mepBox, { x, y: ROOM.h - 0.03, z });
    b.name = 'LightingPoint';
    C.add(b);
    pops.push({ obj: b, at: 19.2 + (i % 8) * 0.18 });
  });

  // concealed ducted AC unit inside the left bulkhead
  const ac = new THREE.Group();
  ac.name = 'HVAC_DuctedUnit';
  ac.add(boxB(-2.95, -2.48, 2.72, 2.93, -0.45, 0.85, M.acUnit));
  ac.add(boxB(-2.49, -2.46, 2.75, 2.88, -0.35, 0.75, M.slot)); // supply plenum face
  C.add(ac);
  pops.push({ obj: ac, at: 20.2 });
  // refrigerant pair (insulated + copper) + condensate drain, out through the wall
  addTube(C, [[-2.75, 2.9, 0.85], [-2.75, 2.9, 2.1], [-3.5, 2.9, 2.1]], M.copper, 20.8, 2.2, 0.011);
  addTube(C, [[-2.68, 2.87, 0.85], [-2.68, 2.87, 2.05], [-3.5, 2.87, 2.05]], M.insulation, 21.0, 2.2, 0.016);
  addTube(C, [[-2.58, 2.78, 0.85], [-2.58, 2.76, 2.0], [-3.5, 2.74, 2.0]], M.pvc, 21.4, 2.2, 0.014);

  function animate(tl) {
    tubes.forEach(({ mesh, at, dur }) => {
      const p = { f: 0 };
      setDraw(mesh, 0);
      tl.fromTo(p, { f: 0 }, { f: 1, duration: dur, ease: 'power1.inOut', onUpdate: () => setDraw(mesh, p.f) }, at);
    });
    pops.forEach(({ obj, at }) => {
      obj.visible = false;
      tl.set(obj, { visible: true }, at);
      tl.fromTo(obj.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(2)' }, at);
    });
    // technical accent: a soft bronze glow travels with the routing, then settles
    [M.conduit, M.conduitData].forEach((m) => {
      tl.fromTo(m, { emissiveIntensity: 0 }, { emissiveIntensity: 0.55, duration: 1.5 }, 12.8);
      tl.to(m, { emissiveIntensity: 0.0, duration: 3 }, 22.5);
    });
  }

  return { animate };
}
