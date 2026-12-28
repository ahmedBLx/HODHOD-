/**
 * Home transformation UI (matches the reference identity):
 *  - left: hero intro → swaps to a stage caption once the build starts
 *  - centre: cinematic full-bleed exploded hero render that hands over to the live 3D
 *  - right: vertical list of the 7 stages with progressive golden spine
 *  - bottom: horizontal pipeline with labels and a luminous filling line
 * Built once; update(pct) touches only what changed.
 */
import { STAGES, STAGE_LIST } from '../../content/site.js';
import { renders } from '../../utils/renders.js';
import { stackRect, POSTER, heroCalibration, finaleFocus } from '../../three-scene/framing.js';


export function createOverlay() {
  const section = document.getElementById('transformation');
  const $ = (id) => document.getElementById(id);
  const list = $('xp-list'), pipe = $('xp-pipe'), art = $('xp-art');

  // finale: once the camera has settled on the photograph's exact viewpoint,
  // the 3D hands over to the photograph itself (a quick cross-fade in place)
  let finale = null;
  if (art && renders['finale']) {
    finale = document.createElement('img');
    finale.className = 'xp__finale'; finale.alt = ''; finale.decoding = 'async';
    finale.src = renders['finale'];
    art.after(finale);
  }
  let lastF = -1;
  const FINALE_AT = 93.5, FINALE_LEN = 1.6; // build %: camera is in place from 91
  function setFinale(pct) {
    if (!finale) return;
    const x = Math.max(0, Math.min(1, (pct - FINALE_AT) / FINALE_LEN));
    const e = x * x * (3 - 2 * x);
    // portrait: once the photo has taken over, the rest of the scroll pans across the room
    const portrait = innerWidth < innerHeight;
    const x0 = finaleFocus(innerWidth / innerHeight);
    const t = portrait ? Math.max(0, Math.min(1, (pct - FINALE_AT - FINALE_LEN) / (99.4 - FINALE_AT - FINALE_LEN))) : 0;
    const pan = x0 + (0.9 - x0) * (t * t * (3 - 2 * t));
    const key = e * 1000 + pan;
    if (Math.abs(key - lastF) < 0.002) return;
    lastF = key;
    finale.style.opacity = e.toFixed(3);
    finale.style.visibility = e > 0.002 ? 'visible' : 'hidden';
    finale.style.objectPosition = `${(pan * 100).toFixed(2)}% 50%`;
  }
  const img = $('hero-stack');
  if (img) img.src = renders['hero-stack'] || renders['hero-masterpiece'] || '';

  // Place the landing image with the same camera math as the live 3D, so the
  // model in the picture covers the live model exactly on every screen size.
  const posterRect = stackRect(POSTER.w, POSTER.h);
  function placePoster() {
    if (!img || !img.naturalWidth) return;
    const cal = heroCalibration(img.naturalWidth, img.naturalHeight);
    if (!cal) { img.removeAttribute('style'); img.classList.remove('is-placed'); return; } // unknown image: cover fit
    const w = window.innerWidth, h = window.innerHeight;
    const r = stackRect(w, h);
    const k = ((r.x1 - r.x0) / (posterRect.x1 - posterRect.x0) + (r.y1 - r.y0) / (posterRect.y1 - posterRect.y0)) / 2;
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
    const L = cx - ((posterRect.x0 + posterRect.x1) / 2) * k; // screen x of render px 0
    const T = cy - ((posterRect.y0 + posterRect.y1) / 2) * k;
    const f = k / cal.s;                                      // screen px per image px
    Object.assign(img.style, {
      position: 'absolute', maxWidth: 'none', objectFit: 'fill',
      width: `${img.naturalWidth * f}px`, height: `${img.naturalHeight * f}px`,
      left: `${L - cal.ox * f}px`, top: `${T - cal.oy * f}px`,
    });
    img.classList.add('is-placed');
    if (art) art.style.transformOrigin = `${cx}px ${cy}px`;
  }
  if (img) { img.addEventListener('load', placePoster); if (img.complete) placePoster(); }
  let placeRaf = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(placeRaf); placeRaf = requestAnimationFrame(placePoster); });
  let jump = null;

  list.innerHTML = `<span class="xp__list-track" aria-hidden="true"><i id="list-fill"></i></span>` +
    STAGE_LIST.map((s, i) => `
      <li><button type="button" class="stage" data-i="${i}" aria-label="Stage ${i + 1}: ${s.title}">
        <span class="stage__n"><svg class="stage__ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5" pathLength="100"/></svg><i>${String(i + 1).padStart(2, '0')}</i></span>
        <span class="stage__t"><b>${s.title}</b><small>${s.sub}</small></span>
      </button></li>`).join('');
  pipe.innerHTML = `<div class="pipe__track"><span class="pipe__fill" id="pipe-fill"></span></div>
    <ol>${STAGE_LIST.map((s, i) => `<li><button type="button" class="pipe__pt" data-i="${i}" aria-label="Go to ${s.title}"><i></i><span>${s.short}</span></button></li>`).join('')}</ol>`;
  const items = [...list.querySelectorAll('.stage')];
  const pts = [...pipe.querySelectorAll('.pipe__pt')];
  const fill = $('pipe-fill');
  const listFill = $('list-fill');
  [list, pipe].forEach((el) => el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b && jump) jump(Number(b.dataset.i));
  }));

  const cap = { num: $('cap-num'), mark: $('cap-mark'), title: $('cap-title'), head: $('cap-head'), desc: $('cap-desc') };
  const rings = items.map((b) => b.querySelector('.stage__ring circle'));
  let current = -1, started = null, final = null, lastP = -1, lastS = -1;

  function setStage(i) {
    current = i;
    items.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.classList.toggle('is-done', k < i); });
    pts.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.classList.toggle('is-done', k < i); });
    items.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    cap.num.textContent = String(i + 1).padStart(2, '0');
    if (cap.mark) cap.mark.textContent = String(i + 1).padStart(2, '0');
    rings.forEach((c, k) => { if (c) c.style.strokeDashoffset = k < i ? '0' : '100'; });
    cap.title.textContent = STAGE_LIST[i].title;
    cap.head.textContent = STAGES[i].headline;
    cap.desc.textContent = STAGES[i].desc;
    section.querySelector('.xp__caption').classList.remove('swap');
    void section.offsetWidth; // restart the caption fade
    section.querySelector('.xp__caption').classList.add('swap');
  }

  /**
   * pct = build progress (0..100) for the UI; sc = raw scroll percent.
   * Landing (sc = 0) shows the photoreal render, pixel-matched to the live
   * 3D stack; the first scroll dissolves it into the live model (see
   * handoff), then the model takes itself apart and is rebuilt.
   */
  function update(pct, sc = pct) {
    if (Math.abs(pct - lastP) < 0.005 && Math.abs(sc - lastS) < 0.005) return;
    lastP = pct; lastS = sc;
    setFinale(pct);
    let i = STAGES.findIndex((s) => pct < s.end);
    if (i < 0) i = STAGES.length - 1;
    if (i !== current) setStage(i);

    // pipeline & vertical spine fill
    const st = STAGES[i];
    const local = Math.max(0, Math.min(1, (pct - st.start) / (st.end - st.start)));
    const f = i >= 6 ? 1 : (i + local) / 6;
    fill.style.transform = `scaleX(${f.toFixed(4)})`;
    if (listFill) listFill.style.transform = `scaleY(${f.toFixed(4)})`;
    // progress ring on the active stage = how far through this layer you are
    if (rings[i]) rings[i].style.strokeDashoffset = (100 - local * 100).toFixed(2);

    const s = sc > 0.9; // the intro leaves while the image dissolves
    if (s !== started) { started = s; section.classList.toggle('is-started', s); }
    const fn = pct > 88;
    if (fn !== final) { final = fn; section.classList.toggle('is-final', fn); }
  }

  /** 3D ready: the live stack waits, pixel-matched, under the landing image. */
  let live = false, lastH = -1;
  function setLive() {
    live = true;
    section.classList.add('is-live');
    document.documentElement.style.setProperty('--scene-o', '1');
    handoff(Math.max(0, lastS), true);
  }

  /**
   * Scroll-driven hand-over (sc = scroll %). The landing image dissolves into
   * the live model, which sits in exactly the same pose underneath, while the
   * intro text steps away — one continuous move, no cut.
   */
  const HANDOFF_START = 0.15;
  let HANDOFF_AT = 1.8;
  function handoff(sc, force = false) {
    if (!live || !art) return;
    const h = Math.max(0, Math.min(1, (sc - HANDOFF_START) / (HANDOFF_AT - HANDOFF_START)));
    if (!force && Math.abs(h - lastH) < 0.002) return;
    lastH = h;
    const e = h * h * (3 - 2 * h); // smoothstep
    art.style.opacity = (1 - e).toFixed(3);
    art.style.transform = `scale(${(1 + 0.1 * e).toFixed(4)})`; // the picture pushes in as it dissolves
    art.style.visibility = e > 0.995 ? 'hidden' : 'visible';
  }

  setStage(0);
  update(0, 0);
  return { update, setLive, handoff, setHandoffAt: (v) => { HANDOFF_AT = v; }, onJump: (fn) => { jump = fn; } };
}
