// The voiced promo: the nine pictures of promo/shots.js set in motion, four quarrels between fighters in their own voices, the Mangas, and a question.
import { scene } from '/js/scenes.js';
import { SHOTS as STILL } from '../shots.js';
const S = {}, E = [], add = (id, s) => ((S[id] = s), E.push(id));
const cut = (id, k, me, op, o = {}) => {
  const c = scene(id, { me, op, stage: o.stage || 'naadam', time: o.time || '', met: ['khuder', 'nomin', 'tomor'], n: 1, boy: true, story: true }), z = c[0], q0 = c[k]; let q = q0;
  if (q.keep) q = { ...q, keep: 0, set: z.set, cast: z.cast, look: z.look, hide: z.hide, start: null, build: (s) => { z.build?.(s); q0.start?.(s); } };
  return [{ ...q, in: null, out: null, at: 0, ...(o.cut || {}) }];
};
const cine = (id, src, k, me, op, dur, o = {}) => add(id, { kind: 'cine', dur, cuts: () => cut(src, k, me, op, o), ...o });
/** a picture of the board with a camera that moves: from p,t to p2,t2 */
const still = (id, src, dur, cam, o = {}) => { const q = STILL[src]; add(id, { kind: 'cine', dur, grade: q.grade, bloom: q.bloom, dof: q.dof, cuts: () => { const c = q.cut(); if (o.who && c.cast.me) c.cast.me.talks = undefined; return [{ at: 0, ...c, cam: { ...c.cam, ...(cam ? cam(c.cam) : {}) } }]; }, ...o }); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), io = (k) => k * k * (3 - 2 * k);
const move = (dp, dt = [0, 0, 0], e = (k) => k) => (c) => ({ ease: null, p: (k, o) => o.set(...mix(c.p.map((v, i) => v - dp[i] / 2), c.p.map((v, i) => v + dp[i] / 2), e(k))), t: (k, o) => o.set(...mix(c.t.map((v, i) => v - dt[i] / 2), c.t.map((v, i) => v + dt[i] / 2), e(k))) });
const sub = (...a) => a, R = Math.PI / 2;
/** her camera follows her face; this lets it come slowly nearer */
const near = (d) => (c) => ({ p: (k, o, s) => { c.p(k, o, s); o.z -= d * k; return o; } });
/** two who have something to say to each other, and the face of the one who is saying it */
const talk = (id, who, me, op, stage, time, dur, o = {}) => {
  const f = who === 'me' ? 1 : -1, say = who === 'me' ? me : op, g = o.g ?? 0.95, one = (n, x, d, q) => ({ id: n, x, z: 0, yaw: d * (o.yaw ?? 0.78), do: (o.still || /nomin|tselmeg|zairan/).test(n) ? 'stand' : 'idle', ...q });
  const face = (s, v) => { const a = s.a[who]; return a.boy ? a.boy.at('mouth', v) : a.at('mouth', v); };
  add(id, { kind: 'cine', dur, vt: 0.12, who: say === 'salkhi' ? 'boy' : say, side: who === 'me' ? 0 : 1, cuts: () => [{ at: 0, set: stage, time, hide: o.hide ?? null, look: o.look, cast: { me: one(me, -g, 1, o.me), o: one(op, g, -1, o.o) }, build: (s) => { s.gaze?.('me', [g, 1.6, o.look2 ?? 1.5]); s.gaze?.('o', [-g, 1.6, o.look2 ?? 1.5]); o.build?.(s); }, on: o.on,
    cam: { ease: null, fit: null, fov: o.fov ?? 32, hand: 0.5, roll: 0, p: (k, v, s) => { face(s, v); return v.set(v.x + f * (o.dx ?? 0.85), v.y + (o.dy ?? 0.02), v.z + (o.dz ?? 1.45) - 0.18 * k); }, t: (k, v, s) => { face(s, v); return v.set(v.x + f * (o.tx ?? 0.14), v.y - (o.ty ?? 0.05), v.z); } } }], ...o });
};
const F = (id, me, op, stage, time, dur, ev, cam, o = {}) => add(id, { kind: 'fight', me, op, stage, time, dur, ev, cam, gap: 0.9, ...o });
const go = (t, m) => [t, (I) => I.go(m)], foe = (t, m) => [t, (I) => I.foe(m)], by = (t, g) => [t, (I) => I.near(g)];
// ---- what there was, and what somebody did
still('a1', 'p1', 4.3, move([0.5, 0.1, -1.1]), { fadeIn: 0.8, sub: [sub('Эрт урьд цагт уудам талд есөн цагаан туг намирч,', 'Once, nine white banners flew over the wide steppe,', 0.35, 4.25)] });
still('a2', 'p2', 4.0, move([0.3, 0.05, -1.3]), { sub: [sub('тугийн салхи нь мангасыг газрын гүнд нойрсуулдаг байжээ.', 'and their wind kept the Mangas asleep deep in the earth.', 0.05, 3.85)] });
still('a3', 'p3', 3.6, move([0.1, 0.02, -0.12]), { sub: [sub('Хэн нэгэн туг бүрээс нэг хялгас тайлж авчээ.', 'Someone untied one hair from every banner.', 0.1, 3.5)] });
still('a4', 'p4', 3.4, move([0.2, 0.0, -0.5]), { sub: [sub('Харин энэ жил намдсан салхи эргэж ирсэнгүй.', 'This year the wind dropped, and did not come back.', 0.1, 3.3)] });
still('a5', 'p5', 2.6, move([-0.3, -0.05, -1.6], [0, 0.3, 0], (k) => k * k), { sub: [sub('Мангас сэрж…', 'The Mangas is waking…', 0.05, 1.25)] });
// ---- the one who guarded them
still('b1', 'p7b', 2.6, near(0.14), { fadeIn: 0.3, sub: [sub('Есөн зангилаа. Нэг нь ч тасраагүй.', 'Nine knots. Not one is torn.', 0.1, 2.5)] });
still('b2', 'p6', 4.8, near(0.16), { vt: 0.1, who: 'suren', sub: [sub('Нэг бүрчлэн гараар тайлжээ.', 'They were undone one by one, by hand.', 0.05, 2.0), sub('Энэ зангилааг мэддэг хүн цөөхөн.', 'Few people know this knot.', 2.4, 4.75)] });
still('b3', 'p7', 1.5, move([-0.35, 0.05, -0.5]), {});
// ---- no soldiers. Let the people play
cine('c1', 'night_7_0', 1, 'khuder', 'tomor', 3.6, { sub: [sub('Цэрэг бүү явуул. Олныг наадуул.', 'Do not send a soldier. Let the people play.', 0.1, 3.5)] });
F('c2', 'khuder', 'erkhem', 'naadam', '', 2.1, [go(0, 'throw')], (t, m) => [[m - 1.2 + t * 0.3, 0.55, 4.4 - t * 0.3], [m + 0.2, 1.15, 0], 40, -3], { gap: 0.05, sub: [sub('Унаад хэн босохыг хар.', 'Watch who gets up when they have fallen.', 0.1, 2.0)] });
// ---- four quarrels
talk('q1a', 'me', 'khuder', 'tomor', 'naadam', 'sunset', 3.0, { sub: [sub('Илдгүй бол чи хэр эр вэ, Төмөр өө?', 'How much of a man are you without that sword, Tömör?', 0.05, 2.95)] });
talk('q1b', 'o', 'khuder', 'tomor', 'naadam', 'sunset', 2.6, { sub: [sub('Гаргүй бол чи хэр бөх вэ, Хүдэр ээ?', 'How good a wrestler are you without your hands, Khüder?', 0.05, 2.55)] });
F('q1c', 'khuder', 'tomor', 'naadam', 'sunset', 2.0, [foe(0, 'hp'), by(0.62, 0.5), go(0.64, 'hp'), by(1.2, 0.9), go(1.22, 's2')], (t, m) => (t < 0.6 ? [[m + 1.7, 0.6, 3.0], [m, 1.35, 0], 41, 4] : [[m - 1.5, 0.5, 3.4 - (t - 0.6) * 0.3], [m + 0.2, 1.35, 0], 41, -5]), { gap: 0.6 });
talk('q2a', 'o', 'nomin', 'tselmeg', 'khuvsgul', 'late', 4.5, { sub: [sub('Чиний харваж унагасан бүхэн ард чинь зогсож байна, Номин оо.', 'Everything you ever shot is standing behind you, Nomin.', 0.05, 4.4)] });
talk('q2b', 'me', 'nomin', 'tselmeg', 'khuvsgul', 'late', 3.0, { sub: [sub('Тэгвэл намайг алддаггүйг тэд мэдэх байх даа.', 'Then they already know I don’t miss.', 0.05, 2.9)] });
F('q2c', 'nomin', 'tselmeg', 'khuvsgul', 'late', 1.7, [go(0, 's1'), by(0.85, 0.7), go(0.87, 's2')], (t, m) => (t < 0.8 ? [[m - 2.4, 1.25, 2.7], [m + 1.0, 1.3, 0], 40, 0] : [[m + 1.5, 0.5, 3.4], [m, 1.35, 0], 41, 5]), { gap: 2.2 });
talk('q3a', 'me', 'tomor', 'zairan', 'altai', 'night', 2.0, { sub: [sub('Зогс. Нэрээ хэл.', 'Halt. State your name.', 0.05, 1.95)] });
talk('q3b', 'o', 'tomor', 'zairan', 'altai', 'night', 1.8, { sub: [sub('Бүгдийг нь үү?', 'All of them?', 0.2, 1.7)], vt: 0.25 });
F('q3c', 'zairan', 'tomor', 'altai', 'night', 1.8, [go(0, 's1'), by(0.8, 0.6), go(0.82, 'hp')], (t, m) => (t < 0.8 ? [[m - 1.8, 0.6, 3.4], [m + 0.2, 1.4, 0], 42, -5] : [[m + 1.6, 0.5, 3.1], [m, 1.4, 0], 41, 5]), { gap: 1.0 });
talk('q4a', 'me', 'salkhi', 'erkhem', 'orkhon', 'sunset', 3.0, { g: 1.6, dz: 1.9, dy: 0.22, dx: 0.6, sub: [sub('Эрхэм ах аа! Номин эгч таныг хараад байна!', 'Erkhem! Nomin’s watching you!', 0.05, 2.95)] });
talk('q4b', 'o', 'salkhi', 'erkhem', 'orkhon', 'sunset', 1.5, { g: 1.6, build: (s) => s.gaze('o', [6, 1.6, 4]), sub: [sub('Хаана?', 'Where?', 0.2, 1.4)], vt: 0.3 });
F('q4c', 'salkhi', 'erkhem', 'orkhon', 'sunset', 1.7, [go(0, 's2')], (t, m) => [[m - 0.9 + t * 0.4, 0.45, 5.0], [m + 0.2, 1.4, 0], 42, -4], { gap: 1.3 });
// ---- the lullaby
talk('m1', 'me', 'suren', 'mangas', 'waste', '', 3.5, { g: 1.7, still: /suren/, dx: 0.5, dz: 1.5, look2: 0.9, vt: 0.2, sub: [sub('Эмээ минь чамайг бүүвэйлсэн. Ээж минь ч бас.', 'My grandmother sang you to sleep. So did my mother.', 0.15, 3.45)] });
talk('m2', 'me', 'suren', 'mangas', 'waste', '', 2.3, { g: 1.7, still: /suren/, dx: 0.62, dz: 0.92, tx: 0.08, look2: 0.7, vt: 0.12, sub: [sub('Надаас дуу горьдоод хэрэггүй.', 'Don’t expect a song from me.', 0.1, 2.2)] });
add('roar', { kind: 'cine', dur: 1.3, cuts: () => [{ set: 'waste', hide: 'all', at: 0, cast: { o: { id: 'mangas', x: 0, z: 0, yaw: -0.05, do: 'idle', mood: 'shout', talks: false } }, build: (s) => { s.a.o.bl = 1e4; },
  cam: { p: (k, o, s) => (s.a.o.at('mouth', o), o.set(o.x - 0.35, o.y - 0.5, o.z + 2.3 - 0.8 * k)), t: (k, o, s) => (s.a.o.at('mouth', o), (o.y += 0.02), o), fov: 44, fit: null, ease: 'in', hand: 1.6 } }] });
