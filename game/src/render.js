// Canvas drawing for STOMATA: a giant emerald leaf seen from above, its veins, the
// great glowing pore at its heart, the little keeper, what she gathers and builds,
// the aphids in the dark, and a HUD whose loudest voice is one giant WATER number.

import { CRAFTS, FIELD, PALETTE as P } from './config.js';
import { KIND_APHID, KIND_DEW, KIND_DUST, PORE, phaseAt, sunlight } from './world.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_TITLE = 'title';
export const SCREEN_OVER = 'over';
export const SCREEN_WON = 'won';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, state) {
  const sun = sunlight(state.cycle);
  const g = ctx.createLinearGradient(0, 0, FIELD.width, FIELD.height);
  g.addColorStop(0, sun > 0.05 ? P.leafDay : P.leafNight);
  g.addColorStop(1, sun > 0.05 ? P.leafDayFar : P.leafNightFar);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // The leaf blade: a pointed oval that fills the world, stem at lower left.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(70, 690);
  ctx.bezierCurveTo(60, 380, 300, 90, 700, 52);
  ctx.bezierCurveTo(1030, 24, 1240, 130, 1252, 300);
  ctx.bezierCurveTo(1262, 470, 950, 660, 560, 690);
  ctx.bezierCurveTo(360, 706, 160, 706, 70, 690);
  ctx.closePath();
  ctx.clip();
  const inner = ctx.createRadialGradient(PORE.x, PORE.y, 80, PORE.x, PORE.y, 760);
  inner.addColorStop(0, sun > 0.05 ? 'rgba(140,255,150,0.20)' : 'rgba(90,220,160,0.07)');
  inner.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = inner;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Leaf cells: a soft stipple so the surface reads as living tissue.
  ctx.fillStyle = sun > 0.05 ? 'rgba(255,255,190,0.05)' : 'rgba(160,255,220,0.04)';
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 173) % FIELD.width;
    const y = (i * 271) % FIELD.height;
    ctx.beginPath();
    ctx.arc(x, y, 9 + (i % 4) * 4, 0, 6.29);
    ctx.fill();
  }

  // Midrib and side veins.
  ctx.strokeStyle = P.vein;
  ctx.globalAlpha = 0.5 + sun * 0.3;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(70, 690);
  ctx.quadraticCurveTo(560, 470, 1246, 268);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i += 1) {
    const t = 0.16 + i * 0.13;
    const x = 70 + (1246 - 70) * t;
    const y = 690 + (268 - 690) * t - Math.sin(t * Math.PI) * 60;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 40, y - 120, x + 150, y - 190);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 70, y + 110, x + 190, y + 150);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Stem.
  ctx.strokeStyle = P.veinDim;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(16, 716);
  ctx.quadraticCurveTo(50, 700, 84, 684);
  ctx.stroke();
}

function drawBuilt(ctx, state) {
  if (state.built.tap) {
    ctx.strokeStyle = '#b98a4a';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(84, 684);
    ctx.quadraticCurveTo(300, 620, PORE.x - 90, PORE.y + 66);
    ctx.stroke();
    ctx.fillStyle = P.water;
    const pulse = (state.time * 40) % 90;
    ctx.beginPath();
    ctx.arc(150 + pulse * 4.4, 648 - pulse * 1.6, 7, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('ROOT TAP', 120, 622);
  }
  if (state.built.seal) {
    ctx.strokeStyle = P.wax;
    ctx.lineWidth = 10;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(PORE.x, PORE.y, PORE.rx + 22, PORE.ry + 18, 0, 0, 6.29);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.wax;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('WAX SEAL', PORE.x - 42, PORE.y + PORE.ry + 48);
  }
  if (state.built.net) {
    ctx.strokeStyle = 'rgba(253,246,216,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(PORE.x - 170 + i * 12, PORE.y - 190 + i * 6);
      ctx.quadraticCurveTo(PORE.x, PORE.y - 268, PORE.x + 190 - i * 10, PORE.y - 176 - i * 4);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(PORE.x - 150 + i * 62, PORE.y - 196);
      ctx.lineTo(PORE.x - 118 + i * 58, PORE.y - 132);
      ctx.stroke();
    }
    ctx.fillStyle = P.ink;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('SHADE NET', PORE.x - 46, PORE.y - 282);
  }
}

