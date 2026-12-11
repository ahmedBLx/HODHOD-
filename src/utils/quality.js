/**
 * Device capability profile → render quality settings.
 * Desktop renders above native resolution (supersampling) through a 4x MSAA
 * buffer so thin edges stay crisp when the camera pulls back; an adaptive
 * resolution loop in SceneCanvas steps down only if frames get slow.
 */
export function detectQuality() {
  const params = new URLSearchParams(location.search);
  const mobile = matchMedia('(max-width: 820px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  let low = mobile && (cores <= 4 || mem <= 3);
  if (params.get('quality') === 'low') low = true;
  const native = window.devicePixelRatio || 1;
  // supersample low-DPI desktop screens; retina screens are already dense
  const maxDpr = low ? 1.25 : mobile ? Math.min(native, 2) : native >= 2 ? 2 : 1.75;
  const minDpr = low ? 0.85 : 1;
  return {
    mobile,
    low,
    capture: params.has('capture'),
    texSize: low ? 512 : 1024,
    brickSize: low ? 1024 : 2048,
    shadows: !low,
    shadowSize: low ? 1024 : mobile ? 2048 : 4096,
    msaa: low ? 2 : 4,
    bloom: !low,
    dpr: maxDpr,
    maxDpr,
    minDpr,
  };
}
