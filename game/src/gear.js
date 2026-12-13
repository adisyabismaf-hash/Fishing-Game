// Gear sold at the dock shop. Rods set how far a cast flies and how much the rod soaks up a surge;
// lines set the weight they hold before snapping; lures set how deep the hook sinks and which fish
// come to it (species.js weighs each lure kind per fish).

export const RODS = [
  { id: 'willow', name: 'Willow Switch', price: 0, range: 1, flex: 0.1, note: 'A bent hazel wand. Short casts.' },
  { id: 'ashline', name: 'Ashline Caster', price: 120, range: 1.45, flex: 0.22, note: 'Longer casts, soaks up surges.' },
  { id: 'stormglass', name: 'Stormglass Pole', price: 420, range: 1.85, flex: 0.36, note: 'Reaches the far water. Forgiving.' },
];

export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, holdKg: 3, colour: '#e9e2c8', note: 'Holds about 3 kg.' },
  { id: 'braid', name: 'Kelp Braid', price: 90, holdKg: 8, colour: '#bfe6b0', note: 'Holds about 8 kg.' },
  { id: 'wire', name: 'Tidewire', price: 300, holdKg: 20, colour: '#f3d38a', note: 'Holds about 20 kg.' },
];

export const LURES = [
  { id: 'crumb', name: 'Crumb Ball', price: 0, kind: 'crumb', sink: 0.55, colour: '#e8d6a6', note: 'Bread paste. Bottom feeders love it.' },
  { id: 'spinner', name: 'Silver Spinner', price: 60, kind: 'spinner', sink: 0.35, colour: '#e6eef5', note: 'Flashes mid-water. Hunters chase it.' },
  { id: 'jig', name: 'Lead Jig', price: 80, kind: 'jig', sink: 1, colour: '#9aa3ad', note: 'Drops straight to the floor.' },
  { id: 'glow', name: 'Glowbead Jig', price: 260, kind: 'glow', sink: 1, colour: '#ffe07a', note: 'A deep jig that shines at night.' },
];

export const GEAR = { rod: RODS, line: LINES, lure: LURES };

export function gearItem(slot, id) {
  return GEAR[slot].find((item) => item.id === id);
}
