/**
 * Navbar: glass state on scroll, gliding glow indicator under the active
 * route, gold scroll-progress hairline, full-screen menu on small screens.
 */
export function initNavigation() {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('nav-burger');
  const menu = document.getElementById('menu');
  const indicator = document.getElementById('nav-indicator');
  const progress = document.getElementById('nav-progress');
  const links = [...document.querySelectorAll('[data-route-link]')];

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 30);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const moveIndicator = (el) => {
    if (!el) { indicator.style.opacity = '0'; return; }
    const r = el.getBoundingClientRect();
    const pr = el.parentElement.getBoundingClientRect();
    indicator.style.opacity = '1';
    indicator.style.transform = `translateX(${r.left - pr.left}px)`;
    indicator.style.width = `${r.width}px`;
  };
  const active = () => links.find((l) => l.classList.contains('is-active'));
  const setActive = (view) => {
    links.forEach((l) => {
      const on = l.dataset.routeLink === view;
      l.classList.toggle('is-active', on);
      if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
    });
    moveIndicator(active());
    document.querySelectorAll('.menu__links a').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${view}`));
  };
  links.forEach((l) => {
    l.addEventListener('mouseenter', () => moveIndicator(l));
    l.addEventListener('focus', () => moveIndicator(l));
  });
  document.getElementById('nav-links').addEventListener('mouseleave', () => moveIndicator(active()));
  window.addEventListener('resize', () => moveIndicator(active()));
  window.addEventListener('bw:route', (e) => { setActive(e.detail.view); close(); onScroll(); });
  document.fonts && document.fonts.ready.then(() => moveIndicator(active()));

  const open = () => {
    nav.classList.add('is-open'); menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';
  };
  function close() {
    nav.classList.remove('is-open'); menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }
  burger.addEventListener('click', () => (menu.classList.contains('is-open') ? close() : open()));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  return { setActive };
}
