/**
 * Scroll controller: lazy-loads the 3D scene, builds one GSAP timeline
 * (0..100 = % of the transformation) bound to the section with a scrubbed
 * ScrollTrigger (reversible, no autoplay).
 * Rendering is on demand: a frame is drawn only when the timeline, the
 * viewport or the route changed — the GPU is idle when nothing moves.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STAGES } from '../../content/site.js';
import { detectQuality } from '../../utils/quality.js';
import { scrollToY } from '../../utils/scroll.js';

export async function initExperience({ overlay, onProgress }) {
  const section = document.getElementById('transformation');
  const canvas = document.getElementById('scene-canvas');
  const quality = detectQuality();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { createSceneCanvas } = await import('../../three-scene/SceneCanvas.js');
  const exp = await createSceneCanvas({ canvas, quality, reducedMotion: reduced, onProgress });
  const { createCallouts } = await import('../../three-scene/Callouts.js');
  const callouts = createCallouts(section.querySelector('.xp__sticky'));
  let buildP = 0;

  let dirty = 3; // frames to draw
  const touch = (n = 2) => { dirty = Math.max(dirty, n); };

  // phones: the address bar showing/hiding changes only the height — the canvas is
  // sized to the large viewport, so that must not rebuild buffers or re-measure the page
  let lastW = 0, lastH = 0;
  const size = () => {
    const w = window.innerWidth;
    let h = window.innerHeight;
    if (quality.mobile && w === lastW) { if (h <= lastH) return false; }
    lastW = w; lastH = h;
    exp.resize(w, h); touch();
    return true;
  };
  size();
  let rT;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      const wChanged = window.innerWidth !== lastW;
      if (size() && (!quality.mobile || wChanged)) ScrollTrigger.refresh();
    }, 150);
  });

  // Two timelines driven by one smoothed scroll value s (0..100):
  //  · build  — the construction (0..100 of its own scale)
  //  · camera — one fixed angle, only distance/target change (s scale)
  // s 0..HANDOFF: the landing image dissolves into the live blueprint;
  // s HANDOFF..100: the model is built layer by layer into the same composition.
  const { HANDOFF, REWIND, buildToScroll } = await import('../../three-scene/CameraRig.js');
  overlay.setHandoffAt(HANDOFF);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  exp.buildTimeline(tl);
  const ctl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  exp.buildCameraTimeline(ctl);

  const state = { s: 0 };
  const apply = () => {
    const s = state.s;
    // 0..HANDOFF: the landing image dissolves into the live blueprint;
    // from there every bit of scroll builds the model, layer by layer
    const p = s < REWIND ? 0 : (s - REWIND) / (100 - REWIND);
    tl.progress(Math.min(1, Math.max(0, p)));
    ctl.progress(s / 100);
    buildP = s < REWIND ? 0 : p * 100;
    overlay.update(buildP, s);
    overlay.handoff(s);
    touch();
  };
  apply();

  const trigger = ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => {
      gsap.to(state, { s: self.progress * 100, duration: reduced ? 0 : 0.75, ease: 'power3.out', overwrite: true, onUpdate: apply });
    },
  });
  const scrollToS = (sv) => scrollToY(trigger.start + (trigger.end - trigger.start) * (sv / 100));
  overlay.onJump((i) => scrollToS(buildToScroll(i === 0 ? 2.5 : STAGES[i].start + 1.5)));
  document.getElementById('journey-btn')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); scrollToS(buildToScroll(2.5)); }, true);

  let visible = true;
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: (self) => { visible = self.isActive; canvas.style.visibility = visible ? 'visible' : 'hidden'; touch(); },
  });
  // the canvas is fixed to the viewport: once the pinned section releases, carry
  // it up with the page so the finished room leaves together with its section
  ScrollTrigger.create({
    trigger: section, start: 'bottom bottom', end: 'bottom top',
    onUpdate: (self) => { canvas.style.transform = self.progress > 0 ? `translate3d(0, ${(-self.progress * window.innerHeight).toFixed(1)}px, 0)` : ''; },
    onLeaveBack: () => { canvas.style.transform = ''; },
  });

  window.addEventListener('bw:refreshed', (e) => {
    if (e.detail.view !== 'home') return;
    gsap.killTweensOf(state);
    state.s = trigger.progress * 100;
    apply();
    touch(3);
  });

  // render on demand: light frames while moving, one sharp frame when settled
  let idleTimer = 0, sharpFrame = false;
  const settle = () => { exp.settled(); touch(1); if (exp.setDetail('still')) sharpFrame = true; };
  const tick = () => {
    if (!dirty || !visible || document.hidden || document.body.dataset.route !== 'home') return;
    dirty--;
    if (!sharpFrame) exp.setDetail('motion');
    sharpFrame = false;
    exp.render(0);
    callouts.update(buildP, exp.camera, window.innerWidth, lastH || window.innerHeight);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(settle, 220);
  };
  gsap.ticker.add(tick);
  exp.render(0);
  canvas.classList.add('is-ready');
  overlay.setLive();

  if (quality.capture) {
    window.__bw = {
      // p = build percent (0..100); s = scroll percent
      setProgress(p) { trigger.disable(false); gsap.killTweensOf(state); state.s = buildToScroll(p); apply(); exp.render(0); callouts.update(buildP, exp.camera, window.innerWidth, lastH || window.innerHeight); },
      setScroll(sv) { trigger.disable(false); gsap.killTweensOf(state); state.s = sv; apply(); exp.render(0); },
      scrollTo(p) { scrollToY(trigger.start + (trigger.end - trigger.start) * (buildToScroll(p) / 100), { instant: true }); },
      exp, tl, trigger,
    };
  }

  window.addEventListener('pagehide', () => { gsap.ticker.remove(tick); trigger.kill(); tl.kill(); exp.dispose(); }, { once: true });
  return { exp, tl };
}
