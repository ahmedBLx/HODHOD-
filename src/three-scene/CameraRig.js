/**
 * Camera rig — one architectural angle for the whole story.
 * Every state shares the same azimuth and elevation (the hero composition);
 * scrolling only changes the target height and distance, so the view never
 * jumps to a different perspective. The render loop converts the tweened
 * state into a camera; nothing renders unless the state changes.
 */
import * as THREE from 'three';

import { CAMERA_STATES, HANDOFF, REWIND, buildToScroll, cameraFor } from './framing.js';
import { PREP_AT } from './layers/WallPreparation.js';

export { CAMERA_STATES, HANDOFF, REWIND, buildToScroll };

export function createCameraRig() {
  const rig = { ...CAMERA_STATES.stack, zoom: 1.32 };
  const _t = new THREE.Vector3();

  function animate(tl) {
    const S = CAMERA_STATES, b = buildToScroll;
    const go = (state, from, to, ease = 'power2.inOut') => tl.to(rig, { ...state, duration: b(to) - b(from), ease }, b(from));
    // from the hero framing the camera eases in to the slab as the first layer goes down
    tl.fromTo(rig, { ...S.stack }, { ...S.base, duration: 5.4, ease: 'power2.inOut', immediateRender: true }, 0.6);
    tl.fromTo(rig, { zoom: 1.32 }, { zoom: 1.0, duration: b(6) - 0.4, ease: 'power3.inOut', immediateRender: true }, 0.4);
    const z = (to, from, until, ease = 'sine.inOut') => tl.to(rig, { zoom: to, duration: b(until) - b(from), ease }, b(from));
    z(0.95, 6, 11); z(1, 11, 14);                       // structure: slow push on the shell

    // ZOOM TOUR — every layer: pull out to see the room, push in and name the detail
    go(S.mep, 11, 14);                                   // engineering overview
    go(S.elec, 14.6, 17.0);  go(S.mep, 21.6, 24.0);      // in: the conduits · out
    go(S.wall, 24.0, 26.0);                              // wall preparation overview
    PREP_AT.forEach((at, i) => {                         // each coat: in, hold while it sweeps, breathe out
      go(S.prep, at - 0.3, at + 0.6);
      if (i < PREP_AT.length - 1) go(S.prepOut, at + 1.45, at + 2.15);
    });
    go(S.wall, 37.4, 38.8);                              // out: the exploded build-up
    go(S.lift, 39.2, 43.0);                              // ceiling overview: framework & boards
    go(S.ceil, 46.0, 48.2);  go(S.room, 50.6, 52.6);     // in: up into the corner cove · out
    go(S.floor, 52.8, 55.0); go(S.room, 60.4, 61.4);     // in: screed & tiles · out
    go(S.fin, 61.4, 62.8);   go(S.furn, 65.6, 67.6);     // in: wall finishes · out
    go(S.sofa, 70.0, 72.0);  go(S.furn, 77.4, 78.8);     // in: the furniture · out
    go(S.decor, 79.0, 80.8);                             // in: styling
    go(S.final, 83.0, 91.0, 'power2.inOut');             // last scroll: the photograph's viewpoint
  }

  function apply(camera, w, h) {
    const c = cameraFor(rig, w, h);
    camera.position.set(...c.pos);
    camera.lookAt(_t.set(...c.target));
    camera.fov = c.fov;
    camera.aspect = c.aspect;
    camera.setViewOffset(w, h, c.offX, c.offY, w, h);
    camera.updateProjectionMatrix();
  }

  function dispose() {}

  return { rig, animate, apply, dispose };
}
