// Deterministic screenshot scenes behind ?shot=cover|play|night|end. Each scene sets
// the real simulation to a moment a player actually reaches — mid-morning with the
// pore open, dusk with a wax seal built, the aphid night, the third dawn — and lets
// the renderer draw exactly that frame. Same seed, same frame, every time.

import { KIND_APHID, KIND_DEW, KIND_DUST } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';

function item(kind, x, y) {
  return { kind, x, y, vx: 0, vy: 0, active: true, bite: 0, wobble: x * 0.01 + y * 0.013 };
}

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'play') {
    s.cycle = 0.585; // dusk: dew condensing, the day's sugar banked
    s.water = 57;
    s.sugar = 44;
    s.inv = { dew: 2, wax: 2, dust: 1 };
    s.built.seal = true;
    s.keeper.x = 838;
    s.keeper.y = 470;
    s.items.push(item(KIND_DEW, 906, 452), item(KIND_DEW, 300, 250), item(KIND_DUST, 520, 210));
    for (let i = 0; i < 24; i += 1) world.step(1 / 60, { x: 0.4, y: -0.2 }, {});
    return { screen: SCREEN_PLAY };
  }
  if (name === 'night') {
    s.cycle = 0.82; // deep night: pore shut, aphids on the veins
    s.day = 1;
    s.water = 48;
    s.sugar = 39;
    s.integrity = 84;
    s.poreOpen = false;
    s.poreAnim = 0;
    s.inv = { dew: 1, wax: 2, dust: 3 };
    s.built.seal = true;
    s.keeper.x = 760;
    s.keeper.y = 330;
    s.keeper.swatFlash = 0.15;
    s.items.push(item(KIND_APHID, 806, 300), item(KIND_APHID, 560, 470), item(KIND_APHID, 430, 260), item(KIND_DEW, 980, 540));
    s.warning = 'APHIDS ON THE VEINS: swat them (F) before they drink the leaf';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    s.cycle = 0.1; // the third dawn
    s.day = 3;
    s.water = 52;
    s.sugar = 61;
    s.integrity = 78;
    s.gathered = 14;
    s.swatted = 6;
    s.inv = { dew: 2, wax: 1, dust: 2 };
    s.built = { seal: true, net: true, tap: true };
    s.won = true;
    return { screen: SCREEN_WON };
  }
  // cover: mid-morning, the pore wide and glowing, the keeper at her post.
  s.cycle = 0.22;
  s.water = 41;
  s.sugar = 58;
  s.keeper.x = 452;
  s.keeper.y = 482;
  s.items.push(item(KIND_DEW, 1050, 200), item(KIND_DUST, 240, 520));
  for (let i = 0; i < 12; i += 1) world.step(1 / 60, { x: 0, y: 0 }, {});
  return { screen: SCREEN_TITLE };
}
