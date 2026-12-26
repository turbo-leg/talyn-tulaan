// The practice menu, the bar over the fight, the shortcuts, and what the drill says. js/lab.js holds the rules.
import { CHARS } from './data.js';
import { near } from './settings.js';
import { Lab, OPT, ACT, WHEN, PRESET, SLOTS, clean } from './lab.js';
import { Meter, Keys, LOOK } from './meter.js';
import { MAP, device, codeName, pads } from './input.js';
import { glyph, side } from './padart.js';
const $ = (s) => document.querySelector(s);

/** every word, [English, Mongolian]. Counter and Punish stay English in both: that is what players call them */
const W = {
  title: ['Practice', 'Бэлтгэл'],
  go: ['Continue', 'Үргэлжлүүлэх'],
  menu: ['Menu', 'Цэс'],
  // tabs
  start: ['Start', 'Эхлэх'],
  foe: ['Opponent', 'Өрсөлдөгч'],
  react: ['Reactions', 'Хариу үйлдэл'],
  rec: ['Record', 'Бичлэг'],
  bars: ['Bars', 'Хэмжүүр'],
  view: ['Screen', 'Дэлгэц'],
  // start
  what: ['What do you want to practise?', 'Юу давтах вэ?'],
  combos: ['Learn combos', 'Холбоо цохилт сурах'],
  combosT: ['Step by step, from easy to hard, with a teacher', 'Алхам алхмаар, амархнаас хэцүү рүү, зааж өгнө'],
  free: ['Free practice', 'Чөлөөт бэлтгэл'],
  freeT: ['Everything back to the beginning', 'Бүх тохиргоог анхных нь болгоно'],
  corner: ['Corner combos', 'Булангийн холбоо цохилт'],
  cornerT: ['They stand in the corner and block if you drop the combo', 'Өрсөлдөгч буланд зогсоно. Холбоо тасарвал хаана'],
  counter: ['COUNTER combos', 'COUNTER холбоо'],
  counterT: ['Every first hit is a COUNTER', 'Эхний цохилт бүр COUNTER болно'],
  punish: ['PUNISH combos', 'PUNISH холбоо'],
  punishT: ['Every first hit is a PUNISH', 'Эхний цохилт бүр PUNISH болно'],
  drill: ['PUNISH drill', 'PUNISH дасгал'],
  drillT: ['They throw unsafe moves. Block, then hit back in time', 'Өрсөлдөгч эрсдэлтэй цохилт хийнэ. Хаагаад амжиж хариу цохь'],
  antiair: ['Stop the jump', 'Үсрэлтийг таслах'],
  antiairT: ['They keep jumping at you', 'Өрсөлдөгч байн байн үсэрч дайрна'],
  defend: ['Defend yourself', 'Хамгаалалт'],
  defendT: ['Low, high, throws, jumps: anything can come', 'Доогуур, дээгүүр, шидэлт, үсрэлт холилдоно'],
  wake: ['They get up swinging', 'Босонгуутаа довтлох'],
  wakeT: ['Knock them down and guess what comes', 'Унагаагаад, юу хийхийг нь таа'],
  gaps: ['Find the gaps', 'Завсрыг олох'],
  gapsT: ['They block everything and strike back at once', 'Бүгдийг хаагаад шууд хариу цохино'],
  cpu: ['Fight the computer', 'Компьютертэй тулалдах'],
  cpuT: ['A real opponent, and nobody loses', 'Жинхэнэ өрсөлдөгч. Гэхдээ хэн ч ялагдахгүй'],
  spot: ['Where to start', 'Эхлэх байрлал'],
  'spot.mid': ['Middle', 'Голд'],
  'spot.midX': ['Middle, sides swapped', 'Голд, байраа сольсон'],
  'spot.L': ['They are in the left corner', 'Өрсөлдөгч зүүн буланд'],
  'spot.R': ['They are in the right corner', 'Өрсөлдөгч баруун буланд'],
  'spot.Lin': ['You are in the left corner', 'Чи зүүн буланд'],
  'spot.Rin': ['You are in the right corner', 'Чи баруун буланд'],
  dist: ['Distance', 'Зай'],
  'dist.near': ['Touching', 'Тулсан'],
  'dist.normal': ['Normal', 'Ердийн'],
  'dist.far': ['Far', 'Хол'],
  read: ['Hit type', 'Цохилтын төрөл'],
  'read.off': ['Normal', 'Ердийн'],
  'read.counter': ['COUNTER', 'COUNTER'],
  'read.punish': ['PUNISH', 'PUNISH'],
  'read.random': ['Random', 'Санамсаргүй'],
  // opponent
  stance: ['What they do', 'Юу хийх вэ'],
  'stance.stand': ['Stand', 'Зогсоно'],
  'stance.crouch': ['Crouch', 'Сууна'],
  'stance.jump': ['Jump', 'Үсэрнэ'],
  'stance.jumpin': ['Jump at you', 'Үсэрч дайрна'],
  'stance.mix': ['Mix-ups', 'Хольж довтолно'],
  'stance.cpu': ['Computer', 'Компьютер'],
  level: ['Computer level', 'Компьютерийн түвшин'],
  'level.0': ['Easy', 'Амархан'],
  'level.1': ['Normal', 'Дунд'],
  'level.2': ['Hard', 'Хэцүү'],
  guard: ['Block', 'Хаалт'],
  'guard.none': ['Never', 'Хаахгүй'],
  'guard.after': ['After the first hit', 'Эхний цохилтын дараа'],
  'guard.all': ['Always', 'Үргэлж'],
  'guard.random': ['Random', 'Санамсаргүй'],
  guardT: [
    '“After the first hit” shows whether your combo is real: if they can block in the middle, it is not.',
    '«Эхний цохилтын дараа» гэвэл холбоо цохилт чинь жинхэнэ эсэхийг харуулна. Дундуур нь хааж чадвал холбоо биш.',
  ],
  tech: ['Escape throws', 'Шидэлтээс мултрах'],
  'tech.off': ['Never', 'Үгүй'],
  'tech.on': ['Always', 'Үргэлж'],
  'tech.random': ['Random', 'Санамсаргүй'],
  // reactions
  reactT: [
    'Choose what they do the moment they can move. Choose several, and they pick one at random.',
    'Хөдөлж чадмагцаа юу хийхийг нь сонго. Хэд хэдийг сонговол санамсаргүй нэгийг нь хийнэ.',
  ],
  block: ['After blocking', 'Хаасны дараа'],
  hit: ['After being hit', 'Цохиулсны дараа'],
  wakeR: ['On getting up', 'Босохдоо'],
  delay: ['Wait first', 'Хүлээх'],
  fr: ['frames', 'кадр'],
  none: ['Nothing', 'Юу ч үгүй'],
  jump: ['Jump back', 'Ухарч үсрэх'],
  back: ['Dash back', 'Ухрах'],
  wind: ['Wind', 'Салхи'],
  recA: ['Recording', 'Бичлэг'],
  // record
  recT: [
    'You move the opponent, and they remember. It starts with your first press and lasts up to 10 seconds.',
    'Өрсөлдөгчийг чи удирдаж, тэр нь санаж авна. Эхний товчноос эхэлж, 10 секунд хүртэл бичнэ.',
  ],
  slot: ['Slot', 'Бичлэг'],
  empty: ['empty', 'хоосон'],
  recGo: ['Record', 'Бичих'],
  erase: ['Erase', 'Устгах'],
  play: ['Play', 'Тоглуулах'],
  stop: ['Stop', 'Зогсоох'],
  use: ['In use', 'Ашиглах'],
  loop: ['Playing', 'Тоглуулах'],
  'loop.loop': ['Again and again', 'Давтан'],
  'loop.once': ['Once', 'Нэг удаа'],
  // bars
  me: ['You', 'Чи'],
  them: ['They', 'Өрсөлдөгч'],
  hp: ['Health', 'Амь'],
  kh: ['Khiimori', 'Хийморь'],
  st: ['Strands', 'Хялгас'],
  life: ['Health comes back', 'Амь нөхөгдөх'],
  'life.auto': ['After every combo', 'Холбоо бүрийн дараа'],
  'life.keep': ['No', 'Үгүй'],
  fill: ['Khiimori and strands', 'Хийморь ба хялгас'],
  'fill.auto': ['Come back', 'Нөхөгдөнө'],
  'fill.keep': ['As in a fight', 'Тулаан шиг'],
  // screen
  meter: ['Frame meter', 'Кадрын зурвас'],
  data: ['Move numbers', 'Цохилтын мэдээлэл'],
  keys: ['Buttons pressed', 'Дарсан товчнууд'],
  boxes: ['Hitboxes', 'Цохилтын хүрээ'],
  speed: ['Speed', 'Хурд'],
  on: ['On', 'Асаах'],
  off: ['Off', 'Унтраах'],
  lk: [
    ['start', 'эхлэл'],
    ['blow', 'цохилт'],
    ['recovery', 'сэргэлт'],
    ['hit', 'цохиулсан'],
    ['block', 'хаасан'],
    ['fall', 'унасан'],
  ],
  lkT: ['A white edge: cannot be hit at all.', 'Цагаан ирмэг: огт цохиулахгүй.'],
  shortT: ['Shortcuts', 'Товчлол'],
  // the bar and what it says
  reset: ['Restart', 'Дахин'],
  keep: ['Save moment', 'Агшин хадгалах'],
  load: ['Load moment', 'Агшин руу буцах'],
  step: ['One frame', 'Нэг кадр'],
  recIng: ['Recording: you are moving {n}. Press again to stop', 'Бичиж байна: {n} чиний гарт байна. Дахин дарж зогсоо'],
  playIng: ['Playing the recording', 'Бичлэг тоглуулж байна'],
  still: ['Frame by frame. {k} goes on', 'Кадр кадраар. {k} дарж үргэлжлүүл'],
  kept: ['Moment saved', 'Агшин хадгалагдлаа'],
  backM: ['Back to the moment', 'Хадгалсан агшин'],
  noMoment: ['Save a moment first', 'Эхлээд агшин хадгал'],
  noRec: ['Record something first', 'Эхлээд бичлэг хий'],
  recEmpty: ['Nothing was pressed', 'Товч дараагүй байна'],
  recDone: ['Recorded', 'Бичигдлээ'],
  noDrill: ['Nothing to punish here', 'Punish хийх цохилт алга'],
  dWait: ['Block it, then hit back', 'Хаагаад, хариу цохь'],
  dBlock: ['You were hit. Block first', 'Цохиулчихлаа. Эхлээд хаа'],
  dGood: ['PUNISH!', 'PUNISH!'],
  dEarly: ['Too early: that was a COUNTER. Block first', 'Эрт байна: COUNTER боллоо. Эхлээд хаа'],
  dLate: ['Too late: they had recovered', 'Хожимдлоо: аль хэдийн сэргэчихсэн'],
  dSlow: ['Good block. Now hit back sooner', 'Сайн хаалаа. Одоо хурдан хариу цохь'],
  dMiss: ['It missed you. That is a chance too', 'Алдчихлаа. Энэ ч бас боломж'],
  dOpen: ['open for {n} frames', '{n} кадр нээлттэй'],
  dRow: ['in a row', 'дараалан'],
  dBest: ['best', 'дээд'],
  dMoves: ['Moves in the drill', 'Дасгалд орох цохилтууд'],
  dEnd: ['End the drill', 'Дасгалыг дуусгах'],
  up: ['Start-up', 'Эхлэл'],
  all: ['Total', 'Нийт'],
  adv: ['Frames ahead', 'Түрүүлсэн кадр'],
  hold: [
    'Hold a direction with it: ← left corner, → right corner, ↑ middle, ↓ you in the corner',
    'Чиглэлтэй хамт дар: ← зүүн булан, → баруун булан, ↑ гол, ↓ чи буланд',
  ],
  padT: ['Gamepad: hold {v} and press', 'Гэймпад: {v} дараад'],
};
const TABS = ['start', 'foe', 'react', 'rec', 'bars', 'view'],
  /** shortcuts: [id, key on the keyboard, gamepad button while View is held] */
  KEYS = [
    ['reset', 'Digit1', null],
    ['spot', 'Digit2', 6],
    ['read', 'Digit3', 2],
    ['guard', 'Digit4', 3],
    ['rec', 'Digit5', 0],
    ['play', 'Digit6', 1],
    ['keep', 'Digit7', 5],
    ['load', 'Digit8', 4],
    ['speed', 'Digit9', 7],
    ['step', 'Digit0', 11],
  ],
  CSS = `
#trn{flex-wrap:wrap;top:136px;right:clamp(10px,2vw,30px);gap:5px;pointer-events:none}#trn button{flex-direction:row;gap:6px;min-height:32px;padding:3px 10px;font-size:14.5px;border:1px solid #f8f1e233}#trn button b{font-weight:800;color:var(--gold)}#trn button.live{background:var(--door)}#trn button.set{border-color:var(--gold)}#trn button.pop{animation:lpop .3s}@keyframes lpop{40%{transform:scale(1.1);background:var(--gold);color:var(--ink)}}
#labP{position:absolute;left:50%;top:182px;transform:translateX(-50%);display:none;grid-auto-flow:column;align-items:center;gap:4px 16px;max-width:94vw;padding:7px 18px 9px;background:#170e1cd9;border-left:6px solid var(--gold);font-weight:800;font-size:17px;text-align:center}#labP.on{display:grid}#labP.rec{border-color:#e8412f}#labP.good{border-color:#7df0a4}#labP.miss{border-color:#ff9a86}#labP .big{font-size:30px}#labP .big em{color:var(--gold);font-style:inherit}#labP small{display:block;font:700 13px/1.2 var(--txt);opacity:.85}#labP.rec::before{content:"";width:14px;height:14px;border-radius:50%;background:#e8412f;animation:p2 1s infinite alternate}@keyframes p2{to{opacity:.25}}
#mtr{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:none;padding:4px 7px 6px;background:#170e1ccc;border-radius:4px}#mtr.on{display:block}#mtr canvas{display:block;width:594px;height:34px}#mtr .mt{display:flex;gap:16px;justify-content:center;font-size:13.5px;line-height:1.3;margin-bottom:3px}#mtr .mt b{font:italic 900 19px/1 var(--big)}#mtr .up{color:#7df0a4}#mtr .dn{color:#ff9a86}
#hud.lab #fd.on{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 18px;padding:5px 14px;max-width:94vw}#fd div{display:grid;justify-items:center}#hud.lab.mt #fd{bottom:92px}#hud.lab .kh{width:min(300px,24vw)}
#keyH{position:absolute;left:clamp(10px,2vw,30px);top:214px;display:flex;flex-direction:column;gap:3px}#keyH div{display:flex;align-items:center;gap:3px;height:22px}#keyH div:nth-child(n+6){opacity:.55}#keyH i{width:22px;font:800 13px/1 var(--txt);text-align:right;margin-right:4px;text-shadow:0 1px 2px #000}#keyH .cap{font-size:12.5px;min-width:1.75em;height:1.7em;box-shadow:none}#keyH .nil{opacity:.35}
#hud.lab .cmb.a{left:max(4vw,150px)}
.labC{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:8px;margin-bottom:12px}.labC button{display:grid;gap:3px;align-content:start;text-align:left;min-height:78px;padding:9px 13px;background:var(--khadag);border-radius:3px;font-size:14.5px;line-height:1.25}.labC b{font:italic 900 23px/1 var(--big)}.labC [aria-pressed=true]{background:var(--ink);box-shadow:inset 0 0 0 3px var(--gold)}
.labS{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:7px}.labS button{padding:4px 5px 7px;background:var(--ink);border-radius:3px;font-weight:700;font-size:13.5px;line-height:1.2}.labS svg{display:block;width:100%;height:58px;margin-bottom:4px}.labS [aria-pressed=true]{background:var(--gold);color:var(--ink)}
.labC .hot,.labS .hot,.labA .hot,.labR .hot,.labC button:hover,.labS button:hover{box-shadow:inset 0 0 0 3px var(--felt)}
.labA{display:flex;flex-wrap:wrap;gap:5px;flex:1 1 320px}.labA button{min-height:40px;padding:4px 12px;background:var(--ink);font-weight:800;border-radius:3px;font-size:15px}.labA [aria-pressed=true]{background:var(--gold);color:var(--ink)}
.labR{display:grid;gap:6px;margin-bottom:10px}.labR>div{display:grid;grid-template-columns:104px 1fr auto auto auto;gap:8px;align-items:center;padding:6px 10px;background:#170e1c80;border-radius:3px}.labR u{height:14px;background:var(--ink);text-decoration:none;transform:skewX(-20deg);overflow:hidden}.labR u i{display:block;height:100%;background:var(--gold)}.labR button{min-height:42px;padding:4px 14px;background:var(--khadag);font-weight:800;border-radius:3px}.labR button[aria-pressed=true]{background:var(--gold);color:var(--ink)}.labR button[disabled]{opacity:.35}
.labG{display:grid;grid-template-columns:110px 1fr 1fr;gap:8px 16px;align-items:center;margin-bottom:8px}.labG h4{margin:0;font:italic 900 22px/1 var(--big)}.labG>span{font-weight:800}.stp{display:flex;align-items:center;gap:4px}.stp button{width:46px;min-height:44px;background:var(--ink);border-radius:3px;font:900 22px/1 var(--txt)}.stp output{min-width:3.2em;text-align:center;font:italic 900 25px/1 var(--big);color:var(--gold)}.stp .hot,.labR button:hover,.stp button:hover{box-shadow:inset 0 0 0 3px var(--felt)}
.labL{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14.5px;font-weight:700}.labL i{display:inline-block;width:18px;height:12px;margin-right:6px;vertical-align:-1px}.labK{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:3px 20px;font-size:15px;margin-bottom:8px}.labK div{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #f8f1e233;padding:3px 0}
.lab .foot{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:12px;border-top:2px solid var(--ink)}.lab .foot .btn{font-size:21px;padding:6px 15px}#sheet .lab p{margin:2px 0 8px;font-size:15.5px}#sheet .lab h3{margin:12px 0 7px;font-size:24px}#sheet .lab h3:first-child{margin-top:0}
@media(max-height:520px){#sheet:has(.lab){overflow-x:hidden}.lab .setT{flex-wrap:nowrap}.lab .setT button{padding:4px 9px 6px;font-size:19px}.lab .setH .btn{font-size:18px;padding:6px 12px}#trn{left:50%;right:auto;transform:translateX(-50%);width:max-content;max-width:none;top:102px;flex-wrap:nowrap}#trn button{min-height:28px;padding:2px 8px;font-size:12.5px}#labP{top:138px;padding:3px 12px 4px;font-size:14px}#labP .big{font-size:21px}#mtr{bottom:4px}#mtr canvas{width:396px;height:23px}#mtr .mt{font-size:11.5px}#hud.lab #fd{bottom:4px}#hud.lab.mt #fd{bottom:54px}#keyH{top:134px;left:6px}#keyH div:nth-child(n+7){display:none}#hud.lab .kh{display:none}#hud.lab .cmb.a{left:4vw}.labC button{min-height:0}.labS{grid-template-columns:repeat(6,1fr)}.labS svg{height:40px}}
@media(max-aspect-ratio:11/10){#trn{top:134px;left:8px;right:8px;justify-content:center}#trn button{font-size:13px;padding:2px 8px}#labP{top:238px;width:94vw;font-size:15px;padding:5px 10px;justify-content:center}#labP .big{font-size:24px}#hud.lab #fd{top:304px;bottom:auto;padding:4px 8px}#hud.lab #fd.on{gap:0 14px}#mtr{bottom:auto;top:auto;bottom:246px}#mtr canvas{width:min(94vw,396px);height:23px}#mtr .mt{font-size:12px;gap:10px}#keyH{top:420px;left:6px}#hud.lab .cmb{top:41vh}#hud.lab .kh{width:38vw}.labG{grid-template-columns:1fr 1fr}.labG>span,.labG h4:empty{grid-column:1/-1}.labG h4:empty{display:none}.labR>div{grid-template-columns:auto 1fr auto auto auto;padding:6px}.labR button{padding:4px 9px}.stp button{width:40px}.stp output{min-width:2.4em;font-size:22px}.labC{grid-template-columns:1fr 1fr}.labS{grid-template-columns:repeat(3,1fr)}.lab .foot .btn{font-size:19px;padding:6px 11px}.lab .setT button{font-size:clamp(15px,4.3vw,20px)}}
`;

