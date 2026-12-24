# Recording job: the lines that are still hummed

145 lines are not recorded yet, in English and Mongolian: 290 clips, about 30,800 characters in all.

| Voice | Lines | Characters |
|---|---|---|
| dolgor | 125 | 29,004 |
| boy (Temüülen, new voice) | 9 | 786 |
| mangas 3, khuder 2, nomin 2, tomor 2, tselmeg 2 | 11 | 987 |

The six existing voices and their ids are in `tools/voices.json`. Only `boy` still has to be made. Lines that were recorded before are skipped, because `tools/recorded.json` remembers them.

## Prompt for the agent that has ElevenLabs access

> Clone https://github.com/turbo-leg/talyn-tulaan (private, use the owner's GitHub login) and make a branch called `voices`. Read VOICES.md and the voice section of README.md. The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry`. It should say 290 recordings and about 30,800 characters. If it says many more, stop and tell the owner. Check that the account has enough credits, and show the owner the number.
> 2. Run `node tools/voice.mjs --cast`. It should make one new voice only, `boy`. Let the owner listen to `tools/samples/boy_1.mp3` to `boy_3.mp3`. To switch, run `node tools/voice.mjs --pick boy=2`.
> 3. Test: `node tools/voice.mjs --who boy --lang mn`. Let the owner listen, above all to the Mongolian. Wait for a yes.
> 4. Record the rest with `node tools/voice.mjs`. If it stops, run it again: it goes on where it stopped.
> 5. Run `node tools/voice.mjs --dry` again. It must say 0 recordings to make.
> 6. Commit `assets/voice`, `tools/voices.json` and `tools/recorded.json` only (not `tools/samples`), push the branch and open a pull request. Do not merge it.

Sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every effect already has a synthesised version, so it can wait.
