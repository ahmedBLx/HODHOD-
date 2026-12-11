/**
 * LAYER 05 — FLOORING & FINISHES
 * Floor: levelling screed → adhesive bed → 750 x 750 travertine tiles.
 * Walls: skirting, fluted oak slat panels, a book-matched travertine feature
 * wall, oak door set, bronze-black window frame with smoked glass, inner
 * stone sill and socket faceplates.
 */
import * as THREE from 'three';
import { ROOM, FINISH_Z, FINISH_X, WINDOW, DOOR, FLOOR_Y } from '../config.js';
import { boxB, box, showAt, clamp01, easeOut3 } from '../helpers.js';

const TILE = 0.75;

export function buildFinishes(ctx) {
  const { M, walls, floor } = ctx;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();

  /* ---------- floor build-up ---------- */
  const screedGeo = new THREE.BoxGeometry(6, 0.03, 4.5).translate(3, 0, 0);
  const screed = new THREE.Mesh(screedGeo, M.screed);
  screed.position.set(ROOM.x0, 0.015, 0);
  screed.receiveShadow = true;
  screed.name = 'Floor_Screed';
  const adhGeo = new THREE.BoxGeometry(6, 0.006, 4.5).translate(3, 0, 0);
  const adhesive = new THREE.Mesh(adhGeo, M.adhesive);
  adhesive.position.set(ROOM.x0, 0.033, 0);
  adhesive.receiveShadow = true;
  adhesive.name = 'Floor_Adhesive';
  floor.add(screed, adhesive);

  const nx = Math.round(6 / TILE), nz = Math.round(4.5 / TILE);
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(TILE - 0.003, 0.018, TILE - 0.003), M.travertineFloor, nx * nz);
  tiles.name = 'Floor_TravertineTiles';
  tiles.receiveShadow = true;
  const tileData = [];
  const col = new THREE.Color();
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const k = tileData.length;
      const rot = Math.floor(((i * 7 + j * 13) % 4)) * (Math.PI / 2);
      tileData.push({
        x: ROOM.x0 + (i + 0.5) * TILE, z: ROOM.z0 + (j + 0.5) * TILE,
        rot, delay: (i + j) / (nx + nz - 2),
      });
      const v = 0.95 + ((i * 31 + j * 17) % 7) / 70;
      tiles.setColorAt(k, col.setRGB(v, v * 0.995, v * 0.985));
    }
  }
  const tileY = 0.045;
  const placeTiles = (prog) => {
    tileData.forEach((t, k) => {
      const local = clamp01((prog - t.delay * 0.72) / 0.28);
      const e = easeOut3(local);
      const sc = local > 0 ? 1 : 0.0001;
      p.set(t.x, tileY + (1 - e) * 1.1, t.z);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.rot + (1 - e) * 0.25);
      s.set(sc, sc, sc);
      m4.compose(p, q, s);
      tiles.setMatrixAt(k, m4);
    });
    tiles.instanceMatrix.needsUpdate = true;
  };
  placeTiles(0);
  floor.add(tiles);

  /* ---------- skirting ---------- */
  const skB = new THREE.Group(), skL = new THREE.Group();
  skB.add(boxB(ROOM.x0, DOOR.x0, FLOOR_Y, FLOOR_Y + 0.08, FINISH_Z, FINISH_Z + 0.012, M.oakDark, { name: 'Skirting' }));
  skL.add(boxB(FINISH_X, FINISH_X + 0.012, FLOOR_Y, FLOOR_Y + 0.08, FINISH_Z, ROOM.z1, M.oakDark, { name: 'Skirting' }));
  walls.back.add(skB); walls.left.add(skL);

  /* ---------- fluted oak slat panels (back wall, both sides of the stone) ---------- */
  const slatRanges = [[ROOM.x0 + 0.01, -1.92], [0.72, 1.86]];
  const slatPos = [];
  slatRanges.forEach(([a, b]) => { for (let x = a + 0.02; x < b - 0.01; x += 0.06) slatPos.push(x); });
  const slatH = 2.65 - FLOOR_Y;
  const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, slatH, 0.03), M.oak, slatPos.length);
  slats.name = 'WallPanels_OakSlats';
  slats.castShadow = slats.receiveShadow = true;
  const slatBacker = new THREE.Group();
  slatRanges.forEach(([a, b]) => slatBacker.add(boxB(a, b, FLOOR_Y, 2.65, FINISH_Z, FINISH_Z + 0.01, M.oakDark)));
  const placeSlats = (prog) => {
    slatPos.forEach((x, k) => {
      const local = clamp01((prog - (k / slatPos.length) * 0.7) / 0.3);
      const e = easeOut3(local);
      p.set(x, FLOOR_Y + slatH / 2, FINISH_Z + 0.025 + (1 - e) * 0.9);
      q.identity();
      const sc = local > 0 ? 1 : 0.0001;
      s.set(sc, sc, sc);
      m4.compose(p, q, s);
      slats.setMatrixAt(k, m4);
    });
    slats.instanceMatrix.needsUpdate = true;
  };
  placeSlats(0);
  walls.back.add(slats, slatBacker);

  /* ---------- travertine feature wall (3 book-matched slabs) ---------- */
  const stone = new THREE.Group();
  stone.name = 'WallPanels_TravertineFeature';
  const sx0 = -1.9, sx1 = 0.7, sw = (sx1 - sx0) / 3;
  const slabs = [];
  for (let i = 0; i < 3; i++) {
    const sl = boxB(sx0 + i * sw + 0.002, sx0 + (i + 1) * sw - 0.002, FLOOR_Y, 2.65, FINISH_Z, FINISH_Z + 0.03, M.travertine);
    if (i === 1) sl.scale.x = -1; // mirrored, book-matched
    slabs.push(sl);
    stone.add(sl);
  }
  walls.back.add(stone);

  /* ---------- door set ---------- */
  const door = new THREE.Group();
  door.name = 'Door';
  door.add(boxB(DOOR.x0, DOOR.x0 + 0.04, FLOOR_Y, DOOR.h, -2.5, FINISH_Z + 0.01, M.oakDark));
  door.add(boxB(DOOR.x1 - 0.04, DOOR.x1, FLOOR_Y, DOOR.h, -2.5, FINISH_Z + 0.01, M.oakDark));
  door.add(boxB(DOOR.x0, DOOR.x1, DOOR.h - 0.04, DOOR.h, -2.5, FINISH_Z + 0.01, M.oakDark));
  door.add(boxB(DOOR.x0 + 0.045, DOOR.x1 - 0.045, FLOOR_Y + 0.005, DOOR.h - 0.045, -2.33, -2.29, M.oak));
  door.add(boxB(DOOR.x0 + 0.1, DOOR.x0 + 0.12, 0.95, 1.25, -2.29, -2.25, M.brass));
  walls.back.add(door);

  /* ---------- window ---------- */
  const win = new THREE.Group();
  win.name = 'Window';
  const fx0 = -3.19, fx1 = -3.11;
  const W = WINDOW;
  win.add(boxB(fx0, fx1, W.y0, W.y0 + 0.06, W.z0, W.z1, M.frame));
  win.add(boxB(fx0, fx1, W.y1 - 0.06, W.y1, W.z0, W.z1, M.frame));
  win.add(boxB(fx0, fx1, W.y0, W.y1, W.z0, W.z0 + 0.06, M.frame));
  win.add(boxB(fx0, fx1, W.y0, W.y1, W.z1 - 0.06, W.z1, M.frame));
  win.add(boxB(fx0, fx1, W.y0, W.y1, (W.z0 + W.z1) / 2 - 0.025, (W.z0 + W.z1) / 2 + 0.025, M.frame));
  const glass = boxB(-3.152, -3.148, W.y0 + 0.06, W.y1 - 0.06, W.z0 + 0.06, W.z1 - 0.06, M.glass, { cast: false, receive: false });
  glass.renderOrder = 2;
  win.add(glass);
  win.add(boxB(-3.25, FINISH_X + 0.05, W.y0 - 0.03, W.y0, W.z0 - 0.05, W.z1 + 0.05, M.travertine, { name: 'StoneSill' }));
  walls.left.add(win);

  /* ---------- faceplates ---------- */
  const plates = new THREE.Group();
  plates.name = 'Faceplates';
  [[-2.36, 0.35, 0.16], [-0.6, 0.35, 0.086], [-1.55, 0.35, 0.086], [1.7, 1.12, 0.086]].forEach(([x, y, w]) => {
    plates.add(box(w, 0.086, 0.008, M.faceplate, { x, y, z: FINISH_Z + 0.004 }));
  });
  const platesL = new THREE.Group();
  [[-1.35, 0.42], [-0.15, 0.35]].forEach(([z, y]) => platesL.add(box(0.008, 0.086, 0.086, M.faceplate, { x: FINISH_X + 0.004, y, z })));
  walls.back.add(plates); walls.left.add(platesL);

  function animate(tl) {
    showAt(tl, screed, 52.4);
    tl.fromTo(screed.scale, { x: 0.001 }, { x: 1, duration: 2.0, ease: 'power1.inOut' }, 52.4);
    showAt(tl, adhesive, 54.2);
    tl.fromTo(adhesive.scale, { x: 0.001 }, { x: 1, duration: 1.5, ease: 'power1.inOut' }, 54.2);
    const tp = { p: 0 };
    tl.fromTo(tp, { p: 0 }, { p: 1, duration: 6.2, ease: 'none', onUpdate: () => placeTiles(tp.p) }, 55.4);

    [skB, skL].forEach((g, i) => {
      showAt(tl, g, 60.6 + i * 0.3);
      tl.fromTo(g.position, { y: 0.5 }, { y: 0, duration: 1.2, ease: 'power3.out' }, 60.6 + i * 0.3);
    });
    showAt(tl, slatBacker, 61.0);
    const sp = { p: 0 };
    tl.fromTo(sp, { p: 0 }, { p: 1, duration: 3.2, ease: 'none', onUpdate: () => placeSlats(sp.p) }, 61.0);
    slabs.forEach((sl, i) => {
      showAt(tl, sl, 62.2 + i * 0.5);
      tl.fromTo(sl.position, { z: sl.position.z + 1.0 }, { z: sl.position.z, duration: 1.6, ease: 'power3.out' }, 62.2 + i * 0.5);
    });
    showAt(tl, door, 63.4);
    tl.fromTo(door.position, { z: 0.8 }, { z: 0, duration: 1.4, ease: 'power3.out' }, 63.4);
    showAt(tl, win, 63.8);
    tl.fromTo(win.position, { x: -0.9 }, { x: 0, duration: 1.6, ease: 'power3.out' }, 63.8);
    [plates, platesL].forEach((g) => {
      showAt(tl, g, 65.2);
      tl.fromTo(g.scale, { x: 1, y: 1, z: 1 }, { x: 1, y: 1, z: 1, duration: 0.1 }, 65.2);
    });
  }

  return { animate };
}
