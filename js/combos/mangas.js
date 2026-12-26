// The Mangas's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
// He is slow after a heavy blow, so on the ground a COUNTER gives him no link. The kick from the air does.
export default [
  {
    g: 'first',
    n: ['A small bite', 'Жаахан хазах'],
    s: 'hp s3',
    tip: ['Learn this one first. The claws carry him right up to them.', 'Үүнээс эхэл. Савар нь өрсөлдөгчийн яг дэргэд хүргэнэ.'],
  },
  {
    g: 'first',
    n: ['Dinner is hot', 'Хоол халуун байна'],
    s: 'lk hp hk s1',
    tip: ['The fire pushes them away and gives you room.', 'Гал өрсөлдөгчийг холдуулж, чамд зай гаргаж өгнө.'],
  },
  {
    g: 'first',
    n: ['Toes first', 'Хөлийн хуруунаас нь'],
    s: '2lk lk hp hk s3',
    tip: ['The first kick has to be blocked crouching.', 'Эхний өшиглөлтийг зөвхөн сууж хаана.'],
  },
  {
    g: 'first',
    n: ['It fell on the floor', 'Газар унасан хоол'],
    s: 'hp hk 2hk s3',
    tip: ['Sweep them, and the claws are there before they land.', 'Шүүрч унагаагаад, газар хүрэхээс нь өмнө савраараа ура.'],
  },
  {
    g: 'air',
    n: ['It came by itself', 'Өөрөө хүрээд ирлээ'],
    s: '2hp jump ap ap ap ak',
    tip: ['For somebody who jumps at you. Press early.', 'Үсэрч дайрсан хүнд. Эртхэн дар.'],
  },
  {
    g: 'air',
    n: ['The mountain jumps', 'Уул үсрэв'],
    s: 'jump ak lk hp hk 2hk s3',
    tip: ['Kick late, just before you land. It has to be blocked standing.', 'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана.'],
  },
  {
    g: 'air',
    n: ['Play with the food', 'Хоолоороо тоглох'],
    s: 'lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'Your everyday combo. No khiimori, no strands, and about a third of their health.',
      'Өдөр тутмын холбоо. Хийморь, хялгасгүйгээр амийн гуравны нэг орчмыг авна.',
    ],
  },
  {
    g: 'super',
    n: ['Fall, then roar', 'Нураад архирах'],
    s: 's2 sup1',
    tip: [
      'He comes down from above, so it has to be blocked standing. If it lands, one bar is well spent.',
      'Дээрээс буудаг тул зөвхөн зогсоогоороо хаана. Оносон бол нэг хэсэг хийморийг бүү хайрла.',
    ],
  },
  {
    g: 'super',
    n: ['Three mouths', 'Гурван ам'],
    s: 'lk hp hk 2hp s3 sup1',
    tip: [
      'One bar. Up, then the claws in the air, then the roar.',
      'Нэг хэсэг хийморь. Хөөргөөд, агаарт нь савраараа ураад, дараа нь архирна.',
    ],
  },
  {
    g: 'wind',
    n: ['Second helping', 'Дахиад нэг таваг'],
    s: 'hp hk s3 wind hp hk s3',
    tip: ['One strand, and you eat the same thing twice.', 'Нэг хялгасаар нэг зүйлийг хоёр удаа иднэ.'],
  },
  {
    g: 'wind',
    n: ['Three heads breathe', 'Гурван толгой амьсгална'],
    s: 'hp hk s1 wind lk hp hk s1 wind hp hk s1',
    tip: [
      'Three strands. It is not his strongest, but it ends with them far away and burnt.',
      'Гурван хялгас. Хамгийн хүчтэй нь биш ч өрсөлдөгчийг түлээд холдуулна.',
    ],
  },
  {
    g: 'wind',
    n: ['Still hungry', 'Өлссөн хэвээр'],
    s: 'hp hk s3 wind lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'One strand and no khiimori for more than two fifths of their health.',
      'Нэг хялгас, хийморь хэрэггүй. Амийн тавны хоёроос илүүг авна.',
    ],
  },
  {
    g: 'wind',
    n: ['One for each head', 'Толгой бүрд нэг'],
    s: 'hp hk s3 wind lk hp hk s3 wind lk hp hk sup3',
    tip: ['Three strands and three bars. The biggest meal he can have.', 'Гурван хялгас, гурван хэсэг хийморь. Түүний хамгийн том зоог.'],
  },
  {
    g: 'corner',
    n: ['Under the table', 'Ширээн доогуур'],
    s: '2lk 2lp 2hp wind hp 2hp hp 2hp sup1',
    at: 'corner',
    tip: [
      'For somebody who stands in the corner and blocks: the first kick is low. One strand, one bar.',
      'Буланд зогсоод хааж байгаа хүнд: эхний өшиглөлт доогуур. Нэг хялгас, нэг хэсэг хийморь.',
    ],
  },
  {
    g: 'corner',
    n: ['Thrown from mouth to mouth', 'Амнаас ам руу'],
    s: 'hp hk 2hp wind hp 2hp hp hk s3',
    at: 'corner',
    tip: [
      'Two uppercuts. After the second one wait until you stand, then catch them against the wall.',
      'Хоёр удаа хөөргөнө. Хоёр дахийн дараа босохоо хүлээгээд, хананд тулгаж тос.',
    ],
  },
  {
    g: 'counter',
    n: ['Who jumped first?', 'Хэн түрүүлж үсэрсэн бэ?'],
    s: 'jump ak hp hk s3',
    read: 'counter',
    tip: [
      'When the kick from the air is a COUNTER, a heavy punch follows at once. Without it only a light one is fast enough.',
      'Агаараас өшиглөсөн нь COUNTER болбол шууд хүнд цохилт амжина. Үгүй бол зөвхөн хөнгөн нь амжина.',
    ],
  },
  {
    g: 'counter',
    n: ['The angry one wakes', 'Ууртай нь сэрлээ'],
    s: 'jump ak hp hk 2hp s3 sup1',
    read: 'counter',
    tip: ['The same kick, and one bar at the end.', 'Мөн л тэр өшиглөлт, төгсгөлд нь нэг хэсэг хийморь.'],
  },
  {
    g: 'punish',
    n: ['Look up', 'Дээшээ хар'],
    s: 'hk sup',
    read: 'punish',
    tip: [
      'Two bars. They are still on their knees when the sky begins to fall.',
      'Хоёр хэсэг хийморь. Өвдөг дээрээ байхад нь тэнгэрээс гал бууж эхэлнэ.',
    ],
  },
  {
    g: 'punish',
    n: ['Chew slowly', 'Удаан зажил'],
    s: 'hk hp hk 2hp jump ap ap ap ak',
    read: 'punish',
    tip: [
      'A heavy PUNISH brings them to their knees. Take your time: no khiimori, no strands, more than two fifths of their health.',
      'Хүнд PUNISH өвдөг сөхрүүлнэ. Яарах хэрэггүй. Хийморь, хялгасгүйгээр амийн тавны хоёроос илүү.',
    ],
  },
  {
    g: 'punish',
    n: ['Nothing left on the bone', 'Ясан дээр юу ч үлдсэнгүй'],
    s: 'hk hp hk s3 wind lk hp hk 2hk s3 sup1',
    read: 'punish',
    tip: ['One mistake, one strand, one bar: about half of their health.', 'Нэг алдаа, нэг хялгас, нэг хэсэг хийморь: амийн тал орчим.'],
  },
];
