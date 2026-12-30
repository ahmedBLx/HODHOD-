/**
 * Zoom-tour callouts: while the camera is pushed in on a detail, a pin sits on
 * it with a leader line and an English label naming the layer. Anchors are
 * world points; they are projected with the live camera after each render.
 * Labels stay in English in both languages (technical captions).
 */
import * as THREE from 'three';
import { PREP_AT, PREP_LAYERS, PREP_SWEEP } from './layers/WallPreparation.js';

// the coat's leading edge as it sweeps across the back wall (same ease as the clip plane)
const edgeX = (p, at) => {
  const t = Math.max(0, Math.min(1, (p - at) / PREP_SWEEP));
  const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return Math.max(-2.7, Math.min(1.5, -3.1 + 6.2 * e - 0.12));
};

const PREP_SUB = [
  'A reinforcing mesh over the brick and the conduit chases',
  'The first coat — it levels the wall',
  'A fine coat for a glass-smooth surface',
  'Seals the plaster so the paint sits evenly',
  'The room’s finished colour',
];

export const CALLOUTS = [
  { kicker: 'Engineering', title: 'Electrical', sub: 'Conduits chased into the brick, with junction and socket boxes', at: [-0.6, 1.5, -2.235], from: 16.7, to: 21.4 },
  ...PREP_LAYERS.map((L, i) => ({
    kicker: `Wall preparation · ${i + 1}/5`, title: L.label, sub: PREP_SUB[i],
    at: (p) => [edgeX(p, PREP_AT[i]), 1.25, -2.22], from: PREP_AT[i] + 0.55, to: PREP_AT[i] + (i === 4 ? 2.5 : 1.5),
  })),
  { kicker: 'Ceiling', title: 'Gypsum ceiling', sub: 'A concealed LED cove and recessed downlights', at: [-2.4, 2.66, -0.95], from: 48.3, to: 50.5 },
  { kicker: 'Materials', title: 'Floor screed', sub: 'A level base laid over the concrete slab', at: [0.7, 0.03, 0.8], from: 53.7, to: 55.3 },
  { kicker: 'Materials', title: 'Floor tiles', sub: 'Large-format tiles, set row by row', at: [0.1, 0.06, 0.3], from: 55.8, to: 60.3 },
  { kicker: 'Materials', title: 'Wall finishes', sub: 'Fluted walnut slats, stone, the door and the window', at: [1.25, 1.6, -2.2], from: 62.9, to: 65.5 },
  { kicker: 'Furniture', title: 'Furniture', sub: 'Sectional sofa, lounge chairs and nested tables', at: [-0.45, 0.62, -1.35], from: 72.1, to: 77.3 },
  { kicker: 'Final touch', title: 'Styling', sub: 'Artwork, plants and cushions', at: [-0.6, 1.75, -2.2], from: 80.9, to: 82.9 },
];

export function createCallouts(host) {
  const root = document.createElement('div');
  root.className = 'xp-calls';
  root.setAttribute('data-no-i18n', '');
  root.setAttribute('dir', 'ltr');
  root.setAttribute('aria-live', 'polite');
  root.innerHTML = `<svg class="xp-calls__lines" aria-hidden="true"><line/></svg>` + CALLOUTS.map((c, i) => `
    <div class="xp-call" data-i="${i}">
      <i class="xp-call__dot" aria-hidden="true"></i>
      <div class="xp-call__card"><span class="xp-call__k">${c.kicker}</span><b class="xp-call__t">${c.title}</b><span class="xp-call__s">${c.sub}</span></div>
    </div>`).join('');
  host.appendChild(root);
  const els = [...root.querySelectorAll('.xp-call')];
  const line = root.querySelector('line');
  const V = new THREE.Vector3();
  let active = -1;

  function update(p, camera, w, h) {
    let idx = -1, o = 0;
    for (let i = 0; i < CALLOUTS.length; i++) {
      const c = CALLOUTS[i];
      if (p >= c.from - 0.35 && p <= c.to + 0.35) {
        idx = i;
        o = Math.min(1, (p - c.from + 0.35) / 0.5, (c.to + 0.35 - p) / 0.5);
        break;
      }
    }
    if (idx !== active) {
      if (active >= 0) els[active].classList.remove('is-on');
      active = idx;
      if (idx >= 0) els[idx].classList.add('is-on');
    }
    if (idx < 0) { root.style.opacity = '0'; return; }
    root.style.opacity = Math.max(0, o).toFixed(3);
    const el = els[idx];
    const A = CALLOUTS[idx].at;
    V.set(...(typeof A === 'function' ? A(p) : A)).project(camera);
    if (V.z > 1) { root.style.opacity = '0'; return; }
    const x = (V.x + 1) / 2 * w, y = (1 - V.y) / 2 * h;
    const card = el.lastElementChild;
    const cw = card.offsetWidth || 240, ch = card.offsetHeight || 80;
    const narrow = w < 700;
    const gap = narrow ? 34 : 64;
    // the card goes up and away from the pin, toward the side with more room
    const right = x < w * (narrow ? 0.5 : 0.62);
    let cx = right ? x + gap : x - gap - cw;
    let cy = y - gap - ch;
    if (cy < 84) cy = y + gap;
    cx = Math.max(12, Math.min(w - 12 - cw, cx));
    cy = Math.max(84, Math.min(h - 120 - ch, cy));
    el.firstElementChild.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    card.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    // leader: from the pin to the nearest corner of the card
    const ex = right ? cx : cx + cw, ey = cy < y ? cy + ch : cy;
    line.setAttribute('x1', x.toFixed(1)); line.setAttribute('y1', y.toFixed(1));
    line.setAttribute('x2', ex.toFixed(1)); line.setAttribute('y2', ey.toFixed(1));
  }

  return { update, el: root };
}
