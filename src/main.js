import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initRouter, currentRoute } from './router.js';
import { initNavigation } from './components/navigation/navigation.js';
import { initReveal } from './components/common/reveal.js';
import { initMotion } from './components/common/motion.js';
import { initHome } from './components/home/home.js';
import { initProjects } from './components/projects/projects.js';
import { initPages, pageScrollFx } from './components/pages/pages.js';
import { initPlanner } from './components/planner/planner.js';
import { createOverlay } from './components/scroll-experience/ExperienceOverlay.js';
import { initExperience } from './components/scroll-experience/ScrollExperience.js';
import { renderFallback } from './components/scroll-experience/fallback.js';
import { hasWebGL } from './utils/webgl.js';
import { initSmoothScroll } from './utils/scroll.js';
import { initI18n } from './i18n/i18n.js';
import { initMarquee } from './components/home/marquee.js';

gsap.registerPlugin(ScrollTrigger);
// phones: the address bar showing/hiding must not re-measure every trigger mid-scroll
ScrollTrigger.config({ ignoreMobileResize: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
initSmoothScroll();

// The page is usable immediately; the 3D loads behind a thin progress bar.
const bootBar = document.getElementById('boot-bar');
const bootFill = document.getElementById('boot-fill');
const loaderPct = document.getElementById('xp-loader-pct');
const root = document.documentElement;
let shown = 0;
const progress = (p) => {
  const v = Math.max(0.05, Math.min(1, p));
  if (v < shown) return; // never step backwards
  shown = v;
  bootFill.style.transform = `scaleX(${v})`;
  root.style.setProperty('--boot', v.toFixed(3));
  if (loaderPct) loaderPct.textContent = `${Math.round(v * 100)}%`;
};
const bootDone = () => { progress(1); bootBar.classList.add('is-done'); root.classList.add('is-booted'); };
progress(0.05);

const overlay = createOverlay();
initHome();
initProjects();
initPages();
initPlanner();
initMarquee();
initI18n(); // translate everything built so far, before headings are split into words
initReveal();
initMotion();
initNavigation();

/* Home ScrollTriggers sleep while another page is shown. */
let pageCleanup = null;
function syncTriggers(view) {
  const home = ScrollTrigger.getAll().filter((t) => !String(t.vars.id || '').startsWith('page-'));
  if (view === 'home') home.forEach((t) => t.enable(false, false));
  else home.forEach((t) => t.disable(false));
  if (pageCleanup) { pageCleanup(); pageCleanup = null; }
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    pageCleanup = pageScrollFx(view, ScrollTrigger);
    window.dispatchEvent(new CustomEvent('bw:refreshed', { detail: { view } }));
  });
}
window.addEventListener('bw:route', (e) => syncTriggers(e.detail.view));
initRouter();

async function boot() {
  if (!hasWebGL()) {
    renderFallback();
  } else {
    try {
      await initExperience({ overlay, onProgress: progress });
    } catch (err) {
      console.error('[Beyond Walls] 3D unavailable, showing static presentation.', err);
      renderFallback();
    }
  }
  bootDone();
  syncTriggers(currentRoute());
}
// let the first paint happen before generating the 3D
(window.requestIdleCallback || ((f) => setTimeout(f, 120)))(() => boot(), { timeout: 600 });
