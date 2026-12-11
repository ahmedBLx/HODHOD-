/**
 * Tiny hash router. Views are <main data-view="name">. A hash that names a
 * view switches to it; a hash that names an element inside a view switches
 * to that view and scrolls to the element. Fires `bw:route` on window.
 */
const VIEWS = ['home', 'services', 'process', 'projects', 'about', 'start'];
let current = null;

export function currentRoute() { return current; }

function resolve(hash) {
  const id = (hash || '').replace(/^#/, '');
  if (!id || id === 'top') return { view: 'home', target: null };
  if (VIEWS.includes(id)) return { view: id, target: null };
  const el = document.getElementById(id);
  const host = el && el.closest('[data-view]');
  if (host) return { view: host.dataset.view, target: el };
  return { view: 'home', target: null };
}

export function go(hash, { push = true } = {}) {
  const { view, target } = resolve(hash);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (view !== current) {
    const prev = current;
    current = view;
    document.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== view; });
    document.body.dataset.route = view;
    window.scrollTo(0, 0);
    window.dispatchEvent(new CustomEvent('bw:route', { detail: { view, prev } }));
    const main = document.querySelector(`[data-view="${view}"]`);
    if (prev && main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
  }
  if (push) {
    const h = target ? `#${target.id}` : `#${view}`;
    if (location.hash !== h) history.pushState(null, '', h);
  }
  if (target) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const top = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }));
  } else if (push) {
    window.scrollTo(0, 0);
  }
}

export function initRouter() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });
  window.addEventListener('popstate', () => go(location.hash, { push: false }));
  window.addEventListener('hashchange', () => go(location.hash, { push: false }));
  go(location.hash, { push: false });
}
