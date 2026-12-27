// Screens, HUD and the main loop.
import { View, BOXC } from './view.js';
import { Fight } from './sim.js';
import { AI } from './ai.js';
import { reachOf } from './body.js';
import { Input, keyLabel, touchLabel, device, onDevice, padOfPlayer, padName, okOf } from './input.js';
import { promptArt as promptLabel, padArt, side } from './padart.js';
import * as rumble from './rumble.js';
import * as settings from './settings.js';
import * as dev from './dev.js';
import { Sound } from './audio.js';
import { CHARS, ORDER, STAGES, ARENA_TEXT, PROLOGUE, T } from './data.js';
import { isCue, shown } from './lines.js';
import { duel, NIGHTS, TALE_AFTER, voice, fill } from './story.js';
import { SAGA, num, hears, BARKS, TURN, FINAL, FINAL_RULE, ENDS, BOONS, SHADE, LAST_WORD, BY, lines, besides } from './saga.js';
import { ROUTES } from './data.js';
import { Outcome } from './outcome.js';
import { Teller } from './dolgor.js';
import { GER_WALL } from './ger.js';
import { Cine } from './cine.js';
import { scene, staged } from './scenes.js';
import { entrance } from './aura.js';
import { where, CHOICES, HOURS } from './places.js';
import { init, poll, place, keyName } from './coach.js';
import { openLearn, isNew, met, tipsStart, tipsAfter, tipsOn, setTips } from './tutorial.js';
import { trialList } from './trials.js';
import { HELP } from './brothers.js';
import { saying } from './trio.js';
import * as room from './labmenu.js';
import * as arenas from './arena.js';
import { Select } from './select.js';
import { Callout } from './callout.js';
import { Home, ghost } from './home.js';
import { Cries } from './cries.js';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  store = {
    get: (k, d) => {
      try {
        return localStorage.getItem('tt.' + k) ?? d;
      } catch {
        return d;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem('tt.' + k, v);
      } catch {}
    },
  };
let L = +store.get('lang', (navigator.language || '').startsWith('mn') ? 1 : 0);
const t = (k) => T[k][L],
  tx = (a) => a[L];
const view = new View($('#c')),
  inp = new Input(),
  snd = new Sound();
view.mouth = () => snd.mouth();
const cine = new Cine(view, snd);
const HERO = ORDER[0]; // whose story it is
const NEW = !['met', 'saga', 'learn', 'level', 'fights'].some((k) => store.get(k, '')); // never been here: begins on Easy, and it stays so until they change it
if (NEW) store.set('level', 0);
let faces = {},
  F = null,
  ai = [null, null],
  G = { screen: 'load', mode: 'cpu', p: ORDER.slice(0, 2), stage: 'naadam', level: +store.get('level', 1) },
  paused = false,
  acc = 0,
  last = 0;
const LV = [0.28, 0.55, 0.86],
  touch = matchMedia('(pointer:coarse)').matches;
const out = new Outcome({
  view,
  snd,
  store,
  t,
  tx,
  voice,
  CHARS,
  show,
  sheet,
  touch,
  key: (b) => `${t(b)} (${promptLabel(0, b, false)})`,
  lang: () => L,
  fight: () => F,
  over: () => roundOver(),
  humans: () => ai.filter((q) => !q).length,
  G,
}); // the end of a round, the results
const teller = new Teller({ snd, tx, lang: () => L, CHARS, BARKS }); // Dolgor talks while she fights
inp.touch($('#pads'));
settings.init({ inp, snd, view });
dev.init({
  lang: () => L,
  skip: (won) => skipFight(won),
  back() {
    const c = cut;
    if (!c || c.busy || $('#over').classList.contains('on')) return;
    c.i = Math.max(-1, c.i - 2);
    nextShot();
  },
});
arenas.init({ view, snd, store, G, t, tx, show, lang: () => L, faces: () => faces, busy: () => !!cut?.busy });
/** lessons and combo trials run the fight through G.coach: { opts, skip, inputs(me), after(), pause(), over(winner), end() } */
init({
  t: (k) => t(k),
  tx: (a) => a[L],
  lang: () => L,
  snd,
  view,
  inp,
  store,
  touch,
  G,
  get F() {
    return F;
  },
  faces: () => faces,
  busy: () => $('#over').classList.contains('on'),
  setPaused: (v) => (paused = v),
  sheet: (...a) => sheet(...a),
  closeSheet: () => closeSheet(),
  pause: () => pause(),
  title: (k) => title(k),
  pick: (k) => pick(k),
  fight: () => fight(),
  announce: (...a) => announce(...a),
});
/** the picture of a fight that jumps to another moment: nothing may drag behind */
function moved() {
  view.clearProj();
  view.superT = 0;
  view.actors.forEach((q) => {
    q.resetDyn = 3;
    q.trail.pts.length = 0;
  });
  call.clear();
  $$('.cmb').forEach((e) => e.classList.remove('on'));
}
room.init({
  snd,
  view,
  store,
  G,
  keyName,
  moved,
  t: (k) => t(k),
  lang: () => L,
  faces: () => faces,
  moveName: (id, m) => moveName(id, m),
  AI: (f, l) => new AI(1, f, LV[l]),
  pause: () => pause(),
  boxes(on) {
    G.boxes = on;
    if (!on) (view.boxes(F, false), boxLegend(false));
  },
});

function show(id) {
  G.screen = id;
  if (id !== 'select') sel.close();
  if (id !== 'hud') view.aura?.clear();
  if (id !== 'hud' && id !== 'win') view.brute?.clear(); // nothing of the fight stays behind
  if (id !== 'win') out.stop();
  if (id !== 'hud' && id !== 'win') lastLine(false);
  if (id !== 'arena') arenas.close(id);
  cine.bars(id === 'cut');
  home.close();
  if (id !== 'cut') cine.clear();
  dev.line(null);
  if (id !== 'hud') {
    teller.off();
    view?.boxes(null, false);
    $('#fd').classList.remove('on');
    G.coach?.end();
    G.coach = null;
    room.close();
    tipsStart(false);
    keysOfTwo(false);
  }
  $$('.scr').forEach((e) => e.classList.toggle('on', e.id === id));
  $('#corner').classList.toggle('on', id !== 'hud' && id !== 'load' && id !== 'cut' && id !== 'win' && id !== 'arena');
  $('#pads').classList.toggle('on', touch && id === 'hud');
  inp.active = id === 'hud';
  inp.tp && Object.keys(inp.tp).forEach((k) => (inp.tp[k] = 0));
}
function btns() {
  const s = $('#over').classList.contains('on')
    ? '#sheet button'
    : { title: '#menu button,#corner button', select: '#opts button' }[G.screen];
  return s ? $$(s).filter((b) => b.offsetParent) : [];
}
function hot(b) {
  if (!b) return;
  btns().forEach((x) => x.classList.toggle('hot', x === b));
  if (G.screen === 'title') home.react(b.dataset.k || b.id);
}
function texts() {
  document.documentElement.lang = L ? 'mn' : 'en';
  $$('[data-t]').forEach((e) => (e.textContent = t(e.dataset.t)));
  $('#lang').textContent = L ? 'English' : 'Монгол';
  $('#snd').textContent = `${t('sound')}: ${t(snd.on ? 'on' : 'off')}`;
  $('#set').textContent = t('settings');
}
$('#lang').onclick = () => {
  L = 1 - L;
  store.set('lang', L);
  texts();
  if (G.screen === 'title') title(1);
  if (G.screen === 'select') sel.relang();
  if ($('#over').classList.contains('on')) G.sheet?.();
};
$('#snd').onclick = () => {
  snd.start();
  snd.toggle();
  texts();
};

$('#set').onclick = () => {
  snd.start();
  snd.play('ui_ok');
  prefs();
};
/** the settings screen; back() runs when it closes */
function prefs(back, open, two) {
  const p = settings.screen({
    box: $('#sheet'),
    lang: () => L,
    open,
    two,
    done: () => {
      closeSheet();
      texts();
      back?.();
    },
  });
  $('#over').classList.add('on');
  inp.active = false;
  G.sheet = p.draw;
  G.nav = p;
  p.draw();
}

// ---------- title
const MENU = ['story', 'arcade', 'cpu', 'two', 'learn', 'train', 'lore', 'how'],
  FEW = 4; // these are for playing now; the others stand under them, smaller
const home = new Home({
  view,
  cine,
  box: (q) => $(q).getBoundingClientRect(),
  hero: () => {
    const id = store.get('hero', HERO); // whoever fought last
    return ORDER.includes(id) ? id : HERO;
  },
});
/** keep 1: only the words are new (the language); 2: something is about to lie on top, so nothing has to be written */
function title(keep) {
  if (keep !== 1) {
    show('title');
    $$('#corner .hot').forEach((b) => b.classList.remove('hot'));
  }
  texts();
  const fresh = isNew(), // somebody who has never been here: the lessons come first, this one time
    was = keep === 1 && $('#menu .hot')?.dataset.k,
    list = fresh ? ['learn', ...MENU.filter((k) => k !== 'learn')] : MENU;
  $('#hello').textContent = fresh ? t('hello') : '';
  $('#menu').innerHTML = list
    .map((k, i) => `<button data-k="${k}" class="${i < FEW + fresh ? '' : (i - fresh) % 2 ? 'few r' : 'few'}">${t(k)}</button>`)
    .join('');
  $$('#menu button').forEach((b) => {
    b.onpointerenter = () => hot(b);
    b.onclick = () => pick(b.dataset.k);
  });
  if (!$('#corner .hot')) $(`#menu [data-k=${was || list[0]}]`).classList.add('hot');
  if (keep === 1) return;
  F = null;
  view.F = null;
  home.open({ still: keep === 2 });
  home.react(list[0]);
  snd.music('title');
}
/** the home page is there before the others are. Whoever is quicker than they are waits for them: later(what) does it when all have arrived */
let waits = null;
function later(what) {
  if (view.full) return what();
  const first = !waits;
  waits = what;
  if (!first) return;
  const bar = $('#load .bar i'),
    done = (ok) => {
      if (!waits) return;
      const w = waits;
      waits = view.onFar = null;
      if (!ok) return ($('#loadT').textContent = t('noLoad'));
      $('#load').classList.remove('on');
      w();
    };
  $('#loadT').textContent = t('loading');
  $('#load').classList.add('on');
  view.onFar = (p) => (bar.style.width = p * 100 + '%');
  view.onFar(view.far);
  view.rest.then(
    () => done(true),
    () => done(false),
  );
}
function pick(k) {
  if (waits) return;
  snd.start();
  snd.play('ui_ok');
  if (k !== 'how' && !view.full) return later(() => pick(k));
  met();
  if (k === 'learn') return openLearn();
  if (k === 'how') return moves(HERO);
  if (k === 'lore') return tales();
  if (k === 'story') return story();
  G.mode = k;
  G.turn = 0;
  if (k === 'arcade') G.p[1] = null;
  else G.p[1] ??= ORDER.find((c) => c !== G.p[0]);
  select();
}

