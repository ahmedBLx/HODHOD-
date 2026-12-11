/**
 * Lighting: soft daylight through the window (the only shadow-casting light),
 * sky/ground fill, image-based reflections (set in SceneCanvas), and warm
 * interior fixtures that switch on during the ceiling stage.
 */
import * as THREE from 'three';

export function buildLighting(ctx, { pendantPos }) {
  const { scene, quality } = ctx;
  const g = new THREE.Group();
  g.name = '01_ENVIRONMENT_Lights';
  scene.add(g);

  const sun = new THREE.DirectionalLight('#fff0dc', 3.1);
  sun.position.set(-9, 6.2, 3.2);
  sun.target.position.set(0, 0, 0.6);
  if (quality.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
    const c = sun.shadow.camera;
    c.left = -7; c.right = 7; c.top = 7; c.bottom = -7; c.near = 1; c.far = 28;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 3;
    sun.shadow.blurSamples = 12;
  }
  g.add(sun, sun.target);

  const hemi = new THREE.HemisphereLight('#f4ece1', '#3b332b', 0.6);
  g.add(hemi);
  const fill = new THREE.DirectionalLight('#ffe8cf', 0.55);
  fill.position.set(7, 9, 8);
  g.add(fill);

  const warm = '#ffc98f';
  const points = [[-1.7, 2.5, -1.0], [1.1, 2.5, -0.8], [-1.7, 2.5, 1.2], [1.3, 2.5, 1.3]].map((p) => {
    const l = new THREE.PointLight(warm, 0, 0, 2);
    l.position.set(...p);
    g.add(l);
    return l;
  });
  const pendant = new THREE.PointLight('#ffd3a0', 0, 0, 2);
  pendant.position.copy(pendantPos).add(new THREE.Vector3(0, -0.08, 0));
  g.add(pendant);

  const spot = (pos, target) => {
    const s = new THREE.SpotLight('#ffd7a6', 0, 0, 0.45, 0.75, 2);
    s.position.set(...pos);
    s.target.position.set(...target);
    g.add(s, s.target);
    return s;
  };
  const artSpot = spot([-0.6, 2.6, -1.35], [-0.6, 1.45, -2.2]);
  const mediaSpot = spot([-2.2, 2.6, -1.1], [-2.95, 1.1, -1.1]);

  function animate(tl) {
    points.forEach((l, i) => tl.fromTo(l, { intensity: 0 }, { intensity: 2.4, duration: 2.6, ease: 'power1.inOut' }, 48.6 + i * 0.15));
    tl.fromTo(pendant, { intensity: 0 }, { intensity: 1.6, duration: 2.2 }, 49.2);
    tl.fromTo(artSpot, { intensity: 0 }, { intensity: 9, duration: 2.4 }, 86.8);
    tl.fromTo(mediaSpot, { intensity: 0 }, { intensity: 5, duration: 2.4 }, 87.2);
    // final reveal: let the interior light carry the mood
    tl.fromTo(hemi, { intensity: 0.6 }, { intensity: 0.32, duration: 5 }, 90);
    tl.fromTo(fill, { intensity: 0.55 }, { intensity: 0.12, duration: 5 }, 90);
    tl.fromTo(sun.color, { r: 1, g: 0.94, b: 0.86 }, { r: 1, g: 0.86, b: 0.7, duration: 6 }, 90);
  }

  return { animate, sun, hemi };
}
