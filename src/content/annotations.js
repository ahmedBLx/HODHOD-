/**
 * Scroll annotations — one short message for every element of the room.
 * anchor: [group name, x, y, z]  (coordinates inside that group; groups move
 *         with the exploded view, so labels stay attached)
 * from/to: visible window in % of the transformation
 * dx/dy:  label offset from the anchor dot in px (desktop; halved on mobile)
 */
const W = 'WORLD', BACK = 'WallGroup_Back', LEFT = 'WallGroup_Left', CEIL = '05_CEILING';

export const ANNOTATIONS = [
  // 01 — raw structure
  { from: 2.8, to: 11.8, anchor: [W, 2.4, 0, 1.9], dx: 70, dy: 60, title: 'Concrete slab', text: 'The level base every layer above will rest on.' },
  { from: 6.0, to: 11.8, anchor: [BACK, 0.4, 2.0, -2.25], dx: 60, dy: -110, title: 'Clay brick walls', text: '215 × 65 mm bricks in running bond — the honest shell.' },
  { from: 8.4, to: 11.8, anchor: [LEFT, -3.15, 2.82, 0.9], dx: -30, dy: -120, title: 'Ring beam & lintels', text: 'A concrete frame spans every opening and ties the walls.' },
  { from: 8.8, to: 11.8, anchor: [BACK, 2.98, 1.3, -2.4], dx: 90, dy: 30, title: 'Columns', text: 'Corners and ends carried by concrete columns.' },

  // 02 — engineering
  { from: 14.6, to: 24.6, anchor: [BACK, -0.6, 1.5, -2.24], dx: 40, dy: -130, title: 'Power conduits', text: 'Straight, logical runs chased into the brick.' },
  { from: 15.8, to: 24.6, anchor: [LEFT, -2.99, 1.7, -0.85], dx: -40, dy: 120, title: 'Data & TV line', text: 'A separate low-voltage route to the media wall.' },
  { from: 17.4, to: 24.6, anchor: [BACK, 1.7, 1.12, -2.24], dx: 90, dy: 40, title: 'Sockets & switches', text: 'Placed for the final furniture plan, not guesswork.' },
  { from: 19.6, to: 24.6, anchor: [CEIL, 1.2, 2.97, 1.95], dx: 80, dy: -40, title: 'Lighting points', text: 'Fed from above, ready for the lighting design.' },
  { from: 20.6, to: 24.6, anchor: [CEIL, -2.7, 2.83, 0.2], dx: -60, dy: -70, title: 'Concealed AC', text: 'A ducted unit hidden inside the ceiling bulkhead.' },
  { from: 22.0, to: 24.6, anchor: [CEIL, -2.75, 2.9, 1.7], dx: 40, dy: -90, title: 'Refrigerant & drain', text: 'Insulated copper and condensate lines, out of sight.' },

  // 03 — wall preparation
  { from: 28.0, to: 34.6, anchor: [BACK, -2.4, 1.9, -2.2], dx: 40, dy: -110, title: 'Mesh reinforcement', text: 'Bridges chased services so the finish won’t crack.' },
  { from: 29.4, to: 34.6, anchor: [BACK, -1.5, 0.9, -2.2], dx: 60, dy: 90, title: 'Base plaster', text: 'Levels the brick into one true plane.' },
  { from: 31.0, to: 39.4, anchor: [BACK, -0.6, 2.2, -2.2], dx: 70, dy: -80, title: 'Skim & primer', text: 'A glass-smooth surface that holds paint evenly.' },
  { from: 33.4, to: 39.4, anchor: [BACK, 0.6, 1.2, -2.2], dx: 80, dy: 70, title: 'Final paint', text: 'Warm ivory, matte — the colour the light lands on.' },

  // 04 — ceiling
  { from: 42.8, to: 51.8, anchor: [CEIL, 1.6, 2.97, -0.3], dx: 70, dy: -70, title: 'Metal framework', text: 'Suspended steel channels keep the ceiling dead level.' },
  { from: 45.4, to: 51.8, anchor: [CEIL, 2.7, 2.66, 1.0], dx: 80, dy: 60, title: 'Gypsum bulkhead', text: 'Drops at the edges to hide services and frame the room.' },
  { from: 47.6, to: 51.8, anchor: [CEIL, 1.2, 2.645, -1.95], dx: 70, dy: -60, title: 'Downlights', text: 'Recessed and glare-free, exactly where light is needed.' },
  { from: 48.4, to: 51.8, anchor: [CEIL, -0.6, 2.12, -0.3], dx: -40, dy: 110, title: 'Ring pendant', text: 'A sculptural circle of light above the coffee table.' },
  { from: 49.0, to: 51.8, anchor: [CEIL, 0.4, 2.91, 1.65], dx: 60, dy: 90, title: 'Cove LED', text: 'A shadow-gap glow washes the ceiling with soft light.' },

  // 05 — materials
  { from: 57.4, to: 66.8, anchor: [W, 1.8, 0.055, 1.4], dx: 70, dy: 60, title: 'Travertine floor', text: '750 mm tiles laid over screed and adhesive.' },
  { from: 63.4, to: 66.8, anchor: [BACK, 1.3, 1.7, -2.17], dx: 80, dy: -60, title: 'Fluted oak', text: 'Vertical slats bring rhythm, warmth and softer acoustics.' },
  { from: 64.2, to: 66.8, anchor: [BACK, -0.9, 2.3, -2.18], dx: 20, dy: -110, title: 'Stone feature wall', text: 'Book-matched travertine slabs — the room’s backdrop.' },
  { from: 65.0, to: 66.8, anchor: [LEFT, -3.14, 1.9, 1.0], dx: -40, dy: 110, title: 'Bronze glazing', text: 'Slim dark-bronze frames with smoked glass.' },
  { from: 65.0, to: 66.8, anchor: [BACK, 2.4, 1.3, -2.3], dx: 80, dy: 50, title: 'Oak door', text: 'A flush oak leaf in a matching frame.' },

  // 06 — interior design
  { from: 71.6, to: 83.8, anchor: [W, -1.2, 0.92, -1.75], dx: 30, dy: -120, title: 'Modular sofa', text: 'A deep L-shaped sofa in natural linen.' },
  { from: 75.0, to: 83.8, anchor: [W, -1.1, 0.42, -0.3], dx: -60, dy: 110, title: 'Coffee table', text: 'A travertine top on a solid oak drum.' },
  { from: 77.4, to: 83.8, anchor: [W, -0.6, 0.78, 1.4], dx: 80, dy: 50, title: 'Lounge chairs', text: 'Bouclé and cognac leather, angled for conversation.' },
  { from: 79.6, to: 83.8, anchor: [LEFT, -2.92, 2.1, -1.1], dx: -40, dy: -90, title: 'Media wall', text: 'Smoked-oak joinery with softly lit niches.' },
  { from: 81.4, to: 86.6, anchor: [LEFT, -2.85, 2.2, 1.95], dx: -30, dy: -80, title: 'Sheer curtains', text: 'Linen that softens daylight without blocking it.' },

  // 07 — final styling (before the camera moves inside)
  { from: 85.4, to: 89.6, anchor: [BACK, -0.6, 1.62, -2.15], dx: 30, dy: -120, title: 'Original artwork', text: 'An abstract piece anchors the stone wall.' },
  { from: 85.8, to: 89.6, anchor: [W, 1.5, 1.75, -1.72], dx: 80, dy: -40, title: 'Olive tree', text: 'Living green brings the room to life.' },
  { from: 86.6, to: 89.6, anchor: [W, 0.0, 0.68, -1.75], dx: 70, dy: 80, title: 'Textiles', text: 'Linen cushions and a wool throw in earth tones.' },
  { from: 87.4, to: 89.6, anchor: [LEFT, -2.85, 1.4, -2.05], dx: -50, dy: 90, title: 'Warm accent light', text: 'Lit shelves and a picture light for the evening mood.' },
];
