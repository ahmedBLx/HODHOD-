/** Hero intro + scroll-out. The 3D blueprint behind it is part of the scene. */
import { gsap } from 'gsap';

export function initHero() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('[data-hero]');
  if (!reduced) {
    gsap.fromTo(items, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: 0.12, ease: 'power3.out', delay: 0.35 });
  }
  gsap.to('.hero__content, .hero__meta, .hero__scroll', {
    autoAlpha: 0, y: -60, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom 20%', scrub: true },
  });
}
