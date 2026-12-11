/**
 * 3D-anchored callouts: a dot on the object, a hairline leader and a
 * numbered card. Positions are projected every rendered frame; visibility is
 * driven by scroll progress. DOM writes are transform/opacity only.
 */
import * as THREE from 'three';
import { ANNOTATIONS } from '../../content/annotations.js';

const FADE = 0.7; // % of scroll used to fade in / out

export function createAnnotations(scene, host) {
  const v = new THREE.Vector3();
  const items = ANNOTATIONS.map((a, i) => {
    const [groupName, x, y, z] = a.anchor;
    const group = groupName === 'WORLD' ? null : scene.getObjectByName(groupName);
    const el = document.createElement('div');
    el.className = 'anno';
    el.setAttribute('aria-hidden', 'true');
    const num = String(i + 1).padStart(2, '0');
    el.innerHTML = `<i class="anno__dot"></i><i class="anno__line"></i>
      <div class="anno__card"><span class="anno__n">${num}</span><div><b>${a.title}</b><p>${a.text}</p></div></div>`;
    host.appendChild(el);
    return {
      ...a, el, group, local: new THREE.Vector3(x, y, z),
      line: el.querySelector('.anno__line'), card: el.querySelector('.anno__card'),
      shown: false, op: -1,
    };
  });

  // accessible text version of the current messages
  const live = document.createElement('div');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  host.appendChild(live);
  let liveKey = '';

  // keep cards clear of the editorial panel on desktop
  let minX = 14, lastW = 0;
  const measure = (w) => {
    lastW = w;
    const ui = document.getElementById('xp-ui');
    minX = w >= 820 && ui ? ui.getBoundingClientRect().right + 28 : 14;
  };
  let pct = 0;
  function setProgress(p) { pct = p; }

  function update(camera, w, h) {
    const mobile = w < 820;
    if (w !== lastW) measure(w);
    const k = mobile ? 0.55 : 1;
    const visibleTitles = [];
    // on phones show only the most recent message to avoid clutter
    let allowed = null;
    if (mobile) {
      const live = items.filter((it) => pct > it.from - FADE && pct < it.to + FADE);
      allowed = new Set(live.sort((a, b) => b.from - a.from).slice(0, 1));
    }
    for (const it of items) {
      let op = 0;
      if ((!allowed || allowed.has(it)) && pct > it.from - FADE && pct < it.to + FADE) {
        op = Math.min(1, (pct - (it.from - FADE)) / FADE, ((it.to + FADE) - pct) / FADE);
      }
      if (op <= 0.001) {
        if (it.shown) { it.el.style.opacity = '0'; it.el.style.visibility = 'hidden'; it.shown = false; }
        continue;
      }
      v.copy(it.local);
      if (it.group) it.group.localToWorld(v);
      v.project(camera);
      if (v.z > 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.15) {
        if (it.shown) { it.el.style.opacity = '0'; it.el.style.visibility = 'hidden'; it.shown = false; }
        continue;
      }
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      let dx = it.dx * k, dy = it.dy * k;
      // keep the card on screen
      const cw = mobile ? 150 : 230, ch = mobile ? 40 : 70, pad = 14;
      const cx = x + dx, cy = y + dy;
      if (dx >= 0 && cx + cw > w - pad) dx = -Math.abs(dx);
      if (dx < 0 && cx - cw < minX) dx = Math.abs(dx);
      if (dx >= 0 && x + dx < minX) dx = minX - x;
      if (cy - ch / 2 < pad + 70) dy = Math.abs(dy);
      if (cy + ch / 2 > h - pad - (mobile ? 0.42 * h : 0)) dy = -Math.abs(dy);
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      it.el.style.visibility = 'visible';
      it.el.style.opacity = op.toFixed(3);
      it.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      it.line.style.width = `${(len * Math.min(1, op * 1.4)).toFixed(1)}px`;
      it.line.style.transform = `rotate(${ang}rad)`;
      it.card.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) translate(${dx < 0 ? '-100%' : '0'}, -50%)`;
      it.card.classList.toggle('is-left', dx < 0);
      it.shown = true;
      if (op > 0.6) visibleTitles.push(`${it.title}: ${it.text}`);
    }
    const key = visibleTitles.join(' | ');
    if (key !== liveKey) { liveKey = key; live.textContent = key; }
  }

  return { setProgress, update };
}
