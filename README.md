# Kuil Nusantara — Escape the Sun Temple

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ikoshn91/makefun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ikoshn91/makefun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A bright, cheerful 2D escape room set in a sunlit Nusantara temple, built for the
[make.fun escape room bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
No dark corridors here: warm sandstone, glowing gold, fresh tropical green and a
blue sky over the roof — one iconic chamber, one giant stone door, three locks.

## The escape chain (5 steps)

1. **Take the Golden Key** from the red offering cloth on the altar.
2. **Read the carved relief** on the left wall — it hides the sky order in plain sight.
3. **Set the three glyph dials** above the sun medallion to **SUN – MOON – STAR** (Lock 1).
4. **Pull the bronze lever** to slide the great bolt aside (Lock 2). It will not move
   until the dials glow.
5. **Turn the Golden Key** in the keyhole (Lock 3) and walk out into the sunlight.

Bonus treasures: a **Sun Coin** hides in the clay pot, a **Jade Gem** glints when you
stir a torch flame, and the twin guardian statues share rotating wisdom. The staged
**Hint** button always points at your next unfinished step.

## How to play

- **Mouse / touch:** click objects to explore; hover shows a label for every hotspot.
- **Keyboard:** `1` `2` `3` turn the dials, `L` lever, `K` keyhole, `H` hint,
  `R` restart, `Esc` closes the relief close-up.
- The objective bar always tells you what just happened; inventory and the three
  lock indicators live at the bottom, timer and moves at the top.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080/
```

Or open `game/index.html` through any static file server. The game is plain
HTML canvas + ES modules with synthesized WebAudio sounds — no build step,
no external assets, no network calls.

Screenshot presets (frozen, deterministic): `?shot=cover`, `?shot=clue`,
`?shot=dial`, `?shot=open`.

## Build the entry

```sh
node main.ts           # copies game/ + screenshots/ to $MAKEFUN_OUTPUT_DIR (default /output)
                       # and writes dossier.json via vendor/makefun-game.ts
```

Two runs produce byte-identical output.

## Source layout

- `game/index.html` — canvas shell
- `game/src/config.js` — palette, room layout, hotspot geometry
- `game/src/state.js` — game state and the five-step puzzle chain
- `game/src/draw-room.js` — the sunlit chamber, door, statues, altar, lever
- `game/src/draw-hud.js` — title, objective, inventory, locks, overlays
- `game/src/input.js` — mouse / touch / keyboard hotspots
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/main.js` — animation loop, timer, screenshot presets
