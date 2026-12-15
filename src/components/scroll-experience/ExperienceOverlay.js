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

const HANDOFF = 3.2; // % of scroll where the hero hands over to the live build

export function createOverlay() {
  const section = document.getElementById('transformation');
  const $ = (id) => document.getElementById(id);
  const list = $('xp-list'), pipe = $('xp-pipe'), art = $('xp-art');
  const img = $('hero-stack');
  if (img) img.src = renders['hero-masterpiece'] || '';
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
  let current = -1, started = null, final = null, lastP = -1;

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

  function update(pct) {
    if (Math.abs(pct - lastP) < 0.005) return;
    lastP = pct;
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

    // hero → live build handoff
    const h = Math.max(0, Math.min(1, pct / HANDOFF));
    art.style.opacity = (1 - h).toFixed(3);
    art.style.transform = `scale(${(1 + h * 0.045).toFixed(4)})`;
    art.style.visibility = h >= 1 ? 'hidden' : 'visible';
    // the live 3D fades in smoothly as the hero masterpiece dissolves
    document.documentElement.style.setProperty('--scene-o', Math.min(1, h * 1.25).toFixed(3));
    const s = pct > HANDOFF * 0.55;
    if (s !== started) { started = s; section.classList.toggle('is-started', s); }
    const fn = pct > 95.2;
    if (fn !== final) { final = fn; section.classList.toggle('is-final', fn); }
  }

  setStage(0);
  update(0);
  return { update, onJump: (fn) => { jump = fn; } };
}