// ---------- character select
const solo = () => G.mode === 'arcade' || G.mode === 'story';
function select() {
  show('select');
  // the story leaves its own place behind, and that is not always one to choose
  if (solo() || !CHOICES.some(([p, h]) => p === G.stage && (h || '') === (G.time || ''))) [G.stage, G.time] = [CHARS[G.p[0]].stage];
  F = null;
  view.F = null;
  view.setActors([]); // the screen brings its own fighters: js/select.js
  sel.load();
  sel.open();
}
const setPick = (id) => sel.pick(id);
const sel = new Select({
  G,
  view,
  snd,
  inp,
  store,
  t,
  tx,
  voice,
  prefs,
  lang: () => L,
  leave: () => title(),
  done: () => {
    snd.play('ui_ok');
    if (G.mode === 'arcade') return arcade();
    if (G.mode === 'story') return newStory();
    arenas.arena({
      // the brush has covered everything: now the two of them are ordinary actors in an ordinary place
      ready: () => view.setActors([{ id: G.p[0] }, { id: G.p[1], tint: G.p[0] === G.p[1] ? '#9fb0ff' : null }]),
      done: () => (G.mode === 'train' ? fight() : opening(fight)),
      back: () => select(), // G.turn is 1: the first one has been chosen, the second one is open again
    });
  },
});

// ---------- cutscenes: a list of shots, each with a set, a camera move and maybe a spoken line
let cut = null,
  rush = 0; // somebody has pressed Skip in the story: that means "to the fight", past every scene on the way there. Whatever asks them something still stops it
const fade = (on) => $('#fade').classList.toggle('on', on);
function play(shots, done) {
  show('cut');
  snd.hush();
  $('#cutB').textContent = t('skipAll');
  $('#cutB').style.visibility = '';
  $('#cutM').textContent = t('menu');
  cutHint();
  cut = { shots, i: -1, done, wait: 0 };
  ahead(0);
  cine.begin(shots);
  view.mode = 'cut';
  nextShot();
}
/** what to press in a scene, on the device in the hands */
function cutHint() {
  const ok = okOf(padOfPlayer(0));
  $('#cutH').textContent =
    device() === 'pad'
      ? t('hintP').replace(/\{(\d)\}/g, (_, n) => padName(+n === 0 ? ok : +n === 1 ? 1 - ok : 9, 0))
      : t(device() === 'touch' ? 'hintT' : 'hint');
}
/** the voices of the next lines are fetched while this one is still speaking */
const ahead = (i) =>
  cut &&
  snd.soon(
    cut.shots.slice(i, i + 4).flatMap((s) => (s.say ? [s.say.id] : [])),
    L ? 'mn' : 'en',
  );
function nextShot() {
  const c = cut;
  if (!c || c.busy) return;
  snd.hush();
  if (++c.i >= c.shots.length) return endCut(true);
  const s = c.shots[c.i];
  ahead(c.i);
  const go = () => {
    if (cut !== c) return;
    cine.shot(s);
    const S = $('#cutS'),
      H = $('#cutT');
    H.innerHTML = s.title ? `${s.title}${s.sub ? `<small>${s.sub}</small>` : ''}` : '';
    S.innerHTML = '';
    c.v = null;
    c.t = 0;
    if (s.say) {
      const b = document.createElement('b'),
        p = document.createElement('p');
      b.textContent = tx(s.say.as || CHARS[s.say.who].name);
      b.style.setProperty('--c', CHARS[s.say.who].color);
      p.textContent = shown(tx(s.say.text));
      p.classList.toggle('cue', isCue(tx(s.say.text)));
      S.append(b, document.createElement('br'), p);
      c.v = snd.say(s.say.id, s.say.who, tx(s.say.text), L ? 'mn' : 'en');
    }
    view.speaker = s.say || null;
    dev.line(s.say);
    c.busy = false;
    fade(false);
  };
  if (!c.i || s.fade) {
    c.busy = true;
    fade(true);
    setTimeout(go, G.auto ? 0 : 190);
  } else go();
}
function tickCut(dt) {
  const c = cut;
  if (!c || c.busy) return;
  c.t += dt;
  c.T = (c.T || 0) + dt;
  const s = c.shots[c.i];
  if (s?.aura) {
    // any button of a gamepad goes on, too
    const on = [...(navigator.getGamepads?.() || [])].some((p) => p?.buttons.some((b, n) => b.pressed && n > 1 && n !== 9 && n < 12));
    if (on && c.free) return press();
    c.free = !on;
  }
  if (c.v?.t0) {
    c.v.t0 = 0;
    c.t = 0;
  }
  // before a fight nobody waits: a hummed line gets reading time, a recording a shorter breath after it
  const len = !c.v ? s.dur || 2.4 : !s.quick || c.v.whole ? c.v.len : c.v.buf ? c.v.len - 0.4 : Math.max(1.7, c.v.len * 0.74);
  if (c.t > len && !(s.say && dev.waits())) return nextShot();
  cine.tick(dt, Math.min(c.t / len, 1));
}
function endCut(whole) {
  const d = cut?.done;
  snd.hush();
  cut = null;
  cine.hold();
  view.speaker = null;
  fade(false);
  $('#cutS').innerHTML = '';
  $('#cutT').innerHTML = '';
  $('#cutB').style.visibility = 'hidden';
  rush = whole ? 0 : 1;
  d?.(whole);
  rush = 0;
}
/** somebody presses: the next line; or, while the fighters show themselves, straight on to the fight */
function press() {
  const c = cut;
  if (c && !c.busy && c.shots[c.i]?.aura) while (c.shots[c.i + 1]?.aura) c.i++;
  nextShot();
}
const showing = () => G.screen === 'cut' && !$('#over').classList.contains('on') && !!cut?.shots[cut.i]?.aura;
$('#cut').onclick = (e) => {
  if (!e.target.closest('button')) press();
};
$('#cutB').onclick = () => endCut();
/** back to the menu from a cutscene or a choice, after asking; stay() puts the choice back */
function leave(stay) {
  if (G.screen !== 'cut') return;
  if ($('#over').classList.contains('on')) closeSheet();
  sheet(
    () => `<h2 class="big">${t('leaveT')}</h2>${G.mode === 'story' && G.S ? `<p>${t('leaveS')}</p>` : ''}`,
    [
      ['stay', stay],
      [
        'menu',
        () => {
          if (cut) {
            cut.done = null;
            endCut();
          }
          title();
        },
      ],
    ],
  );
}
$('#cutM').onclick = () => leave();

/** one line of the story, with the pictures that scenes.js has for it. n is only for lines that have none: where in the ger we sit */
const told = (id, text, n, title, sub) => ({ title, sub, say: { id, who: 'dolgor', text }, cuts: scene(id, { ...cast(), n }) });
/** who is in the story right now */
const cast = () => ({
  me: G.p[0],
  op: G.p[1],
  tint: G.p[0] === G.p[1] ? '#9fb0ff' : shade(),
  ...where(G),
  story: G.mode === 'story',
  met: G.S?.met || [],
  boy: G.S?.flags?.boy === 'yes',
  calm: view.calm,
  fallen: fallen(),
});
/** the night of the ninth pole: the Mangas lies where it fell, and they fight in front of it */
const fallen = () => G.mode === 'story' && /^9[st]$/.test(G.C?.id);
/** a shadow of the Mangas is dark, the real one is not */
const shade = () => (G.mode === 'story' && G.C?.quiet && G.p[1] === 'mangas' ? '#3a2f5c' : null);
/** the name of the place, and the hour if the player has chosen another one */
const placeName = () => {
  const w = where(G);
  if (w.stage === 'home') return tx(['An empty ger', 'Эзгүй гэр']);
  if (w.time && G.mode !== 'story') return `${tx(ARENA_TEXT[w.stage].name).replace('|', ' ')}, ${tx(HOURS[w.time])}`; // “Khuvsgul night” may be a morning
  return tx(STAGES[w.stage].name);
};
/** where they meet, how each of them arrives, what they say, and the picture that the fight begins with */
function opening(done, extra = []) {
  const [me, op] = G.p,
    [d, ...talk] = duel(me, op),
    S = G.mode === 'story' && G.S,
    quiet = S && (G.C.quiet || S.met.includes(op)) && !G.C.o.survive;
  snd.music(G.p.includes('mangas') ? 'boss' : 'title');
  const place = { title: placeName() },
    by = staged(cast(), quiet);
  const go = (whole) => {
    done();
    if (G.screen !== 'hud') return; // skipped in developer mode
    if (by.enter.length) {
      // they have come already: no second arrival, and "Fight" follows sooner
      view.entered();
      F.opt.intro ??= 58;
    }
    if (whole) view.matched = 1;
    if (by.veil) view.stage.ease(by.veil);
  };
  if (rush && S) return go(false);
  play(
    [
      ...extra,
      ...(!quiet
        ? [{ ...place, quick: 1, say: d, cuts: by.arrive }, ...talk.map((q) => ({ quick: 1, say: q, cuts: by.speak(q.side ?? 0) }))]
        : by.arrive.length
          ? [{ ...place, dur: 3.2, cuts: by.arrive }]
          : []),
      // nobody says anything any more: each of them is there (js/aura.js)
      ...by.enter.map((q, i) => (quiet && !i ? { ...place, ...q } : q)),
      { dur: by.enter.length ? 0.35 : 1.1, cuts: by.face },
    ],
    go,
  );
}
function arcade() {
  const me = G.p[0],
    rest = ORDER.filter((c) => c !== me && c !== 'mangas')
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  G.path = me === 'mangas' ? ['nomin', 'salkhi', 'khuder', 'tomor'] : [...rest, 'mangas'];
  G.step = 0;
  snd.music('title');
  play(
    [
      ...PROLOGUE.map((p, i) => told('prologue_' + i, p, i, i ? '' : t('legend'))),
      told('story_' + me, CHARS[me].story, 0, tx(CHARS[me].name), tx(CHARS[me].title)),
    ],
    bout,
  );
}
function bout() {
  if (G.mode === 'story') {
    const S = G.S,
      op = (G.p[1] = S.queue[G.leg]);
    G.stage = G.C.stage;
    if (G.C.last && !G.half && !dev.skips()) return play([entrance({ id: 'dolgor', short: false })], fight); // she has already said what there is to say
    if (G.half || G.leg || G.C.last) return fight();
    return opening(fight);
  }
  const op = (G.p[1] = G.path[G.step]);
  [G.stage, G.time] = [CHARS[op].stage]; // on the legend road everybody waits at home, at their own hour
  const boss = op === 'mangas' ? [told('story_mangas', CHARS.mangas.story, 0)] : [];
  opening(fight, boss);
}
function ending() {
  const id = G.p[0];
  snd.music('title');
  play([told('end_' + id, CHARS[id].end, 0, t(id === 'mangas' ? 'lose' : 'end')), { dur: 3.2, cuts: scene('last', cast()) }], () =>
    title(),
  );
}
// ---------- story mode: nine nights
const save = {
  get: () => {
    try {
      return JSON.parse(store.get('saga', 'null'));
    } catch {
      return null;
    }
  },
  set: (v) => store.set('saga', v ? JSON.stringify(v) : 'null'),
};
function story() {
  const S = save.get(),
    saved = S && CHARS[S.me];
  if (S?.flags?.road === 'plane') S.flags.road = 'smoke';
  G.mode = 'story';
  const begin = () => {
      G.p = [HERO, null];
      newStory();
    },
    /** one story is kept at a time: ask before it is written over */
    fresh = () =>
      sheet(
        () => `<h2 class="big">${t('freshT')}</h2><p>${tx(CHARS[S.me].name)}, ${chName(S.ch)}. ${t('freshD')}</p>`,
        [
          ['fresh', begin],
          ['back', story],
        ],
      ),
    other = () => {
      G.turn = 0;
      G.p[1] = null;
      if (/^(mangas|dolgor)$/.test(G.p[0]) || G.p[0] === HERO) G.p[0] = ORDER.find((c) => c !== HERO);
      select();
    },
    jump = () => {
      const p = dev.page(faces, (to, me) => {
        closeSheet();
        G.p[0] = me;
        if (!to) return newStory();
        G.S = to;
        if (to.flags.end) return finale();
        chapter();
      });
      sheet(p.html, [['back', null]], () => p.draw($('#sheet'), () => G.sheet()));
    },
    go = () => {
      G.S = S;
      G.p[0] = S.me;
      chapter();
    },
    who = saved ? S.me : HERO;
  sheet(
    () =>
      `<div class="road" style="--c:${CHARS[who].color}"><img src="${faces[who]}" alt=""><div><h2 class="big">${t('nights')}</h2><h3>${tx(CHARS[who].name)}<small>${tx(CHARS[who].title)}</small></h3>${
        saved ? `<p>${t('savedAt')} <b>${chName(S.ch)}: ${tx(SAGA[S.ch].t)}</b></p>${nine(S.ch)}` : `<p>${tx(CHARS[who].story)}</p>`
      }</div></div>`,
    [
      ...(saved
        ? [
            ['cont', go],
            ['fresh', fresh, { label: () => t(S.me === HERO ? 'fresh' : 'hers') }],
          ]
        : [['begin', begin]]),
      levelAct(1),
      ['other', other, { quiet: 1 }],
      ...(dev.on() ? [['jump', jump, { quiet: 1 }]] : []),
      ['back', null, { quiet: 1 }],
    ],
  );
}
/** a sheet button that shows the difficulty and steps through it in place; d is the direction of the first step */
const levelAct = (d) => [
  'level',
  () => {
    G.level = (G.level + 3 + d) % 3;
    store.set('level', G.level);
    G.sheet();
  },
  { stay: 1, label: () => `${t('level')}: ${t(['easy', 'normal', 'hard'][G.level])}` },
];
const chName = (i) => (SAGA[i].n ? tx(SAGA[i].n) : L ? `${num(i)}${t('chapter')}` : `${t('chapter')} ${num(i)}`),
  nine = (ch) =>
    `<div class="nine">${SAGA.slice(0, 9)
      .map((_, i) => `<i class="${i < tied(ch) ? 'f' : ''}"></i>`)
      .join('')}</div>`;
