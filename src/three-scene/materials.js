/**
 * Shared PBR material library. Materials are created once and reused across
 * meshes; per-layer clones exist only where a material needs its own
 * clipping plane (rising walls, plaster sweeps, ceiling cutaway).
 */
import * as THREE from 'three';
import { withRepeat } from './textures.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const N = (x, y = x) => new THREE.Vector2(x, y);

export function createMaterials(T) {
  const M = {};

  /* --- structure --- */
  M.brick = std({ map: T.brick.map, normalMap: T.brick.normal, normalScale: N(1.1), roughness: 0.93, color: '#ffffff', side: THREE.DoubleSide });
  M.concrete = std({ map: T.concrete.map, normalMap: T.concrete.normal, normalScale: N(0.8), roughness: 0.9, color: '#d8d4cc' });
  M.structConcrete = M.concrete.clone();
  M.structConcrete.side = THREE.DoubleSide;
  M.ceilConcrete = M.concrete.clone();
  M.ceilConcrete.side = THREE.DoubleSide;

  /* --- MEP --- */
  M.conduit = std({ color: '#d9d1c2', roughness: 0.55, emissive: '#c9955a', emissiveIntensity: 0 });
  M.conduitData = std({ color: '#8f7656', roughness: 0.5, emissive: '#c9955a', emissiveIntensity: 0 });
  M.mepBox = std({ color: '#2e2c2a', roughness: 0.6 });
  M.copper = std({ color: '#c27a48', metalness: 1, roughness: 0.32 });
  M.insulation = std({ color: '#1d1c1b', roughness: 0.85 });
  M.pvc = std({ color: '#ece9e2', roughness: 0.45 });
  M.acUnit = std({ color: '#b9b8b4', roughness: 0.5, metalness: 0.2 });

  /* --- wall preparation --- */
  M.mesh = std({ color: '#e9dcc0', alphaMap: T.meshAlpha, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, roughness: 0.7 });
  M.basePlaster = std({ map: withRepeat(T.concrete.map, 0.7, 0.7), normalMap: withRepeat(T.concrete.normal, 0.7, 0.7), normalScale: N(0.6), color: '#c4beb3', roughness: 0.95 });
  M.skim = std({ map: T.plaster.map, normalMap: T.plaster.normal, normalScale: N(0.5), color: '#e2dacb', roughness: 0.92 });
  M.primer = std({ map: T.plaster.map, color: '#f1ede5', roughness: 0.85 });
  M.paint = std({ map: T.plaster.map, normalMap: T.plaster.normal, normalScale: N(0.25), color: '#ddd1be', roughness: 0.84 });

  /* --- ceiling --- */
  M.steel = std({ color: '#a9adb1', metalness: 0.85, roughness: 0.38 });
  M.gypsum = std({ map: T.plaster.map, color: '#efebe4', roughness: 0.9 });
  M.led = new THREE.MeshStandardMaterial({ color: '#2a2622', emissive: '#ffcc8f', emissiveIntensity: 0 });
  M.downlight = new THREE.MeshStandardMaterial({ color: '#2a2622', emissive: '#ffe2bd', emissiveIntensity: 0 });
  M.slot = std({ color: '#1c1a18', roughness: 0.7 });
  M.plenum = std({ color: '#26201b', roughness: 0.85, metalness: 0.1 });

  /* --- finishes --- */
  M.travertine = std({ map: T.travertine.map, normalMap: T.travertine.normal, normalScale: N(0.6), roughness: 0.42, color: '#ffffff' });
  M.travertineFloor = std({ map: T.travertine.map, normalMap: T.travertine.normal, normalScale: N(0.5), roughness: 0.38, color: '#e4dbcd' });
  M.screed = std({ map: withRepeat(T.concrete.map, 1.2, 1.2), normalMap: withRepeat(T.concrete.normal, 1.2, 1.2), color: '#bdb6aa', roughness: 0.95 });
  M.adhesive = std({ color: '#cfcac0', roughness: 0.95 });
  M.oak = std({ map: T.oak.map, normalMap: T.oak.normal, normalScale: N(0.5), roughness: 0.6, color: '#f0e2cf' });
  M.oakDark = std({ map: T.oak.map, normalMap: T.oak.normal, normalScale: N(0.5), roughness: 0.55, color: '#8c6a4c' });
  M.frame = std({ color: '#2a2521', metalness: 0.6, roughness: 0.42 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: '#7d7a72', metalness: 0, roughness: 0.06, transparent: true, opacity: 0.22, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false });
  M.faceplate = std({ color: '#ece6da', roughness: 0.4 });

  /* --- furniture & decor --- */
  M.linen = std({ map: T.linen.map, normalMap: T.linen.normal, normalScale: N(0.6), color: '#d6c8b2', roughness: 0.95 });
  M.linenLight = std({ map: T.linen.map, normalMap: T.linen.normal, normalScale: N(0.5), color: '#e8dfcf', roughness: 0.95 });
  M.sheer = std({ map: T.linen.map, color: '#f1ebdf', roughness: 0.95, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
  M.boucle = std({ map: T.boucle.map, normalMap: T.boucle.normal, normalScale: N(1.2), color: '#e4dccd', roughness: 1 });
  M.leather = std({ color: '#7e4524', roughness: 0.48, normalMap: T.linen.normal, normalScale: N(0.15) });
  M.rug = std({ map: withRepeat(T.boucle.map, 6, 6), normalMap: withRepeat(T.boucle.normal, 6, 6), normalScale: N(0.8), color: '#cfc2ad', roughness: 1 });
  M.brass = std({ color: '#b48f58', metalness: 1, roughness: 0.32 });
  M.blackMetal = std({ color: '#1d1b19', metalness: 0.7, roughness: 0.45 });
  M.screen = std({ color: '#0a0a0b', roughness: 0.12, metalness: 0.3 });
  M.ceramic = std({ color: '#d9cfc0', roughness: 0.55 });
  M.ceramicDark = std({ color: '#3b3632', roughness: 0.6 });
  M.cushionA = std({ map: T.linen.map, normalMap: T.linen.normal, color: '#bfa98a', roughness: 0.95 });
  M.cushionB = std({ map: T.linen.map, normalMap: T.linen.normal, color: '#8c5a35', roughness: 0.9 });
  M.cushionC = std({ map: T.linen.map, normalMap: T.linen.normal, color: '#7a7a5c', roughness: 0.95 });
  M.throw = std({ map: T.boucle.map, normalMap: T.boucle.normal, color: '#a58f73', roughness: 1 });
  M.leaf = std({ color: '#55613f', roughness: 0.7, side: THREE.DoubleSide });
  M.leafDark = std({ color: '#3f4a30', roughness: 0.7, side: THREE.DoubleSide });
  M.trunk = std({ color: '#5b4a3a', roughness: 0.9 });
  M.soil = std({ color: '#2b2420', roughness: 1 });
  M.art = std({ map: T.artwork, roughness: 0.9 });
  M.book1 = std({ color: '#cbbba2', roughness: 0.8 });
  M.book2 = std({ color: '#6e5b47', roughness: 0.8 });
  M.book3 = std({ color: '#2f2c29', roughness: 0.8 });
  M.shelfLed = new THREE.MeshStandardMaterial({ color: '#2a2622', emissive: '#ffc98a', emissiveIntensity: 0 });

  return M;
}

/** Clone a material with its own clipping planes (shadow-aware). */
export function clipped(mat, planes) {
  const m = mat.clone();
  m.clippingPlanes = planes;
  m.clipShadows = true;
  return m;
}
