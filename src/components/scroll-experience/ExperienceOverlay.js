/**
 * Editorial overlay for the transformation: stage counter, rail (progress
 * indicator), layer information, wall-section detail and the final CTA.
 * Updated from the GSAP timeline's onUpdate — only touches the DOM when a
 * value actually changes.
 */
import { gsap } from 'gsap';
import { WALL_SECTION } from '../../content/site.js';

export function createOverlay(section, stages, { onJump } = {}) {
  const $ = (id) => document.getElementById(id);
  const rail = $('xp-rail');
  const stageEl = $('xp-stage');
  const els = { num: $('xp-num'), title: $('xp-title'), headline: $('xp-headline'), desc: $('xp-desc'), tags: $('xp-tags'), current: $('xp-current') };
  const pipe = $('pipeline');
  const detailList = $('xp-detail-list');

  // rail
  const fill = document.createElement('span');
  fill.className = 'xp__rail-fill';
  rail.appendChild(fill);
  const buttons = stages.map((s, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `${s.num}<span>${s.title}</span>`;
    b.setAttribute('aria-label', `Go to stage ${s.num}: ${s.title}`);
    b.addEventListener('click', () => onJump && onJump(i));
    li.appendChild(b);
    rail.appendChild(li);
    return b;
  });

  // bottom pipeline: node + name (revealed when reached) + connector filling with progress
  pipe.innerHTML = `<span class="pipeline__glow" aria-hidden="true"></span>` + stages.map((s, i) => `
    <div class="pipe" data-i="${i}">
      <button type="button" class="pipe__node" aria-label="Stage ${s.num}: ${s.title}"><b>${s.num}</b></button>
      <span class="pipe__name">${s.title}</span>
      ${i < stages.length - 1 ? '<span class="pipe__link"><i></i></span>' : ''}
    </div>`).join('');
  const pipes = [...pipe.querySelectorAll('.pipe')];
  const links = pipes.map((p) => p.querySelector('.pipe__link i'));
  pipes.forEach((p, i) => p.querySelector('.pipe__node').addEventListener('click', () => onJump && onJump(i)));

  // wall section detail
  const detailItems = WALL_SECTION.map((w, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<b>${i + 1}</b><i style="background:${w.swatch}"></i>${w.label}`;
    detailList.appendChild(li);
    return li;
  });

  const fillText = (s) => {
    els.num.textContent = s.num;
    els.title.textContent = s.title;
    els.headline.textContent = s.headline;
    els.desc.textContent = s.desc;
    els.tags.innerHTML = s.tags.map((t) => `<li>${t}</li>`).join('');
    els.current.textContent = s.num;
  };
  fillText(stages[0]);

  let current = 0, detailIdx = -1, final = false, showDetail = false, lastP = -1;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setStage(i) {
    current = i;
    pipes.forEach((p, k) => {
      p.classList.toggle('is-active', k === i);
      p.classList.toggle('is-done', k < i);
      const n = p.querySelector('.pipe__node');
      if (k === i) n.setAttribute('aria-current', 'step'); else n.removeAttribute('aria-current');
    });
    buttons.forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      b.classList.toggle('is-done', k < i);
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if (reduced) { fillText(stages[i]); return; }
    // swap text immediately (never left stale on fast jumps), then fade it in
    gsap.killTweensOf(stageEl);
    fillText(stages[i]);
    gsap.fromTo(stageEl, { autoAlpha: 0.15, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' });
  }
  buttons[0].classList.add('is-active');
  pipes[0].classList.add('is-active');

  const vertical = () => !matchMedia('(max-width: 820px)').matches;

  function update(pct) {
    if (Math.abs(pct - lastP) < 0.01) return;
    lastP = pct;
    let i = stages.findIndex((s) => pct < s.end);
    if (i < 0) i = stages.length - 1;
    if (i !== current) setStage(i);

    links.forEach((l, k) => {
      if (!l) return;
      const st = stages[k];
      const local = Math.max(0, Math.min(1, (pct - st.start) / (st.end - st.start)));
      l.style.transform = `scaleX(${local.toFixed(4)})`;
    });
    const railF = Math.min(1, pct / stages[stages.length - 1].start);
    fill.style.transform = vertical() ? `scaleY(${railF})` : `scaleX(${railF})`;

    const sd = pct > 25.6 && pct < 39.2;
    if (sd !== showDetail) { showDetail = sd; section.classList.toggle('show-detail', sd); }
    if (sd) {
      let d = pct < 26.4 ? 0 : pct < 27.4 ? 1 : Math.min(6, 2 + Math.floor((pct - 27.4) / 1.25));
      if (d !== detailIdx) {
        detailIdx = d;
        detailItems.forEach((li, k) => { li.classList.toggle('is-on', k <= d); li.classList.toggle('is-current', k === d); });
      }
    }
    const fn = pct > 95.2;
    if (fn !== final) { final = fn; section.classList.toggle('is-final', fn); }
  }

  return { update };
}
