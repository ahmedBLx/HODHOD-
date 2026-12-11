/**
 * Project planner — six short steps that end in a clear, copyable brief.
 * Draft answers are kept on this device so a visitor can come back later.
 */
import { gsap } from 'gsap';
import { PLANNER, FINDER, LAYER_NAMES, FORM_CONFIG } from '../../content/site.js';

const KEY = 'bw-planner-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n2 = (i) => String(i + 1).padStart(2, '0');
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* unavailable */ } };

const fresh = () => ({
  step: 0, type: '', size: 120, start: '', layers: [], visual: true, custom: false,
  style: '', keep: '', timing: '', budget: 'Prefer to discuss', location: '',
  name: '', phone: '', email: '', notes: '',
});

const STEPS = ['Your space', 'Starting point', 'Scope', 'Style', 'Timing', 'Contact & brief'];

export function initPlanner() {
  const form = document.getElementById('planner');
  if (!form) return;
  const body = document.getElementById('planner-body');
  const stepsEl = document.getElementById('planner-steps');
  const layersEl = document.getElementById('planner-layers');
  const bar = document.getElementById('planner-bar');
  const back = document.getElementById('planner-back');
  const next = document.getElementById('planner-next');
  const status = document.getElementById('planner-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let s = { ...fresh(), ...(load() || {}) };
  let sent = false;

  // the service finder can pre-select a starting point
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-start-point]');
    if (!a) return;
    const f = FINDER.find((x) => x.key === a.dataset.startPoint);
    if (f) { s.start = f.key; s.layers = [...f.layers]; s.step = Math.max(s.step, 2); persist(); render(); }
  }, true);

  function persist() { save(s); }

  const choice = (name, value, label, sub = '', extra = '') =>
    `<button type="button" class="choice" role="radio" aria-checked="${s[name] === value}" data-set="${name}" data-val="${esc(value)}" ${extra}>
      <b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;

  const field = (id, label, type, val, attrs = '') =>
    `<div class="field"><label for="pl-${id}">${label}</label>
      ${type === 'textarea'
        ? `<textarea id="pl-${id}" data-bind="${id}" rows="3" ${attrs}>${esc(val)}</textarea>`
        : `<input id="pl-${id}" data-bind="${id}" type="${type}" value="${esc(val)}" ${attrs}>`}
      <span class="field__err" aria-live="polite"></span></div>`;

  function view() {
    switch (s.step) {
      case 0: return `
        <h2 class="planner__q">What kind of space is it?</h2>
        <div class="choice-row" role="radiogroup" aria-label="Space type">${PLANNER.types.map((t) => choice('type', t, t)).join('')}</div>
        <div class="range">
          <label for="pl-size">Approximate size <output id="pl-size-out">${s.size} m²</output></label>
          <input id="pl-size" type="range" min="20" max="1000" step="5" value="${s.size}" data-bind="size">
          <div class="range__scale" aria-hidden="true"><span>20 m²</span><span>1000 m²</span></div>
        </div>`;
      case 1: return `
        <h2 class="planner__q">Where is the space today?</h2>
        <p class="planner__hint">This decides which of the seven layers your project needs.</p>
        <div class="choice-grid" role="radiogroup" aria-label="Starting point">${FINDER.map((f) => choice('start', f.key, f.label, f.sub)).join('')}</div>
        ${s.start ? `<p class="planner__note">${FINDER.find((f) => f.key === s.start).note}</p>` : ''}`;
      case 2: return `
        <h2 class="planner__q">Which layers should we take care of?</h2>
        <p class="planner__hint">Pre-selected from your starting point — adjust freely.</p>
        <div class="toggle-grid">${LAYER_NAMES.map((l, i) => `
          <label class="toggle"><input type="checkbox" data-layer="${i}" ${s.layers.includes(i) ? 'checked' : ''}>
            <span class="toggle__box" aria-hidden="true"></span><b>${n2(i)}</b>${l}</label>`).join('')}</div>
        <div class="toggle-grid toggle-grid--extra">
          <label class="toggle"><input type="checkbox" data-flag="visual" ${s.visual ? 'checked' : ''}><span class="toggle__box" aria-hidden="true"></span>3D visualization before work starts</label>
          <label class="toggle"><input type="checkbox" data-flag="custom" ${s.custom ? 'checked' : ''}><span class="toggle__box" aria-hidden="true"></span>Custom furniture / joinery</label>
        </div>`;
      case 3: return `
        <h2 class="planner__q">Which mood feels like home?</h2>
        <div class="style-grid" role="radiogroup" aria-label="Style">${PLANNER.styles.map((st) => `
          <button type="button" class="style-card" role="radio" aria-checked="${s.style === st.name}" data-set="style" data-val="${st.name}">
            <span class="style-card__sw">${st.colors.map((c) => `<i style="background:${c}"></i>`).join('')}</span><b>${st.name}</b></button>`).join('')}</div>
        ${field('keep', 'Anything to keep? (furniture, art, finishes)', 'textarea', s.keep, 'maxlength="400"')}`;
      case 4: return `
        <h2 class="planner__q">When, where and roughly how much?</h2>
        <p class="planner__label">Start</p>
        <div class="choice-row" role="radiogroup" aria-label="Timing">${PLANNER.timing.map((t) => choice('timing', t, t)).join('')}</div>
        <p class="planner__label">Budget level</p>
        <div class="choice-row" role="radiogroup" aria-label="Budget">${PLANNER.budget.map((t) => choice('budget', t, t)).join('')}</div>
        ${field('location', 'Project location (city / area)', 'text', s.location, 'autocomplete="address-level2" maxlength="80"')}`;
      default: return `
        <h2 class="planner__q">Where should we send your brief?</h2>
        <div class="form__row">
          ${field('name', 'Full name', 'text', s.name, 'autocomplete="name" maxlength="80"')}
          ${field('phone', 'Phone / WhatsApp', 'tel', s.phone, 'autocomplete="tel" inputmode="tel" maxlength="24"')}
        </div>
        ${field('email', 'Email (optional)', 'email', s.email, 'autocomplete="email" maxlength="120"')}
        ${field('notes', 'Anything else we should know?', 'textarea', s.notes, 'maxlength="600"')}
        <div class="brief" id="brief">${briefHTML()}</div>
        <button type="button" class="btn btn--ghost brief__copy" id="brief-copy">Copy brief</button>`;
    }
  }

  function briefLines() {
    const start = FINDER.find((f) => f.key === s.start);
    return [
      ['Space', [s.type, `${s.size} m²`, s.location].filter(Boolean).join(' · ')],
      ['Starting point', start ? start.label : '—'],
      ['Layers', s.layers.length ? s.layers.sort((a, b) => a - b).map((i) => LAYER_NAMES[i]).join(', ') : '—'],
      ['Extras', [s.visual && '3D visualization', s.custom && 'Custom furniture'].filter(Boolean).join(', ') || '—'],
      ['Mood', s.style || '—'],
      ['Keep', s.keep || '—'],
      ['Timing', s.timing || '—'],
      ['Budget', s.budget || '—'],
    ];
  }
  function briefHTML() {
    return `<p class="eyebrow">Your project brief</p><dl>${briefLines().map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  }
  function briefText() {
    const lines = briefLines().map(([k, v]) => `${k}: ${v}`);
    if (s.name) lines.unshift(`Name: ${s.name}${s.phone ? ` · ${s.phone}` : ''}${s.email ? ` · ${s.email}` : ''}`);
    if (s.notes) lines.push(`Notes: ${s.notes}`);
    return `BEYOND WALLS — PROJECT BRIEF\n${lines.join('\n')}`;
  }

  function validate() {
    const err = (id, msg) => {
      const el = body.querySelector(`#pl-${id}`);
      if (!el) return;
      const f = el.closest('.field');
      f.classList.toggle('has-error', !!msg);
      f.querySelector('.field__err').textContent = msg || '';
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    let msg = '';
    if (s.step === 0 && !s.type) msg = 'Choose the type of space to continue.';
    if (s.step === 1 && !s.start) msg = 'Choose where your space is today.';
    if (s.step === 2 && !s.layers.length) msg = 'Select at least one layer.';
    if (s.step === 4 && !s.timing) msg = 'Choose when you’d like to start.';
    if (s.step === 5) {
      const n = s.name.trim().length >= 2 ? '' : 'Please enter your name.';
      const digits = (s.phone.match(/\d/g) || []).length;
      const p = /^[+()\d\s-]{7,24}$/.test(s.phone.trim()) && digits >= 7 ? '' : 'Please enter a valid phone / WhatsApp number.';
      const em = !s.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email) ? '' : 'That email doesn’t look right.';
      err('name', n); err('phone', p); err('email', em);
      if (n || p || em) msg = 'Please check the highlighted fields.';
    }
    status.className = 'form__status' + (msg ? ' is-err' : '');
    status.textContent = msg;
    return !msg;
  }

  function sideUI() {
    stepsEl.innerHTML = STEPS.map((t, i) => `<li class="${i === s.step ? 'is-current' : i < s.step ? 'is-done' : ''}">
      <button type="button" data-go="${i}" ${i > s.step ? 'disabled' : ''}><span>${n2(i)}</span>${t}</button></li>`).join('');
    layersEl.innerHTML = LAYER_NAMES.map((l, i) => `<li class="${s.layers.includes(i) ? 'is-on' : ''}"><b>${n2(i)}</b>${l}</li>`).join('');
    bar.style.transform = `scaleX(${(s.step + 1) / STEPS.length})`;
    back.style.visibility = s.step === 0 ? 'hidden' : 'visible';
    next.querySelector('span').textContent = s.step === STEPS.length - 1 ? (sent ? 'Sent ✓' : 'Send brief') : 'Continue';
  }

  function render(animate = false) {
    body.innerHTML = view();
    sideUI();
    if (animate && !reduced) gsap.fromTo(body.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'power3.out' });
  }

  body.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-set]');
    if (b) {
      s[b.dataset.set] = b.dataset.val;
      if (b.dataset.set === 'start') s.layers = [...FINDER.find((f) => f.key === s.start).layers];
      persist(); render(); status.textContent = '';
      body.querySelector(`[data-set="${b.dataset.set}"][data-val="${CSS.escape(b.dataset.val)}"]`)?.focus();
      return;
    }
    if (e.target.id === 'brief-copy') {
      try { await navigator.clipboard.writeText(briefText()); status.className = 'form__status is-ok'; status.textContent = 'Brief copied — paste it anywhere.'; }
      catch (err) { status.className = 'form__status is-err'; status.textContent = 'Copy isn’t available here — select the brief text instead.'; }
    }
  });
  body.addEventListener('input', (e) => {
    const k = e.target.dataset.bind;
    if (k) {
      s[k] = k === 'size' ? Number(e.target.value) : e.target.value;
      if (k === 'size') body.querySelector('#pl-size-out').textContent = `${s.size} m²`;
      persist();
      const brief = body.querySelector('#brief');
      if (brief) brief.innerHTML = briefHTML();
    }
  });
  body.addEventListener('change', (e) => {
    if (e.target.dataset.layer !== undefined) {
      const i = Number(e.target.dataset.layer);
      s.layers = e.target.checked ? [...new Set([...s.layers, i])] : s.layers.filter((x) => x !== i);
      persist(); sideUI();
    }
    if (e.target.dataset.flag) { s[e.target.dataset.flag] = e.target.checked; persist(); }
  });
  stepsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b && !b.disabled) { s.step = Number(b.dataset.go); persist(); render(true); }
  });
  back.addEventListener('click', () => { if (s.step > 0) { s.step--; persist(); render(true); status.textContent = ''; } });
  next.addEventListener('click', async () => {
    if (!validate()) return;
    if (s.step < STEPS.length - 1) { s.step++; persist(); render(true); window.scrollTo({ top: form.getBoundingClientRect().top + scrollY - 100, behavior: reduced ? 'auto' : 'smooth' }); return; }
    // submit
    next.disabled = true;
    next.querySelector('span').textContent = 'Sending…';
    try {
      if (FORM_CONFIG.endpoint) {
        const r = await fetch(FORM_CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...s, brief: briefText() }) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        status.textContent = 'Thank you — your brief has been sent. We’ll be in touch shortly.';
      } else {
        await new Promise((r) => setTimeout(r, 600));
        console.info('[Beyond Walls] Brief (demo mode — set FORM_CONFIG.endpoint to receive it):\n' + briefText());
        status.textContent = 'Your brief is complete. (Demo mode: connect a form endpoint to receive briefs. You can copy it above.)';
      }
      status.className = 'form__status is-ok';
      sent = true;
    } catch (err) {
      status.className = 'form__status is-err';
      status.textContent = 'Something went wrong sending your brief. Please try again, or copy it and send it to us.';
    } finally {
      next.disabled = false;
      sideUI();
    }
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  render();
}
