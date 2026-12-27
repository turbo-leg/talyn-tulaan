// Шалав's combos. A call (s1, s3) takes its time: the brother arrives about twenty frames later, so it belongs behind a heavy blow.
export default [
  {
    g: 'first',
    n: ['Head of the family', 'Айлын толгой'],
    s: 'lp hp s2',
    tip: ['Learn this one first: two punches, then his head.', 'Үүнээс эхэл: хоёр цохилт, дараа нь толгой.'],
  },
  {
    g: 'first',
    n: ['Lags!', 'Лагс!'],
    s: 'lp hp hk s1',
    tip: ['The call goes out while they are still reeling, and Lags throws them up.', 'Өрсөлдөгч ганхаж байхад дууд. Лагс дээш хөөргөнө.'],
  },
  {
    g: 'air',
    n: ['Two of us', 'Бид хоёр'],
    s: 'lk hp hk s1 hp s2',
    tip: [
      'Lags throws them up. Hit them once more before they land, then the head.',
      'Лагс хөөргөнө. Газар хүрэхээс нь өмнө цохиод, толгойгоор мөргө.',
    ],
  },
  {
    g: 'air',
    n: ['The leg first', 'Эхлээд хөл'],
    s: 'hp hk s3 hp s2',
    tip: ['Zalt takes the feet away. Be there when they come down.', 'Зальт хөлийг нь дэгээнэ. Унахаас нь өмнө амжиж цохь.'],
  },
  {
    g: 'air',
    n: ['All the way up', 'Дээшээ, дээшээ'],
    s: 'lk hp hk 2hp jump ap ap ap ak',
    tip: [
      'Crouching heavy punch lifts them. Jump after them and keep hitting.',
      'Сууж хүчтэй цохиод хөөргө. Араас нь үсрээд цохисоор бай.',
    ],
  },
  {
    g: 'super',
    n: ['Everybody at once', 'Гурвуулаа зэрэг'],
    s: 'lp hp hk sup1',
    tip: ['One bar. All three arrive.', 'Нэг хэсэг хийморь. Гурвуулаа ирнэ.'],
  },
  {
    g: 'super',
    n: ['Whose fault was that?', 'Хэний буруу вэ?'],
    s: 'lp hp hk sup3',
    tip: ['Three bars, and the longest argument on the steppe.', 'Гурван хэсэг хийморь, талын хамгийн урт маргаан.'],
  },
];
