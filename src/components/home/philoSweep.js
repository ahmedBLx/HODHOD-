/**
 * Phone: the four philosophy pillars sit dimmed. As the page scrolls, a glowing
 * gold line runs around each card's edge in turn; when it closes the loop the
 * card lights up and stays lit. Scroll-linked, a couple of attribute writes per
 * frame, only while the list is on screen.
 */
const NS = 'http://www.w3.org/2000/svg';

export function initPhiloSweep(list) {
  if (!list) return;
  const mq = matchMedia('(max-width: 820px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = () => [...list.children];
  let raf = 0, on = false;

  // one outline per card: a faint track, the drawn trail and a bright head
  const ensure = (c) => {
    if (c._trace) return c._trace;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'philo__trace'); svg.setAttribute('aria-hidden', 'true');
    const mk = (cls) => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('class', cls); r.setAttribute('pathLength', '100'); svg.appendChild(r); return r; };
    const trail = mk('philo__trace-trail'), head = mk('philo__trace-head');
    c.appendChild(svg);
    c._trace = { svg, trail, head, p: -1 };
    return c._trace;
  };
  const size = () => cards().forEach((c) => {
    const t = ensure(c), w = c.offsetWidth, h = c.offsetHeight;
    const rad = parseFloat(getComputedStyle(c).borderTopLeftRadius) || 15;
    t.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    [t.trail, t.head].forEach((r) => {
      r.setAttribute('x', 0.75); r.setAttribute('y', 0.75);
      r.setAttribute('width', Math.max(0, w - 1.5)); r.setAttribute('height', Math.max(0, h - 1.5));
      r.setAttribute('rx', Math.max(0, rad - 0.75));
    });
    t.p = -1;
  });
  // p: 0..1 how much of the loop is drawn
  const setTrace = (c, p) => {
    const t = ensure(c);
    if (Math.abs(p - t.p) < 0.0005) return;
    t.p = p;
    const d = Math.max(0, Math.min(1, p)) * 100;
    t.trail.style.strokeDasharray = `${d} ${100 - d + 0.01}`;
    const show = p > 0 && p < 1;
    t.head.style.opacity = show ? 1 : 0;
    t.head.style.strokeDashoffset = `${(8 - d).toFixed(2)}`;   // head: an 8-unit bright dash at the tip
    c.classList.toggle('is-lit', p >= 1);
    c.classList.toggle('is-tracing', show);
  };

  const frame = () => {
    raf = 0;
    const r = list.getBoundingClientRect(), vh = innerHeight;
    // 0 when the list's top reaches 80% of the screen, 1 when its bottom reaches 45%
    const t = (vh * 0.8 - r.top) / (r.height + vh * 0.35);
    const items = cards(), n = items.length;
    items.forEach((c, k) => setTrace(c, Math.max(0, Math.min(1.001, t * n - k))));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };

  let rw = innerWidth;
  addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; if (list.classList.contains('is-sweep')) { size(); frame(); } });
  const start = () => {
    const live = mq.matches && !reduced;
    list.classList.toggle('is-sweep', live);
    if (!live) { cards().forEach((c) => c.classList.remove('is-lit', 'is-tracing')); return; }
    size(); frame();
  };
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && list.classList.contains('is-sweep')) { addEventListener('scroll', onScroll, { passive: true }); frame(); }
    else removeEventListener('scroll', onScroll);
  }, { rootMargin: '120px 0px' }).observe(list);
  mq.addEventListener?.('change', start);
  // cards are filled by script: wait a frame so they exist and have a size
  requestAnimationFrame(start);
  document.fonts?.ready.then(() => { if (list.classList.contains('is-sweep')) { size(); frame(); } });
}
