/**
 * Sleek minimalist architectural ribbon between the finale and philosophy band.
 * Drifts smoothly while on screen; scrolling gently nudges its pace.
 */
const MAIN = [
  ['w', 'Beyond Walls'], ['it', 'quiet luxury'], ['w', 'Crafted Interiors'],
  ['it', 'from brick to keys'], ['w', 'Timeless Materials'], ['it', 'designed to be lived in'],
];
const DOT = '<i class="mq__dot" aria-hidden="true"></i>';

export function initMarquee() {
  const el = document.getElementById('marquee');
  if (!el) return;
  const rows = [...el.querySelectorAll('.mq__row')];
  const markup = MAIN.map(([c, t]) => `<span class="mq__${c}">${t}</span>${DOT}`).join('');
  const state = rows.map((row) => {
    const track = row.querySelector('.mq__track');
    track.innerHTML = `<div class="mq__set">${markup}</div>`.repeat(4);
    return { track, dir: +row.dataset.dir || 1, x: 0, w: 0 };
  });
  const measure = () => state.forEach((s) => { s.w = s.track.firstElementChild.getBoundingClientRect().width; });
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  let on = false, raf = 0, last = 0, lastY = scrollY, boost = 0;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const dy = scrollY - lastY; lastY = scrollY;
    boost += (Math.max(-30, Math.min(30, dy)) * 4 - boost) * Math.min(1, dt * 6);
    state.forEach((s) => {
      if (!s.w) return;
      const speed = 22 + Math.abs(boost) * 0.85;
      s.x -= speed * dt * s.dir * rtl;
      s.x = ((s.x % s.w) - s.w) % s.w;
      s.track.style.transform = `translate3d(${(s.x * rtl).toFixed(2)}px,0,0)`;
    });
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && !raf) { last = 0; lastY = scrollY; raf = requestAnimationFrame(tick); }
  }, { rootMargin: '80px 0px' }).observe(el);
}
