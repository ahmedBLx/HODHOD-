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
  // the 3D hands over to the photograph itself (a quick cross-fade in place);
  // then the photo draws back from full screen into a frame on a dark gallery wall
  let finale = null;
  const gallery = $('xp-gallery'), slot = $('gal-slot'), galUi = $('gal-ui');
  if (art && renders['finale']) {
    finale = document.createElement('img');
    finale.className = 'xp__finale'; finale.alt = 'The finished living room — concept study'; finale.decoding = 'async';
    finale.src = renders['finale'];
    (gallery || art).after(finale);
  }
  // hydrate unified finale mood board ultra-HD WebP visuals
  section?.querySelectorAll('img[data-mb]').forEach((el) => {
    const src = renders[el.dataset.mb];
    if (src) el.src = src;
  });
  const palEl = $('gal-palette');
  if (palEl && renders['tex-travertine']) {
    palEl.style.setProperty('--dot-stone', `url(${renders['tex-travertine']})`);
  }
  const canvasEl = document.getElementById('scene-canvas');
  const xpSection = slot ? slot.closest('.xp') : null;
  let lastF = -1, rect = null;
  const FINALE_AT = 93.5, FINALE_LEN = 1.6; // build %: camera is in place from 91
  const FRAME_AT = FINALE_AT + FINALE_LEN, FRAME_END = 98.4;
  addEventListener('resize', () => { rect = null; lastF = -1; });
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ss = (v) => v * v * (3 - 2 * v);
  function setFinale(pct) {
    if (!finale) return;
    const e = ss(clamp((pct - FINALE_AT) / FINALE_LEN));
    const t = ss(clamp((pct - FRAME_AT) / (FRAME_END - FRAME_AT)));
    const key = Math.round(e * 1000) * 2000 + Math.round(t * 1000);
    if (key === lastF) return;
    lastF = key;
    finale.style.opacity = e.toFixed(3);
    finale.style.visibility = e > 0.002 ? 'visible' : 'hidden';
    // the model sits under the photo: hide it once the photo is fully in
    if (canvasEl) canvasEl.style.opacity = e > 0.995 ? '0' : '';
    if (!slot) return;
    const box = finale.parentElement, w = box.clientWidth, h = box.clientHeight;
    if (!rect) {
      const b = box.getBoundingClientRect(), r = slot.getBoundingClientRect();
      rect = { l: r.left - b.left, t: r.top - b.top, w: r.width, h: r.height };
      gallery.style.setProperty('--sb', `${(rect.t + rect.h).toFixed(0)}px`);
      gallery.style.setProperty('--st', `${rect.t.toFixed(0)}px`);
      galUi.style.setProperty('--sb', `${(rect.t + rect.h).toFixed(0)}px`);
      galUi.style.setProperty('--st', `${rect.t.toFixed(0)}px`);
      galUi.style.setProperty('--sw', `${rect.w.toFixed(0)}px`);
      galUi.style.setProperty('--sl', `${rect.l.toFixed(0)}px`);
      finale.style.left = `${rect.l}px`; finale.style.top = `${rect.t}px`;
      finale.style.width = `${rect.w}px`; finale.style.height = `${rect.h}px`;
    }
    // t = 0: exactly the full-screen `cover` crop the 3D was matched to
    const S0 = Math.max(w / rect.w, h / rect.h);
    const W0 = rect.w * S0, f = finaleFocus(w / h);
    const tx0 = w / 2 + (W0 - w) * (0.5 - f) - (rect.l + rect.w / 2);
    const ty0 = h / 2 - (rect.t + rect.h / 2);
    const sc = S0 + (1 - S0) * t;
    finale.style.transform = `translate3d(${(tx0 * (1 - t)).toFixed(1)}px,${(ty0 * (1 - t)).toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
    finale.style.borderRadius = `${((w < h ? 12 : 14) * t / sc).toFixed(2)}px`;
    const go = ss(clamp(t / 0.55));
    gallery.style.opacity = go.toFixed(3);
    // phones: when the address bar hides, the screen is taller than the pinned frame —
    // the strip below it takes the gallery wall's colour so nothing shows through
    if (xpSection) xpSection.style.setProperty('--gal-o', (e > 0.995 ? Math.max(go, 1) : go).toFixed(3));
    gallery.style.visibility = t > 0.001 ? 'visible' : 'hidden';
    slot.style.opacity = ss(clamp((t - 0.6) / 0.4)).toFixed(3);
    galUi.classList.toggle('is-on', t > 0.82);
  }
  const img = $('hero-stack');
  const mobSource = $('hero-stack-mobile');
  if (mobSource && renders['hero-stack-mobile']) mobSource.srcset = renders['hero-stack-mobile'];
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
