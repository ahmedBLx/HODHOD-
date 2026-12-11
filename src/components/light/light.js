/**
 * Light play: a warm glow that follows the cursor, and cards (.lit) whose
 * border and surface catch the light where the pointer is.
 */
export function initLight() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  if (reduced || !fine) return;

  const glow = document.getElementById('cursor-glow');
  let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y, raf = 0, idle = 0;
  const loop = () => {
    gx += (x - gx) * 0.12; gy += (y - gy) * 0.12;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    if (Math.abs(x - gx) + Math.abs(y - gy) > 0.5 || idle++ < 10) raf = requestAnimationFrame(loop);
    else raf = 0;
  };
  window.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY; idle = 0;
    glow.classList.add('is-on');
    if (!raf) raf = requestAnimationFrame(loop);
    const card = e.target.closest && e.target.closest('.lit, .btn, .layer-card, .project, .material');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
}
