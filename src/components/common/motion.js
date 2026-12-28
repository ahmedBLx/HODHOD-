/**
 * Site-wide motion language — "built, not faded":
 *  - headings rise into place word by word from behind a mask, like courses
 *    of a wall going up;
 *  - images open from a centre seam (two panels parting) while the photo
 *    settles from a slight push-in;
 *  - large images drift a little against the scroll (depth);
 *  - the navbar steps out of the way while reading down, returns on scroll up.
 * Everything is visible by default; classes only animate what JS prepared.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const HEADINGS = [
  '.philo__intro h2', '.featured__intro h2', '.page-hero__title', '.section__title',
  '.cta-band h2', '.xp__final-title',
];
const WIPES = ['.philo__art', '.card', '.project'];

/** Wraps every word (keeping <em>/<br>) in a mask + inner span. */
function splitWords(el) {
  if (el.dataset.split) return;
  el.dataset.split = '1';
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span');
          w.className = 'w';
          const wi = document.createElement('span');
          wi.className = 'wi';
          wi.style.setProperty('--i', Math.min(i++, 14));
          wi.textContent = p;
          w.appendChild(wi);
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
  el.classList.add('split');
}

export function initMotion() {
  const root = document.documentElement;
  if (reduced) { root.classList.add('motion-off'); return; }
  root.classList.add('motion-on');

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

  const prepare = () => {
    document.querySelectorAll(HEADINGS.join(',')).forEach((h) => {
      if (h.dataset.split) return;
      splitWords(h);
      if (!h.closest('#xp-final')) io.observe(h); // the final title is driven by the scroll stage
    });
    document.querySelectorAll(WIPES.join(',')).forEach((el) => {
      if (el.dataset.wipe) return;
      el.dataset.wipe = '1';
      el.classList.add('wipe');
      io.observe(el);
    });
  };
  prepare();
  // pages render content on demand: catch new nodes on each route change
  window.addEventListener('bw:route', () => requestAnimationFrame(prepare));
  window.addEventListener('bw:refreshed', () => requestAnimationFrame(prepare));

  /* depth: big images drift against the scroll */
  document.querySelectorAll('.philo__art img, .footer__bust img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });

  /* navbar: out of the way while scrolling down, back on the way up */
  const nav = document.getElementById('nav');
  if (nav) {
    let last = window.scrollY;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: () => {
        const y = window.scrollY;
        if (nav.classList.contains('is-open')) return;
        if (y > 160 && y > last + 6) nav.classList.add('is-tucked');
        else if (y < last - 6 || y < 160) nav.classList.remove('is-tucked');
        last = y;
      },
    });
  }
}
