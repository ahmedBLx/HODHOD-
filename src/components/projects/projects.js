/**
 * Portfolio & Concept studies — combines signature design studies and 3D model studies.
 */
import { renders } from '../../utils/renders.js';

const PROJECTS = [
  { img: 'featured-1', badge: 'Signature Study', title: 'The Obsidian Pavilion', meta: 'Double-height living · curving LED cove & travertine' },
  { img: 'featured-2', badge: 'Signature Study', title: 'Calacatta Evening Lounge', meta: 'Private lounge · book-matched marble, walnut & brass' },
  { img: 'featured-3', badge: 'Signature Study', title: 'Linear Dining Suite', meta: 'Open dining & salon · recessed warm light & stone' },
  { img: 'featured-classic-villa', badge: 'Signature Study', title: 'The Heritage Salon', meta: 'Classic villa salon · coffered walnut ceiling & marble hearth' },
  { img: 'featured-classic-house', badge: 'Signature Study', title: 'Gilded Dining Room', meta: 'Formal dining room · dark marble table & brass chandelier' },
  { img: 'featured-neoclassic-apt', badge: 'Signature Study', title: 'The Atelier Residence', meta: 'Neo-classic residence · book-matched stone & curved bouclé' },
  { img: 'featured-neoclassic-office', badge: 'Signature Study', title: 'Executive Heritage Suite', meta: 'Private executive office · bespoke walnut joinery & dark stone' },
  { img: 'featured-minimal-apt', badge: 'Signature Study', title: 'Monolith Quiet Sanctuary', meta: 'Warm minimal apartment · monolithic stone & recessed cove' },
  { img: 'featured-minimal-office', badge: 'Signature Study', title: 'The Architectural Studio', meta: 'Minimal executive studio · smoked oak, basalt & linear pendant' },
  { img: 'study-exploded', badge: '3D Model Study', title: 'Exploded Axonometric', meta: 'Layer study · structure to final reveal' },
  { img: 'study-ceiling', badge: '3D Model Study', title: 'Ceiling & Light', meta: 'Lighting study · gypsum cove & ring pendant' },
  { img: 'stage-5', badge: '3D Model Study', title: 'Material Layer', meta: 'Finish study · stone, oak & bronze' },
];

export function initProjects() {
  document.querySelectorAll('[data-projects]').forEach((grid) => {
    const n = grid.dataset.projects === 'all' ? PROJECTS.length : Number(grid.dataset.projects);
    grid.innerHTML = PROJECTS.slice(0, n).map((p) => {
      const src = renders[p.img];
      return `<figure class="project" data-reveal>
        ${src ? `<img src="${src}" alt="${p.title} — architectural interior study" loading="lazy">` : ''}
        <span class="badge">${p.badge}</span>
        <figcaption><div><h3>${p.title}</h3><p>${p.meta}</p></div></figcaption>
      </figure>`;
    }).join('');
  });
}
