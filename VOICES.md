# Recording job: what is not recorded yet

## What is open
| Voice | Mongolian lines | Characters |
|---|---|---|
| Dolgor | 20 | 2,910 |
| Süren | 12 | 939 |
| Zairan | 1 | 160 |
| **Together** | **33** | **4,009** |

Nobody cuts anything any more: the hairs were untied by hand. Chinggis Khaan does not speak.

All voices exist already (`tools/voices.json`). Until a line is recorded it is shown as text and timed by its length. **The owner starts the job himself, by sending the prompt below.**

English is not part of it: 286 recordings, 29,977 characters, of which Dolgor alone is 244 and 27,086. Only if the owner asks for it.

The Mangas has no voice. His texts stand in [brackets]; `js/cues.js` makes the sounds, and `tools/voice.mjs` leaves them out.

If a line of a character has to be recorded again: change the text in the game first, then `node tools/voice.mjs --who <name>`. If only the performance was wrong and the text stays, delete that clip's line in `tools/recorded.json` and run the same command.

## Prompt for the agent that has ElevenLabs access

> Pull the latest `main` of turbo-leg/talyn-tulaan and make a branch called `voices-untied`. This is a Mongolian fighting game. Your job is to record 33 Mongolian lines with ElevenLabs. The story has changed: nobody cut the white hairs from the banners, somebody untied them by hand. All voices exist already in `tools/voices.json`. Do not design new ones, and do not change any text in the game.
>
> The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry --lang mn`. It must say **33 recordings to make, 4009 characters**. If it says anything else, stop and tell me.
> 2. Tell me how many credits the account has, what this will cost, and how many will be left. If there are not enough, stop.
> 3. Record Süren first: `node tools/voice.mjs --lang mn --who suren` (12 lines). Then stop and let me listen to these files in `assets/voice/mn/`: `open_su_1.mp3`, `saga_5su_k0.mp3`, `saga_6su_k2.mp3`, `saga_9s_0.mp3`. Go on when I say yes.
> 4. Record the rest: `node tools/voice.mjs --lang mn` (21 lines: Dolgor 20, Zairan 1). Always keep `--lang mn`: without it the script also records hundreds of English lines. If it stops halfway, run the same command again. Finished clips are kept and not paid for twice.
> 5. Listen to every clip, or if you cannot hear sound, say so and give me the list to check. How they should sound:
>    - **Süren**: exact, quiet, level, like somebody reading a report. `saga_6su_k0` is respectful: she is speaking to the khaan, and he does not answer. `saga_6su_k2` is almost to herself: a pause first, then slow, because she has just understood. `saga_9s_0` is the one line where her anger shows, and she still does not shout.
>    - **Dolgor**: an old woman telling a story by the stove. `saga_9_k2` is a confession: slow, no drama. The eight `saga_10_1--` clips are the same line with a different name in it, so they must sound alike. `fin_strike_0` is tired and relieved. `fin_last` is warm, with a small smile.
>    - **Zairan**: polite and soft, like a patient teacher. No growling, no evil whisper. In `saga_8zsu_0` he is a little amused at being suspected.
>    If a clip is wrong (a word mispronounced, cut off, the wrong mood), delete that clip's line in `tools/recorded.json` and run the same command again. At most two retries for a clip, then tell me which one it is.
> 6. Run the dry run again. It must say 0. Run `node tools/packs.mjs --check`. It must say ok.
> 7. Commit only `assets/voice` (with its `packs`, which the script makes by itself) and `tools/recorded.json`. Push the branch and open a pull request to `main`. Do not merge it. Tell me the pull request number, the credits used, and any clip you are not sure about.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