let C, // what main.js lends: { inp, snd, view, store, G, F(), lang(), faces(), t, AI, sheetOn(nav), sheetOff(), pause(), leave: { trials, moves, select, settings, title } }
  lab = null,
  meter,
  keys,
  tab = 'start',
  last = {},
  stopped = false,
  one = 0,
  say = null, // a short word on the panel: [text, class, until]
  info = null; // [start-up, total] of the last move
const w = (k, o) => W[k][C.lang()].replace(/\{(\w)\}/g, (_, q) => o[q]),
  small = () => innerHeight <= 520 || innerWidth < innerHeight * 1.1,
  read = (k) => {
    try {
      return JSON.parse(C.store.get(k, 'null'));
    } catch {
      return null;
    }
  };
export function init(ctx) {
  C = ctx;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  for (const id of ['labP', 'mtr', 'keyH']) $('#hud').append(Object.assign(document.createElement('div'), { id }));
  meter = new Meter($('#mtr'));
  keys = new Keys($('#keyH'));
  $('#trn').addEventListener('pointerdown', (e) => {
    const b = lab && e.target.closest('[data-l]');
    if (!b) return;
    e.preventDefault();
    act(b.dataset.l);
  });
  addEventListener('keydown', (e) => {
    if (!lab || C.G.screen !== 'hud' || $('#over').classList.contains('on') || e.repeat) return;
    const id = e.code === 'Backspace' ? 'reset' : KEYS.find((k) => k[1] === e.code)?.[0];
    if (!id || Object.values(MAP.solo[0]).flat().includes(e.code)) return; // the player gave this key to a blow
    e.preventDefault();
    act(id);
  });
}

