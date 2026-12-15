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
import { buildLighting } from './Lighting.js';
import { buildBlueprint } from './Blueprint.js';
import { createCameraRig } from './CameraRig.js';

const named = (name) => { const g = new THREE.Group(); g.name = name; return g; };

export async function createSceneCanvas({ canvas, quality, reducedMotion, onProgress = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !!quality.alphaCapture, alpha: !!quality.alphaCapture, powerPreference: 'high-performance', preserveDrawingBuffer: !!quality.capture });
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
  scene.background = quality.alphaCapture ? null : backgroundTexture();
  if (quality.alphaCapture) renderer.setClearColor(0x000000, 0);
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

  // final stacked pose: used to draw the blueprint, then reset for the build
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
  ceiling.position.y = STACK.ceilFinish;   // the finished ceiling is always built at the top
  ceilingMep.position.y = STACK.mepPreview; // services float just above the walls until the lift

  const rig = createCameraRig({ reducedMotion });

  /* ---- post: 4x MSAA HDR buffer → subtle bloom (LEDs only) → tone map/sRGB ---- */
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: quality.msaa });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (quality.bloom) {
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.2, 0.5, 1.7);
    composer.addPass(bloom);
  }
  composer.addPass(new OutputPass());

  // shadow casting off for very thin/emissive things
  scene.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material.emissiveIntensity === 0 && o.material === M.led) o.castShadow = false; });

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
    lighting.animate(tl);
    // the stack forms: the raw shell (with its services) lifts off the
    // finished walls, and the ceiling services rise to their own level
    [ctx.brick.back, ctx.brick.left].forEach((g, i) => {
      tl.fromTo(g.position, { y: 0 }, { y: STACK.brick, duration: 3.2, ease: 'power3.inOut' }, 37.0 + i * 0.15);
    });
    tl.fromTo(ceilingMep.position, { y: STACK.mepPreview }, { y: STACK.ceilMep, duration: 3.4, ease: 'power3.inOut' }, 36.9);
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
  // detail: 'motion' renders lighter while scrolling, 'still' sharpens the
  // settled frame. Effective ratio = adaptive dpr × detail factor.
  const DETAIL = { motion: quality.mobile ? 0.8 : 0.8, still: quality.low ? 1 : quality.mobile ? 1.3 : 1.3 };
  let detail = 'still';
  const effDpr = () => Math.min(quality.dprCap, Math.max(0.7, dpr * DETAIL[detail]));
  function resize(w, h) {
    width = w; height = h;
    const r = effDpr();
    renderer.setPixelRatio(r);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(r);
    composer.setSize(w, h);
  }
  /** Switch render detail; returns true if the buffers changed. */
  function setDetail(level) {
    if (level === detail || quality.capture) return false;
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
      if (avg > 26 && dpr > quality.minDpr) next = Math.max(quality.minDpr, dpr - 0.25);
      else if (avg < 13 && dpr < quality.maxDpr) next = Math.min(quality.maxDpr, dpr + 0.25);
      if (next !== dpr) { dpr = next; resize(width, height); cooldown = 30; }
    }
  }

  function render(time = 0) {
    adapt(performance.now());
    if (blueprint.lines.visible) blueprint.material.uniforms.uTime.value = time;
    rig.apply(camera, width, height, time);
    if (quality.alphaCapture) renderer.render(scene, camera); // transparent stills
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
    rt.dispose();
    composer.dispose();
    renderer.dispose();
  }

  onProgress(1);
  return { renderer, scene, camera, rig, buildTimeline, buildCameraTimeline, resize, render, setDetail, dispose, textures: T, getDpr: () => dpr };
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
  gr.addColorStop(0, 'rgba(224, 180, 118, 0.26)');
  gr.addColorStop(0.55, 'rgba(184, 134, 72, 0.09)');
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

/** Warm obsidian-espresso studio backdrop with subtle architectural pillars & golden aura. */
function backgroundTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 640;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(540, 310, 20, 520, 320, 680);
  g.addColorStop(0, '#2a1f16');
  g.addColorStop(0.45, '#15100c');
  g.addColorStop(1, '#0b0806');
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 640);

  // subtle moody architectural pillar bands in deep shadow
  [[190, 62, 0.045], [750, 74, 0.04], [890, 54, 0.025]].forEach(([px, pw, a]) => {
    const pg = x.createLinearGradient(px, 0, px + pw, 0);
    pg.addColorStop(0, `rgba(224, 190, 134, ${a})`);
    pg.addColorStop(0.25, 'rgba(20, 15, 11, 0.35)');
    pg.addColorStop(1, 'rgba(8, 6, 4, 0.55)');
    x.fillStyle = pg;
    x.fillRect(px, 0, pw, 640);
  });

  // fine mineral grain to avoid gradient banding
  const img = x.getImageData(0, 0, 1024, 640);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 3.2;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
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
