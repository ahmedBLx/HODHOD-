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

/* ======================= v3: full website content ======================= */

export const LAYER_NAMES = ['Structure', 'Electrical & HVAC', 'Wall preparation', 'Ceiling & lighting', 'Flooring & finishes', 'Furniture', 'Styling'];

export const SERVICES_FULL = [
  {
    title: 'Interior Design', lede: 'One coherent design for the whole space — from layout to the last detail.',
    includes: ['Brief & lifestyle study', 'Concept direction & mood', 'Lighting concept', 'Furniture & decor selection'],
    receive: ['Concept presentation', 'Furniture & finish schedules', 'Styling plan'],
    layers: [3, 4, 5, 6],
  },
  {
    title: 'Space Planning', lede: 'Layouts that make a space feel larger, calmer and easier to live in.',
    includes: ['Site measurement review', 'Zoning & circulation', 'Furniture layout options', 'Storage planning'],
    receive: ['Layout plans (options)', 'Final furniture plan'],
    layers: [0, 5],
  },
  {
    title: '3D Visualization', lede: 'See the finished room before a single wall is touched.',
    includes: ['3D model of your space', 'Material & lighting studies', 'Revisions on key views'],
    receive: ['Photoreal still views', 'Layer/axonometric studies'],
    layers: [0, 1, 2, 3, 4, 5, 6],
  },
  {
    title: 'Material Selection', lede: 'Stone, timber, textiles and metals chosen as one family.',
    includes: ['Material palette', 'Samples review', 'Finish coordination across rooms'],
    receive: ['Material board', 'Finish schedule'],
    layers: [2, 4],
  },
  {
    title: 'Custom Furniture Design', lede: 'Pieces drawn for the room they belong to.',
    includes: ['Joinery & media walls', 'Bespoke tables, shelving, storage', 'Detail drawings for makers'],
    receive: ['Design drawings', 'Material & finish specs'],
    layers: [5],
  },
];

/** Service finder: starting point → typical layers + services. */
export const FINDER = [
  { key: 'shell', label: 'Raw shell', sub: 'Bare brick & concrete', layers: [0, 1, 2, 3, 4, 5, 6], services: [0, 1, 2, 3, 4],
    note: 'You’re at layer 01 — the full transformation. We plan structure checks, services and every finish before anything is built.' },
  { key: 'semi', label: 'Semi-finished', sub: 'Plastered, no finishes', layers: [3, 4, 5, 6], services: [0, 2, 3, 4],
    note: 'The shell and services are in. Ceiling, lighting, materials and furniture are where the room gets its character.' },
  { key: 'reno', label: 'Finished — renovating', sub: 'Living in it, wants change', layers: [1, 2, 3, 4, 5, 6], services: [0, 1, 2, 3],
    note: 'We check what’s behind the walls first, then rework layout, light and finishes with minimal disruption.' },
  { key: 'furnish', label: 'Just furnishing', sub: 'Finishes stay as they are', layers: [5, 6], services: [0, 1, 4],
    note: 'We work with your existing finishes and focus on layout, furniture, lighting accents and styling.' },
];

export const PROCESS_STEPS = [
  { title: 'Discovery call', what: 'We talk through your space, how you live, your timeline and the budget range you have in mind.',
    get: 'A clear next step and what to prepare.', need: 'Your brief — the project planner on this site covers it.' },
  { title: 'Site visit & survey', what: 'We see the space, check its condition and confirm measurements and existing services.',
    get: 'A survey of the existing space.', need: 'Access to the site and any existing drawings.' },
  { title: 'Concept & space plan', what: 'Layout options, zoning and a design direction for mood, light and materials.',
    get: 'Layout options and a concept presentation.', need: 'Feedback and a chosen direction.' },
  { title: '3D visualization & materials', what: 'The room is modelled in 3D and the material palette is refined with samples.',
    get: 'Photoreal views and a material board.', need: 'Approval of views and finishes.' },
  { title: 'Technical coordination', what: 'Electrical, lighting, ceiling, joinery and finish details are drawn and coordinated.',
    get: 'Drawings and schedules for the build.', need: 'Sign-off before work starts.' },
  { title: 'Execution follow-up', what: 'The layers go in — services, walls, ceiling, floors, joinery — checked against the design.',
    get: 'Progress updates at key milestones.', need: 'Quick decisions when site questions come up.' },
  { title: 'Styling & handover', what: 'Furniture, art, textiles and accent light are placed. The room is finished and handed over.',
    get: 'A finished, styled space.', need: 'Nothing — just move in.' },
];

export const CHECKLIST = [
  'Floor plan or rough sketch with dimensions',
  'Photos or a short video of the space today',
  'Which rooms are included in the project',
  'A budget range you are comfortable with',
  'Your ideal timeline or move-in date',
  'Furniture or pieces you want to keep',
  '3–5 images of spaces you love',
  'Anything that must not change',
];

export const FAQ = [
  { q: 'Do you take projects that start from bare brick?', a: 'Yes — that is exactly what the transformation on our home page shows. Starting from the raw shell lets us plan services, light and finishes together from day one.' },
  { q: 'Can I see the design before any work begins?', a: 'Yes. We model your space in 3D and share realistic views and material studies, so decisions are made before anything is built.' },
  { q: 'Can you work with furniture I already own?', a: 'Tell us in your brief. We plan around pieces you want to keep and design the rest of the room to suit them.' },
  { q: 'Do you design only one room or a whole home?', a: 'Both. The planner lets you describe the size and type of space, and we scope the project from there.' },
  { q: 'What should I prepare before we talk?', a: 'A floor plan or sketch, photos of the space, a budget range and your timeline. The checklist on the Process page has the full list.' },
  { q: 'How do I start?', a: 'Use the project planner. It takes about two minutes and gives us everything we need for a useful first conversation.' },
];

/** Project planner options. */
export const PLANNER = {
  types: ['Apartment', 'Villa / House', 'Office', 'Retail / Hospitality', 'Other'],
  timing: ['As soon as possible', 'In 1–3 months', 'In 3–6 months', 'Just exploring'],
  budget: ['Prefer to discuss', 'Economy', 'Mid-range', 'Premium', 'Luxury'],
  styles: [
    { key: 'warm', name: 'Warm minimal', colors: ['#ECE4D6', '#C9BBA6', '#8A6A4C'] },
    { key: 'stone', name: 'Stone & oak', colors: ['#D8C8AD', '#A47A4F', '#6E5440'] },
    { key: 'dark', name: 'Dark luxe', colors: ['#1B1714', '#6E5440', '#B48F58'] },
    { key: 'soft', name: 'Soft contemporary', colors: ['#F1EDE5', '#CFC2AD', '#7A7A5C'] },
  ],
};
