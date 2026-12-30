/**
 * Ornamental marquee between the finale and the philosophy band.
 * Two rows drift in opposite directions; scrolling nudges them along.
 * Runs only while on screen; still under reduced motion.
 */
const MAIN = [
  ['w', 'Beyond Walls'], ['it', 'quiet luxury'], ['w', 'Crafted Interiors'],
  ['it', 'from brick to keys'], ['w', 'Timeless Materials'], ['it', 'designed to be lived in'],
];
const SUB = ['Structure', 'Engineering', 'Wall Preparation', 'Ceiling', 'Materials', 'Furniture', 'Final Touch'];
const STAR = '<svg class="mq__star" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4 34 26 56 30 34 34 30 56 26 34 4 30 26 26Z" fill="url(#mq-gold)"/><circle cx="30" cy="30" r="17" fill="none" stroke="rgba(207,186,151,.5)" stroke-width=".8"/><circle cx="30" cy="30" r="3" fill="#0d0c0b" stroke="#e4d7bf" stroke-width=".8"/></svg>';

export function initMarquee() {
  const el = document.getElementById('marquee');
  if (!el) return;
  const rows = [...el.querySelectorAll('.mq__row')];
  const sets = [
    MAIN.map(([c, t]) => `<span class="mq__${c}">${t}</span>${STAR}`).join(''),
    SUB.map((t) => `<span>${t}</span><b aria-hidden="true">◆</b>`).join(''),
  ];
  el.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="mq-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e8d3"/><stop offset=".5" stop-color="#cfba97"/><stop offset="1" stop-color="#8f7350"/></linearGradient></defs></svg>');
  const state = rows.map((row, i) => {
    const track = row.querySelector('.mq__track');
    // enough copies to cover two screens; the loop wraps by one copy's width
    track.innerHTML = `<div class="mq__set">${sets[i]}</div>`.repeat(4);
    return { track, dir: +row.dataset.dir, x: 0, w: 0 };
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
    state.forEach((s, i) => {
      if (!s.w) return;
      const speed = (i === 0 ? 26 : 18) + Math.abs(boost) * (i === 0 ? 1 : 0.7);
      s.x -= speed * dt * s.dir * rtl;
      s.x = ((s.x % s.w) - s.w) % s.w; // keep within (-w, 0]
      s.track.style.transform = `translate3d(${(s.x * rtl).toFixed(2)}px,0,0)`;
    });
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && !raf) { last = 0; lastY = scrollY; raf = requestAnimationFrame(tick); }
  }, { rootMargin: '80px 0px' }).observe(el);
}
