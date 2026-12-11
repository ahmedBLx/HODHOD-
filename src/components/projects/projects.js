/**
 * Selected Projects. No real projects have been supplied yet, so this shows
 * renders of the transformation model, explicitly labelled CONCEPT STUDY.
 * Replace PROJECTS with real work (and remove the badge) when available.
 */
import { renders } from '../../utils/renders.js';

const PROJECTS = [
  { img: 'study-living', title: 'Travertine Living Room', meta: 'Living room · final styling' },
  { img: 'study-exploded', title: 'Exploded Axonometric', meta: 'Layer study · structure to finish' },
  { img: 'stage-2', title: 'Hidden Systems', meta: 'Engineering study · conduits & HVAC' },
  { img: 'study-ceiling', title: 'Ceiling & Light', meta: 'Lighting study · cove & pendant' },
];

export function initProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  grid.innerHTML = PROJECTS.map((p) => {
    const src = renders[p.img];
    return `<figure class="project" data-reveal>
      ${src ? `<img src="${src}" alt="${p.title} — concept study render" loading="lazy">` : ''}
      <span class="badge">Concept study</span>
      <figcaption><div><h3>${p.title}</h3><p>${p.meta}</p></div></figcaption>
    </figure>`;
  }).join('');
}
