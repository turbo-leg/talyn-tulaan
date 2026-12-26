// Shrinks Blender's GLB exports for the web: node pack.mjs  (needs @gltf-transform/* and sharp)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, resample, quantize, textureCompress, weld } from '@gltf-transform/functions';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
const root = process.argv[2] || path.resolve(import.meta.dirname, '..'),
  only = process.argv.slice(3),
  io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of fs.readdirSync(root + '/glb_raw')) {
  if (only.length && !only.includes(f.replace('.glb', ''))) continue;
  const d = await io.read(`${root}/glb_raw/${f}`);
  for (const a of d.getRoot().listAnimations())
    for (const c of a.listChannels()) {
      const n = c.getTargetNode()?.getName() || '';
      if (n.startsWith('dyn_') || c.getTargetPath() === 'scale' || (c.getTargetPath() === 'translation' && n !== 'hips' && n !== 'pole'))
        c.dispose();
    }
  // the shading masks baked by shade.py ride along in the occlusion slot (red = occlusion, green = ink lines, blue = edges)
  const mask = `${root}/tex/${f.replace('.glb', '_mask.png')}`;
  if (fs.existsSync(mask)) {
    const t = d.createTexture('mask').setImage(fs.readFileSync(mask)).setMimeType('image/png');
    for (const m of d.getRoot().listMaterials())
      if (m.getNormalTexture()) {
        m.setOcclusionTexture(t);
        m.getOcclusionTextureInfo().setTexCoord(1);
      }
  }
  for (const m of d.getRoot().listMaterials()) {
    const k = m.getExtras().kind;
    if (k && k !== 'none') m.setEmissiveFactor([0, 0, 0]).setEmissiveTexture(null);
  } // Blender's viewport look exports as a glow; the game has its own shader
  const people = f === 'people.glb'; // small on purpose: whole-number corners, and a second UV map that says which bone a corner follows
  await d.transform(
    prune({ keepAttributes: people }),
    dedup(),
    weld(),
    resample({ tolerance: f === 'salkhi.glb' ? 8e-4 : 2e-4 }),
    quantize({
      pattern: people ? /^(POSITION|NORMAL|TEXCOORD|COLOR)/ : /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS|COLOR)/,
      quantizeNormal: 8,
      quantizeTexcoord: people ? 14 : 12,
    }),
    textureCompress({
      encoder: sharp,
      targetFormat: 'webp',
      quality: people ? 82 : 88,
      resize: people ? [2048, 3072] : f === 'props.glb' ? [1024, 1024] : [1536, 1536],
    }),
    prune({ keepAttributes: people }),
  );
  await io.write(`${root}/assets/${f}`, d); // the game loads the .json twin: same bytes as text, so any web host will serve it
  fs.writeFileSync(
    `${root}/assets/${f.replace('.glb', '.json')}`,
    JSON.stringify({ glb: fs.readFileSync(`${root}/assets/${f}`).toString('base64') }),
  );
  console.log(
    f,
    (fs.statSync(`${root}/glb_raw/${f}`).size / 1e6).toFixed(2),
    '->',
    (fs.statSync(`${root}/assets/${f}`).size / 1e6).toFixed(2),
    'MB',
  );
}

// painted expressions, swapped onto the face while the game runs
fs.mkdirSync(`${root}/assets/faces`, { recursive: true });
for (const f of fs.readdirSync(root + '/tex')) {
  const m = /^(\w+)_face_(blink|talk|shout|pain)\.png$/.exec(f);
  if (m && (!only.length || only.includes(m[1]))) {
    const big = (await sharp(`${root}/tex/${f}`).metadata()).width > 820; // a Portrait (finer.py) is painted larger, and is shown from closer by
    await sharp(`${root}/tex/${f}`)
      .resize(big ? 984 : 615, big ? 1229 : 768)
      .webp({ quality: 86 })
      .toFile(`${root}/assets/faces/${m[1]}_${m[2]}.webp`);
  }
}
