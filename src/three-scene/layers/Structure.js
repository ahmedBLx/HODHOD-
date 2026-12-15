/**
 * LAYER 01 — RAW STRUCTURE
 * Concrete floor slab, clay-brick walls with door & window openings,
 * concrete columns, ring beam and lintels.
 * Walls "assemble" course-by-course via a world-space clipping plane that is
 * quantised to the 75 mm brick course height.
 */
import * as THREE from 'three';
import { ROOM, WINDOW, DOOR } from '../config.js';
import { boxB, shape, extrude, showAt } from '../helpers.js';
import { clipped } from '../materials.js';

const COURSE = 0.075;

export function buildStructure(ctx) {
  const { M, walls, root } = ctx;
  const rise = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const brick = clipped(M.brick, [rise]);
  const conc = clipped(M.structConcrete, [rise]);

  /* floor slab (stays in root) */
  const slab = boxB(-3.32, 3.25, -0.22, 0, -2.57, 2.3, M.concrete, { name: 'Structure_FloorSlab' });
  root.add(slab);

  /* back wall — door notch cut from the outline */
  const back = new THREE.Group();
  back.name = 'Structure_BackWall';
  const bShape = shape([
    [-3.25, 0], [DOOR.x0, 0], [DOOR.x0, DOOR.h], [DOOR.x1, DOOR.h], [DOOR.x1, 0],
    [3.0, 0], [3.0, ROOM.wallH], [-3.25, ROOM.wallH],
  ]);
  const bMesh = new THREE.Mesh(extrude(bShape, ROOM.t), brick);
  bMesh.name = 'Brick_BackWall';
  bMesh.position.z = ROOM.z0 - ROOM.t;
  bMesh.castShadow = bMesh.receiveShadow = true;
  back.add(bMesh);
  // columns + beam + door lintel — flush with inner brick face, proud outside
  back.add(boxB(-3.32, -3.0, 0, ROOM.wallH, -2.57, -2.25, conc, { name: 'Column_BackLeft' }));
  back.add(boxB(2.88, 3.25, 0, ROOM.wallH, -2.57, -2.25, conc, { name: 'Column_BackRight' }));
  back.add(boxB(-3.32, 3.25, ROOM.wallH, ROOM.h, -2.57, -2.25, conc, { name: 'Beam_Back' }));
  back.add(boxB(DOOR.x0 - 0.12, DOOR.x1 + 0.03, DOOR.h, DOOR.h + 0.2, -2.52, -2.248, conc, { name: 'Lintel_Door' }));
  walls.back.add(back);

  /* left wall — window as a hole. Local X maps to world -Z after rotation. */
  const left = new THREE.Group();
  left.name = 'Structure_LeftWall';
  const lShape = shape(
    [[-2.25, 0], [2.25, 0], [2.25, ROOM.wallH], [-2.25, ROOM.wallH]],
    [[[-WINDOW.z1, WINDOW.y0], [-WINDOW.z0, WINDOW.y0], [-WINDOW.z0, WINDOW.y1], [-WINDOW.z1, WINDOW.y1]]],
  );
  const lMesh = new THREE.Mesh(extrude(lShape, ROOM.t), brick);
  lMesh.name = 'Brick_LeftWall';
  lMesh.rotation.y = Math.PI / 2;
  lMesh.position.x = ROOM.x0 - ROOM.t;
  lMesh.castShadow = lMesh.receiveShadow = true;
  left.add(lMesh);
  left.add(boxB(-3.32, -3.0, 0, ROOM.wallH, 1.95, 2.3, conc, { name: 'Column_FrontLeft' }));
  left.add(boxB(-3.32, -3.0, ROOM.wallH, ROOM.h, -2.25, 2.3, conc, { name: 'Beam_Left' }));
  left.add(boxB(-3.27, -2.998, WINDOW.y1, ROOM.wallH, WINDOW.z0 - 0.12, WINDOW.z1 + 0.05, conc, { name: 'Lintel_Window' }));
  walls.left.add(left);
  ctx.brick = { back, left }; // the raw shell lifts as one level of the stack

  function animate(tl) {
    // slab rises into place
    showAt(tl, slab, 0.6);
    tl.fromTo(slab.position, { y: slab.position.y - 1.4 }, { y: slab.position.y, duration: 3.2, ease: 'power3.out' }, 0.6);
    tl.fromTo(slab.scale, { x: 0.86, z: 0.86 }, { x: 1, z: 1, duration: 3.2, ease: 'power3.out' }, 0.6);

    // walls + columns build up course by course
    const prog = { h: 0 };
    rise.constant = 0.0001;
    tl.fromTo(prog, { h: 0 }, {
      h: ROOM.h + 0.05, duration: 6.4, ease: 'power1.inOut',
      onUpdate: () => {
        const h = prog.h;
        rise.constant = h < ROOM.wallH ? Math.ceil(h / COURSE) * COURSE + 0.0001 : h;
      },
    }, 3.0);
    // once built, stop clipping so the shell can lift into the stack
    tl.fromTo(rise, { constant: ROOM.h + 0.05 }, { constant: 100, duration: 0.01, immediateRender: false }, 10.2);
  }

  return { animate, slab, rise };
}
