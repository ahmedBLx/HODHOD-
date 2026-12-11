/** Device capability profile → render quality settings. */
export function detectQuality() {
  const params = new URLSearchParams(location.search);
  const mobile = matchMedia('(max-width: 820px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  let low = mobile && (cores <= 4 || mem <= 3);
  if (params.get('quality') === 'low') low = true;
  const dprCap = low ? 1 : mobile ? 1.5 : 2;
  return {
    mobile,
    low,
    capture: params.has('capture'),
    texSize: low ? 512 : mobile ? 768 : 1024,
    shadows: !low,
    shadowSize: mobile ? 1024 : 2048,
    dpr: Math.min(window.devicePixelRatio || 1, dprCap),
  };
}
