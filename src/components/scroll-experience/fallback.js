/**
 * Static architectural presentation used when WebGL is unavailable or the
 * 3D scene fails to initialise: the seven stages as still renders of the
 * same model, in sequence.
 */
import { STAGES } from '../../content/site.js';
import { renders } from '../../utils/renders.js';

export function renderFallback() {
  document.documentElement.classList.add('no-webgl');
  const host = document.getElementById('xp-fallback');
  if (!host || host.dataset.ready) return;
  host.dataset.ready = '1';
  host.hidden = false;
  host.classList.add('container');
  const head = '';
  const btn = document.getElementById('journey-btn');
  if (btn) btn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); host.scrollIntoView({ behavior: 'smooth' }); }, true);
  const items = STAGES.map((s, i) => {
    const src = renders[`stage-${i + 1}`];
    const media = src
      ? `<img src="${src}" alt="${s.title} — stage ${s.num} of the living room transformation" loading="lazy" width="1600" height="1000">`
      : '';
    return `<article class="fb-stage" data-reveal>
      <div class="fb-stage__media">${media}</div>
      <div><p class="fb-num">${s.num} / 07</p><h3>${s.title}</h3>
      <p class="fb-line">${s.headline}</p><p class="fb-desc">${s.desc}</p></div>
    </article>`;
  }).join('');
  host.innerHTML = head + items;
  host.querySelectorAll('[data-reveal]').forEach((el) => {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } });
    io.observe(el);
  });
}
