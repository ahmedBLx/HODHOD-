import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geoCache = new Map();
function cached(key, make) {
  if (!geoCache.has(key)) geoCache.set(key, make());
  return geoCache.get(key);
}

/** Box mesh with shared geometry. */
export function box(w, h, d, mat, { x = 0, y = 0, z = 0, name, cast = true, receive = true } = {}) {
  const geo = cached(`b${w.toFixed(4)}_${h.toFixed(4)}_${d.toFixed(4)}`, () => new THREE.BoxGeometry(w, h, d));
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = receive;
  if (name) m.name = name;
  return m;
}

/** Box from world bounds. */
export function boxB(x0, x1, y0, y1, z0, z1, mat, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, mat, { ...opts, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2 });
}

/** Rounded box (furniture). */
export function rbox(w, h, d, r, mat, { x = 0, y = 0, z = 0, name, seg = 3 } = {}) {
  const geo = cached(`r${w}_${h}_${d}_${r}_${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, r));
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}

export function cyl(rTop, rBot, h, mat, { x = 0, y = 0, z = 0, seg = 32, name } = {}) {
  const geo = cached(`c${rTop}_${rBot}_${h}_${seg}`, () => new THREE.CylinderGeometry(rTop, rBot, h, seg));
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}

/** Polygon shape from [[x,y],...] with optional holes. UVs of the extrusion are in metres. */
export function shape(points, holes = []) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  holes.forEach((h) => s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))));
  return s;
}
export function extrude(s, depth) {
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
}

/** Rectangle polygon helper. */
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/**
 * Polyline with rounded corners as a CurvePath — used for conduits & pipes.
 * Index order of TubeGeometry follows the path, so setDrawRange "grows" it.
 */
export function roundedPath(points, r = 0.08) {
  const P = points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)));
  const path = new THREE.CurvePath();
  let cur = P[0].clone();
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1];
    if (!c) { path.add(new THREE.LineCurve3(cur, b.clone())); break; }
    const dIn = b.clone().sub(a), dOut = c.clone().sub(b);
    const rr = Math.min(r, dIn.length() / 2, dOut.length() / 2);
    dIn.normalize(); dOut.normalize();
    const p1 = b.clone().addScaledVector(dIn, -rr);
    const p2 = b.clone().addScaledVector(dOut, rr);
    path.add(new THREE.LineCurve3(cur, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    cur = p2;
  }
  return path;
}

export function tube(points, radius, mat, { corner = 0.08, radial = 8 } = {}) {
  const path = roundedPath(points, corner);
  const len = path.getLength();
  const geo = new THREE.TubeGeometry(path, Math.max(8, Math.ceil(len * 28)), radius, radial, false);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  m.userData.drawCount = geo.index.count;
  return m;
}

/** Sets a tube's visible fraction (0..1). */
export function setDraw(mesh, f) {
  const n = mesh.userData.drawCount;
  const c = Math.max(0, Math.min(n, Math.floor((f * n) / 6) * 6));
  mesh.geometry.setDrawRange(0, c);
  mesh.visible = c > 0;
}

/** Pivot a geometry so its local origin is at a given bound (e.g. bottom). */
export function pivot(geo, { x = 'center', y = 'center', z = 'center' } = {}) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const pick = (mode, min, max) => (mode === 'min' ? -min : mode === 'max' ? -max : -(min + max) / 2);
  geo.translate(pick(x, b.min.x, b.max.x), pick(y, b.min.y, b.max.y), pick(z, b.min.z, b.max.z));
  return geo;
}

/** Simple lathe vase/pot. profile = [[r,y],...] */
export function lathe(profile, mat, seg = 40) {
  const geo = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Group helper. */
export function group(name, ...children) {
  const g = new THREE.Group();
  g.name = name;
  children.forEach((c) => g.add(c));
  return g;
}

/** Hide an object at the start and reveal it at a timeline position (reversible). */
export function showAt(tl, obj, at) {
  obj.visible = false;
  tl.set(obj, { visible: true }, at);
}

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const easeOut3 = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
