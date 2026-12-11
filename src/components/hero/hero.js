/**
 * Editorial hero. A calm, light first view with the finished room; on the
 * first scroll the page "dims" (the light background fades away) and the
 * 3D blueprint of the same room emerges behind it — the transformation
 * begins from there.
 */
import { gsap } from 'gsap';
import { renders } from '../../utils/renders.js';

export function initHero() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = document.getElementById('hero-img');
  if (img && renders['hero-room']) img.src = renders['hero-room'];

  // CSS-driven intro (compositor, unaffected by 3D frame cost)
  const items = document.querySelectorAll('[data-hero]');
  items.forEach((el, i) => el.style.setProperty('--d', `${0.2 + i * 0.1}s`));
  if (!reduced) document.body.classList.add('hero-intro');

  const nav = document.getElementById('nav');
  const setTheme = (light) => nav.classList.toggle('nav--light', light && document.body.dataset.route === 'home');
  setTheme(true);
  window.addEventListener('bw:route', (e) => setTheme(e.detail.view === 'home' && window.scrollY < innerHeight * 0.45));

  // the first view stays pinned while the light dims and the content steps
  // back; the 3D blueprint emerges behind it, then the transformation takes over
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero', start: 'top top', end: '+=85%', pin: true, scrub: reduced ? true : 0.6,
      onUpdate: (self) => setTheme(self.progress < 0.5),
    },
  });
  tl.to('.hero__strip', { opacity: 0, y: 20, duration: 0.3, ease: 'none' }, 0)
    .to('.hero__content', { y: -60, opacity: 0, duration: 0.55, ease: 'power1.in' }, 0.05)
    .to('.hero__figure', { scale: 0.9, opacity: 0, duration: 0.5, ease: 'power1.in' }, 0.08)
    .to('.hero__bg', { opacity: 0, duration: 0.75, ease: 'power1.inOut' }, 0.25);
}
