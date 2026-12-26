// Süren's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
// The banner is four metres long: the thrust (s2) passes over whoever stands or hangs close in front of her, most of all in the corner.
// hp and s2 push a long way, so that the next blow lands where the iron is.
export default [
  {
    g: 'first',
    n: ['Mind the iron', 'Төмрөөс болгоомжил'],
    s: 'lp hp s2',
    tip: [
      'Learn this one first. It pushes them out to where only your pole reaches.',
      'Үүнээс эхэл. Өрсөлдөгчийг зөвхөн чиний иш хүрэх зайд түлхэнэ.',
    ],
  },
  {
    g: 'first',
    n: ['Stand closer', 'Наашаа зогс'],
    s: 'lk hp hk s3',
    tip: [
      'The rope brings them right up to you. Nobody moves first after it.',
      'Дээс өрсөлдөгчийг дэргэд чинь чирч авчирна. Үүний дараа хоёулаа зэрэг хөдөлнө.',
    ],
  },
  {
    g: 'first',
    n: ['Bow lower', 'Доош бөхий'],
    s: '2lk 2lp hp hk s2',
    tip: ['The first kick has to be blocked crouching.', 'Эхний өшиглөлтийг зөвхөн сууж хаана.'],
  },
  {
    g: 'first',
    n: ['The ground gives them back', 'Газар буцааж өгнө'],
    s: 'lk hp hk s1 lp hk s2',
    tip: [
      'The ground throws them up. Take the pole back first, then jab them as they fall.',
      'Газар өрсөлдөгчийг дээш шиднэ. Ишээ татаж аваад, унаж ирэхэд нь хөнгөн цохь.',
    ],
  },
  {
    g: 'air',
    n: ['Nothing above the banner', 'Тугнаас дээш гарахгүй'],
    s: '2hp jump ap ap ap ak',
    tip: ['For somebody who jumps at you. Press early.', 'Үсэрч дайрсан хүнд. Эртхэн дар.'],
  },
  {
    g: 'air',
    n: ['Down from the saddle', 'Мориноос буух'],
    s: 'jump ak lk hp hk s2',
    tip: ['Kick late, just before you land. It has to be blocked standing.', 'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана.'],
  },
  {
    g: 'air',
    n: ['Up the pole', 'Иш өөд'],
    s: 'lp lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'Two light blows give you time to see whether you hit. You come down beside them.',
      'Хоёр хөнгөн цохилтын хооронд оносон эсэхээ харж амжина. Төгсгөлд нь дэргэд нь бууна.',
    ],
  },
  {
    g: 'air',
    n: ['A knock on the ground', 'Газрыг тогших'],
    s: 'hp hk s1 hp 2hp jump ap ak',
    tip: [
      'No khiimori, no strands, and more than a third of their health.',
      'Хийморь ч, хялгас ч хэрэггүй. Тэгсэн ч амийн гуравны нэгээс илүүг авна.',
    ],
  },
  {
    g: 'super',
    n: ['Come here', 'Нааш ир'],
    s: 'hp s3 sup1',
    tip: ['The rope pulls them in, and both heels are already on the way.', 'Дээс чирж байх хооронд хоёр өсгий аль хэдийн нисэж явна.'],
  },
  {
    g: 'super',
    n: ['Eight hundred years of practice', 'Найман зуун жилийн бэлтгэл'],
    s: 'hp hk s1 lp s2 sup1',
    tip: [
      'One bar. The jab catches them in the air, the pole holds them there, and you jump.',
      'Нэг хэсэг хийморь. Хөнгөн цохилтоор агаарт тосоод, ишээр хатгаад, араас нь харайна.',
    ],
  },
  {
    g: 'wind',
    n: ['One strand was enough', 'Ганц хялгас хүрнэ'],
    s: 'hp hk s2 wind hp hk s1',
    tip: ['The thrust pushes them away, and the wind takes you after them.', 'Хатгалт холдуулна, салхи араас нь хүргэнэ.'],
  },
  {
    g: 'wind',
    n: ['The ninth pole', 'Ес дэх иш'],
    s: 'hp hk s2 wind hp hk s1 lp s2 sup1',
    tip: ['One strand and one bar for about half of their health.', 'Нэг хялгас, нэг хэсэг хийморь. Амийн тал орчмыг авна.'],
  },
  {
    g: 'wind',
    n: ['For the ninth', 'Ес дэхийн төлөө'],
    s: 'hp hk s2 wind hp hk s1 hp sup3',
    tip: [
      'All three bars, to end a round. The last thrust catches them low, just before they land.',
      'Гурван хэсэг хийморь, даваа дуусгахад. Сүүлчийн хатгалт газардахын өмнөхөн тосно.',
    ],
  },
  {
    g: 'corner',
    n: ['No way back', 'Буцах замгүй'],
    s: 'lk hp hk s1 lp hk sup1',
    at: 'corner',
    tip: [
      'Against the wall the iron ends up behind them. A jab holds them, and then the pole falls on them.',
      'Хананд тулсан үед төмөр нь ард нь гарчихдаг. Хөнгөн цохилтоор тогтоогоод, ишээ дээрээс нь буулга.',
    ],
  },
  {
    g: 'corner',
    n: ['Against the mountain', 'Ууланд тулгаж'],
    s: 'hp hk s1 hp 2hp jump ap ap ak',
    at: 'corner',
    tip: [
      'The wall keeps them in reach: one more thrust, and then up.',
      'Хана холдуулахгүй. Дахиад нэг хатгаад, дараа нь хөөргө.',
    ],
  },
  {
    g: 'counter',
    n: ['Who allowed you?', 'Хэн зөвшөөрсөн юм?'],
    s: 'hk lk hp hk s2',
    read: 'counter',
    tip: [
      'Only after a COUNTER: the heavy kick holds them long enough for a light one.',
      'Зөвхөн COUNTER-ийн дараа: хүнд өшиглөлт хөнгөн өшиглөлт амжих хугацаа өгнө.',
    ],
  },
  {
    g: 'counter',
    n: ['You did not salute', 'Чи ёслоогүй'],
    s: 'hk lk hp hk s1 lp hk s2',
    read: 'counter',
    tip: ['It begins the same way, and this time the ground joins in.', 'Эхлэл нь адилхан. Харин энэ удаа газар ч оролцоно.'],
  },
  {
    g: 'punish',
    n: ['Nothing moves', 'Юу ч хөдлөхгүй'],
    s: 'hk sup',
    read: 'punish',
    tip: [
      'Two bars. On their knees they cannot get away before the ground breaks.',
      'Хоёр хэсэг хийморь. Өвдөг сөхөрсөн хүн газар хагарахаас өмнө зугтаж амжихгүй.',
    ],
  },
  {
    g: 'punish',
    n: ['Salute properly', 'Ёсоор нь ёсол'],
    s: 'hk hp hk s1 lp hk s2',
    read: 'punish',
    tip: [
      'A heavy PUNISH brings them to their knees. No khiimori, no strands, and almost two fifths of their health.',
      'Хүнд PUNISH өвдөг сөхрүүлнэ. Хийморь, хялгасгүйгээр амийн тавны хоёр шахмыг авна.',
    ],
  },
  {
    g: 'punish',
    n: ['The bill for nine banners', 'Есөн тугийн өртөг'],
    s: 'hk hp hk s2 wind hp hk s1 lp s2 sup1',
    read: 'punish',
    tip: [
      'One mistake, one strand, one bar: more than half of their health.',
      'Нэг алдаа, нэг хялгас, нэг хэсэг хийморь: амийн талаас илүү.',
    ],
  },
];
