// Records every line of the game with ElevenLabs. See README.md. The key is read from ELEVENLABS_API_KEY and is never written anywhere.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { allLines } from '../js/story.js';
import { isCue } from '../js/lines.js';
import { cryLines } from '../js/cries.js';
import { write as pack } from './packs.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)),
  root = path.join(here, '..'),
  out = path.join(root, 'assets', 'voice'),
  castFile = path.join(here, 'voices.json');
const arg = (n) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? null : process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] === undefined ? true : process.argv[i + 1];
};
const API = process.env.ELEVENLABS_BASE || 'https://api.elevenlabs.io',
  KEY = process.env.ELEVENLABS_API_KEY,
  MODEL = arg('model') || 'eleven_v4',
  DESIGN = arg('design') || 'eleven_ttv_v4',
  langs = arg('lang') ? [arg('lang')] : ['en', 'mn'],
  only = arg('who');
const cast = JSON.parse(fs.readFileSync(castFile)),
  spoken = allLines().filter((l) => !isCue(l.en)), // the Mangas has no words: js/cues.js makes its sounds
  cries = cryLines(), // shouts and broken last lines of a knockout: recorded once, with --lang mn
  mine = (l) => !only || l.who === only,
  lines = spoken.filter(mine),
  saveCast = () => fs.writeFileSync(castFile, JSON.stringify(cast, null, 2) + '\n');
const manFile = path.join(out, 'manifest.json'),
  man = fs.existsSync(manFile) ? JSON.parse(fs.readFileSync(manFile)) : {},
  hashFile = path.join(here, 'recorded.json'),
  done = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile)) : {};
const jobs = [];
for (const lang of langs)
  for (const l of lang === 'mn' ? [...lines, ...cries.filter(mine)] : lines) {
    const key = `${lang}/${l.id}`,
      h = createHash('sha1').update([l[lang], MODEL, cast[l.who].voice_id].join('|')).digest('hex').slice(0, 12);
    if (done[key] !== h || !man[key] || !fs.existsSync(path.join(out, man[key]))) jobs.push({ key, h, lang, ...l });
  }
// --prune: throw away recordings whose words have changed since, so that nobody hears one sentence and reads another
if (arg('prune')) {
  const old = jobs.filter((j) => man[j.key]),
    known = new Set([...spoken.flatMap((l) => ['en/' + l.id, 'mn/' + l.id]), ...cries.map((l) => 'mn/' + l.id)]),
    gone = [...old.map((j) => j.key), ...Object.keys(man).filter((k) => !known.has(k))];
  for (const k of gone) {
    fs.rmSync(path.join(out, man[k]), { force: true });
    delete man[k];
    delete done[k];
  }
  fs.writeFileSync(manFile, JSON.stringify(man, null, 1));
  fs.writeFileSync(hashFile, JSON.stringify(done, null, 1));
  console.log(`${gone.length} old recordings removed, ${Object.keys(man).length} kept`);
  pack();
  process.exit();
}
const chars = jobs.reduce((n, j) => n + j[j.lang].length, 0);
if (arg('dry')) {
  console.log(`${jobs.length} recordings to make, ${chars} characters.`);
  process.exit();
}
if (!KEY) {
  console.error('Set ELEVENLABS_API_KEY first (see README.md).');
  process.exit(1);
}
async function call(url, body, tries = 5) {
  for (let i = 0; ; i++) {
    const r = await fetch(API + url, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (r.ok) return r;
    const msg = (await r.text()).slice(0, 400);
    if ((r.status === 429 || r.status >= 500) && i < tries) {
      await new Promise((s) => setTimeout(s, 1500 * 2 ** i));
      continue;
    }
    throw new Error(`ElevenLabs answered ${r.status}: ${msg}`);
  }
}
const make = async (who, id) => {
  const r = await (
    await call('/v1/text-to-voice', {
      voice_name: `Talyn Tulaan ${who}`,
      voice_description: `${cast[who].description} ${cast[who].delivery || ''}`.trim(),
      generated_voice_id: id,
    })
  ).json();
  cast[who].voice_id = r.voice_id;
  saveCast();
  console.log(`${who}: voice ${r.voice_id}`);
};
if (arg('cast')) {
  fs.mkdirSync(path.join(here, 'samples'), { recursive: true });
  for (const who in cast) {
    if (cast[who].voice_id || (only && only !== who)) continue;
    const own = spoken.filter((l) => l.who === who),
      take = (k, n) => {
        let t = '';
        for (const l of own) {
          if (t.length >= n) break;
          t += (t ? ' ' : '') + l[k];
        }
        return t;
      },
      text = langs
        .map((k) => take(k, langs.length > 1 ? 70 : 110))
        .join(' ')
        .slice(0, 1000);
    const r = await (
      await call('/v1/text-to-voice/design', {
        model_id: DESIGN,
        voice_description: `${cast[who].description} ${cast[who].delivery || ''}`.trim(),
        text,
      })
    ).json();
    cast[who].samples = r.previews.map((p) => p.generated_voice_id);
    r.previews.forEach((p, i) =>
      fs.writeFileSync(path.join(here, 'samples', `${who}_${i + 1}.mp3`), Buffer.from(p.audio_base_64, 'base64')),
    );
    await make(who, cast[who].samples[0]);
  }
  console.log('Listen to tools/samples. To change one: node tools/voice.mjs --pick dolgor=2');
  process.exit();
}
if (arg('pick')) {
  const [who, n] = String(arg('pick')).split('=');
  const id = cast[who]?.samples?.[n - 1];
  if (!id) {
    console.error('No such sample. Run --cast first.');
    process.exit(1);
  }
  await make(who, id);
  process.exit();
}
const missing = [...new Set(jobs.map((j) => j.who))].filter((w) => !cast[w].voice_id);
if (missing.length) {
  console.error(`No voice yet for: ${missing.join(', ')}. Run: node tools/voice.mjs --cast`);
  process.exit(1);
}
console.log(`${jobs.length} recordings, ${chars} characters`);
let n = 0,
  failed = null;
async function record(j) {
  const r = await call(`/v1/text-to-speech/${cast[j.who].voice_id}?output_format=mp3_44100_128`, {
      text: j[j.lang],
      model_id: MODEL,
      language_code: j.lang,
    }),
    f = `${j.lang}/${j.id}.mp3`,
    clip = Buffer.from(await r.arrayBuffer());
  if (clip.length < 1000) throw new Error(`${j.key}: the clip came back empty`);
  fs.mkdirSync(path.join(out, j.lang), { recursive: true });
  fs.writeFileSync(path.join(out, f), clip);
  man[j.key] = f;
  done[j.key] = j.h;
  fs.writeFileSync(manFile, JSON.stringify(man, null, 1));
  fs.writeFileSync(hashFile, JSON.stringify(done, null, 1));
  console.log(`${++n}/${jobs.length} ${f}`);
}
// a few at a time; the first error stops new ones, and what is finished is kept
const queue = [...jobs],
  worker = async () => {
    while (queue.length && !failed) await record(queue.shift()).catch((e) => (failed ??= e));
  };
await Promise.all(Array.from({ length: Math.min(8, Math.max(1, +arg('jobs') || 3)) }, worker));
pack();
if (failed) {
  console.error(`Stopped after ${n} of ${jobs.length}: ${failed.message}\nRun the same command again to go on.`);
  process.exit(1);
}
console.log('Done. Reload the game to hear them.');
