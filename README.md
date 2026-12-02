# Ember Garden — a lantern-beetle arcade harvest
[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Alfani03/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Alfani03/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Pip the lantern beetle guards the night garden. Blight spores drift down
out of the dark — shoot them with pollen, grab the falling dewdrops, and
survive wave after wave as the blight thickens.

## How it plays

- **Move:** arrows / WASD / mouse. **Shoot:** Space or click.
  **Dash:** Shift — a short invulnerable burst that pops spores it crosses.
  **Pause:** P. **Mute:** M. **Instant restart:** R.
- **Score** sits at the top, **lives** as hearts in the top-right corner,
  **wave** at the top-left. Game over shows the final score, the wave
  reached, and the spore that took Pip down.
- **Risk pays:** kills up close score double (**BRAVE!**), grazing a
  spore is +5, and every kill inside 2.5 s builds the combo multiplier
  (up to x5). A hot combo fires twin bolts.
- **Waves escalate:** motes drift, wisps weave, pods split in two when
  popped, armoured husks take three hits and may drop a heart. A spore
  that lands breaks your combo — don't let the garden go dark.
- **Sound** is synthesized live with WebAudio (original blips, chimes
  and a quiet pentatonic loop). No audio files, no network, nothing to
  download — the whole game is static files under `game/`.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are real renders of the game's own code, staged with
`?shot=title|play|wave|over&seed=7` (see `shots.json`).

## License

MIT — see `LICENSE`.
