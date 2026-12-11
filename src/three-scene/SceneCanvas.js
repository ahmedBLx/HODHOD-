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
import { EXPLODE } from './config.js';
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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!quality.capture });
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
  scene.background = backgroundTexture();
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
  const ceiling = named('05_CEILING');
  const floor = named('06_FINISHES_Floor');
  root.add(walls.back, walls.left, ceiling, floor);

  const ctx = { scene, M, T, root, walls, ceiling, floor, quality, planes: {} };
  const structure = buildStructure(ctx);
  const electrical = buildElectrical(ctx);
  const wallPrep = buildWallPreparation(ctx);
  const ceilingLayer = buildCeiling(ctx);
  const finishes = buildFinishes(ctx);
  const furniture = buildFurniture(ctx);
  const decoration = buildDecoration(ctx);
  onProgress(0.92);

  const lighting = buildLighting(ctx, { pendantPos: ceilingLayer.pendantPos });

  // soft ground shadow so the model sits on the page
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.28 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = -0.222;
  catcher.receiveShadow = true;
  scene.add(catcher);

  // blueprint must be captured while every object is in its final pose
  const blueprint = buildBlueprint(ctx, {
    edges: [scene.getObjectByName('Brick_BackWall'), scene.getObjectByName('Brick_LeftWall'), scene.getObjectByName('Structure_FloorSlab')],
    boxes: [furniture.group, scene.getObjectByName('MediaWall'), scene.getObjectByName('Ceiling_RingPendant'), scene.getObjectByName('Window'), scene.getObjectByName('Door')],
  });

  const rig = createCameraRig({ reducedMotion });

  /* ---- post: 4x MSAA HDR buffer → subtle bloom (LEDs only) → tone map/sRGB ---- */
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: quality.msaa });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (quality.bloom) {
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.5, 1.6);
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
    // exploded view: walls step slightly outward, then close for the reveal
    tl.fromTo(walls.back.position, { z: 0 }, { z: -EXPLODE.wall, duration: 2, ease: 'power2.inOut' }, 12.3);
    tl.fromTo(walls.left.position, { x: 0 }, { x: -EXPLODE.wall, duration: 2, ease: 'power2.inOut' }, 12.5);
    tl.to(walls.back.position, { z: 0, duration: 3.2, ease: 'power2.inOut' }, 88.0);
    tl.to(walls.left.position, { x: 0, duration: 3.2, ease: 'power2.inOut' }, 88.2);
    tl.fromTo(renderer, { toneMappingExposure: 1.0 }, { toneMappingExposure: 1.12, duration: 6 }, 90);
    rig.animate(tl);
    tl.set({}, {}, 100); // pin total duration to 100
  }

  let width = 1, height = 1;
  function resize(w, h) {
    width = w; height = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
  }

  // adaptive resolution: step down when frames are slow, back up when there's headroom
  let acc = 0, frames = 0, last = 0, cooldown = 0;
  function adapt(now) {
    if (quality.capture) return;
    if (last) {
      const dt = now - last;
      if (dt < 250) { acc += dt; frames++; }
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
    composer.render();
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
  return { renderer, scene, camera, rig, buildTimeline, resize, render, dispose, textures: T, getDpr: () => dpr };
}

/** Warm charcoal radial backdrop (screen-space), matches the page palette. */
function backgroundTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 640;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(600, 300, 20, 560, 320, 720);
  g.addColorStop(0, '#2b231c');
  g.addColorStop(0.55, '#1a1613');
  g.addColorStop(1, '#100d0b');
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 640);
  // fine grain to avoid banding
  const img = x.getImageData(0, 0, 1024, 640);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 3;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
