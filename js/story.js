// Every spoken line in the game, [English, Mongolian]. The voice script reads this same file, so text and recordings cannot drift apart.
import { CHARS, ORDER, PROLOGUE } from './data.js';
import { SAGA, TURN, FINAL, ENDS, BARKS, LAST_WORD, MORE_PAIRS, MORE_MIRROR, SHADE } from './saga.js';
import { LINES } from './tutorial.js';
// Before a fight: d = grandmother Dolgor, then what each fighter says. Keys follow the order khuder, nomin, tomor, tselmeg, mangas.
export const PAIRS = {
  'khuder-nomin': {
    d: [
      'He puts people down gently. She never lets them get close enough.',
      'Хүдэр хүнийг зөөлөн тавьдаг. Номин хүнийг дэргэдээ ойртуулдаггүй.',
    ],
    khuder: ['Come a little closer, sister. I will not drop you.', 'Жаахан ойртооч, дүү минь. Би чамайг унагахгүй.'],
    nomin: ['Eleven paces. That is close enough.', 'Арван нэгэн алхам. Энэ хангалттай ойр.'],
  },
  'khuder-tomor': {
    d: ['Iron met ore that day, and neither of them wanted to win.', 'Тэр өдөр төмөр хүдэртэй тулгарсан юм. Хэн нь ч ялахыг хүсээгүй.'],
    khuder: ['You look tired, guard. Let me carry you for a while.', 'Чи ядарсан байна, манаач аа. Би чамайг жаахан өргөе.'],
    tomor: ['I have been awake for seven months. One more day is nothing.', 'Би долоон сар унтаагүй. Дахиад нэг өдөр юу ч биш.'],
  },
  'khuder-tselmeg': {
    d: [
      'She could feel his brother standing behind him. She did not say so at once.',
      'Цэлмэг Хүдэрийн ард ах нь зогсож байгааг мэдэрсэн. Гэхдээ тэр дороо хэлээгүй.',
    ],
    khuder: ['They say you talk with the dead. Is he saying anything?', 'Чамайг талийгаачидтай ярьдаг гэсэн. Ах минь юу гэж байна?'],
    tselmeg: ['He says you are carrying it all in your back again.', 'Дахиад л ачаагаа нуруундаа үүрчихэж гэж байна.'],
  },
  'khuder-mangas': {
    d: [
      'He walked up to it with his hands open, as you walk up to an ox. Nobody had told him how many heads it had.',
      'Тэр үхэр рүү очдог шиг гараа дэлгээд дөхөж очив. Хэдэн толгойтойг нь хэн ч түүнд хэлээгүй байсан.',
    ],
    khuder: ['You are heavy. Good. I know what to do with heavy.', 'Чи хүнд юм байна. Сайн. Хүнд юмыг яахыг би мэднэ.'],
    mangas: ['More. Give us more.', 'Дахиад. Бидэнд дахиад өг.'],
  },
  'nomin-tomor': {
    d: [
      'The girl brought him the hair. He looked at the silk, and his hand began to shake.',
      'Охин түүнд хялгасыг авчирч өгөв. Төмөр торгыг хараад гар нь чичирч эхэлсэн.',
    ],
    nomin: ['What are you guarding? They are already cut.', 'Чи юуг манаад байгаа юм бэ? Тэднийг аль хэдийн огтолчихсон.'],
    tomor: ['I know. That is why I am still here.', 'Мэднэ. Тийм учраас л би энд байна.'],
  },
  'nomin-tselmeg': {
    d: ['Two women who see too much, looking straight at each other.', 'Хэтэрхий ихийг хардаг хоёр бүсгүй бие бие рүүгээ эгцлэн харлаа.'],
    nomin: ['Somebody tied a feather in that knot. Who was it?', 'Тэр зангилаанд хэн нэгэн өд уясан байсан. Хэн бэ?'],
    tselmeg: [
      'Put the bow down and I will tell you. He does a very good goat.',
      'Нумаа доошлуул, тэгвэл хэлье. Тэр ямааны дууг их сайн гаргадаг.',
    ],
  },
  'nomin-mangas': {
    d: [
      'She followed two notes of a whistle, all the way to its mouth.',
      'Тэр исгэрээний хоёр аялгууг дагасаар мангасын амны өмнө хүрсэн.',
    ],
    nomin: ['You have my bird.', 'Миний шувуу чамд байгаа.'],
    mangas: ['He was cold. We kept him warm.', 'Тэр даарч байсан. Бид дулаацуулсан.'],
  },
  'tomor-tselmeg': {
    d: [
      'He was afraid of what he might have done. She already knew who had done it.',
      'Төмөр өөрийгөө юу хийснээс айж байв. Цэлмэг хэн хийснийг аль хэдийн мэдэж байсан.',
    ],
    tomor: ['If I did it, say so. It has to be written down.', 'Хэрэв би хийсэн бол шууд хэл. Дэвтэрт бичих ёстой.'],
    tselmeg: ['You slept. That is all you ever did.', 'Чи зүгээр л унтсан. Өөр юу ч хийгээгүй.'],
  },
  'tomor-mangas': {
    d: [
      'He believed that he had let it out. So he went to put it back.',
      'Төмөр түүнийг өөрөө суллачихсан гэж бодсон. Тэгээд буцааж оруулахаар явсан.',
    ],
    tomor: ['Who is there?', 'Хэн бэ?'],
    mangas: ['Nobody is coming to relieve you. Lie down.', 'Чамайг хэн ч халахгүй. Хэвтээд амар.'],
  },
  'tselmeg-mangas': {
    d: ['She was the only one who thought to knock.', 'Зөвхөн тэр л тогшиж үзэхийг бодсон юм.'],
    tselmeg: ['I brought no boots. I am sorry. She is on her way with them.', 'Би гутал авчраагүй. Уучлаарай. Эмээ авчирч яваа.'],
    mangas: ['Do not open it. Please. Do not open it.', 'Битгий онгойлго. Гуйя. Битгий онгойлго.'],
  },
};
export const MIRROR = {
  d: [
    'Some nights you have to wrestle yourself. There is no longer bout than that one.',
    'Зарим шөнө хүн өөртэйгөө барилддаг. Түүнээс урт барилдаан гэж байдаггүй.',
  ],
  khuder: ['You stand like my brother.', 'Чи миний ах шиг зогсож байна.'],
  nomin: ['And what is behind you?', 'Тэгээд чиний цаана юу байна?'],
  tomor: ['That is my post.', 'Энэ бол миний харуул.'],
  tselmeg: ['I did not call you.', 'Би чамайг дуудаагүй.'],
  mangas: ['There are six of us now. Good.', 'Одоо бид зургаа боллоо. Сайн.'],
};
// Dolgor's tales give things away, so each opens once that many nights of the story are behind you; 10 is the end
export const TALE_AFTER = [0, 10, 1, 4, 10, 6, 1, 8, 10];
export const NIGHTS = [
  {
    t: ['Nine white banners', 'Есөн цагаан туг'],
    p: [
      [
        'A banner is not a flag. You take hair from the horse of every family you can reach, and you tie it to a pole, and when you have finished you have made a place where the wind can live.',
        'Туг гэдэг зүгээр нэг далбаа биш. Очиж чадах айл бүрийн морины хялгасыг авч шонд уяна. Тэгээд дуусахад салхины амьдрах газар бий болдог юм.',
      ],
      [
        'There were nine on that hill. And under the hill there was something asleep. The wind in the hair sounded like a mother breathing in the dark, and that is what kept it sleeping.',
        'Тэр толгой дээр есөн туг байв. Толгойн дор нэг юм унтаж байлаа. Хялгасан дундах салхи харанхуйд амьсгалах эхийн амьсгал шиг сонсогддог байсан болохоор тэр сэрдэггүй байв.',
      ],
    ],
  },
  {
    t: ['The man who asked for more', 'Илүүг гуйсан хүн'],
    p: [
      [
        'There was a white winter. My brother had four hundred animals in the autumn, and at the full moon he had thirty-one. The little ones lay still with their eyes open.',
        'Цагаан зуд боллоо. Миний ах намар дөрвөн зуун малтай байв. Тэргэл саранд гучин нэг үлдсэн. Бяцхан дүү нар маань нүдээ нээчихсэн хөдөлгөөнгүй хэвтдэг болсон.',
      ],
      [
        'He heard something under the hill being hungry. And he said to it, I know. Us too. They will tell you that he was greedy. I am the one who told them that. It was a lie.',
        'Тэр толгойн дор нэг юм өлсөж байгааг сонссон. Тэгээд, би мэднэ, бид ч гэсэн, гэж хэлсэн. Түүнийг шунахай байсан гэж хүмүүс ярьдаг. Анх тэгж хэлсэн хүн нь би. Худлаа байсан юм.',
      ],
    ],
  },
  {
    t: ['Khüder, who never fell', 'Өвдөг шороодоогүй Хүдэр'],
    p: [
      [
        'Anyone can throw, his brother used to say. You take a man’s whole weight in your hands, and then you have to give it back. Put him down as if his mother is watching.',
        'Хаях амархан, гэж ах нь хэлдэг байв. Хүний бүх жинг гартаа авчихаад буцааж өгөх ёстой. Ээж нь харж байгаа юм шиг тавь.',
      ],
      [
        'In the ninth round he put his own brother down, more softly than anyone in his life. And the brother did not get up. And the crowd went quiet. It took him eleven years to find out why.',
        'Есийн даваанд тэр төрсөн ахыгаа амьдралдаа хамгийн зөөлнөөр тавьсан. Ах нь босоогүй. Олон түмэн чимээгүй болов. Яагаад гэдгийг мэдэх гэж тэр арван нэгэн жил болсон.',
      ],
    ],
  },
  {
    t: ['Nomin and the two falcons', 'Номин ба хоёр шонхор'],
    p: [
      [
        'Tell me what is behind it, her father would say, before he let her shoot. So she learned to see two things at once, the thing, and what was behind the thing.',
        'Цаана нь юу байгааг хэл, гэж аав нь харвуулахаасаа өмнө асуудаг байв. Тэгээд тэр юмыг ч, түүний цаадхыг ч зэрэг хардаг болсон.',
      ],
      [
        'She had a whistle for each bird. One evening the gold one turned his head to the east. She had the whistle in her hand, and she thought, let him have one more turn.',
        'Шувуу бүрдээ тусдаа исгэрдэг байв. Нэг орой алтан шонхор нь зүүн тийш толгойгоо эргүүлсэн. Исгэрээ гарт нь байсан ч, дахиад нэг эргэчихэг, гэж тэр бодсон.',
      ],
    ],
  },
  {
    t: ['Tömör, who slept', 'Унтсан Төмөр'],
    p: [
      [
        'In twenty-two years he had not missed a watch. On the night the wind dropped, an old woman brought him tea. It was good tea. He thanked her for it.',
        'Хорин хоёр жил тэр нэг ч манаа алдаагүй. Салхи намдсан шөнө нэг хөгшин эмэгтэй түүнд цай авчирч өгөв. Сайхан цай байлаа. Тэр баярлалаа гэж хэлсэн.',
      ],
      [
        'He woke with the shears in his own hand. He did not say that it was not him. He took off his helmet in front of all those people, and he said, it was my watch.',
        'Сэрэхэд нь хайч өөрийнх нь гарт байв. Би биш гэж тэр хэлээгүй. Тэр олон хүний өмнө дуулгаа тайлаад, миний манаа байсан, гэж хэлсэн.',
      ],
    ],
  },
  {
    t: ['Tselmeg and the voice at the door', 'Цэлмэг ба хаалганы цаадах дуу'],
    p: [
      [
        'You are not a powerful person, her teacher told her. You are a door. A door does not go anywhere. It only has to know who is knocking.',
        'Чи хүчтэй хүн биш, гэж багш нь хэлжээ. Чи бол хаалга. Хаалга хаашаа ч явдаггүй. Хэн тогшиж байгааг л мэдэх ёстой.',
      ],
      [
        'When all her spirits had gone quiet, there was one voice left inside the drum. He asked if people still put salt in their tea. Then he did the goat, and she laughed out loud.',
        'Бүх онгод нь чимээгүй болоход хэнгэргэн дотор ганц хоолой үлджээ. Хүмүүс цайгаа давстай уусаар байна уу, гэж тэр асуув. Дараа нь ямаа дуурайхад нь Цэлмэг чанга инээчихсэн.',
      ],
    ],
  },
  {
    t: ['The Naadam without a prize', 'Бай шагналгүй наадам'],
    p: [
      [
        'The old book said, do not send a soldier. Let the people play. Watch who gets up when they have fallen, and watch who helps.',
        'Хуучин дэвтэрт ингэж бичжээ. Цэрэг бүү явуул. Хүмүүсийг наадуул. Унаад хэн босохыг хар. Хэн туслахыг хар.',
      ],
      [
        'You will want to know who won. I have heard it told four ways. I was there, next to the stove, with the ladle, and I could tell you. But I think that you should find out for yourself.',
        'Хэн түрүүлснийг мэдмээр байгаа биз. Би дөрвөн янзаар сонссон. Би тэнд, зуухны дэргэд, шанага бариад зогсож байсан болохоор хэлж чадна. Гэхдээ чи өөрөө мэдсэн нь дээр.',
      ],
    ],
  },
  {
    t: ['The red waste', 'Улаан цөл'],
    p: [
      [
        'The ground there is the colour of the inside of a mouth. It breathes in, and you take two steps. It breathes out, and it smells of iron.',
        'Тэнд газар нь амны хөндий шиг улаан. Амьсгаа авахад нь чи хоёр алхана. Амьсгаа гаргахад нь төмөр үнэртэнэ.',
      ],
      [
        'The one with the hair was meant to go alone. The other three followed a mile behind, hiding from each other like children. And behind them came an old woman with a pair of boots.',
        'Хялгастай нь ганцаараа явах ёстой байв. Нөгөө гурав нь хүүхэд шиг бие биеэсээ нуугдан араас нь дагасан. Тэдний араас нэг хөгшин эмэгтэй хос гутал тэвэрсэн явлаа.',
      ],
    ],
  },
  {
    t: ['The ninth strand', 'Ес дэх хялгас'],
    p: [
      [
        'You do not play at them. You play a little behind, as you would walk beside a person who has had bad news. I sang the camel song. Khuus. Khuus. Khuus.',
        'Тэдэн рүү чиглэж тоглодоггүй юм. Муу мэдээ сонссон хүнтэй зэрэгцэн алхаж байгаа юм шиг ялимгүй ардуур нь тоглоно. Би ботго авахуулдаг дууг дуулсан. Хөөс. Хөөс. Хөөс.',
      ],
      [
        'And there was water running down all three of its faces. It is the smoke, said the one in the middle. There was no smoke. I gave him his boots.',
        'Тэгэхэд гурван нүүрээр нь нулимс урсаж байлаа. Утаанаас боллоо, гэж дундах нь хэлэв. Утаа ч байгаагүй. Би түүнд гутлыг нь өгсөн.',
      ],
    ],
  },
];
Object.assign(PAIRS, MORE_PAIRS);
Object.assign(MIRROR, MORE_MIRROR);
/** Salkhi does not talk; the boy talks for her */
export const voice = (c) => CHARS[c].voice || c;
const pairKey = (a, b) => [a, b].sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y)).join('-');
/** the three lines before a fight: [{id, who, text}] with the opponent speaking first */
export function duel(me, op) {
  if (me === op)
    return [
      { id: 'mirror_d', who: 'dolgor', text: MIRROR.d },
      { id: 'mirror_' + voice(op), who: voice(op), side: 1, text: MIRROR[voice(op)] },
      { id: 'line_' + me, who: voice(me), side: 0, text: CHARS[me].line },
    ];
  const k = pairKey(me, op),
    P = PAIRS[k],
    first = k.split('-')[0]; // the second name answers the first
  const say = (w) => ({ id: `${k}_${voice(w)}`, who: voice(w), side: w === me ? 0 : 1, text: P[voice(w)] }),
    other = first === me ? op : me;
  return [{ id: k + '_d', who: 'dolgor', text: P.d }, say(first), say(other)];
}
/** put the fighters' names into a story line */
const CASE = {
  khuder: ['Хүдрийн', 'Хүдрийг', 'Хүдэрт'],
  nomin: ['Номины', 'Номиныг', 'Номинд'],
  tomor: ['Төмрийн', 'Төмрийг', 'Төмөрт'],
  tselmeg: ['Цэлмэгийн', 'Цэлмэгийг', 'Цэлмэгт'],
  salkhi: ['Салхины', 'Салхиг', 'Салхинд'],
  mangas: ['Мангасын', 'Мангасыг', 'Мангаст'],
};
export const fill = (x, me) =>
  x.map((s, i) =>
    s
      .replaceAll('{say}', CHARS[me === 'salkhi' ? 'boy' : me].name[i])
      .replaceAll('{me}', CHARS[me].name[i])
      .replaceAll('{me:n}', CASE[me][0])
      .replaceAll('{me:g}', CASE[me][1])
      .replaceAll('{me:d}', CASE[me][2]),
  );
