/**
 * Device profile → render settings. Tuned to stay light: the scene renders
 * only when something changes (see ScrollExperience), resolution is capped,
 * and an adaptive loop steps it down further if frames get slow.
 */
export function detectQuality() {
  const params = new URLSearchParams(location.search);
  const mobile = matchMedia('(max-width: 820px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  let low = mobile && (cores <= 4 || mem <= 3);
  if (params.get('quality') === 'low') low = true;
  const native = window.devicePixelRatio || 1;
  const maxDpr = low ? 1 : mobile ? Math.min(native, 1.75) : Math.min(Math.max(native, 1.25), 1.75);
  return {
    mobile,
    low,
    capture: params.has('capture'),
    alphaCapture: params.has('alpha'),
    texSize: low ? 512 : 1024,
    brickSize: low ? 512 : 1024,
    shadows: !low,
    shadowSize: low ? 1024 : 2048,
    msaa: low ? 2 : 4,
    bloom: !low && !mobile,
    dpr: maxDpr,
    maxDpr,
    minDpr: low ? 0.75 : 1,
  };
}
