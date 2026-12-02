# sunpatch-garden-20261201

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Av1anJay/sunpatch-garden-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Av1anJay/sunpatch-garden-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden is a cozy browser gardening game: plant carrots, tomatoes, sunflowers, pumpkins, strawberries and corn across 24 beds, water them with the can in hand, and harvest through Spring, Summer and Autumn. Every bed shows its growth stage (Seed, Sprout, Growing, RIPE, Wilted), soil moisture carries overnight, rain waters for free, in-season crops sell for +35% at the shop, and daily orders pay bonus coins for the crops they ask for. Seed and harvest inventory, season calendar, order board, synthesized birdsong and water sounds — a complete loop with title, shop, pause and season-complete screens.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Controls: WASD/arrows move · mouse + click use tool · 1-6 choose seed · Q watering can · E harvest basket · B shop · N sleep to next day · P pause · M mute.

## Layout

- `game/` — the static game (open `game/index.html` from any static server; no network, no build step)
- `game/src/` — one file per job: `config`, `world`, `render`, `input`, `audio`, `shots`, `main`, `random`
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game (see `shots.json`)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
