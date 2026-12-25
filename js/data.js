// The cast: stats, special moves, story. Text is [English, Mongolian].
const near = (o, p) => Math.abs(o.x - p.x);
export const CHARS = {
  khuder: {
    name: ['Khüder', 'Хүдэр'],
    title: ['Lion of the Gobi', 'Говийн арслан'],
    style: ['Bökh wrestler', 'Бөх'],
    color: '#d8343a',
    stage: 'naadam',
    hp: 1250,
    w: 0.33,
    h: 1.78,
    walk: 0.028,
    jump: 0.044,
    dash: 0.085,
    armour: 1,
    stats: [5, 2, 2],
    story: [
      'Khüder has never lost at Naadam, and he has never found out why the crowd went quiet the day his brother did not get up. He wrestles now for the ones who cannot stand.',
      'Хүдэр наадамд нэг ч удаа өвдөг шороодож үзээгүй. Гэвч ах нь босож ирээгүй тэр өдөр олон түмэн яагаад чимээгүй болсныг өнөө хүртэл мэдэхгүй явна. Одоо тэр босож чадахгүй болсон хүний төлөө зодоглодог.',
    ],
    line: ['Hold on with both hands. It is a long way down.', 'Хоёр гараараа сайн барь. Газар хол шүү.'],
    win: [
      'Here, take my hand. Another round, or do you want to lie there a little longer?',
      'Алив, гараа өг. Дахиад барилдах уу, жаахан хэвтэх үү?',
    ],
    lose: ['Nice throw!', 'Сайхан мэх!'],
    end: [
      'Khüder carries the ninth strand home on his shoulders. In the silent field he dances the eagle, slowly, for his brother. Halfway through, the wind joins in.',
      'Хүдэр ес дэх хялгасыг мөрлөөд нутагтаа буцжээ. Нам гүм дэвжээнд ахдаа зориулан аажуухан дэвлээ. Дэвээнийх нь дундуур салхи нийлж, хамт дэвж эхлэв.',
    ],
    fd: {
      lp: [5, 3, 17],
      clp: [5, 3, 17],
      lk: [7, 3, 21],
      clk: [7, 3, 20],
      hp: [10, 4, 31],
      hk: [12, 4, 35],
      chp: [8, 5, 37],
      chk: [10, 4, 35],
      jp: [7, 9, 30],
      jk: [8, 11, 32],
    }, // startup, active, total frames
    moves: {
      hp: { dmg: 84, box: [0.1, 1.12, 0.8, 1.6] },
      hk: { dmg: 88 },
      s1: {
        name: ['Earth Stomp', 'Газар доргиох'],
        tick: (f, p, o, F) => {
          if (f === 17) {
            F.ev('quake', { x: p.x + p.face * 0.5 });
            F.shoot(p, 'quake', {
              solo: 's1',
              x: p.x + p.face * 0.7,
              y: 0.15,
              vx: p.face * 0.085,
              w: 0.35,
              h: 0.3,
              life: 42,
              m: { dmg: 84, launch: [0.02, 0.085], bs: 14, low: 1, stop: 8, fx: 'dust' },
            });
          }
        },
      },
      s2: {
        name: ['Ram Charge', 'Хуц мөргөлт'],
        dmg: 112,
        box: [0, 0.75, 0.5, 1.6],
        adv: [10, 26, 0.1],
        halt: 1,
        launch: [0.075, 0.08],
        bs: 18,
        kb: 0.12,
        stop: 13,
        heavy: 1,
        big: 1,
      },
      s3: { name: ['Lift and Throw', 'Өргөж шидэх'], grab: 1.48, dmg: 205 },
      sup1: {
        name: ['Lion’s Palm', 'Арслангийн алга'],
        dmg: 185,
        box: [0, 1.35, 0.7, 1.7],
        adv: [7, 12, 0.11],
        launch: [0.1, 0.085],
        bs: 20,
        kb: 0.16,
        stop: 15,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'gold',
      },
      sup3: {
        name: ['As If Mother Is Watching', 'Ээж харж байгаа мэт'],
        cine: 1,
        dmg: 60,
        box: [0, 1.45, 0.3, 1.8],
        adv: [6, 11, 0.13],
        bs: 24,
        kb: 0.1,
        stop: 12,
        heavy: 1,
        sup: 1,
        fx: 'gold',
      },
      sup: {
        name: ['Garuda’s Descent', 'Гарьдын буулт'],
        dmg: 360,
        box: [-1.2, 1.7, 0, 1.7],
        launch: [0.05, 0.13],
        bs: 26,
        stop: 20,
        big: 1,
        sup: 1,
        heavy: 1,
        fx: 'gold',
        tick: (f, p, o, F) => {
          if (f > 48 && f <= 64) p.x += Math.sign(o.x - p.x) * Math.min(0.17, Math.max(0, near(o, p) - 0.7));
          if (f === 50) {
            p.vy = 0.055;
            p.y = 0.01;
          }
          if (f === 64) {
            p.y = 0;
            p.vy = 0;
            F.ev('quake', { x: p.x + p.face * 0.6, big: 1 });
          }
        },
      },
    },
  },
  nomin: {
    name: ['Nomin', 'Номин'],
    title: ['Marksman of the Khangai', 'Хангайн мэргэн'],
    style: ['Archer and falconer', 'Харваач, шувууч'],
    color: '#1fa5c4',
    stage: 'orkhon',
    hp: 915,
    w: 0.25,
    h: 1.72,
    walk: 0.037,
    jump: 0.056,
    dash: 0.105,
    stats: [3, 5, 4],
    story: [
      'Nomin’s falcon flew into the red waste and came back with a white horsehair in its claws. She is following the line it drew across the sky.',
      'Номингийн шонхор улаан цөл рүү нисэн одоод, савартаа цагаан хялгас атган буцаж ирэв. Шувууныхаа тэнгэрт татсан замыг Номин газраар мөшгөж явна.',
    ],
    line: [
      'You were dead at a hundred paces. I only came closer to look.',
      'Зуун алхмын цаана чи үхчихсэн байсан. Би зүгээр л ойртож харлаа.',
    ],
    win: ['And I brought nine arrows. I should’ve brought one.', 'Есөн сум авч гардаг би ч гэж дээ. Ганцыг л авах байж.'],
    lose: ['I missed.', 'Алдчихлаа.'],
    end: [
      'Her last arrow carries the strand up until nobody can see it. Nomin waits all night with her glove raised. At dawn two falcons land on it.',
      'Сүүлчийн сум нь хялгасыг дээш авч, нүднээс далд ортол одов. Номин бээлийтэй гараа өргөөд шөнөжин зогслоо. Үүр цайхад гар дээр нь хоёр шонхор суужээ.',
    ],
    fd: {
      lp: [4, 3, 14],
      clp: [4, 3, 14],
      lk: [5, 3, 17],
      clk: [5, 3, 16],
      hp: [8, 4, 27],
      hk: [10, 4, 31],
      chp: [7, 5, 34],
      chk: [8, 4, 31],
      jp: [5, 8, 27],
      jk: [6, 11, 30],
      sup1: [10, 12, 50],
      sup: [32, 46, 108],
    }, // startup, active, total frames
    moves: {
      hp: { box: [0.1, 1.32, 0.7, 1.65] },
      lk: { box: [0.1, 1.16, 0.55, 1.15] },
      hk: { box: [0.1, 1.28, 0.8, 1.9] },
      s1: {
        name: ['Sky Arrow', 'Тэнгэрийн сум'],
        tick: (f, p, o, F) => {
          if (f === 14)
            F.shoot(p, 'arrow', {
              solo: 's1',
              x: p.x + p.face * 0.8,
              y: 1.38,
              vx: p.face * 0.16,
              w: 0.3,
              h: 0.1,
              clash: 1,
              m: { dmg: 66, hs: 19, bs: 14, kb: 0.07, stop: 7, hit: 'H' },
            });
        },
      },
      s2: {
        name: ['Rising Kick', 'Хөөрөх өшиглөлт'],
        dmg: 58,
        box: [0, 0.85, 0.6, 2.3],
        launch: [0.03, 0.115],
        multi: 6,
        bs: 16,
        stop: 9,
        heavy: 1,
        tick: (f, p) => {
          if (f === 1) p.inv = 7;
          if (f === 4) {
            p.vy = 0.1;
            p.y = 0.01;
            p.vx = p.face * 0.03;
          }
        },
      },
      s3: {
        name: ['Falcon Dive', 'Шонхорын шумбалт'],
        tick: (f, p, o, F) => {
          if (f === 20) {
            const tx = o.x;
            F.shoot(p, 'falcon', {
              solo: 's3',
              x: tx - p.face * 2.6,
              y: 3.4,
              vx: p.face * 0.115,
              vy: -0.105,
              w: 0.3,
              h: 0.3,
              life: 60,
              hits: 2, // it strikes once and flies on: she has to wait until it is back before she can send it again
              every: 999,
              m: { dmg: 84, launch: [0.03, 0.07], bs: 16, over: 1, stop: 9 },
              think: (q) => {
                if (q.y < 0.75 && q.vy < 0) q.vy = 0.06;
                if (/^(hit|launch|ground|thrown)$/.test(q.o.state)) q.dead = true; // nobody is left to point it at anybody
              },
            });
          }
        },
      },
      sup1: {
        name: ['Three Arrows', 'Гурван сум'],
        tick: (f, p, o, F) => {
          if (f === 10 || f === 15 || f === 20) {
            const l = f === 20;
            F.shoot(p, 'arrow', {
              x: p.x + p.face * 0.8,
              y: 1.38 - (f - 10) * 0.02,
              vx: p.face * 0.24,
              w: 0.34,
              h: 0.2,
              gold: 1,
              m: {
                dmg: l ? 78 : 52,
                hs: 26,
                bs: 14,
                kb: l ? 0.07 : 0.015,
                stop: 4,
                hit: 'H',
                sup: 1,
                fx: 'gold',
                ...(l ? { launch: [0.08, 0.08] } : {}),
              },
            });
          }
        },
      },
      sup3: {
        name: ['What Is Behind It', 'Түүний цаана юу байна'],
        cine: 1,
        dmg: 60,
        box: [0, 1.4, 0.3, 2.1],
        adv: [4, 10, 0.16],
        bs: 24,
        kb: 0.1,
        stop: 10,
        heavy: 1,
        sup: 1,
        fx: 'gold',
      },
      sup: {
        name: ['Nine Arrows', 'Есөн сум'],
        tick: (f, p, o, F) => {
          const i = (f - 33) / 5;
          if (f >= 33 && i <= 9 && Number.isInteger(i) && i < 9)
            F.shoot(p, 'arrow', {
              x: p.x + p.face * 0.8,
              y: 1.38 + (((i * 5) % 3) - 1) * 0.14,
              vx: p.face * 0.24,
              w: 0.34,
              h: 0.22,
              gold: 1,
              m: {
                dmg: i === 8 ? 84 : 37,
                hs: 26,
                bs: 16,
                kb: i === 8 ? 0.1 : 0.012,
                stop: 3,
                hit: i % 2 ? 'H' : 'L',
                sup: 1,
                fx: 'gold',
                ...(i === 8 ? { launch: [0.07, 0.1] } : {}),
              },
            });
        },
      },
    },
  },
  tomor: {
    name: ['Tömör', 'Төмөр'],
    title: ['The last kheshig', 'Сүүлчийн хишигтэн'],
    style: ['Sabre and lamellar', 'Илдчин'],
    color: '#d9a441',
    stage: 'altai',
    hp: 1060,
    w: 0.28,
    h: 1.86,
    walk: 0.033,
    jump: 0.05,
    dash: 0.1,
    stats: [4, 4, 3],
    story: [
      'The kheshig guarded the nine banners. Tömör was on watch the night they were cut. He woke with the shears in his own hand.',
      'Есөн цагаан тугийг хишигтэн сахидаг байжээ. Хялгасыг нь хайчилсан шөнө манаанд Төмөр гарсан байв. Нэг сэрэхэд нь хайч өөрийнх нь гарт байлаа.',
    ],
    line: ['When this sword is drawn, somebody does not go home.', 'Энэ илд хуйнаасаа гарвал нэг хүн гэртээ харьдаггүй.'],
    win: ['Well, if you’ve had enough, I’m going back to my post.', 'За, ханасан бол би манаандаа буцлаа шүү.'],
    lose: ['Not yet.', 'Дуусаагүй шүү.'],
    end: [
      'Tömör ties the last strand back with his own hands, sits down under the banner, and sleeps for the first time in a year. Nobody wakes him.',
      'Төмөр сүүлчийн хялгасыг өөрийн гараар буцаан уяад, тугийн дор суув. Бүтэн жил нойр үзээгүй хүн суусан чигтээ нойрсжээ. Түүнийг хэн ч сэрээсэнгүй.',
    ],
    fd: {
      lp: [5, 3, 15],
      clp: [5, 3, 16],
      lk: [6, 3, 18],
      clk: [6, 3, 18],
      hp: [9, 5, 31],
      hk: [11, 4, 33],
      chp: [7, 6, 36],
      chk: [9, 4, 33],
      jp: [7, 8, 29],
      jk: [7, 11, 31],
      sup: [46, 36, 122],
    }, // startup, active, total frames
    moves: {
      hp: { dmg: 76, box: [0.2, 1.66, 0.6, 1.7], fx: 'slash' },
      chp: { box: [0, 1.22, 0.5, 2.5], fx: 'slash' },
      jp: { box: [0, 1.35, 0.2, 1.45], fx: 'slash' },
      s1: {
        name: ['Wind Cut', 'Салхин цавчилт'],
        dmg: 116,
        box: [0, 1.75, 0.8, 1.6],
        adv: [13, 19, 0.16],
        hs: 26,
        bs: 16,
        kb: 0.1,
        stop: 12,
        hit: 'H',
        heavy: 1,
        fx: 'slash',
        big: 1,
      },
      s2: {
        name: ['Lightning Edge', 'Аянгын ир'],
        dmg: 104,
        box: [-0.1, 1.05, 0.4, 2.7],
        launch: [0.03, 0.125],
        bs: 16,
        stop: 13,
        heavy: 1,
        fx: 'slash',
        big: 1,
        tick: (f, p) => {
          if (f === 1) p.inv = 9;
          if (f === 5) {
            p.vy = 0.105;
            p.y = 0.01;
            p.vx = p.face * 0.025;
          }
        },
      },
      s3: {
        name: ['Whirlwind', 'Хуй салхи'],
        dmg: 42,
        box: [-1.35, 1.4, 0.3, 1.2],
        multi: 8,
        adv: [8, 32, 0.042],
        hs: 20,
        bs: 13,
        kb: 0.02,
        stop: 6,
        hit: 'L',
        heavy: 1,
        fx: 'slash',
      },
      sup1: {
        name: ['Twin Cut', 'Хос цавчилт'],
        dmg: 100,
        box: [0, 1.6, 0.5, 2.2],
        multi: 7,
        adv: [5, 16, 0.1],
        launch: [0.045, 0.075],
        bs: 18,
        kb: 0.06,
        stop: 9,
        heavy: 1,
        sup: 1,
        fx: 'slash',
      },
      sup3: {
        name: ['The Watch', 'Манаа'],
        cine: 1,
        dmg: 60,
        box: [0, 1.75, 0.4, 1.8],
        adv: [9, 14, 0.2],
        bs: 24,
        kb: 0.1,
        stop: 10,
        heavy: 1,
        sup: 1,
        fx: 'slash',
      },
      sup: {
        name: ['Charge of the Kheshig', 'Хишигтний довтолгоо'],
        tick: (f, p, o, F) => {
          if (f >= 42 && f <= 74 && (f - 42) % 8 === 0) {
            const i = (f - 42) / 8;
            F.shoot(p, 'rider', {
              x: p.x - p.face * 4.6,
              y: 0.9,
              vx: p.face * 0.26,
              w: 0.7,
              h: 0.9,
              z: [-0.5, 0.5, -0.9, 0.25, -0.15][i],
              life: 70,
              m: {
                dmg: i === 4 ? 120 : 62,
                launch: i === 4 ? [0.09, 0.12] : [0.035, 0.06],
                bs: 14,
                kb: 0.02,
                stop: 5,
                sup: 1,
                big: i === 4,
                fx: 'gold',
              },
            });
          }
        },
      },
    },
  },
  tselmeg: {
    name: ['Tselmeg', 'Цэлмэг'],
    title: ['Drum of the eternal sky', 'Мөнх тэнгэрийн хэнгэрэг'],
    style: ['Udgan, shaman', 'Удган'],
    color: '#8a5be0',
    stage: 'khuvsgul',
    hp: 960,
    w: 0.26,
    h: 1.74,
    walk: 0.031,
    jump: 0.052,
    dash: 0.1,
    stats: [4, 5, 3],
    story: [
      'The spirits stopped answering Tselmeg’s drum the night the wind dropped. Only one voice still comes through, and it is asking her to open the door.',
      'Салхи намдсан шөнөөс хойш онгод Цэлмэгийн хэнгэрэгт хариулахаа больжээ. Ганц хоолой л ирсээр, хаалгаа тайлж өгөөч хэмээн гуйна.',
    ],
    line: ['Something behind you has just sat up. Do not turn round.', 'Ард чинь нэг юм сая өндийлөө. Бүү эргэж хар.'],
    win: ['You can open your eyes now. Just keep them on me.', 'Одоо нүдээ нээж болно оо. Гэхдээ намайг л хараарай.'],
    lose: ['Behind you…', 'Ард чинь…'],
    end: [
      'She hangs the strand inside her drum and strikes it once. From every valley on the steppe, something strikes back.',
      'Цэлмэг хялгасыг хэнгэргийнхээ дотор өлгөөд, ганц удаа цохив. Талын хөндий бүрээс хариу цохих чимээ ирлээ.',
    ],
    fd: {
      lp: [4, 3, 15],
      clp: [5, 3, 16],
      lk: [6, 3, 18],
      clk: [5, 3, 17],
      hp: [9, 4, 28],
      hk: [11, 4, 32],
      chp: [7, 5, 34],
      chk: [9, 4, 32],
      jp: [6, 9, 28],
      jk: [6, 11, 30],
      sup: [40, 48, 116],
    }, // startup, active, total frames
    moves: {
      hp: { box: [0.1, 1.18, 0.8, 1.7] },
      s1: {
        name: ['Wolf Spirit', 'Чонын онгод'],
        tick: (f, p, o, F) => {
          if (f === 15) {
            F.ev('drum', { x: p.x + p.face * 0.7, y: 1.4 });
            F.shoot(p, 'wolf', {
              solo: 's1',
              x: p.x + p.face * 0.7,
              y: 0.55,
              vx: p.face * 0.105,
              w: 0.5,
              h: 0.45,
              life: 80,
              clash: 1,
              m: { dmg: 64, hs: 24, bs: 16, kb: 0.08, stop: 9, hit: 'L', fx: 'spirit' },
            });
          }
        },
      },
      s2: {
        name: ['Vanish', 'Алга болох'],
        dmg: 70,
        box: [-0.8, 0.8, 0.5, 1.7],
        hs: 22,
        bs: 13,
        kb: 0.06,
        stop: 9,
        hit: 'H',
        heavy: 1,
        fx: 'spirit',
        tick: (f, p, o, F) => {
          if (f === 3) F.ev('vanish', { x: p.x });
          p.vis = f > 3 && f < 13 ? 0 : 1;
          if (f <= 13) p.inv = 2;
          if (f === 10) {
            const s = Math.sign(o.x - p.x) || 1;
            let nx = o.x + s * 0.95;
            if (Math.abs(nx) > F.wall - 0.1) nx = o.x - s * 0.95;
            p.x = nx;
            p.face = Math.sign(o.x - p.x) || 1;
          }
          if (f === 12) F.ev('vanish', { x: p.x });
        },
      },
      s3: {
        name: ['Sky Strike', 'Тэнгэрийн цохилт'],
        tick: (f, p, o, F) => {
          if (f === 12) {
            p.data.x = o.x;
            F.shoot(p, 'mark', { solo: 's3', x: o.x, life: 12, from: 999, m: {} });
          }
          if (f === 23)
            F.shoot(p, 'bolt', {
              x: p.data.x,
              y: 1.6,
              w: 0.36,
              h: 1.7,
              life: 16,
              to: 6,
              m: { dmg: 92, launch: [0.015, 0.1], bs: 18, stop: 11, fx: 'spirit', big: 1 },
            });
        },
      },
      sup1: {
        name: ['Ring of Lightning', 'Аянгын тойрог'],
        dmg: 175,
        box: [-1.25, 1.3, 0, 2.6],
        launch: [0.05, 0.115],
        bs: 20,
        kb: 0.1,
        stop: 13,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'spirit',
        tick: (f, p, o, F) => {
          if (f === 9) F.ev('ring', { x: p.x });
        },
      },
      sup3: {
        name: ['Who Is Knocking', 'Хэн тогшив'],
        cine: 1,
        dmg: 60,
        box: [0, 1.7, 0.4, 1.9],
        adv: [7, 11, 0.12],
        bs: 24,
        kb: 0.1,
        stop: 10,
        heavy: 1,
        sup: 1,
        fx: 'spirit',
      },
      sup: {
        name: ['Wrath of Tenger', 'Тэнгэрийн хилэн'],
        tick: (f, p, o, F) => {
          if (f >= 34 && f <= 82 && (f - 34) % 8 === 0) {
            const i = (f - 34) / 8;
            F.shoot(p, 'bolt', {
              x: o.x + (F.rnd() - 0.5) * 0.3,
              y: 1.9,
              w: 0.5,
              h: 2,
              life: 14,
              to: 5,
              big: 1,
              m: {
                dmg: i === 6 ? 96 : 46,
                hs: 30,
                launch: i === 6 ? [0.06, 0.13] : [0.004, 0.045],
                bs: 20,
                kb: 0.02,
                stop: 5,
                sup: 1,
                fx: 'spirit',
              },
            });
          }
          p.inv = f < 80 ? 2 : 0;
        },
      },
    },
  },
  salkhi: {
    name: ['Salkhi', 'Салхи'],
    title: ['The horse who kept running', 'Зогсоогүй морь'],
    style: ['Naadam race horse', 'Хурдан морь'],
    color: '#d98a2e',
    stage: 'orkhon',
    voice: 'boy',
    hp: 1170,
    w: 0.42,
    h: 1.62,
    walk: 0.04,
    jump: 0.062,
    dash: 0.125,
    stats: [4, 3, 5],
    fd: {
      lp: [5, 3, 16],
      clp: [5, 3, 17],
      lk: [7, 3, 20],
      clk: [6, 3, 19],
      hp: [10, 4, 31],
      hk: [13, 4, 36],
      chp: [8, 5, 38],
      chk: [10, 4, 34],
      jp: [6, 10, 30],
      jk: [7, 12, 32],
      sup: [32, 45, 124],
    },
    story: [
      'Temüülen is nine and has never lost a race, because of Salkhi. The night the wind dropped every herd on the steppe stood still. Salkhi kept running, and she would not say where to.',
      'Тэмүүлэн есөн настай. Уралдаанд нэг ч хоцроогүй нь Салхи гүүнийх нь буян юм. Салхи намдсан шөнө талын адуу бүгд зогтусав. Гүү л ганцаар давхисаар, хаашаа гэдгээ ч хэлсэнгүй.',
    ],
    line: ['She has already chosen the place where you fall!', 'Чамайг хаана унагахаа Салхи хэдийнээ сонгочихсон!'],
    win: [
      'Salkhi, should we go back and show them where the finish was?',
      'Салхи минь, хоёулаа буцаж очоод бариа хаана байсныг зааж өгөх үү?',
    ],
    lose: ['Salkhi!', 'Салхи минь!'],
    end: [
      'Salkhi runs out onto the steppe with the ninth strand in her mane, and behind her, one after another, the herds begin to move. Temüülen runs after them all, shouting that he won.',
      'Салхи ес дэх хялгасыг дэлэндээ зүүгээд тал руу цахилан одоход, араас нь адуун сүрэг дараа дараагаар хөдлөв. Хамгийн ард Тэмүүлэн «Би түрүүллээ!» гэж орилсоор гүйж явлаа.',
    ],
    moves: {
      lp: { box: [0.3, 1.42, 0.9, 1.7] },
      clp: { box: [0.3, 1.42, 0.4, 1.2] },
      lk: { box: [0.2, 1.35, 0.5, 1.2] },
      clk: { box: [0.2, 1.38, 0, 0.45] },
      hp: { dmg: 78, box: [0.2, 1.52, 0.7, 1.7] },
      hk: { dmg: 86, box: [0.1, 1.45, 0.7, 2.0] },
      chp: { box: [0, 1.22, 0.5, 2.5] },
      chk: { box: [0.1, 1.42, 0, 0.5] },
      jp: { box: [0, 1.3, 0.1, 1.5] },
      jk: { box: [-0.1, 1.22, 0, 1.3] },
      s1: {
        name: ['Dust of the Finish Line', 'Барианы тоос'],
        tick: (f, p, o, F) => {
          if (f === 14) {
            F.ev('quake', { x: p.x + p.face * 0.7 });
            F.shoot(p, 'quake', {
              solo: 's1',
              x: p.x + p.face * 1.0,
              y: 0.3,
              vx: p.face * 0.12,
              w: 0.4,
              h: 0.45,
              life: 30,
              m: { dmg: 70, hs: 25, bs: 17, kb: 0.06, stop: 9, hit: 'L', fx: 'dust' },
            });
          }
        },
      },
      s2: {
        name: ['Gallop', 'Давхилт'],
        dmg: 36,
        box: [0, 1.25, 0.3, 1.7],
        multi: 7,
        adv: [11, 32, 0.125],
        hs: 24,
        bs: 15,
        kb: 0.1,
        stop: 5,
        hit: 'H',
        heavy: 1,
        big: 1,
      },
      s3: {
        name: ['Double Hoof', 'Хос туурай'],
        dmg: 128,
        box: [-0.1, 1.62, 0.5, 1.8],
        launch: [0.085, 0.095],
        bs: 19,
        kb: 0.11,
        stop: 15,
        heavy: 1,
        big: 1,
      },
      sup1: {
        name: ['Tümen Ekh', 'Түмэн эх'],
        dmg: 66,
        box: [0, 1.5, 0.2, 1.9],
        multi: 6,
        adv: [9, 28, 0.17],
        launch: [0.075, 0.062],
        bs: 18,
        kb: 0.08,
        stop: 6,
        heavy: 1,
        sup: 1,
        fx: 'gold',
      },
      sup3: {
        name: ['Nobody Is Holding On', 'Хэн ч бариагүй'],
        cine: 1,
        dmg: 60,
        box: [0, 1.75, 0.3, 1.9],
        adv: [6, 11, 0.14],
        bs: 24,
        kb: 0.1,
        stop: 11,
        heavy: 1,
        sup: 1,
        fx: 'gold',
      },
      sup: {
        name: ['The Whole Herd', 'Бүх сүрэг'],
        tick: (f, p, o, F) => {
          if (f >= 32 && f <= 76 && (f - 32) % 5 === 0) {
            const i = (f - 32) / 5;
            if (i < 9)
              F.shoot(p, 'herd', {
                x: p.x - p.face * 4.8,
                y: 0.8,
                vx: p.face * (0.25 + (i % 3) * 0.02),
                w: 0.7,
                h: 0.8,
                z: [-0.5, 0.5, -1.0, 0.2, -0.2, 0.7, -0.8, 0.4, 0][i],
                life: 72,
                m: {
                  dmg: i === 8 ? 96 : 34,
                  hs: 28,
                  launch: i === 8 ? [0.09, 0.12] : [0.03, 0.052],
                  bs: 14,
                  stop: 4,
                  sup: 1,
                  big: i === 8,
                  fx: 'spirit',
                },
              });
          }
        },
      },
    },
  },
  suren: {
    name: ['Süren', 'Сүрэн'],
    title: ['Keeper of the ninth banner', 'Ес дэх тугийг сахигч'],
    style: ['Banner pole and horsehair rope', 'Тугийн иш, хялгасан дээс'],
    color: '#7d8a96',
    stage: 'altai',
    hp: 1060,
    w: 0.28,
    h: 1.8,
    walk: 0.029,
    jump: 0.049,
    dash: 0.088,
    stats: [4, 5, 1],
    story: [
      'Süren’s family has looked after the nine white banners for eight hundred years. One morning she found them cut. She has pulled the ninth pole out of the ground and gone to find out who did it.',
      'Сүрэнгийн удам есөн цагаан тугийг найман зуун жил сахижээ. Нэг өглөө очиход хялгас нь хайчлагдсан байв. Тэр ес дэх тугийн ишийг газраас сугалж аваад, хэн ингэснийг олохоор мордов.',
    ],
    line: ['This pole has driven better than you into the ground.', 'Энэ иш чамаас дээр хүнийг газарт шигтгэсэн.'],
    win: ['Stand up. Salute the banner and go back the way you came.', 'Бос. Тугт ёслоод, ирсэн замаараа буц.'],
    lose: ['Foul!', 'Дүрэм зөрчлөө!'],
    end: [
      'Süren sets the pole back in its place and ties the hair to it, one strand at a time, as her grandmother showed her. When the wind comes, she takes her hand away.',
      'Сүрэн ишийг байранд нь босгоод, эмээгийнхээ заасан ёсоор хялгасыг нэг нэгээр нь уяв. Салхи ирэхэд тэр гараа тугнаас авлаа.',
    ],
    fd: {
      lp: [6, 3, 20],
      clp: [6, 3, 20],
      lk: [8, 3, 23],
      clk: [7, 3, 21],
      hp: [12, 4, 35],
      hk: [14, 4, 38],
      chp: [9, 5, 38],
      chk: [12, 4, 39],
      jp: [7, 9, 30],
      jk: [9, 11, 33],
    }, // startup, active, total frames
    // the iron is 2.2 m away from the hands: the long blows pass over whoever stands inside them
    moves: {
      lp: { dmg: 33, hs: 20, box: [0.3, 1.45, 0.95, 1.5] },
      clp: { dmg: 30, hs: 19, box: [0.3, 1.45, 0.55, 1.1] },
      lk: { dmg: 42, box: [0.1, 1.12, 0.55, 1.2], kb: 0.06 },
      clk: { box: [0.1, 1.08, 0, 0.4] },
      hp: { dmg: 76, box: [0.55, 1.95, 0.9, 1.55] },
      hk: { dmg: 84, hs: 32, box: [0.4, 1.85, 0.8, 1.6] },
      chp: { dmg: 68, box: [0.1, 1.2, 0.4, 2.6] },
      chk: { dmg: 64, box: [0.4, 1.95, 0, 0.45] },
      jp: { box: [0.1, 1.35, -0.1, 1.25] },
      jk: { box: [0, 1.15, 0.1, 1.2] },
      s1: {
        name: ['The Ground Answers', 'Газар хариулна'],
        d: [
          'She puts the pole down, and the ground breaks a few steps ahead of her. Crouch to block it.',
          'Ишээ газарт тулахад хэдэн алхмын цаана газар хагарна. Сууж хаана.',
        ],
        tick: (f, p, o, F) => {
          if (f === 20) {
            F.ev('plant', { x: p.x + p.face * 0.55, p });
            F.shoot(p, 'answer', {
              solo: 's1',
              x: p.x + p.face * 1.95,
              y: 0.45,
              w: 0.5,
              h: 0.5,
              from: 5,
              to: 11,
              life: 16,
              m: { dmg: 86, launch: [0.012, 0.1], bs: 16, low: 1, stop: 11, big: 1, fx: 'dust' },
            });
          }
        },
      },
      s2: {
        name: ['The Thrust That Stops', 'Тас зогсоох хатгалт'],
        d: [
          'One step, and all of the pole. It passes over whoever stands too close.',
          'Нэг алхаад ишээ бүтнээр нь хатгана. Хэт ойр байвал онохгүй.',
        ],
        dmg: 114,
        box: [0.85, 2.35, 0.8, 1.5],
        adv: [13, 16, 0.06],
        hs: 28,
        bs: 17,
        kb: 0.13,
        stop: 15,
        hit: 'H',
        heavy: 1,
        big: 1,
      },
      s3: {
        name: ['Horsehair Rope', 'Хялгасан дээс'],
        d: ['The rope catches a wrist and drags its owner in', 'Дээс бугуйнаас нь ороож, наашаа чирнэ'],
        dmg: 58,
        box: [0.5, 2.3, 0.7, 1.45],
        hs: 31,
        bs: 14,
        kb: 0.03,
        pull: 1,
        stop: 9,
        hit: 'L',
        heavy: 1,
        fx: 'hair',
      },
      sup1: {
        name: ['Over the Pole', 'Ишээ түшин харайх'],
        d: ['She vaults on the pole, both heels first', 'Ишээ тулж харайгаад хоёр өсгийгөөр буулгана'],
        dmg: 184,
        box: [0, 1.3, 0.4, 2],
        adv: [9, 20, 0.12],
        launch: [0.095, 0.085],
        bs: 20,
        kb: 0.14,
        stop: 15,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'dust',
      },
      sup3: {
        name: ['Eight Hundred Years', 'Найман зуун жил'],
        d: ['The rope, the sweep, the silence, and the ninth banner', 'Дээс, хадалт, нам гүм, тэгээд ес дэх туг'],
        cine: 1,
        dmg: 60,
        box: [0.2, 2.4, 0.6, 1.6],
        adv: [8, 11, 0.06],
        bs: 24,
        kb: 0.1,
        stop: 13,
        heavy: 1,
        sup: 1,
        fx: 'dust',
      },
      sup: {
        name: ['The Wind That Is Not There', 'Үгүй болсон салхи'],
        d: [
          'She lifts the empty pole. Nothing moves. Then the ground breaks, further and further away.',
          'Хоосон ишээ өргөнө. Юу ч хөдлөхгүй. Дараа нь газар цааш цаашаа хагарна.',
        ],
        tick: (f, p, o, F) => {
          if (f === 46) F.ev('plant', { x: p.x + p.face * 0.5, p, big: 1 });
          const i = (f - 46) / 7;
          if (i >= 0 && i < 6 && Number.isInteger(i))
            F.shoot(p, 'answer', {
              x: p.x + p.face * (0.75 + i * 0.95),
              y: 0.9,
              w: 0.62,
              h: 1,
              from: 3,
              to: 10,
              life: 14,
              big: i === 5,
              m: {
                dmg: 105,
                launch: [0.055, 0.085],
                bs: 20,
                stop: 6,
                sup: 1,
                big: 1,
                fx: 'dust',
              },
            });
        },
      },
    },
  },
  erkhem: {
    name: ['Erkhem', 'Эрхэм'],
    title: ['Elephant of the front row', 'Түрүү эгнээний заан'],
    style: ['Catch wrestler', 'Мэхийн бөх'],
    color: '#3f66b8',
    stage: 'naadam',
    hp: 1280,
    w: 0.28,
    h: 1.85,
    walk: 0.034,
    jump: 0.052,
    dash: 0.108,
    stats: [5, 1, 3],
    story: [
      'Erkhem sat in the front row, next in line, on the day Khüder put his own brother down in the ninth round. He says that the title belongs to a dead man, and he has come to say it where everybody can hear.',
      'Хүдэр төрсөн ахыгаа есийн даваанд тавьсан тэр өдөр Эрхэм түрүү эгнээнд, дараагийн ээлжээ хүлээж суусан. Тэр цол нас барсан хүнийх гэж Эрхэм хэлдэг. Одоо олны сонсох газар дахин хэлэхээр ирлээ.',
    ],
    line: ['Swing. I only need your arm once.', 'Далай. Гар чинь надад ганц удаа л хэрэгтэй.'],
    win: ['Want another bout? I’ll throw you the other way this time.', 'Ахиад барилдъя гэвэл нөгөө тал руу чинь хаяад өгье.'],
    lose: ['One more.', 'Дахиад үзье.'],
    end: [
      'Erkhem goes home with the silk round his neck. At the next Naadam he sits in the front row again, and leaves the place beside him empty.',
      'Эрхэм хүзүүндээ торгоо зүүгээд нутагтаа буцав. Дараагийн наадамд тэр дахиад л түрүү эгнээнд суулаа. Хажуугийн суудлыг нь хэн ч эзэлсэнгүй.',
    ],
    fd: {
      lp: [5, 3, 16],
      clp: [5, 3, 16],
      lk: [6, 3, 19],
      clk: [6, 3, 20],
      hp: [8, 4, 29],
      hk: [11, 4, 33],
      chp: [7, 5, 35],
      chk: [9, 4, 34],
      s1: [4, 18, 43],
      s2: [11, 4, 38],
      s3: [12, 5, 44],
      jp: [7, 9, 30],
      jk: [8, 11, 32],
    }, // startup, active, total frames
    moves: {
      lp: { dmg: 32, box: [0.1, 1.04, 1.05, 1.6] },
      clp: { box: [0.1, 1.04, 0.7, 1.2] },
      clk: { dmg: 30 },
      hp: { dmg: 84, box: [0.1, 1.12, 0.9, 1.65] },
      hk: { dmg: 88, box: [0.1, 1.14, 0.6, 1.5] },
      chp: { dmg: 74, box: [0, 1.0, 0.5, 2.35] },
      chk: { dmg: 72, box: [0.1, 1.28, 0, 0.45] },
      throw: {
        // хавсрах: a leg across theirs, and over
        hold: {
          clip: 'throwHit',
          turn: [30],
          back: 1.0,
          vic: {
            flip: 1,
            path: [
              [0, null, 0],
              [10, 0.6, 0],
              [16, 0.4, 0.22],
              [22, -0.12, 0.55],
              [28, -0.98, 0, 'i'],
            ],
            clips: [[0, 'thrown', 0, 1, 28]],
            dmg: [[28, 130]],
          },
        },
      },
      s1: {
        name: ['The Open Hands', 'Тосох гар'],
        d: [
          'He waits. A hand, a foot or a blade that comes now, high or middle, is caught and thrown with its owner. A throw, a low blow, a shot or patience beats it.',
          'Хүлээнэ. Энэ үед дээгүүр, дундуур ирсэн гар, хөл, зэвсгийг барьж аваад эзэнтэй нь хаяна. Барьц, доогуур цохилт, сум, эсвэл тэвчээр үүнийг ялна.',
        ],
        catch: 1,
        dmg: 205,
        hold: {
          clip: 'catch',
          turn: [32],
          back: 1.1,
          stop: 8,
          big: 1,
          vic: {
            flip: 1,
            // first nothing at all: they stand there with the arm they gave him
            path: [
              [0, null, 0],
              [9, 0.78, 0],
              [17, 0.4, 0.28],
              [24, -0.12, 0.8],
              [30, -1.02, 0, 'i'],
            ],
            clips: [
              [0, null, 0, 0, 99],
              [10, 'thrown', 6, 1.15, 28],
            ],
            dmg: [[30, 205]],
          },
        },
      },
      s2: {
        name: ['The Elbow Goes First', 'Тохой түрүүлнэ'],
        d: ['One step in, and the point of the elbow', 'Нэг алхам дотогш, тохойн үзүүрээр'],
        dmg: 106,
        box: [0, 1.0, 0.8, 1.6],
        adv: [5, 11, 0.105],
        launch: [0.055, 0.075],
        bs: 16,
        kb: 0.1,
        stop: 14,
        heavy: 1,
        big: 1,
      },
      s3: {
        name: ['The Hook', 'Дэгээ'],
        d: [
          'Low. His foot goes behind the heel, and he comes down on top of the fall.',
          'Доогуур. Өсгийг нь дэгээдээд, унахад нь дээрээс нь бүх жингээрээ дарна.',
        ],
        dmg: 46,
        box: [0.1, 1.32, 0, 0.45],
        adv: [7, 12, 0.04],
        low: 1,
        hs: 24,
        bs: 13,
        kb: 0.05,
        stop: 9,
        hit: 'L',
        heavy: 1,
        hold: {
          clip: 'hook',
          back: 0.9,
          vic: {
            path: [
              [0, null, 0],
              [6, 0.7, 0.05],
              [17, 0.98, 0, 'i'],
            ],
            clips: [[0, 'launch', 0, 0.9, 18]],
            dmg: [[17, 112]],
          },
        },
      },
      sup1: {
        name: ['All of Him', 'Бүтэн биеэрээ'],
        d: ['The shoulder, and everything that is behind it', 'Мөр, тэгээд мөрний цаадах бүх жин'],
        dmg: 186,
        box: [0, 1.25, 0.5, 1.7],
        adv: [6, 13, 0.11],
        launch: [0.1, 0.085],
        bs: 20,
        kb: 0.15,
        stop: 15,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'dust',
      },
      sup3: {
        name: ['The Field Goes Quiet', 'Талбай нам гүм'],
        d: ['Two men lean on each other. Nobody claps.', 'Хоёр хүн бие биеэ түшнэ. Хэн ч алга ташихгүй.'],
        cine: 1,
        dmg: 60,
        box: [0, 1.4, 0.3, 1.8],
        adv: [6, 11, 0.12],
        bs: 24,
        kb: 0.1,
        stop: 12,
        heavy: 1,
        sup: 1,
        fx: 'dust',
      },
      sup: {
        name: ['Once Left, Once Right', 'Нэг зүүн, нэг баруун'],
        d: [
          'He runs in and takes hold, throws them to one side, picks them up and throws them to the other.',
          'Дайран орж барьж аваад нэг тийш нь хаяна. Тэгээд өргөж аваад нөгөө тийш нь хаяна.',
        ],
        dmg: 70,
        box: [0, 1.0, 0.4, 1.7],
        adv: [8, 34, 0.105],
        halt: 1,
        bs: 22,
        kb: 0.08,
        stop: 12,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'dust',
        hold: {
          clip: 'both',
          turn: [24, 60],
          back: 1.1,
          big: 1,
          vic: {
            path: [
              [0, null, 0],
              [6, 0.55, 0.02],
              [14, 0.05, 0.55],
              [22, -1.0, 0, 'i'],
              [29, -0.95, 0],
              [40, -0.62, 0.55],
              [48, -0.05, 1.32],
              [52, 0.05, 1.36],
              [58, 1.05, 0, 'i'],
            ],
            clips: [
              [0, 'thrown', 6, 1, 28],
              [22, 'ground', 4, 1, 12],
              [32, 'launch', 4, 1, 34, 1],
            ],
            dmg: [
              [22, 100],
              [58, 200],
            ],
          },
        },
      },
    },
  },
  zairan: {
    name: ['Zairan', 'Зайран'],
    title: ['The door that was never closed', 'Хаагаагүй хаалга'],
    style: ['Shaman of the black side', 'Хар зүгийн бөө'],
    color: '#7a2434',
    stage: 'khuvsgul',
    hp: 1170,
    w: 0.26,
    h: 1.84,
    walk: 0.029,
    jump: 0.046,
    dash: 0.086,
    stats: [4, 4, 1],
    story: [
      'He was Tselmeg’s teacher. He told her that she was a door. Then he opened his own, all the way, and never closed it. He does not want to kill the Mangas, or to sing it to sleep. He wants to ride it.',
      'Цэлмэгийн багш байсан хүн. «Чи бол хаалга» гэж түүнд хэлсэн нь тэр. Дараа нь өөрийнхөө хаалгыг дэлгэж орхиод, дахиж хаагаагүй. Тэр мангасыг алахыг ч, нойрсуулахыг ч хүсэхгүй. Эмээллээд унахыг хүсэж байна.',
    ],
    line: ['Do not be afraid. It only hurts while you are still in there.', 'Бүү ай. Чи дотроо байгаа цагт л өвддөг юм.'],
    win: ['There. Let’s hear who speaks with your voice now.', 'За, тэр. Одоо чиний хоолойгоор хэн ярихыг сонсъё.'],
    lose: ['It’s awake…', 'Сэрчихлээ…'],
    end: [
      'Zairan rides out over the steppe by night. In the morning the herders find the tracks of something enormous, and no tracks of a man.',
      'Зайран шөнөөр тал руу мордов. Өглөө нь малчид асар том юмны мөр олжээ. Хүний мөр байсангүй.',
    ],
    fd: {
      lp: [5, 3, 17],
      clp: [5, 3, 17],
      lk: [6, 3, 20],
      clk: [7, 3, 22],
      hp: [10, 4, 31],
      hk: [12, 5, 35],
      chp: [8, 5, 36],
      chk: [10, 5, 36],
      s1: [14, 1, 31],
      s2: [31, 5, 53],
      s3: [12, 5, 39],
      sup1: [13, 8, 48],
      sup3: [11, 5, 44],
      jp: [7, 9, 30],
      jk: [8, 11, 32],
      sup: [34, 44, 118],
    }, // startup, active, total frames
    // `drain` takes khiimori, but never a third of the bar that is already full; `leave` is how many strands a cut must leave behind
    moves: {
      lp: { dmg: 32, hs: 19, kb: 0.05, box: [0.1, 1.18, 0.9, 1.55] },
      clp: { dmg: 30, hs: 19, box: [0.1, 1.18, 0.6, 1.2] },
      clk: { dmg: 30, kb: 0.052 },
      lk: { dmg: 38, box: [0.1, 1.14, 0.3, 1.0] },
      hp: {
        d: ['The hoof, from above, and a little of your khiimori', 'Туурайгаар дээрээс нь, хийморийг чинь ч шимнэ'],
        dmg: 72,
        box: [0.15, 1.42, 0.7, 1.75],
        drain: 10,
        fx: 'void',
      },
      hk: { dmg: 82, box: [0.1, 1.36, 0.6, 1.5] },
      chp: { dmg: 66, box: [0, 1.0, 0.5, 2.45] },
      chk: { dmg: 62, box: [0.1, 1.3, 0, 0.5] },
      throw: {
        // a hand on the chest, and the feet leave the ground
        hold: {
          clip: 'throwHit',
          back: 0.2,
          vic: {
            path: [
              [0, null, 0],
              [10, 0.74, 0.02],
              [26, 0.78, 0.42],
              [32, 0.8, 0.44],
              [42, 1.75, 0, 'i'],
            ],
            clips: [
              [0, 'hitL', 3, 0.1, 7],
              [12, 'hitH', 3, 0.05, 5],
              [34, 'launch', 6],
            ],
            dmg: [[42, 130]],
          },
        },
      },
      s1: {
        name: ['The Place Is Marked', 'Тэмдэг тавилаа'],
        d: [
          'One beat, and there is a hole in the ground where you stand. It answers a moment later, unless somebody hits him first. It cuts a strand.',
          'Нэг цохиход зогсож байсан газар чинь цоорно. Удалгүй хариу ирнэ. Түрүүлж Зайраныг цохивол арилна. Нэг хялгас таслана.',
        ],
        tick: (f, p, o, F) => {
          if (f !== 14) return;
          F.ev('hollow', { x: p.x + p.face * 0.5, y: 1.2, p });
          F.shoot(p, 'hole', {
            solo: 's1',
            x: p.x + Math.sign(o.x - p.x || p.face) * Math.min(4.4, Math.max(0.6, Math.abs(o.x - p.x))),
            y: 0.75,
            w: 0.4,
            h: 0.75,
            from: 34,
            to: 40,
            fuse: 1,
            life: 42,
            m: { dmg: 94, launch: [0.012, 0.105], bs: 16, stop: 11, big: 1, cut: 1, leave: 2, fx: 'void' },
            think: (q) => {
              if (/^(hit|launch|ground|thrown)$/.test(q.o.state)) q.dead = true;
            },
          });
        },
      },
      s2: {
        name: ['Through the Drum', 'Хэнгэргээр гарах'],
        d: [
          'He goes in at the hole. Look at the ground: he comes out where it opens, behind you.',
          'Цоорхойгоор орчихно. Газар хар: цоорсон газраар, ард чинь гарч ирнэ.',
        ],
        dmg: 88,
        box: [-0.3, 1.1, 0.3, 2.3],
        launch: [0.03, 0.09],
        bs: 15,
        kb: 0.08,
        stop: 11,
        heavy: 1,
        big: 1,
        fx: 'void',
        tick: (f, p, o, F) => {
          p.vis = f > 12 && f < 27 ? 0 : 1;
          if (f > 12 && f < 28) p.inv = 2;
          if (f === 12) {
            const s = Math.sign(o.x - p.x) || 1;
            let x = o.x + s * 1.0;
            if (Math.abs(x) > F.wall - 0.1) x = o.x - s * 1.0;
            p.data.x = x;
            F.ev('into', { x: p.x, p });
            F.shoot(p, 'gate', { x, y: 0.1, life: 20, from: 999, m: {} });
          }
          if (f === 26) {
            p.x = p.data.x;
            p.face = Math.sign(o.x - p.x) || 1;
            F.ev('outof', { x: p.x, p });
          }
        },
      },
      s3: {
        name: ['What You Owe', 'Өртэй юм'],
        d: [
          'He holds the hole against you, and it takes a strand and khiimori from you. It also takes a little of his own health.',
          'Цоорхойгоо чам руу тулгана. Чамаас хялгас, хийморь авна. Өөрөөс нь ч жаахан амь авдаг.',
        ],
        dmg: 104,
        box: [0.2, 1.5, 0.5, 1.7],
        adv: [9, 13, 0.05],
        launch: [0.06, 0.08],
        bs: 17,
        kb: 0.12,
        stop: 13,
        heavy: 1,
        big: 1,
        cut: 1,
        leave: 2,
        drain: 40,
        fx: 'void',
        tick: (f, p, o, F) => {
          if (f === 9) F.costs(p, 24);
        },
      },
      sup1: {
        name: ['Nobody Hears It', 'Хэн ч сонсохгүй'],
        d: [
          'A bare hand on the drum. Everything round him is pushed away.',
          'Хоосон алгаараа хэнгэргээ цохино. Эргэн тойрны бүхэн түлхэгдэнэ.',
        ],
        dmg: 172,
        box: [-1.3, 1.8, 0, 2.3],
        launch: [0.09, 0.09],
        bs: 22,
        kb: 0.11,
        stop: 15,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'void',
        tick: (f, p, o, F) => {
          if (f === 13) F.ev('unheard', { x: p.x, p });
        },
      },
      sup3: {
        name: ['Look Through It', 'Нүхээр нь хар'],
        d: ['He shows you the hole. Then you see what his shadow is.', 'Цоорхойгоо харуулна. Тэгээд сүүдэр нь юу болохыг чи харна.'],
        cine: 1,
        dmg: 60,
        box: [0, 1.55, 0.4, 1.9],
        adv: [6, 11, 0.1],
        bs: 24,
        kb: 0.1,
        stop: 12,
        heavy: 1,
        sup: 1,
        fx: 'void',
      },
      sup: {
        name: ['It Is Wearing Him', 'Түүнийг өмсөв'],
        d: [
          'He hangs from nothing, and hands come up under you, one after another. Walk, and they follow. Block them, standing or crouching.',
          'Юунаас ч юм дүүжигнэнэ. Доороос чинь гар дараа дараагаар гарч ирнэ. Явбал дагана. Зогссон ч, суусан ч хааж болно.',
        ],
        tick: (f, p, o, F) => {
          const i = (f - 20) / 10;
          if (i < 0 || i > 5 || !Number.isInteger(i)) return;
          F.shoot(p, 'hand', {
            x: o.x + (o.state === 'launch' ? o.vx * 10 : 0),
            y: 1.05,
            w: i === 5 ? 0.62 : 0.46,
            h: 1.1,
            from: 14,
            to: 19,
            life: 26,
            n: i,
            m: {
              dmg: i === 5 ? 120 : 52,
              launch: i === 5 ? [0.06, 0.13] : [0.004, 0.058],
              bs: 20,
              kb: 0.02,
              stop: 5,
              sup: 1,
              big: i === 5,
              fx: 'void',
            },
          });
        },
      },
    },
  },
  mangas: {
    name: ['Mangas', 'Мангас'],
    title: ['The three-headed', 'Гурван толгойт'],
    style: ['Eater of khiimori', 'Хийморь идэгч'],
    color: '#ff6a1f',
    stage: 'waste',
    boss: 1,
    hp: 1630,
    w: 0.42,
    h: 2.15,
    walk: 0.026,
    jump: 0.05,
    dash: 0.085,
    armour: 1,
    stats: [5, 3, 2],
    story: [
      'Three heads, one stomach. The first is hungry, the second is angry, and the third remembers being a man who asked for more.',
      'Гурван толгой, ганц гэдэс. Нэг нь үргэлж өлсөнө, нөгөө нь үргэлж уурлана. Гурав дахь нь хүн байгаад илүүг гуйж явснаа санадаг.',
    ],
    line: ['[Three heads growl in turn, one short growl each.]', '[Гурван толгой ээлжлэн богинохон архирна.]'],
    win: ['[Three voices roar in triumph. One loud belch follows.]', '[Гурван хоолойгоор зэрэг хүрхэрнэ. Араас нь ганц чанга хэхрэлт.]'],
    lose: ['[Faint whimper.]', '[Сулхан гасална.]'],
    end: [
      'No banner, no wind, no hoofbeats. The Mangas sits in the middle of the steppe and finds that there is nobody left to be feared by.',
      'Туг ч үгүй, салхи ч үгүй, туурайн чимээ ч үгүй. Мангас талын дунд суугаад, өөрөөс нь айх амьтан нэг ч үлдээгүйг сая л мэджээ.',
    ],
    fd: {
      lp: [6, 4, 19],
      clp: [6, 4, 20],
      lk: [8, 4, 23],
      clk: [8, 4, 23],
      hp: [12, 5, 36],
      hk: [13, 5, 38],
      chp: [9, 6, 40],
      chk: [11, 5, 38],
      jp: [8, 9, 32],
      jk: [9, 11, 34],
      sup: [40, 46, 136],
    }, // startup, active, total frames
    moves: {
      lp: { box: [0.1, 1.2, 0.9, 1.7] },
      clp: { box: [0.1, 1.2, 0.6, 1.3] },
      hp: { dmg: 84, box: [0.1, 1.4, 0.7, 1.8] },
      lk: { box: [0.1, 1.15, 0.5, 1.2] },
      hk: { box: [0.1, 1.25, 0.9, 2] },
      chp: { box: [0, 1.1, 0.5, 2.7] },
      chk: { box: [0.1, 1.3, 0, 0.5] },
      jp: { box: [0, 1.15, 0.1, 1.5] },
      s1: {
        name: ['Three Breaths', 'Гурван амьсгал'],
        dmg: 26,
        box: [0.4, 2.2, 0.5, 1.8],
        multi: 6,
        hs: 20,
        bs: 12,
        kb: 0.035,
        stop: 3,
        hit: 'H',
        fx: 'fire',
        heavy: 1,
        tick: (f, p, o, F) => {
          if (f >= 19 && f < 40) F.ev('breath', { p });
        },
      },
      s2: {
        name: ['Mountain Fall', 'Уул нуралт'],
        dmg: 122,
        box: [-0.9, 1.25, 0, 1.4],
        launch: [0.045, 0.1],
        over: 1,
        bs: 18,
        stop: 14,
        heavy: 1,
        big: 1,
        fx: 'dust',
        tick: (f, p, o, F) => {
          if (f === 13) {
            p.vy = 0.145;
            p.y = 0.01;
            p.vx = Math.max(-0.1, Math.min(0.1, (o.x - p.x) / 44));
          }
          if (f > 14 && f < 36 && p.y <= 0.02) {
            p.f = 36;
          }
          if (f === 36) F.ev('quake', { x: p.x, big: 1 });
        },
      },
      s3: {
        name: ['Rending Claws', 'Урах савар'],
        dmg: 66,
        box: [0.1, 1.45, 0.6, 1.7],
        multi: 11,
        adv: [10, 26, 0.055],
        hs: 26,
        bs: 14,
        kb: 0.04,
        stop: 9,
        hit: 'H',
        heavy: 1,
        fx: 'slash',
      },
      sup1: {
        name: ['Roar', 'Архираан'],
        dmg: 175,
        box: [-0.3, 2.1, 0, 2.4],
        launch: [0.12, 0.07],
        bs: 24,
        kb: 0.16,
        stop: 14,
        heavy: 1,
        big: 1,
        sup: 1,
        fx: 'fire',
        tick: (f, p, o, F) => {
          if (f === 11) F.ev('roar', { x: p.x, p });
        },
      },
      sup3: {
        name: ['More', 'Дахиад'],
        cine: 1,
        dmg: 60,
        box: [0, 1.75, 0.3, 2],
        adv: [8, 13, 0.1],
        bs: 24,
        kb: 0.1,
        stop: 12,
        heavy: 1,
        sup: 1,
        fx: 'fire',
      },
      sup: {
        name: ['The Ninth Night', 'Ес дэх шөнө'],
        tick: (f, p, o, F) => {
          if (f >= 36 && f <= 84 && (f - 36) % 6 === 0) {
            const i = (f - 36) / 6;
            F.shoot(p, 'meteor', {
              x: (i % 2 ? o.x : o.x + (F.rnd() - 0.5) * 3.4) - 0.9 * p.face,
              y: 4.6,
              vx: p.face * 0.036,
              vy: -0.175,
              w: 0.42,
              h: 0.42,
              life: 26,
              m: { dmg: 78, launch: [0.03, 0.075], bs: 13, kb: 0.02, stop: 6, sup: 1, fx: 'fire', big: 1 },
            });
          }
        },
      },
    },
  },
};
export const CINE = {
  // frame, forward offset from where it began, height
  khuder: {
    reach: 1.4,
    big: 1,
    fx: 'gold',
    me: [
      [0, 0, 0],
      [84, 0, 0],
      [92, 0.1, 0.5],
      [104, 0.5, 1.5],
      [116, 0.55, 0, 'i'],
      [200, 0.55, 0],
    ],
    vic: [
      [0, 0.75, 0],
      [18, 0.05, 1.28],
      [66, 0.05, 1.3],
      [74, 0.1, 1.7],
      [92, 0.5, 3.2],
      [104, 0.9, 2.7],
      [116, 1.25, 0, 'i'],
    ],
    clips: [
      [0, 'hitL'],
      [10, 'launch', 8],
    ],
    dmg: [
      [1, 40],
      [74, 80],
      [116, 310],
    ],
  },
  nomin: {
    reach: 2.5,
    fx: 'gold',
    me: [
      [0, 0, 0],
      [200, 0, 0],
    ],
    vic: [
      [0, 0.8, 0],
      [14, 1.2, 1.7],
      [30, 1.4, 2.5],
      [86, 1.5, 2.7],
      [100, 1.9, 3.2],
      [128, 2.3, 0, 'i'],
    ],
    clips: [
      [0, 'hitH'],
      [5, 'launch', 6],
    ],
    dmg: [
      [1, 50],
      [44, 30],
      [58, 30],
      [72, 30],
      [92, 280],
    ],
  },
  tomor: {
    reach: 2.3,
    fx: 'slash',
    me: [
      [0, 0, 0],
      [6, 2.1, 0, 'l'],
      [200, 2.1, 0],
    ],
    vic: [
      [0, 0.95, 0],
      [102, 0.95, 0],
      [116, 0.75, 0.75],
      [132, 0.35, 0, 'i'],
    ],
    clips: [
      [0, 'hitL', 2, 0.05, 6],
      [104, 'launch', 4],
    ],
    dmg: [
      [2, 40],
      [104, 390],
    ],
  },
  tselmeg: {
    reach: 1.6,
    big: 1,
    fx: 'spirit',
    me: [
      [0, 0, 0],
      [200, 0, 0],
    ],
    vic: [
      [0, 0.95, 0],
      [20, 1.05, 0.25],
      [36, 1.1, 0.5],
      [52, 1.15, 0.8],
      [76, 1.2, 1.35],
      [130, 1.25, 1.55],
      [146, 1.4, 0, 'i'],
    ],
    clips: [
      [0, 'hitH'],
      [16, 'launch', 8, 0.4],
    ],
    dmg: [
      [1, 30],
      [20, 40],
      [36, 40],
      [52, 40],
      [130, 280],
    ],
  },
  mangas: {
    reach: 3.1,
    fx: 'fire',
    me: [
      [0, 0, 0],
      [200, 0, 0],
    ],
    vic: [
      [0, 1.05, 0],
      [18, 1.28, 0.62],
      [124, 1.28, 0.62],
      [131, 0.5, 1.1],
      [139, 1.6, 0.9],
      [158, 3, 0, 'i'],
    ],
    clips: [
      [0, 'hitL'],
      [12, 'hitH', 3, 0.06, 6],
      [130, 'launch', 6],
    ],
    dmg: [
      [1, 30],
      [62, 35],
      [74, 35],
      [86, 35],
      [98, 35],
      [110, 35],
      [139, 215],
    ],
  },
};
CINE.salkhi = {
  reach: 3.0,
  big: 1,
  fx: 'gold',
  me: [
    [0, 0, 0],
    [36, 0.5, 0],
    [88, 0.5, 0],
    [124, 2.6, 0, 'l'],
    [146, 2.2, 0],
    [200, 2.2, 0],
  ],
  vic: [
    [0, 1.3, 0],
    [14, 1.4, 0.05],
    [26, 1.5, 1.0],
    [43, 1.75, 0.55],
    [70, 3.0, 2.9],
    [98, 3.1, 2.5],
    [118, 3.0, 0.9],
    [134, 3.0, 0.3],
    [146, 3.2, 0, 'i'],
  ],
  clips: [
    [0, 'hitL'],
    [16, 'launch', 5],
    [118, 'ground', 14, 0, 14],
  ],
  dmg: [
    [1, 40],
    [22, 50],
    [43, 130],
    [106, 40],
    [144, 170],
  ],
};
CINE.suren = {
  // caught by the wrist, brought in, taken off the feet; then nothing at all; then the pole
  reach: 2.2,
  big: 1,
  fx: 'dust',
  me: [
    [0, 0, 0],
    [214, 0, 0],
  ],
  vic: [
    [0, 1.95, 0],
    [16, 1.95, 0],
    [34, 0.95, 0, 'i'],
    [48, 1.0, 0],
    [58, 1.2, 0.62],
    [70, 1.45, 0, 'i'],
    [119, 1.45, 0],
    [130, 1.75, 1.35],
    [150, 2.2, 0, 'i'],
  ],
  clips: [
    [0, 'hitH'],
    [16, 'hitL', 2, 0.25, 12],
    [48, 'launch', 5],
    [70, 'ground', 4, 0.5, 20],
    [119, 'launch', 6],
  ],
  dmg: [
    [1, 40],
    [34, 40],
    [48, 90],
    [120, 260],
  ],
};
CINE.erkhem = {
  // two wrestlers lean on each other, for a long time. One elbow. Then one of them is in the air, and then he is not
  reach: 1.4,
  big: 1,
  fx: 'dust',
  me: [
    [0, 0, 0],
    [172, 0, 0],
  ],
  vic: [
    [0, 0.95, 0],
    [14, 0.74, 0],
    [62, 0.74, 0],
    [68, 0.92, 0],
    [80, 0.66, 0],
    [92, 0.08, 1.28],
    [102, 0.08, 1.36],
    [112, 1.0, 0, 'i'],
  ],
  clips: [
    [0, 'hitL', 1, 0.3, 6],
    [65, 'hitH', 1, 0.6, 7],
    [78, 'hitL', 5, 0, 5],
    [83, 'launch', 2, 1, 36],
  ],
  dmg: [
    [1, 40],
    [66, 70],
    [112, 320],
  ],
};
CINE.zairan = {
  // shown the hole; the light goes; whatever throws his shadow picks them up, looks at them, and puts them down through the ground
  reach: 1.7,
  big: 1,
  fx: 'void',
  me: [
    [0, 0, 0],
    [216, 0, 0],
  ],
  vic: [
    [0, 1.0, 0],
    [84, 1.12, 0],
    [104, 1.2, 0.85],
    [146, 1.25, 1.35],
    [152, 1.25, 1.5],
    [162, 1.4, 0, 'i'],
  ],
  clips: [
    [0, 'hitL', 2, 0.05, 6],
    [86, 'hitH', 1, 0.05, 6],
    [152, 'launch', 8],
  ],
  dmg: [
    [1, 40],
    [96, 60],
    [126, 60],
    [162, 270],
  ],
};
CHARS.boy = { name: ['Temüülen', 'Тэмүүлэн'], color: '#2f86d8', h: 1.22, walk: 0.05 };
/** She tells the story, and at the end of it she fights. Nobody can pick her: she is not in ORDER. d: what a move is, in words */
CHARS.dolgor = {
  name: ['Grandmother Dolgor', 'Долгор эмээ'],
  title: ['The one who tells it', 'Үлгэрийг ярьдаг хүн'],
  style: ['Ladle, shears, nine strands', 'Шанага, хайч, есөн хялгас'],
  color: '#c9566f',
  stage: 'home',
  boss: 1,
  hp: 1000,
  w: 0.25,
  h: 1.4,
  walk: 0.022,
  jump: 0.04,
  dash: 0.108,
  stats: [3, 5, 2],
  stand: 'stance', // her clip `idle` is the one on the stool, for the cutscenes
  line: ['I know how this story ends. You do not get up.', 'Энэ үлгэрийн төгсгөлийг би мэднэ. Чи босдоггүй юм.'],
  win: ['Lie still. There is no more of you in this story.', 'Хөдөлгүй хэвт. Үлгэрт чиний тухай үг дууслаа.'],
  lose: ['Enough. I have not the hands to hold the wind and you as well.', 'Боллоо. Салхи, чи хоёрыг зэрэг барих гар надад алга.'],
  fd: {
    lp: [5, 3, 17],
    clp: [5, 3, 17],
    lk: [6, 3, 19],
    clk: [6, 3, 18],
    hp: [11, 5, 33],
    hk: [13, 4, 37],
    chp: [8, 6, 37],
    chk: [10, 5, 35],
    jp: [6, 9, 30],
    jk: [7, 11, 31],
  }, // startup, active, total frames
  moves: {
    lp: { d: ['The ladle, on the nose', 'Шанагаар хамар дээр нь'] },
    clp: { box: [0.1, 1.05, 0.5, 1.1] },
    lk: { d: ['A boot to the shin', 'Шилбэ рүү нь өшиглөнө'], box: [0.1, 0.95, 0.2, 0.9] },
    hp: {
      d: ['The strands, like a whip', 'Хялгасаар ташуурдана'],
      dmg: 66,
      box: [0.2, 1.75, 0.75, 1.5],
      fx: 'hair',
    },
    hk: { d: ['His boots, by the laces', 'Ахынхаа гутлаар, үдээснээс нь бариад'], dmg: 82, box: [0.1, 1.3, 0.6, 1.6] },
    chp: { d: ['The kettle, straight up', 'Данхаар доороос нь дээш'], box: [0, 0.95, 0.5, 2.2], fx: 'tea' },
    chk: { box: [0.1, 1.55, 0, 0.45], fx: 'hair' },
    jk: { d: ['She sits down on you', 'Дээр чинь суучихна'], box: [-0.1, 0.95, 0.1, 1.2] },
    s1: {
      name: ['Mind, It Is Hot', 'Халуун шүү, болгоомжтой'],
      d: [
        'A ladle of boiling tea. It leaves a puddle: do not stand in it.',
        'Буцалсан цай шанагаар цацна. Шалбааг нь үлдэнэ, дээр нь бүү зогс.',
      ],
      tick: (f, p, o, F) => {
        if (f === 16)
          F.shoot(p, 'tea', {
            solo: 's1',
            x: p.x + p.face * 0.75,
            y: 1.5,
            vx: p.face * Math.max(0.03, Math.min(0.092, (near(o, p) - 0.75) / 37)),
            vy: 0.05,
            w: 0.2,
            h: 0.2,
            life: 60,
            m: { dmg: 60, hs: 24, bs: 15, kb: 0.05, stop: 7, hit: 'H', fx: 'tea' },
            think: (q, F) => {
              q.vy -= 0.0045;
              if (q.y > 0.14) return;
              q.dead = true;
              F.shoot(q.o, 'puddle', {
                solo: 's1',
                x: q.x,
                y: 0.08,
                w: 0.4,
                h: 0.12,
                life: 66,
                m: { dmg: 26, hs: 20, bs: 12, kb: 0.07, stop: 5, hit: 'L', low: 1, fx: 'tea' },
              });
            },
          });
      },
    },
    s2: {
      name: ['Come Here, Child', 'Наашаа ир, хүү минь'],
      d: ['All nine strands go out, and you come back with them', 'Есөн хялгас гарч, чамайг дагуулаад буцна'],
      dmg: 48,
      box: [0.3, 2.5, 0.5, 1.45],
      hs: 32,
      bs: 14,
      kb: 0.03,
      pull: 1,
      stop: 9,
      hit: 'H',
      heavy: 1,
      fx: 'hair',
    },
    s3: {
      name: ['The Shears of That Night', 'Тэр шөнийн хайч'],
      d: ['Cuts one strand from your banner', 'Тугнаас чинь нэг хялгас таслана'],
      dmg: 78,
      box: [0, 1.12, 0.6, 1.6],
      adv: [5, 9, 0.07],
      hs: 25,
      bs: 14,
      kb: 0.08,
      stop: 10,
      hit: 'H',
      heavy: 1,
      cut: 1,
      fx: 'slash',
    },
    sup1: {
      name: ['Khuus, Khuus, Khuus', 'Хөөс, хөөс, хөөс'],
      d: ['The song that puts camels to sleep. It is slow. Jump over it.', 'Ботго авахуулдаг дуу. Удаан явна. Дээгүүр нь үсэр.'],
      tick: (f, p, o, F) => {
        if (f === 24) {
          F.ev('song', { p, x: p.x });
          F.shoot(p, 'song', {
            x: p.x + p.face * 0.6,
            y: 0.58,
            vx: p.face * 0.056,
            w: 0.38,
            h: 0.58,
            life: 84,
            hits: 4,
            every: 12,
            m: { dmg: 46, hs: 36, bs: 16, kb: 0.03, stop: 4, hit: 'L', sup: 1, fx: 'song' },
          });
        }
      },
    },
    sup: {
      name: ['The Wind I Kept', 'Гэртээ хорьсон салхи'],
      d: ['She opens her hands, and it all goes round at once', 'Гараа нээхэд салхи бүхэлдээ нэг дор эргэлдэнэ'],
      tick: (f, p, o, F) => {
        if (f >= 44 && f <= 92 && (f - 44) % 8 === 0) {
          const i = (f - 44) / 8;
          F.shoot(p, 'gale', {
            x: p.x - p.face * 0.5,
            y: 0.95,
            vx: p.face * 0.21,
            w: 0.55,
            h: 1,
            n: i,
            life: 46,
            m: {
              dmg: i === 6 ? 104 : 38,
              hs: 30,
              bs: 18,
              kb: 0.07,
              stop: 3,
              hit: i % 2 ? 'H' : 'L',
              sup: 1,
              big: i === 6,
              fx: 'song',
              ...(i === 6 ? { launch: [0.09, 0.11] } : {}),
            },
          });
        }
      },
    },
    sup3: {
      name: ['How It Ends', 'Яаж төгсдөг вэ гэхээр'],
      d: ['She stops the fight and tells you the rest', 'Тулааныг зогсоогоод үлдсэнийг нь ярьж өгнө'],
      cine: 1,
      dmg: 60,
      box: [0, 1.7, 0.3, 1.6],
      adv: [6, 11, 0.06],
      bs: 24,
      kb: 0.1,
      stop: 10,
      heavy: 1,
      sup: 1,
      fx: 'hair',
    },
  },
};
/** you sit still, she talks, the wall shows it (js/dolgor.js), and then the ladle */
CINE.dolgor = {
  reach: 1.6,
  fx: 'hair',
  me: [
    [0, 0, 0],
    [170, 0, 0],
    [190, 0.42, 0],
    [240, 0.42, 0],
  ],
  vic: [
    [0, 1.2, 0],
    [20, 1.3, 0],
    [201, 1.3, 0],
    [214, 1.5, 0.12],
    [224, 1.65, 0, 'i'],
  ],
  clips: [
    [0, 'hitL'],
    [18, 'crouch', 6, 0.5, 60],
    [201, 'launch', 6],
  ],
  dmg: [
    [1, 40],
    [92, 60],
    [140, 60],
    [200, 250],
  ],
};
/** Chinggis Khaan speaks in the story only: nobody plays or fights him */
CHARS.khaan = { name: ['Chinggis Khaan', 'Чингис хаан'], color: '#d9b45b', h: 1.8 };
export const ORDER = ['khuder', 'nomin', 'tomor', 'tselmeg', 'salkhi', 'suren', 'erkhem', 'zairan', 'mangas'];
export const STAGES = {
  naadam: { name: ['Naadam field', 'Наадмын талбай'] },
  orkhon: { name: ['Orkhon valley', 'Орхоны хөндий'] },
  altai: { name: ['Altai winter', 'Алтайн өвөл'] },
  khuvsgul: { name: ['Khuvsgul night', 'Хөвсгөлийн шөнө'] },
  waste: { name: ['The red waste', 'Улаан цөл'] },
};
/** the choice of an arena (js/arena.js): the name, broken where the big letters may break, and one line that makes one want to go there */
export const ARENA_TEXT = {
  naadam: {
    name: ['Naadam|field', 'Наадмын|талбай'],
    line: ['The whole valley came to see one fall.', 'Нэг нь унахыг олон түмэн хүлээж байна.'],
  },
  orkhon: {
    name: ['Orkhon|valley', 'Орхоны|хөндий'],
    line: ['Khans pitched their tents here. None stayed.', 'Хаад энд өргөөлсөн. Хэн нь ч үлдээгүй.'],
  },
  altai: { name: ['Altai', 'Алтай'], line: ['Nine banners. The snow buries the loser.', 'Есөн туг. Ялагдсаныг цас булна.'] },
  khuvsgul: { name: ['Khuvsgul', 'Хөвсгөл'], line: ['The ice sings before it breaks.', 'Мөс хагарахын өмнө дуулдаг.'] },
  waste: { name: ['The red|waste', 'Улаан|цөл'], line: ['Nothing grows here but bones.', 'Энд яснаас өөр юу ч ургадаггүй.'] },
  home: { name: ['An empty|ger', 'Эзгүй|гэр'], line: ['No one watching. No one to part you.', 'Энд хэн ч харахгүй. Хэн ч салгахгүй.'] },
  any: { name: ['Cast|the bones', 'Шагай|хая'], line: ['The bones choose. You fight.', 'Шагай сонгоно. Чи тулалдана.'] },
};
export const PROLOGUE = [
  [
    'Nine white banners stood on the steppe, and the wind in them kept the Mangas asleep under the earth. Every sixty years, when the great cycle closes, the wind drops for one night. This year it did not come back.',
    'Эрт урьд цагт уудам талд есөн цагаан туг намирч, тугийн салхи нь мангасыг газрын гүнд нойрсуулдаг байжээ. Жаран жилд нэг удаа, их жаран гүйцэх шөнө салхи намддаг. Харин энэ жил намдсан салхи эргэж ирсэнгүй.',
  ],
  [
    'Someone had cut a strand from every banner. The Mangas woke, and it eats khiimori, the wind horse that carries a person’s luck and courage. Herds stand still. Hearths burn low.',
    'Хэн нэгэн туг бүрээс нэг хялгас хайчилжээ. Мангас сэрж, хүний аз зоригийг тээдэг салхин морь буюу хийморийг идэж эхлэв. Адуу мал зогтусаж, гал голомт бөхөх шахлаа.',
  ],
  [
    'So a Naadam is called with no prize. Whoever is left standing takes the ninth strand into the red waste, alone.',
    'Ингээд бай шагналгүй наадам зарлав. Эцэст нь хөл дээрээ үлдсэн нь ес дэх хялгасыг авч, улаан цөлийг зорин ганцаар мордох ёстой.',
  ],
];
export const T = {
  sub: ['Battle of the steppe', 'Мангас сэрсэн жил'],
  arcade: ['Legend road', 'Домгийн зам'],
  arcadeD: ['Three rivals, then the Mangas', 'Гурван өрсөлдөгч, дараа нь мангас'],
  cpu: ['Fight the computer', 'Компьютертэй тулалдах'],
  cpuD: ['Pick both fighters', 'Хоёр дүрийг өөрөө сонгоно'],
  two: ['Two players', 'Хоёр тоглогч'],
  twoD: ['One keyboard or gamepads', 'Нэг гар эсвэл хоёр гэймпад'],
  train: ['Training', 'Бэлтгэл'],
  trainD: ['Health refills, khiimori stays full', 'Амь, хийморь дуусахгүй'],
  how: ['Controls and moves', 'Товчлуур ба мэх'],
  lore: ['Grandmother’s nine nights', 'Эмээгийн есөн шөнө'],
  loreD: ['Sit down and listen', 'Суугаад сонс'],
  legend: ['The legend', 'Домог'],
  sealed: ['Told later in the story', 'Түүхийн явцад нээгдэнэ'],
  pick: ['Choose your fighter', 'Дүрээ сонго'],
  pick2: ['Choose the opponent', 'Өрсөлдөгчөө сонго'],
  chance: ['Let the bone choose', 'Шагай хаяж сонгох'],
  chanceD: ['An ankle bone knows who is ready.', 'Хэн гарахыг шагай л мэднэ.'],
  toss: ['Throw', 'Шагай хая'],
  toPlay: ['to play', 'тоглоход'],
  markYou: ['You', 'Та'],
  markCpu: ['CPU', 'Комп'],
  p2pick: ['Player 2, choose', '2-р тоглогч сонго'],
  stage: ['Stage', 'Газар'],
  arena: ['Choose your arena', 'Дэвжээ сонго'],
  enter: ['Step in', 'Дэвжээнд гар'],
  hour: ['Hour', 'Цаг'],
  fight: ['Fight', 'Тулалд'],
  go: ['Fight!', 'Тулалд!'],
  back: ['Back', 'Буцах'],
  next: ['Next', 'Дараах'],
  skip: ['Skip', 'Алгасах'],
  begin: ['Begin', 'Эхлэх'],
  round: ['Round', '-р даваа'],
  final: ['Final round', 'Шийдвэрлэх даваа'],
  ko: ['Knee to the earth!', 'Өвдөг шороодлоо!'],
  time: ['Time', 'Хугацаа дууслаа'],
  draw: ['Draw', 'Тэнцлээ'],
  wins: ['wins', 'яллаа'],
  perfect: ['Untouched', 'Цэвэр ялалт'],
  hits: ['hits', 'цохилт'],
  first: ['First strike', 'Анхны цохилт'],
  tech: ['Escaped', 'Мултарлаа'],
  khii: ['Khiimori', 'Хийморь'],
  settings: ['Settings', 'Тохиргоо'],
  keysB: ['Keys', 'Товч'],
  paused: ['Paused', 'Түр зогслоо'],
  unplug: [
    'The gamepad was unplugged. Plug it back in, or go on without it.',
    'Гэймпад саллаа. Буцааж залга, эсвэл түүнгүйгээр үргэлжлүүл.',
  ],
  stay: ['Stay', 'Үлдэх'],
  leaveT: ['Leave for the main menu?', 'Үндсэн цэс рүү гарах уу?'],
  leaveS: [
    'Your story is saved. When you continue, this night begins again from its start.',
    'Түүх чинь хадгалагдсан. Үргэлжлүүлэхэд энэ шөнө эхнээсээ эхэлнэ.',
  ],
  resume: ['Resume', 'Үргэлжлүүлэх'],
  menu: ['Main menu', 'Үндсэн цэс'],
  rematch: ['Rematch', 'Дахин тулалдах'],
  again: ['Try again', 'Дахин оролдох'],
  select: ['Change fighters', 'Дүр солих'],
  loading: ['Saddling the horses', 'Морьдоо эмээллэж байна'],
  easy: ['Easy', 'Амархан'],
  normal: ['Normal', 'Дунд'],
  hard: ['Hard', 'Хэцүү'],
  level: ['Difficulty', 'Түвшин'],
  cpuTag: ['Computer', 'Компьютер'],
  power: ['Power', 'Хүч'],
  reach: ['Reach', 'Тусгал'],
  speed: ['Speed', 'Хурд'],
  lose: ['The steppe goes quiet', 'Тал нам гүм боллоо'],
  sound: ['Sound', 'Дуу'],
  on: ['on', 'нээлттэй'],
  off: ['off', 'хаалттай'],
  end: ['The wind returns', 'Салхи эргэж ирлээ'],
  pl1: ['Player 1', '1-р тоглогч'],
  pl2: ['Player 2', '2-р тоглогч'],
  or: ['or', 'эсвэл'],
  touchB: ['Buttons on the screen', 'Дэлгэцийн товч'],
  gamepad: ['Gamepad', 'Гэймпад'],
  alone: ['Playing alone', 'Ганцаараа тоглох'],
  solo: ['Alone, you can also move with the arrow keys.', 'Ганцаараа тоглохдоо сумтай товчоор бас хөдөлж болно.'],
  move: ['Move', 'Хөдлөх'],
  lp: ['Light punch', 'Хөнгөн цохилт'],
  hp: ['Heavy punch', 'Хүнд цохилт'],
  lk: ['Light kick', 'Хөнгөн өшиглөлт'],
  hk: ['Heavy kick', 'Хүнд өшиглөлт'],
  sp: ['Special', 'Мэх'],
  su: ['Super', 'Их мэх'],
  lv: ['Level', 'Зэрэг'],
  tales: ['Grandmother’s nine nights', 'Эмээгийн есөн шөнө'],
  talesD: ['Hear the legend', 'Домог сонсох'],
  hint: ['Enter: next   Esc: skip   M: menu', 'Enter: дараах   Esc: алгасах   M: цэс'],
  hintT: ['Tap: next', 'Дарж үргэлжлүүлнэ'],
  skipAll: ['Skip', 'Алгасах'],
  novoice: [
    'The voice recordings are not in this build yet, so the lines are hummed on the fiddle.',
    'Дуу хоолойн бичлэг энэ хувилбарт хараахан ороогүй тул үгсийг хуураар аялуулж байна.',
  ],
  bars: [
    'The khiimori bar has three parts. {su} uses one, → + {su} uses two, ↓ + {su} uses all three.',
    'Хийморь гурван хэсэгтэй. {su} нэгийг, → + {su} хоёрыг, ↓ + {su} гурвууланг нь зарцуулна.',
  ],
  th: ['Throw', 'Шидэх'],
  block: [
    'Hold away from the opponent to block. Crouch-block low attacks, stand to block jumps.',
    'Өрсөлдөгчөөс холдох зүгт дарж хаална. Доогуур цохилтыг сууж, үсэрсэн цохилтыг зогсож хаа.',
  ],
  tips: [
    'Lights chain into heavy punch, heavy kick, a launcher, a special, then a super. Crouch and heavy punch launches: hold up to follow, and hit up to four times in the air.',
    'Хөнгөн цохилтууд хүнд цохилт, хүнд өшиглөлт, хөөргөлт, мэх, их мэх рүү дараална. Сууж байгаад хүнд цохивол хөөргөнө: дээш дарж араас нь үсрээд агаарт дөрөв хүртэл цохино.',
  ],
  dash: ['Dash', 'Ухасхийх'],
  dashT: ['Tap a direction twice to dash, or press Dash.', 'Нэг зүгт хоёр дарах юм уу Ухасхийх товчоор ухасхийнэ.'],
  story: ['Story: nine nights', 'Түүх: есөн шөнө'],
  storyD: ['Choices, strands and a road into the red waste', 'Сонголт, хялгас, улаан цөл рүүх зам'],
  chapter: ['Night', '-р шөнө'],
  cont: ['Continue', 'Үргэлжлүүлэх'],
  jump: ['Jump to a night', 'Шөнө сонгох'],
  fresh: ['New story', 'Шинээр эхлэх'],
  savedAt: ['You have a story in progress.', 'Танд дуусаагүй түүх байна.'],
  boonT: ['Tie something to your banner', 'Тугтаа нэг юм уя'],
  choose: ['What do you do?', 'Та яах вэ?'],
  yours: ['On your banner', 'Тугт чинь'],
  nothing: ['nothing yet', 'одоохондоо юу ч алга'],
  giftsB: ['The banner remembers you', 'Туг чамайг санаж байна'],
  nine9: ['All nine strands', 'Есөн хялгас бүгд'],
  bankEnd: ['Tell it again', 'Дахин ярих'],
  strands: ['Strands', 'Хялгас'],
  wind: ['Wind', 'Салхи'],
  wi: ['Wind', 'Салхи'],
  windT: [
    'The Nine Strands. Your banner holds up to nine white hairs. When a hit connects, press Wind to ride into them and keep the combo going: the first costs one strand, the next two, then three. While blocking, two strands blow the attacker away. From standing, two strands carry you through attacks. Throws, punishes, heavy counter hits and ten-hit combos cut a strand from the other banner and tie it to yours. All nine make every blow stronger. With none left, even blocked hits hurt.',
    'Есөн хялгас. Тугт чинь есөн цагаан хялгас багтана. Цохилт оноход Салхи дарвал өрсөлдөгч рүүгээ давхиж холбоо цохилтоо үргэлжлүүлнэ: эхнийх нь нэг, дараагийнх нь хоёр, тэгээд гурван хялгас. Хаалт хийж байхдаа хоёр хялгасаар довтлогчийг үлээнэ. Зогсоогоороо хоёр хялгасаар цохилт дундуур нэвтэрнэ. Шидэлт, цээрлүүлэлт, хүнд сөрөг цохилт, арван цохилттой холбоо нь нөгөө тугаас нэг хялгас таслан авна. Есүүлээ бол цохилт бүр хүчтэй болно. Нэг ч үгүй бол хаасан цохилт ч өвтгөнө.',
  ],
  reads: ['Counter and punish', 'Сөрөг цохилт ба цээрлүүлэлт'],
  readsT: [
    'Counter: hit them while their own blow is only beginning. It hurts more and holds them longer. Punish: hit them after their blow has missed or been blocked, before they have recovered. It hurts still more and cuts a strand, and a heavy blow or a special brings them to their knees: time for a whole combo. Launchers, sweeps, big specials and supers can always be punished after a block.',
    'Сөрөг цохилт: өрсөлдөгч дөнгөж далайж байхад нь түрүүлж онооно. Илүү өвтгөж, удаан саатуулна. Цээрлүүлэлт: цохилт нь алдсан юм уу хаагдсаны дараа, эргэж зогсож амжаагүй байхад нь онооно. Бүр их өвтгөж, хялгас таслах бөгөөд хүнд цохилт, мэхээр бол өвдөг сөгдүүлнэ: бүтэн холбоо хийх хугацаа гарна. Хөөргөх цохилт, доогуур шүүрэх өшиглөлт, том мэх, их мэхийг хаасан бол заавал цээрлүүлж болно.',
  ],
  first1: ['First hit', 'Эхний цохилт'],
  rdOff: ['ordinary', 'энгийн'],
  rdC: ['is a counter', 'сөрөг цохилт болно'],
  rdP: ['is a punish', 'цээрлүүлэлт болно'],
  advN: ['Frames ahead', 'Түрүүлсэн кадр'],
  routes: ['Combos to learn', 'Сурах холбоо цохилт'],
  frames: ['Frame data', 'Кадрын хүснэгт'],
  fdT: [
    'One frame is a sixtieth of a second. Plus means you recover first.',
    'Нэг кадр секундын жарны нэг. Нэмэх тэмдэг бол та түрүүлж хөдөлнө.',
  ],
  mvN: ['Move', 'Мэх'],
  stU: ['Startup', 'Эхлэл'],
  acT: ['Active', 'Үйлчлэх'],
  reC: ['Recovery', 'Сэргэх'],
  onH: ['On hit', 'Оноход'],
  onB: ['On block', 'Хаахад'],
  dmG: ['Damage', 'Хохирол'],
  reA: ['Reach', 'Хүрэх зай'],
  health: ['Health', 'Амь'],
  boxes: ['Hitboxes', 'Цохилтын хүрээ'],
  dummy: ['Opponent', 'Өрсөлдөгч'],
  dStand: ['stands', 'зогсоно'],
  dBlock: ['blocks', 'хаана'],
  dCrouch: ['crouches', 'сууна'],
  dJump: ['jumps', 'үсэрнэ'],
  dFight: ['fights back', 'тулалдана'],
  best: ['Longest', 'Хамгийн урт'],
  windless: ['No strands left', 'Хялгас дууслаа'],
  nine: ['All nine strands!', 'Есөн хялгас бүгд!'],
  stolen: ['Strand cut', 'Хялгас таслав'],
  air: ['jump after it', 'араас нь үсэр'],
  survived: ['Still standing', 'Тогтож үлдлээ'],
  learn: ['Learn to fight', 'Тулаанд сурах'],
  learnD: ['Five minutes with grandmother', 'Эмээтэй таван минут'],
  hello: [
    'First time on the steppe? Grandmother can teach you in five minutes.',
    'Талд анх удаа ирж байна уу? Эмээ таван минутад зааж өгье.',
  ],
  trials: ['Combo trials', 'Холбоо цохилтын сорил'],
  lessons: ['Lessons', 'Хичээлүүд'],
  skipL: ['Skip this lesson', 'Энэ хичээлийг алгасах'],
  show: ['Show me', 'Үзүүлээч'],
  list: ['All trials', 'Бүх сорил'],
  inputs: ['Show my buttons', 'Дарсан товчийг харуулах'],
  options: ['Options', 'Тохиргоо'],
  reset: ['Start position', 'Эхний байрлал'],
  dAfter: ['blocks after the first hit', 'эхний цохилтын дараа хаана'],
  dWake: ['wakes up attacking', 'босонгуутаа довтолно'],
  tipsOn: ['Tips: turn on', 'Зөвлөгөө асаах'],
  tipsOff: ['Tips: turn off', 'Зөвлөгөө унтраах'],
};

/** practice routes shown in the move list; tools check that each one really connects */
export const ROUTES = [
  {
    n: ['Ground chain', 'Газрын холбоо'],
    k: 'U U J I K → L',
    s: ['lp', 'lp', 'lk', 'hp', 'hk', 's2'],
    alt: { mangas: ['U U J I K ↓ L', 's3'], zairan: ['U U J I K ↓ L', 's3'] },
  },
  { n: ['Into the air', 'Агаарт'], k: 'U J I ↓I ↑ I I K', s: ['lp', 'lk', 'hp', '2hp', 'jump', 'ap', 'ap', 'ak'] },
  {
    n: ['Ride the wind', 'Салхи унах'],
    k: 'J I K H U I ↓I ↑ I I K',
    s: ['lk', 'hp', 'hk', 'wind', 'lp', 'hp', '2hp', 'jump', 'ap', 'ap', 'ak'],
  },
  {
    n: ['Two gusts', 'Хоёр салхи'],
    k: 'J I K H U I K H J I ↓I ↑ I I K',
    s: ['lk', 'hp', 'hk', 'wind', 'lp', 'hp', 'hk', 'wind', 'lk', 'hp', '2hp', 'jump', 'ap', 'ap', 'ak'],
  },
];
