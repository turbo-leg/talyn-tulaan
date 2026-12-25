> **On hold.** The text is still changing (three new rivals are coming). Do not record anything yet: the numbers below are out of date and will be corrected when the text is final.

# Recording job: the lines that are still hummed

145 lines are not recorded yet, in English and Mongolian: 290 clips, about 30,800 characters in all.

| Voice | Lines | Characters |
|---|---|---|
| dolgor | 125 | 29,004 |
| boy (Temüülen, new voice) | 9 | 786 |
| mangas 3, khuder 2, nomin 2, tomor 2, tselmeg 2 | 11 | 987 |

The six existing voices and their ids are in `tools/voices.json`. Only `boy` still has to be made. Lines that were recorded before are skipped, because `tools/recorded.json` remembers them.

The battle shouts and pain sounds are part of this job too: 30 short sound effects, 744 credits at most.

## Prompt for the agent that has ElevenLabs access

> Clone https://github.com/turbo-leg/talyn-tulaan (private, use the owner's GitHub login) and make a branch called `voices`. If you already have a clone, pull `main` first. Do not use the old folder in Downloads. Read VOICES.md and the voice section of README.md. The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry`. It should say 290 recordings and 30,777 characters. If it says many more, stop and tell the owner. Check that the account has enough credits for that plus 744 for the shouts, and tell the owner how many it has and how many will be left.
> 2. Run `node tools/voice.mjs --cast`. It makes one new voice only, `boy`, and saves three samples as `tools/samples/boy_1.mp3` to `boy_3.mp3`. If ElevenLabs refuses to design a child's voice, change the description in `tools/voices.json` to a light, high, youthful, breathless adult voice playing a boy, and try again.
> 3. Run `node tools/voice.mjs --who boy --lang mn` (9 clips). Let the owner listen to the samples and these clips, and wait for a yes. To switch voice: `node tools/voice.mjs --pick boy=2`, then record the 9 clips again.
> 4. Record everything else: `node tools/voice.mjs`. It makes three clips at a time (`--jobs 5` is faster if the plan allows it). If it stops, run the same command again: finished clips are kept and not paid for twice.
> 5. Record the shouts: `node tools/sfx.mjs --only hey,ow`.
> 6. Run `node tools/voice.mjs --dry` and `node tools/sfx.mjs --dry --only hey,ow` again. Both must say 0.
> 7. Commit only `assets/voice`, `assets/sfx`, `tools/voices.json`, `tools/recorded.json` and `tools/recorded_sfx.json`, push the branch and open a pull request. Do not merge it.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
