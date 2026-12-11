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