/** how many of the nine nights are behind you when chapter ch begins */
const tied = (ch) => (ch > 0 ? parseInt(num(ch), 10) - (typeof num(ch) === 'number' && num(ch) < 10 ? 1 : 0) : 0);
/** the hair that is back on Süren's banner in her own story (js/suren.js); before the last fight Dolgor takes all of it */
const tufts = (a) =>
  G.mode !== 'story' || G.S?.me !== 'suren' || !/^(cut|hud|win)$/.test(G.screen) || (view.mode === 'fight' && a !== view.actors[0])
    ? 0
    : G.half || G.S.flags.end
      ? 9
      : G.C?.last && G.screen === 'hud'
        ? 0
        : tied(G.S.ch);
view.tied = tufts;
function newStory() {
  G.S = { me: G.p[0], ch: 0, got: [], met: [], flags: {} };
  save.set(G.S);
  G.C = null;
  const me = G.p[0],
    legend = PROLOGUE.slice(0, 2).map((p, i) => told('prologue_' + i, p, i, i ? '' : t('legend'))),
    own = BY[me];
  play(
    own // somebody whose story it is begins it, and only then does it get its name
      ? [
          ...own.open.map((q, i) => tell(`open_${own.tag}_${i}`, q, i)),
          { dur: 4.6, title: t('nights'), sub: tx(CHARS[me].title), cuts: scene(`open_${own.tag}_t`, cast()) },
          ...legend,
        ]
      : [...legend, told('story_' + me, CHARS[me].story, 0, tx(CHARS[me].name), tx(CHARS[me].title))],
    chapter,
  );
}
/** one spoken line of the story: plain text is Dolgor's, { who, x, as } is somebody else's */
const tell = (id, q, n, title, sub) => {
  if (q.hush) return { title, sub, dur: q.hush, cuts: scene(id, { ...cast(), n }) }; // he only looks
  const x = q.who ? q.x : q,
    shot = told(/\{(me|say)/.test(x[0] + x[1]) ? `${id}--${G.S.me}` : id, fill(x, G.S.me), n, title, sub);
  if (q.who) Object.assign(shot.say, { who: q.who, as: q.as });
  return shot;
};
/** a list of lines, without those that a hero cannot hear because they are the one who says them */
const said = (list, id, title) => list.map((q, i) => hears(q, G.S.me) && tell(id + (q.id ?? i), q, i, i ? '' : title)).filter(Boolean);
function chapter() {
  const S = G.S,
    i = S.ch;
  let C = SAGA[i];
  G.S.queue = null;
  if (C.fork && !S.flags[C.fork.key])
    return ask(C.fork, (v) => {
      S.flags[C.fork.key] = v;
      if (v === 'drum') S.flags.name = 1;
      else S.flags.box = 1;
      save.set(S);
      chapter();
    });
  const alt = C.fork && S.flags.road === 'smoke' ? 'b' : '';
  if (alt) C = { ...C, ...C.alt };
  const turned = C.own && C.foe === S.me; // the same night, seen from the other side
  if (turned) C = { ...C, ...C.own };
  G.C = C;
  G.Cid = `saga_${turned ? C.id : num(i)}${alt}`;
  const own = C.foe === S.me,
    list =
      C.foe === 'gauntlet' ? S.met.filter((c) => c !== S.me && CHARS[c]).slice(-2) : [C.foe === 'self' ? S.me : own ? 'mangas' : C.foe];
  let a = lines(C, 'a', S.me, G.Cid),
    [z] = lines(C, 'z', S.me, G.Cid);
  G.C = C = { ...C, ...besides(S.me, G.Cid) };
  if (own) {
    a = [...a.slice(0, i ? 1 : 2), ...SHADE.a.map((x, j) => ['home_' + j, x])];
    if (i !== 5) z = ['home_z', SHADE.z];
    G.C = { ...C, o: SHADE.o, rule: SHADE.rule, quiet: 1 };
  }
  G.Cz = z;
  S.queue = list;
  G.leg = 0;
  G.carry = null;
  G.half = 0;
  G.stage = C.stage; // the scenes of a chapter play where the fight will be
  G.p[1] = list[0];
  const shots = a.map(([id, x], j) => tell(id, x, j + (i % 3), j ? '' : chName(i), j ? '' : tx(C.t)));
  snd.music('title');
  if (rush) return (show('cut'), bannerThen(bout));
  play(shots, () => bannerThen(bout));
}
/** the rule of the night, if it has one */
function bannerThen(go) {
  const C = G.C;
  if (!C.rule || G.leg) return go();
  show('cut');
  sheet(
    () =>
      `<h2 class="big">${tx(C.t)}</h2>${nine(C.last ? 0 : G.S.ch)}<p>${tx(C.rule)}</p><p>${t('yours')}: ${(!C.last && gifts().join(', ')) || t('nothing')}</p>`,
    [
      ['begin', go],
      ['menu', () => leave(() => bannerThen(go)), { stay: 1 }],
    ],
  );
  listen(500);
}
function rules() {
  const S = G.S,
    C = G.C,
    o = { ...C.o },
    bare = C.last && !G.half, // she has taken her gifts back; they return with the banner's own spirit
    has = (b) => (bare ? 0 : S.got.filter((x) => x === b).length),
    fin = G.half ? FINAL_RULE[S.flags.end] : {},
    f = { ...o, ...fin };
  return {
    need: f.need || 2,
    time: f.time,
    survive: f.survive,
    noWind: f.noWind,
    hp: [(G.carry ?? 1) * (1 + 0.12 * has('curd') + (S.flags.boy === 'no' ? 0.08 : 0)), (f.foeHp ?? 1) * (S.ch < 2 ? 0.9 : 1)],
    dmg: [1 + 0.08 * has('fat'), (f.foeDmg ?? 1) * [0.72, 0.88, 1.06][G.level]],
    st: [Math.min(9, 4 + 2 * has('hair') + (num(S.ch) === 9 && S.flags.box ? 3 : 0) + (G.half ? 9 : 0)), f.foeSt ?? 4],
    floor: 3 + has('bone'),
    regen: has('bone') ? 150 : 300,
    meter: Math.min(300, 100 * has('milk') + (S.flags.boy === 'yes' ? 50 : 0)),
    freeWind: has('silk'),
    half: f.half,
    foeMeter: f.foeMeter,
    ...(C.stage === 'home' ? { wall: GER_WALL } : {}),
    ...(C.last ? { kneel: G.half ? 170 : 60, ...(G.half ? { gifts: 1, intro: 200 } : { intro: 125 }) } : {}),
  };
}
/** what happens when a story fight is over */
function storyWon() {
  const S = G.S,
    C = G.C;
  if (G.leg + 1 < S.queue.length) {
    G.leg++;
    const p = F?.p[0];
    G.carry = dev.skips() || !p ? 1 : Math.max(0.35, Math.min(1, p.hp / p.hp0 + 0.25));
    return bout();
  }
  if (C.last) {
    if (G.half) return finale();
    G.half = 1;
    return play(said(TURN, 'turn_'), () =>
      ask(FINAL, (v) => {
        S.flags.end = v;
        if (v === 'enough') return finale(); // sitting down ends it
        save.set(S);
        bout();
      }),
    );
  }
  for (const c of S.queue) if (!S.met.includes(c) && c !== S.me && c !== 'mangas') S.met.push(c);
  const shots = [
      tell(G.Cz[0], G.Cz[1], 1),
      ...lines(C, 'k', S.me, G.Cid, `saga_${num(S.ch)}`).flatMap(([id, q], i) => (hears(q, S.me) ? [tell(id, q, i)] : [])),
    ],
    next = () => {
      S.ch++;
      reached(Math.min(9, S.ch));
      save.set(S);
      chapter();
    };
  play(shots, () => {
    const on = () => (C.gift === 0 ? next() : boon(next));
    if (C.pick && !S.flags[C.pick.key] && S.me !== 'salkhi')
      ask(C.pick, (v) => {
        S.flags[C.pick.key] = v;
        on();
      });
    else on();
  });
}
/** what is on the banner, in words */
const gifts = () => [...new Set(G.S.got)].map((b) => tx(BOONS[b].t) + (G.S.got.filter((q) => q === b).length > 1 ? ' ×2' : ''));
function boon(done) {
  const S = G.S,
    keys = Object.keys(BOONS)
      .filter((k) => S.got.filter((g) => g === k).length < (k === 'silk' || k === 'bone' ? 1 : 2))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  if (dev.skips()) return (S.got.push(keys[0]), done()); // nobody asks: the next line comes at once
  choice(
    t('boonT'),
    keys.map((k) => ({ v: k, t: BOONS[k].t, d: BOONS[k].d })),
    (v) => {
      S.got.push(v);
      snd.play('full');
      done();
    },
  );
}
function ask(q, done) {
  choice(
    tx(fill(q.q, G.S.me)),
    q.c.filter((c) => !c.need || G.S.flags[c.need]),
    done,
    t('choose'),
  );
}
function choice(head, list, done, small) {
  show('cut');
  $('#cutB').style.visibility = 'hidden';
  $('#cutS').innerHTML = '';
  $('#cutT').innerHTML = '';
  G.sheet = () => {
    $('#sheet').innerHTML =
      `${small ? `<h3>${small}</h3>` : ''}<h2 class="big" style="${head.length > 40 ? 'font-size:clamp(26px,4.6vh,40px);line-height:1.02' : ''}">${head}</h2>${nine(G.S.ch)}<div class="ch">${list.map((c, i) => `<button class="${i ? '' : 'hot'}" data-i="${i}"><b>${tx(c.t)}</b><span>${tx(c.d)}</span></button>`).join('')}</div><div class="row"><button class="btn" data-k="menu">${t('menu')}</button></div>`;
    $('#sheet [data-k=menu]').onclick = () => leave(() => choice(head, list, done, small));
    $$('#sheet .ch button').forEach((b) => {
      b.onpointerenter = () => hot(b);
      b.onclick = () => {
        if (tooSoon()) return;
        snd.play('ui_ok');
        closeSheet();
        done(list[+b.dataset.i].v);
      };
    });
  };
  $('#over').classList.add('on');
  inp.active = false;
  G.sheet();
  listen(500);
}
function finale() {
  const S = G.S,
    k = S.flags.end,
    id = S.me;
  snd.music('title');
  reached(10);
  save.set(null);
  play(
    [
      ...said(ENDS[k], `fin_${k}_`, t('end')),
      told('end_' + id, CHARS[id].end, 0, tx(CHARS[id].name)),
      tell('fin_last', LAST_WORD, 0),
      { dur: 3.2, cuts: scene('last', cast()) },
    ],
    () => title(),
  );
}
/** how many nights of the story this player has ever finished; 10 once an ending has been seen */
const reached = (n = 0) => {
  const was = Math.max(+store.get('reached', 0) || 0, Math.min(9, save.get()?.ch || 0)),
    now = Math.max(was, n);
  store.set('reached', now);
  return now;
};
function tales() {
  const far = reached();
  snd.music('title');
  sheet(
    () =>
      `<h2 class="big">${t('tales')}</h2>${snd.vm?.[(L ? 'mn' : 'en') + '/night_1_0'] ? '' : `<p>${t('novoice')}</p>`}<div class="nights">${NIGHTS.map((n, i) => (far >= TALE_AFTER[i] ? `<button data-n="${i}">${i + 1}. ${tx(n.t)}</button>` : `<button disabled style="opacity:.55">${i + 1}. ${t('sealed')}</button>`)).join('')}</div>`,
    [['back', null]],
    () =>
      $$('.nights button[data-n]').forEach(
        (b) =>
          (b.onclick = () => {
            closeSheet();
            night(+b.dataset.n);
          }),
      ),
  );
}
function night(i) {
  play(
    NIGHTS[i].p.map((p, j) => told(`night_${i + 1}_${j}`, p, j + i, j ? '' : tx(NIGHTS[i].t))),
    () => {
      title(2);
      tales();
    },
  );
}

/** two people at one keyboard: each of them sees their own keys, in their own corner, until they have landed two blows */
let duoLeft = null;
function keysOfTwo(on) {
  const e = $('#duo');
  duoLeft = on ? [2, 2] : null;
  e.classList.toggle('on', !!on);
  if (!on) return;
  const k = (i, a) => `<b class="cap">${padOfPlayer(i) ? '' : keyLabel(i, a, true)}</b>`;
  e.innerHTML = [0, 1]
    .map((i) =>
      padOfPlayer(i)
        ? '<div></div>'
        : `<div><b>${t(i ? 'pl2' : 'pl1')}</b><span>${['u', 'l', 'd', 'r'].map((a) => k(i, a)).join('')} ${t('kMove')}</span><span>${k(i, 'lp')}${k(i, 'hp')} ${t('kPunch')} ${k(i, 'lk')}${k(i, 'hk')} ${t('kKick')}</span><span>${k(i, 'sp')} ${t('kSp')} ${k(i, 'th')} ${t('kTh')}</span></div>`,
    )
    .join('');
}
/** the card of a player goes when that player has understood */
function duoStep() {
  if (!duoLeft) return;
  for (const e of F.events)
    if (e.type === 'hit' && duoLeft[e.p.idx] > 0 && !--duoLeft[e.p.idx]) $('#duo').children[e.p.idx]?.classList.add('off');
  if (!(duoLeft[0] + duoLeft[1])) duoLeft = null;
}
/** developer mode: the fight is over before it is over */
function skipFight(won) {
  if (G.mode !== 'story' || (F && G.screen === 'hud' && F.phase === 'end')) return;
  if ($('#over').classList.contains('on')) closeSheet();
  paused = false;
  G.done = true;
  if (F) F.phase = 'end';
  view.superT = 0;
  won ? storyWon() : result(1);
}
function fight() {
  if (G.mode === 'story' && dev.skips()) return skipFight(true);
  snd.hush();
  view.stage.at(where(G));
  view.stage.hero(false);
  view.setActors([{ id: G.p[0] }, { id: G.p[1], tint: G.p[0] === G.p[1] ? '#9fb0ff' : shade() }]);
  F = new Fight(G.p[0], G.p[1], view.frames, {
    ...(G.mode !== 'story' && where(G).stage === 'home' ? { wall: GER_WALL } : {}),
    ...(G.mode === 'story' ? rules() : G.mode === 'cpu' || G.mode === 'two' ? settings.versus() : {}),
    training: G.mode === 'train',
    seed: (Date.now() % 1e6) + 3,
    ...G.coach?.opts,
  });
  tipsStart(!G.coach && !G.demo && G.mode !== 'train' && G.mode !== 'two');
  keysOfTwo(G.mode === 'two' && !touch);
  if (!G.coach && !G.demo) store.set('hero', G.p[0]); // who stands on the home page
  view.cheerer(G.mode === 'story' && G.S.flags.boy === 'yes');
  if (fallen()) cine.lay('mangas');
  G.best = G.last = [0, 0];
  G.fdq = null;
  view.boxes(null, false);
  boxLegend(false);
  $$('.pips').forEach((e) => {
    [...e.children].forEach((q, n) => (q.style.display = n < F.need ? '' : 'none'));
  });
  if (G.demo) ai = [new AI(0, F, 0.7), new AI(1, F, 0.7)];
  else
    ai = [
      null,
      G.mode === 'two' || G.coach
        ? null
        : G.mode === 'train'
          ? null
          : new AI(
              1,
              F,
              G.mode === 'arcade'
                ? Math.min(0.95, LV[G.level] + G.step * 0.06)
                : G.mode === 'story'
                  ? Math.min(0.96, LV[G.level] - 0.06 + G.S.ch * 0.035)
                  : LV[G.level],
            ),
    ];
  inp.two = G.mode === 'two';
  view.mode = 'fight';
  view.superT = 0;
  acc = 0;
  paused = false;
  lastLine(false);
  snd.soon(
    G.p.map((id) => 'win_' + id),
    L ? 'mn' : 'en',
  );
  cries.soon(G.p, L ? 'mn' : 'en');
  out.begin();
  show('hud');
  dev.fight(G.mode === 'story');
  if (G.p[1] === 'dolgor') teller.begin(F, G.half ? { back: [t('giftsB'), [t('nine9'), ...gifts()].join('  ·  ')] } : {});
  snd.music(G.p.includes('mangas') || G.half ? 'boss' : 'fight');
  $$('.nm .big').forEach((e, i) => (e.textContent = tx(F.p[i].c.name)));
  hudState = {};
  call.ready();
  newRound();
  if (G.mode === 'train') room.open(F);
}
function newRound() {
  cries.stop();
  $$('.cmb').forEach((e) => e.classList.remove('on'));
  call.clear();
  if (G.mode === 'train' || G.coach?.skip) {
    F.phase = 'fight';
    F.pt = 0;
    return;
  }
  if (F.opt.kneel) return snd.play(G.half ? 'horn' : 'gong'); // no counting of rounds in here
  const fin = F.need > 1 && F.p[0].wins === F.need - 1 && F.p[1].wins === F.need - 1;
  announce(fin ? t('final') : L ? `${F.round}${t('round')}` : `${t('round')} ${F.round}`, 1100, '');
  snd.play(F.round === 1 ? 'horn' : 'gong');
}
let annT;
function announce(s, ms = 900, sub = '', where = '') {
  const e = $('#ann');
  e.className = 'big ' + where;
  void e.offsetWidth;
  e.textContent = s;
  if (sub) {
    const q = document.createElement('small');
    q.textContent = sub;
    e.append(q);
  }
  e.classList.add('on');
  clearTimeout(annT);
  annT = setTimeout(() => {
    e.classList.remove('on');
    e.classList.add('off');
  }, ms);
}
let hudState = {};
const el = {
  v: $$('.hp .v'),
  g: $$('.hp .g'),
  k: $$('.kh'),
  ki: $$('.kh').map((e) => [...e.querySelectorAll('i')]),
  pip: $$('.pips'),
  cmb: $$('.cmb'),
  st: $$('.str'),
  kin: $$('.kin'),
};
const KIN = ['shalav', 'lags', 'zalt'];
/** Эв and Хэрүүл, and the bar that says when somebody can be called; while they quarrel it says how long still */
function kinHud(p, i, set) {
  const b = p.bro,
    e = el.kin[i],
    dots = [...e.querySelectorAll('i')],
    bar = e.querySelector('u');
  set('kin', 1 + L, () => {
    e.classList.add('on');
    e.querySelectorAll('span').forEach((q, n) => (q.textContent = t(n ? 'quarrel' : 'together')));
  });
  set('ev', b.ev, (v) => dots.slice(0, 3).forEach((q, n) => q.classList.toggle('f', n < v)));
  set('row', b.shout ? 3 : b.row, (v) => dots.slice(3).forEach((q, n) => q.classList.toggle('r', n < v)));
  set('shout', !!b.shout, (v) => e.classList.toggle('row', v));
  const k = b.shout ? b.shout / HELP.shout : b.out ? 0 : Math.max(0, 1 - b.rest / HELP.rest);
  set('ready', Math.round(k * 40), (v) => {
    bar.firstChild.style.transform = `scaleX(${v / 40})`;
    bar.classList.toggle('go', v === 40);
  });
  set('pre', F.opt.training ? -1 : saying(F), (v) => {
    const q = $('#preL');
    if (v >= 0) q.innerHTML = `<small>${tx(CHARS[KIN[v]].own || CHARS[KIN[v]].name)}</small>${tx(p.c.lines[v])}`;
    q.classList.toggle('say', v >= 0);
  });
}
function hud() {
  F.p.forEach((p, i) => {
    const s = (hudState[i] ??= {}),
      set = (k, v, f) => {
        if (s[k] !== v) {
          s[k] = v;
          f(v);
        }
      };
    set('hp', p.hp, (v) => (el.v[i].style.transform = `scaleX(${Math.min(1, v / Math.max(p.c.hp, p.hp0))})`));
    set('gh', p.ghost, (v) => (el.g[i].style.transform = `scaleX(${Math.min(1, v / Math.max(p.c.hp, p.hp0))})`));
    set('m', Math.round(p.meter), (v) => {
      el.ki[i].forEach((e, n) => {
        const q = Math.max(0, Math.min(1, v / 100 - n));
        e.style.transform = `scaleX(${q})`;
        e.parentElement.classList.toggle('f', q >= 1);
      });
      if (v >= 300 && !el.k[i].classList.contains('full')) snd.play('full', 0.8);
      el.k[i].classList.toggle('full', v >= 300);
      const n = Math.floor(v / 100);
      el.k[i].firstElementChild.innerHTML = `${t('khii')}<b>${n || ''}</b>`;
    });
    set('st', p.st, (v) => {
      const e = el.st[i],
        was = s.stW ?? v;
      [...e.children].forEach((q, n) => q.classList.toggle('f', n < v));
      e.classList.toggle('all', v >= 9);
      if (v < was) {
        e.classList.remove('cut');
        void e.offsetWidth;
        e.classList.add('cut');
      }
      s.stW = v;
    });
    if (p.bro) kinHud(p, i, set);
    else set('kin', 0, () => el.kin[i].classList.remove('on'));
    set('w', p.wins, (v) => [...el.pip[i].children].forEach((e, n) => e.classList.toggle('w', n < v)));
  });
  const c = F.opt.training || F.opt.free || F.clock > 1e6 ? '∞' : Math.max(0, Math.ceil(F.clock / 60));
  if (hudState.c !== c) $('#clock').textContent = hudState.c = c;
}
function combo(i, n, note) {
  const e = el.cmb[i];
  e.querySelector('.big').innerHTML = n > 1 ? `${n}<small>${t('hits')}</small>` : '';
  e.lastElementChild.textContent = note || '';
  e.classList.add('on');
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.remove('on'), 1300);
  e._f = F?.t;
}
const call = new Callout({ view, snd, lang: () => L, side: el.cmb });
/** COUNTER or PUNISH: the word stands over the combo counter; a strand that was cut in the same moment is told under it */
function read(e) {
  if (!e.counter) return;
  const c = el.cmb[e.p.idx];
  combo(e.p.idx, 0, F.t - c._f < 3 ? c.lastElementChild.textContent : '');
  call.event(e);
}
const X = (e) => {
  const x = e?.x ?? e?.p?.x;
  return x === undefined ? 0 : (x - view.camP.x) / 3.2;
};
/** a blow of Süren's that is struck with the pole */
const POLE = (p) => p?.id === 'suren' && /^(c?[lh]p|c?hk|jp|s2|sup3)$/.test(p.move || '');
/** what a blow sounds like: how it was struck, then what it landed on */
function impact(e, heavy) {
  const p = X(e),
    o = e.o?.id,
    mv = e.p?.move || '',
    kick = /k$/.test(mv);
  if (POLE(e.p)) snd.play('pole', heavy ? 1 : 0.6, p);
  if (e.fx === 'slash') snd.play('slash', heavy ? 1 : 0.8, p);
  else if (e.fx === 'fire') {
    snd.play('fire', 0.8, p);
    snd.play('punch_l', 0.8, p);
  } else snd.play(heavy ? (kick ? 'kick_h' : 'punch_h') : 'punch_l', 1, p);
  if (e.p?.id === 'salkhi' && heavy) snd.play('hoof', 1, p);
  if (o === 'tomor') snd.play('armor', heavy ? 1 : 0.6, p);
  else if (o === 'mangas') snd.play('hide', heavy ? 0.9 : 0.5, p);
  else if (o === 'tselmeg') snd.play('jingle', heavy ? 0.8 : 0.5, p);
  if (o === 'zairan' && heavy) snd.play('plates', 0.5, p);
  if (e.fx === 'void') snd.play('hollow', heavy ? 0.7 : 0.4, p);
  if (heavy && Math.random() < 0.75) snd.play('ow_' + o, 0.8, p, 0.03);
}
/** clothes and armour move with the fighter */
const wear = (p, v) => snd.play({ tomor: 'plates', tselmeg: 'jingle', erkhem: 'silk', zairan: 'strips' }[p.id], v, X(p));
const GROUND = {
  naadam: 'step_grass',
  orkhon: 'step_grass',
  khuvsgul: 'step_grass',
  altai: 'step_snow',
  waste: 'step_ash',
  ger: 'step_rug',
  home: 'step_grass',
};
function step(id, v = 1, pan = 0, four) {
  if (id === 'zairan') return snd.play('strips', v * 0.12, pan); // nobody hears him walk
  if (id === 'salkhi') {
    snd.play('hoof', v * 0.5, pan);
    if (!four) snd.play('hoof', v * 0.35, pan, 0.04);
    return;
  }
  snd.play(view.stage.wet === 'ice' ? 'step_snow' : GROUND[view.stage.id] || 'step_grass', v, pan);
  if (id === 'mangas') snd.play('step_heavy', v * 0.7, pan);
  if (id === 'khuder') snd.play('step_heavy', v * 0.16, pan);
  if (id === 'tomor') snd.play('plates', v * 0.45, pan);
  if (id === 'tselmeg') snd.play('jingle', v * 0.3, pan);
}
view.onStep = (a) => step(a.id, 1, (a.root.position.x - view.camP.x) / 3.2, a.name === 'walkF');
view.say = (k, v, x, late) => snd.play(k, v, X({ x }), late);
view.onBlow = (e) => {
  impact(e, e.heavy || e.big);
  read(e);
  shiver(e);
  if (G.screen === 'hud' && !out.k) out.duck(0.34);
};
view.duck = (v) => out.duck(v);
view.onBoy = () => {
  snd.play('bodyfall', 0.5);
};
/** what is felt in the hands: each player's own gamepad, never the computer's side */
const shiver = (e) => rumble.feel(e, (i) => (ai[i] || (i && G.mode !== 'two') ? null : inp.hand(i)));
function onEvent(e) {
  out.event(e);
  if (view.brute.owed !== e) shiver(e);
  switch (e.type) {
    case 'wind':
      snd.play('wind', 1, X(e));
      snd.play('horse', 0.55, X(e));
      break;
    case 'gust':
      snd.play('wind', 1.1, X(e));
      snd.play('punch_h', 0.5, X(e));
      break;
    case 'gift':
      snd.play('strand', 0.8, X(e));
      if (e.n >= 9) snd.play('full');
      break;
    case 'knock':
      snd.play('knock');
      break;
    case 'song':
      for (const k of [0, 1, 2]) snd.play('khuus', 1, X(e), k * 0.42);
      break;
    case 'call':
      snd.play('hey_shalav', e.free ? 0.4 : 0.9, X(e));
      break;
    case 'bond':
      combo(e.p.idx, e.p.combo, t('bond'));
      snd.play('strand', 0.8, X(e));
      break;
    case 'argue':
      combo(e.p.idx, 0, t('argue'));
      snd.play('ow_shalav', 0.5, X(e));
      break;
    case 'quarrel':
      announce(t('quarrel') + '!', 900);
      for (const k of [0, 0.22, 0.4, 0.66]) snd.play('hey_shalav', 0.8, X(e), k);
      break;
    case 'peace':
      combo(e.p.idx, 0, t('peace'));
      break;
    case 'shoo':
      snd.play(e.last ? 'punch_h' : 'punch_l', 0.8, X(e));
      break;
    case 'strand':
      if (e.from) {
        snd.play('strand', 1, X(e));
        combo(e.p.idx, 0, t('stolen'));
      }
      if (e.p.st >= 9 && !e.p.nine) {
        e.p.nine = 1;
        announce(t('nine'), 900);
        snd.play('full');
      }
      if (e.p.st < 9) e.p.nine = 0;
      if (e.from && e.from.st === 0) combo(e.from.idx, 0, t('windless'));
      break;
    case 'hit': {
      if (e.armour) snd.play(e.o.id === 'mangas' ? 'hide' : 'punch_l', 0.4, X(e));
      else if (view.brute.owed !== e) (impact(e, e.heavy || e.big), read(e)); // otherwise it is heard when the silence is over
      if (e.n > 1) combo(e.p.idx, e.n);
      break;
    }
    case 'cine':
      read(e);
      break;
    case 'cineHit':
      impact(e, true);
      if (e.fx === 'spirit') snd.play('drum');
      if (e.p.id === 'suren' && e.end) (snd.play('plant', 1.2), snd.play('hairwind', 1.2, 0, 0.1));
      if (e.end) {
        snd.play('slam');
        snd.play(e.fx === 'spirit' ? 'bolt' : 'punch_h');
        if (!/^(erkhem|zairan)$/.test(e.p.id)) snd.play('cheer', 0.8, 0, 0.25); // the field goes quiet
      }
      combo(e.p.idx, e.n);
      break;
    case 'ring':
      snd.play('bolt', 1, X(e));
      break;
    case 'roar':
      snd.play('roar', 1, X(e));
      snd.play('stomp', 0.6, X(e));
      break;
    case 'comboEnd':
      if (e.n > 2) combo(e.p.idx, e.n, String(e.dmg));
      break;
    case 'first':
      combo(e.p.idx, 0, t('first'));
      break;
    case 'tech':
      announce(t('tech'), 500);
      snd.play('block');
      break;
    case 'block':
      snd.play(
        e.o?.id === 'tomor' || (e.p?.id === 'tomor' && /^(hp|chp|jp|s\d|sup)/.test(e.p.move || '')) ? 'block_steel' : 'block',
        1,
        X(e),
      );
      break;
    case 'clash':
      snd.play('block_steel');
      break;
    case 'grab':
      if (e.how) snd.play('caught', e.how === 'catch' ? 1.2 : 0.8, X(e));
      read(e);
      break;
    case 'swing': {
      const p = e.p,
        b = p?.id === 'tomor' && /^(hp|chp|jp|s\d|sup)/.test(p.move || '');
      if (p?.id === 'erkhem' && p.move === 's1') return snd.play('silk', 0.9, X(e)); // open hands make no noise
      snd.play(b ? 'swing_blade' : POLE(p) && e.heavy ? 'swing_pole' : e.heavy ? 'swing_h' : 'swing_l', 1, X(e));
      if (p?.id === 'suren' && p.move === 's3') snd.play('rope', 1, X(e), 0.16);
      if (p && e.heavy) {
        wear(p, 0.8);
        if (Math.random() < 0.7) snd.play('hey_' + p.id, 0.8, X(e));
        if (p.id === 'nomin' && p.move === 's1') snd.play('bow_draw', 0.8, X(e));
      }
      break;
    }
    case 'fall':
      snd.play('bodyfall', e.big ? 1.1 : 0.8, X(e));
      if (e.p) wear(e.p, 1);
      break;
    case 'land':
      snd.play(e.p?.id === 'mangas' ? 'step_heavy' : 'land', 0.7, X(e));
      if (e.p) wear(e.p, 0.6);
      break;
    case 'jump':
      snd.play('cloth', 0.8, X(e));
      if (e.p) wear(e.p, 0.6);
      break;
    case 'quake':
      snd.play('stomp', e.big ? 1.1 : 0.85, X(e));
      break;
    case 'slam':
      snd.play('slam', e.big ? 1.1 : 0.9, X(e));
      snd.play('ooh', 0.5, 0, 0.12);
      break;
    case 'drum':
      snd.play('drum', 1, X(e));
      break;
    case 'breath':
      if (F.t % 9 === 0) snd.play('fire', 1, X(e));
      break;
    case 'vanish':
      snd.play('vanish', 1, X(e));
      break;
    case 'hollow':
      snd.play('hollow', 1.1, X(e));
      break;
    case 'into':
      snd.play('hush', 0.9, X(e));
      break;
    case 'outof':
      snd.play('opens', 0.7, X(e));
      break;
    case 'unheard':
      snd.play('hush', 1.2, X(e));
      snd.play('stomp', 0.35, X(e), 0.12);
      break;
    case 'cost':
      snd.play('strand', 0.35, X(e));
      break;
    case 'dash':
      snd.play('cloth', 0.9, X(e));
      if (e.p) {
        wear(e.p, 0.9);
        step(e.p.id, 0.9, X(e));
      }
      break;
    case 'plant':
      snd.play('plant', e.big ? 1.15 : 0.95, X(e));
      snd.play('hairwind', e.big ? 1.2 : 0.9, X(e), 0.05);
      break;
    case 'shoot': {
      const k = e.kind;
      snd.play(
        {
          herd: 'horse',
          arrow: 'bow',
          wolf: 'wolf',
          bolt: 'bolt',
          falcon: 'falcon',
          rider: 'horse',
          meteor: 'swing_h',
          tea: 'splash',
          puddle: 'hiss',
          gale: 'wind',
          answer: 'stomp',
        }[k],
        1,
        X(e.q || e),
      );
      break;
    }
    case 'gone':
      if (e.q.kind === 'meteor') snd.play('stomp', 0.8, X(e.q));
      break;
    case 'super': {
      snd.play('super' + e.lv);
      snd.play('hey_' + e.p.id, 1, 0, 0.1);
      if (e.p.id === 'tomor') snd.play('sheath', 0.9, 0, 0.12);
      if (e.p.id === 'tselmeg') snd.play('jingle', 1, 0, 0.1);
      if (e.p.id === 'salkhi') snd.play('neigh', 1, 0, 0.12);
      if (e.p.id === 'mangas' && e.lv > 1) snd.play('roar', 0.7, 0, 0.15);
      if (e.p.id === 'zairan') snd.play('hush', 1, 0, 0.05);
      const s = $('#sup');
      s.className = 'big' + (e.p.idx ? ' r' : '');
      s.style.setProperty('--c', e.p.c.color);
      s.innerHTML = `<small>${t('lv')} ${e.lv}</small>${tx(e.p.c.moves[e.m].name)}`;
      void s.offsetWidth;
      s.classList.add('on');
      setTimeout(() => s.classList.remove('on'), 950);
      break;
    }
    case 'go':
      announce(t('go'), 650);
      snd.play('drum', 1.1);
      break;
    case 'ko':
      {
        const l = F.p.find((p) => p.hp <= 0);
        if (l) snd.play('ow_' + l.id, 1.1);
        // the one who has lost the match says one more thing, from the ground
        const w = F.winner;
        fallenL = l && w && w !== l && w.wins + 1 >= F.need && !G.coach && !G.demo && CHARS[l.id].lose && l.id !== 'dolgor' ? l : null;
        if (l && l !== w) cries.ko(l, !!fallenL, L ? 'mn' : 'en');
      }
      announce(t('ko'), 1700, e.perfect ? t('perfect') : e.draw ? t('draw') : '', 'low');
      break;
    case 'time':
      snd.play('gong');
      announce(t(F.opt.survive ? 'survived' : e.draw ? 'draw' : 'time'), 1200, '', 'low');
      break;
    case 'win':
      if (!out.k?.fin) announce(`${tx(e.p.c.name)} ${t('wins')}`, 900, '', 'low');
      break;
  }
}
/** a short last line, from the knockout until the picture freezes. cut: the same line broken off, as it is heard (js/cries.js) */
let fallenL = null;
const cries = new Cries({ snd, out, view, line: (l, cut, say) => fallenL === l && lastLine(true, cut, say) });
function lastLine(on, cut, say) {
  const el = $('#lastL');
  if (!on) {
    fallenL = null;
    cries.stop();
    return el.classList.remove('on');
  }
  const id = fallenL.id,
    who = voice(id),
    text = tx(cut || CHARS[id].lose);
  el.replaceChildren(Object.assign(document.createElement('b'), { textContent: tx(CHARS[who].name) }), shown(text));
  el.style.setProperty('--c', CHARS[who].color);
  el.classList.toggle('cue', isCue(text));
  el.classList.toggle('r', fallenL.idx === 1);
  el.classList.add('on');
  if (say) snd.say('lose_' + id, who, text, L ? 'mn' : 'en');
}
function roundOver() {
  const [a, b] = F.p;
  if (F.yielded) {
    F.phase = 'end';
    G.done = true;
    return storyWon();
  }
  if (a.wins >= F.need || b.wins >= F.need) {
    const w = a.wins >= F.need ? 0 : 1;
    return result(w);
  }
  F.round++;
  F.startRound();
  view.clearProj();
  view.actors.forEach((q) => {
    q.resetDyn = 3;
    q.trail.pts.length = 0;
  });
  newRound();
}
/** after a defeat, for somebody who has never sat down with grandmother */
const lessonAct = () => (store.get('learn', '') ? [] : [['learn', () => (title(), openLearn())]]),
  /** what helps after a defeat: an easier opponent, or, when there is none, the lessons. One button, there is no room for more */
  help = () => (G.level ? [levelAct(-1)] : lessonAct());
