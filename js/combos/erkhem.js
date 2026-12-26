// Erkhem's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
// His holds (s3 and the super with two bars) only take somebody who has both feet on the ground.
export default [
  {
    g: 'first',
    n: ['Elbows on the table', 'Ширээн дээр тохойлдоггүй'],
    s: 'lp hp s2',
    tip: ['Learn this one first. Quick, and it puts them on their back.', 'Үүнээс эхэл. Хурдан, бас нуруугаар нь унагаана.'],
  },
  {
    g: 'first',
    n: ['Mind your heel', 'Өсгийгөө болгоомжил'],
    s: 'hp hk s3',
    tip: [
      'After you have blocked something slow. They fall right beside you.',
      'Удаан цохилтыг хаасны дараа. Өрсөлдөгч яг дэргэд чинь унана.',
    ],
  },
  {
    g: 'first',
    n: ['Start with the feet', 'Хөлөөс нь эхэл'],
    s: '2lk 2lp hp hk 2hk s2',
    tip: [
      'The first kick has to be blocked crouching. At the end he sweeps them, and the elbow meets them before they land.',
      'Эхний өшиглөлтийг зөвхөн сууж хаана. Төгсгөлд нь шүүрээд, газар хүрэхээс нь өмнө тохойгоор тосно.',
    ],
  },
  {
    g: 'air',
    n: ['Come down', 'Буугаад ир'],
    s: '2hp jump ap ap ap ak',
    tip: ['For somebody who jumps at you. Press early.', 'Үсэрч дайрсан хүнд. Эртхэн дар.'],
  },
  {
    g: 'air',
    n: ['The eagle lands', 'Дэвээд буух'],
    s: 'jump ak hp hk 2hk s2',
    tip: ['Kick late, just before you land. It has to be blocked standing.', 'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана.'],
  },
  {
    g: 'air',
    n: ['Look at the sky', 'Тэнгэр өөд хар'],
    s: 'lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'Your everyday combo. No khiimori, no strands, and more than a third of their health.',
      'Өдөр тутмын холбоо. Хийморь, хялгасгүйгээр амийн гуравны нэгээс илүүг авна.',
    ],
  },
  {
    g: 'super',
    n: ['Hold on to something', 'Юмнаас барьж бай'],
    s: 'hp sup',
    tip: ['One blow, two bars, and about two fifths of their health.', 'Ганц цохилт, хоёр хэсэг хийморь. Амийн тавны хоёр орчмыг авна.'],
  },
  {
    g: 'super',
    n: ['Foot, elbow, shoulder', 'Хөл, тохой, мөр'],
    s: 'hp hk 2hk s2 sup1',
    tip: [
      'One bar. The sweep lifts them for the elbow, and the elbow for the shoulder.',
      'Нэг хэсэг хийморь. Шүүрэлт тохойд нь, тохой мөрөнд нь хөөргөж өгнө.',
    ],
  },
  {
    g: 'wind',
    n: ['Both sides of the field', 'Талбайн хоёр тал'],
    s: 'hp hk wind 2lk hp hk sup',
    tip: [
      'Do not throw them up first: this super only takes hold of somebody who stands. About half of their health.',
      'Түрүүлж бүү хөөргө. Энэ их мэх зөвхөн зогсож байгаа хүнийг барина. Амийн тал орчмыг авна.',
    ],
  },
  {
    g: 'wind',
    n: ['The field goes quiet', 'Талбай нам гүм'],
    s: 'lk hp hk wind lk hp hk sup3',
    tip: ['Three bars and one strand. For the end of a round.', 'Гурван хэсэг хийморь, нэг хялгас. Даваа дуусгахад.'],
  },
  {
    g: 'wind',
    n: ['Not finished yet', 'Дуусаагүй байна'],
    s: 'hp hk wind lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'One strand and no khiimori. The wind brings you back to where your hands reach.',
      'Нэг хялгас, хийморь хэрэггүй. Салхи гар хүрэх зайд буцааж авчирна.',
    ],
  },
  {
    g: 'wind',
    n: ['Three bouts', 'Гурвантаа барилдах'],
    s: 'lk hp hk wind lk hp hk wind lk hp hk s3',
    tip: [
      'Three strands, and the same three blows three times. Learn the rhythm.',
      'Гурван хялгас. Нэг л гурван цохилтыг гурав давтана. Хэмнэлийг нь тогтоо.',
    ],
  },
  {
    g: 'corner',
    n: ['Twice off the ground', 'Хоёр дахиа өргөх'],
    s: 'hp hk 2hp 2hp lk s2',
    at: 'corner',
    tip: ['Wait until you stand, then lift them again before they land.', 'Босохоо хүлээгээд, газар хүрэхээс нь өмнө дахин хөөргө.'],
  },
  {
    g: 'corner',
    n: ['The front row is full', 'Түрүү эгнээ дүүрсэн'],
    s: 'hp hk s2 wind hk 2hp hk s2 sup1',
    at: 'corner',
    tip: [
      'One strand, one bar, about half of their health. The wall gives back what the elbow throws away.',
      'Нэг хялгас, нэг хэсэг хийморь, амийн тал орчим. Тохойн шидсэнийг хана буцааж өгнө.',
    ],
  },
  {
    g: 'counter',
    n: ['I only need it once', 'Ганц удаа л хэрэгтэй'],
    s: 'hk lk hp hk s3',
    read: 'counter',
    tip: [
      'Only after a COUNTER: the heavy kick holds them long enough for a light one.',
      'Зөвхөн COUNTER-ийн дараа: хүнд өшиглөлт хөнгөн өшиглөлт амжих хугацаа өгнө.',
    ],
  },
  {
    g: 'counter',
    n: ['Give me your arm', 'Гараа өг'],
    s: 'hk 2lp hp sup',
    read: 'counter',
    tip: ['Few buttons, two bars, almost half of their health.', 'Цөөхөн товч, хоёр хэсэг хийморь, амийн тал шахам.'],
  },
  {
    g: 'punish',
    n: ['One more', 'Дахиад үзье'],
    s: 'hk hp hk 2hk s2',
    read: 'punish',
    tip: [
      'A heavy PUNISH brings them to their knees. Take your time, then sweep them off them.',
      'Хүнд PUNISH өвдөг сөхрүүлнэ. Яаралгүй дахин эхлээд, төгсгөлд нь шүүрч унага.',
    ],
  },
  {
    g: 'punish',
    n: ['The other way this time', 'Энэ удаа нөгөө тал руу'],
    s: 'hk hp hk sup',
    read: 'punish',
    tip: ['Two bars and no strands for about half of their health.', 'Хоёр хэсэг хийморь, хялгас хэрэггүй. Амийн тал орчмыг авна.'],
  },
  {
    g: 'punish',
    n: ['Everybody saw it', 'Наадам даяараа харсан'],
    s: 'hk hp hk 2hk s2 wind hk s2 sup1',
    read: 'punish',
    tip: [
      'One mistake, one strand, one bar: more than half of their health.',
      'Нэг алдаа, нэг хялгас, нэг хэсэг хийморь: амийн талаас илүү.',
    ],
  },
];
