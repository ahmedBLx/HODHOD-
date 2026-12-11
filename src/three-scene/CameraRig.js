/**
 * Camera rig. Scroll tweens a plain state object (never React/DOM state);
 * the render loop converts it into a camera each frame.
 *  - fit:   1 = architectural axonometric framing that auto-pulls back on
 *           narrow/portrait screens, 0 = fixed interior eye position.
 *  - shift: lateral frame offset so the room sits beside the editorial UI.
 *  - idle:  gentle ambient drift (hero only, disabled for reduced motion).
 */
import * as THREE from 'three';

export const CAMERA_STATES = {
  hero:  { px: 10.6, py: 7.6, pz: 11.6, tx: 0, ty: 0.9, tz: -0.1, fov: 30, shift: 0.4, fit: 1, idle: 1 },
  axo:   { px: 9.8, py: 8.6, pz: 10.8, tx: -0.25, ty: 1.45, tz: -0.35, fov: 32, shift: 1, fit: 1, idle: 0 },
  mep:   { px: 9.0, py: 6.6, pz: 10.2, tx: -0.5, ty: 1.8, tz: -0.6, fov: 32, shift: 1, fit: 1, idle: 0 },
  wall:  { px: 3.3, py: 2.5, pz: 1.0, tx: -1.3, ty: 1.2, tz: -2.15, fov: 46, shift: 0.75, fit: 0.4, idle: 0 },
  ceil:  { px: 8.6, py: 0.7, pz: 9.2, tx: -0.4, ty: 2.7, tz: -0.6, fov: 34, shift: 1, fit: 1, idle: 0 },
  floor: { px: 9.2, py: 7.6, pz: 10.2, tx: -0.4, ty: 1.4, tz: -0.4, fov: 32, shift: 1, fit: 1, idle: 0 },
  furn:  { px: 8.4, py: 5.8, pz: 9.4, tx: -0.6, ty: 1.3, tz: -0.6, fov: 32, shift: 1, fit: 1, idle: 0 },
  final: { px: 2.85, py: 1.42, pz: 2.2, tx: -1.15, ty: 1.08, tz: -1.3, fov: 52, shift: 0, fit: 0, idle: 0 },
};

export function createCameraRig({ reducedMotion = false } = {}) {
  const rig = { ...CAMERA_STATES.hero };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const _off = new THREE.Vector3(), _t = new THREE.Vector3();

  function onPointer(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }
  if (!reducedMotion && matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', onPointer, { passive: true });

  function animate(tl) {
    const S = CAMERA_STATES;
    const go = (state, at, dur, ease = 'power2.inOut') => tl.to(rig, { ...state, duration: dur, ease }, at);
    tl.fromTo(rig, { ...S.hero }, { ...S.axo, duration: 6, ease: 'power2.inOut' }, 0);
    go(S.mep, 12.4, 4);
    go(S.wall, 24.6, 3.4);
    go(S.mep, 37.6, 2.6);
    go(S.ceil, 40.2, 3.2);
    go(S.floor, 50.4, 2.8);
    go(S.furn, 66.6, 3.4);
    go(S.final, 89.2, 7.2, 'power2.inOut');
  }

  function apply(camera, w, h, time) {
    const aspect = w / h;
    const narrow = aspect < 1;
    const fitMax = aspect < 1.45 ? Math.min(2.5, Math.pow(1.45 / aspect, 0.92)) : 1;
    const k = 1 + (fitMax - 1) * rig.fit;

    _t.set(rig.tx, rig.ty, rig.tz);
    _off.set(rig.px - rig.tx, rig.py - rig.ty, rig.pz - rig.tz).multiplyScalar(k);

    let yaw = 0;
    if (!reducedMotion) {
      yaw += Math.sin(time * 0.13) * 0.09 * rig.idle;
      pointer.sx += (pointer.x - pointer.sx) * 0.04;
      pointer.sy += (pointer.y - pointer.sy) * 0.04;
      yaw += pointer.sx * 0.035;
    }
    if (yaw) _off.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    camera.position.copy(_t).add(_off);
    if (!reducedMotion) camera.position.y += -pointer.sy * 0.06;
    camera.lookAt(_t);

    camera.fov = rig.fov * (narrow ? 1 + 0.32 * (1 - rig.fit) : 1);
    camera.aspect = aspect;
    if (narrow) camera.setViewOffset(w, h, 0, h * (0.11 * rig.shift - 0.04 * rig.idle), w, h);
    else camera.setViewOffset(w, h, -w * 0.15 * rig.shift, 0, w, h);
    camera.updateProjectionMatrix();
  }

  function dispose() { window.removeEventListener('pointermove', onPointer); }

  return { rig, animate, apply, dispose };
}
