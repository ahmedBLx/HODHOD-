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
    go(S.mep, 12.2, 16.5);
    go(S.wall, 24.8, 28.4);
    go(S.lift, 35.6, 39.6);
    go(S.stack, 41.0, 46.0);
    go(S.room, 51.0, 55.5);
    go(S.stack, 83.0, 91.0, 'power2.inOut');

    // dolly: a strong push-in from the landing view onto the slab, then a slow
    // push toward the detail inside every stage, easing back as the next stage
    // takes over, and a pull-out that reveals the whole room at the end
    tl.fromTo(rig, { zoom: 1.32 }, { zoom: 1.0, duration: b(6) - 0.4, ease: 'power3.inOut', immediateRender: true }, 0.4);
    const z = (to, from, until, ease = 'sine.inOut') => tl.to(rig, { zoom: to, duration: b(until) - b(from), ease }, b(from));
    z(0.95, 6, 12.2);       // structure: in toward the slab and the rising walls
    z(1, 12.2, 16.5);
    z(0.95, 16.5, 24.8);    // engineering: in on the services
    z(1, 24.8, 28.4);
    z(0.95, 28.4, 35.6);     // wall preparation
    z(1, 35.6, 39.6);
    z(0.96, 41, 46);        // ceiling
    z(1, 46, 51);
    z(0.95, 55.5, 83);      // materials + furniture: a long, slow push into the room
    z(1.06, 83, 91, 'power2.inOut'); // final: pull out, the whole room
    z(1, 91, 100);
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
