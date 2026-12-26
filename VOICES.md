# Recording job: what is not recorded yet

## What is open
The story is recorded. Open are the cries of a knockout (`js/cries.js`): for each of the eight speaking fighters two shouts without words, heard when a round is lost, and the last line broken off, heard when the match is lost.

| Voice | Recordings | Characters |
|---|---|---|
| Khüder, Nomin, Tömör, Tselmeg, Temüülen (`boy`), Süren, Erkhem, Zairan | 3 each | |
| **Together** | **24** | **965** |

Until they exist, the game shouts with the short grunts from `assets/sfx` and cuts the ordinary last line in the middle. The shouts serve both languages.

All voices exist already (`tools/voices.json`). Until a line is recorded it is shown as text and timed by its length. **The owner starts the job himself, by sending the prompt below.**

English is not part of it: 286 recordings, 29,977 characters, of which Dolgor alone is 244 and 27,086. Only if the owner asks for it.

The Mangas has no voice. His texts stand in [brackets]; `js/cues.js` makes the sounds, and `tools/voice.mjs` leaves them out.

If a line of a character has to be recorded again: change the text in the game first, then `node tools/voice.mjs --who <name>`. If only the performance was wrong and the text stays, delete that clip's line in `tools/recorded.json` and run the same command.

## Prompt for the agent that has ElevenLabs access

> Pull the latest `main` of turbo-leg/talyn-tulaan and make a branch called `voices-cries`. This is a Mongolian fighting game. Your job is to record 24 very short clips with ElevenLabs: what the fighters shout while they are falling after a knockout. All voices exist already in `tools/voices.json`. Do not design new ones, and do not change any text in the game.
>
> The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry --lang mn`. It must say "24 recordings to make, 965 characters". If it says anything else, stop and tell me.
> 2. Tell me how many credits the account has, what this will cost, and how many will be left. If there are not enough, stop.
> 3. Record Khüder first: `node tools/voice.mjs --lang mn --who khuder` (3 clips). Then stop and let me listen to `fall_khuder_1.mp3`, `fall_khuder_2.mp3` and `cut_khuder.mp3` in `assets/voice/mn/`. Go on when I say yes.
> 4. Record the rest: `node tools/voice.mjs --lang mn` (21 clips). Always keep `--lang mn`: without it the script also records hundreds of English lines. If it stops halfway, run the same command again. Finished clips are kept and not paid for twice.
> 5. Listen to every clip, or if you cannot hear sound, say so and give me the list to check. What is right:
>    - The words in [square brackets] are directions. If a voice reads them aloud, the clip is wrong.
>    - `fall_...`: a real shout of somebody thrown through the air, 1 to 2 seconds, starting at once, with no words in it. Khüder is deep and startled, Nomin sharp, Tömör hoarse, Tselmeg high, Erkhem angry, `salkhi` is the boy crying out, Süren gives one hard cry she did not want to give, Zairan is more breath than voice.
>    - `cut_...`: strained and fast, under 1 second (Zairan 1.2), and it stops in the middle of the last word. It must not finish the word or sound calm.
>    If a clip is wrong, delete that clip's line in `tools/recorded.json` and run the same command again. At most three retries for a clip, then tell me which one it is.
> 6. Run the dry run again. It must say 0. Run `node tools/packs.mjs --check`. It must say ok.
> 7. Commit only `assets/voice` (with its `packs`, which the script makes by itself) and `tools/recorded.json`. Push the branch and open a pull request to `main`. Do not merge it. Tell me the pull request number, the credits used, and any clip you are not sure about.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