function drawPore(ctx, state) {
  const open = state.poreAnim;
  const sun = sunlight(state.cycle);
  // Glow when the pore breathes in daylight.
  if (open > 0.05) {
    const glow = ctx.createRadialGradient(PORE.x, PORE.y, 8, PORE.x, PORE.y, 190);
    glow.addColorStop(0, `rgba(216,255,94,${0.5 * open * (0.35 + sun)})`);
    glow.addColorStop(1, 'rgba(216,255,94,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(PORE.x, PORE.y, 190, 0, 6.29);
    ctx.fill();
  }
  // Two guard cells, plump crescents that part as the pore opens.
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? P.poreCell : P.poreCellDark;
    ctx.beginPath();
    ctx.ellipse(PORE.x + side * (26 + open * 30), PORE.y, 62, PORE.ry, side * 0.12, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(PORE.x + side * (26 + open * 30) - side * 14, PORE.y - 20, 22, 30, side * 0.12, 0, 6.29);
    ctx.fill();
  }
  // The mouth itself.
  ctx.fillStyle = open > 0.1 ? '#eaff8a' : '#0c3520';
  ctx.beginPath();
  ctx.ellipse(PORE.x, PORE.y, Math.max(3, open * 44), Math.max(2, open * 52), 0, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.poreOpen ? 'THE GREAT PORE · OPEN' : 'THE GREAT PORE · SHUT', PORE.x, PORE.y + PORE.ry + 30);
  ctx.textAlign = 'left';
}

function drawItems(ctx, state) {
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind === KIND_DEW) {
      ctx.fillStyle = P.dew;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y - 13);
      ctx.quadraticCurveTo(item.x + 10, item.y + 4, item.x + 8, item.y + 9);
      ctx.quadraticCurveTo(item.x, item.y + 15, item.x - 8, item.y + 9);
      ctx.quadraticCurveTo(item.x - 10, item.y + 4, item.x, item.y - 13);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(item.x - 3, item.y + 3, 3, 0, 6.29);
      ctx.fill();
    } else if (item.kind === KIND_DUST) {
      const tw = 0.7 + 0.3 * Math.sin(state.time * 4 + item.wobble);
      ctx.fillStyle = P.dust;
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(item.x, item.y, 7, 0, 6.29);
      ctx.fill();
      ctx.globalAlpha = tw * 0.35;
      ctx.beginPath();
      ctx.arc(item.x, item.y, 15, 0, 6.29);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (item.kind === KIND_APHID) {
      ctx.strokeStyle = '#7e2f1e';
      ctx.lineWidth = 3;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(item.x + s * 8, item.y + 4);
        ctx.lineTo(item.x + s * 17, item.y + 13);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(item.x + s * 9, item.y - 3);
        ctx.lineTo(item.x + s * 18, item.y - 10);
        ctx.stroke();
      }
      ctx.fillStyle = P.aphid;
      ctx.beginPath();
      ctx.ellipse(item.x, item.y, 17, 13, 0, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = P.aphidEye;
      ctx.beginPath();
      ctx.arc(item.x - 6, item.y - 4, 3.2, 0, 6.29);
      ctx.arc(item.x + 6, item.y - 4, 3.2, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = P.danger;
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.fillText('!', item.x - 3, item.y - 22);
    }
  }
}

