/**
 * Scene orchestrator — renderer, environment, the room (assembled from the
 * seven independent layer modules), lights, camera rig and blueprint.
 * Exposes buildTimeline(tl) so the scroll controller can drive everything
 * from one GSAP timeline (0..100 = percent of the transformation).
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !quality.low, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!quality.capture });
  renderer.setPixelRatio(quality.dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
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
    renderer.setSize(w, h, false);
  }
  function render(time = 0) {
    rig.apply(camera, width, height, time);
    renderer.render(scene, camera);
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
    renderer.dispose();
  }

  onProgress(1);
  return { renderer, scene, camera, rig, buildTimeline, resize, render, dispose };
}
