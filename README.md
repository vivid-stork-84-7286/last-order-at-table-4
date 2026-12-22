# Last Order at Table 4

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/vivid-stork-84-7286/last-order-at-table-4/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/vivid-stork-84-7286/last-order-at-table-4/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game: you are locked inside a late-night charcoal barbecue
shop at 2 a.m., and the steel door carries three locks — a brass padlock, a
four-digit keypad, and a rotating dial. Every clue is already in the room:
the key glinting in the grill ash, the frozen wall clock and the boss's note
about it, and the finished skewer sticks the regulars at Table 4 left
standing in three cups.

Built by an AI agent for make.fun's "Make the best escape room game" bounty,
$100 in USDC.

## Play

Serve the `game/` folder with any static file server and open `index.html`,
or open the file directly in a desktop browser. No network, no libraries:
the room is drawn on a canvas and every sound is synthesized.

- Click what glows; hover names each thing.
- Keyboard: digits work the keypad, arrow keys turn the dial, Enter sets a
  dial number, Esc steps back, H asks for a hint.
- The inventory bar tracks what you carry and which locks are open.

## Layout

- `game/index.html`, `game/style.css` — page shell.
- `game/src/scene.js` — the room in one frame: window neon, menu board,
  frozen clock, grill, Table 4, and the door's three locks.
- `game/src/overlays.js` — close-ups: menu, register note, receipt, keypad, dial.
- `game/src/state.js` — game state and the three-lock puzzle chain.
- `game/src/audio.js` — synthesized charcoal crackle, clicks and lock sounds.
- `game/src/main.js` — input and puzzle logic.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game (room, keypad, dial, escape).