// ---------- the room of this fight
export function open(F) {
  const set = clean(read('lab'));
  if (!read('lab')) set.meter = set.keys = set.data = !small();
  stopped = false;
  say = info = null;
  meter.clear();
  keys.clear();
  lab = new Lab(F, set, {
    ai: C.AI,
    recs: read('lab.rec.' + F.p[1].id),
    saveRecs: (r) => C.store.set('lab.rec.' + F.p[1].id, JSON.stringify(r)),
    moved: C.moved,
    news,
  });
  $('#hud').classList.add('lab');
  shown();
  return lab;
}
export function close() {
  if (!lab) return;
  lab = null;
  $('#hud').classList.remove('lab', 'mt');
  $('#trn').innerHTML = $('#keyH').innerHTML = '';
  for (const id of ['#labP', '#mtr']) $(id).className = '';
}
export const now = () => lab;
const store = () => C.store.set('lab', JSON.stringify(lab.set));
/** what is on the screen, after a change */
function shown() {
  const s = lab.set;
  $('#mtr').classList.toggle('on', s.meter);
  $('#hud').classList.toggle('mt', s.meter);
  $('#fd').classList.toggle('on', s.data);
  if (!s.keys) keys.clear();
  meter.dirty = true;
  C.boxes(s.boxes);
  bar(true);
}
function news(k) {
  if (!lab && k !== 'reset') return;
  if (/^(good|miss)$/.test(k)) C.snd.play(k === 'good' ? 'ui_ok' : 'ui_move', 0.8);
  const txt = {
    kept: 'kept',
    back: 'backM',
    noMoment: 'noMoment',
    noRec: 'noRec',
    recEmpty: 'recEmpty',
    recDone: 'recDone',
    noDrill: 'noDrill',
  }[k];
  if (txt) say = [w(txt), /^no|Empty/.test(k) ? 'miss' : 'good', performance.now() + 1500];
}
/** what a button of the bar, a key or a gamepad does. dir: the direction held with it */
export function act(id, dir = last) {
  if (!lab) return;
  const s = lab.set;
  C.snd.play('ui_ok', 0.6);
  if (id === 'menu') return C.pause();
  if (id === 'reset') {
    const spot = dir.x ? (dir.x < 0 ? 'L' : 'R') : dir.y > 0 ? 'mid' : dir.y < 0 ? (/^L/.test(s.spot) ? 'Lin' : 'Rin') : null;
    lab.reset(dir.x && dir.y < 0 ? spot + 'in' : spot);
    meter.clear();
  } else if (id === 'spot') lab.next('spot');
  else if (id === 'read' || id === 'guard') lab.next(id);
  else if (id === 'rec') lab.record();
  else if (id === 'play') lab.dr ? lab.drill(0) : lab.toggle();
  else if (id === 'keep') lab.keep();
  else if (id === 'load') lab.back();
  else if (id === 'speed') {
    if (stopped) stopped = false;
    else lab.next('speed');
  } else if (id === 'step') {
    if (stopped) one = 1;
    stopped = true;
  }
  store();
  bar(true, id);
}
/** the pace of the fight, and one frame at a time when it stands still */
export function rate() {
  if (!lab) return 1;
  return stopped ? 0 : lab.set.speed;
}
export const step = () => (one ? ((one = 0), true) : false);

