/**
 * Fixed page backdrop: a designer's drafting table in the dark. Drawing
 * tools and sketches — a rolled blueprint, a compass, scale rulers, set
 * squares, a protractor, pencils, tape, a house sketch, a taped plan — drawn
 * in a precise hand-drawn line (rough.js), scattered around the model.
 * They sketch themselves in, pen-stroke by pen-stroke, the first time the
 * page is scrolled, then stay perfectly still. Many small drawings scattered close
 * together (wide sheet for desktop/tablet, tall one for phones). Painted once; nothing moves
 * while scrolling, so it costs nothing on the GPU.
 */
import rough from 'roughjs';

const NS = 'http://www.w3.org/2000/svg';
const INK = 'rgb(222, 204, 170)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function makeDraw(svg) {
  const rc = rough.svg(svg);
  let seed = 7;
  const o = (k, extra = {}) => ({ roughness: 0.65, bowing: 0.7, stroke: INK, strokeWidth: 1 / k, seed: seed++, disableMultiStroke: true, ...extra });
  return { rc, o };
}

/* ---------- the tools, drawn in local units (≈ px at scale 1) ---------- */
const TOOLS = {
  compass(d, g, k) {
    const { rc, o } = d;
    g.append(rc.rectangle(-7, -78, 14, 30, o(k)));                          // knurled handle
    for (let y = -74; y < -50; y += 5) g.append(rc.line(-7, y, 7, y, o(k, { roughness: 0.4 })));
    g.append(rc.circle(0, -38, 26, o(k)));                                  // hinge
    g.append(rc.circle(0, -38, 8, o(k)));
    g.append(rc.polygon([[-6, -28], [-2, -30], [-66, 150], [-72, 147]], o(k)));     // needle leg
    g.append(rc.line(-69, 149, -76, 178, o(k)));                            // needle
    g.append(rc.polygon([[6, -28], [2, -30], [60, 140], [66, 137]], o(k)));          // pencil leg
    g.append(rc.polygon([[58, 140], [68, 136], [72, 160], [64, 164]], o(k)));       // lead holder
    g.append(rc.line(68, 162, 71, 176, o(k)));
    g.append(rc.curve([[-40, 70], [0, 58], [36, 66]], o(k)));               // adjusting arc
    g.append(rc.circle(0, 60, 9, o(k)));
    g.append(rc.arc(-76, 178, 300, 300, -0.5, 0.25, false, o(k, { strokeLineDash: [6, 8] })));  // a drawn arc
  },
  scaleRuler(d, g, k) {                                                     // triangular scale ruler
    const { rc, o } = d; const L = 420;
    g.append(rc.line(0, 0, L, 0, o(k))); g.append(rc.line(0, 22, L, 22, o(k))); g.append(rc.line(6, 40, L + 6, 40, o(k)));
    g.append(rc.polygon([[0, 0], [0, 22], [6, 40]], o(k))); g.append(rc.polygon([[L, 0], [L, 22], [L + 6, 40]], o(k)));
    for (let i = 0; i <= 40; i++) {
      const x = 10 + i * 10, len = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4;
      g.append(rc.line(x, 22, x, 22 - len, o(k, { roughness: 0.3, bowing: 0 })));
    }
  },
  ruler(d, g, k) {
    const { rc, o } = d; const L = 360;
    g.append(rc.rectangle(0, 0, L, 34, o(k)));
    for (let i = 0; i <= 34; i++) {
      const x = 10 + i * 10, len = i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 5;
      g.append(rc.line(x, 0, x, len, o(k, { roughness: 0.3, bowing: 0 })));
    }
  },
  setSquare45(d, g, k) {
    const { rc, o } = d;
    g.append(rc.polygon([[0, 0], [0, 200], [200, 200]], o(k)));
    g.append(rc.polygon([[30, 78], [30, 172], [124, 172]], o(k)));
    for (let i = 1; i < 19; i++) g.append(rc.line(0, 200 - i * 10, i % 5 ? 5 : 9, 200 - i * 10, o(k, { roughness: 0.3, bowing: 0 })));
  },
  setSquare60(d, g, k) {
    const { rc, o } = d;
    g.append(rc.polygon([[0, 0], [0, 230], [133, 230]], o(k)));
    g.append(rc.polygon([[22, 90], [22, 208], [90, 208]], o(k)));
    g.append(rc.arc(0, 230, 70, 70, -Math.PI / 2, -Math.PI / 3, false, o(k)));
  },
  protractor(d, g, k) {
    const { rc, o } = d; const R = 110;
    g.append(rc.arc(0, 0, R * 2, R * 2, Math.PI, Math.PI * 2, false, o(k)));
    g.append(rc.line(-R, 0, R, 0, o(k)));
    g.append(rc.arc(0, 0, R * 1.2, R * 1.2, Math.PI, Math.PI * 2, false, o(k)));
    for (let a = 0; a <= 180; a += 10) {
      const t = Math.PI + (a / 180) * Math.PI, r0 = a % 30 ? R - 8 : R - 14;
      g.append(rc.line(Math.cos(t) * r0, Math.sin(t) * r0, Math.cos(t) * R, Math.sin(t) * R, o(k, { roughness: 0.3, bowing: 0 })));
    }
    g.append(rc.circle(0, 0, 8, o(k)));
  },
  pencil(d, g, k) {
    const { rc, o } = d; const L = 260;
    g.append(rc.rectangle(0, 0, L, 16, o(k)));
    g.append(rc.line(0, 8, L, 8, o(k, { roughness: 0.4 })));
    g.append(rc.polygon([[L, 0], [L + 38, 8], [L, 16]], o(k)));
    g.append(rc.line(L + 26, 5.5, L + 26, 10.5, o(k)));
    g.append(rc.rectangle(-26, 1, 26, 14, o(k)));
    g.append(rc.line(-8, 1, -8, 15, o(k))); g.append(rc.line(-14, 1, -14, 15, o(k)));
  },
  mechPencil(d, g, k) {
    const { rc, o } = d;
    g.append(rc.rectangle(0, 0, 210, 14, o(k)));
    g.append(rc.polygon([[210, 2], [236, 5], [236, 9], [210, 12]], o(k)));
    g.append(rc.line(236, 7, 252, 7, o(k)));
    g.append(rc.rectangle(30, -6, 70, 6, o(k)));                             // clip
    for (let x = 150; x < 205; x += 6) g.append(rc.line(x, 0, x, 14, o(k, { roughness: 0.3 })));   // grip
  },
  tape(d, g, k) {
    const { rc, o } = d;
    g.append(rc.ellipse(0, 0, 130, 120, o(k)));
    g.append(rc.ellipse(0, 0, 74, 68, o(k)));
    g.append(rc.ellipse(0, 0, 60, 55, o(k, { roughness: 0.4 })));
    g.append(rc.path('M62 8 Q120 30 150 90 L128 98 Q104 48 58 28', o(k)));
  },
  scroll(d, g, k) {                                                         // rolled blueprint, unrolling
    const { rc, o } = d;
    g.append(rc.ellipse(0, 60, 44, 120, o(k)));
    g.append(rc.ellipse(0, 60, 16, 46, o(k)));
    g.append(rc.path('M0 0 C120 -10 220 -6 330 12 L340 132 C230 118 120 114 0 120', o(k)));
    g.append(rc.path('M330 12 C350 40 352 100 340 132', o(k)));
    // a little house elevation on the sheet
    g.append(rc.polygon([[110, 98], [110, 58], [170, 26], [230, 58], [230, 98]], o(k)));
    g.append(rc.rectangle(126, 66, 26, 20, o(k))); g.append(rc.rectangle(188, 66, 26, 20, o(k)));
    g.append(rc.rectangle(160, 70, 20, 28, o(k)));
    g.append(rc.line(90, 98, 252, 98, o(k)));
  },
  house(d, g, k) {                                                          // isometric house sketch on a sheet
    const { rc, o } = d;
    g.append(rc.polygon([[-30, 150], [250, 110], [380, 160], [100, 214]], o(k, { roughness: 0.9 })));   // sheet
    g.append(rc.polygon([[30, 150], [150, 132], [150, 60], [30, 78]], o(k)));         // front wall
    g.append(rc.polygon([[150, 132], [270, 150], [270, 78], [150, 60]], o(k)));       // side wall
    g.append(rc.polygon([[30, 78], [90, 18], [150, 60]], o(k)));                      // gable
    g.append(rc.polygon([[90, 18], [210, 36], [270, 78], [150, 60]], o(k)));          // roof
    g.append(rc.polygon([[52, 104], [80, 100], [80, 124], [52, 128]], o(k)));         // window
    g.append(rc.polygon([[100, 96], [124, 92], [124, 136], [100, 140]], o(k)));       // door
    g.append(rc.polygon([[172, 92], [204, 97], [204, 118], [172, 113]], o(k)));
    g.append(rc.polygon([[222, 100], [254, 105], [254, 126], [222, 121]], o(k)));
    g.append(rc.line(76, 46, 104, 50, o(k)));
  },
  plan(d, g, k) {                                                           // taped floor plan sheet
    const { rc, o } = d;
    g.append(rc.rectangle(0, 0, 300, 210, o(k)));
    g.append(rc.rectangle(-14, -10, 48, 18, o(k, { fill: 'rgba(222,204,170,.25)', fillStyle: 'hachure', hachureGap: 5 })));
    g.append(rc.rectangle(266, -10, 48, 18, o(k, { fill: 'rgba(222,204,170,.25)', fillStyle: 'hachure', hachureGap: 5 })));
    g.append(rc.rectangle(28, 30, 244, 150, o(k))); g.append(rc.rectangle(36, 38, 228, 134, o(k)));
    g.append(rc.line(150, 38, 150, 120, o(k))); g.append(rc.line(36, 110, 110, 110, o(k)));
    g.append(rc.arc(150, 120, 60, 60, 0, Math.PI / 2, false, o(k)));
    g.append(rc.rectangle(180, 60, 64, 34, o(k))); g.append(rc.circle(80, 75, 30, o(k)));
  },
  dims(d, g, k) {                                                           // a dimension line with arrows
    const { rc, o } = d;
    g.append(rc.line(0, 0, 220, 0, o(k)));
    g.append(rc.line(0, -10, 0, 10, o(k))); g.append(rc.line(220, -10, 220, 10, o(k)));
    g.append(rc.line(0, 0, 12, -5, o(k))); g.append(rc.line(0, 0, 12, 5, o(k)));
    g.append(rc.line(220, 0, 208, -5, o(k))); g.append(rc.line(220, 0, 208, 5, o(k)));
  },
};

