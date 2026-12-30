/**
 * LAYER 03 — WALL PREPARATION
 * Illustrative build-up over brick + embedded services:
 *   mesh reinforcement → base plaster → skim coat → primer → final paint.
 * Each layer has real thickness (slightly exaggerated for legibility) and is
 * revealed by its own sweeping clip plane; staggering the sweeps produces a
 * stepped architectural cross-section. The stack then separates outward and
 * returns.
 */
import * as THREE from 'three';
import { ROOM, WINDOW, DOOR } from '../config.js';
import { shape, extrude } from '../helpers.js';
import { clipped } from '../materials.js';

export const PREP_LAYERS = [
  { key: 'mesh', label: 'Mesh reinforcement', t: 0.003 },
  { key: 'basePlaster', label: 'Base plaster', t: 0.02 },
  { key: 'skim', label: 'Skim coat', t: 0.007 },
  { key: 'primer', label: 'Primer', t: 0.004 },
  { key: 'paint', label: 'Final paint', t: 0.005 },
];

/** When each coat starts sweeping (build %): spaced so the camera can zoom on each one. */
export const PREP_AT = PREP_LAYERS.map((_, i) => 26.4 + i * 2.3);
export const PREP_SWEEP = 2.2;

export function buildWallPreparation(ctx) {
  const { M, walls } = ctx;
  const items = [];

  const backShape = shape([
    [ROOM.x0, 0], [DOOR.x0, 0], [DOOR.x0, DOOR.h], [DOOR.x1, DOOR.h], [DOOR.x1, 0],
    [2.88, 0], [2.88, ROOM.h], [ROOM.x0, ROOM.h],
  ]);
  const leftShape = shape(
    [[-2.25, 0], [2.21, 0], [2.21, ROOM.h], [-2.25, ROOM.h]],
    [[[-WINDOW.z1, WINDOW.y0], [-WINDOW.z0, WINDOW.y0], [-WINDOW.z0, WINDOW.y1], [-WINDOW.z1, WINDOW.y1]]],
  );

  let off = 0;
  PREP_LAYERS.forEach((L, i) => {
    const bPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), ROOM.x0 - 0.1); // keeps x <= c
    const lPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), ROOM.z0 - 0.1); // keeps z <= c

    const bMesh = new THREE.Mesh(extrude(backShape, L.t), clipped(M[L.key], [bPlane]));
    bMesh.position.z = ROOM.z0 + off;
    bMesh.name = `WallPrep_Back_${L.key}`;
    const bGroup = new THREE.Group();
    bGroup.add(bMesh);
    walls.back.add(bGroup);

    const lMesh = new THREE.Mesh(extrude(leftShape, L.t), clipped(M[L.key], [lPlane]));
    lMesh.rotation.y = Math.PI / 2;
    lMesh.position.x = ROOM.x0 + off;
    lMesh.name = `WallPrep_Left_${L.key}`;
    const lGroup = new THREE.Group();
    lGroup.add(lMesh);
    walls.left.add(lGroup);

    [bMesh, lMesh].forEach((m) => { m.castShadow = i > 0; m.receiveShadow = true; });
    items.push({ bPlane, lPlane, bGroup, lGroup, i });
    off += L.t;
  });

  function animate(tl) {
    items.forEach(({ bPlane, lPlane, bGroup, lGroup, i }) => {
      const at = PREP_AT[i];
      tl.fromTo(bPlane, { constant: ROOM.x0 - 0.1 }, { constant: 3.1, duration: PREP_SWEEP, ease: 'power1.inOut' }, at);
      tl.fromTo(lPlane, { constant: ROOM.z0 - 0.1 }, { constant: 2.4, duration: PREP_SWEEP - 0.2, ease: 'power1.inOut' }, at + 0.3);
      // separate outward (into the room) then return — exploded section
      const d = (i + 1) * 0.12;
      tl.fromTo(bGroup.position, { z: 0 }, { z: d, duration: 1.0, ease: 'power2.inOut' }, 37.9);
      tl.to(bGroup.position, { z: 0, duration: 1.0, ease: 'power2.inOut' }, 39.1);
      tl.fromTo(lGroup.position, { x: 0 }, { x: d, duration: 1.0, ease: 'power2.inOut' }, 38.0);
      tl.to(lGroup.position, { x: 0, duration: 1.0, ease: 'power2.inOut' }, 39.2);
    });
  }

  return { animate };
}
