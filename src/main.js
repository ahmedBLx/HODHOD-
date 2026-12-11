import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initNavigation } from './components/navigation/navigation.js';
import { initHero } from './components/hero/hero.js';
import { initReveal } from './components/common/reveal.js';
import { initProjects } from './components/projects/projects.js';
import { initContact } from './components/contact/contact.js';
import { initShowcase } from './components/showcase/showcase.js';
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

initNavigation();
initProjects();
initShowcase();
initContact();
initReveal();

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
  ScrollTrigger.refresh();
}

// safety net: never trap the visitor behind the loader
setTimeout(() => loader.done(), 12000);
requestAnimationFrame(() => setTimeout(boot, 60));
