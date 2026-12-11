/** True when a WebGL2 (or WebGL1) context can be created. */
export function hasWebGL() {
  if (new URLSearchParams(location.search).get('webgl') === 'off') return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}
