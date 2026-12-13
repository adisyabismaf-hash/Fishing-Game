// Gear sold at the dock shop. Rods set how far a cast flies and how much the rod soaks up a surge;
// lines set the weight they hold before snapping; lures and baits set how deep the hook sinks and
// which fish come to it (species.js weighs each kind per fish). Lures last forever; baits are used up,
// one each time a fish takes the hook, and come in packs or are cut from the day's catch.
// Rods and lines wear in hard fights and can break; the shop's workbench mends them.

export const RODS = [
  { id: 'willow', name: 'Willow Switch', price: 0, range: 1, flex: 0.1, note: 'A bent hazel wand. Short casts.' },
  { id: 'ashline', name: 'Ashline Caster', price: 120, range: 1.45, flex: 0.22, note: 'Longer casts, soaks up surges.' },
  { id: 'stormglass', name: 'Stormglass Pole', price: 420, range: 1.85, flex: 0.36, note: 'Reaches the far water. Forgiving.' },
  { id: 'ironwood', name: 'Ironwood Brute', price: 1400, range: 1.7, flex: 0.52, note: 'A river-monster rod. Bends, never quits.' },
];

export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, holdKg: 3, colour: '#e9e2c8', note: 'Holds about 3 kg.' },
  { id: 'braid', name: 'Kelp Braid', price: 90, holdKg: 8, colour: '#bfe6b0', note: 'Holds about 8 kg.' },
  { id: 'wire', name: 'Tidewire', price: 300, holdKg: 20, colour: '#f3d38a', note: 'Holds about 20 kg. Teeth cannot cut it.', biteproof: true },
  { id: 'cable', name: 'Ironbraid Cable', price: 1600, holdKg: 60, colour: '#c9ccd2', note: 'Holds about 60 kg. Teeth cannot cut it.', biteproof: true },
];

/** Reusable lures, then the baits that are used up (`pack` is how many one purchase gives). */
export const LURES = [
  { id: 'crumb', name: 'Crumb Ball', price: 0, kind: 'crumb', sink: 0.55, colour: '#e8d6a6', note: 'Bread paste. Bottom feeders love it.' },
  { id: 'spinner', name: 'Silver Spinner', price: 60, kind: 'spinner', sink: 0.35, colour: '#e6eef5', note: 'Flashes mid-water. Hunters chase it.' },
  { id: 'jig', name: 'Lead Jig', price: 80, kind: 'jig', sink: 1, colour: '#9aa3ad', note: 'Drops straight to the floor.' },
  { id: 'glow', name: 'Glowbead Jig', price: 260, kind: 'glow', sink: 1, colour: '#ffe07a', note: 'A deep jig that shines at night.' },

  { id: 'pellet', name: 'Grain Pellets', price: 15, pack: 10, bait: true, kind: 'pellet', sink: 0.5, colour: '#c99a52', note: 'For small fish. Pack of 10.' },
  { id: 'cricket', name: 'Field Crickets', price: 35, pack: 6, bait: true, kind: 'insect', sink: 0.12, colour: '#3f2f1c', note: 'Medium fish rise to them. Pack of 6.' },
  { id: 'shrimp', name: 'Grass Shrimp', price: 50, pack: 6, bait: true, kind: 'shrimp', sink: 0.65, colour: '#f0a88a', note: 'Medium fish, near the floor. Pack of 6.' },
  { id: 'meat', name: 'Raw Meat Chunk', price: 140, pack: 3, bait: true, kind: 'meat', sink: 0.85, colour: '#b8402f', note: 'For the giants: gar, arapaima, shark, conger. Pack of 3.' },
  { id: 'minnow', name: 'Live Minnow', price: 0, bait: true, fromCreel: 'small', give: 2, kind: 'smallfish', sink: 0.45, colour: '#cfd6c8', note: 'Cut from a small fish. For small-to-medium fish.' },
  { id: 'livefish', name: 'Live Baitfish', price: 0, bait: true, fromCreel: 'smallmed', give: 1, kind: 'livefish', sink: 0.55, colour: '#d9b46a', note: 'A small-to-medium fish, hooked alive. For medium fish.' },
  { id: 'cutbait', name: 'Cut Fish Chunk', price: 0, bait: true, fromCreel: 'medium', give: 2, kind: 'cutbait', sink: 0.9, colour: '#d97a6a', note: 'Cut from a medium fish. For the big ones.' },
];

/** One-off permits, sold at the workbench. */
export const PASSES = [
  { id: 'oxbow', name: 'Oxbow Ferry Pass', price: 600, note: 'A seat on the river barge up to Blackwater Oxbow.' },
];

export const GEAR = { rod: RODS, line: LINES, lure: LURES };

export function gearItem(slot, id) {
  return GEAR[slot].find((item) => item.id === id);
}

/** What mending a rod or line costs at its condition (0 broken .. 1 new). The starter gear is mended free. */
export function repairCost(slot, id, condition) {
  const item = gearItem(slot, id);
  if (!item || item.price === 0 || condition >= 1) return 0;
  const wear = 1 - condition;
  return Math.max(6, Math.round(item.price * (condition <= 0 ? 0.3 : 0.18 * wear)));
}
