# Талын Тулаан

A 2.5D fighting game: Blender characters, fought on a flat plane in the browser.

## The story
Süren keeps the ninth of the nine white banners, as her family has done for eight hundred years. One morning they have been cut. She pulls the ninth pole out of the ground and walks nine nights to find out who did it. An old woman tells the story, and keeps changing the subject. The other fighters can walk the same nights ("Walk it as someone else").

## Run it
    cd talyn-tulaan
    python -m http.server 8000
Open http://localhost:8000 (needs internet for three.js and the fonts).

## Where things are
| Path | What it is |
|---|---|
| `blender/*.blend` | The nine fighters, Dolgor, Temüülen the boy and the stage props, rigged and animated. Made with Blender 5.3, so open them in 5.3 or newer. |
| `blender/kit.py` | Modelling tools: sculpting, cloth, texture painting, weights, shading |
| `blender/chars.py` | The people and the Mangas, one function each |
| `blender/horse.py` | Salkhi the horse: model, four-legged rig and all her moves |
| `blender/moves.py` | Every pose and attack |
| `blender/suren.py` | Süren: her model, her clips, and the rig that lets hands follow a pole |
| `blender/erkhem.py` | Erkhem: his model and his clips |
| `blender/zairan.py` | Zairan: his model, his torn drum and his clips |
| `blender/props.py` | Ger, ovoo, banners, wolf, falcon, horse |
| `blender/people.py` | The ten ordinary people of the festival: `python blender/people.py`, then `node blender/pack.mjs . people` |
| `js/sim.js` | Fight rules: hits, blocks, combos, throws. No graphics in here. |
| `js/data.js` | Health, damage, reach, special moves, story text in both languages |
| `js/saga.js` | Story mode: the nine nights, their rules, choices, gifts and endings |
| `js/suren_lines.js` | What is different when Süren walks them: the opening, her own lines, her three last words |
| `js/suren_story.js` | The pictures for those lines |
| `js/story.js` | Cutscene dialogue and the grandmother's tales, in both languages |
| `js/lines.js` | What two fighters say to each other before the bell. A text in [brackets] is a sound of the Mangas, made by `js/cues.js` |
| `js/replies.js` | Pictures for single lines of that talk |
| `js/suren.js` | Süren’s rope, the ground that answers her, the pole in cutscenes |
| `js/erkhem.js` | Erkhem’s hands, which hold whoever he throws; his silk, and the quiet after his last blow |
| `js/zairan.js` | What is inside Zairan’s drum, the holes he opens in the ground, and his shadow |
| `js/ai.js` | Computer opponent |
| `js/tutorial.js` | "Learn to fight": the lessons, what Dolgor says in them, and the tips of the first six fights |
| `js/combos/`, `js/combos.js` | The combos of every fighter, with names and advice; `tests/trials.mjs` proves that each one is possible |
| `js/trials.js` | Combo practice: the list on screen and the room |
| `js/coach.js` | Shared by both: button prompts for keyboard, gamepad and touch, the panel, combo tracking |
| `js/input.js` | Keyboard, gamepad and touch, the ready-made layouts, and `keyLabel()`: what to print for a key |
| `js/stick.js` | What a stick and a cross mean: dead zone, eight directions, double push, held directions in menus, gamepads the browser does not know |
| `js/rumble.js` | Vibration: what each event of a fight feels like |
| `js/padart.js` | Pictures of gamepad buttons, and the pad in the button test |
| `js/settings.js` | The settings screen, and how settings are saved and checked |
| `js/view.js`, `stage.js`, `fx.js`, `toon.js` | Camera, places, effects, cel shading |
| `js/toon.js` | The cel shader: how skin, cloth, metal, fur, hide and leather take light, and the smear on fast moves |
| `blender/shade.py` | The Blender shader nodes for each material, and the bake that turns them into textures |
| `js/audio.js`, `sfx.js` | Mixer, music and the synthesised effects |
| `js/sfxlist.js` | Every sound effect, with the description ElevenLabs gets |

