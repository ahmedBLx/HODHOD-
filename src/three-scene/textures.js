/**
 * Procedural PBR texture generator.
 * Every texture is generated at runtime from seeded, tileable noise, so the
 * site ships with no image downloads and works offline / from file://.
 * Each generator returns { map (sRGB colour), normal (tangent-space normal) }.
 * Repeats are expressed in "texture tiles per metre" because the scene's
 * wall/floor geometry carries UVs in metres.
 */
import * as THREE from 'three';

/* ---------- noise ---------- */
function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px;
  const y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Tileable fractal noise. x,y are in lattice units; px,py are integer periods. */
function fbm(x, y, px, py, s, oct = 4) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(x * f, y * f, px * f, py * f, s + i * 17);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return sum / norm;
}
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- canvas helpers ---------- */
function paint(w, h, fn) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const height = new Float32Array(w * h);
  const o = { r: 0, g: 0, b: 0, h: 0 };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      fn(x, y, o);
      const i = y * w + x, j = i * 4;
      d[j] = o.r; d[j + 1] = o.g; d[j + 2] = o.b; d[j + 3] = 255;
      height[i] = o.h;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { canvas, height, w, h };
}

function normalCanvas({ height, w, h }, strength) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const ru = ((y - 1 + h) % h) * w, rd = ((y + 1) % h) * w, r = y * w;
    for (let x = 0; x < w; x++) {
      const l = height[r + ((x - 1 + w) % w)], rr = height[r + ((x + 1) % w)];
      const up = height[ru + x], dn = height[rd + x];
      const nx = -(rr - l) * strength, ny = -(up - dn) * strength;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const j = (r + x) * 4;
      d[j] = (nx * inv * 0.5 + 0.5) * 255;
      d[j + 1] = (ny * inv * 0.5 + 0.5) * 255;
      d[j + 2] = (inv * 0.5 + 0.5) * 255;
      d[j + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function toTexture(canvas, { srgb = false, repeat = [1, 1], aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
function pack(res, strength, repeat, aniso, ref = 1024) {
  strength *= res.w / ref; // keep relief constant regardless of resolution
  return {
    map: toTexture(res.canvas, { srgb: true, repeat, aniso }),
    normal: toTexture(normalCanvas(res, strength), { repeat, aniso }),
  };
}

/* ---------- material generators ---------- */

/** Red clay brick, running bond. One tile = 4 bricks x 8 courses = 0.90 m x 0.60 m
 *  (215 x 65 mm brick + 10 mm mortar). */
function brick(S) {
  const W = S, H = Math.round(S * (0.6 / 0.9));
  const bw = W / 4, ch = H / 8, m = Math.max(2, W * 0.011), bev = W * 0.005;
  return paint(W, H, (x, y, o) => {
    const row = Math.floor(y / ch), ly = y - row * ch;
    const off = (row % 2) * bw * 0.5;
    const gx = (x + off) % W;
    const col = Math.floor(gx / bw), lx = gx - col * bw;
    const u = x / W, v = y / H;
    const n = fbm(u * 16, v * 12, 16, 12, 3, 4);
    const fine = hash2(x, y, 9);
    if (lx < m || ly < m) {
      const k = 0.8 + 0.32 * n + (fine - 0.5) * 0.14;
      o.r = 156 * k; o.g = 148 * k; o.b = 136 * k;
      o.h = 0.15 + 0.12 * n;
      return;
    }
    const r1 = hash2(col, row, 1), r2 = hash2(col, row, 2), r3 = hash2(col, row, 3);
    let R = 164, G = 80, B = 54;
    const dk = r1 * r1 * 0.6;
    R = mix(R, 112, dk); G = mix(G, 52, dk); B = mix(B, 38, dk);
    const lt = r2 * 0.32;
    R = mix(R, 196, lt); G = mix(G, 122, lt); B = mix(B, 86, lt);
    // fired-clay mottling inside each brick
    const mott = fbm(u * 64 + r3 * 7, v * 48, 64, 48, 5, 3);
    const k = 0.8 + 0.28 * n + 0.18 * (mott - 0.5);
    R *= k; G *= k; B *= k;
    if (fine > 0.986) { R *= 0.62; G *= 0.6; B *= 0.6; }
    else if (fine < 0.006) { R *= 1.18; G *= 1.15; B *= 1.12; }
    const dist = Math.min(lx - m, bw - lx, ly - m, ch - ly);
    const edge = smooth(0, bev * 2.5, dist);
    const e = 0.82 + 0.18 * edge;
    o.r = R * e; o.g = G * e; o.b = B * e;
    o.h = 0.45 + 0.45 * edge - 0.1 * mott - (fine > 0.986 ? 0.12 : 0) + r3 * 0.06;
  });
}

/** Raw architectural concrete. One tile = 2 m. */
function concrete(S) {
  return paint(S, S, (x, y, o) => {
    const u = x / S, v = y / S;
    const n = fbm(u * 6, v * 6, 6, 6, 11, 5);
    const d = fbm(u * 48, v * 48, 48, 48, 12, 3);
    const blot = fbm(u * 3, v * 3, 3, 3, 13, 3);
    let k = 0.74 + 0.32 * n + 0.22 * (blot - 0.5);
    const pit = hash2(x >> 1, y >> 1, 14) > 0.9968;
    if (pit) k *= 0.5;
    o.r = 150 * k; o.g = 146 * k; o.b = 139 * k;
    o.h = 0.5 + 0.3 * d + 0.12 * n - (pit ? 0.55 : 0);
  });
}

/** Beige travertine, vein-cut. One tile = one stone tile / slab. */
function travertine(S) {
  return paint(S, S, (x, y, o) => {
    const u = x / S, v = y / S;
    const n = fbm(u * 4, v * 8, 4, 8, 21, 5);
    const band = 0.5 + 0.5 * Math.sin(2 * Math.PI * (v * 11 + n * 1.8));
    const vein = Math.pow(band, 16) + 0.25 * Math.pow(fbm(u * 2, v * 3, 2, 3, 24, 3), 3);
    const fine = fbm(u * 48, v * 96, 48, 96, 23, 2);
    const pit = hash2(Math.floor(u * 110), Math.floor(v * 260), 22) > 0.994;
    let R = 218, G = 204, B = 178;
    R = mix(R, 196, vein * 0.32); G = mix(G, 178, vein * 0.32); B = mix(B, 146, vein * 0.32);
    const k = 0.93 + 0.1 * fine + 0.05 * (n - 0.5);
    R *= k; G *= k; B *= k;
    if (pit) { R *= 0.72; G *= 0.7; B *= 0.66; }
    o.r = R; o.g = G; o.b = B;
    o.h = 0.6 - vein * 0.06 + fine * 0.05 - (pit ? 0.45 : 0);
  });
}

/** Natural oak, grain running along V. */
function oak(S) {
  return paint(S, S, (x, y, o) => {
    const u = x / S, v = y / S;
    const w = fbm(u * 3, v * 1, 3, 1, 31, 4);
    const rings = 0.5 + 0.5 * Math.sin(2 * Math.PI * (u * 16 + w * 2.4));
    const pores = fbm(u * 128, v * 4, 128, 4, 32, 2);
    const t = Math.pow(rings, 3) * 0.5 + (pores - 0.5) * 0.3;
    o.r = mix(170, 118, t); o.g = mix(128, 82, t); o.b = mix(88, 52, t);
    o.h = 0.5 + rings * 0.12 + pores * 0.22;
  });
}

/** Woven linen (neutral, tinted by material colour). */
function linen(S) {
  return paint(S, S, (x, y, o) => {
    const u = x / S, v = y / S;
    const tx = Math.abs(Math.sin(Math.PI * u * 48)), ty = Math.abs(Math.sin(Math.PI * v * 48));
    const slub = fbm(u * 2, v * 48, 2, 48, 42, 2);
    const n = fbm(u * 8, v * 8, 8, 8, 41, 3);
    const h = 0.5 * (tx * 0.5 + ty * 0.5) + 0.2 * slub;
    const k = 0.86 + 0.16 * h + 0.06 * n;
    o.r = 236 * k; o.g = 231 * k; o.b = 222 * k;
    o.h = h;
  });
}

/** Bouclé — looped wool. */
function boucle(S) {
  return paint(S, S, (x, y, o) => {
    const u = x / S, v = y / S;
    const a = fbm(u * 28, v * 28, 28, 28, 51, 3);
    const b = fbm(u * 56, v * 56, 56, 56, 52, 2);
    const loops = Math.pow(Math.abs(Math.sin(a * 18)), 0.6);
    const h = 0.5 * loops + 0.5 * b;
    const k = 0.84 + 0.2 * h;
    o.r = 240 * k; o.g = 236 * k; o.b = 228 * k;
    o.h = h;
  });
}

/** Mineral plaster / paint — very soft mottling. One tile = 1.5 m. */
function plaster(S) {
  return paint(S, S, (x, y, o) => {
    const u = x / S, v = y / S;
    const n = fbm(u * 5, v * 5, 5, 5, 61, 5);
    const d = fbm(u * 64, v * 64, 64, 64, 62, 2);
    const k = 0.92 + 0.1 * n + 0.03 * d;
    o.r = 240 * k; o.g = 236 * k; o.b = 230 * k;
    o.h = 0.5 + 0.25 * n + 0.25 * d;
  });
}

/** Fibreglass reinforcement mesh — alpha map (white = mesh). 10 mm cells. */
function meshAlpha(S) {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#fff';
  const cells = 8, step = S / cells, lw = Math.max(1.5, S / 90);
  for (let i = 0; i < cells; i++) {
    ctx.fillRect(i * step, 0, lw, S);
    ctx.fillRect(0, i * step, S, lw);
  }
  return c;
}

/** Abstract artwork for the feature wall (original composition). */
function artwork(W, H) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#e9e1d3'); g.addColorStop(1, '#ddd2bf');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // canvas grain
  const img = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (hash2(i >> 2, 3, 71) - 0.5) * 10;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  // organic stone-like form
  ctx.save();
  ctx.translate(W * 0.5, H * 0.52);
  ctx.beginPath();
  ctx.moveTo(-W * 0.3, -H * 0.18);
  ctx.bezierCurveTo(-W * 0.32, -H * 0.36, W * 0.12, -H * 0.38, W * 0.28, -H * 0.24);
  ctx.bezierCurveTo(W * 0.4, -H * 0.12, W * 0.3, H * 0.12, W * 0.22, H * 0.24);
  ctx.bezierCurveTo(W * 0.1, H * 0.38, -W * 0.2, H * 0.34, -W * 0.28, H * 0.16);
  ctx.bezierCurveTo(-W * 0.36, H * 0.02, -W * 0.28, -H * 0.06, -W * 0.3, -H * 0.18);
  ctx.closePath();
  ctx.fillStyle = '#cdbda3';
  ctx.fill();
  ctx.lineWidth = W * 0.006;
  ctx.strokeStyle = 'rgba(120, 96, 70, 0.55)';
  ctx.stroke();
  ctx.restore();
  // ink gesture
  ctx.strokeStyle = 'rgba(70, 52, 38, 0.85)';
  ctx.lineWidth = W * 0.018;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.3, H * 0.74);
  ctx.bezierCurveTo(W * 0.44, H * 0.62, W * 0.56, H * 0.86, W * 0.72, H * 0.7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(176, 141, 87, 0.9)';
  ctx.beginPath(); ctx.arc(W * 0.7, H * 0.28, W * 0.035, 0, Math.PI * 2); ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

/**
 * Generate every texture, reporting progress (0..1) between steps so the
 * loader can animate.
 */
export async function createTextures(quality, onProgress = () => {}) {
  const S = quality.texSize;
  const aniso = quality.aniso || 8;
  const half = Math.max(256, S / 2);
  const steps = [
    ['brick', () => pack(brick(quality.brickSize || S), 3.2, [1 / 0.9, 1 / 0.6], aniso)],
    ['concrete', () => pack(concrete(S), 2.2, [0.5, 0.5], aniso)],
    ['travertine', () => pack(travertine(S), 1.6, [1, 1], aniso, 512)],
    ['oak', () => pack(oak(half), 1.3, [1, 1], aniso, 512)],
    ['linen', () => pack(linen(512), 2.0, [4, 4], aniso, 256)],
    ['boucle', () => pack(boucle(512), 3.0, [3, 3], aniso, 256)],
    ['plaster', () => pack(plaster(half), 1.0, [1 / 1.5, 1 / 1.5], aniso, 512)],
  ];
  const out = {};
  for (let i = 0; i < steps.length; i++) {
    const [name, fn] = steps[i];
    out[name] = fn();
    onProgress((i + 1) / (steps.length + 1));
    await tick();
  }
  const m = toTexture(meshAlpha(128), { repeat: [12.5, 12.5] });
  out.meshAlpha = m;
  out.artwork = artwork(512, 640);
  onProgress(1);
  return out;
}

/** Utility for code that needs a texture variant with a different repeat. */
export function withRepeat(tex, x, y) {
  const t = tex.clone();
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
}
