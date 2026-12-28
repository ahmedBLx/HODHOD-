/**
 * LAYER 07 — FINAL STYLING
 * Cushions, throw, books, ceramics, framed artwork, two plants and warm
 * accent lighting (shelf LEDs, picture light).
 */
import * as THREE from 'three';
import { FINISH_Z, FINISH_X, FLOOR_Y } from '../config.js';
import { boxB, rbox, cyl, lathe } from '../helpers.js';

const Y = FLOOR_Y;

function plant(M, { x, z, potR = 0.24, potH = 0.42, height = 1.6, spread = 0.55, leaves = 220, seed = 1 }) {
  const g = new THREE.Group();
  const pot = lathe([[0, 0], [potR * 0.82, 0], [potR, potH * 0.25], [potR * 0.98, potH], [potR * 0.9, potH], [0, potH * 0.92]], M.ceramicDark, 40);
  g.add(pot);
  g.add(cyl(potR * 0.88, potR * 0.88, 0.01, M.soil, { y: potH * 0.9 }));
  const trunk = cyl(0.018, 0.03, height * 0.6, M.trunk, { y: potH + height * 0.3, seg: 8 });
  g.add(trunk);
  // foliage: instanced elongated leaves in a loose crown
  const leafGeo = new THREE.PlaneGeometry(0.032, 0.11);
  leafGeo.translate(0, 0.055, 0);
  const inst = new THREE.InstancedMesh(leafGeo, seed % 2 ? M.leaf : M.leafDark, leaves);
  inst.castShadow = true;
  let s = seed * 9301;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const crownY = potH + height * 0.62;
  for (let i = 0; i < leaves; i++) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
    const r = spread * Math.cbrt(rnd());
    p.set(Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * 0.75 + crownY, Math.sin(ph) * Math.sin(th) * r);
    e.set(rnd() * Math.PI, rnd() * Math.PI * 2, rnd() * Math.PI);
    q.setFromEuler(e);
    const k = 0.7 + rnd() * 0.6;
    sc.set(k, k, k);
    m4.compose(p, q, sc);
    inst.setMatrixAt(i, m4);
  }
  g.add(inst);
  g.position.set(x, Y, z);
  g.name = 'Plant';
  return g;
}

