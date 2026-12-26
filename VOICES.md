# Recording job: what is not recorded yet

## What is open
| Voice | Mongolian lines | Characters |
|---|---|---|
| Süren | 22 | 1,596 |
| Dolgor | 13 | 1,603 |
| Tselmeg | 6 | 307 |
| Zairan | 6 | 346 |
| Nomin | 3 | 179 |
| Tömör | 2 | 33 |
| Chinggis Khaan | 1 | 58 |
| **Together** | **53** | **4,122** |

All voices exist already (`tools/voices.json`). Until a line is recorded it is shown as text and timed by its length. **The owner starts the job himself, by sending the prompt below.**

English is not part of it: 271 recordings, 27,819 characters, of which Dolgor alone is 231 and 25,186. Only if the owner asks for it.

The Mangas has no voice. His texts stand in [brackets]; `js/cues.js` makes the sounds, and `tools/voice.mjs` leaves them out.

If a line of a character has to be recorded again: change the text in the game first, then `node tools/voice.mjs --who <name>`. If only the performance was wrong and the text stays, delete that clip's line in `tools/recorded.json` and run the same command.

## Prompt for the agent that has ElevenLabs access

> Pull the latest `main` of turbo-leg/talyn-tulaan and make a branch called `voices-suren`. This is a Mongolian fighting game. Your job is to record 53 Mongolian lines with ElevenLabs: Süren's whole story, and lines of the others whose words have changed. All voices exist already in `tools/voices.json`. Do not design new ones, and do not change any text in the game.
>
> The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry --lang mn`. It must say **53 recordings to make, 4122 characters**. If it says anything else, stop and tell me.
> 2. Tell me how many credits the account has, what this will cost, and how many will be left. If there are not enough, stop.
> 3. Record Süren first: `node tools/voice.mjs --lang mn --who suren` (22 lines). Then stop and let me listen to these files in `assets/voice/mn/`: `open_su_0.mp3`, `saga_9su_k0.mp3`, `fin_name_su.mp3`, `lose_suren.mp3`. Go on when I say yes.
> 4. Record the rest: `node tools/voice.mjs --lang mn` (31 lines: Dolgor 13, Tselmeg 6, Zairan 6, Nomin 3, Tömör 2, Chinggis Khaan 1). Always keep `--lang mn`: without it the script also records hundreds of English lines. If it stops halfway, run the same command again. Finished clips are kept and not paid for twice.
> 5. Listen to every clip, or if you cannot hear sound, say so and give me the list to check. How they should sound:
>    - **Süren**: exact, quiet, level, like somebody reading a report. «Есөн туг. Салхитай. Бүгд бүрэн.» sounds the same every time. Only in `fin_name_su` may one hear what it means to her. `lose_suren` is out of breath, but proud.
>    - **Zairan**: polite and soft, like a patient teacher. No growling, no evil whisper. `saga_8z_z` is a calm warning. `lose_zairan` is weak and surprised.
>    - **Tselmeg**: light and close, ordinary volume. `tselmeg-mangas_3` is gentle: she is talking to somebody trapped, not to a monster.
>    - **Dolgor**: an old woman telling a story by the stove. `saga_9su_k1` is a confession: slow, no drama.
>    - **Tömör, Nomin, Chinggis Khaan**: short and dry, as in their older recordings.
>    If a clip is wrong (a word mispronounced, cut off, the wrong mood), delete that clip's line in `tools/recorded.json` and run the same command again. At most two retries for a clip, then tell me which one it is.
> 6. Run the dry run again. It must say 0. Run `node tools/packs.mjs --check`. It must say ok.
> 7. Commit only `assets/voice` (with its `packs`, which the script makes by itself) and `tools/recorded.json`. Push the branch and open a pull request to `main`. Do not merge it. Tell me the pull request number, the credits used, and any clip you are not sure about.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
