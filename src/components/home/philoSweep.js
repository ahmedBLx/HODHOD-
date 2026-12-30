/**
 * Phone: the four philosophy pillars sit dimmed; as the page scrolls a glowing
 * gold line sweeps across each card in turn, lighting it as it passes.
 * Scroll-linked, one transform write per frame, only while the list is on screen.
 */
export function initPhiloSweep(list) {
  if (!list) return;
  const mq = matchMedia('(max-width: 820px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = () => [...list.children];
  let raf = 0, on = false, active = -2;

  const setActive = (i) => {
    if (i === active) return;
    active = i;
    cards().forEach((c, k) => c.classList.toggle('is-lit', k === i));
  };
  const frame = () => {
    raf = 0;
    const r = list.getBoundingClientRect(), vh = innerHeight;
    // 0 when the list's top reaches 78% of the screen, 1 when its bottom reaches 42%
    const t = (vh * 0.78 - r.top) / (r.height + vh * 0.36);
    const items = cards(), n = items.length;
    if (t <= 0) { setActive(-1); items.forEach((c) => c.style.setProperty('--sweep', '-0.2')); return; }
    const seg = Math.min(n - 1, Math.floor(t * n));
    const local = Math.min(1, t * n - seg);
    setActive(seg);
    items.forEach((c, k) => c.style.setProperty('--sweep', k === seg ? local.toFixed(4) : k < seg ? '1.2' : '-0.2'));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const size = () => cards().forEach((c) => c.style.setProperty('--cw', `${c.offsetWidth}px`));
  addEventListener('resize', size);
  const start = () => {
    size();
    list.classList.toggle('is-sweep', mq.matches && !reduced);
    if (!mq.matches || reduced) { cards().forEach((c) => c.classList.remove('is-lit')); return; }
    frame();
  };
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && mq.matches && !reduced) { addEventListener('scroll', onScroll, { passive: true }); frame(); }
    else removeEventListener('scroll', onScroll);
  }, { rootMargin: '120px 0px' }).observe(list);
  mq.addEventListener?.('change', start);
  start();
}
