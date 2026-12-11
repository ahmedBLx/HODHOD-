/** Editorial content for the transformation overlay. Edit copy here. */
export const STAGES = [
  {
    num: '01', title: 'Raw Structure', start: 0, end: 12,
    headline: 'Every masterpiece begins with a foundation.',
    desc: 'A concrete slab, clay-brick walls and a structural frame — the honest shell every space starts from.',
    tags: ['Concrete slab', 'Clay brick', 'Columns & beams'],
  },
  {
    num: '02', title: 'Engineering', start: 12, end: 25,
    headline: 'Engineering what you don’t see.',
    desc: 'The hidden systems behind every beautiful space — power, data, lighting points and concealed air-conditioning, routed before a single finish goes on.',
    tags: ['Electrical conduits', 'Lighting points', 'Concealed HVAC'],
  },
  {
    num: '03', title: 'Wall Preparation', start: 25, end: 40,
    headline: 'Perfection lives in the details.',
    desc: 'The details that create a perfect finish — reinforcement, plaster, skim, primer and paint, layer over layer.',
    tags: ['Mesh', 'Plaster & skim', 'Primer & paint'],
  },
  {
    num: '04', title: 'Ceiling Design', start: 40, end: 52,
    headline: 'Lighting shapes the atmosphere.',
    desc: 'Light, geometry and atmosphere — a suspended gypsum ceiling with a shadow-gap cove, downlights and a sculptural pendant.',
    tags: ['Metal framework', 'Gypsum & cove', 'Layered lighting'],
  },
  {
    num: '05', title: 'Materials', start: 52, end: 67,
    headline: 'Materials give every space its character.',
    desc: 'The textures that define the space — travertine underfoot, fluted oak, a book-matched stone wall and slender bronze glazing.',
    tags: ['Travertine', 'Natural oak', 'Bronze & glass'],
  },
  {
    num: '06', title: 'Interior Design', start: 67, end: 84,
    headline: 'Designed around the way you live.',
    desc: 'Every piece has a purpose — scaled, placed and balanced around how the room will actually be lived in.',
    tags: ['Modular sofa', 'Lounge chairs', 'Media wall'],
  },
  {
    num: '07', title: 'Final Reveal', start: 84, end: 100,
    headline: 'More than design. It’s a way of living.',
    desc: 'A space designed around you — styled, softly lit and ready to be lived in.',
    tags: ['Styling', 'Art & greenery', 'Warm light'],
  },
];

/** Illustrative wall section shown during stage 03. */
export const WALL_SECTION = [
  { label: 'Brick masonry', swatch: '#9c4f34' },
  { label: 'Embedded services', swatch: '#d9d1c2' },
  { label: 'Mesh reinforcement', swatch: '#e9dcc0' },
  { label: 'Base plaster', swatch: '#a8a39a' },
  { label: 'Skim coat', swatch: '#e2dacb' },
  { label: 'Primer', swatch: '#f1ede5' },
  { label: 'Final paint', swatch: '#e7dccb' },
];

export const FORM_CONFIG = {
  /**
   * Set this to a real endpoint (Formspree, your own API, etc.) to receive
   * inquiries. While empty, the form validates and shows a demo confirmation.
   */
  endpoint: '',
};

/** "Why it matters" message for each layer in the horizontal showcase. */
export const LAYER_NOTES = [
  'Straight walls, square corners and sound openings decide how well every finish above them will sit. We start by understanding the shell.',
  'Power, data, lighting and air are planned around the final furniture layout — so nothing is surface-mounted, improvised or in the wrong place.',
  'Mesh, base plaster, skim, primer, paint. Each coat has a job, and skipping one is what cracks or shadows a wall years later.',
  'The ceiling hides the systems and sets the mood: indirect cove light, glare-free downlights and one sculptural pendant.',
  'Stone, oak and bronze chosen as one family — for touch, for warmth, and for how they look together in daylight and at night.',
  'Furniture is scaled to the room and to the way you move through it: conversation distance, clear paths, a place for everything.',
  'Art, greenery, textiles and warm accent light — the final layer that turns a finished room into your home.',
];

/** Material library. `swatch` = rendered texture file in assets/renders. */
export const MATERIALS = [
  { swatch: 'tex-brick', name: 'Clay brick', note: 'Where every room begins — warm, irregular and honest.' },
  { swatch: 'tex-concrete', name: 'Architectural concrete', note: 'The structure: slab, columns and beams.' },
  { swatch: 'tex-plaster', name: 'Mineral plaster', note: 'Soft, matte walls that hold light beautifully.' },
  { swatch: 'tex-travertine', name: 'Beige travertine', note: 'Floors and feature wall — calm, veined and timeless.' },
  { swatch: 'tex-oak', name: 'Natural oak', note: 'Fluted panels, joinery and the door.' },
  { swatch: 'tex-linen', name: 'Washed linen', note: 'Sofa, cushions and sheer curtains.' },
  { swatch: 'tex-boucle', name: 'Wool bouclé', note: 'Texture you want to touch — chairs and rug.' },
  { swatch: null, name: 'Brushed brass', note: 'Small accents: pendant, trims and hardware.' },
];

export const PALETTE = [
  { name: 'Soft ivory', hex: '#ECE4D6' },
  { name: 'Warm greige', hex: '#C9BBA6' },
  { name: 'Travertine beige', hex: '#D8C8AD' },
  { name: 'Smoked oak', hex: '#6E5440' },
  { name: 'Cognac leather', hex: '#8A4A27' },
  { name: 'Muted olive', hex: '#6F6F52' },
  { name: 'Charcoal', hex: '#1B1714' },
];
