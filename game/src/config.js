// Fixed numbers the whole game shares: the logical canvas, the waterline, the day's clock and the
// feel of casting and fighting. Every other module reads these instead of hard-coding its own.

/** The logical frame. The canvas is scaled to fit the window but always drawn at this size. */
export const VIEW = { width: 1280, height: 720 };

/** Y of the water's surface, and of the seabed at the deepest point of the cross-section. */
export const WATERLINE = 300;
export const SEABED = 690;

/** Where the boat floats and where the rod tip sits when the rod is level. */
export const BOAT = { x: 210, y: WATERLINE - 6 };

/** One simulation step, in seconds. The loop runs fixed steps so a seed always replays the same. */
export const STEP = 1 / 60;

/** The day: it starts at dawn and the angler heads home at night. Minutes since midnight. */
export const DAY = {
  start: 5 * 60,
  end: 21 * 60 + 30,
  /** Game minutes that pass per real second while the line is out or the boat is idle. */
  minutesPerSecond: 2.2,
  /** Game minutes a trip between spots costs. */
  travelMinutes: 35,
};

/** Casting: how the power meter swings and how far a full cast flies on the weakest rod. */
export const CAST = {
  meterSpeed: 1.35,
  baseRange: 520,
  minRange: 140,
  flightSeconds: 0.9,
  sinkSpeed: 70,
};

/** The fight: how tension builds and how long the line survives over its limit. */
export const FIGHT = {
  reelSpeed: 92,
  reelTension: 0.62,
  slackDecay: 0.85,
  snapGrace: 0.55,
  slipSeconds: 2.6,
  steerRelief: 0.38,
};

/** Coins the angler starts with on the first morning. */
export const START_COINS = 40;

/** localStorage key for the save. */
export const SAVE_KEY = 'brinewick-cove-save-v1';
