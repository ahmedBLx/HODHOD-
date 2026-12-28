/**
 * Home page sections below the transformation + global footer behaviour:
 * philosophy band, featured-projects carousel, newsletter, social links.
 */
import { PHILOSOPHY, SOCIAL, NEWSLETTER } from '../../content/site.js';
import { renders } from '../../utils/renders.js';

const FEATURED = [
  { img: 'featured-1', title: 'The Obsidian Pavilion', meta: 'Signature Study · Living & Double Height' },
  { img: 'featured-2', title: 'Calacatta Evening Lounge', meta: 'Signature Study · Stone, Oak & Brass' },
  { img: 'featured-3', title: 'Linear Dining Suite', meta: 'Signature Study · Cove Light & Marble' },
  { img: 'study-living', title: 'Travertine Living Room', meta: '3D Model Study · Final Layer' },
  { img: 'study-exploded', title: 'Exploded Axonometric', meta: '3D Model Study · All Seven Layers' },
];

export function initHome() {
  /* philosophy */
  const ph = document.getElementById('philo-items');
  if (ph) {
    ph.innerHTML = PHILOSOPHY.map((p) => `<li data-reveal><span class="philo__icon philo__icon--${p.icon}"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#i-${p.icon}"/></svg></span><b>${p.title}</b></li>`).join('');
  }
  const philoImg = document.getElementById('philo-img');
  if (philoImg && renders['philo-slabs']) {
    philoImg.src = renders['philo-slabs'];
  }
  const bustImg = document.getElementById('footer-bust-img');
  if (bustImg && renders['footer-bust']) {
    bustImg.src = renders['footer-bust'];
  }

  /* carousel (native scroll-snap + buttons + keys) */
  const track = document.getElementById('carousel');
  if (track) {
    track.innerHTML = FEATURED.map((p) => `
      <figure class="card">
        <img src="${renders[p.img] || ''}" alt="${p.title} — luxury interior design" loading="lazy">
        <figcaption><b>${p.title}</b><span>${p.meta}</span></figcaption>
      </figure>`).join('');
    const step = (dir) => {
      const card = track.querySelector('.card');
      const w = card ? card.getBoundingClientRect().width + 18 : 320;
      const sign = document.documentElement.dir === 'rtl' ? -1 : 1; // RTL: “next” travels left
      track.scrollBy({ left: dir * w * sign, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    document.getElementById('car-prev').addEventListener('click', () => step(-1));
    document.getElementById('car-next').addEventListener('click', () => step(1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
  }

  /* social — always show the 4 brand icons; link externally once URLs are configured */
  const social = document.getElementById('social');
  if (social) {
    const names = { instagram: 'Instagram', behance: 'Behance', pinterest: 'Pinterest', linkedin: 'LinkedIn' };
    social.innerHTML = Object.entries(SOCIAL).map(([k, url]) => {
      const href = url || '#start';
      const attrs = url ? 'target="_blank" rel="noopener"' : 'title="Connect with Beyond Walls"';
      return `<li><a class="round-btn" href="${href}" ${attrs} aria-label="${names[k]}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#s-${k}"/></svg></a></li>`;
    }).join('');
  }

  /* newsletter */
  const form = document.getElementById('news-form');
  if (form) {
    const input = form.querySelector('input');
    const status = document.getElementById('news-status');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.className = 'news__status is-err'; status.textContent = 'Please enter a valid email address.'; input.focus(); return;
      }
      try {
        if (NEWSLETTER.endpoint) {
          const r = await fetch(NEWSLETTER.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
          if (!r.ok) throw new Error(r.status);
          status.textContent = 'Thank you — you’re subscribed.';
        } else {
          status.textContent = 'Thank you! (Demo mode: connect a newsletter endpoint to collect emails.)';
        }
        status.className = 'news__status is-ok';
        form.reset();
      } catch (err) {
        status.className = 'news__status is-err'; status.textContent = 'Something went wrong. Please try again.';
      }
    });
  }
}
