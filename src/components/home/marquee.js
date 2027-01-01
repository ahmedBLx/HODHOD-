/**
 * Sleek minimalist architectural ribbon between the finale and philosophy band.
 * Drifts at one steady pace, independent of scrolling. The motion is a CSS
 * animation on the compositor (GPU), so it stays smooth even while the page is
 * busy; it pauses off screen and stays still under reduced motion.
 */
const MAIN = [
  ['w', 'Beyond Walls'], ['it', 'quiet luxury'], ['w', 'Crafted Interiors'],
  ['it', 'from brick to keys'], ['w', 'Timeless Materials'], ['it', 'designed to be lived in'],
];
const DOT = '<i class="mq__dot" aria-hidden="true"></i>';
const SPEED = 22; // px per second

export function initMarquee() {
  const el = document.getElementById('marquee');
  if (!el) return;
  // the ribbon stays in English, left to right, in both languages
  el.setAttribute('data-no-i18n', ''); el.setAttribute('dir', 'ltr'); el.setAttribute('lang', 'en');
  const rows = [...el.querySelectorAll('.mq__row')];
  const markup = MAIN.map(([c, t]) => `<span class="mq__${c}">${t}</span>${DOT}`).join('');
  const tracks = rows.map((row) => {
    const track = row.querySelector('.mq__track');
    track.innerHTML = `<div class="mq__set">${markup}</div>`.repeat(4);
    if ((+row.dataset.dir || 1) < 0) track.classList.add('is-rev');
    return track;
  });
  const rtl = false;
  // one loop = the width of one copy, at a constant speed
  const measure = () => tracks.forEach((t) => {
    const w = t.firstElementChild.getBoundingClientRect().width;
    if (!w) return;
    t.style.setProperty('--mq-w', `${(rtl ? w : -w).toFixed(2)}px`);
    t.style.setProperty('--mq-dur', `${(w / SPEED).toFixed(2)}s`);
    t.classList.add('is-run');
  });
  measure();
  document.fonts?.ready.then(measure);
  let rw = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; measure(); } });
  new IntersectionObserver(([e]) => el.classList.toggle('is-off', !e.isIntersecting), { rootMargin: '80px 0px' }).observe(el);
}
