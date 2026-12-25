> **Part 1, the characters and the shouts, is recorded** (25 December 2026). What is left is part 2, Dolgor. It is on hold until the owner says that her text is final. Do not record her before that.

# Recording job: every line that is not recorded yet

English and Mongolian. Run `node tools/voice.mjs --dry --who <name>` before you start: if it says something else than this table, stop and tell the owner.

| Part | Voice | Clips | Characters, both languages |
|---|---|---|---|
| 1 | khuder | 32 | 1,612 |
| 1 | nomin | 30 | 1,285 |
| 1 | tomor | 28 | 1,107 |
| 1 | tselmeg | 38 | 1,973 |
| 1 | boy (Temüülen, **new voice**) | 28 | 1,260 |
| 1 | suren (**new voice**) | 52 | 3,894 |
| 1 | erkhem (**new voice**) | 36 | 1,953 |
| 1 | zairan (**new voice**) | 46 | 2,998 |
| 1 | khaan (Chinggis Khaan, **new voice**) | 32 | 4,141 |
| | **Part 1 together** | **322** | **20,223** |
| 2, on hold | dolgor | 474 | 51,099 |

The Mangas has no voice. His texts stand in [brackets]; they describe a sound, `js/cues.js` makes it, and `tools/voice.mjs` leaves them out. Never send them to speech synthesis.

How each character should sound is in `tools/voices.json`: `description` is the voice, `delivery` is the owner's direction for the lines. 32 English clips of Dolgor are still good and are skipped, because `tools/recorded.json` remembers them.

The battle shouts and pain sounds are part of part 1: 50 short sound effects, 1,144 credits at most.

## Prompt for the agent that has ElevenLabs access

> Clone https://github.com/turbo-leg/talyn-tulaan (private, use the owner's GitHub login) and make a branch called `voices`. If you already have a clone, pull `main` first. Do not use the old folder in Downloads. Read VOICES.md and the voice section of README.md. The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> Record part 1 only: `khuder`, `nomin`, `tomor`, `tselmeg`, `boy`, `suren`, `erkhem`, `zairan`, `khaan`. Always use `--who <name>`. Do not run `node tools/voice.mjs` without it, because that would also record Dolgor, whose text is not final.
>
> 1. Run `node tools/voice.mjs --dry --who <name>` for each of the nine. Together it should be 322 recordings and 20,223 characters. If it is not, stop and tell the owner. Check that the account has enough credits for that plus 1,144 for the shouts, and tell the owner how many it has and how many will be left.
> 2. Run `node tools/voice.mjs --cast`. It makes the five new voices (`khaan`, `suren`, `erkhem`, `zairan`, `boy`) and saves three samples of each in `tools/samples`. Do not imitate a real person's voice. If ElevenLabs refuses to design a child's voice, change the description in `tools/voices.json` to a light, high, youthful, breathless adult voice playing a boy, and try again.
> 3. For each new voice run `node tools/voice.mjs --who <name> --lang mn`. Let the owner listen to the samples and these clips, and wait for a yes. To switch voice: `node tools/voice.mjs --pick suren=2`, then record that voice's clips again.
> 4. Record the rest of part 1: `node tools/voice.mjs --who <name>` for each of the nine. It makes three clips at a time (`--jobs 5` is faster if the plan allows it). If it stops, run the same command again: finished clips are kept and not paid for twice.
> 5. Record the shouts: `node tools/sfx.mjs --only hey,ow`.
> 6. Run the nine dry runs and `node tools/sfx.mjs --dry --only hey,ow` again. All must say 0.
> 7. Commit only `assets/voice` (with its `packs`, which the script makes by itself), `assets/sfx`, `tools/voices.json`, `tools/recorded.json` and `tools/recorded_sfx.json`, push the branch and open a pull request. Do not merge it.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