// ---------- gamepad: View alone restarts, View held turns the other buttons into shortcuts
let held = 0,
  used = false,
  was = [];
function pad() {
  const p = pads().find((q) => q.buttons[8]),
    b = p ? p.buttons.map((q) => q.pressed) : [];
  if (!p || Object.values(MAP.pad).flat().includes(8)) return false;
  const v = b[8],
    fresh = (n) => b[n] && !was[n];
  let out = v;
  if (v) {
    if (!held) used = false;
    held = 1;
    const k = KEYS.find((q) => q[2] !== null && fresh(q[2]));
    if (k) ((used = true), act(k[0], {}));
    const d = fresh(14)
      ? { x: -1, y: b[13] ? -1 : 0 }
      : fresh(15)
        ? { x: 1, y: b[13] ? -1 : 0 }
        : fresh(12)
          ? { y: 1 }
          : fresh(13) && !b[14] && !b[15]
            ? { y: -1 }
            : null;
    if (d) ((used = true), act('reset', d));
  } else if (held) {
    held = 0;
    if (!used) act('reset', {});
  }
  was = b;
  return out;
}
/** the buttons of the player before the fight sees them */
export function inputs(me) {
  if (pad()) me = {};
  last = { x: me.x || 0, y: me.y || 0 };
  if (lab.set.keys) keys.step(me, C.keyName);
  return lab.inputs(me);
}
export function after(F) {
  lab.after();
  meter.step(F);
  const p = F.p[0],
    fd = p.move && p.fd[p.move];
  if (fd && p.f <= 1) info = [fd.s ?? '–', fd.n];
  if (F.t % 3 === 0) draw(F);
}
const sg = (v) => (v === null || v === undefined ? '–' : `<b class="${v >= 0 ? 'up' : 'dn'}">${v > 0 ? '+' : ''}${v}</b>`);
export function draw(F) {
  if (lab.set.meter)
    meter.draw(
      `<span>${w('up')} <b>${info?.[0] ?? '–'}</b></span><span>${w('all')} <b>${info?.[1] ?? '–'}</b></span><span>${w('adv')} ${sg(meter.adv)}</span>`,
    );
  if (F.t % 6 === 0) bar();
  panel();
}
let pan = '';
/** the line in the middle: recording, playing, the drill, frame by frame */
function panel() {
  const e = $('#labP'),
    d = lab.dr;
  let h = '',
    c = '';
  if (say && performance.now() > say[2]) say = null;
  if (say) [h, c] = say;
  else if (lab.rec) {
    c = 'rec';
    h = `<span>${w('recIng', { n: CHARS[lab.F.p[1].id].name[C.lang()] })}</span><span class="big">${(lab.rec.n / 60).toFixed(1)}</span>`;
  } else if (d) {
    const q = d.q || d.L.find((k) => k.m === d.q0);
    c = d.done ? (d.good ? 'good' : 'miss') : '';
    h =
      `<span class="big">${q ? C.moveName(lab.F.p[1].id, q.m) : '…'}${q ? `<small>${w('dOpen', { n: q.open })}</small>` : ''}</span><span>${w(d.say)}</span>` +
      `<span class="big"><em>${d.row}</em><small>${w('dRow')} · ${w('dBest')} ${d.best} · ${d.ok}/${d.n}</small></span>`;
  } else if (stopped) h = w('still', { k: device() === 'key' ? '9' : w('speed') });
  else if (lab.play) h = w('playIng');
  const id = c + h;
  if (id === pan) return;
  pan = id;
  e.innerHTML = h;
  e.className = h ? 'on ' + c : '';
}
let barH = '';
/** the bar: everything one changes all the time, with its key and its present value */
function bar(now, pop) {
  const s = lab.set,
    dev = device(),
    few = small(),
    key = (id) => {
      const k = KEYS.find((q) => q[0] === id);
      if (few || dev === 'touch') return '';
      if (dev === 'pad') return `<kbd>${id === 'reset' ? glyph(8) : glyph(8) + '+' + glyph(k[2])}</kbd>`;
      return Object.values(MAP.solo[0]).flat().includes(k[1]) ? '' : `<kbd>${codeName(k[1])}</kbd>`;
    },
    b = (id, txt, cls = '') => `<button data-l="${id}" tabindex="-1" class="${cls}${pop === id ? ' pop' : ''}">${key(id)}${txt}</button>`,
    v = (k) => `<b>${w(k + '.' + s[k])}</b>`,
    h = [
      `<button data-l="menu" tabindex="-1">${few || dev === 'touch' ? '☰ ' : `<kbd>${dev === 'pad' ? glyph(9) : 'Esc'}</kbd>`}${w('menu')}</button>`,
      b('reset', w('reset')),
      b('spot', v('spot'), s.spot === 'mid' ? '' : 'set'),
      b('read', `${s.read === 'off' ? w('read') + ': ' : ''}${v('read')}`, s.read === 'off' ? '' : 'set'),
      b('guard', `${w('guard')}: ${v('guard')}`, s.guard === 'none' ? '' : 'set'),
      few && !lab.rec && !lab.ready().length ? '' : b('rec', lab.rec ? '■ ' + w('stop') : '● ' + w('recGo'), lab.rec ? 'live' : ''),
      lab.dr
        ? b('play', '■ ' + w('dEnd'), 'live')
        : lab.play
          ? b('play', '■ ' + w('stop'), 'live')
          : lab.ready().length
            ? b('play', '▶ ' + w('play'))
            : '',
      ...(few
        ? []
        : [
            b('keep', w('keep'), lab.moment ? 'set' : ''),
            lab.moment ? b('load', w('load')) : '',
            b('speed', `${w('speed')}: <b>${stopped ? '❚❚' : s.speed * 100 + '%'}</b>`, stopped || s.speed < 1 ? 'set' : ''),
            b('step', w('step')),
          ]),
    ].join('');
  if (h === barH && !now) return;
  barH = h;
  $('#trn').innerHTML = h;
}

