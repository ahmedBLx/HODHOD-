/**
 * Scene orchestrator — renderer, environment, the room (assembled from the
 * seven independent layer modules), lights, camera rig and blueprint.
 * Exposes buildTimeline(tl) so the scroll controller can drive everything
 * from one GSAP timeline (0..100 = percent of the transformation).
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createTextures } from './textures.js';
import { createMaterials } from './materials.js';
import { ROOM, STACK } from './config.js';
import { buildStructure } from './layers/Structure.js';
import { buildElectrical } from './layers/Electrical.js';
import { buildWallPreparation } from './layers/WallPreparation.js';
import { buildCeiling } from './layers/Ceiling.js';
import { buildFinishes } from './layers/Finishes.js';
import { buildFurniture } from './layers/Furniture.js';
import { buildDecoration } from './layers/Decoration.js';
import { buildFinale } from './Finale.js';
import { buildLighting } from './Lighting.js';
import { buildBlueprint } from './Blueprint.js';
import { createCameraRig } from './CameraRig.js';

const named = (name) => { const g = new THREE.Group(); g.name = name; return g; };

export async function createSceneCanvas({ canvas, quality, reducedMotion, onProgress = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !!quality.alphaCapture || !!quality.direct, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!quality.capture });
  let dpr = quality.dpr;
  renderer.setPixelRatio(dpr);
  quality.aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  // transparent: the drawn blueprint backdrop and its lights live behind the canvas (BlueprintBackground)
  scene.background = null;
  renderer.setClearColor(0x000000, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.32;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 120);

  const T = await createTextures(quality, (p) => onProgress(p * 0.85));
  const M = createMaterials(T);

  const root = named('09_FINAL_SCENE');
  scene.add(root);
  const walls = { back: named('WallGroup_Back'), left: named('WallGroup_Left') };
  const ceiling = named('05b_CEILING_FINISH');   // stack level 3
  const ceilingMep = named('05a_CEILING_MEP');   // stack level 2
  const floor = named('06_FINISHES_Floor');
  root.add(walls.back, walls.left, ceiling, ceilingMep, floor);

  const ctx = { scene, M, T, root, walls, ceiling, ceilingMep, floor, quality, planes: {} };
  const structure = buildStructure(ctx);
  const electrical = buildElectrical(ctx);
  const wallPrep = buildWallPreparation(ctx);
  const ceilingLayer = buildCeiling(ctx);
  const finishes = buildFinishes(ctx);
  const furniture = buildFurniture(ctx);
  const decoration = buildDecoration(ctx);
  const finale = buildFinale(root);
  onProgress(0.92);

  const lighting = buildLighting(ctx, { pendantPos: ceilingLayer.pendantPos });

  // soft ground shadow + warm champagne-gold architectural plinth light ring
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.34 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = -0.222;
  catcher.receiveShadow = true;
  scene.add(catcher);

  const plinthHalo = buildPlinthHalo();
  scene.add(plinthHalo);

  const frame = buildStackFrame();
  scene.add(frame.group);

  // final pose (all layers in place) is used to draw the blueprint
  const levels = [
    [ctx.brick.back, STACK.brick], [ctx.brick.left, STACK.brick],
    [ceilingMep, STACK.ceilMep], [ceiling, STACK.ceilFinish],
  ];
  levels.forEach(([g, y]) => { g.position.y = y; });

  // blueprint must be captured while every object is in its final pose
  const blueprint = buildBlueprint(ctx, {
    edges: [scene.getObjectByName('Brick_BackWall'), scene.getObjectByName('Brick_LeftWall'), scene.getObjectByName('Structure_FloorSlab')],
    boxes: [furniture.group, scene.getObjectByName('MediaWall'), scene.getObjectByName('Ceiling_RingPendant'), scene.getObjectByName('Window'), scene.getObjectByName('Door'),
      ...ceiling.children.filter((c) => c.name.startsWith('Bulkhead'))],
  });
  levels.forEach(([g]) => { g.position.y = 0; });
  // the closed ceiling must not darken the room it covers (cutaway lighting)
  [ceiling, ceilingMep].forEach((g) => g.traverse((o) => { if (o.isMesh) o.castShadow = false; }));

  const rig = createCameraRig({ reducedMotion });

  /* ---- post: 4x MSAA HDR buffer → subtle bloom (LEDs only) → tone map/sRGB ---- */
  let rt = null, composer = null;
  if (!quality.direct) {
    rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: quality.msaa });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    if (quality.bloom) composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.2, 0.5, 1.7));
    composer.addPass(new OutputPass());
  }

  // shadow casting off for very thin/emissive things
  scene.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material.emissiveIntensity === 0 && o.material === M.led) o.castShadow = false; });
  // small parts (boxes, sockets, wires, books…) add draw calls to the shadow pass but no visible shadow
  scene.traverse((o) => {
    if (!o.isMesh || !o.castShadow || o.isInstancedMesh) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const s = o.getWorldScale(new THREE.Vector3());
    if (o.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z) < 0.09) o.castShadow = false;
  });

  /** Builds every scroll animation into one timeline (positions are percent). */
  function buildTimeline(tl) {
    blueprint.animate(tl);
    structure.animate(tl);
    electrical.animate(tl);
    wallPrep.animate(tl);
    ceilingLayer.animate(tl);
    finishes.animate(tl);
    furniture.animate(tl);
    decoration.animate(tl);
    finale.animate(tl);
    lighting.animate(tl);
    frame.animate(tl);
    tl.fromTo(renderer, { toneMappingExposure: 1.0 }, { toneMappingExposure: 1.08, duration: 6 }, 90);
    tl.set({}, {}, 100); // pin total duration to 100
  }

  /** Camera path on the scroll scale (0..100 of the whole section). */
  function buildCameraTimeline(ctl) {
    rig.animate(ctl);
    ctl.set({}, {}, 100);
  }

  let width = 1, height = 1;
  // One fixed render resolution, always: switching resolution when the scroll
  // starts or stops reallocates the GPU buffers and causes a visible hitch on
  // phones. The adaptive loop below may still step it down on slow devices.
  const DETAIL = { motion: 1, still: 1 };
  let detail = 'still';
  const effDpr = () => Math.min(quality.dprCap, Math.max(quality.mobile && !quality.low ? 1.5 : 0.7, dpr));
  function resize(w, h) {
    width = w; height = h;
    const r = effDpr();
    renderer.setPixelRatio(r);
    renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(r); composer.setSize(w, h); }
  }
  /** Switch render detail; returns true if the buffers changed. */
  function setDetail(level) {
    if (level === detail || quality.capture || DETAIL.motion === DETAIL.still) return false;
    detail = level;
    resize(width, height);
    return true;
  }

  // adaptive resolution: step down when frames are slow, back up when there's headroom
  let acc = 0, frames = 0, last = 0, cooldown = 0;
  function adapt(now) {
    if (quality.capture) return;
    if (last) {
      const dt = now - last;
      if (dt < 120) { acc += dt; frames++; }
    }
    last = now;
    if (cooldown > 0) { cooldown--; return; }
    if (frames >= 45) {
      const avg = acc / frames;
      acc = 0; frames = 0;
      let next = dpr;
      if (avg > (quality.mobile ? 34 : 26) && dpr > quality.minDpr) next = Math.max(quality.minDpr, dpr - 0.25);
      else if (!quality.mobile && avg < 13 && dpr < quality.maxDpr) next = Math.min(quality.maxDpr, dpr + 0.25);
      if (next !== dpr) { dpr = next; resize(width, height); cooldown = 30; }
    }
  }

  let frameNo = 0, forceShadow = true;
  if (quality.direct && quality.shadows) renderer.shadowMap.autoUpdate = false;
  function render(time = 0) {
    adapt(performance.now());
    if (blueprint.lines.visible) blueprint.material.uniforms.uTime.value = time;
    rig.apply(camera, width, height, time);
    // phones: the sun's shadow map follows every other frame while the room is moving
    if (quality.direct && quality.shadows) renderer.shadowMap.needsUpdate = (++frameNo & 1) === 0 || forceShadow;
    forceShadow = false;
    if (quality.alphaCapture || !composer) renderer.render(scene, camera);
    else composer.render();
  }

  function dispose() {
    rig.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach((m) => {
        Object.values(m).forEach((v) => { if (v && v.isTexture) v.dispose(); });
        m.dispose();
      });
    });
    envRT.dispose();
    if (rt) rt.dispose();
    if (composer) composer.dispose();
    renderer.dispose();
  }

  // compile every shader now (all layers are still visible here) and draw one
  // frame with shadows, so no program is built in the middle of a scroll
  rig.apply(camera, 800, 600);
  renderer.compile(scene, camera);
  renderer.setSize(8, 8, false);
  if (composer) composer.setSize(8, 8);
  if (composer) composer.render(); else renderer.render(scene, camera);

  onProgress(1);
  return {
    settled() { forceShadow = true; }, renderer, scene, camera, rig, buildTimeline, buildCameraTimeline, resize, render, setDetail, dispose, textures: T, getDpr: () => dpr };
}