## Record the voices with ElevenLabs
The 222 lines are in `js/story.js`, `js/saga.js`, `js/tutorial.js` and `js/data.js`, in English and Mongolian. 77 are recorded in both languages. The other 145 are hummed by the game until they are recorded: `VOICES.md` has that job ready to hand over. You need Node 18 or newer and an ElevenLabs API key. Six voices are already made and their ids are in `tools/voices.json`, so record with the same account. Temüülen (`boy`) still needs a voice: run `--cast` once, and it makes only that one. The key needs the `text_to_speech` permission (plus `voice_generation` and `voices_write` to make new voices).

    # Windows PowerShell, inside the project folder
    $env:ELEVENLABS_API_KEY = "your key"
    node tools/voice.mjs --dry          # counts characters, spends nothing
    node tools/voice.mjs --who khuder --lang mn   # a short test: Khüder's seven Mongolian lines
    node tools/voice.mjs                # records everything still missing, in both languages

To replace a voice, clear its `voice_id` in `tools/voices.json`, then run `--cast` and, if you prefer another sample, `--pick dolgor=2`.

Recordings go to `assets/voice`, and the game plays them the next time it loads. Run it again after changing a line and only that line is recorded again. Never put the key in a file you share.

## Change the fight
Everything is in `js/data.js` and `js/sim.js`; no build step, just reload.
- `hp` is health. `fd` is frame data per move: `[startup, active, total]`, in sixtieths of a second. The animation stretches to match.
- `box` is reach: `[near, far, low, high]` in metres. `hs` and `bs` are how long the opponent is stuck after a hit or a block, `dmg` is damage.
- `STRANDS` at the top of `sim.js` sets how many strands you start with, how fast they grow back and what guarding and stepping cost.
- `ROUTES` in `data.js` are the practice combos in the move list.

## Record the sound effects with ElevenLabs
Every effect already works, synthesised by the game. Recordings replace them one by one. The key needs the `sound_generation` permission.

    node tools/sfx.mjs --dry              # what is missing and the most it can cost, spends nothing
    node tools/sfx.mjs --only punch,hey   # a short test: punches and battle cries
    node tools/sfx.mjs                    # everything still missing
    node tools/sfx.mjs --redo slash       # throw these takes away and record new ones

They go to `assets/sfx`. The battle cries (`hey_`) and cries of pain (`ow_`) exist only as recordings.

## Change how a surface looks
Open `blender/shade.py`. `height()` has one short block per kind of surface: how deep the folds are, how big the dents, where ink lines go. Change a number, then `python blender/build.py nomin` and `node blender/pack.mjs`. In the `.blend` files, press Z and choose Rendered to see the same look, and find the network in the frame called "Surface detail" in the Shader Editor.

## Change a model by hand
1. Open `blender/khuder.blend` in Blender.
2. Edit the mesh `khuder_mesh`. Keep the armature `khuder_rig` and its bone names: the game finds animations and cloth by those names. Bones that start with `dyn_` swing by themselves in the game.
3. For a new body part, give it weights to an existing bone (Weight Paint mode).
4. Scripting tab, open `blender/export_blend.py`, Run Script.
5. In the project folder: `npm i @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions sharp`, then `node blender/pack.mjs`.

## Change a model by script
`pip install bpy scikit-image cairocffi libigl` (Python 3.13), edit `chars.py` or `moves.py`, then
`python blender/build.py khuder` and `node blender/pack.mjs`. This overwrites hand edits to that `.blend`.

`blender/moves.py` also writes `assets/frames.json`, which holds the timing of each attack.
`pack.mjs` writes each model twice into `assets/`: a `.glb` for other tools and a `.json` twin that the game loads.

## Developer mode

Settings, Game, Developer mode. In the story every line then shows its id and the other language (C copies it, the left arrow goes back one line), fights are skipped or get a skip button (F2), and Story in the main menu lets you jump to any night or ending with any hero. Code: `js/dev.js`, test: `tests/dev.py`.
