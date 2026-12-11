/** Pre-rendered stills of the 3D model (used by the no-WebGL fallback and concept studies). */
const files = import.meta.glob('../assets/renders/*.jpg', { eager: true, import: 'default' });
export const renders = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.jpg', ''), url]),
);