function result(w) {
  if (G.mode === 'story' && !G.demo) {
    G.done = true;
    F.phase = 'end';
    return out.finish(
      w,
      w === 0
        ? [['next', storyWon]]
        : [
            [
              'again',
              () => {
                G.carry = null;
                if (G.leg) G.carry = 0.7;
                fight();
              },
            ],
            levelAct(G.level ? -1 : 1),
            ...lessonAct(),
            ['menu', () => title()],
          ],
    );
  }
  const me = G.mode === 'arcade';
  G.done = true;
  F.phase = 'end';
  if (G.coach?.over) {
    out.stop();
    return G.coach.over(w);
  }
  const end = () => {
    G.demo = 0;
    title();
  };
  if (G.demo) return out.finish(w, [['menu', end]]);
  const lost = w && G.mode !== 'two',
    acts = me
      ? w === 0
        ? [
            [
              'next',
              () => {
                G.step++;
                G.step >= G.path.length ? ending() : bout();
              },
            ],
          ]
        : [['again', fight], ...help(), ['menu', () => title()]]
      : [
          [lost && G.mode === 'cpu' ? 'again' : 'rematch', fight],
          ...(lost && G.mode === 'cpu' ? help() : []),
          [
            'select',
            () => {
              G.turn = 0;
              select();
            },
          ],
          ['menu', () => title()],
        ];
  out.finish(w, acts);
}
/** Somebody who has been pressing through a scene has not read the question that follows it yet: until they stop for a moment, nothing is
 *  chosen for them. Not in developer mode, where one runs through the whole story */
