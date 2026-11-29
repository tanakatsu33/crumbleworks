[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/tanakatsu33/crumbleworks/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/tanakatsu33/crumbleworks/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

# CrumbleWorks — Build It, Break It

A little engine for big ideas. An original, offline, desktop-browser physics workshop with smiling crates, bendy bridges, flying carts, and a very persuasive wrecking ball. All artwork is drawn on canvas; all sounds are synthesized. No libraries, downloads, build step, or network access.

## Play

Choose Tower, Bridge, Vehicle, or Demolition. Pick a part in the left tray, then click and drag in the yard. Grab existing parts to rearrange them. Release to let gravity take over. Pause for precision construction, then run your experiment.

- **1–5:** crate, beam, ball, wheel, wedge
- **6:** spring; click two bodies to link them
- **7:** explosive pop; click near a structure
- **8 / right-click:** erase
- **R / mouse wheel:** rotate selected or held part
- **Space:** pause / run; **S:** quarter speed; **G:** reverse gravity
- **A / D / arrow keys:** drive the preset cart left or right
- **M:** mute synthesized impact, spring, and pop sounds
- **Reset:** rebuild the current experiment; **Clear all:** empty the yard

Topple twenty parts, cross the bridge, or land your cart beyond the ramp. Rebuild and try again. The part counter and toppled score track your experiment.

## Run locally

Use Node 22.18+: `node serve.ts`, then open `http://localhost:8080`. Any plain static server with `game/` as its root also works.

Build the hand-in: `MAKEFUN_OUTPUT_DIR=/tmp/crumbleworks-output node main.ts`.

The four deterministic views in `shots.json` use the game's renderer. A `?shot=build&seed=1` URL stages a frozen inspection moment; any click or key resumes the ordinary simulation. `capture.mjs` takes JPEGs using a locally installed Playwright (set `PLAYWRIGHT_MODULE` and optionally `CHROME_PATH`). Start the server before running it.

## File map

- `game/index.html` — offline canvas page
- `game/src/main.js` — fixed 120 Hz simulation loop and drawing orchestration
- `game/src/engine.js` — convex SAT collision, angular impulse/friction solver, constraints
- `game/src/parts.js` — materials, geometry, faces, and part rendering
- `game/src/tools.js` — interactive tray, drag/rotate/erase tools, scene construction
- `game/src/world.js` — environment, crane, ground, seeded dust
- `game/src/audio.js` — gesture-unlocked WebAudio synthesis
- `game/src/shots.js` — deterministic scene staging
- `screenshots/` — unedited browser captures
- `main.ts` — static artifact hand-in and capped dossier generation
- `serve.ts` — small standard-library static server
- `vendor/makefun-game.ts` — unchanged kit dossier library

MIT licensed. Built for make.fun; no submission is performed by this repository.
