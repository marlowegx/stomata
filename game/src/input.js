// Keyboard and mouse: arrows or WASD walk the keeper, E (or a click on the pore)
// opens and shuts the great pore, F or Space swats aphids, 1/2/3 build.

import { CRAFTS } from './config.js';

export function createInput() {
  const held = new Set();
  const pressed = { toggle: false, swat: false, build: null, restart: false };

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    held.add(key);
    if (key === 'e') pressed.toggle = true;
    if (key === 'f' || key === ' ') pressed.swat = true;
    if (key === 'r') pressed.restart = true;
    const craft = CRAFTS.find((c) => c.key === key);
    if (craft) pressed.build = craft.id;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  }
  function onKeyUp(event) {
    held.delete(event.key.toLowerCase());
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    move() {
      const x = (held.has('arrowright') || held.has('d') ? 1 : 0) - (held.has('arrowleft') || held.has('a') ? 1 : 0);
      const y = (held.has('arrowdown') || held.has('s') ? 1 : 0) - (held.has('arrowup') || held.has('w') ? 1 : 0);
      const len = Math.hypot(x, y) || 1;
      return { x: x / len * (x || y ? 1 : 0), y: y / len * (x || y ? 1 : 0) };
    },
    take() {
      const out = { ...pressed };
      pressed.toggle = false;
      pressed.swat = false;
      pressed.build = null;
      pressed.restart = false;
      return out;
    },
    pokeToggle() {
      pressed.toggle = true;
    },
  };
}
