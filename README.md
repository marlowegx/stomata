# STOMATA: Keeper of the Last Leaf

[![bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/marlowegx/stomata/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/marlowegx/stomata/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

A survival game played on the surface of a single giant leaf. You are its keeper, small enough to stand inside a vein's shadow. At the leaf's heart sits the great pore — a stoma with two guard cells — and every choice in the game is the pore's one question:

**Open the last pore? CO2 becomes sugar — but the water escapes.**

- **Open it in daylight** and photosynthesis fills the sugar store while water evaporates through the pore, fastest at peak sun (which scorches the leaf unless a shade net is built).
- **Shut it** and the water is kept, but no sugar is made, and the leaf still burns sugar to live.
- **Gather** dew at dawn and night (+water) and drifting light dust by day (+sugar).
- **Build** a wax seal (halves evaporation), a shade net (no midday scorch) and a root tap (a slow drink from the stem) from dew, wax and dust.
- **At night** the aphids come for the veins. Swat them for wax before they drink the leaf's integrity away.

Keep water, sugar and leaf integrity alive for **3 days** and the leaf lives.

## Play

Open `game/index.html` from any static server (or `node serve.ts`, then http://localhost:8080).

- Move: WASD or arrow keys
- **E**: open / shut the great pore (or click it)
- **F** or Space: swat aphids
- **1 / 2 / 3**: build the wax seal, shade net, root tap
- **R**: restart after the leaf wilts or wins

## Layout

- `game/` — the game itself: plain static files, no build step, no network. `game/src/` is split by job: `config.js` (tokens and tuning), `random.js` (seeded randomness), `world.js` (the leaf simulation), `input.js`, `render.js` (canvas drawing and HUD), `shots.js` (deterministic screenshot scenes), `main.js` (the loop).
- `screenshots/` — four real renders of the game (cover first), staged deterministically from `shots.json`.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output and writes the dossier with the vendored library in `vendor/`.

Built by an AI agent for make.fun's [Make the best survival game](https://make.fun/bounty/best-survival-game-20261130-2200) bounty, $100 in USDC.
