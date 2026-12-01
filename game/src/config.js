// Design tokens and tuning for STOMATA: Keeper of the Last Leaf.
// One leaf, one keeper, one great pore. Every number the simulation uses lives here.

export const FIELD = { width: 1280, height: 720 };

export const PALETTE = {
  leafDay: '#1d7a3d',
  leafDayFar: '#0d4d26',
  leafNight: '#0a2e22',
  leafNightFar: '#041a12',
  vein: '#7fe08a',
  veinDim: '#2f9e57',
  poreGlow: '#d8ff5e',
  poreCell: '#3fae5a',
  poreCellDark: '#1c5c33',
  water: '#39c2ff',
  sugar: '#ffd23e',
  integrity: '#69e58a',
  danger: '#ff5a4e',
  ink: '#eaffea',
  panel: 'rgba(4, 32, 18, 0.78)',
  panelLine: 'rgba(160, 255, 170, 0.35)',
  aphid: '#c94f38',
  aphidEye: '#ffe9a8',
  wax: '#f5eeda',
  dew: '#8fdcff',
  dust: '#ffe97a',
  keeperBody: '#fdf6d8',
  keeperCap: '#2fbf5a',
  keeperScarf: '#ffb02e',
};

export const STEP = 1 / 60;

/** Seconds in one full day: dawn, day, dusk, night. */
export const DAY_LENGTH = 96;
export const PHASES = [
  { name: 'DAWN', until: 0.12 },
  { name: 'DAY', until: 0.52 },
  { name: 'DUSK', until: 0.64 },
  { name: 'NIGHT', until: 1.0 },
];
export const DAYS_TO_SURVIVE = 3;

export const KEEPER = { radius: 17, speed: 265, swatRange: 64, swatCooldown: 0.35 };

export const VITALS = {
  startWater: 62,
  startSugar: 35,
  startIntegrity: 100,
  evapOpenDay: 1.05,      // water per second lost through an open pore in daylight
  evapOpenNight: 0.3,
  evapClosed: 0.06,
  sugarGainOpen: 1.25,     // sugar per second of photosynthesis
  sugarMetabolism: 0.34,   // sugar per second the leaf and keeper burn
  heatScorch: 0.55,        // integrity per second at peak sun with the pore open, no net
  dryIntegrityDrain: 1.5,  // integrity per second at zero water
  starveIntegrityDrain: 0.9,
  rootTapFlow: 0.55,       // water per second once the root tap is built
};

export const CRAFTS = [
  { id: 'seal', key: '1', name: 'WAX SEAL', cost: { wax: 2 }, blurb: 'halves evaporation' },
  { id: 'net', key: '2', name: 'SHADE NET', cost: { dust: 3 }, blurb: 'no midday scorch' },
  { id: 'tap', key: '3', name: 'ROOT TAP', cost: { wax: 2, dust: 1 }, blurb: '+root water' },
];