/* footprint of each drawing in its own units, to scale them all to one size */
const SIZE = {
  compass: 260, scaleRuler: 426, ruler: 360, setSquare45: 200, setSquare60: 230, protractor: 220,
  pencil: 324, mechPencil: 252, tape: 200, scroll: 350, house: 410, plan: 330, dims: 220,
};
const POOL = ['plan', 'house', 'compass', 'setSquare45', 'scroll', 'protractor', 'ruler', 'pencil',
  'setSquare60', 'tape', 'scaleRuler', 'plan', 'mechPencil', 'house', 'dims'];

/** seeded random, so the composition is the same on every visit */
function rng(seed) { let t = seed >>> 0; return () => { t += 0x6d2b79f5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

/**
 * Many small drawings on a jittered grid: close together so they read as a
 * full drafting table, with gaps left open (and thinner around the model and
 * the text) so the page never feels crowded.
 */
function scatter({ w, h, cw, ch, keep, calm, size }) {
  const r = rng(20261228), items = [];
  let k = 0;
  for (let gy = 0; gy * ch < h; gy++) {
    for (let gx = 0; gx * cw < w; gx++) {
      const cx = gx * cw + cw * (0.25 + r() * 0.5) + (gy % 2 ? cw / 2 : 0), cy = gy * ch + ch * (0.25 + r() * 0.5);
      const c = calm(cx, cy);                 // 0 = open area … 1 = keep clear
      if (r() > keep * (1 - c * 0.85)) continue;
      const tool = POOL[(k++ + Math.floor(r() * 3)) % POOL.length];
      const long = /ruler|pencil|Pencil|scroll/i.test(tool);
      const target = size * (long ? 1.35 : 1) * (0.8 + r() * 0.4);
      const sc = target / SIZE[tool];
      const layer = r() < 0.34 ? 'n' : r() < 0.6 ? 'm' : 'f';
      items.push([tool, cx - target * 0.4, cy - target * 0.25, Math.round((r() - 0.5) * 70), +sc.toFixed(3), layer]);
    }
  }
  return items;
}
const WIDE = {
  w: 1600, h: 900,
  get items() {
    return scatter({
      w: 1600, h: 900, cw: 118, ch: 100, keep: 0.8, size: 74,
      calm: (x, y) => {
        const m = ((x - 880) / 360) ** 2 + ((y - 470) / 260) ** 2;        // the model
        return m < 1 ? 1 - m * 0.55 : 0;
      },
    });
  },
};
const TALL = {
  w: 900, h: 1600,
  get items() {
    return scatter({
      w: 900, h: 1600, cw: 120, ch: 112, keep: 0.78, size: 72,
      calm: (x, y) => (y > 140 && y < 560 ? 0.9 : 0) + (((x - 450) / 420) ** 2 + ((y - 1080) / 300) ** 2 < 1 ? 0.6 : 0),
    });
  },
};

function compose(layout) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'backdrop__sheet');
  svg.setAttribute('viewBox', `0 0 ${layout.w} ${layout.h}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.innerHTML = `<defs>
      <pattern id="bw-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none"/></pattern>
      <radialGradient id="bw-grid-fade" cx="54%" cy="52%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="bw-grid-mask"><rect width="${layout.w}" height="${layout.h}" fill="url(#bw-grid-fade)"/></mask>
    </defs><rect class="backdrop__grid" width="${layout.w}" height="${layout.h}" fill="url(#bw-grid)" mask="url(#bw-grid-mask)"/>`;
  const d = makeDraw(svg);
  const groups = layout.items.map(([tool, x, y, rot, s, layer]) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `tool tool--${layer}`);
    g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${s})`);
    TOOLS[tool](d, g, s);
    svg.appendChild(g);
    return g;
  });
  return { svg, groups };
}

