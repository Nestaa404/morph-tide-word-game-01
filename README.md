# MORPH TIDE — a one-letter word ladder with a rising tide

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Nestaa404/morph-tide-word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Nestaa404/morph-tide-word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for the make.fun bounty **Build a Word Game People Want to Play**:
https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

## The game

Change **one letter** at a time to morph the start word into the target word.
Every step must make a real word that differs by exactly one letter.

The twist is the **flooded tile**: the tile you just changed floods for one
turn, so you cannot change the same tile twice in a row. Two **shell letters**
per level pay +50 when your new word contains them, a **rival crab** morphs
its own ladder beside you (+150 if you beat it), and the **tide meter** caps
your steps at the shortest possible ladder plus a small slack.

- 12 campaign levels (3-, 4- and 5-letter ladders) with stars and unlocks
- Daily Tide mode, BFS hints (−30), undo (−15), score breakdown per level
- Physical keyboard, mouse and on-screen keyboard; procedural WebAudio sounds
- Static files only, no network, no build step

## Play locally

```sh
node serve.ts        # then open http://localhost:8080
```

Controls: click a tile or use ←/→ to select it, type a letter (or tap the
on-screen keyboard) to morph, Backspace undoes, Enter asks for a hint,
F2 restarts, F3 mutes.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored make.fun
library. Source layout: `game/src/words.js` (dictionary + puzzles),
`morph.js` (rules + BFS), `state.js` (game state, rival, scoring),
`render.js` (screens), `input.js` (controls), `audio.js` (sounds),
`shots.js` (screenshot staging), `main.js` (entrypoint).

## License

MIT — see `LICENSE`.
