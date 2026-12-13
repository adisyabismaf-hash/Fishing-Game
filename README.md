# Fishing-Game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/adisyabismaf-hash/Fishing-Game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/adisyabismaf-hash/Fishing-Game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Brinewick Cove** is a fishing day on a small boat, from first light to the lantern hour. Cast from the
*Salt Wren*, watch the fish under the boat come to your lure, strike when the float plunges, and fight
each one on a line that snaps if you reel through its runs. Weigh the catch on the spring scale, sell the
creel at Gull & Gaff Tackle, buy a longer rod or a stronger line, and close the day in the Tide Ledger.
Everything is drawn and voiced in code: no images, no sound files, no network.

![The cover: a Banded Snapjaw on a tight line at dusk](screenshots/1-fight.jpg)

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

## How to play

| Moment | Keys and mouse |
| --- | --- |
| Cast | Hold **Space** or the left mouse button to charge, release to cast |
| Set depth | **W / S**, arrow keys or the mouse wheel raise and drop the lure |
| Strike | When the float plunges and **!** shows, press Space or click (a nibble only twitches it: striking then spooks the fish) |
| Fight | Hold to reel; let go when the fish runs; lean the rod against the run with **A / D** |
| Travel | **1** Reedmouth Shallows, **2** Kelp Shelf, **3** Lantern Trench (costs half an hour) |
| Shop, journal, home | **B** Gull & Gaff Tackle, **J** the Angler's Journal, **H** row home and open the Tide Ledger |
| Sound | **M** mutes |

Twelve species feed at different spots, depths and hours, and each takes some lures better than others:
the Crumb Ball draws bottom feeders that like a still bait, the Silver Spinner draws hunters when it moves,
the jigs go to the floor, and the Glowbead Jig shines for the trench giants after dark. Rods set how far a
cast flies and how much they soak up a run; lines set the weight they hold before snapping.

## Layout

- `main.ts` hands the entry in: copies `game/` and `screenshots/` to the output and writes `dossier.json`
  with the kit's `vendor/makefun-game.ts` (unchanged).
- `game/src/` holds one job per file: `cast.js`, `bite.js`, `fight.js`, `school.js` (the fish under the
  boat), `species.js`, `spots.js`, `gear.js`, `shop.js`, `ledger.js`, `clock.js`, `session.js` (screens and
  phases), `input.js`, `audio.js` (Web Audio synthesis), `shots.js` (the screenshot scenes) and `draw/`
  for the sky, water, fish, boat, HUD and panels.
- `screenshots/` are the game's own renders, staged by `?shot=fight|bite|catch|ledger` with seed 7.

## Licence

MIT, see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