let deaf = 0;
const listen = (ms) => (deaf = ms && !G.auto && !dev.on() ? performance.now() + ms : 0),
  tooSoon = () => performance.now() < deaf && !!listen(350);
function sheet(html, acts, onDraw) {
  let was = 0;
  listen(0);
  G.nav = null;
  const d = (G.sheet = () => {
    $('#sheet').innerHTML =
      html() +
      `<div class="row">${acts.map(([k, , o], i) => `<button class="btn ${i === was ? 'hot' : ''} ${o?.quiet ? 'quiet' : ''}" data-k="${k}" data-i="${i}">${o?.label?.() ?? t(k)}</button>`).join('')}</div>`;
    $$('#sheet .row button').forEach((b) => {
      b.onclick = () => {
        if (tooSoon()) return;
        const [, go, o] = acts[+b.dataset.i];
        snd.play('ui_ok');
        was = o?.stay ? +b.dataset.i : 0;
        if (!o?.stay) closeSheet();
        go?.();
      };
    });
    onDraw?.();
  });
  $('#over').classList.add('on');
  inp.active = false;
  document.activeElement?.blur?.(); // or Enter would press the button that was clicked to get here
  d();
  $('#sheet').scrollTop = 0;
}
function closeSheet() {
  snd.hush();
  $('#over').classList.remove('on');
  G.sheet = null;
  G.nav?.close();
  G.nav = null;
  inp.active = G.screen === 'hud';
}
function pause(why) {
  if (G.screen !== 'hud' || !F || F.phase === 'end' || $('#over').classList.contains('on')) return;
  paused = true;
  if (room.now()) return practice();
  sheet(
    () => `<h2 class="big">${t('paused')}</h2>${why === 'unplug' ? `<p>${t('unplug')}</p>` : ''}`,
    [
      [
        'resume',
        () => {
          paused = false;
        },
      ],
      ...(G.coach?.pause?.() || []),
      [
        'how',
        () =>
          moves(F.p[0].id, () => {
            pause();
          }),
      ],
      ...(!G.coach && G.mode !== 'two'
        ? [
            [
              tipsOn() ? 'tipsOff' : 'tipsOn',
              () => {
                setTips(!tipsOn());
                pause();
              },
            ],
          ]
        : []),
      ['settings', () => prefs(pause)],
      ...(solo() || G.coach
        ? []
        : [
            [
              'select',
              () => {
                paused = false;
                G.turn = 0;
                select();
              },
            ],
          ]),
      [
        'menu',
        () => {
          paused = false;
          title();
        },
      ],
    ],
  );
}
/** the practice menu takes the place of the pause. Where: a door out of it (js/labmenu.js) */
function practice() {
  const go = {
      trials: () => trialList(G.p[0], () => pause(), G.p[1]),
      moves: () => moves(F.p[0].id, () => pause()),
      settings: () => prefs(pause),
      select() {
        G.turn = 0;
        select();
      },
      title: () => title(),
    },
    m = room.menu({
      box: $('#sheet'),
      done(where) {
        closeSheet();
        paused = /^(trials|moves|settings)$/.test(where);
        go[where]?.();
      },
    });
  $('#over').classList.add('on');
  inp.active = false;
  G.sheet = m.draw;
  G.nav = m;
  m.draw();
  $('#sheet').scrollTop = 0;
}
$('#pauseB').onclick = () => pause();
addEventListener('gamepaddisconnected', (e) => (!e.gamepad || inp.used(e.gamepad.index)) && pause('unplug'));
function moves(id, back) {
  const D = '↓',
    key = (a, b) => `<div><span>${a}</span><span class="k"><kbd>${b}</kbd></span></div>`;
  const acts = ['move', 'lp', 'hp', 'lk', 'hk', 'sp', 'su', 'wi', 'th', 'dash'],
    keyT = (f) => `<div class="keysT">${acts.map((a) => key(t(a), f(a))).join('')}</div>`,
    btn = (a) => promptLabel(0, a, false),
    // the combos in data.js are written with these letters
    say = { U: 'lp', I: 'hp', J: 'lk', K: 'hk', L: 'sp', O: 'su', H: 'wi', P: 'th' },
    combo = (q) =>
      q
        .split(' ')
        .map((w) => w.replace(/[UIJKLOHP]/, (c) => btn(say[c])))
        .join('</kbd> <kbd>');
  const LIST = [
      'lp',
      'lk',
      'hp',
      'hk',
      'clp',
      'clk',
      'chp',
      'chk',
      's1',
      's2',
      's3',
      ...(CHARS[id].moves.s4 ? ['s4'] : []),
      ...(CHARS[id].moves.ag ? ['ag'] : []),
      'sup1',
      ...(CHARS[id].moves.sup ? ['sup'] : []),
      'sup3',
      'throw',
    ],
    nm = (m) =>
      CHARS[id].moves[m]?.name ? tx(CHARS[id].moves[m].name) : m === 'throw' ? t('th') : (m[0] === 'c' ? '↓ ' : '') + t(m.slice(-2));
  const table = () =>
    `<div class="ft"><table><tr>${['mvN', 'stU', 'acT', 'reC', 'onH', 'onB', 'dmG', 'reA'].map((k) => `<th>${t(k)}</th>`).join('')}</tr>${LIST.map(
      (m) => {
        const q = info(id, m);
        return `<tr><td>${nm(m)}</td><td>${q?.s ?? '–'}</td><td>${q?.a ?? '–'}</td><td>${q?.r ?? '–'}</td><td>${sg(q?.hit)}</td><td>${sg(q?.blk)}</td><td>${q?.dmg ?? '–'}</td><td>${q?.reach ? q.reach.toFixed(2) + ' m' : '–'}</td></tr>`;
      },
    ).join('')}</table></div>`;
  /** what every button does, for each kind of device. The one in the hands stands first of all */
  const HANDS = {
    touch: () => `<h3>${t('touchB')}</h3>${keyT(touchLabel)}`,
    key: () => `<h3>${t('alone')}</h3>${keyT((a) => keyLabel(0, a, false))}${settings.arrowsToo() ? `<p>${t('solo')}</p>` : ''}`,
    pad: () => `<h3>${t('gamepad')}</h3>${keyT((a) => padArt(a))}`,
  };
  sheet(
    () => {
      const m = CHARS[id].moves,
        mine = device();
      return `<h2 class="big">${t('how')}</h2>${HANDS[mine]()}<p style="margin-top:10px">${t('block')} ${t('dashT')}</p><h3>${t('moves')}</h3><div class="tabs">${side(4)}${ORDER.map((c) => `<button data-c="${c}" class="${c === id ? 'hot' : ''}" aria-label="${CHARS[c].name[0]}"><img src="${faces[c]}" alt=""></button>`).join('')}${side(5)}</div><h3>${tx(CHARS[id].name)}</h3><div class="mv">${key(tx(m.s1.name), `${btn('sp')}</kbd> ${t('or')} <kbd>↓ ↘ → + ${btn('lp')}`)}${key(tx(m.s2.name), `→ + ${btn('sp')}</kbd> ${t('or')} <kbd>→ ↓ ↘ + ${btn('lp')}`)}${key(tx(m.s3.name), `${D} + ${btn('sp')}</kbd> ${t('or')} <kbd>↓ ↙ ← + ${btn('lp')}`)}${m.s4 ? key(tx(m.s4.name), `← + ${btn('sp')}`) : ''}${m.ag ? key(tx(m.ag.name), `↑ + ${btn('th')}`) : ''}${key(`${tx(m.sup1.name)} (${t('su')}, ${t('lv')} 1)`, btn('su'))}${m.sup ? key(`${tx(m.sup.name)} (${t('su')}, ${t('lv')} 2)`, `→ + ${btn('su')}`) : ''}${key(`${tx(m.sup3.name)} (${t('su')}, ${t('lv')} 3)`, `↓ + ${btn('su')}`)}</div><p style="margin-top:10px">${t('bars').replaceAll('{su}', btn('su'))}</p><h3>${t('strands')}</h3><p>${t('windT')}</p><h3>${t('reads')}</h3><p>${t('readsT')}</p><h3>${t('routes')}</h3><div class="mv">${ROUTES.map((q) => key(tx(q.n), combo(q.alt?.[id]?.[0] || q.k))).join('')}</div><h3>${t('frames')}: ${tx(CHARS[id].name)}, ${CHARS[id].hp} ${t('health').toLowerCase()}</h3><p>${t('fdT')}</p>${table()}
    ${Object.keys(HANDS)
      .filter((k) => k !== mine && (k !== 'touch' || touch))
      .map((k) => HANDS[k]())
      .join(
        '',
      )}<h3>${t('two')}: ${t('pl1')}</h3>${keyT((a) => keyLabel(0, a, true))}<h3>${t('two')}: ${t('pl2')}</h3>${keyT((a) => keyLabel(1, a, true))}<p style="margin-top:14px">${t('tips')}</p>`;
    },
    [
      ['back', back],
      ['settings', () => prefs(() => moves(id, back), 'keys')],
    ],
    () =>
      $$('.tabs button').forEach(
        (b) =>
          (b.onclick = () => {
            id = b.dataset.c;
            G.sheet();
          }),
      ),
  );
}

