// Шалав, Лагс, Зальт in the real game, before they are in its line-up: here, and only here, Шалав is added to ORDER.
//   node tests/brothers_look.mjs [move ...] [@opponent]     one row of pictures for each move  -> tests/out/brothers_<move>.jpg
//   node tests/brothers_look.mjs play [seconds]              two computers, full screen          -> tests/out/brothers_play_<n>.jpg
import fs from 'fs';
import http from 'http';
import path from 'path';
import { createRequire } from 'module';
import sharp from 'sharp';
const require = createRequire(import.meta.url),
  { chromium } = require('playwright'),
  ROOT = new URL('..', import.meta.url).pathname,
  OUT = ROOT + 'tests/out/';
const A = process.argv.slice(2).filter((a) => a[0] !== '@'),
  foe = (process.argv.find((a) => a[0] === '@') || '@khuder').slice(1);
// name: [buttons, distance, frames to look at (without the freeze of a super), what the other one does]
const M = {
  home: [{}, 2.2, [1, 40, 80, 120]],
  hp: [{ hp: 1 }, 1.1, [4, 8, 11, 20]],
  hk: [{ hk: 1 }, 1.1, [6, 11, 14, 22]],
  chp: [{ y: -1, hp: 1 }, 1, [4, 7, 11, 18]],
  s1: [{ sp: 1 }, 1.3, [5, 10, 16, 21, 26, 34, 46, 64, 84, 110]],
  s2: [{ x: 1, sp: 1 }, 1.5, [6, 11, 15, 26]],
  s3: [{ y: -1, sp: 1 }, 1.3, [6, 12, 18, 22, 28, 40, 60, 90]],
  s4: [{ x: -1, sp: 1 }, 1.3, [8, 16, 20, 24, 28, 33, 38, 50, 70, 100]],
  chased: [{ sp: 1 }, 1.2, [14, 18, 22, 26, 34, 50], { hk: 1 }],
  sup1: [{ su: 1 }, 1.4, [6, 11, 18, 26, 32, 40, 47, 52, 60, 80]],
  sup3: [{ y: -1, su: 1 }, 1.4, [10, 16, 26, 38, 60, 90, 112, 122, 136, 150, 166, 174, 186, 210]],
  throw: [{ th: 1 }, 0.8, [7, 15, 22, 28, 34, 48]],
  quarrel: ['quarrel', 2.2, [10, 30, 50, 70]],
};
const TYPE = {
  js: 'text/javascript',
  html: 'text/html',
  json: 'application/json',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
  png: 'image/png',
};
const srv = http
  .createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
    let b = fs.readFileSync(f);
    if (f.endsWith('js/data.js') && !/ORDER = \[[^\]]*'shalav'/.test(b))
      b = String(b).replace(/(export const ORDER = \[[^\]]*)\]/, "$1, 'shalav']");
    r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }).end(b);
  })
  .listen(0);
await new Promise((r) => srv.on('listening', r));
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }),
  play = A[0] === 'play',
  pg = await b.newPage({ viewport: play ? { width: 1100, height: 619 } : { width: 560, height: 360 } }),
  errs = [];
pg.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
await pg.addInitScript('window.TT_ALL=1');
await pg.route('**/npm/three@0.187.0/**', (r) =>
  r.fulfill({ path: ROOT + 'node_modules/three' + r.request().url().split('three@0.187.0')[1], contentType: 'text/javascript' }),
);
await pg.route('**/fonts.g*/**', (r) => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
await pg.waitForFunction('window.TT&&TT.G.screen==="title"', null, { timeout: 170000 });
await pg.evaluate('TT.G.auto=1;TT.view.locked=1;TT.view.render0=TT.view.render.bind(TT.view);TT.view.render=()=>{};window.tick0=TT.tick;');
const shot = async () => {
  await pg.evaluate('TT.view.stage.update(1/60,0);TT.view.render0(1e-6)');
  return pg.screenshot({ type: 'jpeg', quality: 88 });
};
if (play) {
  await pg.evaluate(
    ([foe]) => {
      const T = TT;
      T.G.demo = 1;
      T.G.p = ['shalav', foe];
      T.G.stage = 'naadam';
      T.fight();
    },
    [foe],
  );
  const n = +A[1] || 20;
  for (let i = 0; i < n; i++) {
    await pg.evaluate('for(let i=0;i<60;i++)TT.tick();for(let i=0;i<10;i++)TT.view.camera(1/60)');
    fs.writeFileSync(`${OUT}brothers_play_${i}.jpg`, await shot());
  }
} else
  for (const m of A.length ? A : Object.keys(M)) {
    const [inp, gap, frames, back] = M[m],
      row = [];
    await pg.evaluate(
      ([foe, g, inp]) => {
        const T = TT;
        T.G.mode = 'cpu';
        T.G.p = ['shalav', foe];
        T.G.stage = 'naadam';
        T.fight();
        const F = T.F;
        F.opt.intro = 1;
        T.tick();
        T.tick();
        F.phase = 'fight';
        F.pt = 500;
        T.view.matched = 1;
        const [p, q] = F.p;
        p.x = -g / 2;
        q.x = g / 2;
        p.meter = 300;
        T.view.cut = true;
        const look = () => {
          T.view.events(F, () => {});
          T.view.sync(F);
        };
        for (let i = 0; i < 90; i++) {
          F.step([{}, {}]);
          look();
          p.x = -g / 2;
          q.x = g / 2;
        }
        if (inp === 'quarrel') p.bro.shout = 400;
        for (let i = 0; i < 60; i++) T.view.camera(1 / 60);
        window.go = (a, b, n) => {
          for (let k = 0; k < n; k++) {
            do {
              F.step([k ? {} : a, k ? {} : b]);
              look();
              a = k ? a : {};
            } while (F.freeze > 0);
            for (let j = 0; j < 2; j++) T.view.camera(1 / 60);
          }
        };
      },
      [foe, gap, inp],
    );
    let t = 0;
    for (const f of frames) {
      await pg.evaluate(([i, j, n]) => go(i, j, n), [t || typeof inp === 'string' ? {} : inp, t ? {} : back || {}, f - t]);
      t = f;
      const im = await shot();
      row.push(
        await sharp(im)
          .composite([
            {
              input: Buffer.from(`<svg width="200" height="30"><text x="8" y="22" font-size="18" fill="#ff0">${m} ${f}</text></svg>`),
              left: 0,
              top: 40,
            },
          ])
          .jpeg()
          .toBuffer(),
      );
    }
    const n = Math.min(4, row.length);
    await sharp({ create: { width: 560 * n, height: 360 * Math.ceil(row.length / n), channels: 3, background: '#000' } })
      .composite(row.map((input, i) => ({ input, left: (i % n) * 560, top: Math.floor(i / n) * 360 })))
      .jpeg({ quality: 85 })
      .toFile(`${OUT}brothers_${m}.jpg`);
  }
console.log('errors', errs);
await b.close();
srv.close();
process.exit(errs.length ? 1 : 0);
