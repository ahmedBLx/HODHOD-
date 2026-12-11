/**
 * Landing-page scroll showcases:
 *  - statement rows that drift with scroll
 *  - pinned horizontal "seven layers" gallery (desktop) / swipe row (mobile)
 *  - material library + palette
 *  - word-by-word reveal for editorial paragraphs
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STAGES, LAYER_NOTES, MATERIALS, PALETTE } from '../../content/site.js';
import { renders } from '../../utils/renders.js';

export function initShowcase() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- layers gallery ---------- */
  const track = document.getElementById('layers-track');
  if (track) {
    track.innerHTML = STAGES.map((s, i) => {
      const src = renders[`stage-${i + 1}`];
      return `<article class="layer-card">
        <div class="layer-card__media">${src ? `<img src="${src}" alt="Stage ${s.num}: ${s.title}" loading="lazy">` : ''}
          <span class="layer-card__num">${s.num}</span></div>
        <div class="layer-card__body">
          <h3>${s.title}</h3>
          <p class="layer-card__headline">${s.headline}</p>
          <p>${LAYER_NOTES[i]}</p>
          <ul>${s.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
        </div>
      </article>`;
    }).join('');
  }
  const cur = document.getElementById('layers-cur');
  const cards = track ? [...track.children] : [];

  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    if (!track) return;
    const dist = () => track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track).paddingLeft) * 0;
    const tween = gsap.to(track, {
      x: () => -(track.scrollWidth - track.parentElement.clientWidth * 0.62),
      ease: 'none',
      scrollTrigger: {
        trigger: '#layers', start: 'top top', end: () => `+=${Math.max(1200, dist())}`,
        pin: '.layers__pin', scrub: reduced ? true : 0.8, invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.min(cards.length - 1, Math.round(self.progress * (cards.length - 1)));
          cur.textContent = String(i + 1).padStart(2, '0');
          cards.forEach((c, k) => c.classList.toggle('is-active', k === i));
        },
      },
    });
    return () => tween.scrollTrigger && tween.scrollTrigger.kill();
  });
  mm.add('(max-width: 820px)', () => {
    if (!track) return;
    const onScroll = () => {
      const i = Math.round(track.scrollLeft / (cards[0]?.offsetWidth + 16 || 1));
      cur.textContent = String(Math.min(cards.length, i + 1)).padStart(2, '0');
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  });

  /* ---------- statement drift ---------- */
  document.querySelectorAll('[data-drift]').forEach((row) => {
    const dir = Number(row.dataset.drift);
    gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -22 }, {
      xPercent: dir < 0 ? -22 : 0, ease: 'none',
      scrollTrigger: { trigger: row.parentElement, start: 'top bottom', end: 'bottom top', scrub: reduced ? true : 0.6 },
    });
  });

  /* ---------- materials ---------- */
  const grid = document.getElementById('materials-grid');
  if (grid) {
    grid.innerHTML = MATERIALS.map((m, i) => {
      const src = m.swatch && renders[m.swatch];
      return `<figure class="material" data-reveal>
        <div class="material__swatch ${src ? '' : 'material__swatch--brass'}">${src ? `<img src="${src}" alt="${m.name} texture" loading="lazy">` : ''}</div>
        <figcaption><span>${String(i + 1).padStart(2, '0')}</span><b>${m.name}</b><p>${m.note}</p></figcaption>
      </figure>`;
    }).join('');
  }
  const pal = document.getElementById('palette-list');
  if (pal) {
    pal.innerHTML = PALETTE.map((p) => `<li style="--c:${p.hex}"><i></i><b>${p.name}</b><span>${p.hex}</span></li>`).join('');
  }

  /* ---------- word-by-word reveal ---------- */
  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    if (reduced) { el.classList.add('is-static'); return; }
    gsap.fromTo(el.querySelectorAll('.w'), { opacity: 0.16 }, {
      opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true },
    });
  });

  /* ---------- section titles: rise in with scroll ---------- */
  if (!reduced) {
    document.querySelectorAll('.section__title, .philosophy__title').forEach((t) => {
      gsap.fromTo(t, { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: t, start: 'top 92%', end: 'top 60%', scrub: 0.6 },
      });
    });
  }
}
