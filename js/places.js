// Where and when. A place (PAL in js/stage.js) has one light of its own and other times of day (TIMES): what is different then, in the
// fields of PAL and of a cut's `look`. where() is the one answer to "which place, which hour": the told scenes, the opening, the fight,
// the victory and the lines after it all ask here, so that one night of the story is one moment.
import { SAGA, BY } from './saga.js';
// ---------- light that several places share. off is where the light comes from, seen from the fighters: it stands on the side of the sun
export const NIGHT = {
    sky: ['#070b20', '#101d44', '#27466f'],
    sun: [0.42, 0.52, '#dfeaff', 0.028],
    stars: 1,
    cloud: ['#22345c', 0.35],
    key: ['#9db6ff', 1.7],
    hemi: ['#4b63a8', '#1a1838', 1.25],
    fog: ['#1c3358', 12, 70],
    ground: ['#2b4a4a', '#213a3e', '#3f4a58'],
    grass: ['#16302f', '#3f7568'],
    mt: '#4a5f94',
    rim: '#9fc4ff',
  },
  SUNSET = {
    sky: ['#2c2a5e', '#c65a48', '#ffb45a'],
    sun: [-0.62, 0.075, '#ffe3a0', 0.06],
    cloud: ['#ff8f62', 0.6],
    key: ['#ffb26a', 3.1],
    hemi: ['#a87a9a', '#4a3a62', 1.15],
    fog: ['#d98a5c', 20, 95],
    ground: ['#8a8a42', '#6d7236', '#bd8a55'],
    grass: ['#5a5a28', '#d3a951'],
    mt: '#c98f86',
    rim: '#ffb060',
    off: [-7.5, 3, 0.9],
    reach: 9,
  },
  DAWN = {
    sky: ['#40598f', '#d99a8c', '#ffe0a8'],
    sun: [0.1, 0.05, '#fff1c4', 0.05],
    cloud: ['#ffc9a8', 0.6],
    key: ['#ffd9a8', 2.3],
    hemi: ['#d0b4c4', '#5a5478', 1.4],
    fog: ['#e8b896', 16, 90],
    ground: ['#6f7d56', '#5b6a4a', '#8f8468'],
    grass: ['#4c6040', '#c3b878'],
    mt: '#f0c0b0',
    rim: '#ffd49a',
    stars: 0,
    aurora: 0,
  },
  SUMMER = {
    sky: ['#3a86d4', '#8ccaee', '#f3ecd2'],
    sun: [-0.45, 0.42, '#fff3cf', 0.03],
    cloud: ['#ffffff', 0.6],
    key: ['#fff1d4', 2.6],
    hemi: ['#dcefff', '#8a8a52', 1.5],
    fog: ['#dfe6cf', 26, 120],
    ground: ['#7da644', '#63903a', '#8fae55'],
    grass: ['#4f7a2c', '#b4cf5f'],
    mt: '#d8ffd0',
    rim: '#ffe2ad',
  };
