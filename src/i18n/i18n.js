/**
 * Bilingual site (English source, Arabic translation, RTL).
 * The page is written in English; in Arabic mode every text node and the
 * relevant attributes are looked up in AR (exact text) or AR_PATTERNS, and a
 * MutationObserver keeps text that scripts insert later translated too.
 * Switching language reloads the page so layout, 3D framing and scroll
 * positions are all computed once for the chosen direction.
 */
import { AR, AR_PATTERNS } from './ar.js';

const KEY = 'bw-lang';
const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];

export function getLang() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') return q;
    const s = localStorage.getItem(KEY);
    if (s === 'ar' || s === 'en') return s;
  } catch (e) { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en';
}
export const lang = getLang();
export const rtl = lang === 'ar';

const NUMERIC = /^[\d\s.,–-]+( ?m²)?$/;
export function t(text) {
  if (!rtl || text == null) return text;
  const r = lookup(text);
  return r == null ? text : r;
}
function lookup(text) {
  const norm = text.replace(/\s+/g, ' ').trim();
  if (!norm || !/[A-Za-z]/.test(norm) && !(norm in AR)) return null;
  if (norm in AR) return AR[norm];
  for (const [re, out] of AR_PATTERNS) {
    const m = norm.match(re);
    if (m) return out.replace(/\$(\d)/g, (_, i) => (m[i] in AR ? AR[m[i]] : (lookup(m[i]) ?? m[i])));
  }
  // lists joined by " · " or ", " (brief lines, card meta)
  for (const sep of [' · ', ', ']) {
    if (!norm.includes(sep)) continue;
    const parts = norm.split(sep).map((p) => (p in AR ? AR[p] : NUMERIC.test(p) ? p.replace('m²', 'م²') : lookup(p)));
    if (parts.every((p) => p != null)) return parts.join(sep === ', ' ? '، ' : sep);
  }
  return null;
}

function translateText(node) {
  const v = node.nodeValue;
  const r = lookup(v);
  if (r == null) return;
  const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
  node.nodeValue = lead + r + trail;
}
function translateAttrs(el) {
  for (const a of ATTRS) {
    const v = el.getAttribute && el.getAttribute(a);
    if (!v) continue;
    const r = lookup(v);
    if (r != null && r !== v) el.setAttribute(a, r);
  }
}
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'svg']);
export function translateTree(root) {
  if (!rtl || !root) return;
  if (root.nodeType === 3) { translateText(root); return; }
  if (root.nodeType !== 1 || SKIP.has(root.tagName) || root.closest?.('[data-no-i18n]')) return;
  translateAttrs(root);
  root.querySelectorAll('[placeholder],[aria-label],[alt],[title]').forEach(translateAttrs);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !SKIP.has(n.parentElement.tagName) && !n.parentElement.closest('svg,[data-no-i18n]')
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = []; let n;
  while ((n = w.nextNode())) nodes.push(n);
  nodes.forEach(translateText);
}

export function setLang(next) {
  try { localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
  const u = new URL(location.href);
  u.searchParams.delete('lang');
  if (next === 'ar') u.searchParams.set('lang', 'ar'); // works even where storage is blocked
  location.replace(u.toString());
}

/** Applies the language to the whole page and keeps it applied. */
export function initI18n() {
  const root = document.documentElement;
  root.lang = lang; root.dir = rtl ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-lang-switch]').forEach((b) => {
    b.addEventListener('click', () => setLang(rtl ? 'en' : 'ar'));
  });
  if (rtl) {
    translateTree(document.body);
    document.title = t(document.title);
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') translateText(m.target);
        else if (m.type === 'attributes') translateAttrs(m.target);
        else m.addedNodes.forEach((nd) => translateTree(nd));
      }
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  root.classList.remove('i18n-pending');
}
