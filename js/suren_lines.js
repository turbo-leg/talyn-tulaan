// The story as Süren walks it. It is hers: she keeps the ninth banner, and she is looking for whoever cut the hair.
// Only what is different for her is in here; js/saga.js has the nights themselves. One thread runs through it:
//   the line her family writes every night ("None missing."), the height of the cuts, and a tea bowl. Nobody says a name before night 9.
// A list is what she hears in that night, in order: 'a1', 'z' or 'k0' is the line that everybody hears (the second before the fight, the one
// right after it, the first of the talk that follows), the others are her own. n is the end of the id under which a line is recorded:
// n: 'k0' in night 5 is saga_5su_k0. An id never changes; a new line gets a new one.
const DOLGOR = 'dolgor',
  SUREN = 'suren';
/** before anything else: the hill, the knots, the ninth pole. Ids: open_su_0 and so on */
export const OPENING = [
  {
    who: SUREN,
    x: [
      '“Nine banners. Wind. None missing.” My family has written that every night for eight hundred years. This morning it was a lie.',
      '«Есөн туг. Салхитай. Бүгд бүрэн.» Манайхан найман зуун жил, шөнө бүр ингэж бичиж ирсэн. Өнөө өглөө энэ үг худал болчихжээ.',
    ],
  },
  {
    who: SUREN,
    x: [
      'Nine knots. Not one is torn. They were undone, one after another, by hand. Few people know this knot.',
      'Есөн зангилаа. Нэг нь ч тасраагүй. Нэг бүрчлэн гараар тайлжээ. Энэ зангилааг мэддэг хүн цөөхөн.',
    ],
  },
  {
    who: SUREN,
    x: [
      'A banner with even one hair missing is not flown. I took down the rest myself. Until it is whole, I carry the pole.',
      'Ганц ч болов хялгас дутсан тугийг мандуулдаггүй юм. Үлдсэнийг нь би өөрөө тайлсан. Бүрэн болтол нь ишийг нь үүрч явна.',
    ],
  },
  {
    who: DOLGOR,
    x: [
      'The first person she met on the way down was an old woman with a kettle. “Who did this?” she asked. “The tea is ready,” I said.',
      'Толгойноос уруудахад нь түрүүлж таарсан хүн нь данх барьсан нэг эмгэн байлаа. «Үүнийг хэн хийсэн бэ?» гэж Сүрэн асуув. «Цай болчихсон» гэж би хэлэв.',
    ],
  },
];
export const NIGHTS = {
  1: {
    a: [
      {
        n: '0',
        who: SUREN,
        x: [
          'A Naadam with no prize. Everybody on the steppe will come. My hairs are there too.',
          'Бай шагналгүй наадам. Талынхан бүгд цуглана. Хялгас минь ч тэнд байгаа.',
        ],
      },
      'a1',
    ],
    k: [
      'ke', // Erkhem: you threw the wrong man
      {
        n: 'k0',
        who: SUREN,
        x: [
          'I know. His fingers would not fit into that knot. The one I want has small hands.',
          'Мэдэж байна. Энэ хүний хуруу тэр зангилаанд багтахгүй. Миний хайж яваа хүн жижиг гартай.',
        ],
      },
      'k0',
    ],
  },
  2: {
    k: [
      {
        n: 'k0',
        who: SUREN,
        x: [
          'This is from my banners. There is no wind, and a hair does not walk. Somebody is carrying them, on the same road as me.',
          'Манай тугийн хялгас. Салхи алга, хялгас өөрөө алхдаггүй. Хэн нэгэн авч яваа байна. Надтай нэг замаар.',
        ],
      },
    ],
  },
  3: {
    a: [
      'a0',
      {
        n: '0',
        who: DOLGOR,
        x: [
          'Three heads, and no feet. It smelled the pole from the bottom to the top. Then it looked at Süren the way a dog looks at whoever ties it up.',
          'Гурван толгойтой, хөл гэж үгүй. Ишийг угаас нь үзүүр хүртэл үнэрлэв. Тэгээд уядаг хүнээ хардаг нохой шиг Сүрэнг ширтлээ.',
        ],
      },
    ],
    k: [
      {
        n: 'k0',
        who: SUREN,
        x: [
          'It is afraid of one pole. It would never have gone near nine. It was a person’s hand that took them.',
          'Ганц ишнээс айж байна. Есөн туг руу бол зүрхлэхгүй. Хялгасыг хүний гар авчээ.',
        ],
      },
      'k0',
      'k1',
    ],
  },
  4: {
    k: [
      {
        n: 'k0',
        who: 'nomin',
        x: [
          'My falcon circled your hill that night. Once, and then he let it be. He only does that for a child.',
          'Тэр шөнө шонхор минь танай толгойг ганц тойроод орхисон. Хүүхэд харвал л тэгдэг юм.',
        ],
      },
      { n: 'k1', who: SUREN, x: ['A child does not know that knot.', 'Хүүхэд энэ зангилааг мэддэггүй.'] },
    ],
  },
  5: {
    poles: 8, // the ninth is in her hand; its hole is still there
    a: [
      {
        n: '0',
        who: DOLGOR,
        x: [
          'Eight poles, and a hole where the ninth had been. Tömör was guarding the hole as well.',
          'Найман иш, ес дэх нь байсан газар ганц нүх. Төмөр тэр нүхийг ч бас манаж байлаа.',
        ],
      },
      {
        // a1 says that he has been walking for a year; in her story it is five nights
        n: '1',
        who: DOLGOR,
        x: [
          'There was a hair in my fist when I woke, Tömör said, and I do not remember how. A tea bowl was standing in the snow beside his path. Nobody had moved it since that morning.',
          '«Сэрэхэд атганд минь хялгас байсан, яагаад гэдгийг санахгүй байна» гэж Төмөр хэлэв. Жимийнх нь хажууд, цасан дээр нэг цайны аяга байлаа. Тэр өглөөнөөс хойш хэн ч түүнийг хөдөлгөөгүй.',
        ],
      },
    ],
    k: [
      {
        n: 'k0',
        who: SUREN,
        x: [
          'Nine knots, and every one undone cleanly. Nobody does that in his sleep. It was not you.',
          'Есөн зангилаа, есүүлээ цэвэрхэн тайлагдсан. Унтаа хүн ингэж чаддаггүй. Чи биш байна.',
        ],
      },
      { n: 'k1', who: 'tomor', x: ['It was my watch.', 'Миний манаа байсан.'] },
      {
        n: 'k2',
        who: SUREN,
        x: ['Yes. That I will not forget. Who brought you the tea?', 'Тийм. Үүнийг би мартахгүй. Цайг хэн авчирсан бэ?'],
      },
      {
        n: 'k3',
        who: DOLGOR,
        x: [
          '“An old woman,” he said. So Süren came and asked me whose bowl it was. “A bowl is a bowl,” I said. “They all look alike.”',
          '«Нэг эмгэн» гэж тэр хэлжээ. Сүрэн аягыг нь барьж ирээд, хэнийх вэ гэж надаас асуув. «Аяга л юм хойно, бүгд адилхан шүү дээ» гэж би хэлсэн.',
        ],
      },
    ],
  },
  6: {
    k: [
      'k0',
      {
        n: 'k0',
        who: SUREN,
        x: ['My khaan. You were there that night. Whose hand was it?', 'Хаан минь. Та тэр шөнө тэнд байсан. Хэний гар байсан бэ?'],
      },
      {
        n: 'k1',
        who: 'khaan',
        hush: 4.6,
      },
      {
        n: 'k2',
        who: SUREN,
        x: ['…I understand. Not who. Why.', '…Ойлголоо. Хэн гэж биш. Яагаад гэж асуух ёстой юм байна.'],
      },
    ],
  },
  7: {
    a: [
      'a0',
      {
        n: '0',
        who: SUREN,
        as: ['The one behind', 'Ардаас алхагч'],
        x: [
          '“Nine banners. Wind. None missing.” You wrote that on the night they were taken, too. When did you write it?',
          '«Есөн туг. Салхитай. Бүгд бүрэн.» Хялгас алга болсон шөнө ч чи ингэж бичсэн. Хэдийд бичсэн бэ?',
        ],
      },
    ],
    z: { n: 'z', who: SUREN, x: ['Before I went to bed. I did not go out to look.', 'Унтахынхаа өмнө. Гарч хараагүй.'] },
    k: ['z'],
  },
  8: {
    k: [
      {
        n: 'k0',
        who: SUREN,
        x: [
          'My grandmother never let a stranger’s hand touch this pole. Tie it tighter.',
          'Эмээ минь энэ ишинд хөндлөнгийн хүний гар хүргэдэггүй байсан юм. Арай чанга уя.',
        ],
      },
      'k0',
    ],
  },
  '8z': {
    a: [
      'a0',
      'a1',
      {
        n: '0',
        who: 'zairan',
        x: [
          'You think it was me, keeper? I would have burned all nine. Whoever unties one hair from each does not want to destroy a banner. They needed the hair.',
          'Намайг гэж бодож байна уу, сахигч аа? Би байсан бол есүүлэнг нь шатаана. Ганц ганц хялгас тайлж авсан хүн тугийг устгах гээгүй. Түүнд хялгас нь л хэрэгтэй байж.',
        ],
      },
    ],
  },
  9: {
    k: [
      'k0',
      'k1',
      'k2',
      {
        n: 'k0',
        who: SUREN,
        x: [
          'I have known who for a long time. I walked all this way to learn why.',
          'Хэн гэдгийг аль эрт мэдсэн. Яагаад гэдгийг л мэдэх гэж энд хүртэл явлаа.',
        ],
      },
      {
        n: 'k1',
        who: DOLGOR,
        x: [
          'Eight of them I left along your road. I needed somebody strong enough to bring me to him.',
          'Наймыг нь замд чинь би тавьсан. Намайг түүн дээр хүргэж чадах хүн хэрэгтэй байсан юм.',
        ],
      },
    ],
  },
  10: {
    a: [
      'a0', // ask me what happened that night
      {
        n: '0',
        who: SUREN,
        x: [
          'You know what I am going to ask, my khaan. I will ask her myself.',
          'Юу асуухыг минь та мэдэж байна, хаан минь. Би өөрөөс нь асууна.',
        ],
      },
      'a1',
      {
        n: '1',
        who: SUREN,
        x: ['I have brought back your bowl. You left it beside my banners.', 'Аягыг тань авчирлаа. Тугийн дэргэд мартчихсан байна лээ.'],
      },
      {
        n: '2',
        who: DOLGOR,
        x: [
          'So that is where it was. It is my brother’s. Put it down where he sits.',
          'Тэнд байж л дээ. Ахын минь аяга юм. Суудаг газарт нь тавьчих.',
        ],
      },
      'a2',
    ],
  },
};
/** between the two halves of the last fight */
export const TURNS = {
  who: SUREN,
  x: [
    'Sixty years ago my grandmother had the watch. I have read what she wrote that night. “One man went under the hill. Wind. None missing.”',
    'Жаран жилийн өмнө эмээ минь манаанд байжээ. Тэр шөнө бичсэнийг нь би уншсан. «Нэг хүн толгой доогуур оров. Салхитай. Бүгд бүрэн.»',
  ],
};
/** what she writes when it is over, whichever way it ended */
export const LAST_LINE = {
  strike: {
    who: SUREN,
    x: [
      'That night I wrote: “Nine banners. Wind.” The last two words I left out.',
      'Тэр шөнө би «Есөн туг. Салхитай» гэж бичлээ. Сүүлийн хоёр үгийг нь бичсэнгүй.',
    ],
  },
  enough: {
    who: SUREN,
    x: [
      '“Nine banners. Wind. The tea was bad.” My grandmother would have crossed that out. I let it stand.',
      '«Есөн туг. Салхитай. Цай нь муу байлаа.» Эмээ минь байсан бол дарж зурах байсан. Би үлдээсэн.',
    ],
  },
  name: {
    who: SUREN,
    x: [
      'Under my grandmother’s line I wrote one of my own. “Galsan. Came home. None missing.”',
      'Эмээгийнхээ бичсэний доор би нэг мөр нэмлээ. «Галсан. Гэртээ ирэв. Бүгд бүрэн.»',
    ],
  },
};
