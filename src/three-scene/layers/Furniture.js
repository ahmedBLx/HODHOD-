/**
 * LAYER 06 — INTERIOR DESIGN & FURNITURE (real-world scale, metres)
 * Modular L-sofa in linen (seat 0.44, back 0.84), bouclé + cognac lounge
 * chairs, two-tier travertine/oak coffee table, wool rug, oak media wall with
 * 65" screen and lit niches, sheer linen curtains on the window wall.
 * Every piece is its own group so it can enter and settle independently.
 */
import * as THREE from 'three';
import { ROOM, FINISH_Z, FINISH_X, FLOOR_Y, WINDOW } from '../config.js';
import { boxB, rbox, cyl, showAt } from '../helpers.js';

const Y = FLOOR_Y;

export function buildFurniture(ctx) {
  const { M, root, walls } = ctx;
  const furniture = new THREE.Group();
  furniture.name = '07_FURNITURE';
  root.add(furniture);
  const pieces = {};

  /* ---------- rug ---------- */
  const rug = rbox(3.6, 0.014, 2.7, 0.006, M.rug, { x: -0.75, y: Y + 0.007, z: -0.65 });
  rug.castShadow = false;
  rug.name = 'Rug';
  furniture.add(rug);
  pieces.rug = rug;

  /* ---------- modular sofa ---------- */
  const back = FINISH_Z + 0.06 + 0.035; // a breath off the stone/slats
  const depth = 1.0;
  const seatTop = Y + 0.44;
  const sofa = [];
  const module = (x0, x1, z0, z1, withBack = true) => {
    const g = new THREE.Group();
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    g.add(boxB(x0 + 0.04, x1 - 0.04, Y, Y + 0.08, z0 + 0.06, z1 - 0.06, M.blackMetal));
    g.add(rbox(w, 0.2, d, 0.05, M.linen, { x: cx, y: Y + 0.18, z: cz }));
    g.add(rbox(w - 0.02, 0.17, d - (withBack ? 0.24 : 0.02), 0.07, M.linen, { x: cx, y: seatTop - 0.085, z: cz + (withBack ? 0.11 : 0) }));
    if (withBack) g.add(rbox(w - 0.02, 0.42, 0.24, 0.09, M.linen, { x: cx, y: seatTop + 0.18, z: z0 + 0.12 }));
    g.name = 'SofaModule';
    furniture.add(g);
    sofa.push(g);
    return g;
  };
  const sx0 = -2.35, sx3 = 1.05;
  const zb = back, zf = back + depth;
  module(sx0 + 0.2, -1.2, zb, zf);
  module(-1.2, -0.05, zb, zf);
  module(-0.05, sx3 - 0.2, zb, zf);
  // chaise extension (no back) on the right
  const chaise = module(-0.05, sx3 - 0.2, zf, zf + 0.95, false);
  chaise.name = 'SofaChaise';
  // arms
  const armL = new THREE.Group();
  armL.add(rbox(0.2, 0.62, depth, 0.07, M.linen, { x: sx0 + 0.1, y: Y + 0.31, z: (zb + zf) / 2 }));
  const armR = new THREE.Group();
  armR.add(rbox(0.2, 0.62, depth + 0.95, 0.07, M.linen, { x: sx3 - 0.1, y: Y + 0.31, z: (zb + zf + 0.95) / 2 }));
  armL.name = armR.name = 'SofaArm';
  furniture.add(armL, armR);
  sofa.push(armL, armR);
  pieces.sofa = sofa;

  /* ---------- coffee table (two-tier) ---------- */
  const tableX = -1.1, tableZ = -0.3;
  const tableBase = cyl(0.3, 0.32, 0.3, M.oakDark, { x: tableX, y: Y + 0.15, seg: 48 });
  const tableTop = cyl(0.55, 0.55, 0.06, M.travertine, { x: tableX, y: Y + 0.33, seg: 64 });
  const side = new THREE.Group();
  side.add(cyl(0.3, 0.3, 0.035, M.travertine, { x: -0.35, y: Y + 0.27, z: 0.35, seg: 48 }));
  side.add(cyl(0.05, 0.07, 0.25, M.brass, { x: -0.35, y: Y + 0.125, z: 0.35, seg: 24 }));
  tableBase.name = 'Table_Base'; tableTop.name = 'Table_Top'; side.name = 'Table_Side';
  furniture.add(tableBase, tableTop, side);
  pieces.table = { base: tableBase, top: tableTop, side };

  /* ---------- lounge chairs ---------- */
  const chair = (mat, x, z, yaw) => {
    const g = new THREE.Group();
    g.add(rbox(0.82, 0.38, 0.8, 0.14, mat, { y: 0.19 }));                 // body
    g.add(rbox(0.82, 0.42, 0.2, 0.09, mat, { y: 0.55, z: -0.3 }));        // back
    g.add(rbox(0.16, 0.24, 0.66, 0.07, mat, { x: -0.36, y: 0.48, z: -0.04 }));
    g.add(rbox(0.16, 0.24, 0.66, 0.07, mat, { x: 0.36, y: 0.48, z: -0.04 }));
    g.add(rbox(0.6, 0.08, 0.56, 0.035, mat, { y: 0.41, z: 0.05 }));      // seat cushion
    g.position.set(x, Y, z);
    g.rotation.y = yaw;
    g.name = 'LoungeChair';
    furniture.add(g);
    return g;
  };
  const face = (x, z) => Math.atan2(tableX - x, tableZ - z);
  const chairA = chair(M.boucle, -2.1, 0.95, face(-2.1, 0.95));
  const chairB = chair(M.leather, -0.6, 1.4, face(-0.6, 1.4));
  chairA.name = 'Chair_Boucle'; chairB.name = 'Chair_Leather';
  pieces.chairs = [chairA, chairB];

  /* ---------- media wall on the left wall ---------- */
  const media = new THREE.Group();
  media.name = 'MediaWall';
  const mx = FINISH_X;
  // floating console
  media.add(boxB(mx, mx + 0.42, 0.24, 0.56, -1.85, -0.35, M.oakDark));
  for (let i = 0; i < 3; i++) {
    const z0 = -1.85 + i * 0.5;
    media.add(boxB(mx + 0.42, mx + 0.425, 0.25, 0.55, z0 + 0.01, z0 + 0.49, M.oak));
  }
  // backdrop panel + screen
  media.add(boxB(mx, mx + 0.03, 0.56, 2.65, -1.85, -0.35, M.oakDark));
  const screen = boxB(mx + 0.03, mx + 0.075, 1.0, 1.82, -1.82, -0.38, M.screen);
  screen.name = 'TV_Screen';
  media.add(screen);
  // niches with shelves + LED strips
  const shelves = new THREE.Group();
  const niche = (z0, z1) => {
    shelves.add(boxB(mx, mx + 0.34, Y, 2.65, z0, z0 + 0.03, M.oak));
    shelves.add(boxB(mx, mx + 0.34, Y, 2.65, z1 - 0.03, z1, M.oak));
    shelves.add(boxB(mx, mx + 0.012, Y, 2.65, z0 + 0.03, z1 - 0.03, M.oakDark));
    [0.5, 0.95, 1.4, 1.85, 2.3].forEach((y) => {
      shelves.add(boxB(mx, mx + 0.32, y, y + 0.028, z0 + 0.03, z1 - 0.03, M.oak));
      shelves.add(boxB(mx + 0.02, mx + 0.3, y - 0.006, y, z0 + 0.04, z1 - 0.04, M.shelfLed, { cast: false }));
    });
    shelves.add(boxB(mx, mx + 0.34, Y, 0.5, z0 + 0.03, z1 - 0.03, M.oakDark));
  };
  niche(ROOM.z0 + 0.04, -1.88);
  niche(-0.32, 0.02);
  media.add(shelves);
  walls.left.add(media);
  pieces.media = media;

  /* ---------- curtains ---------- */
  const curtains = new THREE.Group();
  curtains.name = 'Curtains';
  const curtain = (z0, z1) => {
    const w = z1 - z0, h = 2.58;
    const geo = new THREE.PlaneGeometry(w, h, Math.ceil(w * 40), 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i);
      pos.setZ(i, Math.sin(u * 38) * 0.035);
    }
    geo.computeVertexNormals();
    geo.translate(0, -h / 2, 0); // pivot at the top (track)
    const m = new THREE.Mesh(geo, M.sheer);
    m.rotation.y = Math.PI / 2;
    m.position.set(FINISH_X + 0.13, 2.64, (z0 + z1) / 2);
    m.castShadow = false;
    m.renderOrder = 3;
    curtains.add(m);
    return m;
  };
  const cur = [curtain(WINDOW.z0 - 0.15, WINDOW.z0 + 0.45), curtain(WINDOW.z1 - 0.4, ROOM.z1 - 0.02)];
  curtains.add(boxB(FINISH_X + 0.1, FINISH_X + 0.16, 2.63, 2.65, WINDOW.z0 - 0.2, ROOM.z1, M.blackMetal));
  walls.left.add(curtains);
  pieces.curtains = { group: curtains, panels: cur };

  function animate(tl) {
    // rug unrolls
    showAt(tl, rug, 67.4);
    tl.fromTo(rug.scale, { z: 0.02 }, { z: 1, duration: 1.8, ease: 'power2.inOut' }, 67.4);
    // sofa modules glide in and settle
    sofa.forEach((g, i) => {
      const at = 68.4 + i * 0.55;
      showAt(tl, g, at);
      tl.fromTo(g.position, { z: 2.6, y: 0.35 }, { z: 0, y: 0, duration: 2.2, ease: 'power3.out' }, at);
    });
    // coffee table assembles
    const T = pieces.table;
    showAt(tl, T.base, 72.2);
    tl.fromTo(T.base.scale, { y: 0.01 }, { y: 1, duration: 1.2, ease: 'power2.out' }, 72.2);
    tl.fromTo(T.base.position, { y: Y }, { y: Y + 0.15, duration: 1.2, ease: 'power2.out' }, 72.2);
    showAt(tl, T.top, 73.0);
    tl.fromTo(T.top.position, { y: Y + 1.4 }, { y: Y + 0.33, duration: 1.8, ease: 'power3.out' }, 73.0);
    showAt(tl, T.side, 73.6);
    tl.fromTo(T.side.position, { y: 0.9 }, { y: 0, duration: 1.6, ease: 'power3.out' }, 73.6);
    // chairs move into place
    pieces.chairs.forEach((c, i) => {
      const at = 74.4 + i * 0.9;
      const x = c.position.x, z = c.position.z, r = c.rotation.y;
      showAt(tl, c, at);
      tl.fromTo(c.position, { x: x + 1.6, z: z + 1.8 }, { x, z, duration: 2.4, ease: 'power3.out' }, at);
      tl.fromTo(c.rotation, { y: r - 0.9 }, { y: r, duration: 2.4, ease: 'power3.out' }, at);
    });
    // media wall + shelving
    showAt(tl, media, 76.4);
    tl.fromTo(media.position, { x: 1.2 }, { x: 0, duration: 2.4, ease: 'power3.out' }, 76.4);
    // curtains gently drop from the track
    showAt(tl, curtains, 79.4);
    cur.forEach((m, i) => {
      tl.fromTo(m.scale, { y: 0.02 }, { y: 1, duration: 2.6, ease: 'power2.out' }, 79.6 + i * 0.4);
    });
  }

  return { animate, group: furniture, pieces };
}
