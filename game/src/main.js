// Entry point: wires the leaf simulation, input and renderer together, runs the
// fixed-step loop, and stages a deterministic scene when the URL asks for ?shot=.

import { FIELD, STEP } from './config.js';
import { createInput } from './input.js';
import { drawWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, EVENT_OVER, EVENT_WON, PORE } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shotName = params.get('shot');

let world = createWorld(seed);
let screen = SCREEN_TITLE;
let started = false;

const input = createInput();
canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
  const y = ((event.clientY - rect.top) / rect.height) * FIELD.height;
  if (Math.hypot(x - PORE.x, y - PORE.y) < 190) input.pokeToggle();
  started = true;
});
window.addEventListener('keydown', () => { started = true; }, { once: false });

if (shotName) {
  const staged = stageShot(shotName, world);
  drawWorld(ctx, world.state, staged.screen);
  window.__shotDone = true;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    const actions = input.take();
    if (actions.restart && (world.state.over || world.state.won)) {
      world = createWorld(seed);
      screen = SCREEN_TITLE;
      started = false;
    }
    while (acc >= STEP) {
      acc -= STEP;
      if (!started) break;
      const event = world.step(STEP, input.move(), actions);
      actions.toggle = false;
      actions.swat = false;
      actions.build = null;
      if (event & EVENT_OVER) screen = SCREEN_OVER;
      else if (event & EVENT_WON) screen = SCREEN_WON;
      else if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
    }
    drawWorld(ctx, world.state, screen);
    const status = document.getElementById('status');
    if (status) {
      status.textContent = `Day ${world.state.day}. Water ${Math.round(world.state.water)} percent, sugar ${Math.round(world.state.sugar)}, leaf integrity ${Math.round(world.state.integrity)}. The great pore is ${world.state.poreOpen ? 'open' : 'shut'}.`;
    }
  }
  requestAnimationFrame(frame);
}
