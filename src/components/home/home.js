/**
 * Home page sections below the transformation + global footer behaviour:
 * philosophy band, featured-projects carousel, newsletter, social links.
 */
import { initPhiloSweep } from './philoSweep.js';
import { PHILOSOPHY, SOCIAL, NEWSLETTER, FEATURED, FEATURED_STYLES, FEATURED_SPACES } from '../../content/site.js';
import { renders } from '../../utils/renders.js';
import faviconUrl from '../../assets/favicon.png';


export function initHome() {
  /* brand logo mark (header, loader, footer) + favicon */
  if (renders['brand-logo-mark']) {
    document.querySelectorAll('[data-brand-logo]').forEach((img) => {
      img.src = renders['brand-logo-mark'];
    });
  }
  const fav = document.getElementById('site-favicon');
  if (fav && faviconUrl) fav.href = faviconUrl;

  /* philosophy */
  const ph = document.getElementById('philo-items');
  if (ph) {
    ph.innerHTML = PHILOSOPHY.map((p, i) => `
      <li data-reveal>
        <div class="philo__top">
          <span class="philo__icon philo__icon--${p.icon}"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#i-${p.icon}"/></svg></span>
          <span class="philo__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        </div>
        <b>${p.title}</b>
        <small class="philo__sub">${p.sub || ''}</small>
      </li>`).join('');
  }
  initPhiloSweep(document.getElementById('philo-items'));
  const sigDots = document.getElementById('philo-sig-dots');
  if (sigDots) {
    sigDots.innerHTML = ['mb-travertine', 'mb-walnut', 'mb-boucle', 'mb-leather']
      .map((k) => renders[k] ? `<i style="background-image:url(${renders[k]})"></i>` : '').join('');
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
    const ar = document.documentElement.lang === 'ar';
    // neon title: the words get their own flicker rhythm (set here so Arabic keeps its word order)
    const neon = document.getElementById('featured-title');
    if (neon && ar) neon.innerHTML = '<span class="neon__a">مشاريع</span> <span class="neon__b">مختارة</span>';
    const lists = { style: FEATURED_STYLES, space: FEATURED_SPACES };
    const label = (mode, key) => (lists[mode].find((x) => x.key === key) || {}).label || '';
    let mode = 'style', pick = 'all';
    const chips = document.getElementById('fx-chips');
    const renderChips = () => {
      chips.innerHTML = [{ key: 'all', label: 'All' }, ...lists[mode]].map((c) => {
        const n = c.key === 'all' ? FEATURED.length : FEATURED.filter((p) => p[mode] === c.key).length;
        return `<button type="button" class="fx__chip${c.key === pick ? ' is-on' : ''}" data-key="${c.key}" aria-pressed="${c.key === pick}">${c.label}<sup>${n}</sup></button>`;
      }).join('');
    };
    const countEl = document.getElementById('car-count');
    const progEl = document.getElementById('car-prog');
    let curTotal = FEATURED.length;
    const syncProg = () => {
      if (!countEl || !progEl) return;
      const cards = track.querySelectorAll('.card:not(.card--soon)');
      curTotal = cards.length;
      if (!curTotal) { countEl.textContent = '00 / 00'; progEl.style.width = '0%'; return; }
      const max = Math.max(1, track.scrollWidth - track.clientWidth);
      const ratio = Math.max(0, Math.min(1, Math.abs(track.scrollLeft) / max));
      const idx = Math.min(curTotal, Math.round(ratio * (curTotal - 1)) + 1);
      countEl.textContent = `${String(idx).padStart(2, '0')} / ${String(curTotal).padStart(2, '0')}`;
      progEl.style.width = `${Math.max(100 / curTotal, (idx / curTotal) * 100).toFixed(1)}%`;
    };
    const cardHTML = (p, i, total) => `
      <figure class="card">
        <img src="${renders[p.img] || ''}" alt="${p.title} — luxury interior design" loading="lazy">
        <i class="card__tags"><em>${label('style', p.style)}</em><em>${label('space', p.space)}</em></i>
        <span class="card__idx" aria-hidden="true">${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
        <figcaption><div><b>${p.title}</b><span>${p.meta}</span></div><a class="card__go" href="#projects" aria-label="${p.title}">↗</a></figcaption>
      </figure>`;
    const renderCards = () => {
      const list = pick === 'all' ? FEATURED : FEATURED.filter((p) => p[mode] === pick);
      track.classList.add('is-swapping');
      setTimeout(() => {
        track.innerHTML = list.length ? list.map((p, i) => cardHTML(p, i, list.length)).join('') : `
      <div class="card card--soon"><b>Designs coming soon</b><span>We’re preparing studies for this category.</span><a class="link-arrow" href="#start">Plan yours with us <span>↗</span></a></div>`;
        track.scrollLeft = 0;
        track.classList.remove('is-swapping');
        syncProg();
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    };
    const tabs = [...document.querySelectorAll('.fx__tab')];
    tabs.forEach((t) => t.addEventListener('click', () => {
      if (t.dataset.mode === mode) return;
      mode = t.dataset.mode; pick = 'all';
      tabs.forEach((x) => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      document.getElementById('fx').dataset.mode = mode;
      renderChips(); renderCards();
    }));
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('.fx__chip');
      if (!b || b.dataset.key === pick) return;
      pick = b.dataset.key; renderChips(); renderCards();
    });
    renderChips();
    track.innerHTML = FEATURED.map((p, i) => cardHTML(p, i, FEATURED.length)).join('');
    syncProg();
    let pRaf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(pRaf); pRaf = requestAnimationFrame(syncProg); }, { passive: true });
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
