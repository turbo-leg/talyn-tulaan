// Tömör's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
export default [
  {
    g: 'first',
    n: ['Morning watch', 'Өглөөний манаа'],
    s: 'lp hp s1',
    tip: [
      'Learn this one first. The cut steps forward, so they cannot slide out of reach.',
      'Үүнээс эхэл. Цавчилт урагш алхдаг тул өрсөлдөгч холдож амжихгүй.',
    ],
  },
  {
    g: 'first',
    n: ['Lightning in the grass', 'Өвсөн дэх аянга'],
    s: '2lk hp hk s2',
    tip: ['Starts low: it opens up whoever blocks standing.', 'Доогуур эхэлдэг тул зогсоогоороо хаасан хүний хаалтыг нээнэ.'],
  },
  {
    g: 'first',
    n: ['Who goes there?', 'Хэн явна?'],
    s: 'lp lk hp hk s1',
    tip: ['Ask with two light blows. If they land, answer with the sword.', 'Хоёр хөнгөн цохилтоор асуу. Оновол илдээр хариул.'],
  },
  {
    g: 'first',
    n: ['Nobody gets past', 'Хэн ч өнгөрөхгүй'],
    s: 'lk hp hk 2hk s3',
    tip: ['The sweep throws them into the whirlwind. They fall close to you.', 'Шүүрэлт нь хуй салхи руу оруулна. Дэргэд чинь унана.'],
  },
  {
    g: 'air',
    n: ['Get down from there', 'Тэндээс буу'],
    s: '2hp jump ap ap ak',
    tip: [
      'The shortest way up. The same uppercut also stops somebody who jumps at you.',
      'Дээш гарах хамгийн богино зам. Энэ цохилт үсэрч дайрсныг ч зогсооно.',
    ],
  },
  {
    g: 'air',
    n: ['Over the wall', 'Ханан дээгүүр'],
    s: 'lk hp hk 2hp jump ap ap ak',
    tip: ['Your everyday combo. It needs no khiimori and no strands.', 'Өдөр тутмын холбоо. Хийморь ч, хялгас ч орохгүй.'],
  },
  {
    g: 'air',
    n: ['Like lightning', 'Аянга мэт'],
    s: 'jump ak lk hp hk 2hp s2',
    tip: ['Kick late, just before you land. It has to be blocked standing.', 'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана.'],
  },
  {
    g: 'super',
    n: ['It struck twice', 'Аянга хоёр буулаа'],
    s: 's2 sup1',
    tip: [
      'For somebody who jumps at you or presses too close: nothing can hit you as the blade goes up. One bar.',
      'Үсэрч дайрсан, эсвэл хэт шахсан хүнд: илд дээш гарах агшинд чамайг юу ч онохгүй. Нэг хэсэг хийморь.',
    ],
  },
  {
    g: 'super',
    n: ['Two cuts, one breath', 'Нэг амьсгаа, хоёр цавчилт'],
    s: 'lk hp hk s1 sup1',
    tip: ['Press Super as soon as the sword has landed.', 'Илд онмогц Их мэхээ дар.'],
  },
  {
    g: 'super',
    n: ['The guard is awake', 'Хишигтэн сэрүүн байна'],
    s: 'lk hp hk 2hp sup',
    tip: [
      'The uppercut lifts them. The riders arrive before they come down. Two bars.',
      'Доороос дээш цохилт хөөргөнө. Буухаас нь өмнө морьтнууд ирнэ. Хоёр хэсэг хийморь.',
    ],
  },
  {
    g: 'super',
    n: ['End of the watch', 'Манаа дууслаа'],
    s: 'hp hk s1 sup3',
    tip: ['Three full bars, for about half of their health.', 'Гурван дүүрэн хэсэг. Амийн тал орчмыг авна.'],
  },
  {
    g: 'wind',
    n: ['Wind on the blade', 'Ирэн дээрх салхи'],
    s: 'hk s1 wind hp hk s1',
    tip: ['One strand, and the same cut twice.', 'Нэг хялгас. Нэг цавчилт хоёр удаа.'],
  },
  {
    g: 'wind',
    n: ['The whole night', 'Бүтэн шөнө'],
    s: 'lk hp hk s1 wind hp hk 2hp jump ap ap ak',
    tip: ['Press Wind while the cut is landing. No khiimori needed.', 'Цавчилт онож байхад Салхи дар. Хийморь хэрэггүй.'],
  },
  {
    g: 'wind',
    n: ['A year without sleep', 'Нойргүй нэг жил'],
    s: 'hp hk s1 wind hk s1 wind hp hk s1 sup1',
    tip: ['Three strands and one bar, for about half of their health.', 'Гурван хялгас, нэг хэсэг хийморь. Амийн тал орчмыг авна.'],
  },
  {
    g: 'corner',
    n: ['The gate is shut', 'Хаалга хаалттай'],
    s: 'hk 2hp lk hk s2',
    at: 'corner',
    tip: [
      'The wall keeps them close. After the uppercut wait until you stand, then a light kick.',
      'Хана холдуулахгүй. Дээш цохилтын дараа босохоо хүлээгээд хөнгөн өшиглө.',
    ],
  },
  {
    g: 'corner',
    n: ['The last gate', 'Сүүлчийн хаалга'],
    s: 'hp hk 2hp lk hp hk 2hp s2 sup1',
    at: 'corner',
    tip: ['One bar and no strands, for almost half of their health.', 'Нэг хэсэг хийморь, хялгас орохгүй. Амийн тал шахмыг авна.'],
  },
  {
    g: 'counter',
    n: ['I was awake', 'Би сэрүүн байсан'],
    s: 'hk lk hp hk 2hk s3',
    read: 'counter',
    tip: [
      'Only after a COUNTER: the heavy kick holds them long enough for a light one.',
      'Зөвхөн COUNTER-ийн дараа: хүнд өшиглөлтөөс хөнгөн өшиглөлт амжина.',
    ],
  },
  {
    g: 'counter',
    n: ['Halt', 'Зогс'],
    s: 'hk lp hp hk s1 sup1',
    read: 'counter',
    tip: ['The same door, with one bar of khiimori at the end.', 'Мөн л тэр хаалгаар, төгсгөлд нь нэг хэсэг хийморь.'],
  },
  {
    g: 'punish',
    n: ['Call the guard', 'Хишигтнээ дууд'],
    s: 's1 sup',
    read: 'punish',
    tip: [
      'On their knees they cannot get out of the way of the riders. Two bars.',
      'Өвдөг сөхөрсөн хүн морьтнуудаас зайлж амжихгүй. Хоёр хэсэг хийморь.',
    ],
  },
  {
    g: 'punish',
    n: ['Not yet', 'Дуусаагүй шүү'],
    s: 's1 hp hk 2hp jump ap ap ak',
    read: 'punish',
    tip: [
      'The cut reaches far: use it when a blow has missed you. No khiimori, no strands.',
      'Цавчилт хол хүрнэ: өрсөлдөгч алдсан үед хэрэглэ. Хийморь ч, хялгас ч орохгүй.',
    ],
  },
  {
    g: 'punish',
    n: ['The last kheshig', 'Сүүлчийн хишигтэн'],
    s: 's1 hp hk s1 wind hp hk 2hp s2 sup1',
    read: 'punish',
    tip: ['One strand, one bar, and more than half of their health.', 'Нэг хялгас, нэг хэсэг хийморь. Амийн талаас илүүг авна.'],
  },
];
