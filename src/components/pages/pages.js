/**
 * Content pages: services detail + service finder, process timeline,
 * preparation checklist, FAQ, layer strip, home step teaser.
 */
import { gsap } from 'gsap';
import { STAGES, SERVICES_FULL, FINDER, PROCESS_STEPS, CHECKLIST, FAQ, LAYER_NAMES } from '../../content/site.js';
import { renders } from '../../utils/renders.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n2 = (i) => String(i + 1).padStart(2, '0');
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
};

function layerChips(active) {
  return `<ul class="layer-chips">${LAYER_NAMES.map((l, i) =>
    `<li class="${active.includes(i) ? 'is-on' : ''}"><b>${n2(i)}</b>${l}</li>`).join('')}</ul>`;
}

export function initPages() {
  /* ---------- home: step teaser ---------- */
  const mini = document.getElementById('steps-mini');
  if (mini) {
    mini.innerHTML = PROCESS_STEPS.map((s, i) => `<li class="lit" data-reveal><span>${n2(i)}</span><b>${s.title}</b></li>`).join('');
  }

  /* ---------- services: details ---------- */
  const full = document.getElementById('services-full');
  if (full) {
    full.innerHTML = SERVICES_FULL.map((s, i) => `
      <article class="svc lit" id="svc-${i}">
        <div class="svc__head"><span class="svc__n">${n2(i)}</span><h2>${s.title}</h2><p>${s.lede}</p></div>
        <div class="svc__cols">
          <div><p class="eyebrow">What’s included</p><ul>${s.includes.map((x) => `<li>${x}</li>`).join('')}</ul></div>
          <div><p class="eyebrow">You receive</p><ul>${s.receive.map((x) => `<li>${x}</li>`).join('')}</ul></div>
          <div><p class="eyebrow">Layers it touches</p>${layerChips(s.layers)}</div>
        </div>
      </article>`).join('');
  }

  /* ---------- services: finder ---------- */
  const opts = document.getElementById('finder-options');
  const res = document.getElementById('finder-result');
  if (opts && res) {
    opts.innerHTML = FINDER.map((f, i) => `
      <button type="button" class="choice" role="radio" aria-checked="${i === 0}" data-i="${i}">
        <b>${f.label}</b><span>${f.sub}</span></button>`).join('');
    const show = (i) => {
      const f = FINDER[i];
      opts.querySelectorAll('.choice').forEach((b, k) => b.setAttribute('aria-checked', String(k === i)));
      res.innerHTML = `<p class="finder__note">${f.note}</p>
        <p class="eyebrow">Layers involved</p>${layerChips(f.layers)}
        <p class="eyebrow">Recommended services</p>
        <ul class="finder__svcs">${f.services.map((k) => `<li><a href="#svc-${k}">${SERVICES_FULL[k].title} <span>→</span></a></li>`).join('')}</ul>
        <a class="btn btn--solid" href="#start" data-start-point="${f.key}">Plan this project <span class="arrow">↗</span></a>`;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(res.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, ease: 'power3.out' });
      }
    };
    opts.addEventListener('click', (e) => { const b = e.target.closest('.choice'); if (b) show(Number(b.dataset.i)); });
    opts.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const cur = [...opts.children].findIndex((b) => b.getAttribute('aria-checked') === 'true');
      const next = (cur + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + FINDER.length) % FINDER.length;
      show(next); opts.children[next].focus();
    });
    show(0);
  }

  /* ---------- process: timeline ---------- */
  const tlList = document.getElementById('timeline-list');
  if (tlList) {
    tlList.innerHTML = PROCESS_STEPS.map((s, i) => `
      <li class="tstep">
        <span class="tstep__dot"><b>${n2(i)}</b></span>
        <div class="tstep__card lit">
          <h2>${s.title}</h2>
          <p class="tstep__what">${s.what}</p>
          <dl>
            <div><dt>You receive</dt><dd>${s.get}</dd></div>
            <div><dt>We need from you</dt><dd>${s.need}</dd></div>
          </dl>
        </div>
      </li>`).join('');
  }

  /* ---------- process: checklist (saved per device) ---------- */
  const cl = document.getElementById('checklist');
  if (cl) {
    let done = store.get('bw-checklist-v1', []);
    const meter = document.getElementById('check-meter');
    const count = document.getElementById('check-count');
    const paint = () => {
      const k = done.length;
      meter.style.transform = `scaleX(${k / CHECKLIST.length})`;
      count.textContent = k === CHECKLIST.length ? 'All set — you’re ready to start.' : `${k} of ${CHECKLIST.length} ready`;
    };
    cl.innerHTML = CHECKLIST.map((c, i) => `
      <li><label class="check lit"><input type="checkbox" data-i="${i}" ${done.includes(i) ? 'checked' : ''}>
        <span class="check__box" aria-hidden="true"></span><span>${c}</span></label></li>`).join('');
    cl.addEventListener('change', (e) => {
      const i = Number(e.target.dataset.i);
      done = e.target.checked ? [...new Set([...done, i])] : done.filter((x) => x !== i);
      store.set('bw-checklist-v1', done);
      paint();
    });
    paint();
  }

  /* ---------- about: FAQ ---------- */
  const faq = document.getElementById('faq-list');
  if (faq) {
    faq.innerHTML = FAQ.map((f, i) => `
      <details class="faq__item lit" ${i === 0 ? 'open' : ''}>
        <summary><span>${n2(i)}</span>${esc(f.q)}<i aria-hidden="true"></i></summary>
        <p>${esc(f.a)}</p>
      </details>`).join('');
  }

  /* ---------- projects: stage strip ---------- */
  const strip = document.getElementById('stage-strip');
  if (strip) {
    strip.innerHTML = STAGES.map((s, i) => {
      const src = renders[`stage-${i + 1}`];
      return `<figure class="strip-item">${src ? `<img src="${src}" alt="Stage ${s.num}: ${s.title}" loading="lazy">` : ''}
        <figcaption><span>${s.num}</span>${s.title}</figcaption></figure>`;
    }).join('');
  }
}

/** Page-level scroll effects; created per visit so they measure visible layout. */
export function pageScrollFx(view, ScrollTrigger) {
  const triggers = [];
  if (view === 'process') {
    const fill = document.getElementById('timeline-fill');
    triggers.push(ScrollTrigger.create({
      id: 'page-timeline', trigger: '#timeline', start: 'top 70%', end: 'bottom 70%', scrub: 0.4,
      onUpdate: (st) => { fill.style.transform = `scaleY(${st.progress})`; },
    }));
    document.querySelectorAll('.tstep').forEach((el, i) => {
      triggers.push(ScrollTrigger.create({
        id: `page-tstep-${i}`, trigger: el, start: 'top 72%',
        onEnter: () => el.classList.add('is-lit'), onLeaveBack: () => el.classList.remove('is-lit'),
      }));
    });
  }
  return () => triggers.forEach((t) => t.kill());
}