function drawKeeper(ctx, state) {
  const k = state.keeper;
  if (k.swatFlash > 0) {
    ctx.strokeStyle = 'rgba(255,210,62,0.9)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(k.x, k.y, 52, -0.6, 1.5);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(k.x, k.y + 18, 17, 6, 0, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = P.keeperBody;
  ctx.beginPath();
  ctx.arc(k.x, k.y, 17, 0, 6.29);
  ctx.fill();
  // Leaf cap.
  ctx.fillStyle = P.keeperCap;
  ctx.beginPath();
  ctx.ellipse(k.x, k.y - 10, 15, 8, -0.25, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(k.x + 8, k.y - 15);
  ctx.quadraticCurveTo(k.x + 24, k.y - 24, k.x + 27, k.y - 10);
  ctx.quadraticCurveTo(k.x + 16, k.y - 8, k.x + 8, k.y - 15);
  ctx.fill();
  // Scarf and eyes.
  ctx.fillStyle = P.keeperScarf;
  ctx.fillRect(k.x - 12, k.y + 4, 24, 6);
  ctx.fillStyle = '#20301c';
  ctx.beginPath();
  ctx.arc(k.x + k.face * 4 - 5, k.y - 1, 2.4, 0, 6.29);
  ctx.arc(k.x + k.face * 4 + 5, k.y - 1, 2.4, 0, 6.29);
  ctx.fill();
}

function bar(ctx, x, y, w, value, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x, y, w, 16, 8);
  ctx.fill();
  ctx.fillStyle = color;
  if (value > 0.5) {
    roundRect(ctx, x, y, Math.max(10, (w * value) / 100), 16, 8);
    ctx.fill();
  }
  ctx.fillStyle = P.ink;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(`${label} ${Math.round(value)}`, x + 2, y - 5);
}

function drawHud(ctx, state) {
  const phase = phaseAt(state.cycle);
  const sun = sunlight(state.cycle);

  // Day and phase, with a sun/moon dial.
  ctx.fillStyle = P.panel;
  roundRect(ctx, 18, 16, 252, 74, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelLine;
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText(`DAY ${Math.min(state.day, 3)} · ${phase}`, 34, 52);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(state.poreOpen ? 'pore open: sugar up, water out' : 'pore shut: water kept, no sugar', 34, 76);
  // Dial: an arc the sun marker rides by day; a moon rides it by night.
  const cx = 648;
  const cy = 60;
  ctx.strokeStyle = P.panelLine;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 30, Math.PI, 0);
  ctx.stroke();
  const ang = Math.PI - state.cycle * Math.PI * 1.45;
  const mx = cx + Math.cos(ang) * 30;
  const my = cy - Math.sin(Math.max(0, Math.sin(ang))) * 30 - (sun > 0 ? 0 : -34);
  ctx.fillStyle = sun > 0.02 ? P.sugar : '#cfe6ff';
  ctx.beginPath();
  ctx.arc(sun > 0.02 ? mx : cx + 22, sun > 0.02 ? cy - Math.sin(ang) * 30 : cy - 26, 10, 0, 6.29);
  ctx.fill();

  // The giant WATER readout: the number a thumbnail must carry.
  ctx.fillStyle = P.panel;
  roundRect(ctx, 986, 16, 276, 118, 14);
  ctx.fill();
  ctx.strokeStyle = P.panelLine;
  ctx.stroke();
  ctx.fillStyle = P.water;
  ctx.beginPath();
  ctx.moveTo(1018, 34);
  ctx.quadraticCurveTo(1036, 58, 1032, 70);
  ctx.quadraticCurveTo(1018, 82, 1006, 70);
  ctx.quadraticCurveTo(1002, 58, 1018, 34);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('WATER', 1046, 46);
  ctx.font = '900 62px system-ui, sans-serif';
  ctx.fillStyle = state.water < 25 ? P.danger : P.water;
  ctx.fillText(`${Math.round(state.water)}%`, 1044, 106);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, 1002, 116, 244, 10, 5);
  ctx.fill();
  ctx.fillStyle = P.water;
  if (state.water > 1) {
    roundRect(ctx, 1002, 116, (244 * state.water) / 100, 10, 5);
    ctx.fill();
  }

  bar(ctx, 700, 34, 250, state.sugar, P.sugar, 'SUGAR');
  bar(ctx, 700, 78, 250, state.integrity, state.integrity < 30 ? P.danger : P.integrity, 'LEAF INTEGRITY');

  // Inventory strip.
  ctx.fillStyle = P.panel;
  roundRect(ctx, 18, 640, 430, 62, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelLine;
  ctx.stroke();
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillStyle = P.dew;
  ctx.fillText(`DEW ×${state.inv.dew}`, 36, 678);
  ctx.fillStyle = P.wax;
  ctx.fillText(`WAX ×${state.inv.wax}`, 168, 678);
  ctx.fillStyle = P.dust;
  ctx.fillText(`DUST ×${state.inv.dust}`, 296, 678);

  // Craft cards.
  CRAFTS.forEach((craft, i) => {
    const x = 640 + i * 208;
    const built = state.built[craft.id];
    const afford = Object.entries(craft.cost).every(([item, n]) => state.inv[item] >= n);
    ctx.fillStyle = P.panel;
    roundRect(ctx, x, 640, 196, 62, 12);
    ctx.fill();
    ctx.strokeStyle = built ? P.sugar : P.panelLine;
    ctx.stroke();
    ctx.fillStyle = built ? P.sugar : afford ? P.ink : 'rgba(234,255,234,0.5)';
    ctx.font = '800 15px system-ui, sans-serif';
    const cost = Object.entries(craft.cost).map(([item, n]) => `${n} ${item}`).join(' + ');
    ctx.fillText(`${craft.key} ${craft.name}`, x + 12, 664);
    ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.fillText(built ? 'BUILT · ' + craft.blurb : `${cost} · ${craft.blurb}`, x + 12, 686);
  });

  // Controls hint.
  ctx.fillStyle = 'rgba(234,255,234,0.85)';
  ctx.font = '600 14.5px system-ui, sans-serif';
  ctx.fillText('Move WASD/arrows · E open/shut the pore · F swat aphids', 22, 622);

  if (state.warning) {
    ctx.fillStyle = 'rgba(120, 18, 8, 0.85)';
    roundRect(ctx, 330, 148, 620, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe1dc';
    ctx.font = '700 15.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.warning, 640, 171);
    ctx.textAlign = 'left';
  }

  // Floaters.
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.fillStyle = f.color;
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
}

function drawNightShade(ctx, state) {
  const sun = sunlight(state.cycle);
  if (sun >= 0.98) return;
  ctx.fillStyle = `rgba(3, 10, 30, ${0.52 * (1 - sun)})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

export function drawWorld(ctx, state, screen) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawLeaf(ctx, state);
  drawBuilt(ctx, state);
  drawItems(ctx, state);
  drawPore(ctx, state);
  drawKeeper(ctx, state);
  drawNightShade(ctx, state);
  drawHud(ctx, state);

  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(3, 26, 14, 0.55)';
    roundRect(ctx, 56, 120, 700, 168, 16);
    ctx.fill();
    ctx.fillStyle = P.poreGlow;
    ctx.font = '900 74px system-ui, sans-serif';
    ctx.fillText('STOMATA', 84, 196);
    ctx.fillStyle = P.ink;
    ctx.font = '700 25px system-ui, sans-serif';
    ctx.fillText('Keeper of the Last Leaf', 86, 234);
    ctx.font = '600 18.5px system-ui, sans-serif';
    ctx.fillText('Open the last pore? CO2 becomes sugar — but the water escapes.', 86, 266);
  }
  if (screen === SCREEN_OVER || screen === SCREEN_WON) {
    ctx.fillStyle = 'rgba(2, 14, 8, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = screen === SCREEN_WON ? P.poreGlow : P.danger;
    ctx.font = '900 64px system-ui, sans-serif';
    ctx.fillText(screen === SCREEN_WON ? 'THE LEAF LIVES' : 'THE LEAF HAS WILTED', 640, 300);
    ctx.fillStyle = P.ink;
    ctx.font = '700 23px system-ui, sans-serif';
    ctx.fillText(
      screen === SCREEN_WON
        ? `Three days kept. Gathered ${state.gathered} · aphids swatted ${state.swatted} · integrity ${Math.round(state.integrity)}%`
        : `The pore's trade ran dry on day ${state.day}. Press R to keep another leaf.`,
      640, 348);
    ctx.textAlign = 'left';
  }
}
