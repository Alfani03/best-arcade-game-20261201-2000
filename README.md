# Lumen Moth — Lantern Run
[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Alfani03/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Alfani03/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game: guide a glowmoth through a night garden, gather
pollen, dodge thornwasps, dusk mites and thorn seeds, and shoot light pulses.
Collecting pollen close to a wasp pays a +25 Dare bonus, and quick collections
build a combo multiplier. Wasps drop power-ups — Shield Lantern (one free hit),
Rapid Light (double fire, 8s), Pollen Magnet (8s) — and every 5th wave the
Thorn Queen boss arrives with a health bar and seed attacks; beating her pays
+200. Waves get faster and denser; three lives, instant restart, best score saved.

## How to play

- Move: Arrow keys / WASD / mouse
- Shoot: Space / click
- Pause: P — Mute: M — Restart after game over: R or click
- Score is at the top, lives (hearts) top right, wave top left.
- Game over shows the final score, wave reached, wasps down and best combo.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page, canvas only, no network
- `game/src/config.js` — tuning and wave table
- `game/src/audio.js` — WebAudio synth sounds and music, no audio files
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/entities.js` — moth, wasps, seeds, pollen, bullets, sparks
- `game/src/waves.js` — wave director and spawning
- `game/src/powerups.js` — Shield / Rapid / Magnet drops and timers
- `game/src/boss.js` — Thorn Queen boss movement and seed attacks
- `game/src/render.js` — all drawing, HUD, title and game-over screens
- `game/src/main.js` — loop, collisions and scoring
- `game/src/shots.js` — deterministic screenshot staging (`?shot=start|play|boss|end`)
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

## License

MIT — see `LICENSE`.
