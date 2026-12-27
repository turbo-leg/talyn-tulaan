// Nomin's combos, from easy to hard inside each group. The fields are explained in js/combos.js; tools/combos.mjs plays and finds them.
export default [
  {
    g: 'first',
    n: ['Too close for a bow', 'Нуманд ойрдсон зай'],
    s: 'lp hp s1',
    tip: ['Learn this one first. The arrow pushes them away from you again.', 'Үүнээс эхэл. Сум нь өрсөлдөгчийг чамаас дахин холдуулна.'],
  },
  {
    g: 'first',
    n: ['Kick at the clouds', 'Үүл өшиглөх'],
    s: '2lk 2hk s2',
    tip: ['Starts low: it opens up whoever blocks standing.', 'Доогуур эхэлдэг тул зогсоогоороо хаасан хүний хаалтыг нээнэ.'],
  },
  {
    g: 'first',
    n: ['Twice into the sky', 'Тэнгэр өөд хоёронтоо'],
    s: 's2 lp s2',
    tip: [
      'For somebody who jumps at you or presses too close: nothing can hit you as the kick begins. Land, then jab.',
      'Үсэрч дайрсан, эсвэл хэт шахсан хүнд: өшиглөлт эхлэх агшинд чамайг юу ч онохгүй. Газардаад хөнгөн цохь.',
    ],
  },
  {
    g: 'first',
    n: ['Put the bow away', 'Нумаа тавиад'],
    s: 'lk hp hk 2hk s2',
    tip: [
      'No arrows, no khiimori, no strands. One press after another, without a pause.',
      'Сум ч, хийморь ч, хялгас ч хэрэггүй. Завсаргүй, дараалуулаад л дар.',
    ],
  },
  {
    g: 'air',
    n: ['The falcon begins', 'Шонхор эхэлнэ'],
    s: 's3 2hp jump ap ap ak',
    tip: [
      'The falcon has to be blocked standing. When it strikes, meet them with the uppercut.',
      'Шонхрыг зөвхөн зогсоогоороо хаана. Шонхор онох үед доороос дээш цохиж тос.',
    ],
  },
  {
    g: 'air',
    n: ['Up among the falcons', 'Шонхруудын дунд'],
    s: 'lk hp 2hp jump ap ap ak',
    tip: ['Your everyday combo. Hold up as the uppercut lands.', 'Өдөр тутмын холбоо. Доороос дээш цохилт онох үед дээш дарна.'],
  },
  {
    g: 'air',
    n: ['Higher than the rock', 'Хаднаас ч өндөрт'],
    s: 'jump ak hp hk 2hp jump ap ap ak',
    tip: [
      'Kick late, just before you land. Then on the ground, and up into the air once more.',
      'Буухын яг өмнө өшиглө. Газарт буугаад, дахиад л дээшээ.',
    ],
  },
  {
    g: 'super',
    n: ['Three from the grass', 'Өвсөн дундаас гурав'],
    s: '2lk hp hk 2hk sup1',
    tip: ['Starts low and ends with three arrows. One bar of khiimori.', 'Доогуур эхэлж, гурван сумаар дуусна. Нэг хэсэг хийморь.'],
  },
  {
    g: 'super',
    n: ['One was not enough', 'Нэг сум хүрээгүй'],
    s: 's1 sup1',
    tip: [
      'The first arrow hits: press Super at once. Works from far away. One bar.',
      'Эхний сум онмогц Их мэхээ дар. Холоос ч болно. Нэг хэсэг хийморь.',
    ],
  },
  {
    g: 'super',
    n: ['Come and look', 'Ирээд хар даа'],
    s: 'jump ak hp sup3',
    tip: [
      'Over the guard of somebody who crouches. Three full bars, for the end of a round.',
      'Суугаад хаасан хүний дээгүүр. Гурван дүүрэн хэсэг, даваа дуусгахад.',
    ],
  },
  {
    g: 'super',
    n: ['One more arrow. Nine', 'Дахиад нэг сум. Ес'],
    s: 'lk hp hk 2hp sup',
    tip: [
      'Do not hurry: let the uppercut lift them first, and all nine will hit. Two bars.',
      'Бүү яар: өрсөлдөгчийг хөөрөхийг нь түр хүлээвэл есөн сум бүгд онино. Хоёр хэсэг.',
    ],
  },
  {
    g: 'wind',
    n: ['Behind the arrow', 'Сумныхаа араас'],
    s: 's1 wind hp hk s1',
    tip: [
      'Shoot from a distance. When the arrow hits, press Wind and you are there. It costs one strand.',
      'Холоос харва. Сум онох үед Салхи дарвал дор нь хүрээд очно. Нэг хялгас орно.',
    ],
  },
  {
    g: 'wind',
    n: ['The line across the sky', 'Тэнгэрт татсан зам'],
    s: 's3 hk wind hp hk s1',
    tip: ['Falcon, wind, arrow. It costs one strand.', 'Шонхор, салхи, сум. Нэг хялгас орно.'],
  },
  {
    g: 'wind',
    n: ['Ride the wind', 'Салхи унах'],
    s: 'lk hp hk wind hp hk 2hp jump ap ap ak',
    tip: ['Press Wind while the heavy kick is still landing, and begin again.', 'Хүнд өшиглөлт онож байхад Салхи дараад, дахин эхэл.'],
  },
  {
    g: 'wind',
    n: ['I brought nine', 'Есөн сум авч гардаг'],
    s: 'hp hk wind lk hp hk wind lk hp 2hp sup',
    tip: ['Three strands and two bars, for about half of their health.', 'Гурван хялгас, хоёр хэсэг хийморь. Амийн тал орчмыг авна.'],
  },
  {
    g: 'corner',
    n: ['Up the cliff', 'Хад өөд'],
    s: 'hk 2hp s2 hp s2',
    at: 'corner',
    tip: ['The wall keeps them close. Land, punch, and kick them up again.', 'Хана холдуулахгүй. Газардаад цохь, дахиад дээш өшиглө.'],
  },
  {
    g: 'corner',
    n: ['Nowhere to hide', 'Нуугдах газаргүй'],
    s: 'hp hk 2hp s2 2hp sup',
    at: 'corner',
    tip: [
      'Two uppercuts, then nine arrows. After the rising kick wait until you stand.',
      'Хоёр удаа дээш цохиод, есөн сум. Хөөрөх өшиглөлтийн дараа босохоо хүлээ.',
    ],
  },
  {
    g: 'counter',
    n: ['The arrow was faster', 'Сум түрүүлчихлээ'],
    s: 's1 hp hk 2hp jump ap ap ak',
    read: 'counter',
    tip: [
      'Shoot from close by, just as they wind up. Only a COUNTER gives you time to follow the arrow.',
      'Яг далайх үед нь ойроос харва. Зөвхөн COUNTER болбол сумныхаа араас амжина.',
    ],
  },
  {
    g: 'counter',
    n: ['The eye of an archer', 'Мэргэний нүд'],
    s: 'hk lk hp hk 2hk s2',
    read: 'counter',
    tip: [
      'After a COUNTER the heavy kick leaves time for a light one, and everything begins again.',
      'COUNTER-ийн дараа хүнд өшиглөлтөөс хөнгөн өшиглөлт амжина. Тэгээд бүгд шинээр эхэлнэ.',
    ],
  },
  {
    g: 'punish',
    n: ['The falcon comes down', 'Шонхор шумбалаа'],
    s: 'hk s3 2hp jump ap ap ak',
    read: 'punish',
    tip: ['They are on their knees: there is time to call the falcon.', 'Өрсөлдөгч өвдөг сөхөрсөн: шонхроо дуудах хугацаа бий.'],
  },
  {
    g: 'punish',
    n: ['One was enough', 'Ганц нь хангалттай'],
    s: 'hk hp hk 2hp jump ap ap ak',
    read: 'punish',
    tip: [
      'No khiimori, no strands, and still more than a third of their health.',
      'Хийморь ч, хялгас ч хэрэггүй. Тэгсэн ч амийн гуравны нэгээс илүүг авна.',
    ],
  },
  {
    g: 'punish',
    n: ['Empty quiver', 'Саадаг хоосорлоо'],
    s: 'hk s3 hk wind s2 s2 sup',
    read: 'punish',
    tip: [
      'Falcon, wind and nine arrows for one mistake. Land before you kick up a second time.',
      'Нэг алдаанд шонхор, салхи, есөн сум. Хоёр дахь хөөрөх өшиглөлтийн өмнө газардахаа хүлээ.',
    ],
  },
];
