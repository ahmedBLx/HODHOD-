import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initRouter, currentRoute } from './router.js';
import { initNavigation } from './components/navigation/navigation.js';
import { initLight } from './components/light/light.js';
import { initHero } from './components/hero/hero.js';
import { initReveal } from './components/common/reveal.js';
import { initProjects } from './components/projects/projects.js';
import { initShowcase } from './components/showcase/showcase.js';
import { initPages, pageScrollFx } from './components/pages/pages.js';
import { initPlanner } from './components/planner/planner.js';
import { initExperience } from './components/scroll-experience/ScrollExperience.js';
import { renderFallback } from './components/scroll-experience/fallback.js';
import { hasWebGL } from './utils/webgl.js';

gsap.registerPlugin(ScrollTrigger);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const loaderEl = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');
const loader = {
  set: (p) => { loaderFill.style.transform = `scaleX(${Math.max(0.04, p)})`; },
  done: () => loaderEl.classList.add('is-done'),
};
loader.set(0.04);

// content first (so reveal/observers see it), then nav + router
initProjects();
initPages();
initPlanner();
initShowcase();
initReveal();
initNavigation();
initLight();

/* Home-page ScrollTriggers sleep while another page is shown. */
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
      await initExperience({ loader });
    } catch (err) {
      console.error('[Beyond Walls] 3D experience unavailable, showing static presentation.', err);
      renderFallback();
    }
  }
  loader.done();
  initHero();
  syncTriggers(currentRoute());
}

setTimeout(() => loader.done(), 12000);
requestAnimationFrame(() => setTimeout(boot, 60));