/** flat list for the recording script */
export function allLines() {
  const L = [];
  const add = (id, who, text) => L.push({ id, who, en: text[0], mn: text[1] });
  PROLOGUE.forEach((p, i) => add('prologue_' + i, 'dolgor', p));
  for (const c of ORDER) {
    add('story_' + c, 'dolgor', CHARS[c].story);
    add('end_' + c, 'dolgor', CHARS[c].end);
    add('line_' + c, voice(c), CHARS[c].line);
    add('win_' + c, voice(c), CHARS[c].win);
    add('lose_' + c, voice(c), CHARS[c].lose);
  }
  for (const k of ['line', 'win', 'lose']) add(k + '_dolgor', 'dolgor', CHARS.dolgor[k]); // she is only met at the end of the story
  for (const [k, P] of Object.entries(PAIRS)) for (const w in P) add(`${k}_${w}`, w === 'd' ? 'dolgor' : w, P[w]);
  for (const w in MIRROR) add('mirror_' + w, w === 'd' ? 'dolgor' : w, MIRROR[w]);
  NIGHTS.forEach((n, i) => n.p.forEach((p, j) => add(`night_${i + 1}_${j}`, 'dolgor', p)));
  // story mode: lines that name the fighter are recorded once for each of them
  const each = (id, who, x, not) => {
    if (!x?.[0]) return;
    if (/\{(me|say)/.test(x[0] + x[1]))
      for (const c of ORDER.filter((q) => q !== 'mangas' && q !== not)) add(`${id}--${c}`, who, fill(x, c));
    else add(id, who, x);
  };
  const part = (id, q, not) => (q.who ? each(id, q.who, q.x, not) : each(id, 'dolgor', q, not));
  SAGA.forEach((c, i) => {
    c.a.forEach((x, j) => part(`saga_${i + 1}_${j}`, x, j ? c.foe : null));
    part(`saga_${i + 1}_z`, c.z, c.foe);
    c.k?.forEach((x, j) => part(`saga_${i + 1}_k${j}`, x));
    if (c.alt) {
      c.alt.a.forEach((x, j) => part(`saga_${i + 1}b_${j}`, x));
      part(`saga_${i + 1}b_z`, c.alt.z);
    }
  });
  SHADE.a.forEach((x, i) => each('home_' + i, 'dolgor', x));
  each('home_z', 'dolgor', SHADE.z);
  for (const k in BARKS) each('bark_' + k, 'dolgor', BARKS[k]);
  TURN.forEach((q, i) => part('turn_' + i, q));
  for (const k in ENDS) ENDS[k].forEach((q, i) => part(`fin_${k}_${i}`, q));
  part('fin_last', LAST_WORD);
  LINES.forEach((x, i) => add('learn_' + (i + 1), 'dolgor', x));
  return L;
}
