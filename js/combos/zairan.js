// Zairan's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
// The mark (s1) opens about half a second after he has put it down: a step behind it is pressed when it throws them up.
export default [
  {
    g: 'first',
    n: ['Say how much', 'Хэдийг өгөхөө хэл'],
    s: 'lp hp s3',
    tip: [
      'It takes a strand and some khiimori from them, and a little health from him.',
      'Өрсөлдөгчөөс хялгас, хийморь авна. Зайран өөрөө ч жаахан амь алдана.',
    ],
  },
  {
    g: 'first',
    n: ['The hoof in the grass', 'Өвсөн дэх туурай'],
    s: '2lk 2lp hp hk s3',
    tip: ['The first kick has to be blocked crouching.', 'Эхний өшиглөлтийг зөвхөн сууж хаана.'],
  },
  {
    g: 'first',
    n: ['Nothing under your feet', 'Хөл дор чинь юу ч алга'],
    s: 's1 hp hk s3',
    tip: [
      'Put the mark down and wait. When the hole throws them up, meet them with the hoof.',
      'Тэмдгээ тавиад хүлээ. Цоорхой дээш шидэхэд туурайгаараа тос.',
    ],
  },
  {
    g: 'first',
    n: ['The back door', 'Арын хаалга'],
    s: 'hp hk 2hp s2 2lp s3',
    tip: [
      'He goes in at the drum and comes out behind them. As soon as you see him again, crouch and jab.',
      'Хэнгэргээр орж, ард нь гарч ирнэ. Дахин харагдмагц сууж байгаад хөнгөн цохь.',
    ],
  },
  {
    g: 'air',
    n: ['The sky is low today', 'Өнөөдөр тэнгэр намхан'],
    s: '2hp jump ap ap ap ak',
    tip: ['For somebody who jumps at you. Press early.', 'Үсэрч дайрсан хүнд. Эртхэн дар.'],
  },
  {
    g: 'air',
    n: ['In through the roof', 'Тооноор орох'],
    s: 'jump ak lk hp hk 2hp s2',
    tip: [
      'Kick late, just before you land. It has to be blocked standing, and at the end you are behind them.',
      'Буухын яг өмнө өшиглө. Зөвхөн зогсоогоороо хаана. Төгсгөлд нь ард нь гарна.',
    ],
  },
  {
    g: 'air',
    n: ['Feathers', 'Өд сөд'],
    s: 'lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'Your everyday combo. No khiimori, no strands, and about a third of their health.',
      'Өдөр тутмын холбоо. Хийморь, хялгасгүйгээр амийн гуравны нэг орчмыг авна.',
    ],
  },
  {
    g: 'super',
    n: ['Hands from below', 'Доороос гарах гар'],
    s: '2hp sup',
    tip: ['Two bars. Wherever they fall, the hands are already there.', 'Хоёр хэсэг хийморь. Хаана ч унасан гарууд хүлээж байна.'],
  },
  {
    g: 'super',
    n: ['Do you hear it?', 'Сонсож байна уу?'],
    s: 'hp hk 2hp s2 sup1',
    tip: [
      'One bar. He comes out behind them, and the drum pushes everything away.',
      'Нэг хэсэг хийморь. Ард нь гарч ирээд хэнгэргээ цохиход бүгд түлхэгдэнэ.',
    ],
  },
  {
    g: 'wind',
    n: ['Twice the debt', 'Өр хоёр дахин'],
    s: 'hp hk s3 wind hp hk s3',
    tip: [
      'The wind costs one strand, and each hole can take one back from them.',
      'Салхинд нэг хялгас зарна. Цоорхой бүр өрсөлдөгчөөс нэгийг буцааж авч чадна.',
    ],
  },
  {
    g: 'wind',
    n: ['Stay up there', 'Тэндээ байж бай'],
    s: 'hp hk s3 wind hk 2hp sup',
    tip: ['One strand and two bars for about half of their health.', 'Нэг хялгас, хоёр хэсэг хийморь. Амийн тал орчмыг авна.'],
  },
  {
    g: 'wind',
    n: ['Look through it', 'Нүхээр нь хар'],
    s: 'lk hp hk wind lk hp hk sup3',
    tip: ['Three bars and one strand. For the end of a round.', 'Гурван хэсэг хийморь, нэг хялгас. Даваа дуусгахад.'],
  },
  {
    g: 'wind',
    n: ['Two holes in the ground', 'Газрын хоёр цоорхой'],
    s: 's1 hk s3 wind s3 wind 2hp s1 sup',
    tip: [
      'Three strands and two bars. Put the second mark down while they are still in the air.',
      'Гурван хялгас, хоёр хэсэг хийморь. Хоёр дахь тэмдгийг өрсөлдөгч агаарт байхад тавь.',
    ],
  },
  {
    g: 'corner',
    n: ['The wall has a door too', 'Хананд ч хаалга бий'],
    s: 'hp hk 2hp s2 2lp hk s3',
    at: 'corner',
    tip: [
      'There is no room behind them, so he comes out in front. After the jab there is time for the big kick.',
      'Ард нь зай байхгүй тул Зайран урд нь гарч ирнэ. Хөнгөн цохилтын дараа хүнд өшиглөлт амжина.',
    ],
  },
  {
    g: 'corner',
    n: ['Nobody came out', 'Хэн ч гарч ирсэнгүй'],
    s: 'hp hk 2hp lk hp 2hp sup',
    at: 'corner',
    tip: [
      'Two bars. Kick them as they fall, lift them a second time, and leave the rest to the hands.',
      'Хоёр хэсэг хийморь. Унаж ирэхэд нь өшиглөөд дахин хөөргө. Үлдсэнийг нь гарууд хийнэ.',
    ],
  },
  {
    g: 'counter',
    n: ['Are you still in there?', 'Чи дотроо байна уу?'],
    s: 'hk lp hp hk s3',
    read: 'counter',
    tip: [
      'Only after a COUNTER: the kick holds them long enough for a jab.',
      'Зөвхөн COUNTER-ийн дараа: өшиглөлт хөнгөн цохилт амжих хугацаа өгнө.',
    ],
  },
  {
    g: 'counter',
    n: ['I heard it before you', 'Чамаас түрүүлж сонссон'],
    s: 'hk lp hp hk 2hp sup',
    read: 'counter',
    tip: [
      'The same door, with two bars behind it: about half of their health.',
      'Мөн л тэр хаалга. Хоёр хэсэг хийморьтой бол амийн тал орчим.',
    ],
  },
  {
    g: 'punish',
    n: ['Do not be afraid', 'Бүү ай'],
    s: 'hk s1 hp hk s3',
    read: 'punish',
    tip: [
      'A heavy PUNISH brings them to their knees, and they stay there until the mark opens.',
      'Хүнд PUNISH өвдөг сөхрүүлнэ. Тэмдэг нээгдтэл босож амжихгүй.',
    ],
  },
  {
    g: 'punish',
    n: ['Through the open door', 'Онгорхой хаалгаар'],
    s: 'hk hp hk 2hp s2 2lp s3',
    read: 'punish',
    tip: [
      'No khiimori, no strands, and still more than two fifths of their health.',
      'Хийморь ч, хялгас ч хэрэггүй. Тэгсэн ч амийн тавны хоёроос илүүг авна.',
    ],
  },
  {
    g: 'punish',
    n: ['Who speaks now?', 'Одоо хэн ярих вэ?'],
    s: 'hk s1 hp hk s3 wind hk 2hp sup',
    read: 'punish',
    tip: [
      'One mistake, one strand, two bars. Few combos take more.',
      'Нэг алдаа, нэг хялгас, хоёр хэсэг хийморь. Үүнээс ихийг авдаг холбоо цөөн.',
    ],
  },
];
