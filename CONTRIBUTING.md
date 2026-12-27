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
- `tests/boxes.py`: the boxes of the rules over the real fighters, one sheet per fighter.
- `tests/impact.py`: the weight of the blows. A contact sheet per fighter, or `clean` (nothing left behind) and `rules` (the picture never changes the fight).
- `tests/victory.py`: the end of a match. `posters <en|mn> <WxH>`, `move <id>`, `press` (nothing is skipped by a held button, nothing is left behind) and `calm`.
- `tests/places.py`: one night of the story is one place at one hour. Numbers for every chapter, `heroes` for every hero, or `sheet` for pictures.
- `tests/newcomer.py`: somebody who has never seen the game. Alone it checks what they are told; `walk <story|cpu|learn> [en|mn] [WxH] [wait|press|skip] [pics] [pad]` counts seconds, presses and words up to the first fight. `node tests/newcomer.mjs 120 0` lets people who only mash play the first fights on Easy (1, 2: Normal, Hard).
- `tests/arena.py`: the choice of an arena and the VS moment. Alone it presses everything there is; `pics <en|mn> <WxH>`, `hours`, `vs` and `cost` for pictures and numbers.
- `window.TT` exposes the game's internals for tests.

## Süren's banner
Her pole is the ninth banner itself: `LEN`, `DISC` and `DR` in `blender/suren.py` are the numbers of `tug()` in `blender/props.py`, and a bare ninth pole in a scene is `s.tug(...)` at size 1. Who moves the wood: her right hand keeps its place on it (`G` metres from the butt) in every blow, the left one is the guide. It may change its place only while the butt is on the ground or the pole stands almost still, one hand at a time. Her clips are a `Form`: every part of the body has keys of its own (`f.k(frame, part=value)`), so that hips, chest, hands and iron begin and arrive one after the other; `f.swing(over, to, ...)` carries the iron along a circle, `pk`/`pb` put the butt on the ground, `sp` turns all of her. `python3 blender/suren.py [clip ...]` poses every frame without building anything and says in numbers whether these rules hold and where the pole goes through her or through the ground. `python3 blender/strip.py <clip ...> [foe=1.6]` draws clips as strips, with the paths of both ends. A clip `<move>N` is shown instead of `<move>` when somebody stands chest to chest; it has the same frames (js/suren.js). Then `node tests/staff.mjs` and `python3 tests/film.py`. `a.kit.tie(n)` shows n of the nine tufts of hair on the disc; a cast in a scene can say `tie: n`, otherwise `view.tied` in `js/main.js` answers: in her own story one for each night behind her, elsewhere none.

## How the game loads
`view.load` fetches what the home page shows (the last fighter, the props, the people: about 11 MB) and then opens it; everybody else (about 50 MB) comes behind it. `view.full` says that all are here. Until then only the home page, the settings and the controls page may open: anything that needs an `Actor` goes through `later()` in `js/main.js`, which shows the bar and waits. The small portraits are pictures in `assets/faces/at_<id>.webp`; run `python3 tests/portraits.py` after a change to a head (`check` tells whether one is out of date). Tests set `TT_ALL` and wait for everything; `tests/start.py [megabits]` looks at the start itself.

## The practice room
`js/lab.js` is the logic (places, what the opponent does, reactions, recordings, saved moments, bars, the punish drill) and draws nothing; `js/labmenu.js` is the menu, the bar and the shortcuts; `js/meter.js` the frame meter and the key history. A new setting: a line in `OPT`, its words in `W` of `js/labmenu.js`, a row on a page in `PAGE`. A new ready-made situation: a line in `PRESET` and two words. COUNTER and PUNISH stay English in both languages. Checks: `node tests/lab.mjs` (in `npm test`), `tests/lab.py` (presses everything), `tests/lab.py pics <en|mn> <WxH> [touch]`.

## Combo practice
`js/combos/<id>.js` is the list of one fighter, `js/combos.js` explains the fields and the groups, `js/trials.js` is the list on screen and the room. Look for combos with `node tools/combos.mjs <id> find [mid|corner] [off|counter|punish] [steps]`, check them with `echo "lp hp s2 | corner | punish" | node tools/combos.mjs <id>`. `tests/trials.mjs` asks that every combo works against all nine, two frames late, and from both sides.

## Places and hours
`js/places.js` holds the times of day of each place (`TIMES`) and `where(G)`, which answers "which place, which hour" for scenes, openings, fights and the lines after them. A chapter in `SAGA` has `stage` and `time`. A cut in the place of its chapter gets that light by itself: write only what is different in `look` (`speed`, `reach`, `off`), never a whole sky. For a memory in the same place, give the cut its own `time`. The wind is dead in the whole story (`air: 0`) except in the ger of the last night and in the last pictures; a memory with wind says `air: 1` in its `look`.

