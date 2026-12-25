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
- `tests/victory.py`: the end of a match. `posters <en|mn> <WxH>`, `move <id>`, `press` (nothing is skipped by a held button, nothing is left behind) and `calm`.
- `tests/places.py`: one night of the story is one place at one hour. Numbers for every chapter, `heroes` for every hero, or `sheet` for pictures.
- `window.TT` exposes the game's internals for tests.

## Places and hours
`js/places.js` holds the times of day of each place (`TIMES`) and `where(G)`, which answers "which place, which hour" for scenes, openings, fights and the lines after them. A chapter in `SAGA` has `stage` and `time`. A cut in the place of its chapter gets that light by itself: write only what is different in `look` (`speed`, `reach`, `off`), never a whole sky. For a memory in the same place, give the cut its own `time`. The wind is dead in the whole story (`air: 0`) except in the ger of the last night and in the last pictures; a memory with wind says `air: 1` in its `look`.

## Models
`blender/build.py <name>` (Python with `bpy`) builds a `.blend` and `glb_raw/<name>.glb`; `node blender/pack.mjs <root> <name>` packs it into `assets/<name>.json`, which is what the game loads. Animations are written as key poses in `blender/moves.py` and `blender/horse.py`. `assets/frames.json` holds clip lengths.

## The victory of a new fighter
The winner of a match makes one move, and on its accent the picture freezes into a poster. A new fighter needs one clip and one table entry:
1. A clip `vic` in Blender, 1.6 to 3.2 seconds, in `blender/vic.py` or in the fighter's own module. The pose on the accent is the picture, so give it a clear outline. Let the clip run on 10 to 20 frames after the accent: cloth and hair must still be moving there.
2. An entry in `VIC` in `js/victory.js`: `at` (the frame of the accent), `turn`, `foe`, `shots`, `beats`, `end` (what is heard on the accent), `look` (light and ink) and `pal` (A ground, A2 its ornament, B ink, C second colour, P paper, T small title). The comment above the table explains the fields. `sx` moves the figure to the right to make room for the name; `tall` holds what is different on a phone held upright.
3. If you like, a painter for the back (`draw`, a generator: `yield` between the slow parts) and one for the front (`fore`), made from the brushes and ornaments in `js/poster.js`.

Without an entry the fighter still gets a poster in their own colour; without the clip it stops on `win`. Look at it with `tests/victory.py move <id>`, and at 1280x720, 844x390 and 390x844 in both languages.

## A new fighter on the choosing screen
`js/select.js` draws the whole screen itself (`view.own`). A new fighter needs an entry in `POSE` (how they arrive, their move when they are taken, sounds, how hard they are to play, the small picture), a painter in `ORN` (two layers of ornament behind them) and a sign in `SIGN` (their seal). The colours come from `pal` and `look` in `js/victory.js`. Where everything stands is in the table `SLOT`. Check with `tests/select.py`: `press`, `fit`, `look <WxH> <en|mn> [ids]`, `film <id> <id>`, `calm`.
