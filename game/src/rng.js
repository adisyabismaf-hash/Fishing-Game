// A small seeded random generator (mulberry32), so a seed always replays the same fish, bites and
// screenshots. The game keeps one stream for the world and makes others for one-off scenes.

export function createRng(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + (hi - lo) * next(),
    int: (lo, hi) => Math.floor(lo + (hi - lo + 1) * next()),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    /** Picks from [{ weight, ... }] in proportion to weight. */
    weighted(list) {
      const total = list.reduce((sum, item) => sum + item.weight, 0);
      let roll = next() * total;
      for (const item of list) {
        roll -= item.weight;
        if (roll <= 0) return item;
      }
      return list[list.length - 1];
    },
  };
}

/** Hashes a string to a 32-bit seed, so names can seed their own streams. */
export function seedFrom(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
