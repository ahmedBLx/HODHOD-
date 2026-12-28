/**
 * Camera rig — one architectural angle for the whole story.
 * Every state shares the same azimuth and elevation (the hero composition);
 * scrolling only changes the target height and distance, so the view never
 * jumps to a different perspective. The render loop converts the tweened
 * state into a camera; nothing renders unless the state changes.
 */
import * as THREE from 'three';

import { CAMERA_STATES, HANDOFF, REWIND, buildToScroll, cameraFor } from './framing.js';

export { CAMERA_STATES, HANDOFF, REWIND, buildToScroll };

export function createCameraRig() {
  const rig = { ...CAMERA_STATES.stack, zoom: 1.32 };
  const _t = new THREE.Vector3();

  function animate(tl) {
    const S = CAMERA_STATES, b = buildToScroll;
    const go = (state, from, to, ease = 'power2.inOut') => tl.to(rig, { ...state, duration: b(to) - b(from), ease }, b(from));
    // from the hero framing the camera eases in to the slab as the first layer goes down
    tl.fromTo(rig, { ...S.stack }, { ...S.base, duration: 5.4, ease: 'power2.inOut', immediateRender: true }, 0.6);
    go(S.mep, 11, 15);
    go(S.wall, 24, 28);
    go(S.lift, 39, 43);
    go(S.room, 51, 55);
    go(S.furn, 66, 70);
    go(S.final, 83.0, 91.0, 'power2.inOut');   // last scroll: settle on the whole finished room

    // dolly: a strong push-in from the landing view, then inside every stage a
    // slow push onto its key detail, easing back as the camera moves to the next
    // one, and a pull-out that reveals the whole room at the end
    tl.fromTo(rig, { zoom: 1.32 }, { zoom: 1.0, duration: b(6) - 0.4, ease: 'power3.inOut', immediateRender: true }, 0.4);
    const z = (to, from, until, ease = 'sine.inOut') => tl.to(rig, { zoom: to, duration: b(until) - b(from), ease }, b(from));
    z(0.95, 6, 11);    z(1, 11, 15);     // structure
    z(0.95, 15, 24);   z(1, 24, 28);     // engineering
    z(0.95, 28, 39);   z(1, 39, 43);     // wall preparation
    z(0.95, 43, 51);   z(1, 51, 55);     // ceiling
    z(0.95, 55, 66);   z(1, 66, 70);     // materials
    z(0.94, 70, 83);                      // furniture
    z(1, 83, 91, 'power2.inOut');        // final look: the whole room, held close
    z(1, 91, 100);                       // hold the pose: the photograph takes over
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
