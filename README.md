# SKYFALL HARBOR

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/nightride0211-png/skyfall-harbor-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/nightride0211-png/skyfall-harbor-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**The sea hangs over the town, and every fish you pull down lowers the sky.**

A fishing game played upward. Skyfall Harbor sits on a dry seabed beneath a
hanging ocean. Wren fishes from the pier into the sky-sea overhead, reeling
fish *down* out of the water above the rooftops. Every kilogram landed sinks
the sea closer to the town: heavy fish pay the 1,200-shell harbor debt
fastest, and drown the market soonest. Sell before the water touches the
rooftops — or cut the line and spare the town.

## How to play

- **Mouse** aims the cast; **hold SPACE / mouse** to charge, release to cast up.
- When the ring flashes **BITE!**, tap SPACE / click to set the hook.
- **Hold** to reel, **release** when the fish surges — tension and strain are
  on screen, and lines snap.
- **C** = Mercy Cut: free a giant, save the sky, lose the catch.
- **1–6** choose a sky-reef, **B** cycles bait, **M** market, **L** logbook,
  **Enter** sells the bucket, **Q** mutes, **R** fishes another day.
- The day runs 06:00–18:00. It ends when Pell rings the Drowning Bell or the
  sky-sea reaches the rooftops at 18 m. Pay Nix 1,200 shells to win; Old
  Marlowe's rival tally runs all day either way.

## What's in the harbor

- **36 named species** in a logbook (six per reef, tier 1–6, up to *Skyfall Itself*)
- **6 sky-reefs**: Lantern Shallows, Bell Tower Deep, Hanging Kelp Forest,
  The Upside Wreck, Storm Mouth, The Drowned Throne
- **8 baits** and **6 rods** at Mama Suri's stall, **12 market orders** with bonuses
- **14 townsfolk**, **48 dialogue lines**, **6 named moves** (Sky-Hook Surge,
  Roof-Skim Feint, Bell-Tone Set, Kelp-Thread, Mercy Cut, Droplet Dash)
- Sky-height gauge, debt bar, day clock, rival tally, weather & tide table,
  day summary showing exactly what the day was worth
- Procedural WebAudio (sea hush, splashes, bells) — no audio files, no network

## Run it

Static files, no build step: serve `game/` with any static server and open
`index.html` in desktop Chrome. It plays fully offline.

Hand-in program (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` and writes `dossier.json`.

Screenshots are deterministic staged renders of the real game:
`game/index.html?shot=1..4&seed=13` (see `shots.json`).

## Source layout

`game/src/config.js` (world, reefs, baits, rods, orders, dialogue) ·
`species.js` (the 36 fish) · `world.js` (state and rules) · `art.js`
(painterly scene) · `panels.js` (dense HUD, market, logbook, summary) ·
`render.js` (frame composition) · `input.js` · `audio.js` · `shots.js` ·
`market.js` · `main.js` (boot and loop).

MIT licence. Built for the make.fun fishing-game bounty.
