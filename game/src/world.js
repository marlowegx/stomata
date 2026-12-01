// The leaf simulation: one keeper on one giant leaf, one great pore (a stoma with two
// guard cells) that trades water for sugar, dew and light dust to gather, aphids that
// come at night to bite the veins, and three things to build before the leaf dries.
// Pure state and rules; drawing lives in render.js, keys in input.js.

import { CRAFTS, DAY_LENGTH, DAYS_TO_SURVIVE, FIELD, KEEPER, PHASES, VITALS } from './config.js';
import { makeRandom, range } from './random.js';

export const EVENT_OVER = 1;
export const EVENT_WON = 2;

export const KIND_DEW = 'dew';
export const KIND_DUST = 'dust';
export const KIND_APHID = 'aphid';

export const PORE = { x: FIELD.width / 2, y: FIELD.height / 2 + 26, rx: 118, ry: 74 };

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

export function phaseAt(cycle) {
  for (const phase of PHASES) if (cycle < phase.until) return phase.name;
  return 'NIGHT';
}

/** Sun strength 0..1 across the cycle: peaks mid-day, zero at night. */
export function sunlight(cycle) {
  if (cycle < 0.06 || cycle > 0.66) return 0;
  const t = (cycle - 0.06) / 0.6;
  return Math.sin(t * Math.PI);
}

