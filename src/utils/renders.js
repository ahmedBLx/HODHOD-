/**
 * All raster visuals live in src/assets/renders as WebP and are bundled
 * by name: renders['hero-masterpiece'], renders['stage-3'], …
 * Add an image by dropping a .webp in that folder — no code change needed.
 */
const files = import.meta.glob('../assets/renders/*.webp', { eager: true, import: 'default' });
export const renders = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.webp$/, ''), url]),
);
