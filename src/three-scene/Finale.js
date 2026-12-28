/**
 * FINALE — the room settles into the finale photograph.
 * The camera's last pose was solved from the photo's room edges; these are the
 * places and sizes each piece takes so it sits exactly where the photo shows it
 * (solved per piece against the photo, see the calibration notes in README).
 * Pieces glide there while the camera settles, then the photo takes over.
 */
const TARGETS = [
  ["SofaModule",0,[0.2143,-0.001,0.4727],[1.0185,1.0185,1.0185]],
  ["SofaModule",1,[0.2143,-0.001,0.4727],[1.0185,1.0185,1.0185]],
  ["SofaModule",2,[0.2143,-0.001,0.4727],[1.0185,1.0185,1.0185]],
  ["SofaChaise",0,[0.2143,-0.001,0.4727],[1.0185,1.0185,1.0185]],
  ["SofaArm",0,[0.2143,-0.001,0.4727],[1.0185,1.0185,1.0185]],
  ["SofaArm",1,[0.2143,-0.001,0.4727],[1.0185,1.0185,1.0185]],
  ["Cushion",0,[-1.8226,0.7262,-1.3758],[1.0185,1.0185,1.0185]],
  ["Cushion",1,[-1.3643,0.7262,-1.3758],[1.0185,1.0185,1.0185]],
  ["Cushion",2,[-0.7532,0.7262,-1.3758],[1.0185,1.0185,1.0185]],
  ["Cushion",3,[-0.244,0.7262,-1.3758],[1.0185,1.0185,1.0185]],
  ["Cushion",4,[0.3671,0.7262,-1.3758],[1.0185,1.0185,1.0185]],
  ["Cushion",5,[0.8254,0.7262,-1.3758],[1.0185,1.0185,1.0185]],
  ["Throw",0,[0.6421,0.5174,0.0144],[1.0185,1.0185,1.0185]],
  ["Chair_Boucle",0,[-1.7255,0.054,1.1869],[0.9456,0.9456,0.9456]],
  ["Chair_Leather",0,[0.2492,0.054,1.7241],[0.8158,0.8158,0.8158]],
  ["Table_Base",0,[-0.7566,0.2013,0.2302],[0.9822,0.9822,0.9822]],
  ["Table_Top",0,[-0.7566,0.3781,0.2302],[0.9822,0.9822,0.9822]],
  ["TableDecor",0,[-0.904,0.4076,-0.1136],[0.9822,0.9822,0.9822]],
  ["TableDecor",1,[-0.5602,0.4076,0.0828],[0.9822,0.9822,0.9822]],
  ["TableDecor",2,[-0.7075,0.4076,-0.3101],[0.9822,0.9822,0.9822]],
  ["Table_Side",0,[0.5229,0.0029,0.3005],[0.9457,0.9457,0.9457]],
  ["SideDecor",0,[0.1919,0.3282,0.6315],[0.9457,0.9457,0.9457]],
  ["Rug",0,[0.1074,0.0608,0.461],[0.9737,0.9737,0.9737]],
  ["Plant_Back",0,[1.5756,0.054,-1.677],[0.9902,0.9902,0.9902]],
  ["Plant_Front",0,[-2.2881,0.054,1.6748],[0.9438,0.9438,0.9438]],
  ["Artwork",0,[-0.5481,1.7386,-2.18],[1.0377,1.0377,1.0377]],
  ["MediaWall",0,[-0.3739,0.2013,0.1853],[0.8737,0.8737,0.8737]]
];

export function buildFinale(scene) {
  const found = {};
  scene.traverse((o) => { if (o.name) (found[o.name] ||= []).push(o); });
  const moves = [];
  TARGETS.forEach(([name, i, pos, scale]) => {
    const o = found[name] && found[name][i];
    if (o) moves.push({ o, pos, scale });
  });
  function animate(tl, at = 89.2, dur = 2.4) {
    moves.forEach(({ o, pos, scale }) => {
      tl.to(o.position, { x: pos[0], y: pos[1], z: pos[2], duration: dur, ease: 'power2.inOut' }, at);
      tl.to(o.scale, { x: scale[0], y: scale[1], z: scale[2], duration: dur, ease: 'power2.inOut' }, at);
    });
  }
  return { animate };
}
