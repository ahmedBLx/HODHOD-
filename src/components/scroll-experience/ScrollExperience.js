/**
 * Scroll controller: lazy-loads the 3D scene, builds one GSAP timeline
 * (0..100 = % of the transformation) and binds it to the section with a
 * scrubbed ScrollTrigger — fully reversible, no autoplay, no per-frame
 * framework re-renders.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STAGES } from '../../content/site.js';
import { createOverlay } from './ExperienceOverlay.js';
import { createAnnotations } from './Annotations.js';
import { detectQuality } from '../../utils/quality.js';

export async function initExperience({ loader }) {
  const section = document.getElementById('transformation');
  const canvas = document.getElementById('scene-canvas');
  const quality = detectQuality();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { createSceneCanvas } = await import('../../three-scene/SceneCanvas.js');
  const exp = await createSceneCanvas({ canvas, quality, reducedMotion: reduced, onProgress: loader.set });

  const size = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    exp.resize(w, h);
  };
  size();
  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { size(); ScrollTrigger.refresh(); }, 120); });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  exp.buildTimeline(tl);

  const jumpTo = (i) => {
    const st = trigger;
    const pct = STAGES[i].start + (i === 0 ? 0 : 1.5);
    const y = st.start + (st.end - st.start) * (pct / 100);
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  };
  const overlay = createOverlay(section, STAGES, { onJump: jumpTo });
  const annos = createAnnotations(exp.scene, document.getElementById('xp-annos'));
  tl.eventCallback('onUpdate', () => {
    const p = tl.progress() * 100;
    overlay.update(p);
    annos.setProgress(p);
  });

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    scrub: reduced ? true : 1.1,
    animation: tl,
  });

  // render only while the 3D stage is on screen
  let active = true;
  ScrollTrigger.create({
    trigger: '#stage-wrap',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      active = self.isActive;
      canvas.style.visibility = active ? 'visible' : 'hidden';
    },
  });
  // returning to home: jump the scene straight to the current scroll state
  window.addEventListener('bw:refreshed', (e) => {
    if (e.detail.view !== 'home') return;
    tl.progress(trigger.progress);
    const tw = trigger.getTween && trigger.getTween();
    if (tw) tw.progress(1);
  });
  const tick = (time) => {
    if (!active || document.hidden || document.body.dataset.route !== 'home') return;
    exp.render(time);
    annos.update(exp.camera, window.innerWidth, window.innerHeight);
  };
  gsap.ticker.add(tick);
  exp.render(0);
  canvas.classList.add('is-ready');

  // capture/testing hook (?capture): drive the timeline without scrolling
  if (quality.capture) {
    window.__bw = {
      setProgress(p) { trigger.disable(false); tl.progress(p / 100); overlay.update(p); exp.render(0); annos.setProgress(p); annos.update(exp.camera, innerWidth, innerHeight); },
      scrollTo(p) { window.scrollTo(0, trigger.start + (trigger.end - trigger.start) * (p / 100)); },
      exp, tl, trigger,
    };
  }

  window.addEventListener('pagehide', () => {
    gsap.ticker.remove(tick);
    trigger.kill();
    tl.kill();
    exp.dispose();
  }, { once: true });

  return { exp, tl };
}
