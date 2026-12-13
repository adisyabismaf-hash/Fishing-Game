// The fish of Brinewick Cove: where and when each one feeds, what it takes, how it fights, what it
// is worth at the market, and how it looks (the drawing in draw/fish.js reads `look`).
// Hours are game minutes since midnight; depth is 0 (surface) to 1 (the spot's floor).

const H = (h, m = 0) => h * 60 + m;

export const SPECIES = [
  {
    id: 'mudgill',
    size: 'small',
    aggressive: false,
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
    size: 'smallmed',
    aggressive: false,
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
    size: 'medium',
    aggressive: true,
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
    size: 'smallmed',
    aggressive: false,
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
    size: 'smallmed',
    aggressive: true,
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
    size: 'medium',
    aggressive: true,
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
    size: 'medium',
    aggressive: true,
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
    size: 'medium',
    aggressive: false,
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
    size: 'medium',
    aggressive: true,
    name: 'Inkspine Eel',
    note: 'Black as squid ink, with a frilled spine. Thrashes in coils.',
    spots: ['trench', 'reeds'],
    hours: [[H(18), H(23)], [H(5), H(6, 30)]],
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
    size: 'big',
    aggressive: false,
    name: 'Lantern Grouper',
    note: 'A trench giant that carries its own glow. Bites after the sun goes.',
    spots: ['trench'],
    hours: [[H(18, 30), H(23)]],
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
    size: 'small',
    aggressive: false,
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
    size: 'medium',
    aggressive: false,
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
  {
    id: 'oxbowshiner',
    name: 'Oxbow Shiner',
    size: 'small',
    aggressive: false,
    note: 'A flick of tin in the tea-brown water. Everything eats it.',
    spots: ['oxbow'],
    hours: [[H(5), H(20)]],
    depth: [0.1, 0.6],
    lures: { crumb: 0.9, spinner: 0.4, jig: 0.1 },
    weight: [0.04, 0.2],
    pricePerKg: 55,
    rarity: 10,
    fight: { pull: 0.18, stamina: 1.4, runChance: 0.35, speed: 125 },
    look: { shape: 'mackerel', back: '#8f8a5a', belly: '#f3efd6', fin: '#c9a54a', pattern: 'stripe', patternColor: '#d9d2a6', size: 32 },
  },
  {
    id: 'piranha',
    name: 'Red-bellied Piranha',
    size: 'big',
    aggressive: true,
    note: 'Small, but all teeth. Only wire line holds it.',
    spots: ['oxbow'],
    hours: [[H(6), H(11)], [H(15), H(20, 30)]],
    depth: [0.2, 0.8],
    lures: { crumb: 0.2, spinner: 0.35, jig: 0.15 },
    weight: [0.3, 1.6],
    pricePerKg: 46,
    rarity: 6,
    fight: { pull: 0.7, stamina: 3, runChance: 0.6, speed: 150, bitesLine: true },
    look: { shape: 'piranha', back: '#6f7682', belly: '#d8452f', fin: '#8a3b2b', pattern: 'freckles', patternColor: '#c9ccd2', size: 44 },
  },
  {
    id: 'alligatorgar',
    name: 'Alligator Gar',
    size: 'big',
    aggressive: true,
    note: 'An armoured hunter with a beak of fangs. Lies still, then rolls.',
    spots: ['oxbow'],
    hours: [[H(5), H(9)], [H(17), H(23)]],
    depth: [0.05, 0.55],
    lures: { crumb: 0, spinner: 0.35, jig: 0.1 },
    weight: [6, 38],
    pricePerKg: 16,
    rarity: 2.2,
    fight: { pull: 1.05, stamina: 12, runChance: 0.5, speed: 115 },
    look: { shape: 'gar', back: '#4d5a3a', belly: '#d9d2a8', fin: '#5d5232', pattern: 'spots', patternColor: '#26301c', size: 150 },
  },
  {
    id: 'arapaima',
    name: 'Arapaima',
    size: 'big',
    aggressive: false,
    note: 'The river giant, scales edged in red. Needs the heaviest gear.',
    spots: ['oxbow'],
    hours: [[H(9), H(17)]],
    depth: [0.35, 1],
    lures: { crumb: 0, spinner: 0.12, jig: 0.08 },
    weight: [18, 75],
    pricePerKg: 14,
    rarity: 1.1,
    fight: { pull: 1.4, stamina: 20, runChance: 0.6, speed: 105 },
    look: { shape: 'arapaima', back: '#4a5340', belly: '#c9b98a', fin: '#a8352a', pattern: 'scales', patternColor: '#b8452f', size: 176 },
  },
  {
    id: 'sevengill',
    name: 'Sevengill Shark',
    size: 'big',
    aggressive: true,
    note: 'A trench shark with seven gill slits. Its teeth part any line but wire.',
    spots: ['trench'],
    hours: [[H(5), H(7)], [H(17), H(23)]],
    depth: [0.3, 1],
    lures: { crumb: 0, spinner: 0.15, jig: 0.2, glow: 0.3 },
    weight: [18, 58],
    pricePerKg: 12,
    rarity: 0.7,
    fight: { pull: 1.35, stamina: 18, runChance: 0.6, speed: 150, bitesLine: true },
    look: { shape: 'shark', back: '#5d6670', belly: '#d9dde0', fin: '#4a525b', pattern: 'freckles', patternColor: '#3c434b', size: 170 },
  },
  {
    id: 'conger',
    name: 'Giant Conger',
    size: 'big',
    aggressive: true,
    note: 'A sea eel thick as an arm, out of its rock hole after dark.',
    spots: ['trench'],
    hours: [[H(19), H(23)]],
    depth: [0.7, 1],
    lures: { crumb: 0.1, spinner: 0, jig: 0.25, glow: 0.2 },
    weight: [8, 40],
    pricePerKg: 15,
    rarity: 1,
    fight: { pull: 1.2, stamina: 14, runChance: 0.45, speed: 95 },
    look: { shape: 'eel', back: '#4a4a40', belly: '#a8a690', fin: '#3a3a30', pattern: 'none', patternColor: '#3a3a30', size: 190 },
  },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

/**
 * What each size of fish takes as natural bait, 0 (never) to over 1 (loves it). Small fish nibble
 * pellets; small-to-medium fish take a live minnow; medium fish take crickets, shrimp or a live
 * baitfish; the big ones want cut fish or meat. A species can override any of these in `lures`.
 */
export const BAIT_TASTE = {
  small: { pellet: 1.25, insect: 0.6, shrimp: 0.4, smallfish: 0, livefish: 0, cutbait: 0.05, meat: 0 },
  smallmed: { pellet: 0.45, insect: 0.8, shrimp: 0.8, smallfish: 1.25, livefish: 0.3, cutbait: 0.2, meat: 0.05 },
  medium: { pellet: 0.1, insect: 1.1, shrimp: 1.1, smallfish: 0.8, livefish: 1.3, cutbait: 0.5, meat: 0.3 },
  big: { pellet: 0, insect: 0.1, shrimp: 0.25, smallfish: 0.4, livefish: 0.9, cutbait: 1.4, meat: 1.4 },
};

export const SIZE_NAMES = { small: 'small fish', smallmed: 'small-to-medium fish', medium: 'medium fish', big: 'big fish' };

/** Night, for the moonlight rule: after dusk or before first light. */
export function isNight(minute) {
  return minute >= 20 * 60 || minute < 5 * 60 + 20;
}

/**
 * True when the species is feeding at `minute`. `env` is the day's weather (weather.js): in rain the
 * aggressive hunters feed all day, and on a bright moonlit night the calm fish keep feeding too.
 */
export function isFeeding(species, minute, env = null) {
  if (species.hours.some(([from, to]) => minute >= from && minute <= to)) return true;
  if (!env) return false;
  if (env.rain && species.aggressive) return true;
  if (env.moonlit && !species.aggressive && isNight(minute)) return true;
  return false;
}

/** How keen a species is on a lure or bait kind: its own taste, else its size class's taste for natural bait. */
export function lureAppeal(species, lureKind) {
  if (lureKind === 'glow') return Math.max(species.lures.glow ?? 0, (species.lures.jig ?? 0) * 0.9);
  if (species.lures[lureKind] != null) return species.lures[lureKind];
  return BAIT_TASTE[species.size]?.[lureKind] ?? 0;
}

/** A fish's length in centimetres from its weight, by its body shape. */
export function lengthFor(species, kg) {
  const k = { shark: 46, eel: 58, ribbon: 62, pike: 44, ray: 30, bream: 30, grouper: 34, cod: 38, gar: 52, arapaima: 50, piranha: 26 }[species.look.shape] ?? 36;
  return Math.round(k * Math.cbrt(kg) + 6);
}
