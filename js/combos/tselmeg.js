// Tselmeg's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
export default [
  {
    g: 'first',
    n: ['Call the wolf', 'Чоно дуудах'],
    s: 'lk hp s1',
    tip: ['Learn this one first. The wolf pushes them back.', 'Үүнээс эхэл. Чоно өрсөлдөгчийг ухраана.'],
  },
  {
    g: 'first',
    n: ['Knock on the sky', 'Тэнгэрийн хаалга тогших'],
    s: '2lk 2hp s3',
    tip: ['Starts low: it opens up whoever blocks standing.', 'Доогуур эхэлдэг тул зогсоогоороо хаасан хүний хаалтыг нээнэ.'],
  },
  {
    g: 'first',
    n: ['Behind you', 'Ард чинь'],
    s: 'lp hp hk s2',
    tip: [
      'You come out on the other side of them. In the corner there is no room, so you come back in front.',
      'Чи өрсөлдөгчийн ард гарч ирнэ. Буланд зай байхгүй тул урд нь гарна.',
    ],
  },
  {
    g: 'first',
    n: ['The sky was listening', 'Тэнгэр сонсож байсан'],
    s: 'lk hp hk 2hp s3',
    tip: [
      'Drum as soon as the uppercut lands. The bolt finds them in the air.',
      'Дээш цохилт онмогц хэнгэргээ дэлд. Аянга агаарт нь онино.',
    ],
  },
  {
    g: 'air',
    n: ['Twice in one place', 'Нэг газар хоёронтоо'],
    s: '2hp s3 s3',
    tip: [
      'The uppercut also stops somebody who jumps at you. Drum, wait until you are free, drum again.',
      'Доороос дээш цохилт нь үсэрч дайрсныг ч зогсооно. Хэнгэргээ дэлд, хөдөлж болмогцоо дахин дэлд.',
    ],
  },
  {
    g: 'air',
    n: ['Dance of the drum', 'Хэнгэргийн бүжиг'],
    s: 'lk hp hk 2hp jump ap ap ak',
    tip: ['Your everyday combo. Hold up as the uppercut lands.', 'Өдөр тутмын холбоо. Дээш цохилт онох үед дээш дарна.'],
  },
  {
    g: 'air',
    n: ['It came from above', 'Дээрээс ирсэн юм'],
    s: 'jump ak lk hp hk 2hp s3 s3',
    tip: ['Kick late, just before you land. It has to be blocked standing.', 'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана.'],
  },
  {
    g: 'super',
    n: ['Do not turn round', 'Бүү эргэж хар'],
    s: 'lk hp hk s2 sup1',
    tip: ['Press Super as soon as you strike from behind. One bar.', 'Араас нь онмогц Их мэхээ дар. Нэг хэсэг хийморь.'],
  },
  {
    g: 'super',
    n: ['The sky answers', 'Тэнгэр хариулав'],
    s: 'lk hp hk 2hp sup',
    tip: ['Throw them up, and let the sky do the rest. Two bars.', 'Дээш хөөргөөд, үлдсэнийг нь тэнгэрт даатга. Хоёр хэсэг.'],
  },
  {
    g: 'super',
    n: ['Do not open the door', 'Хаалгаа битгий тайл'],
    s: '2lk hp hk s2 sup3',
    tip: [
      'Starts low and takes all three bars. For the end of a round.',
      'Доогуур эхэлж, гурван хэсгийг бүгдийг нь авна. Даваа дуусгахад.',
    ],
  },
  {
    g: 'wind',
    n: ['Walk around them', 'Тойроод гарах'],
    s: 'hp hk s2 wind hp hk 2hp jump ap ap ak',
    tip: ['Press Wind while the blow from behind is landing. One strand.', 'Араас нь онож байхад Салхи дар. Нэг хялгас.'],
  },
  {
    g: 'wind',
    n: ['Three knocks', 'Гурван тогшилт'],
    s: 'hp hk 2hp s3 s3 s2 wind 2hp sup',
    tip: [
      'One strand and two bars, for more than half of their health. After each bolt, wait until you are free.',
      'Нэг хялгас, хоёр хэсэг хийморь. Амийн талаас илүүг авна. Аянга бүрийн дараа хөдөлж болохоо хүлээ.',
    ],
  },
  {
    g: 'wind',
    n: ['Three shadows', 'Гурван сүүдэр'],
    s: 'hp hk s2 wind hp hk s2 wind hp hk s2 sup1',
    tip: [
      'Long, but it is the same thing three times. Three strands, one bar.',
      'Урт ч гэсэн нэг л зүйл гурван удаа. Гурван хялгас, нэг хэсэг хийморь.',
    ],
  },
  {
    g: 'corner',
    n: ['The walls have ears', 'Хана чихтэй'],
    s: 'hk 2hp hp hk s2',
    at: 'corner',
    tip: [
      'The wall keeps them close. Wait until you stand, then punch them out of the air.',
      'Хана холдуулахгүй. Босохоо хүлээгээд агаараас нь цохиж буулга.',
    ],
  },
  {
    g: 'corner',
    n: ['The drum does not stop', 'Хэнгэрэг зогсохгүй'],
    s: 'hp hk 2hp s3 s3 2hp s3 s2',
    at: 'corner',
    tip: ['Three bolts. No khiimori and no strands.', 'Гурван аянга. Хийморь ч, хялгас ч орохгүй.'],
  },
  {
    g: 'counter',
    n: ['The wolf knew first', 'Чоно түрүүлж мэдсэн'],
    s: 's1 hp hk 2hp s3 s3',
    read: 'counter',
    tip: [
      'Send the wolf from close by, just as they wind up. Only a COUNTER lets you follow it.',
      'Яг далайх үед нь ойроос чоноо явуул. Зөвхөн COUNTER болбол араас нь амжина.',
    ],
  },
  {
    g: 'counter',
    n: ['I heard you coming', 'Ирэхийг чинь сонссон'],
    s: 'hk lk hp hk 2hp s3 s1',
    read: 'counter',
    tip: [
      'After a COUNTER there is time for a light kick. Bolt first, then the wolf as they fall.',
      'COUNTER-ийн дараа хөнгөн өшиглөлт амжина. Эхлээд аянга, унаж байхад нь чоно.',
    ],
  },
  {
    g: 'punish',
    n: ['I was never there', 'Би тэнд байгаагүй'],
    s: 's2 sup',
    read: 'punish',
    tip: [
      'Nothing can touch you while you are gone. Come back behind their blow, and call the sky. Two bars.',
      'Алга болсон үед чинь чамд юу ч хүрэхгүй. Цохилтынх нь араас гарч ирээд тэнгэрээ дууд. Хоёр хэсэг.',
    ],
  },
  {
    g: 'punish',
    n: ['Too late to look', 'Харахад оройтжээ'],
    s: 's2 hp hk 2hp jump ap ap ak',
    read: 'punish',
    tip: [
      'The same way in, without khiimori. They are on their knees, so take your time.',
      'Мөн адил эхэлнэ, хийморь орохгүй. Өвдөг сөхөрсөн тул яарах хэрэггүй.',
    ],
  },
  {
    g: 'punish',
    n: ['The sky comes down', 'Тэнгэр буулаа'],
    s: 'hk s3 2hp s3 s3 s2 wind 2hp sup',
    read: 'punish',
    tip: [
      'For one mistake: one strand, two bars, and more than half of their health.',
      'Нэг алдааны төлөө: нэг хялгас, хоёр хэсэг хийморь, амийн талаас илүү.',
    ],
  },
];