// ---------- menu navigation
/** a long sheet turns like a page while the next button is out of sight, so all of it can be read without a mouse */
function turnPage(cur, to, d) {
  const e = $('#sheet'),
    q = e.getBoundingClientRect(),
    out = (b) => (b.getBoundingClientRect().top - q.bottom + 20) * d > 0 && (b.getBoundingClientRect().bottom - q.top - 20) * d > 0,
    y = e.scrollTop;
  // a row that always stays in sight: it says nothing about what has been read
  const row = (b) => b.parentElement.classList.contains('row') && getComputedStyle(b.parentElement).position === 'sticky';
  if (!out(to) && !out(cur) && !(row(to) && row(cur))) return false;
  e.scrollTop += d * q.height * 0.6;
  return Math.abs(e.scrollTop - y) > 1;
}
/** the shoulder buttons of a gamepad: along the tabs of a sheet, where it has some */
function tabs(d) {
  if (!$('#over').classList.contains('on')) return;
  if (G.nav) return G.nav.nav(d < 0 ? 'tabL' : 'tabR');
  const l = $$('#sheet .tabs button'),
    i = l.findIndex((b) => b.classList.contains('hot'));
  if (l.length) (snd.play('ui_move'), l[(i + d + l.length) % l.length].click());
}
/** from a gamepad: what, which one, and whether it is a direction that is being held */
function padNav(k, i, again) {
  const over = $('#over').classList.contains('on');
  if (/^tab/.test(k)) return tabs(k === 'tabL' ? -1 : 1);
  // where a direction changes something heavy or turns it over and over, it counts once
  if (again && !over && G.screen !== 'title' && !(G.screen === 'select' && /left|right/.test(k))) return;
  if (k === 'ok') rumble.play(inp.hand(i) || padOfPlayer(0), 'tick');
  if (G.screen === 'select' && !over) sel.pad(k, i);
  else nav(k);
}
/** another device in the hands: the prompts on the screen follow at once */
onDevice(() => {
  if (inp.grab || G.screen === 'load') return;
  if (G.screen === 'select') sel.draw();
  if (G.screen === 'cut') cutHint();
  if ($('#over').classList.contains('on') && G.screen !== 'win') G.sheet?.();
});
function nav(k) {
  if (G.screen === 'load' || out.nav(k) || arenas.nav(k)) return;
  const over = $('#over').classList.contains('on'),
    B = btns();
  if (over && G.nav) return G.nav.nav(k === 'start' ? 'back' : k);
  if (k === 'start') {
    if (G.screen === 'hud' && !over) return pause();
    if (G.screen === 'cut' && !over) return leave();
    const go = over && $('#sheet [data-k=resume]');
    if (go) return go.click();
    k = 'ok';
  }
  if (G.screen === 'hud' && !over) {
    if (k === 'esc') pause();
    return;
  }
  if (G.screen === 'cut' && !over) {
    if (k === 'menu') leave();
    else if (k === 'esc' || k === 'back') endCut();
    else if (k === 'ok' || showing()) press();
    return;
  }
  if (G.screen === 'select' && !over) return sel.nav(k);
  let i = Math.max(
    0,
    B.findIndex((b) => b.classList.contains('hot')),
  );
  if (k === 'esc' || k === 'back') {
    if (over) {
      const way = ['back', 'resume', 'stay'].map((q) => $(`#sheet [data-k=${q}]`)).find(Boolean),
        b = B.at(paused && B.length > 2 ? 0 : -1);
      if (way) way.click();
      else if (paused || G.screen === 'title') b?.click();
      else if (/cut|win/.test(G.screen)) $('#sheet [data-k=menu]')?.click();
    }
    return;
  }
  if (k === 'ok') return B[i]?.click();
  if (k === 'menu' || !B.length) return;
  const d = k === 'down' || k === 'right' ? 1 : -1,
    to = settings.near(B, B[i], k) || B[(i + d + B.length) % B.length];
  if (over && (k === 'up' || k === 'down') && turnPage(B[i], to, d)) return;
  hot(to);
  to.scrollIntoView({ block: 'nearest' });
  snd.play('ui_move');
}
addEventListener('keydown', (e) => {
  snd.start();
  const k = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    Enter: 'ok',
    Space: 'ok',
    Escape: 'esc',
    KeyM: 'menu',
  }[e.code];
  if (G.screen === 'cut' && !$('#over').classList.contains('on') && (e.code === 'Space' || e.code === 'KeyL')) return press();
  if (showing() && !e.repeat && !k && /^(Key|Digit|Numpad|Shift|Control)/.test(e.code)) return press();
  const pressed = document.activeElement?.tagName === 'BUTTON' && document.activeElement.matches(':focus-visible');
  if (G.screen === 'select' && !$('#over').classList.contains('on') && !(pressed && /^(Enter|Space)$/.test(e.code)) && sel.key(e))
    return e.preventDefault();
  if (!k || e.repeat) return;
  if (k === 'ok' && pressed) return;
  if (G.screen !== 'hud' || $('#over').classList.contains('on') || k === 'esc') {
    e.preventDefault();
    nav(k);
  }
});
addEventListener('pointerdown', () => snd.start(), { passive: true });
addEventListener('blur', () => {
  if (!G.auto) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

// ---------- loop
/** numbers for one move: what the training panel and the tables show */
const MEAS = {}; /** plays a special once against a still opponent: total damage, first frame, frames until free */
function measure(id, m) {
  return (MEAS[id + m] ??= (() => {
    const f = new Fight(id, id === 'nomin' ? 'tomor' : 'nomin', view.frames, { seed: 3 }),
      [p, o] = f.p;
    o.hp = o.hp0 = 2000;
    f.phase = 'fight';
    p.x = -0.6;
    o.x = p.x + p.c.w + o.c.w + 0.3;
    p.meter = 300;
    p.st = 4;
    const h = o.hp;
    let d = 0,
      s = 0,
      n = 0;
    f.start(p, m);
    for (let i = 1; i < 330; i++) {
      const was = p.f;
      f.step([{}, {}]);
      for (const e of f.events) {
        if (e.type === 'shoot' && !s) s = p.f || was;
      }
      if (!n && p.free) n = i;
      d = Math.max(d, h - o.hp);
    }
    return { d, s, n };
  })());
}
function info(id, m) {
  const c = CHARS[id],
    f = new Fight(id, 'nomin', view.frames).p[0],
    fd = f.fd[m],
    v = f.mv(m),
    s = fd?.s,
    a = fd?.a,
    far = reachOf(f, m, f),
    proj = !far && !v.grab && m !== 'throw';
  if (!fd) return null;
  const big = /^s(\d|up)/.test(m) ? measure(id, m) : null;
  if (s === undefined)
    return { s: big?.s || null, a: null, r: big?.s ? fd.n - big.s : null, proj: 1, n: fd.n, hit: null, blk: null, dmg: big?.d || v.dmg };
  const rest = v.multi ? fd.n - s - a : fd.n - s;
  return {
    s,
    a,
    r: fd.n - s - a,
    n: fd.n,
    proj,
    hit: proj || v.launch || v.grab || m === 'throw' || v.cine ? null : (v.hs ?? 18) - rest,
    blk: proj || v.grab || m === 'throw' ? null : (v.bs ?? 14) - rest,
    dmg: big?.d || (v.dmg ?? (m === 'throw' ? 130 : null)),
    reach: v.grab || (far ? far.tip : null),
    multi: v.multi,
  };
}
const sg = (v) =>
  v === null || v === undefined
    ? '–'
    : `<span class="${v >= 0 ? 'up' : 'dn'}" style="opacity:1;font-size:inherit">${v > 0 ? '+' : ''}${v}</span>`;
/** what a move is called: its own name, or the button with the direction that makes it */
const moveName = (id, m) =>
  CHARS[id].moves[m]?.name
    ? tx(CHARS[id].moves[m].name)
    : (/^c/.test(m) ? '↓ ' : /^j/.test(m) ? '↑ ' : '') + t(m === 'jp' ? 'hp' : m === 'jk' ? 'hk' : m === 'throw' ? 'th' : m.slice(-2));
function fdPanel() {
  const p = F.p[0];
  for (const e of F.events) {
    if ((e.type === 'swing' || e.type === 'super') && e.p === p) {
      G.fdq = [moveName(p.id, e.m), info(p.id, e.m)];
    }
    if (e.type === 'comboEnd' && e.p === p && e.dmg > G.best[1]) G.best = [e.n, e.dmg];
  }
  if (p.combo) G.last = [p.combo, p.comboDmg];
  if (F.t % 4 || !G.fdq) {
    if (!G.fdq && F.t % 30 === 1) $('#fd').innerHTML = `<b>${t('wind')}${touch ? '' : ': ' + keyName('wi')}</b>`;
    return;
  }
  const [nm, q] = G.fdq;
  $('#fd').innerHTML = [
    ['mvN', nm],
    ['stU', q?.s ?? '–'],
    ['acT', q?.a ?? '–'],
    ['reC', q?.r ?? '–'],
    ['onH', sg(q?.hit)],
    ['onB', sg(q?.blk)],
    ['dmG', q?.dmg ?? '–'],
    ['comboL', G.last.join(' / ')],
    ['best', G.best.join(' / ')],
  ]
    .map(([k, v]) => `<div><span>${t(k)}</span><b>${v}</b></div>`)
    .join('');
}
/** training: what the colours of the boxes mean, and where in the move the blow is: before it, the blow itself, after it */
function boxLegend(on) {
  const e = $('#bxl'),
    p = on && F.p[0],
    fd = p && p.move && p.fd[p.move];
  if (!on) return void (e.innerHTML && (e.innerHTML = ''));
  if (e.dataset.l !== t('bxhit') || !e.innerHTML) {
    e.dataset.l = t('bxhit');
    e.innerHTML =
      Object.entries(BOXC)
        .map(([k, [c]]) => `<span><i style="border-color:${c};background:${c}55"></i>${t('bx' + k)}</span>`)
        .join('') + '<u><b></b></u>';
  }
  const bar = e.lastChild,
    pc = (f) => ((100 * f) / fd.n).toFixed(1) + '%';
  bar.classList.toggle('on', fd?.s !== undefined);
  if (fd?.s === undefined) return;
  bar.style.background = `linear-gradient(90deg,#8a8f9e ${pc(fd.s)},${BOXC.hit[0]} ${pc(fd.s)} ${pc(fd.s + fd.a)},#4d6a8c ${pc(fd.s + fd.a)})`;
  bar.firstChild.style.left = pc(Math.min(p.f, fd.n));
}
function tick() {
  const me = ai[0] ? ai[0].next() : inp.read(0),
    co = G.coach;
  F.step(co ? co.inputs(me) : room.now() ? room.inputs(me) : [me, ai[1] ? ai[1].next() : G.mode === 'two' ? inp.read(1) : {}]);
  co?.after();
  if (G.coach !== co || (co && G.screen !== 'hud')) return; // the lesson moved on and set up a new fight
  tipsAfter();
  teller.tick(F);
  if (F.yielded && F.phase === 'yield' && G.half && F.p[1].state === 'knee' && F.p[1].f === 8)
    teller.line('lose_dolgor', CHARS.dolgor.lose, 1);
  if (room.now()) {
    room.after(F);
    fdPanel();
    view.boxes(F, G.boxes);
    boxLegend(G.boxes);
  }
  view.events(F, onEvent);
  duoStep();
  out.tick(F);
  if (F.phase === 'ko') cries.tick();
  if (F.phase === 'over') roundOver();
  if (F && !out.res) {
    // a match that has just ended belongs to js/victory.js from this very step
    view.sync(F);
    hud();
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000 || 0));
  last = now;
  if (G.auto) return;
  inp.pads(padNav);
  if (G.screen === 'hud') poll();
  if (G.screen === 'hud' && F && !paused && F.phase !== 'end') {
    acc += dt * 60 * out.rate(dt) * view.brute.rate(dt) * (G.coach?.rate?.() ?? 1) * room.rate() + (room.step() ? 1 : 0);
    let n = 0;
    while (acc >= 1 && n++ < 5 && G.screen === 'hud' && F.phase !== 'end') {
      acc--;
      tick();
    }
    if (n >= 5) acc = 0;
  } else if (G.screen === 'win') {
    out.update(dt);
    if (fallenL && out.still) lastLine(false); // the picture has stopped: the winner speaks
  } else if (G.screen !== 'hud') {
    view.idleActors(dt);
    if (!document.hidden && !$('#over').classList.contains('on')) tickCut(dt);
    home.tick(dt);
  }
  arenas.update(dt);
  if (!out.still) view.render(dt); // behind a poster there is nothing to draw
}
texts();
$('#loadT').textContent = t('loading');
$('#load .hB').innerHTML = ghost();
for (const id of [...ORDER, 'dolgor']) new Image().src = faces[id] = `assets/faces/at_${id}.webp`; // tests/portraits.py takes them
view
  .load((p) => ($('#load .bar i').style.width = p * 100 + '%'), home.hero())
  .then(() => {
    view.rest.then(() => setTimeout(() => G.screen === 'title' && sel.load(), 400)).catch(() => {}); // the small pictures of the choosing screen need everybody
    snd.voices();
    snd.sounds();
    view.stage.onSet = (id) => {
      snd.alone = id === 'ger'; // nobody to cheer in there
      snd.place(id === 'ger' ? 'home' : id);
    };
    snd.place(view.stage.id);
    title();
    requestAnimationFrame(frame);
  })
  .catch((e) => {
    console.error(e);
    $('#loadT').textContent = t('noLoad');
  });
window.TT = {
  home,
  room,
  arenas,
  dev,
  out,
  inp,
  settings,
  nav,
  snd,
  cine,
  play,
  chapter,
  storyWon,
  story,
  newStory,
  finale,
  info,
  ask,
  tales,
  night,
  opening,
  arcade,
  nextShot,
  tickCut,
  endCut,
  get cut() {
    return cut;
  },
  G,
  view,
  get F() {
    return F;
  },
  fight,
  tick,
  title,
  select,
  setPick,
  sel,
  ending,
  bout,
  moves,
  pause,
  set lang(v) {
    L = v;
    texts();
  },
  faces: () => faces,
};
