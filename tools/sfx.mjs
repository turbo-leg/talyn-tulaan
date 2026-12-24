// Records the game's sound effects with ElevenLabs. See README.md. The key is read from ELEVENLABS_API_KEY and is never written anywhere.
//   node tools/sfx.mjs --dry            what is missing and the longest it can cost, spends nothing
//   node tools/sfx.mjs --only punch,hey a few, by the start of their names (try this first)
//   node tools/sfx.mjs                  everything still missing
//   node tools/sfx.mjs --redo slash     throw those takes away and record them again
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SFX } from '../js/sfxlist.js';
const here = path.dirname(fileURLToPath(import.meta.url)),
  out = path.join(here, '..', 'assets', 'sfx'),
  arg = (n) => {
    const i = process.argv.indexOf('--' + n),
      v = process.argv[i + 1];
    return i < 0 ? null : !v || v.startsWith('--') ? true : v;
  };
const API = process.env.ELEVENLABS_BASE || 'https://api.elevenlabs.io',
  KEY = process.env.ELEVENLABS_API_KEY,
  MODEL = arg('model') || 'eleven_text_to_sound_v3',
  pick = (v) => (typeof v === 'string' ? v.split(',') : null),
  only = pick(arg('only')) || pick(arg('redo')),
  redo = !!arg('redo');
if (arg('redo') === true) {
  console.error('Say which: --redo slash,punch');
  process.exit(1);
}
const mf = path.join(out, 'manifest.json'),
  man = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {},
  hf = path.join(here, 'recorded_sfx.json'),
  done = fs.existsSync(hf) ? JSON.parse(fs.readFileSync(hf)) : {},
  jobs = [];
for (const [k, [n, sec, text, loop]] of Object.entries(SFX)) {
  if (only && !only.some((o) => k.startsWith(o))) continue;
  for (let i = 1; i <= n; i++) {
    const f = `${k}_${i}.mp3`,
      h = createHash('sha1').update([text, sec, MODEL].join('|')).digest('hex').slice(0, 12);
    if (redo || done[f] !== h || !fs.existsSync(path.join(out, f))) jobs.push({ k, f, h, sec, text, loop });
  }
}
const secs = jobs.reduce((a, j) => a + j.sec, 0);
console.log(
  `${jobs.length} effects to record, ${secs.toFixed(0)} seconds. At 40 credits a second that is ${Math.ceil(secs * 40)} credits; the API rate may be lower.`,
);
if (arg('dry') || !jobs.length) process.exit();
if (!KEY) {
  console.error('Set ELEVENLABS_API_KEY first (see README.md).');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });
let n = 0,
  cost = 0;
for (const j of jobs) {
  let r;
  for (let i = 0; ; i++) {
    r = await fetch(`${API}/v1/sound-generation?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: j.text, duration_seconds: j.sec, prompt_influence: 0.45, loop: !!j.loop, model_id: MODEL }),
    });
    if (r.ok) break;
    const msg = (await r.text()).slice(0, 400);
    if ((r.status === 429 || r.status >= 500) && i < 5) {
      await new Promise((s) => setTimeout(s, 1500 * 2 ** i));
      continue;
    }
    console.error(`${j.f}: ElevenLabs answered ${r.status}: ${msg}`);
    process.exit(1);
  }
  cost += +(r.headers.get('character-cost') || 0);
  fs.writeFileSync(path.join(out, j.f), Buffer.from(await r.arrayBuffer()));
  man[j.k] = [...new Set([...(man[j.k] || []), j.f])].sort();
  done[j.f] = j.h;
  fs.writeFileSync(mf, JSON.stringify(man, null, 1));
  fs.writeFileSync(hf, JSON.stringify(done, null, 1));
  console.log(`${++n}/${jobs.length} ${j.f}`);
}
console.log(`Done.${cost ? ` ElevenLabs reported ${cost} credits.` : ''} Reload the game to hear them.`);
