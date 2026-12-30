/**
 * Device profile → render settings. Tuned to stay light: the scene renders
 * only when something changes (see ScrollExperience), resolution is capped,
 * and an adaptive loop steps it down further if frames get slow.
 *
 * Phones: they start sharp (close to their native pixel density) because the
 * model is small on a phone screen and every pixel counts. Weak devices are
 * caught by the adaptive loop, not guessed from the CPU core count — iOS
 * reports a reduced core count, which used to drop every iPhone to 1×.
 */
export function detectQuality() {
  const params = new URLSearchParams(location.search);
  const ua = navigator.userAgent;
  const mobile = matchMedia('(max-width: 820px)').matches || /Mobi|Android|iPhone|iPad/i.test(ua);
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory; // undefined on Safari/Firefox
  let low = (mem !== undefined && mem <= 2) || (!ios && mobile && cores <= 2);
  if (params.get('quality') === 'low') low = true;
  if (params.get('quality') === 'high') low = false;
  const native = window.devicePixelRatio || 1;

  let dpr, maxDpr, minDpr;
  if (low) { dpr = maxDpr = Math.min(native, 1.5); minDpr = 1; }
  else if (mobile) { maxDpr = dpr = Math.min(native, 2); minDpr = Math.min(native, 1.5); } // phones: one sharp, fixed resolution (native 4× MSAA on top)
  else { maxDpr = Math.min(Math.max(native, 1.5), 2); dpr = maxDpr; minDpr = 1; }

  // ?dpr=1.25 pins the render resolution (filming / testing)
  const pin = parseFloat(params.get('dpr'));
  let dprCap = mobile ? 2.75 : 2.5;
  if (pin > 0) { dpr = maxDpr = minDpr = dprCap = pin; }

  return {
    mobile,
    low,
    capture: params.has('capture'),
    alphaCapture: params.has('alpha'),
    // desktop: 2K surface textures and a 4K sun shadow
    // phones: 1.5K on the surfaces the camera moves close to (brick, concrete, stone)
    texSize: low ? 512 : mobile ? 1536 : 2048,
    brickSize: low ? 512 : mobile ? 1536 : 2048,
    shadows: !low,
    shadowSize: low ? 1024 : mobile ? 2048 : 4096,
    msaa: low ? 2 : 4,
    bloom: !low && !mobile,
    // phones draw straight to the screen with the browser's own 4× MSAA: no HDR
    // offscreen buffer, no resolve, no full-screen output pass (tile GPUs do this for free)
    direct: mobile || low,
    dpr,
    maxDpr,
    minDpr,
    // ceiling for dpr × detail factor; phones get more headroom for the settled frame
    dprCap,
    pinned: pin > 0,
  };
}