## Whose story it is
The story is Süren's: she is first in `ORDER` (js/data.js), and "Story" begins with her. `IDS` in the same file is another list, the order in the ids of recordings and scenes (`khuder-suren`): never sort it anew. A hero who has lines of their own in the nights gets an entry in `BY` (js/saga.js) with a table like the one in `js/suren_lines.js`: a string is a line everybody hears, an object is a new one, and its `n` makes its id (`saga_5su_k0`). Nothing may say who cut the banners before night 9, titles and menus included. Check: `tests/hers.py` presses the sheet and plays to all three endings, `tests/hers.py pics <en|mn> <WxH> [ids]` shows every cut.

## Arenas
`ARENAS` in `js/places.js` lists the places one can choose, with their hours in the order of the day; `HOURS` and `PLAIN` name the hours, `ARENA_TEXT` in `js/data.js` has the big name (a `|` where it may break) and the one line, and `KIT` says what a place has only as an arena: the river of the Orkhon, the ice of Khuvsgul (`js/water.js`), the nine poles of the Altai. The story never gets these. A new arena also needs an entry in `INK` (its flat colours), `FLY` (the flight of the camera), `CALL` (its sound), `PICTURE` (its tile) and `ORNAMENT` in `js/arena.js`. A new fighter gets a pose for the VS in `POSE` in `js/clash.js`; without one they stand in `idle`.

## Models
`blender/build.py <name>` (Python with `bpy`) builds a `.blend` and `glb_raw/<name>.glb`; `node blender/pack.mjs <root> <name>` packs it into `assets/<name>.json`, which is what the game loads. Animations are written as key poses in `blender/moves.py` and `blender/horse.py`; the gaits of the horse and their footfalls are in `blender/stride.py`. `assets/frames.json` holds clip lengths.

## Seen from close by
`blender/finer.py` has what a face needs that fills the screen; Süren uses all of it, anybody else can: `Portrait` (a face painted larger, with strokes that swell and taper, and the same four expressions), `comb`, `plait` and `wisps` for hair with `comb_paint` for its strands (kind `combed` in `blender/shade.py` and `js/toon.js`: one clean band of light), `grip_part` for a hand whose fingers close round a pole, `piping` for an edge sewn on where two shapes meet, `wrap` for a band of cloth. A face that is painted this way gets an entry in `FINE` in `blender/shade.py`. Look at it in the real game, at full size: `python3 tests/closeup.py <folder> studio` (front, three-quarter, profile, from below, back, her hands; in snow light, at night, in the red waste, by the fire), or `<line id>.<cut>` for one picture out of a scene. White horsehair in a hand is `flow` in `js/scenes.js`: it takes the light of the place and never glows.

## The ordinary people
Ten people stand and sit behind the fights and in the story: `fan0` broad herder, `fan1` young woman, `fan2` grandmother, `fan3` old man, `fan4` young man, `fan5` girl, `fan6` small boy, `fan7` mother with a baby, `fan8` man with a khadag, `fan9` tall herder with a bowl. `blender/people.py` makes them (one row in `CAST` each; `python blender/people.py`, then `node blender/pack.mjs . people`), `js/people.js` moves them. They have no clips: a pose in `POSES` says where the two hands are, and the arms follow. `body` (a name in `BODY`: `walk`, `run`, `dragged`, `frozen`, `crawl`, `kneel`, `crouch`, `leap`) moves the hips and both legs too; its lowest point is always on the ground, `pace` is strides a second, `stride` holds one moment of it, and `cry` opens the mouth. In a scene, `s.prop('fan3', x, z, size, turn, { pose, sit, look, quiet, joy, dye })` or `people(s, list, o)`; `look` is a point or somebody in the cast. The crowd shouts with `stage.cheer` and feels `stage.jolt`. Check with `tests/people.py`: `cast`, `poses <id>`, `crowd <WxH>`, `cost`, `rules`.

## The steppe
`js/steppe.js` is a country to put a scene in: `steppe(s, { land: CAMP, sun, pal })` in the `build` of a cut replaces the flat ground and the mountains of the stage with hills, a river and larches, and gives back `S.put`, `S.prop`, `S.horse` and `S.grass`, which stand on that ground. Everything in it that can move (`washing`, `khadag`, `smoke`, `plume`, the grass, manes) reads the one `s.wind`: 1 blows toward +x, 0 is dead. Horses are the game's own horse without a saddle, in eight coats; `sheep`, `dog`, `cart`, `churn`, `pail`, `fuel`, `tether`, `uurga` and `birds` are built there too, and `hand` is a hand that belongs to nobody. The pictures of the promo are cuts in `promo/shots.js`: `python3 promo/still.py <folder> p1 p2@0.6 ...` draws them at 1920x1080, `promo/board.py <folder> <board.jpg>` puts them on one sheet.