// ---------- the menu
/** two faces on a floor with the wall where it is */
function spotPic(id) {
  const f = C.faces(),
    F = lab.F,
    [a, b] = F.p.map((p) => p.id),
    X = { mid: [44, 76], midX: [76, 44], L: [42, 17], R: [78, 103], Lin: [17, 42], Rin: [103, 78] }[id],
    wall = /^L/.test(id) ? 4 : /^R/.test(id) ? 116 : 0,
    head = (x, q, c) =>
      `<clipPath id="k${id}${c}"><circle cx="${x}" cy="22" r="11"/></clipPath><image href="${f[q] || ''}" x="${x - 12}" y="10" width="24" height="24" preserveAspectRatio="xMidYMid slice" clip-path="url(#k${id}${c})"/><circle cx="${x}" cy="22" r="11.5" fill="none" stroke="${c ? '#d8342c' : '#58b6f0'}" stroke-width="2.6"/>`;
  return `<svg viewBox="0 6 120 38" aria-hidden="true"><path d="M2 41H118" stroke="#8c7f6b" stroke-width="3"/>${wall ? `<path d="M${wall} 4V42" stroke="#e8702a" stroke-width="7"/>` : ''}${head(X[1], b, 1)}${head(X[0], a, 0)}</svg>`;
}
export function menu({ box, done }) {
  let cur = null,
    room = null; // the ready-made situation chosen last
  const seg = (k, vals = OPT[k], name = (v) => w(`${k}.${v}`)) =>
      `<div class="seg" role="group" aria-label="${w(k)}">${vals.map((v) => `<button data-f="${k}:${v}" aria-pressed="${lab.set[k] === v}">${name(v)}</button>`).join('')}</div>`,
    row = (label, ctl) => `<div class="rowS"><span>${label}</span>${ctl}</div>`,
    onOff = (k) =>
      row(
        w(k),
        seg(k, [true, false], (v) => w(v ? 'on' : 'off')),
      ),
    actName = (k) =>
      /^(none|jump|back|wind)$/.test(k) ? w(k) : k === 'rec' ? w('recA') : C.moveName(lab.F.p[1].id, { su: 'sup1', th: 'throw' }[k] || k),
    stp = (k, show) => {
      return `<div class="stp"><button data-f="${k}:-" aria-label="−">−</button><output>${show(lab.set[k])}</output><button data-f="${k}:+" aria-label="+">+</button></div>`;
    },
    PAGE = {
      start: () =>
        `<h3>${w('spot')}</h3><div class="labS">${OPT.spot
          .map((k) => `<button data-f="spot:${k}" aria-pressed="${lab.set.spot === k}">${spotPic(k)}${w('spot.' + k)}</button>`)
          .join(
            '',
          )}</div>${row(w('dist'), seg('dist', ['near', 'normal', 'far']))}${row(w('read'), seg('read'))}<h3>${w('what')}</h3><div class="labC"><button data-f="out:trials"><b>${w('combos')}</b>${w('combosT')}</button>${Object.keys(
          PRESET,
        )
          .map(
            (k) =>
              `<button data-f="go:${k}" aria-pressed="${room === k || (k === 'drill' && !!lab.dr)}"><b>${w(k)}</b>${w(k + 'T')}</button>`,
          )
          .join('')}</div>` +
        (lab.dr
          ? `<h3>${w('dMoves')}</h3><div class="labA">${lab.dr.L.map((q) => `<button data-f="dm:${q.m}" aria-pressed="${!lab.dr.off.includes(q.m)}">${C.moveName(lab.F.p[1].id, q.m)} · ${q.open}</button>`).join('')}</div>`
          : ''),
      foe: () =>
        row(w('stance'), seg('stance')) +
        (lab.set.stance === 'cpu' ? row(w('level'), seg('level', [0, 1, 2])) : '') +
        row(w('guard'), seg('guard', ['none', 'after', 'all', 'random'])) +
        `<p>${w('guardT')}</p>` +
        row(w('tech'), seg('tech')),
      react: () =>
        `<p>${w('reactT')}</p>` +
        WHEN.map((k) =>
          row(
            w(k === 'wake' ? 'wakeR' : k),
            `<div class="labA">${Object.keys(ACT)
              .filter((q) => (q !== 'wind' || k === 'block') && (q !== 'rec' || lab.ready().length))
              .map((q) => `<button data-f="${k}:${q}" aria-pressed="${lab.set[k].includes(q)}">${actName(q)}</button>`)
              .join('')}</div>`,
          ),
        ).join('') +
        row(w('delay'), stp('delay', (v) => v) + `<span>${w('fr')}</span>`),
      rec: () =>
        `<p>${w('recT')}</p><div class="labR">${Array.from({ length: SLOTS }, (_, i) => {
          const r = lab.recs[i];
          return `<div><b>${w('slot')} ${i + 1}</b>${r ? `<u><i style="width:${Math.min(100, r.n / 6)}%"></i></u>` : `<span>${w('empty')}</span>`}<button data-f="use:${i}" aria-pressed="${!!r && lab.on[i]}" ${r ? '' : 'disabled'}>${r ? (r.n / 60).toFixed(1) + ' s' : '–'}</button><button data-f="record:${i}">● ${w('recGo')}</button><button data-f="erase:${i}" aria-label="${w('erase')}" ${r ? '' : 'disabled'}>✕</button></div>`;
        }).join('')}</div>` +
        row(w('loop'), seg('loop')) +
        (lab.ready().length ? `<button class="btn" data-f="play:1">${lab.play ? '■ ' + w('stop') : '▶ ' + w('play')}</button>` : ''),
      bars: () =>
        `<div class="labG"><h4></h4><h4>${w('me')}</h4><h4>${w('them')}</h4>${[
          ['hp', (v) => v + '%'],
          ['kh', (v) => v],
          ['st', (v) => v],
        ]
          .map(([k, f]) => `<span>${w(k)}</span>${stp(k + 'A', f)}${stp(k + 'B', f)}`)
          .join('')}</div>` +
        row(w('life'), seg('life')) +
        row(w('fill'), seg('fill')),
      view: () =>
        onOff('meter') +
        `<div class="labL">${['start', 'hit', 'rest', 'stun', 'guard', 'fall'].map((k, i) => `<span><i style="background:${LOOK[k]}"></i>${W.lk[i][C.lang()]}</span>`).join('')}<span>${w('lkT')}</span></div>` +
        onOff('data') +
        onOff('keys') +
        onOff('boxes') +
        row(
          w('speed'),
          seg('speed', [1, 0.5, 0.25], (v) => v * 100 + '%'),
        ) +
        (device() === 'touch'
          ? ''
          : `<h3>${w('shortT')}</h3><div class="labK">${KEYS.map(([id, k, p]) => `<div><span>${w({ rec: 'recGo', play: 'play' }[id] || id)}</span><kbd>${device() === 'pad' ? (p === null ? '' : '+ ') + glyph(p ?? 8) : codeName(k)}</kbd></div>`).join('')}</div><p>${device() === 'pad' ? w('padT', { v: glyph(8) }) + '. ' : ''}${w('reset')}: ${w('hold')}</p>`),
    },
    FOOT = [
      ['trials', 'trials'],
      ['moves', 'how'],
      ['select', 'select'],
      ['settings', 'settings'],
      ['title', 'menu'],
    ],
    all = () => [...box.querySelectorAll('[data-f]:not([disabled])')].filter((e) => e.offsetParent),
    find = (id) => all().find((e) => e.dataset.f === id);
  function hot(e, quiet) {
    if (!e) return;
    all().forEach((x) => x.classList.toggle('hot', x === e));
    cur = e.dataset.f;
    if (quiet) return;
    e.focus({ preventScroll: true });
    if (!e.closest('.setH')) e.scrollIntoView({ block: 'nearest' });
  }
  function draw(top) {
    const y = top === true ? 0 : box.scrollTop;
    box.innerHTML = `<div class="set lab"><div class="setH"><div><h2 class="big">${w('title')}</h2><button class="btn" data-f="back">${w('go')}</button></div><div class="setT">${side(4)}${TABS.map(
      (k) => `<button data-f="tab:${k}" aria-pressed="${k === tab}">${w(k)}</button>`,
    ).join(
      '',
    )}${side(5)}</div></div>${PAGE[tab]()}<div class="foot">${FOOT.map(([k, q]) => `<button class="btn" data-f="out:${k}">${C.t(q)}</button>`).join('')}</div></div>`;
    const root = box.firstElementChild;
    root.onclick = (e) => {
      const b = e.target.closest('[data-f]');
      if (b && !b.disabled) press(b.dataset.f);
    };
    root.onpointermove = (e) => {
      const b = e.pointerType === 'mouse' && (e.movementX || e.movementY) && e.target.closest('[data-f]');
      if (b && b.dataset.f !== cur) hot(b, true);
    };
    root.onfocusin = (e) => e.target.dataset.f && hot(e.target, true);
    box.scrollTop = y;
    hot(find(cur) || find('tab:' + tab), !(!document.activeElement || document.activeElement === document.body));
  }
  function press(id) {
    const [k, v] = id.split(':');
    cur = id;
    if (k === 'back') {
      C.snd.play('ui_ok');
      return done();
    }
    if (k === 'out') {
      C.snd.play('ui_ok');
      return done(v);
    }
    C.snd.play('ui_move');
    if (k === 'tab') {
      tab = v;
      return draw(true);
    }
    if (k === 'go') {
      lab.preset(v);
      room = v;
      store();
      shown();
      meter.clear();
      return done(); // one press, and it begins
    }
    if (k === 'record') {
      if (lab.rec) lab.endRec();
      lab.record(+v);
      return done();
    }
    if (k === 'play') {
      lab.toggle();
      return done();
    }
    if (k === 'use') lab.on[+v] = !lab.on[+v];
    else if (k === 'erase') lab.erase(+v);
    else if (k === 'dm') lab.dropDrill(v);
    else if (WHEN.includes(k)) lab.change(k, v);
    else if (v === '+' || v === '-') {
      const l = [...OPT[k]].sort((x, y) => x - y),
        i = l.indexOf(lab.set[k]) + (v === '+' ? 1 : -1);
      if (l[i] !== undefined) lab.change(k, l[i]);
    } else
      lab.change(
        k,
        OPT[k].find((q) => String(q) === v),
      );
    if (!/^(use|erase|dm)$/.test(k)) room = null;
    if (k === 'speed') stopped = false;
    store();
    shown();
    draw();
  }
  function nav(k) {
    if (k === 'esc' || k === 'back') return press('back');
    if (k === 'tabL' || k === 'tabR')
      return press('tab:' + TABS[(TABS.indexOf(tab) + (k === 'tabL' ? -1 : 1) + TABS.length) % TABS.length]);
    const now = find(cur) || find('tab:' + tab),
      head = now.closest('.setH');
    if (k === 'ok') return press(now.dataset.f);
    const body = all().filter((e) => !e.closest('.setH')),
      top = all().filter((e) => e.closest('.setH')),
      to = near(head ? top : body, now, k) || (head && k === 'down' ? body[0] : !head && k === 'up' ? find('tab:' + tab) : null);
    if (!to) return;
    C.snd.play('ui_move');
    if (!head && k === 'up' && to.closest('.setH')) box.scrollTop = 0;
    hot(to);
  }
  return { draw: () => draw(), nav, close() {} };
}
