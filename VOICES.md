# Recording job: what is not recorded yet

## Süren's own story: 30 new lines
`js/suren_lines.js`, in both languages. All six voices exist already. **The owner starts this himself, after he has read the lines.** Until then they are shown as text and timed by their length.

| Voice | Lines | Mongolian | English |
|---|---|---|---|
| Süren | 21 | 1,523 characters | 1,676 |
| Dolgor | 5 | 547 | 545 |
| Tömör, Nomin, Chinggis Khaan, Zairan | 1 each | 309 | 307 |

Mongolian: `node tools/voice.mjs --dry --lang mn` must say 30 recordings and 2,379 characters; then the same without `--dry`. English: `node tools/voice.mjs --lang en --who suren`, and so on for each of them, because `--lang en` alone also records Dolgor's old English lines.
How she says them: exact and quiet, like somebody reading a report. «Есөн туг. Салхитай. Бүгд бүрэн.» is always said the same way, as she has written it every night of her life; only the last time, in `fin_name_su`, may one hear what it means.

## The older job: Dolgor
Dolgor in Mongolian has been recorded since this was written; her English is still open.

Part 1, the characters and the shouts, is recorded (25 December 2026). What is left is Dolgor, the grandmother who tells the story. **The owner starts this job himself, by sending the prompt below. Nobody records her before that.**

| Step | Clips | Characters |
|---|---|---|
| A. Dolgor in Mongolian | 253 | 27,115 |
| B. Dolgor in English, only if the owner asks for it | 221 | 23,984 |

116 clips in each language are the same 15 lines with each hero's name in them. Her voice exists already (`tools/voices.json`); do not design a new one. 32 English clips are still good and are skipped.

The Mangas has no voice. His texts stand in [brackets]; `js/cues.js` makes the sounds, and `tools/voice.mjs` leaves them out.

If a line of a character has to be recorded again: change the text in the game first, then `node tools/voice.mjs --who <name>`. If only the performance was wrong and the text stays, delete that clip's line in `tools/recorded.json` and run the same command.

## Prompt for the agent that has ElevenLabs access

> Pull the latest `main` of turbo-leg/talyn-tulaan and make a branch called `voices-dolgor`. Read VOICES.md. The API key must come from the environment variable ELEVENLABS_API_KEY. Never print it, write it to a file or commit it.
>
> 1. Run `node tools/voice.mjs --dry --who dolgor --lang mn`. It should say 253 recordings and 27,115 characters. If it does not, stop and tell the owner. Tell the owner how many credits the account has and how many will be left.
> 2. Record: `node tools/voice.mjs --who dolgor --lang mn`. Do not leave out `--lang mn`: English is not part of this job. If it stops, run the same command again: finished clips are kept and not paid for twice.
> 3. Let the owner listen to `assets/voice/mn/prologue_0.mp3`, `night_1_0.mp3` and `saga_9_k2.mp3` in that folder before you go on.
> 4. Run the dry run again. It must say 0. Run `node tools/packs.mjs --check`. It must say ok.
> 5. Commit only `assets/voice` (with its `packs`, which the script makes by itself) and `tools/recorded.json`, push the branch and open a pull request. Do not merge it.

The other sound effects are a separate job (`node tools/sfx.mjs --dry` shows what is missing). Every one already has a synthesised version, so they can wait.
