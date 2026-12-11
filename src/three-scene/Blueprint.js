/**
 * Hero "blueprint": a bronze line drawing of the finished room, derived from
 * the real scene geometry so it lines up exactly with what gets built.
 */
import * as THREE from 'three';
import { ROOM } from './config.js';

export function buildBlueprint(ctx, sources) {
  const { scene } = ctx;
  scene.updateMatrixWorld(true);
  const pos = [];
  const pushSeg = (a, b) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const boxEdges = (b) => {
    const { min: n, max: x } = b;
    const c = [V(n.x, n.y, n.z), V(x.x, n.y, n.z), V(x.x, n.y, x.z), V(n.x, n.y, x.z),
      V(n.x, x.y, n.z), V(x.x, x.y, n.z), V(x.x, x.y, x.z), V(n.x, x.y, x.z)];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
      .forEach(([i, j]) => pushSeg(c[i], c[j]));
  };
  const meshEdges = (mesh, threshold = 20) => {
    const e = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const a = e.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(mesh.matrixWorld);
      pos.push(v.x, v.y, v.z);
    }
    e.dispose();
  };

  sources.edges.forEach((m) => meshEdges(m));
  sources.boxes.forEach((obj) => {
    obj.traverse((o) => {
      if (o.isMesh && !o.isInstancedMesh) {
        const b = new THREE.Box3().setFromObject(o);
        if (!b.isEmpty()) boxEdges(b);
      }
    });
  });
  // floor tile grid (750 mm)
  for (let x = ROOM.x0; x <= ROOM.x1 + 0.001; x += 0.75) pushSeg(V(x, 0.002, ROOM.z0), V(x, 0.002, ROOM.z1));
  for (let z = ROOM.z0; z <= ROOM.z1 + 0.001; z += 0.75) pushSeg(V(ROOM.x0, 0.002, z), V(ROOM.x1, 0.002, z));
  // ceiling outline
  boxEdges(new THREE.Box3(V(ROOM.x0, ROOM.h, ROOM.z0), V(ROOM.x1, ROOM.h, ROOM.z1)));
  // dimension ticks along the open edges
  const dim = (a, b, n) => {
    pushSeg(a, b);
    const d = b.clone().sub(a);
    for (let i = 0; i <= n; i++) {
      const p = a.clone().addScaledVector(d, i / n);
      pushSeg(p.clone().add(V(0, 0, 0)), p.clone().add(V(0, 0.08, 0)));
    }
  };
  dim(V(ROOM.x0, -0.25, ROOM.z1 + 0.5), V(ROOM.x1, -0.25, ROOM.z1 + 0.5), 6);
  dim(V(ROOM.x1 + 0.5, -0.25, ROOM.z0), V(ROOM.x1 + 0.5, -0.25, ROOM.z1), 3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: '#c9a36b', transparent: true, opacity: 0.85, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  lines.name = 'Blueprint';
  lines.renderOrder = 5;
  scene.add(lines);

  function animate(tl) {
    tl.fromTo(mat, { opacity: 0.85 }, { opacity: 0, duration: 4.2, ease: 'power1.in' }, 0.4);
    tl.set(lines, { visible: false }, 4.7);
  }
  return { animate, lines, material: mat };
}
