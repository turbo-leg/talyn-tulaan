> **On hold until the owner says that the text is final.** The numbers below are right for the text of 24 December 2026. Run `node tools/voice.mjs --dry` before you start: if it says something else, correct them here first.

# Recording job: every line that is not recorded yet

782 clips in English and Mongolian, 69,242 characters. All Mongolian has to be recorded; 32 English clips are still good and are skipped, because `tools/recorded.json` remembers them.

| Voice | Lines | Characters, both languages |
|---|---|---|
| dolgor | 253 | 55,922 |
| khaan (Chinggis Khaan, **new voice**) | 16 | 3,793 |
| suren (**new voice**) | 25 | 3,554 |
| zairan (**new voice**) | 21 | 2,554 |
| erkhem (**new voice**) | 16 | 1,534 |
| tselmeg | 14 | 1,353 |
| khuder | 14 | 1,286 |
| nomin | 12 | 1,190 |
| tomor | 12 | 1,045 |
| boy (Temüülen, **new voice**) | 12 | 924 |
| mangas | 12 | 910 |

Dolgor has so many because a line that names the hero is recorded once for each of the nine heroes. If credits are short, record the lines without a name first and leave the others hummed.

The six existing voices and their ids are in `tools/voices.json`. The five new ones have a description and an empty `voice_id`.

The battle shouts and pain sounds are part of this job too: 50 short sound effects, 1,144 credits at most.

## Prompt for the agent that has ElevenLabs access

> Clone https://github.com/turbo-leg/talyn-tulaan (private, use the owner's GitHub login) and make a branch called `voices`. If you already have a clone, pull `main` first. Do not use the old folder in Downloads. Read VOICES.md and the voice section of README.md. The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry`. It should say 782 recordings and 69,242 characters. If it says many more, stop and tell the owner. Check that the account has enough credits for that plus 1,144 for the shouts, and tell the owner how many it has and how many will be left.
> 2. Run `node tools/voice.mjs --cast`. It makes the five new voices (`khaan`, `suren`, `erkhem`, `zairan`, `boy`) and saves three samples of each in `tools/samples`. Do not imitate a real person's voice. If ElevenLabs refuses to design a child's voice, change the description in `tools/voices.json` to a light, high, youthful, breathless adult voice playing a boy, and try again.
> 3. For each new voice run `node tools/voice.mjs --who <name> --lang mn`. Let the owner listen to the samples and these clips, and wait for a yes. To switch voice: `node tools/voice.mjs --pick suren=2`, then record that voice's clips again.
> 4. Record everything else: `node tools/voice.mjs`. It makes three clips at a time (`--jobs 5` is faster if the plan allows it). If it stops, run the same command again: finished clips are kept and not paid for twice.
> 5. Record the shouts: `node tools/sfx.mjs --only hey,ow`.
> 6. Run `node tools/voice.mjs --dry` and `node tools/sfx.mjs --dry --only hey,ow` again. Both must say 0.
> 7. Commit only `assets/voice`, `assets/sfx`, `tools/voices.json`, `tools/recorded.json` and `tools/recorded_sfx.json`, push the branch and open a pull request. Do not merge it.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
