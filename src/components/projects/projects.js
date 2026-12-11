/**
 * Concept studies (no real projects supplied yet) — rendered from the
 * transformation model and explicitly labelled. Replace with real work later.
 */
import { renders } from '../../utils/renders.js';

const PROJECTS = [
  { img: 'study-living', title: 'Travertine Living Room', meta: 'Living room · final styling' },
  { img: 'study-exploded', title: 'Exploded Axonometric', meta: 'Layer study · structure to finish' },
  { img: 'stage-2', title: 'Hidden Systems', meta: 'Engineering study · conduits & HVAC' },
  { img: 'study-ceiling', title: 'Ceiling & Light', meta: 'Lighting study · cove & pendant' },
  { img: 'stage-5', title: 'Material Layer', meta: 'Finish study · stone, oak, bronze' },
  { img: 'stage-6', title: 'Furniture Plan', meta: 'Layout study · scale & circulation' },
];

export function initProjects() {
  document.querySelectorAll('[data-projects]').forEach((grid) => {
    const n = grid.dataset.projects === 'all' ? PROJECTS.length : Number(grid.dataset.projects);
    grid.innerHTML = PROJECTS.slice(0, n).map((p) => {
      const src = renders[p.img];
      return `<figure class="project" data-reveal>
        ${src ? `<img src="${src}" alt="${p.title} — concept study render" loading="lazy">` : ''}
        <span class="badge">Concept study</span>
        <figcaption><div><h3>${p.title}</h3><p>${p.meta}</p></div></figcaption>
      </figure>`;
    }).join('');
  });
}
