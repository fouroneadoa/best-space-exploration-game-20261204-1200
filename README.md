# PERIAPSIS — Best Space Exploration Game

[![make.fun](https://img.shields.io/badge/make.fun-bounty-7b5cff)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Every litre burned at periapsis buys three times the range.** A survey ship
crosses 24 systems to the Vela Gate on 240 litres of fuel — and fuel is air
too: every litre burned is an hour of crew air. Burn at closest approach or
the storm behind you catches the ship first.

## The priced decision (the whole game)

Each burn system opens a periapsis window. The choice is the loop:

| Choice | Cost | Range | Storm |
| ------ | ---- | ----- | ----- |
| **BURN NOW** at periapsis | −8 L | **+2.1 AU** | — |
| **HOLD** (late burn) | −8 L | +0.7 AU | +2 h |

Same price, a third of the range. Twenty burns, twenty decisions, one ledger
that has to add up: **160 + 24 + 28 + 28 = 240 L** (burns, scans, landings,
reserve). The debrief prints the ledger and checks the sum on screen.

## What is in the game

- **24 named systems** on the Vela Reach — Sol Gate to Vela Gate — each with a
  world, a hazard or a yield, and a place in the route.
- **40 anomalies** (2 per burn leg), **30 discoveries** worth $1,260,
  **24 feats**, a 4-person crew (one is lost to a radiation storm on the hard
  run), hull, air and a storm that never stops closing.
- **Scan vs land**: scan an orbit for 2 L before you land for 14 L — a blind
  landing wastes fuel on barren rock. **Jettison** a sample (−$40) for +0.8 AU
  when fuel runs low.
- **The hard run, scripted**: fly the optimal line and arrive at Vela Gate
  with 28 L left, 14 H of air, hull 62%, 3 of 4 crew — grade B+, "ARRIVED,
  SCARRED". Every screenshot is a real render of the game's own code.

## Play

Serve `game/` and open `index.html` (or `node serve.ts` from the kit's
starter layout), then:

- **W/S** thrust · **A/D** steer · **[1]** burn now · **[2]** hold ·
  **[E]** scan · **[L]** land · **[J]** jettison · **[C]** star chart ·
  **Enter** start / restart

## Screenshots

1. `1-cover` — the final burn: Vela Gate, storm 1 h out, fuel 36 L.
2. `2-depart` — the first slingshot out of Sol Gate.
3. `3-chart` — the star chart at system 12, scan-vs-land decision.
4. `4-debrief` — arrival: the fuel ledger, the 30 discoveries, the feats.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, unchanged).

## About

Built for the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
($175, 72 hours, top 50 share the pool). Original code, Node standard library
only, no network requests, no assets borrowed from anywhere.
