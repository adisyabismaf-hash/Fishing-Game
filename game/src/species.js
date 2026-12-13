// The fish of Brinewick Cove: where and when each one feeds, what it takes, how it fights, what it
// is worth at the market, and how it looks (the drawing in draw/fish.js reads `look`).
// Hours are game minutes since midnight; depth is 0 (surface) to 1 (the spot's floor).

const H = (h, m = 0) => h * 60 + m;

export const SPECIES = [
  {
    id: 'mudgill',
    name: 'Mudgill Perch',
    note: 'Bold little striped feeder of the reed shallows. Bites all day.',
    spots: ['reeds'],
    hours: [[H(5), H(21, 30)]],
    depth: [0.35, 1],
    lures: { crumb: 1, spinner: 0.6, jig: 0.2 },
    weight: [0.15, 0.9],
    pricePerKg: 18,
    rarity: 10,
    fight: { pull: 0.35, stamina: 3, runChance: 0.25, speed: 70 },
    look: { shape: 'perch', back: '#5d6b2f', belly: '#e9d58a', fin: '#d0632b', pattern: 'bars', patternColor: '#2f3a1a', size: 46 },
  },
  {
    id: 'copperbream',
    name: 'Copper Bream',
    note: 'Deep-bodied and slow, glints like a new coin. Mornings in the reeds.',
    spots: ['reeds'],
    hours: [[H(5), H(11)], [H(17), H(20)]],
    depth: [0.55, 1],
    lures: { crumb: 1, spinner: 0.2, jig: 0.4 },
    weight: [0.6, 2.6],
    pricePerKg: 22,
    rarity: 6,
    fight: { pull: 0.5, stamina: 5, runChance: 0.2, speed: 55 },
    look: { shape: 'bream', back: '#7a4a1e', belly: '#f2b866', fin: '#9b5a22', pattern: 'scales', patternColor: '#c98a3c', size: 54 },
  },
  {
    id: 'reedpike',
    name: 'Reedlance Pike',
    note: 'An ambusher with a jaw full of needles. Chases flash at dawn and dusk.',
    spots: ['reeds', 'kelp'],
    hours: [[H(5), H(8, 30)], [H(17, 30), H(21, 30)]],
    depth: [0.1, 0.6],
    lures: { crumb: 0.05, spinner: 1, jig: 0.35 },
    weight: [1.2, 6.5],
    pricePerKg: 30,
    rarity: 3,
    fight: { pull: 0.85, stamina: 6, runChance: 0.55, speed: 140 },
    look: { shape: 'pike', back: '#3f5d3a', belly: '#dfe6b8', fin: '#7d8f3c', pattern: 'spots', patternColor: '#cfd99a', size: 78 },
  },
  {
    id: 'kelpwrasse',
    name: 'Kelp Wrasse',
    note: 'Painted like a sunset, picks crabs off the kelp stalks.',
    spots: ['kelp'],
    hours: [[H(7), H(18)]],
    depth: [0.3, 0.9],
    lures: { crumb: 0.8, spinner: 0.5, jig: 0.6 },
    weight: [0.4, 2.2],
    pricePerKg: 28,
    rarity: 8,
    fight: { pull: 0.55, stamina: 4, runChance: 0.4, speed: 90 },
    look: { shape: 'wrasse', back: '#2f8a7a', belly: '#f6a15b', fin: '#e2553f', pattern: 'stripe', patternColor: '#ffd36b', size: 52 },
  },
  {
    id: 'tidemackerel',
    name: 'Tiderunner Mackerel',
    note: 'Schools in on the rising light. Fast, silver, never stops swimming.',
    spots: ['kelp'],
    hours: [[H(6), H(10)], [H(15), H(19)]],
    depth: [0.05, 0.45],
    lures: { crumb: 0.1, spinner: 1, jig: 0.3 },
    weight: [0.3, 1.4],
    pricePerKg: 26,
    rarity: 9,
    fight: { pull: 0.6, stamina: 3.5, runChance: 0.65, speed: 160 },
    look: { shape: 'mackerel', back: '#24507a', belly: '#e8eef2', fin: '#3d6f8f', pattern: 'waves', patternColor: '#0f2840', size: 50 },
  },
  {
    id: 'snapjaw',
    name: 'Banded Snapjaw',
    note: 'Grumpy and heavy-headed; dives for the kelp roots the moment it is hooked.',
    spots: ['kelp', 'trench'],
    hours: [[H(9), H(20)]],
    depth: [0.5, 1],
    lures: { crumb: 0.3, spinner: 0.3, jig: 1 },
    weight: [1.5, 7],
    pricePerKg: 34,
    rarity: 4,
    fight: { pull: 0.9, stamina: 7, runChance: 0.45, speed: 95 },
    look: { shape: 'grouper', back: '#8a3b2b', belly: '#f1d0a8', fin: '#5b2418', pattern: 'bars', patternColor: '#f3e3c4', size: 66 },
  },
  {
    id: 'ribbonfish',
    name: 'Silver Ribbonfish',
    note: 'A living blade that hangs head-up in the dusk water.',
    spots: ['kelp', 'trench'],
    hours: [[H(16, 30), H(21, 30)]],
    depth: [0.2, 0.7],
    lures: { crumb: 0, spinner: 0.9, jig: 0.7 },
    weight: [0.5, 2.4],
    pricePerKg: 48,
    rarity: 3,
    fight: { pull: 0.6, stamina: 4.5, runChance: 0.6, speed: 130 },
    look: { shape: 'ribbon', back: '#9fb4c4', belly: '#f4f8fb', fin: '#d8e6ef', pattern: 'none', patternColor: '#ffffff', size: 92 },
  },
  {
    id: 'mooncod',
    name: 'Moonscale Cod',
    note: 'Pale and patient, cruises the trench walls. Worth the long drop.',
    spots: ['trench'],
    hours: [[H(5), H(21, 30)]],
    depth: [0.45, 1],
    lures: { crumb: 0.4, spinner: 0.2, jig: 1 },
    weight: [2, 9],
    pricePerKg: 26,
    rarity: 7,
    fight: { pull: 0.75, stamina: 8, runChance: 0.3, speed: 70 },
    look: { shape: 'cod', back: '#8c8f7a', belly: '#efeedd', fin: '#6f725f', pattern: 'freckles', patternColor: '#5a5c4b', size: 72 },
  },
  {
    id: 'inkspine',
    name: 'Inkspine Eel',
    note: 'Black as squid ink, with a frilled spine. Thrashes in coils.',
    spots: ['trench', 'reeds'],
    hours: [[H(18), H(21, 30)], [H(5), H(6, 30)]],
    depth: [0.6, 1],
    lures: { crumb: 0.7, spinner: 0.1, jig: 0.8 },
    weight: [0.8, 4],
    pricePerKg: 44,
    rarity: 3,
    fight: { pull: 0.7, stamina: 6, runChance: 0.7, speed: 110 },
    look: { shape: 'eel', back: '#1d1f2b', belly: '#4b4f6a', fin: '#7d5cc4', pattern: 'none', patternColor: '#7d5cc4', size: 96 },
  },
  {
    id: 'lanterngrouper',
    name: 'Lantern Grouper',
    note: 'A trench giant that carries its own glow. Bites after the sun goes.',
    spots: ['trench'],
    hours: [[H(18, 30), H(21, 30)]],
    depth: [0.7, 1],
    lures: { crumb: 0.1, spinner: 0.2, jig: 1, glow: 1.6 },
    weight: [6, 22],
    pricePerKg: 40,
    rarity: 1.2,
    fight: { pull: 1.15, stamina: 11, runChance: 0.5, speed: 80 },
    look: { shape: 'grouper', back: '#2a3550', belly: '#c7b37a', fin: '#1a2238', pattern: 'glow', patternColor: '#ffe07a', size: 96 },
  },
  {
    id: 'glasshead',
    name: 'Glasshead Smelt',
    note: 'Nearly see-through. Swarms the surface at first light.',
    spots: ['reeds', 'kelp'],
    hours: [[H(5), H(8)]],
    depth: [0, 0.3],
    lures: { crumb: 1, spinner: 0.7, jig: 0 },
    weight: [0.05, 0.25],
    pricePerKg: 60,
    rarity: 8,
    fight: { pull: 0.2, stamina: 1.5, runChance: 0.3, speed: 120 },
    look: { shape: 'mackerel', back: '#b9dbe0', belly: '#f4fbfc', fin: '#d2ecef', pattern: 'none', patternColor: '#ffffff', size: 34, glass: true },
  },
  {
    id: 'thornray',
    name: 'Thornback Skate',
    note: 'Flat as a dinner plate, glides over the trench sand. Pulls like an anchor.',
    spots: ['trench'],
    hours: [[H(10), H(19)]],
    depth: [0.85, 1],
    lures: { crumb: 0.6, spinner: 0, jig: 0.9 },
    weight: [3, 12],
    pricePerKg: 24,
    rarity: 3,
    fight: { pull: 1, stamina: 9, runChance: 0.25, speed: 60 },
    look: { shape: 'ray', back: '#6b5b45', belly: '#e6dccb', fin: '#6b5b45', pattern: 'freckles', patternColor: '#3f3427', size: 80 },
  },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

/** True when `minute` falls inside one of the species' feeding windows. */
export function isFeeding(species, minute) {
  return species.hours.some(([from, to]) => minute >= from && minute <= to);
}

/** How keen a species is on a lure: its own taste, with the glow lure counting as a jig plus its glow bonus. */
export function lureAppeal(species, lureKind) {
  if (lureKind === 'glow') return Math.max(species.lures.glow ?? 0, (species.lures.jig ?? 0) * 0.9);
  return species.lures[lureKind] ?? 0;
}

/** A fish's length in centimetres from its weight, by its body shape. */
export function lengthFor(species, kg) {
  const k = { eel: 58, ribbon: 62, pike: 44, ray: 30, bream: 30, grouper: 34, cod: 38 }[species.look.shape] ?? 36;
  return Math.round(k * Math.cbrt(kg) + 6);
}