// ---------- the times of each place. '' is the light it has in PAL
export const TIMES = {
  naadam: {
    /** the sun is just up, on the left; long soft shadows, and not one cloud moves */
    morning: {
      sky: ['#3f82c8', '#9accea', '#ffeac4'],
      sun: [-0.52, 0.17, '#fff4cc', 0.045],
      cloud: ['#fff6e6', 0.4],
      key: ['#ffe9c0', 2.75],
      hemi: ['#d9e8f8', '#8d8c5e', 1.45],
      fog: ['#f0e4c6', 24, 110],
      ground: ['#86a64c', '#6b8e3e', '#c4a76c'],
      grass: ['#587c30', '#b8cc60'],
      mount: ['#7f9a62', '#b3c1b2', 0],
      rim: '#ffe0a4',
      off: [-5.4, 5, 4.4],
      reach: 6.5,
    },
    /** the sun lies on the hills in the west and every shadow points east */
    sunset: { ...SUNSET, hemi: ['#b88aa4', '#55446c', 1.35], reach: 7.5, mt: '#fff', mount: ['#6d5a4e', '#b4776c', 0] },
  },
  orkhon: {
    /** a lid of cloud before snow, and a strip of pale light under it */
    overcast: {
      sky: ['#56636f', '#8b98a1', '#e2d3b4'],
      sun: [0.25, 0.12, '#f2e4c4', 0.0],
      cloud: ['#6e7a84', 0.95],
      key: ['#efe8dc', 2.1],
      hemi: ['#c6d0da', '#75705e', 1.6],
      fog: ['#c3c6c2', 14, 75],
      ground: ['#98926a', '#807b58', '#ae9f7a'],
      grass: ['#6c6844', '#bdb27e'],
      mount: ['#5f6a6c', '#98a3aa', 0],
      rim: '#f4ead2',
      off: [4, 6, 5],
      wx: 0,
    },
    /** the moon, and nothing between it and the grass */
    night: {
      ...NIGHT,
      key: ['#b4c8ff', 2.35],
      hemi: ['#5c75bc', '#232047', 1.55],
      fog: ['#20395f', 14, 80],
      sun: [0.17, 0.185, '#e6eeff', 0.036],
      off: [3.4, 7, 5.5],
      mt: '#fff',
      mount: ['#16203f', '#2c4470', 0],
      wx: 0,
    },
    /** the first clear morning, at the very end of the story */
    clear: { ...SUMMER, sun: [0.3, 0.24, '#fff3cf', 0.05], mt: '#fff', mount: ['#7d9a63', '#a9b7a6', 0] },
    dawn: { ...DAWN, mt: '#fff', mount: ['#6f6a86', '#c99a96', 0] },
  },
  altai: {
    /** morning on the hill of the nine poles: snow on snow */
    morning: { mt: '#dfeaf2', key: ['#eef2f8', 2.2], tufts: 0, off: [-3.6, 7, 5.5], reach: 6 },
    dawn: { ...DAWN, sun: [-0.4, 0.07, '#fff1c4', 0.05], ground: ['#d8d6da', '#bfc4d0', '#cbc6c4'], tufts: 0, off: [-5.4, 4.4, 4.2] },
    /** the last sun is on the peaks only; the snow under them is already blue */
    sunset: {
      sky: ['#2c3470', '#a4618e', '#ffb487'],
      sun: [-0.5, 0.07, '#ffe0b0', 0.05],
      cloud: ['#ff9a86', 0.62],
      key: ['#ffb48c', 2.7],
      hemi: ['#a99ad8', '#5a5a92', 1.45],
      fog: ['#d79aa0', 18, 95],
      ground: ['#b9a9cc', '#8f8fbe', '#b19cb8'],
      mount: ['#6a5c96', '#e29a94', 1],
      rim: '#ffbf90',
      mt: '#fff',
      tufts: 0,
      wx: 0.35,
      off: [-6.6, 3.6, 2.6],
      reach: 8,
    },
    /** a moon on snow: one could read by it */
    night: {
      ...NIGHT,
      sun: [0.36, 0.3, '#eef4ff', 0.034],
      cloud: ['#3a5080', 0.4],
      key: ['#cadaff', 2.5],
      hemi: ['#7f9ade', '#2c3768', 1.6],
      fog: ['#31466f', 15, 85],
      ground: ['#8199c4', '#637fb0', '#8b9cc0'],
      mount: ['#22335e', '#4c679c', 1],
      mt: '#fff',
      tufts: 0,
      wx: 0.5,
      off: [4.4, 6.6, 4.4],
    },
  },
  khuvsgul: {
    /** on the ice of the lake */
    ice: { ground: ['#5c7f92', '#46697e', '#6d8c9a'], tufts: 0, fog: ['#2b4f7c', 14, 90] },
    /** the mist lies on the ice, and the sun comes up through it */
    dawn: {
      ...DAWN,
      sun: [0.16, 0.075, '#fff1c4', 0.055],
      hemi: ['#d4bccc', '#646a92', 1.45],
      fog: ['#ecc4b4', 10, 62],
      ground: ['#a9b2c4', '#8f9db8', '#b4b6c2'],
      mount: ['#6d78a4', '#d9b2b6', 1],
      mt: '#fff',
      tufts: 0,
      off: [3.6, 4.4, 4.4],
    },
    /** cold, blue, and one can look down through it */
    clear: {
      sky: ['#1f6fc0', '#7cbce6', '#e6f2f6'],
      sun: [-0.42, 0.36, '#fff8e2', 0.032],
      stars: 0,
      aurora: 0,
      cloud: ['#ffffff', 0.45],
      key: ['#fff6e4', 2.6],
      hemi: ['#d6ecff', '#5f86a8', 1.5],
      fog: ['#cfe5ef', 24, 115],
      ground: ['#4f9cc0', '#2f7ba8', '#7ab4cc'],
      mount: ['#4f789e', '#c6dfec', 1],
      mt: '#fff',
      rim: '#eaf7ff',
      tufts: 0,
      wx: 0,
      off: [-3.8, 7, 5],
    },
    /** the hour in which nobody is about: the northern lights are nearly out and the mist has come up */
    late: {
      ...NIGHT,
      aurora: 0.25,
      sun: [-0.3, 0.2, '#dfeaff', 0.03],
      mt: '#7288b8',
      off: [-3.2, 7, 5.5],
      key: ['#b0c6ff', 2.3],
      hemi: ['#546cb4', '#211e42', 1.55],
      fog: ['#142746', 7, 38],
    },
  },
  waste: {
    /** no shade anywhere: the sky is as dry as the ground */
    noon: {
      sky: ['#b8683c', '#e4ac6c', '#f8e2b4'],
      sun: [0.24, 0.44, '#fffae6', 0.05],
      cloud: ['#f3cf98', 0.35],
      key: ['#fff0cf', 3.0],
      hemi: ['#f2cda2', '#8c4636', 1.45],
      fog: ['#ebbf8a', 17, 88],
      ground: ['#b8603f', '#954a34', '#cb8054'],
      grass: ['#6e3322', '#c98a52'],
      mount: ['#9c4c38', '#e2a878', 0],
      rim: '#fff0c8',
      off: [2.6, 8, 4.6],
      wx: 0.25,
    },
    /** the sun stands on the edge of the waste, behind everybody */
    dusk: {
      sky: ['#12060e', '#5c1518', '#e8662c'],
      sun: [0.0, 0.1, '#ffd08a', 0.13],
      cloud: ['#2a0e14', 0.55],
      key: ['#ffb07a', 2.4],
      hemi: ['#b85a50', '#2e1426', 1.35],
      off: [-3.4, 4.2, 5.5],
      wx: 0.5,
      tufts: 0,
    },
    /** the ninth night: what is left of the light comes out of the ground */
    night: {
      sky: ['#07040c', '#1e0a16', '#7a2216'],
      sun: [-0.17, 0.2, '#e8563a', 0.05],
      stars: 0.7,
      cloud: ['#1c0a12', 0.7],
      key: ['#ffb493', 2.15],
      hemi: ['#a04a4c', '#331630', 1.4],
      fog: ['#4a1a1c', 12, 62],
      ground: ['#5c2620', '#3a161a', '#713326'],
      grass: ['#1c0a10', '#5a2119'],
      mount: ['#1f0d16', '#54201f', 0],
      rim: '#ff7a44',
      off: [-3.2, 6.6, 5.5],
    },
  },
  /** the ger is not lit through the door: before morning there is the stove and the lamp, in an empty one there is the moon in the roof ring */
  home: {
    dark: { key: ['#ffb066', 0.55], hemi: ['#8a6484', '#1e142a', 0.95], lamp: 3.2, lampAt: [0.05, 0.75, 0.3] },
    cold: { key: ['#8fa8e8', 0.7], hemi: ['#50619c', '#15122a', 0.75], lamp: 3.4 },
  },
  ger: {
    dark: { fog: ['#1a0f16', 13, 55], key: ['#ffd9a8', 1.95], hemi: ['#c09aa4', '#3c2844', 1.3], lamp: 3 },
    cold: {
      fog: ['#10142a', 12, 50],
      key: ['#c3d0ff', 1.9],
      hemi: ['#7886c0', '#30264a', 1.25],
      rim: '#9fc4ff',
      lamp: 3.4,
    },
  },
};
/** the same small hours out on the ice */
TIMES.khuvsgul.still = { ...TIMES.khuvsgul.late, tufts: 0, ground: ['#4f6f8c', '#3b5876', '#62809a'], fog: ['#18305a', 8, 46] };
/** the names of the hours, where the player may choose them */
export const HOURS = {
  morning: ['morning', 'өглөө'],
  sunset: ['sunset', 'нар жаргах үе'],
  overcast: ['before snow', 'цас орохын өмнө'],
  night: ['night', 'шөнө'],
  dawn: ['dawn', 'үүр'],
  clear: ['clear day', 'цэлмэг өдөр'],
  late: ['small hours', 'шөнө дунд'],
  still: ['small hours', 'шөнө дунд'],
  dusk: ['dusk', 'бүрий'],
  noon: ['white noon', 'халуун үд'],
  ice: ['northern lights', 'умардын туяа'],
  dark: ['before dawn', 'үүрийн өмнө'],
  cold: ['moonlight', 'сарны гэрэл'],
};
/** the hour that a place always has, by name: only the choice of an arena says it */
const PLAIN = {
  naadam: ['high noon', 'үд дунд'],
  orkhon: HOURS.sunset,
  altai: ['snowfall', 'цастай өдөр'],
  khuvsgul: HOURS.night,
  waste: ['red evening', 'улаан үдэш'],
  home: ['stove light', 'галын гэрэл'],
};
export const hourName = (stage, time) => (time ? HOURS[time] : PLAIN[stage]);
/** the arenas one can choose, each with its hours in the order of the day; first is the hour that is offered */
export const ARENAS = {
  naadam: { hours: ['morning', '', 'sunset'], first: '' },
  orkhon: { hours: ['dawn', 'clear', 'overcast', '', 'night'], first: '' },
  altai: { hours: ['dawn', '', 'sunset', 'night'], first: '' },
  khuvsgul: { hours: ['dawn', 'clear', 'ice', 'still'], first: 'ice' },
  waste: { hours: ['noon', '', 'dusk', 'night'], first: 'dusk' },
  home: { hours: ['', 'cold', 'dark'], first: '' },
};
/** what an arena has that the same place in the story does not */
const KIT = { orkhon: { water: 'river' }, altai: { poles: 9 }, khuvsgul: { water: 'ice' } };
/** every place out in the open as it always is, then its other hours: what may be left standing behind the choice of a fighter */
export const CHOICES = Object.entries(ARENAS)
  .filter(([p]) => p !== 'home')
  .flatMap(([p, { hours }]) => ['', ...hours.filter(Boolean)].map((h) => [p, h]));

