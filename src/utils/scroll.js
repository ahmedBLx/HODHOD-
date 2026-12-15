/**
 * One scroll system for the whole site.
 * Lenis gives a silky, inertia-smoothed wheel scroll on desktop and is driven
 * by GSAP's ticker so ScrollTrigger scrubs stay perfectly in sync. Touch
 * devices keep native momentum scrolling; reduced-motion users get native
 * scrolling. Every module scrolls through scrollToY() for consistency.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenis = null;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initSmoothScroll() {
  if (reduced() || lenis) return null;
  lenis = new Lenis({
    lerp: 0.085,          // inertia: lower = silkier
    wheelMultiplier: 0.9,
    smoothWheel: true,
    syncTouch: false,     // phones/tablets keep native momentum
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/** Scroll the page to y (px). `instant` jumps without animation. */
export function scrollToY(y, { instant = false } = {}) {
  if (lenis) lenis.scrollTo(y, { immediate: instant || reduced(), force: true, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: y, behavior: instant || reduced() ? 'auto' : 'smooth' });
}

/** Pause / resume page scrolling (e.g. while the full-screen menu is open). */
export function lockScroll(on) {
  if (lenis) (on ? lenis.stop() : lenis.start());
  document.documentElement.style.overflow = on ? 'hidden' : '';
}
