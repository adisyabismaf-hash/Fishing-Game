// The four places the boat can anchor (the last needs a ferry pass and a long trip). Each has its own water colour, floor depth (in metres, shown
// on the HUD, and in pixels of the cross-section), scenery and a crowd of fish that live there.

export const SPOTS = [
  {
    id: 'reeds',
    key: '1',
    name: 'Reedmouth Shallows',
    blurb: 'Warm, brown-green water where the river meets the cove.',
    depthMetres: 3,
    floorY: 520,
    water: { top: '#5f8f7a', bottom: '#20362c', tint: 'rgba(140, 170, 90, 0.10)' },
    scenery: 'reeds',
    population: 11,
  },
  {
    id: 'kelp',
    key: '2',
    name: 'Kelp Shelf',
    blurb: 'Clear blue over a forest of kelp. Fast fish, bright colours.',
    depthMetres: 9,
    floorY: 620,
    water: { top: '#3f8fb0', bottom: '#0d3047', tint: 'rgba(60, 160, 140, 0.08)' },
    scenery: 'kelp',
    population: 12,
  },
  {
    id: 'trench',
    key: '3',
    name: 'Lantern Trench',
    blurb: 'Where the shelf drops away. Cold, dark and heavy fish.',
    depthMetres: 28,
    floorY: 690,
    water: { top: '#2a5f86', bottom: '#040c1c', tint: 'rgba(20, 40, 90, 0.14)' },
    scenery: 'trench',
    population: 10,
  },
  {
    id: 'oxbow',
    key: '4',
    name: 'Blackwater Oxbow',
    blurb: 'Up the river, a still loop of tea-dark water under drowned trees. Giants live here.',
    depthMetres: 7,
    floorY: 640,
    water: { top: '#6a6a3a', bottom: '#1c1a0e', tint: 'rgba(120, 100, 40, 0.12)' },
    scenery: 'oxbow',
    population: 10,
    travelMinutes: 70,
    pass: 'oxbow',
  },
];

export const SPOT_BY_ID = Object.fromEntries(SPOTS.map((s) => [s.id, s]));

/** The spot after `id` in the list, wrapping round, for the travel key. */
export function nextSpot(id) {
  const i = SPOTS.findIndex((s) => s.id === id);
  return SPOTS[(i + 1) % SPOTS.length];
}