export function buildDecoration(ctx) {
  const { M, root, walls } = ctx;
  const decor = new THREE.Group();
  decor.name = '08_DECOR';
  root.add(decor);
  const items = [];
  const add = (obj, parent = decor) => { parent.add(obj); items.push(obj); return obj; };

  /* cushions on the sofa back */
  const seatTop = Y + 0.44;
  const cz = FINISH_Z + 0.095 + 0.3;
  [[-2.0, M.cushionA, -0.08], [-1.55, M.cushionB, 0.06], [-0.95, M.linenLight, -0.05], [-0.45, M.cushionC, 0.07], [0.15, M.cushionA, -0.06], [0.6, M.cushionB, 0.05]]
    .forEach(([x, mat, rot]) => {
      const c = rbox(0.46, 0.46, 0.15, 0.07, mat, { x, y: seatTop + 0.22, z: cz });
      c.rotation.set(-0.22, 0, rot);
      c.name = 'Cushion';
      add(c);
    });
  /* throw over the chaise */
  const thr = rbox(0.75, 0.03, 0.55, 0.012, M.throw, { x: 0.42, y: seatTop + 0.015, z: -0.45 });
  thr.rotation.y = 0.18;
  thr.name = 'Throw';
  add(thr);

  /* coffee-table styling */
  const tY = Y + 0.36;
  const books = new THREE.Group();
  books.add(boxB(-0.15, 0.15, 0, 0.04, -0.105, 0.105, M.book1));
  books.add(boxB(-0.13, 0.12, 0.04, 0.07, -0.085, 0.085, M.book3));
  books.position.set(-1.25, tY, -0.35);
  books.rotation.y = 0.2;
  books.name = 'TableDecor';
  add(books);
  const vase = lathe([[0, 0], [0.07, 0], [0.1, 0.08], [0.085, 0.2], [0.04, 0.27], [0.045, 0.3], [0, 0.29]], M.ceramic);
  vase.position.set(-0.9, tY, -0.15);
  vase.name = 'TableDecor';
  add(vase);
  const bowl = lathe([[0, 0], [0.05, 0], [0.13, 0.05], [0.14, 0.06], [0.0, 0.025]], M.ceramicDark);
  bowl.position.set(-1.05, tY, -0.55);
  bowl.name = 'TableDecor';
  add(bowl);
  const sideVase = lathe([[0, 0], [0.05, 0], [0.07, 0.1], [0.03, 0.22], [0.035, 0.25], [0, 0.24]], M.ceramicDark);
  sideVase.position.set(-0.35, Y + 0.29, 0.35);
  sideVase.name = 'SideDecor';
  add(sideVase);

  /* artwork on the travertine wall + picture light */
  const art = new THREE.Group();
  art.name = 'Artwork';
  const ax = -0.6, ay = 1.62, az = FINISH_Z + 0.03;
  art.add(boxB(-0.56, 0.56, -0.7, 0.7, 0, 0.035, M.oakDark));
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.32), M.art);
  canvas.position.set(0, 0, 0.036);
  art.position.set(ax, ay, az);
  canvas.receiveShadow = true;
  art.add(canvas);
  add(art, walls.back);

  /* shelf objects */
  const sx = FINISH_X + 0.16;
  [[-2.04, 0.528], [-0.15, 0.978], [-2.05, 1.428], [-0.16, 1.878], [-2.05, 2.328]].forEach(([z, y], i) => {
    let o;
    if (i % 2) o = lathe([[0, 0], [0.04, 0], [0.06, 0.07], [0.03, 0.16], [0, 0.155]], i % 4 === 1 ? M.ceramic : M.ceramicDark);
    else { o = new THREE.Group(); o.add(boxB(-0.06, 0.06, 0, 0.22, -0.11, 0.11, [M.book1, M.book2, M.book3][i % 3])); }
    o.position.set(sx, y, z);
    add(o, walls.left);
  });
  [[-0.18, 0.528], [-2.02, 0.978], [-0.18, 1.428], [-2.02, 1.878]].forEach(([z, y], i) => {
    const b = new THREE.Group();
    for (let k = 0; k < 5; k++) b.add(boxB(-0.08, 0.08, 0, 0.19 + (k % 3) * 0.02, k * 0.032 - 0.08, k * 0.032 - 0.052, [M.book1, M.book2, M.book3][(k + i) % 3]));
    b.position.set(sx, y, z);
    add(b, walls.left);
  });

  /* plants */
  add(plant(M, { x: 1.5, z: -1.72, height: 1.55, spread: 0.5, leaves: 620, seed: 3 })).name = 'Plant_Back';
  add(plant(M, { x: -2.5, z: 1.95, potR: 0.2, potH: 0.36, height: 1.2, spread: 0.42, leaves: 420, seed: 2 })).name = 'Plant_Front';

  /* warm accent lights (actual lights live in Lighting.js) */
  function animate(tl) {
    items.forEach((o, i) => {
      const at = 84.4 + (i % 12) * 0.32;
      const s = o.scale.clone();
      o.visible = false;
      tl.set(o, { visible: true }, at);
      tl.fromTo(o.scale, { x: s.x * 0.01, y: s.y * 0.01, z: s.z * 0.01 }, { x: s.x, y: s.y, z: s.z, duration: 1.1, ease: 'back.out(1.6)' }, at);
    });
    tl.fromTo(M.shelfLed, { emissiveIntensity: 0 }, { emissiveIntensity: 2.2, duration: 2.4 }, 86.5);
  }

  return { animate, group: decor };
}