export function createWorld(seed) {
  const next = makeRandom(seed * 7919 + 13);
  const state = {
    time: 0,
    day: 1,
    cycle: 0.3, // start mid-morning, pore already working
    water: VITALS.startWater,
    sugar: VITALS.startSugar,
    integrity: VITALS.startIntegrity,
    poreOpen: true,
    poreAnim: 1,
    keeper: { x: PORE.x - 190, y: PORE.y + 96, face: 1, swatTimer: 0, swatFlash: 0 },
    inv: { dew: 0, wax: 0, dust: 0 },
    built: { seal: false, net: false, tap: false },
    items: [],
    floaters: [],
    aphidTimer: 4,
    dewTimer: 2,
    dustTimer: 1,
    over: false,
    won: false,
    gathered: 0,
    swatted: 0,
    warning: '',
  };

  function spawn(kind, x, y) {
    state.items.push({ kind, x, y, vx: 0, vy: 0, active: true, bite: 0, wobble: next() * 6.28 });
  }

  // Opening scatter: dew from the dawn, dust on the light, so the first screen is a world.
  for (let i = 0; i < 4; i += 1) spawn(KIND_DEW, range(next, 140, 1140), range(next, 130, 620));
  for (let i = 0; i < 3; i += 1) spawn(KIND_DUST, range(next, 140, 1140), range(next, 130, 620));

  function floater(text, x, y, color) {
    state.floaters.push({ text, x, y, color, life: 1.1 });
  }

  function canAfford(craft) {
    return Object.entries(craft.cost).every(([item, n]) => state.inv[item] >= n);
  }

  function build(craftId) {
    const craft = CRAFTS.find((c) => c.id === craftId);
    if (!craft || state.built[craftId] || !canAfford(craft)) return false;
    for (const [item, n] of Object.entries(craft.cost)) state.inv[item] -= n;
    state.built[craftId] = true;
    floater(`${craft.name} BUILT`, PORE.x, PORE.y - 130, '#ffe97a');
    return true;
  }

  function togglePore() {
    state.poreOpen = !state.poreOpen;
    floater(state.poreOpen ? 'PORE OPEN: CO2 in, water out' : 'PORE SHUT: water kept, no sugar',
      PORE.x, PORE.y - 130, state.poreOpen ? '#d8ff5e' : '#8fdcff');
  }

  function swat() {
    const k = state.keeper;
    if (k.swatTimer > 0) return;
    k.swatTimer = KEEPER.swatCooldown;
    k.swatFlash = 0.18;
    for (const item of state.items) {
      if (!item.active || item.kind !== KIND_APHID) continue;
      const d = Math.hypot(item.x - k.x, item.y - k.y);
      if (d < KEEPER.swatRange + 16) {
        item.active = false;
        state.swatted += 1;
        if (next() < 0.55) {
          state.inv.wax += 1;
          floater('+1 WAX', item.x, item.y - 18, '#f5eeda');
        } else {
          floater('APHID SWATTED', item.x, item.y - 18, '#ffd23e');
        }
      }
    }
  }

  function step(dt, move, actions) {
    if (state.over || state.won) return 0;
    state.time += dt;
    const prevCycle = state.cycle;
    state.cycle += dt / DAY_LENGTH;
    if (state.cycle >= 1) {
      state.cycle -= 1;
      state.day += 1;
      if (state.day > DAYS_TO_SURVIVE) {
        state.won = true;
        return EVENT_WON;
      }
    }
    if (prevCycle < 0.64 && state.cycle >= 0.64) {
      floater(`NIGHT ${state.day}: the aphids are coming`, FIELD.width / 2, 120, '#ff8a7a');
    }

    const sun = sunlight(state.cycle);
    const phase = phaseAt(state.cycle);
    const k = state.keeper;

    // Keeper movement, kept on the leaf.
    k.x = clamp(k.x + move.x * KEEPER.speed * dt, 60, FIELD.width - 60);
    k.y = clamp(k.y + move.y * KEEPER.speed * dt, 96, FIELD.height - 52);
    if (move.x !== 0) k.face = move.x > 0 ? 1 : -1;
    k.swatTimer = Math.max(0, k.swatTimer - dt);
    k.swatFlash = Math.max(0, k.swatFlash - dt);

    if (actions.toggle) togglePore();
    if (actions.swat) swat();
    if (actions.build) build(actions.build);

    state.poreAnim += ((state.poreOpen ? 1 : 0) - state.poreAnim) * Math.min(1, dt * 5);

    // The great trade: an open pore drinks CO2 and makes sugar, and leaks water.
    const sealFactor = state.built.seal ? 0.5 : 1;
    if (state.poreOpen) {
      state.sugar += VITALS.sugarGainOpen * (0.25 + sun) * dt;
      const evap = (phase === 'NIGHT' ? VITALS.evapOpenNight : VITALS.evapOpenDay * (0.4 + sun));
      state.water -= evap * sealFactor * dt;
      if (sun > 0.82 && !state.built.net) {
        state.integrity -= VITALS.heatScorch * dt;
        state.warning = 'PEAK SUN: the open pore is scorching the leaf — shut it or build the SHADE NET';
      }
    } else {
      state.water -= VITALS.evapClosed * sealFactor * dt;
    }
    if (state.built.tap) state.water += VITALS.rootTapFlow * dt;
    state.sugar -= VITALS.sugarMetabolism * dt;
    if (state.water <= 0) {
      state.water = 0;
      state.integrity -= VITALS.dryIntegrityDrain * dt;
      state.warning = 'NO WATER: the leaf is drying out — gather dew, shut the pore';
    }
    if (state.sugar <= 0) {
      state.sugar = 0;
      state.integrity -= VITALS.starveIntegrityDrain * dt;
      if (!state.warning) state.warning = 'NO SUGAR: open the pore in daylight to photosynthesise';
    }
    if (state.warning && state.water > 4 && state.sugar > 4 && !(state.poreOpen && sun > 0.82)) state.warning = '';
    state.water = clamp(state.water, 0, 100);
    state.sugar = clamp(state.sugar, 0, 100);
    state.integrity = clamp(state.integrity, 0, 100);

    // Spawns: dew condenses at dawn and night, light dust drifts by day, aphids hunt at night.
    state.dewTimer -= dt;
    if (state.dewTimer <= 0) {
      state.dewTimer = range(next, 5, 9);
      if (phase === 'DAWN' || phase === 'NIGHT' || phase === 'DUSK') {
        spawn(KIND_DEW, range(next, 120, 1160), range(next, 130, 630));
      }
    }
    state.dustTimer -= dt;
    if (state.dustTimer <= 0) {
      state.dustTimer = range(next, 4, 8);
      if (sun > 0.15) spawn(KIND_DUST, range(next, 120, 1160), range(next, 130, 630));
    }
    state.aphidTimer -= dt;
    if (state.aphidTimer <= 0) {
      state.aphidTimer = range(next, 3.2, 6);
      if (phase === 'NIGHT') {
        const edge = next();
        const x = edge < 0.5 ? 40 : FIELD.width - 40;
        spawn(KIND_APHID, x, range(next, 160, 600));
      }
    }

    // Items: pickups on touch; aphids walk to the nearest vein point and bite.
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === KIND_APHID) {
        const tx = PORE.x + Math.sin(item.wobble) * 190;
        const ty = PORE.y + Math.cos(item.wobble * 1.3) * 120;
        const dx = tx - item.x;
        const dy = ty - item.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 26) {
          item.x += (dx / d) * 44 * dt;
          item.y += (dy / d) * 44 * dt;
        } else {
          item.bite += dt;
          state.integrity -= 0.85 * dt;
          if (item.bite > 0.9) {
            item.bite = 0;
            floater('APHID BITE −INTEGRITY', item.x, item.y - 22, '#ff5a4e');
          }
        }
        continue;
      }
      const d = Math.hypot(item.x - k.x, item.y - k.y);
      if (d < KEEPER.radius + 17) {
        item.active = false;
        state.gathered += 1;
        if (item.kind === KIND_DEW) {
          state.inv.dew += 1;
          state.water = clamp(state.water + 4, 0, 100);
          floater('+DEW +4 WATER', item.x, item.y - 18, '#8fdcff');
        } else {
          state.inv.dust += 1;
          state.sugar = clamp(state.sugar + 3, 0, 100);
          floater('+LIGHT DUST +3 SUGAR', item.x, item.y - 18, '#ffe97a');
        }
      }
    }
    state.items = state.items.filter((item) => item.active);

    for (const f of state.floaters) {
      f.life -= dt;
      f.y -= 26 * dt;
    }
    state.floaters = state.floaters.filter((f) => f.life > 0);

    if (state.integrity <= 0) {
      state.over = true;
      return EVENT_OVER;
    }
    return 0;
  }

  return { state, step, build, togglePore, swat, PORE };
}