## The valley
`js/valley.js` is one camp in one valley, for the pictures of the story that are about the whole country: `alive`, `drops` (the wind dies in the picture), `still` and `stand` in the prologue, `returns` and `morning` at the end. Each is a cut, spread into a scene of `js/scenes.js` with its `at`. A `herd` is two draw calls for any number of horses: the game's horse with fewer corners, baked in 33 moments; `T.v` is its speed and the hooves follow. A cut may have a `warm` generator, what takes long to build in small pieces: js/cine.js does a piece between two frames while other pictures are shown, and `forget()` lets everything go when the scenes are over. A phone (`view.low`) gets fewer horses, trees and blades. `S.drain(k)` takes the colour out of people and things. Check with `tests/steppe.py`: `cost`, `clean`, `pics <folder> <WxH> [touch] [calm] <line.cut@u>`.

## Where a body is hit
Nobody writes these boxes by hand. `node tools/boxes.mjs` poses every fighter in every clip of the fight, measures the body and the limb or weapon that strikes, and writes `assets/boxes.js`; `node tools/boxes.mjs salkhi` does it for one fighter and leaves the others alone. Run it after every change to a model, a clip or the timing (`fd` in `js/data.js`, `assets/frames.json`). `npm test` runs it with `--check` and fails when boxes and models are more than 2 cm apart.
- `js/body.js` is the only place that reads the file: `hurtParts` (what can be hit now), `hitBoxes` (where a blow is now), `reachOf(p, move, o)` (how far it reaches, for the computer player and for tests).
- Standing, walking, guarding and reeling share one steady set of parts, so that a combo never depends on a breath. In an attack the parts follow the pose, and the limb that strikes can be hit from two frames before the blow until eight after it. Weapons cannot be hit.
- `WITH` in the tool says what each special strikes with; a new special needs an entry there. Fire, ropes, shock waves and the like have no limb: give those a `box` in `js/data.js`. It always wins over the measurement.
- `LONGER`, `TIP` and `MUZZLE` are the scales: a few centimetres more or less for one fighter. Compare `node tests/bal.mjs 60` before and after.
- `w` of a fighter only says how close two of them can stand.
- Look at it: `python3 tests/boxes.py <id>` draws every attack with its boxes over the real model, `pair <a> <b> <move>` shows the furthest distance at which it still hits, and the training mode has the same boxes (Options, Hitboxes).

## The victory of a new fighter
The winner of a match makes one move, and on its accent the picture freezes into a poster. A new fighter needs one clip and one table entry:
1. A clip `vic` in Blender, 1.6 to 3.2 seconds, in `blender/vic.py` or in the fighter's own module. The pose on the accent is the picture, so give it a clear outline. Let the clip run on 10 to 20 frames after the accent: cloth and hair must still be moving there.
2. An entry in `VIC` in `js/victory.js`: `at` (the frame of the accent), `turn`, `foe`, `shots`, `beats`, `end` (what is heard on the accent), `look` (light and ink) and `pal` (A ground, A2 its ornament, B ink, C second colour, P paper, T small title). The comment above the table explains the fields. `sx` moves the figure to the right to make room for the name; `tall` holds what is different on a phone held upright.
3. If you like, a painter for the back (`draw`, a generator: `yield` between the slow parts) and one for the front (`fore`), made from the brushes and ornaments in `js/poster.js`.

Without an entry the fighter still gets a poster in their own colour; without the clip it stops on `win`. Look at it with `tests/victory.py move <id>`, and at 1280x720, 844x390 and 390x844 in both languages.

## The presence of a new fighter
`js/aura.js` says what the world does when somebody is there; nobody glows. First write one sentence that is true for this fighter only (the wind stops, the light leaves, the ground gives way). Then: `PIC` (their picture before the first round, 1.6 to 2.4 seconds, one held picture and one decisive movement; it must work for `d` 1 and -1 and on a tall screen), `FIGHT` (`still` when they stand there with everything full: only on the ground, behind or on themselves; `burst` when the last super begins) and `TASTE` (the choosing screen). Look at it with `tests/aura.py strip <id>`, `quiet <id>` and `super <id>`, and run `tests/aura.py rules`. Cuts with Chinggis Khaan go through `khaan()` by themselves.

## A new fighter on the choosing screen
`js/select.js` draws the whole screen itself (`view.own`). A new fighter needs an entry in `POSE` (how they arrive, their move when they are taken, sounds, how hard they are to play, the small picture), a painter in `ORN` (two layers of ornament behind them) and a sign in `SIGN` (their seal). The colours come from `pal` and `look` in `js/victory.js`. Where everything stands is in the table `SLOT`. Check with `tests/select.py`: `press`, `fit`, `look <WxH> <en|mn> [ids]`, `film <id> <id>`, `calm`.

The home page is `js/home.js` (the script, the light, the fighter) and the `#title` rules in `index.html` (the words, the menu, the sizes). The page lays out two empty boxes, `#hB` for the script and `#hH` for the fighter, and the scene fills them at every size. Whoever fought last stands there; a new fighter without a clip called `stand` needs an entry in `STANCE`. The script comes from `js/bichig.js`: only those words, always upright, columns from left to right. Check with `tests/home.py`.