F('n1', 'suren', 'mangas', 'waste', '', 1.4, [foe(0, 'hp'), by(0.42, 1.0), go(0.44, 's2')], (t, m) => [[m - 2.1, 0.5, 3.2], [m + 0.3, 1.6, 0], 44, -5], { gap: 1.0 });
F('n2', 'suren', 'mangas', 'waste', '', 1.3, [go(0, 'hk'), by(0.5, 1.9), go(0.52, 's3')], (t, m) => [[m + 1.9, 0.45, 3.7], [m - 0.1, 1.55, 0], 46, 5], { gap: 1.9 });
F('n3', 'suren', 'mangas', 'waste', '', 1.3, [go(0, 'lp'), by(0.2, 1.8), go(0.22, 'hp'), by(0.62, 1.9), go(0.64, 'sup1')], (t, m) => [[m - 0.6, 0.35, 4.2 - t * 0.4], [m + 0.1, 1.55, 0], 45, -4], { gap: 1.8 });
still('n4', 'p8', 1.9, move([-0.5, -0.05, -0.9]), {});
// ---- and the wind
still('end', 'p9', 5.2, move([0.35, 0.05, -0.7]), { title: 1.5, fadeOut: 0.4 });
add('fin', { kind: 'black', dur: 5.4, play: 0.2, fadeOut: 0.6 });
export const SHOTS = S, EDIT = E;
export const cut_ = cut;