// ---------- the nights of the story
const spot = (C) => ({
  stage: C.stage,
  time: C.time || '',
  air: C.air ?? 0, // the wind is dead until the last picture of the story
  absent: C.absent || null, // what is not there tonight: names of props, or 'fans', the crowd
  poles: C.poles || 0,
});
const NIGHTS = {};
SAGA.forEach((C, i) => {
  const id = C.id ?? i + 1;
  NIGHTS[id] = spot(C);
  if (C.alt) NIGHTS[id + 'b'] = spot({ ...C, ...C.alt });
  if (C.own) NIGHTS[C.own.id] = spot({ ...C, ...C.own });
  for (const { tag, nights } of Object.values(BY)) if (nights[id]) NIGHTS[id + tag] = spot({ ...C, ...nights[id] });
});
/** the place and the hour of a line of the story, from its id: a scene is lit the same wherever it is shown, also as an old tale */
export const ofLine = (id) => {
  const n = /^(?:saga_(\w+?)_|turn_)/.exec(id);
  return n ? NIGHTS[n[1] ?? 10] : null;
};
/** where we are now. The story knows it by itself; everywhere else the player has chosen */
export const where = (G) =>
  G.mode === 'story' && G.C
    ? spot(G.C)
    : {
        stage: G.stage,
        time: (G.coach ? '' : G.time) || '',
        air: 1,
        absent: null,
        poles: 0,
        ...(/^(cpu|two|train)$/.test(G.mode) && !G.coach && KIT[G.stage]), // an arena was chosen
      };
/** a cut in the place where we are has the light of the place, unless it says another time ('' is the light that the place always has) */
export const lit = (cuts, w) =>
  w
    ? cuts.map((c) => ({
        ...(c.set === w.stage && c.time === undefined ? { ...w, stage: undefined } : { air: c.set ? 0 : undefined }),
        ...c,
      }))
    : cuts;