/**
 * Bake the finished drawing into one image: the page then composites a single
 * still picture instead of ~1,000 live vector strokes — smooth on phones.
 */
function rasterize(svg, wrap) {
  svg.querySelectorAll('.tool').forEach((g) => g.setAttribute('opacity', getComputedStyle(g).opacity));
  const gp = svg.querySelector('#bw-grid path');
  if (gp) { gp.setAttribute('stroke', 'rgba(207,186,151,0.06)'); gp.setAttribute('fill', 'none'); }
  svg.setAttribute('fill', 'none');
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', NS);
  clone.removeAttribute('class');
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
  const img = new Image();
  img.alt = ''; img.className = 'backdrop__sheet backdrop__img'; img.decoding = 'async';
  img.src = url;
  return img.decode().catch(() => {}).then(() => { wrap.appendChild(img); svg.remove(); return img; });
}

/** Pen-stroke reveal: every stroke draws in order, tool after tool. Returns its length in ms. */
function sketchIn(groups) {
  groups.forEach((g, gi) => {
    const paths = [...g.querySelectorAll('path')].filter((p) => p.getAttribute('stroke') !== 'none');
    const start = 0.1 + gi * 0.07;
    const span = 1.1;
    paths.forEach((p, pi) => {
      const len = Math.ceil(p.getTotalLength()) + 2;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      const delay = start + (pi / Math.max(1, paths.length)) * span;
      p.style.transition = `stroke-dashoffset ${Math.min(0.9, 0.25 + len / 600).toFixed(2)}s cubic-bezier(.55, 0, .35, 1) ${delay.toFixed(2)}s`;
    });
  });
  // next frame: let the strokes run
  requestAnimationFrame(() => requestAnimationFrame(() => {
    groups.forEach((g) => g.querySelectorAll('path').forEach((p) => { p.style.strokeDashoffset = '0'; }));
  }));
  return (0.1 + groups.length * 0.07 + 1.1 + 0.9) * 1000 + 300;
}

