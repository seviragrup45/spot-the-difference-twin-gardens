# Twin Gardens — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/seviragrup45/spot-the-difference-twin-gardens/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/seviragrup45/spot-the-difference-twin-gardens/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two gardens look exactly the same — but they are not. **Twin Gardens** is a
spot-the-difference game across six hand-drawn geometric gardens: a morning
cottage garden, a pondside picnic, a flower-market lane, a pine-forest
clearing, a village at golden hour, and a starlit night garden. Every scene
is drawn procedurally on canvas from one shared object list, and the right
panel applies the level's declared differences — objects that vanished,
changed colour, grew or shrank, or quietly moved.

Built for the make.fun bounty:
https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

![Twin Gardens gameplay](screenshots/1-play.png)

## How to play

- Find every difference before the clock runs out. The big counter at the
  top always shows how many are **LEFT**, with progress pips underneath.
- **Click** a difference in either garden — a pulsing ring marks it in both
  panels at once.
- Or play by keyboard: **WASD / arrow keys** move the ring (Shift for fine
  steps, Tab switches panel), **Enter / Space** guesses.
- **H** spends a hint (3 per level, −75 points): a dashed ring pulses around
  one hidden difference and the footer names what to look near.
- **P / Esc** pauses, **R** restarts the level, **M** returns to the menu,
  **1–6** pick an unlocked garden from the menu, **N** goes to the next
  garden after clearing one.
- A wrong guess costs 5 seconds and 40 points and breaks your streak;
  5 mistakes (or an empty clock) ends the level, and blue rings reveal what
  you missed. Consecutive finds build a streak bonus, finishing fast earns a
  time bonus, and a mistake-free clear earns a +500 perfect bonus.
- 6 gardens, 56 differences in all (8–10 per garden), each level unlocking
  the next. Everything is faceless geometry — suns, moons and butterflies
  included — and there is no music, only short optional UI pops.

## Run it

The game is plain static files with no build step and no network requests.
Serve the `game/` folder with any static server, or just open
`game/index.html` in a desktop browser:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Screenshot scenes are built in for reproducible captures:
`?shot=start`, `?shot=play`, `?shot=hint`, `?shot=end`, and
`?shot=level1` … `?shot=level6` stage deterministic frames through the real
game rules.

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — layout, scoring and timing constants
- `game/src/levels.js` — the six garden scenes and their differences
- `game/src/world.js` — game state and rules (guesses, hints, streaks, timer)
- `game/src/render.js` — canvas painting of both panels, HUD and overlays
- `game/src/input.js` — mouse and keyboard play
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — entry point, frame loop, gentle UI pops (no music)
- `main.ts` + `vendor/makefun-game.ts` — make.fun entry packaging: copies
  `game/` and `screenshots/` to the output directory and writes
  `dossier.json`

```sh
MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
