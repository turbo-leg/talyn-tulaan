// Salkhi's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
export default [
  {
    g: 'first',
    n: ['Mind the hooves', 'Туурайнаас болгоомжил'],
    s: 'lp hp s3',
    tip: ['Learn this one first. Both back hooves, and they fly far away.', 'Үүнээс эхэл. Хойт хоёр туурай нь хол шидчихнэ.'],
  },
  {
    g: 'first',
    n: ['Through the tall grass', 'Өндөр өвсөн дундуур'],
    s: '2lk hp hk s2',
    tip: ['Starts low: it opens up whoever blocks standing.', 'Доогуур эхэлдэг тул зогсоогоороо хаасан хүний хаалтыг нээнэ.'],
  },
  {
    g: 'first',
    n: ['Out of the gate', 'Гарааны зурхай'],
    s: 'lp hp hk 2hk s2',
    tip: ['Ends with them on the ground right in front of you.', 'Төгсгөлд нь өрсөлдөгч яг урд чинь унасан байна.'],
  },
  {
    g: 'air',
    n: ['Do not land yet', 'Буух болоогүй'],
    s: '2hp lp s2',
    tip: [
      'The uppercut also stops somebody who jumps at you. Wait until you stand, jab, and run.',
      'Доороос дээш цохилт нь үсэрч дайрсныг ч зогсооно. Босохоо хүлээ, хөнгөн цохь, тэгээд давхи.',
    ],
  },
  {
    g: 'air',
    n: ['Over the fence', 'Хашаан дээгүүр'],
    s: 'lk hp 2hp jump ap ap ak',
    tip: ['Your everyday combo. Hold up as the uppercut lands.', 'Өдөр тутмын холбоо. Дээш цохилт онох үед дээш дарна.'],
  },
  {
    g: 'air',
    n: ['Look, no hands', 'Хараач, гараа тавьчихлаа'],
    s: 'jump ak lk hp hk s3',
    tip: ['Kick late, just before you land. It has to be blocked standing.', 'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана.'],
  },
  {
    g: 'super',
    n: ['From behind the hill', 'Гүвээний цаанаас'],
    s: '2lk 2hk sup1',
    tip: ['Low, low again, and then she runs. One bar.', 'Доогуур хоёронтоо, дараа нь Салхи өөрөө давхина. Нэг хэсэг хийморь.'],
  },
  {
    g: 'super',
    n: ['Nobody can catch her', 'Хэн ч гүйцэхгүй'],
    s: 'hp hk s3 sup1',
    tip: [
      'She kicks them away and is there before they land. One bar.',
      'Хол өшиглөчихөөд, унахаас нь өмнө хүрээд очно. Нэг хэсэг хийморь.',
    ],
  },
  {
    g: 'super',
    n: ['Here they come', 'Сүрэг ирж явна'],
    s: 'lk hp hk 2hp sup',
    tip: [
      'Into the air first, and the whole herd runs through underneath. Two bars.',
      'Эхлээд хөөргө, тэгээд бүх сүрэг дайраад гарна. Хоёр хэсэг хийморь.',
    ],
  },
  {
    g: 'super',
    n: ['Let go of the reins', 'Жолоогоо тавь'],
    s: 'lk hp hk sup3',
    tip: ['Three full bars. For the end of a round.', 'Гурван дүүрэн хэсэг. Даваа дуусгахад.'],
  },
  {
    g: 'wind',
    n: ['Second lap', 'Хоёр дахь тойрог'],
    s: 'hk s3 wind hk s3',
    tip: ['Short and simple: the same two kicks, twice. One strand.', 'Богино, энгийн: нөгөө хоёр өшиглөлтөө дахиад л. Нэг хялгас.'],
  },
  {
    g: 'wind',
    n: ['Kick, wind, sky', 'Туурай, салхи, тэнгэр'],
    s: 'hp hk s3 wind hk 2hp jump ap ap ak',
    tip: ['Press Wind as the hooves land, and catch up with them in the air.', 'Туурай онох үед Салхи дараад, агаарт нь гүйцэж оч.'],
  },
  {
    g: 'wind',
    n: ['Three laps', 'Гурван тойрог'],
    s: 'hp hk s2 wind hp hk s2 wind hp hk s3 sup1',
    tip: [
      'Three strands and one bar, for about half of their health. Press Wind while she is still running.',
      'Гурван хялгас, нэг хэсэг хийморь. Амийн тал орчмыг авна. Давхиж байхад нь Салхи дар.',
    ],
  },
  {
    g: 'corner',
    n: ['The fence holds', 'Хашаа даана'],
    s: 'hk 2hp lp hk s3',
    at: 'corner',
    tip: ['The wall keeps them close. Wait until you stand, then jab.', 'Хана холдуулахгүй. Босохоо хүлээгээд хөнгөн цохь.'],
  },
  {
    g: 'corner',
    n: ['Higher than the fence', 'Хашаанаас ч өндөр'],
    s: 'hk 2hp lp hk 2hp jump ap ap ak',
    at: 'corner',
    tip: [
      'Two uppercuts and no khiimori. The jab in the middle is the hard part.',
      'Хоёр удаа дээш цохино, хийморь орохгүй. Дундах хөнгөн цохилт нь хэцүү.',
    ],
  },
  {
    g: 'corner',
    n: ['Crowd at the finish', 'Бариан дээрх бужигнаан'],
    s: 'hp hk 2hp lp hk s3 sup1',
    at: 'corner',
    tip: ['One bar and no strands, for almost half of their health.', 'Нэг хэсэг хийморь, хялгас орохгүй. Амийн тал шахмыг авна.'],
  },
  {
    g: 'counter',
    n: ['Dust at the start', 'Гарааны тоос'],
    s: 's1 lk hp hk s3',
    read: 'counter',
    tip: [
      'Stamp close to them, just as they wind up. Only a COUNTER gives you time to follow.',
      'Яг далайх үед нь ойрхон дэвс. Зөвхөн COUNTER болбол араас нь амжина.',
    ],
  },
  {
    g: 'counter',
    n: ['We were faster', 'Бид түрүүлчихлээ'],
    s: 'hk lp hp hk 2hk s2',
    read: 'counter',
    tip: ['After a COUNTER the heavy kick leaves time for a jab.', 'COUNTER-ийн дараа хүнд өшиглөлтөөс хөнгөн цохилт амжина.'],
  },
  {
    g: 'punish',
    n: ['The herd heard her', 'Сүрэг нь сонссон'],
    s: 'hk sup',
    read: 'punish',
    tip: [
      'On their knees they cannot run from the herd. Two bars.',
      'Өвдөг сөхөрсөн хүн адуун сүргээс зугтаж амжихгүй. Хоёр хэсэг хийморь.',
    ],
  },
  {
    g: 'punish',
    n: ['Never lost a race', 'Уралдаанд хоцорч үзээгүй'],
    s: 'hk hp hk 2hp jump ap ap ak',
    read: 'punish',
    tip: [
      'No khiimori, no strands, and still more than a third of their health.',
      'Хийморь ч, хялгас ч хэрэггүй. Тэгсэн ч амийн гуравны нэгээс илүүг авна.',
    ],
  },
  {
    g: 'punish',
    n: ['First over the line', 'Барианд түрүүлж'],
    s: 'hk hp hk s3 wind hp hk s3 sup1',
    read: 'punish',
    tip: ['One strand and one bar, for about half of their health.', 'Нэг хялгас, нэг хэсэг хийморь. Амийн тал орчмыг авна.'],
  },
];
