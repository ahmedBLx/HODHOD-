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

  let dirty = 3; // frames to draw
  const touch = (n = 2) => { dirty = Math.max(dirty, n); };

  const size = () => { exp.resize(window.innerWidth, window.innerHeight); touch(); };
  size();
  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { size(); ScrollTrigger.refresh(); }, 150); });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  exp.buildTimeline(tl);
  tl.eventCallback('onUpdate', () => { overlay.update(tl.progress() * 100); touch(); });

  const trigger = ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    scrub: reduced ? true : 0.7, animation: tl,
  });
  const scrollToPct = (pct) => {
    const y = trigger.start + (trigger.end - trigger.start) * (pct / 100);
    scrollToY(y);
  };
  overlay.onJump((i) => scrollToPct(i === 0 ? 4 : STAGES[i].start + 1.5));
  document.getElementById('journey-btn')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); scrollToPct(4); }, true);

  let visible = true;
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: (self) => { visible = self.isActive; canvas.style.visibility = visible ? 'visible' : 'hidden'; touch(); },
  });

  window.addEventListener('bw:refreshed', (e) => {
    if (e.detail.view !== 'home') return;
    tl.progress(trigger.progress);
    const tw = trigger.getTween && trigger.getTween();
    if (tw) tw.progress(1);
    touch(3);
  });

  // render on demand: light frames while moving, one sharp frame when settled
  let idleTimer = 0, sharpFrame = false;
  const settle = () => { if (exp.setDetail('still')) { sharpFrame = true; touch(1); } };
  const tick = () => {
    if (!dirty || !visible || document.hidden || document.body.dataset.route !== 'home') return;
    dirty--;
    if (!sharpFrame) exp.setDetail('motion');
    sharpFrame = false;
    exp.render(0);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(settle, 220);
  };
  gsap.ticker.add(tick);
  exp.render(0);
  canvas.classList.add('is-ready');

  if (quality.capture) {
    window.__bw = {
      setProgress(p) { trigger.disable(false); tl.progress(p / 100); overlay.update(p); exp.render(0); },
      scrollTo(p) { scrollToY(trigger.start + (trigger.end - trigger.start) * (p / 100), { instant: true }); },
      exp, tl, trigger,
    };
  }

  window.addEventListener('pagehide', () => { gsap.ticker.remove(tick); trigger.kill(); tl.kill(); exp.dispose(); }, { once: true });
  return { exp, tl };
}
