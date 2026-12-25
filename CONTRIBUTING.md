# Working on Talyn Tulaan

Plain ES modules, no build step. three.js 0.187 comes from an importmap in `index.html`.

## Rules
- One branch and one pull request per topic. Keep the diff to your topic; do not reformat files you did not need to touch.
- Run `npm run format` on files you changed (prettier, 140 columns), then `npm test`. Both must pass.
- `js/sim.js` is the fight: deterministic, 60 steps a second, no graphics, no `Math.random` (use `this.rnd()`), no DOM.
- The view never changes the result of a fight.
- Every text a player sees is a pair `[English, Mongolian]`. Write natural Mongolian Cyrillic, not word-for-word translation. Interface strings go in `T` in `js/data.js`, or in the pair table of your own module.
- Spoken lines must come out of `allLines()` in `js/story.js`, with a stable id, or they cannot be recorded. Do not change the text of a line that is already in `tools/recorded.json`: its recording would no longer match.
- Big features go in their own module (`js/tutorial.js`, `js/settings.js`, ...) with a few small hooks in `main.js`. That keeps pull requests from colliding.
- Everything must work with keyboard, gamepad and touch, on a 390 x 844 phone in both orientations, in both languages, and with `prefers-reduced-motion`.
- Original characters only. No real people, no characters or music from other games.
- Never commit keys, tokens or passwords.

## Checks
- `npm test`: rules, practice combos, balance (Node only, fast).
- `tests/*.py`: Playwright checks that drive the real game with software rendering. `tests/pw.py` serves the project folder, `tests/st3h.py` has `game()`, `shot()` and `sheetimg()`. Pictures go to `tests/out/` (not committed). `TT_DEPS` can point to a shared `node_modules`.
- `tests/impact.py`: the weight of the blows. A contact sheet per fighter, or `clean` (nothing left behind) and `rules` (the picture never changes the fight).
- `window.TT` exposes the game's internals for tests.

## Models
`blender/build.py <name>` (Python with `bpy`) builds a `.blend` and `glb_raw/<name>.glb`; `node blender/pack.mjs <root> <name>` packs it into `assets/<name>.json`, which is what the game loads. Animations are written as key poses in `blender/moves.py` and `blender/horse.py`. `assets/frames.json` holds clip lengths.