export function initBlueprintBackground() {
  if (document.getElementById('bw-backdrop')) return;
  const wrap = document.createElement('div');
  wrap.id = 'bw-backdrop';
  wrap.className = 'backdrop';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <i class="backdrop__light backdrop__light--key"></i>
    <i class="backdrop__light backdrop__light--wash"></i>
    <i class="backdrop__light backdrop__light--rim"></i>`;
  document.body.prepend(wrap);

  const tall = () => window.innerWidth / window.innerHeight < 0.9;
  const phone = () => matchMedia('(max-width: 820px)').matches;
  let mode = null, sheet = null, drawn = false, img = null;
  const build = () => {
    const m = tall() ? 'tall' : 'wide';
    if (m === mode) return;
    mode = m;
    sheet?.svg.remove(); img?.remove(); img = null;
    sheet = compose(m === 'tall' ? TALL : WIDE);
    wrap.appendChild(sheet.svg);
    if (drawn) rasterize(sheet.svg, wrap).then((i) => { img = i; });
    else sheet.groups.forEach((g) => g.classList.add('is-hidden'));
  };
  build();
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 250); });

  // draw in on the first scroll (the landing image covers the page before that),
  // or straight away on other pages / without the 3D
  const go = () => {
    if (drawn) return;
    drawn = true;
    sheet.groups.forEach((g) => g.classList.remove('is-hidden'));
    if (reduced) { rasterize(sheet.svg, wrap).then((i) => { img = i; }); return; }
    if (phone()) {
      // phones: bake first, then open the picture from the centre — one cheap layer
      rasterize(sheet.svg, wrap).then((i) => {
        img = i; i.classList.add('is-opening');
        requestAnimationFrame(() => requestAnimationFrame(() => i.classList.add('is-open')));
      });
      return;
    }
    const ms = sketchIn(sheet.groups);
    const svgNow = sheet.svg;
    setTimeout(() => { if (sheet.svg === svgNow) rasterize(svgNow, wrap).then((i) => { img = i; }); }, ms);
  };
  window.addEventListener('scroll', () => { if (window.scrollY > 40) go(); }, { passive: true });
  window.addEventListener('bw:route', (e) => { if (e.detail?.view !== 'home') go(); });
  if (document.body.dataset.route && document.body.dataset.route !== 'home') go();
  if (window.scrollY > 40) go();
  setTimeout(() => { if (document.documentElement.classList.contains('no-webgl')) go(); }, 1500);
}
