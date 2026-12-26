// The live page may hold 512 files, so the game does not load one file for each line: the clips are put one after another into packs.
// assets/voice/packs.json says where each one lies: { "mn/khuder-nomin_1": [pack, first byte, length] }. voice.mjs calls this when it has recorded or pruned.
//   node tools/packs.mjs          make them again
//   node tools/packs.mjs --check  are they up to date?
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { allLines } from '../js/story.js';
import { cryLines } from '../js/cries.js';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'voice'),
  FULL = 1.3e6; // bytes: a pack is fetched whole, and lines that are heard together lie together
export function build() {
  const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'))),
    files = [],
    clips = {};
  for (const lang of ['en', 'mn']) {
    let now = null;
    for (const { id } of lang === 'mn' ? [...allLines(), ...cryLines()] : allLines()) {
      const f = man[`${lang}/${id}`];
      if (!f) continue;
      const b = fs.readFileSync(path.join(dir, f));
      if (!now || now.size + b.length > FULL) files.push((now = { lang, size: 0, parts: [] }));
      clips[`${lang}/${id}`] = [files.length - 1, now.size, b.length];
      now.parts.push(b);
      now.size += b.length;
    }
  }
  // the name changes with the content, so that nobody hears an old pack out of a cache
  const out = files.map((q) => {
    const b = Buffer.concat(q.parts);
    return [`${q.lang}_${createHash('sha1').update(b).digest('hex').slice(0, 8)}.mp3`, b];
  });
  return { out, text: JSON.stringify({ packs: out.map((q) => q[0]), clips }) };
}
export function write() {
  const { out, text } = build(),
    to = path.join(dir, 'packs');
  fs.rmSync(to, { recursive: true, force: true });
  fs.mkdirSync(to, { recursive: true });
  for (const [n, b] of out) fs.writeFileSync(path.join(to, n), b);
  fs.writeFileSync(path.join(dir, 'packs.json'), text);
  console.log(`${out.length} packs`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const { text } = build(),
      ok = fs.readFileSync(path.join(dir, 'packs.json'), 'utf8') === text;
    console.log(ok ? 'ok   voice packs are up to date' : 'FAIL voice packs are old: node tools/packs.mjs');
    process.exit(ok ? 0 : 1);
  }
  write();
}