/** Glowing champagne-gold perimeter line & subtle warm floor wash under the plinth. */
function buildPlinthHalo() {
  const g = new THREE.Group();
  g.name = 'Plinth_GoldHalo';
  const pad = 0.42;
  const x0 = ROOM.x0 - pad, x1 = ROOM.x1 + pad;
  const z0 = ROOM.z0 - pad, z1 = ROOM.z1 + pad;
  const y = -0.214;
  const pts = [
    new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y, z0),
    new THREE.Vector3(x1, y, z1), new THREE.Vector3(x0, y, z1),
  ];
  const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(1.9, 1.48, 0.96), transparent: true, opacity: 0.72, toneMapped: false });
  g.add(new THREE.LineLoop(lineGeo, lineMat));

  // soft warm floor aura beneath the concrete slab
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 12, 128, 128, 126);
  gr.addColorStop(0, 'rgba(214, 194, 160, 0.2)');
  gr.addColorStop(0.55, 'rgba(170, 146, 112, 0.07)');
  gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 8.6),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = -0.22;
  g.add(disc);
  return g;
}

/** Thin gold frame around the whole stack (corner verticals + level outlines). */
function buildStackFrame() {
  const g = new THREE.Group();
  g.name = 'Stack_GoldFrame';
  const x0 = ROOM.x0 - 0.42, x1 = ROOM.x1 + 0.37, z0 = ROOM.z0 - 0.42, z1 = ROOM.z1 + 0.22;
  const y0 = -0.22, y1 = STACK.top;
  const pts = [];
  const seg = (a, b) => pts.push(...a, ...b);
  [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(([x, z]) => seg([x, y0, z], [x, y1, z]));
  [y0, y1].forEach((y) => {
    seg([x0, y, z0], [x1, y, z0]); seg([x1, y, z0], [x1, y, z1]);
    seg([x1, y, z1], [x0, y, z1]); seg([x0, y, z1], [x0, y, z0]);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(2.1, 1.62, 1.02), transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  g.add(lines);
  const count = pts.length / 3;
  function animate(tl) {
    const p = { f: 0 };
    geo.setDrawRange(0, 0);
    tl.fromTo(p, { f: 0 }, { f: 1, duration: 5, ease: 'power2.inOut',
      onUpdate: () => geo.setDrawRange(0, Math.floor(p.f * count / 2) * 2) }, 86.5);
  }
  return { group: g, animate };
}
