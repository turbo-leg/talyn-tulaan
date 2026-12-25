// Story mode: nine nights. Text is [English, Mongolian]. {me} is the player's fighter, {op} the opponent.
// stage, time: where and at what hour the whole night plays (js/places.js); absent: what is not there; poles: the nine of them are.
// foe: who you meet (the game swaps in someone else if that is you). o: rules for the fight, read by sim.js.
export const SAGA = [
  {
    t: ['The Naadam with no prize', 'Бай шагналгүй наадам'],
    foe: 'khuder',
    stage: 'naadam',
    time: 'morning',
    o: { need: 2 },
    a: [
      [
        'Nobody raised a flag that morning. A flag with no wind hangs like a dead thing. {me} walked out to the middle of the field all the same, and did not move from it.',
        'Тэр өглөө хэн ч туг босгосонгүй. Салхигүй туг үхсэн юм шиг унжина. Гэтэл {me} талбайн голд гарч зогсоод, тэндээсээ хөдөлсөнгүй.',
      ],
      [
        'The rule was simple. Lose, and you go home. Win, and the old people tie a white hair to your banner and stop looking you in the eye.',
        'Ёс нь энгийн. Ялагдвал гэртээ харина. Ялбал хөгшид тугт чинь цагаан хялгас уяад, нүд өөд чинь эгцэлж харахаа болино.',
      ],
    ],
    z: [
      'The first hair went on. It should have moved a little. We all watched it not move.',
      'Анхны хялгасыг уялаа. Ядаж ялимгүй хийсэх учиртай байсан. Хийсэхгүй байгааг нь бид бүгд харж зогсов.',
    ],
    k: [
      {
        id: 'e',
        who: 'erkhem',
        not: ['khuder', 'erkhem'],
        x: [
          'You put down the wrong man. That title was never his to lose.',
          'Чи буруу хүнийг унагалаа. Тэр цол анхнаасаа түүнийх биш байсан.',
        ],
      },
      {
        id: 0,
        who: 'dolgor',
        x: [
          'An old man was sitting under the middle banner, holding up his hand for a wind that was not there. Somebody asked me who he was. I said that I did not know him.',
          'Дундах тугийн дор нэг өвгөн, үгүй болсон салхинд алгаа тосон сууж байв. «Тэр хэн бэ?» гэж нэг хүн надаас асуулаа. Танихгүй хүн гэж би хэлсэн.',
        ],
      },
    ],
    own: {
      // Khüder does not have to look for an opponent
      id: '1e',
      foe: 'erkhem',
      quiet: 1,
      rule: ['He has waited eleven years for his turn.', 'Тэр ээлжээ арван нэгэн жил хүлээсэн.'],
      a: [
        [
          'Khüder walked out to the middle of the field, and the crowd went quiet, as it always did. Then a man in the front row stood up.',
          'Хүдэр талбайн голд гарахад олон түмэн ердийнхөөрөө чимээгүй болов. Тэгтэл түрүү эгнээнээс нэг хүн босож ирлээ.',
        ],
        {
          who: 'erkhem',
          x: [
            'Eleven years you have worn a dead man’s title. That day I was next in line. I still am.',
            'Арван нэгэн жил чи үхсэн хүний цолыг зүүж явна. Тэр өдөр дараагийн ээлж минийх байсан. Одоо ч минийх.',
          ],
        },
      ],
      z: {
        who: 'erkhem',
        x: [
          'Softly. You put me down softly. That is just how you did it to him.',
          'Зөөлөн. Чи намайг зөөлөн тавилаа. Түүнийг ч яг ингэж тавьсан.',
        ],
      },
    },
  },
  {
    t: ['The horse that would not stop', 'Зогсдоггүй морь'],
    foe: 'salkhi',
    stage: 'orkhon',
    time: 'overcast',
    o: { need: 1, time: 40, foeSt: 9 },
    rule: ['One round. She begins with all nine strands.', 'Нэг даваа. Тэр есөн хялгас бүгдтэй нь эхэлнэ.'],
    a: [
      [
        'Every herd on the steppe was standing still, facing the same way, as they do before snow. One horse was running. There was a boy on her, for the moment.',
        'Талын адуу бүгд цас орохын өмнөх шиг нэг зүг харан зогсоно. Ганц гүү давхиж явлаа. Дээр нь нэг хүү байв, түр зуур л даа.',
      ],
      [
        'She was not running away. I know that now. She was running to find out how big the quiet was.',
        'Зугтаж яваа юм биш байж. Одоо би мэднэ. Энэ нам гүм хаана хүрээд дуусдаг бол гэж давхисан нь тэр.',
      ],
    ],
    z: [
      'She let {me} touch her neck. There was a white hair in her mane that was not hers.',
      '{me} хүзүүнд нь гар хүргэхэд гүү дургүйцсэнгүй. Дэлэнд нь өөрийнх нь биш ганц цагаан хялгас байлаа.',
    ],
    pick: {
      key: 'boy',
      q: [
        'Temüülen wants to come along. He has brought a bag of dried curds and no plan.',
        'Тэмүүлэн хамт явъя гэнэ. Нэг уут ааруул авч, ямар ч төлөвлөгөөгүй ирж.',
      ],
      c: [
        {
          v: 'yes',
          t: ['Let him come', 'Хамт явъя'],
          d: ['He cheers at every fight. You begin with more khiimori.', 'Тулаан бүрт уухайлна. Илүү их хийморьтой эхэлнэ.'],
        },
        {
          v: 'no',
          t: ['Send him home', 'Гэрт нь харъя'],
          d: ['He leaves you the curds. You begin with more health.', 'Ааруулаа чамд үлдээнэ. Илүү их амьтай эхэлнэ.'],
        },
      ],
    },
  },
  {
    t: ['A shadow with no owner', 'Эзэнгүй сүүдэр'],
    foe: 'mangas',
    stage: 'naadam',
    time: 'sunset',
    absent: ['fans', 'pony'],
    quiet: 1,
    o: { need: 2, foeHp: 0.55, foeDmg: 0.9, foeSt: 3 },
    rule: ['The Mangas has sent its shadow. It is weaker than the real one.', 'Мангас сүүдрээ илгээжээ. Жинхэнээсээ сул дорой.'],
    a: [
      [
        'At sunset every shadow on the field lay pointing east, except one. That one was walking.',
        'Нар жаргахад талбайн сүүдэр бүхэн зүүн зүг хэвтэнэ. Ганц нь л хэвтсэнгүй. Тэр нь алхаж явлаа.',
      ],
      [
        'It had three heads and no feet. It went from banner to banner, smelling each one, and then it smelled {me}.',
        'Гурван толгойтой, хөл гэж үгүй. Туг бүрийг тойрон үнэрлэсээр, эцэст нь {me:g} үнэрлэлээ.',
      ],
    ],
    z: [
      'It went out like a lamp. There was a white hair in the ash, and the ash was still warm.',
      'Тэр дэн шиг бөхөөд алга болов. Үнсэнд нь ганц цагаан хялгас үлдэж, үнс нь бүлээн хэвээр байлаа.',
    ],
    k: [
      {
        who: 'khaan',
        as: ['An old man', 'Нэгэн өвгөн'],
        x: ['You fight well, for somebody who is asking the wrong question.', 'Тулаан чинь сайн байна. Харин асуулт чинь буруу байна.'],
      },
      {
        who: 'dolgor',
        x: ['He is very old. Old people say things. Drink your tea.', 'Их настай хүн дээ. Өтөлсөн хүн юу эс ярих вэ. Цайгаа уу.'],
      },
    ],
  },
  {
    t: ['Eleven paces', 'Арван нэгэн алхам'],
    foe: 'nomin',
    stage: 'orkhon',
    time: 'night',
    absent: ['ger', 'pony', 'tug_white', 'falcon'],
    o: { need: 2, noWind: 1 },
    rule: ['The wind is dead tonight. Nobody has any strands.', 'Энэ шөнө салхи огт алга. Хэнд ч хялгас байхгүй.'],
    a: [
      [
        'There was not enough wind that night to bend a candle. It is the only kind of night an archer trusts completely.',
        'Тэр шөнө зулын дөл ганхуулах ч салхи байсангүй. Мэргэн харваачийн бүрэн итгэдэг ганц шөнө тийм байдаг юм.',
      ],
      [
        'Nomin had followed her falcon’s line as far as it went. It ended at {me}. She already had an arrow on the string.',
        'Номин шувууныхаа замыг эцсийг нь хүртэл мөшгөжээ. Зам нь {me} дээр ирээд төгсөв. Сум нь хэдийнээ хөвчин дээр байлаа.',
      ],
    ],
    z: [
      'She counted her arrows and gave up her strand without being asked. Keep going that way, she said. If you hear a bird, do not answer it.',
      'Номин сумаа тоолоод, гуйгаагүй байхад хялгасаа өгөв. «Тийшээ яв» гэв. «Шувуу дуугарвал бүү хариул».',
    ],
  },
  {
    t: ['The guard who does not sleep', 'Нойргүй манаач'],
    foe: 'tomor',
    stage: 'altai',
    time: 'morning',
    absent: ['ger', 'tug_black'],
    poles: 1,
    o: { need: 2, foeHp: 0.8, foeDmg: 1.25 },
    rule: ['He is worn out: less health, but every blow lands harder.', 'Тэр туйлдсан: амь багатай ч цохилт бүр нь илүү хүнд.'],
    a: [
      [
        'Nine poles, and one man walking round them in the snow. He had worn a path as deep as his knee.',
        'Есөн шон, тэднийг цасан дундуур тойрох ганц хүн. Алхсаар байгаад өвдөг татсан жим гаргачихжээ.',
      ],
      [
        'I had the shears in my hand, he said, and I do not remember it. A tea bowl was standing in the snow beside the path. He had been walking round it for a year.',
        '«Хайч миний гарт байсан, яагаад гэдгийг санахгүй байна» гэж тэр хэлэв. Жимийнх нь хажууд, цасан дээр нэг цайны аяга байлаа. Бүтэн жил тэр аягыг тойрч алхжээ.',
      ],
    ],
    z: [
      'He did not sit down when he had lost. He put away his sword, turned back to the poles, and went on guard again.',
      'Ялагдсан ч тэр суусангүй. Илдээ хуйлаад, шонгууд руугаа эргэж, манаандаа дахин зогслоо.',
    ],
    k: [
      {
        who: 'dolgor',
        not: 'suren',
        x: [
          'That same morning a woman came up the hill and pulled the ninth pole out of the ground. Her family had put it there. She asked me who had cut the hair. I said that the tea was ready.',
          'Тэр өглөө нэг бүсгүй толгой өөд гарч ирээд, ес дэх ишийг газраас суга татав. Өвөг дээдэс нь босгосон иш юм байж. «Хялгасыг хэн хайчилсан бэ?» гэж надаас асуулаа. «Цай болчихсон» гэж би хэлсэн.',
        ],
      },
    ],
  },
  {
    t: ['Two roads', 'Хоёр зам'],
    foe: 'tselmeg',
    stage: 'khuvsgul',
    time: 'ice',
    absent: ['tug_white'],
    o: { need: 2 },
    fork: {
      key: 'road',
      q: [
        'The path splits at the lake. A drum is beating on the ice. Beyond it, smoke is rising from a ger where nobody lives.',
        'Нуурын эрэгт зам хоёр салав. Мөсөн дээр хэнгэрэг дуугарна. Цаана нь хэн ч амьдардаггүй гэрээс утаа гарч байна.',
      ],
      c: [
        {
          v: 'drum',
          t: ['Follow the drum', 'Хэнгэргийг дагая'],
          d: ['Tselmeg has heard a name nobody will say.', 'Цэлмэг хэний ч хэлдэггүй нэрийг сонссон.'],
        },
        {
          v: 'smoke',
          t: ['Follow the smoke', 'Утааг дагая'],
          d: ['Somebody has lit a stove that has been cold for years.', 'Олон жил хөрсөн зуухыг хэн нэгэн галлажээ.'],
        },
      ],
    },
    a: [
      [
        'Tselmeg sat on the ice with her ear against the drum. There is a man knocking, she said. He has been knocking for sixty years.',
        'Цэлмэг мөсөн дээр хэнгэрэгтээ чихээ наан сууж байлаа. «Нэг хүн тогшоод байна» гэж тэр хэлэв. «Жаран жил тогшиж байна».',
      ],
      [
        'She would tell {me} his name, but not for free. Nothing that comes through that drum is free.',
        'Нэрийг нь {me:d} хэлж өгнө, гэвч зүгээр биш. Тэр хэнгэргээр ирсэн юм хариугүй байдаггүй.',
      ],
    ],
    z: [
      'Galsan, she said. The third head is called Galsan. I dropped a cup when they told me that. I said it was my hands.',
      '«Галсан» гэж тэр хэлэв. Гурав дахь толгойг нь Галсан гэдэг юм байна. Үүнийг сонсоод би аягаа алдчихлаа. «Гар салганаад л байна даа» гэсэн.',
    ],
    k: [
      {
        who: 'khaan',
        x: [
          'I raised those nine banners the year they made me khaan. White, for peace. I have slept in the middle one ever since. Somebody woke me with a pair of shears.',
          'Намайг хаан өргөмжилсөн жил би энэ есөн тугийг мандуулав. Цагаан нь энх цагийн өнгө бөлгөө. Түүнээс хойш дундахад нь нойрсож байлаа. Нэгэн хүний хайч намайг сэрээв.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'You will have guessed who he is. Everybody does. He never learned to sit like an ordinary man.',
          'Хэн болохыг нь гадарласан биз. Хүн болгон гадарладаг юм. Жирийн хүн шиг сууж сураагүй дээ.',
        ],
      },
    ],
    alt: {
      foe: 'mangas',
      stage: 'home',
      time: 'cold',
      quiet: 1,
      o: { need: 1, foeHp: 0.6, foeSt: 9 },
      rule: [
        'One round against a shadow of the Mangas. It holds all nine strands.',
        'Мангасын сүүдэртэй нэг даваа. Есөн хялгас бүгд түүнд байна.',
      ],
      a: [
        [
          'Somebody had lit the stove in an empty ger. A man’s deel still hung on the hook, sixty years out of fashion. Nobody had moved it.',
          'Эзгүй гэрт хэн нэгэн гал түлжээ. Жаран жилийн өмнөх эсгүүртэй эр дээл унинд өлгөөтэй хэвээр. Түүнийг хэн ч хөдөлгөөгүй байж.',
        ],
        [
          'A shadow was sitting by the fire with strands in its lap. It had put out two bowls, as if it were expecting a guest. {me} was not the guest.',
          'Галын дэргэд нэг сүүдэр өвөртөө хялгас овоолон суужээ. Зочин хүлээсэн юм шиг хоёр аяга тавьчихсан байв. Хүлээсэн зочин нь {me} биш байлаа.',
        ],
      ],
      z: [
        'Under the bed there were three more strands, and a fiddle with no strings. I told {me} to leave the fiddle where it was.',
        'Орны доор бас гурван хялгас, чавхдасгүй нэг хуур байв. Хуурыг байсан газарт нь орхи гэж би {me:d} хэлсэн.',
      ],
    },
  },
  {
    t: ['The one who walks behind', 'Ардаас алхагч'],
    foe: 'self',
    stage: 'khuvsgul',
    time: 'late',
    absent: ['tug_white', 'fires'],
    o: { need: 1, survive: 1, time: 45, foeDmg: 1.1 },
    rule: ['Stay standing until the clock runs out, or win outright.', 'Цаг дуустал тогтож үлд, эсвэл шууд ял.'],
    a: [
      [
        'Without wind a person’s khiimori has nowhere to go, so it walks behind them. On the seventh night {me} turned round.',
        'Салхигүй бол хүний хийморь одох газаргүй болж, эзнийхээ араас алхдаг юм. Долоо дахь шөнө {me} эргээд харлаа.',
      ],
      [
        'It had the same face, and it was angry, and it was right about most things.',
        'Царай нь ав адилхан, уур нь хүрсэн, хэлсэн үг нь ихэвчлэн зөв байв.',
      ],
    ],
    z: [
      'You do not beat that one. You last until morning, and it gets tired, and the two of you go on.',
      'Түүнийг ялдаггүй юм. Үүр цайтал тэсчихвэл цаадах чинь ядарна, тэгээд хоюулаа цааш явна.',
    ],
  },
  {
    t: ['Everyone you knocked down', 'Чиний унагасан бүхэн'],
    foe: 'gauntlet',
    stage: 'waste',
    absent: ['tug_black', 'fires'],
    o: { need: 1 },
    rule: ['Two opponents, one round each. Your wounds stay with you.', 'Хоёр өрсөлдөгч, тус бүр нэг даваа. Авсан шарх чинь үлдэнэ.'],
    a: [
      [
        'They were all waiting at the edge of the red waste, everyone {me} had put on the ground. Nobody should go in there alone, they said. So we have come to stop you. Or else to be sure of you.',
        'Улаан цөлийн захад {me:n} унагасан бүхэн хүлээж байв. «Тийшээ хүн ганцаар ордоггүй юм» гэцгээв. «Тиймээс бид чамайг зогсоох гэж ирлээ. Эсвэл чамд итгээд үлдэх гэж».',
      ],
      [
        'I had walked there too, with a pair of boots under my coat. I stood at the back. I am small. Nobody saw me.',
        'Би ч бас тийш алхсан, хос гутал өвөртлөөд. Хамгийн ард нь зогслоо. Биеэр жижиг болохоор хэн ч анзаарсангүй.',
      ],
    ],
    z: [
      'One after another they tied their hairs to {me}’s banner. That made eight. Nobody could say where the ninth had gone.',
      'Тэд ээлж дараалан {me:n} тугт хялгасаа уяв. Бүгд найм боллоо. Ес дэх нь хаачсаныг хэн ч хэлж чадсангүй.',
    ],
    k: [
      {
        who: 'khaan',
        x: [
          'Eight. I counted my people every night of my life, and I always knew who was standing at the back.',
          'Найм. Амьд ахуйдаа би шөнө бүр хүмүүсээ тоолдог байв. Хамгийн ард хэн зогсож байгааг ямагт мэддэг байв.',
        ],
      },
      {
        who: 'suren',
        not: 'suren',
        x: [
          'When it falls, do not sing to it. I am coming behind you, and I have not brought a song.',
          'Тэр унахад бүү дуул. Би араас чинь явж байна. Надад дуу алга.',
        ],
      },
      {
        who: 'erkhem',
        only: ['khuder', 'erkhem'],
        x: [
          'Your brother was hurt before he stepped onto that field. He asked me to say nothing. I said nothing.',
          'Ах чинь талбайд гарахаасаа өмнө бэртсэн байсан. Хэнд ч бүү хэл гэж надаас гуйсан. Би хэлээгүй.',
        ],
      },
      {
        who: 'khuder',
        only: ['khuder', 'erkhem'],
        x: ['Then the two of us have been carrying him.', 'Тэгвэл бид хоёр түүнийг хамт үүрч явжээ.'],
      },
    ],
  },
  {
    // the third way to deal with it. For Zairan himself it is told the other way round
    id: '8z',
    n: ['The edge of the waste', 'Цөлийн зах'],
    t: ['A saddle for it', 'Түүнд тохох эмээл'],
    foe: 'zairan',
    stage: 'waste',
    time: 'dusk',
    absent: ['tug_black', 'fires', 'bones'],
    quiet: 1,
    o: { need: 1, foeSt: 6 },
    rule: ['He does not want to kill it, and he does not want to sing to it.', 'Тэр алахыг ч, дуулж унтуулахыг ч хүсэхгүй.'],
    a: [
      [
        'A man had got there before us. He sat with a saddle across his knees. There was a hole in his drum, and he had his ear to it.',
        'Тэнд нэг хүн биднээс түрүүлээд ирчихсэн, өвдөг дээрээ эмээл тавиад сууж байв. Хэнгэрэг нь цоорхой. Тэр цоорхойд нь чихээ наачихсан чагнаж байлаа.',
      ],
      {
        who: 'zairan',
        x: [
          'You would put such a horse to sleep, {me}? And not one of you has thought of riding it.',
          'Ийм хүлгийг унтуулах гэж үү, {me}? Унаад үзье гэж та нарын нэг нь ч бодсонгүй.',
        ],
      },
    ],
    z: {
      who: 'zairan',
      x: [
        'It was looking at you the whole time. Out of me. Go on. It is expecting you now.',
        'Тэр чамайг турш нь харж байсан. Миний дотроос. Яв даа. Одоо чамайг хүлээж байгаа.',
      ],
    },
    k: [
      {
        who: 'tselmeg',
        only: ['tselmeg'],
        x: [
          'You told me that I was a door. You never told me that a door can close.',
          'Та намайг хаалга гэж хэлсэн. Хаалга хаагддаг гэдгийг хэлээгүй.',
        ],
      },
      {
        who: 'dolgor',
        not: ['tselmeg', 'zairan'],
        x: [
          'Tselmeg laid her coat over the hole in the drum. He had been her teacher.',
          'Цэлмэг хэнгэргийн цоорхойг дээлээрээ хучив. Багш нь байсан юм.',
        ],
      },
    ],
    gift: 0,
    own: {
      id: '8y',
      foe: 'tselmeg',
      rule: ['She is the only one who still calls you teacher.', 'Чамайг багш гэж дууддаг ганц хүн нь тэр.'],
      a: [
        [
          'Zairan sat with the saddle across his knees, and listened. When he raised his head, his pupil was standing in his way.',
          'Зайран эмээлээ өвдөг дээрээ тавиад чагнаж суув. Толгойгоо өндийлгөхөд шавь нь замыг нь хаагаад зогсож байлаа.',
        ],
        {
          who: 'tselmeg',
          x: [
            'You told me that I was a door. You never told me that a door can close.',
            'Та намайг хаалга гэж хэлсэн. Хаалга хаагддаг гэдгийг хэлээгүй.',
          ],
        },
      ],
      z: {
        who: 'zairan',
        x: [
          'You always listened better than I did. Stay by the drum. If it is not I who comes back, close it.',
          'Чи үргэлж надаас дээр сонсдог байсан. Хэнгэргийн минь дэргэд бай. Буцаж ирсэн нь би биш байвал хаа.',
        ],
      },
    },
  },
  {
    id: 9,
    t: ['The ninth night', 'Ес дэх шөнө'],
    foe: 'mangas',
    stage: 'waste',
    time: 'night',
    absent: ['tug_black'],
    o: { need: 2, foeHp: 0.95, foeSt: 6 },
    rule: ['All of it, at last, and awake.', 'Эцэст нь бүхлээрээ, сэрүүн.'],
    a: [
      [
        'It was sitting down when {me} found it, with its back to the way in, like somebody who has stopped expecting guests.',
        '{me} олж очиход тэр сууж байлаа. Зочин хүлээхээ больсон хүн шиг орох зам руу нуруугаа харуулжээ.',
      ],
      [
        'It did not turn round. We had your scent at the first banner, it said. What kept you?',
        'Тэр эргэж харсангүй. «Анхны тугаас л үнэрийг чинь авсан» гэв. «Юундаа удав?»',
      ],
    ],
    z: [
      'It went down. Two of the heads shut their eyes. The third one opened his, and they were my brother’s.',
      'Тэр нуран унав. Хоёр толгой нь нүдээ анилаа. Гурав дахь нь нүдээ нээхэд, ахын минь нүд байв.',
    ],
    k: [
      {
        who: 'khaan',
        x: [
          'Now tie the strands back. The wind returns, and he sleeps. That is what the banners are for.',
          'Одоо хялгасыг буцаан уя. Салхи эргэж ирнэ, тэр эргэж нойрсоно. Туг гэдэг үүний тулд буй.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'Sleeps. That is a nice word for it. I have been listening to that word for sixty years.',
          'Нойрсоно гэнэ ээ. Сайхан л үг дээ. Тэр үгийг би жаран жил сонслоо.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'I cut them. All nine. The last one has been in my sleeve since the first night. I only wanted to string his fiddle, so that he would hear it and come home.',
          'Би хайчилсан юм. Есүүлэнг нь. Сүүлчийнхийг нь анхны шөнөөс хойш ханцуйдаа нууж явлаа. Хуурт нь хялгас татаж, дууг нь сонсгоод, гэрт нь ирүүлэх гэсэн юмсан.',
        ],
      },
    ],
    gift: 0, // nobody ties anything to your banner that night
  },
  {
    // she heard the confession. For Süren herself it is told the other way round
    id: '9s',
    n: ['The same night', 'Мөн тэр шөнө'],
    t: ['The ninth pole', 'Ес дэх иш'],
    foe: 'suren',
    stage: 'waste',
    time: 'night',
    absent: ['tug_black', 'fires'],
    quiet: 1,
    o: { need: 1, foeHp: 1, foeSt: 6 },
    rule: [
      'She is right about most of it. You are standing in front of him anyway.',
      'Түүний хэлсэн үг ихэвчлэн зөв. Гэсэн ч чи урд нь зогсож байна.',
    ],
    a: [
      {
        who: 'suren',
        x: [
          'So it was you. For eight hundred years we have combed those banners, mother and daughter. You cut them to string a fiddle.',
          'Та байжээ. Найман зуун жил эхээс охинд өвлөн, бид тэр тугийг самнаж ирсэн. Та хуурын чавхдас болгох гэж хайчилжээ.',
        ],
      },
      {
        who: 'suren',
        x: [
          'Step away from him, {me}. What sleeps wakes up. Who will you send out here in sixty years?',
          'Урдаас нь холд, {me}. Унтсан юм сэрдэг. Жаран жилийн дараа энд хэнийг явуулах вэ?',
        ],
      },
    ],
    z: {
      who: 'suren',
      x: [
        'Then you watch over him. If he wakes again, let it be your name they say, and not mine. I have carried it long enough.',
        'Тэгвэл чи сахи. Дахин сэрвэл миний биш, чиний нэрийг хэлэг. Би хангалттай удаан үүрлээ.',
      ],
    },
    k: [
      {
        who: 'dolgor',
        x: ['No. I am sorry, {me}. Give me back what I tied on you.', 'Үгүй. Намайг уучлаарай, {me}. Чамд уяж өгснөө би буцааж авъя.'],
      },
    ],
    gift: 0, // nobody ties anything to your banner that night
    own: {
      id: '9t',
      foe: 'khuder',
      rule: [
        'He is right about almost none of it. He is standing in front of you anyway.',
        'Түүний зөв гэх юм бараг алга. Гэсэн ч тэр чиний урд зогсож байна.',
      ],
      a: [
        [
          'Süren raised the pole over him, and there was nobody who could say that she was wrong. Khüder walked in under it, and stood there with his hands open.',
          'Сүрэн түүний дээр ишээ өргөв. Буруу гэж хэлж чадах хүн байсангүй. Гэтэл Хүдэр ишин доогуур нь орж ирээд, алгаа дэлгэн зогслоо.',
        ],
        {
          who: 'khuder',
          x: [
            'You are right, sister. Nearly all of it. But his mother might be watching.',
            'Чиний зөв, эгч минь. Бараг бүгд зөв. Гэхдээ эх нь харж байж мэднэ.',
          ],
        },
      ],
      z: {
        who: 'suren',
        x: [
          'I do not forgive it. But I have looked at him too long. Now I know the colour of his eyes.',
          'Би уучлаагүй. Гэвч хэтэрхий удаан харчихлаа. Одоо би нүднийх нь өнгийг мэддэг болчихлоо.',
        ],
      },
    },
  },
  {
    id: 10,
    n: ['Before morning', 'Үүрийн өмнө'],
    t: ['Tea for two', 'Хоёр аяга цай'],
    foe: 'dolgor',
    stage: 'home',
    time: 'dark',
    air: 1, // the wind is inside
    quiet: 1,
    last: 1,
    o: { need: 1, foeHp: 0.85, foeSt: 9 },
    rule: [
      'She holds all nine strands, and she has taken back every gift she gave you.',
      'Есөн хялгас бүгд түүнд байна. Чамд өгсөн бэлэг бүрээ ч буцааж авлаа.',
    ],
    a: [
      { who: 'khaan', x: ['She has stopped telling it. Then I will.', 'Тэр ярихаа больжээ. Тэгвэл би залгаж өгүүлье.'] },
      {
        who: 'khaan',
        x: [
          'She took all nine strands home, tied them round her own wrists, and put the kettle on for two. When {me} came to the door, the wind was inside.',
          'Тэр есөн хялгасыг гэртээ аваачиж, хоёр бугуйдаа уяад, хоёр хүний цай чанажээ. {me} үүдэнд нь ирэхэд салхи гэр дотор нь байлаа.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'Sit down, child. I know every move you have. Who do you think has been telling them?',
          'Суу даа, хүү минь. Чиний мэх болгоныг би мэднэ. Энэ бүхнийг хэн ярьж ирсэн гэж санана?',
        ],
      },
    ],
    z: ['', ''],
  },
];
/** she tells the fight while she is in it: short lines over the action */
export const BARKS = {
  jump: ['And then you jumped. You always jump.', 'Тэгээд чи үсрэв. Чи дандаа үсэрдэг дээ.'],
  low: ['This is the part where you get tired.', 'Үлгэрийн яг энд чи ядардаг юм.'],
  combo: ['No, no. I told it better than that.', 'Үгүй, үгүй. Би үүнийг арай сайхан ярьсан даа.'],
  stove: ['The stove is behind you. It always was.', 'Зуух ард чинь байна. Үргэлж тэнд байсан.'],
};
/** she is down on one knee: between the two halves of the last fight */
export const TURN = [
  {
    who: 'dolgor',
    x: [
      'Sixty years I have put out two bowls. Do you know how loud an empty bowl is?',
      'Жаран жил би хоёр аяга тавьсан. Хоосон аяга ямар чанга дуугардгийг чи мэдэх үү?',
    ],
  },
  {
    who: 'khaan',
    x: [
      'I had a brother called Bekhter. I was a boy with a bow, and I was angry about a fish. I would have given back half the world to hear him at the door.',
      'Надад Бэгтэр гэдэг ах байсан. Би нумтай балчир хүү байж, нэг загаснаас болж уурласан билээ. Үүдээр орж ирэх чимээг нь сонсохын тулд би дэлхийн хагасыг буцаан өгөхсөн.',
    ],
  },
];
export const FINAL = {
  key: 'end',
  q: [
    'She is on one knee by the stove, holding the nine strands against her chest. They have begun, very slightly, to move.',
    'Тэр зуухны дэргэд өвдөглөөд есөн хялгасыг цээжиндээ наачихсан байна. Хялгаснууд маш бага ч гэсэн хөдөлж эхэллээ.',
  ],
  c: [
    {
      v: 'strike',
      t: ['Take the strands', 'Хялгасыг авъя'],
      d: ['She stands up with everything she has.', 'Тэр байдаг хүчээ дайчлаад босож ирнэ.'],
    },
    {
      v: 'enough',
      t: ['Sit down and drink the tea', 'Суугаад цайг нь ууя'],
      d: [
        'No more fighting. In sixty years nobody has sat down to that second bowl.',
        'Дахиж тулалдахгүй. Жаран жил тэр хоёр дахь аяганы өмнө хэн ч суугаагүй.',
      ],
    },
    {
      v: 'name',
      t: ['Say his name: Galsan', 'Нэрийг нь хэлье: Галсан'],
      d: [
        'She will fight harder than ever, and stop to listen at the door.',
        'Тэр урьд байгаагүй ширүүн тулалдана, бас үүд рүү чагнаж зогсоно.',
      ],
      need: 'name',
    },
  ],
};
/** there is no second half when you sit down */
export const FINAL_RULE = {
  strike: { foeHp: 0.8, foeSt: 9, foeDmg: 1.1, foeMeter: 200 },
  name: { foeHp: 0.82, foeSt: 9, foeDmg: 1.2, foeMeter: 200, half: 1 }, // half: she stops now and then to listen at the door
};
export const ENDS = {
  strike: [
    {
      who: 'khaan',
      x: [
        'She let go of the last strand herself. People forget that part. The wind went out through the roof ring and took the smoke with it.',
        'Сүүлчийн хялгасыг тэр өөрийн гараар тавьсан юм. Хүмүүс үүнийг мартдаг. Салхи тооноор гарч, утааг нь дагуулан одов.',
      ],
    },
    {
      who: 'dolgor',
      x: [
        'He is asleep. In the evenings I go out and tell him who won the wrestling. One of you pour the tea. My hands are not good today.',
        'Тэр нойрсож байна. Орой болгон би гарч, бөхөд хэн түрүүлснийг хэлж өгдөг юм. Цайгаа нэг нь аягалчих. Өнөөдөр миний гар салганаад байна.',
      ],
    },
    {
      who: 'suren',
      not: 'suren',
      x: [
        'I tied the ninth one myself, and pulled the knot tight. I did not do it for her.',
        'Ес дэхийг нь би өөрөө уяж, зангилааг нь чангалсан. Түүний төлөө биш шүү.',
      ],
    },
  ],
  enough: [
    {
      who: 'dolgor',
      x: [
        '{me} sat down and drank it. It had gone cold. It was the worst tea I ever made, and {me} asked for a second bowl.',
        '{me} суугаад уулаа. Цай минь хөрчихсөн байсан. Насандаа чанасан хамгийн муу цай минь тэр. Гэтэл {me} дахиад нэг аяга гуйв.',
      ],
    },
    {
      who: 'dolgor',
      x: [
        'In the morning we tied the strands back, all of us, one each. When the wind came he closed his eyes, like a boy riding home in the back of a cart.',
        'Өглөө нь бид бүгдээрээ нэг нэгээр нь хялгасаа буцаан уялаа. Салхи ирэхэд тэр, тэргэн дээр гэртээ харьж яваа хүү шиг нүдээ анив.',
      ],
    },
    {
      who: 'dolgor',
      not: 'suren',
      x: [
        'Süren would not come in. She held the ninth pole straight while we tied it, and she has not drunk my tea, that year or any other.',
        'Сүрэн гэрт ороогүй. Биднийг уяж дуустал ес дэх ишийг цэх барьж зогссон. Харин миний цайг тэр жил ч, түүнээс хойш ч нэг удаа уугаагүй.',
      ],
    },
  ],
  name: [
    {
      who: 'dolgor',
      x: [
        'Galsan, said {say}. The strands stopped moving. And outside in the dark somebody answered, as you answer when you are called in for supper. Coming, he said.',
        '«Галсан» гэж {say} дуудав. Хялгаснууд хөдлөхөө болилоо. Тэгтэл гадаа харанхуйгаас нэг хүн, хоолондоо дуудуулсан хүүхэд шиг хариу дуугарав. «Очлоо» гэв.',
      ],
    },
    {
      who: 'dolgor',
      x: [
        'He stood in my door in bare feet. I gave him his boots. They still fitted. We did not say anything clever. In the morning the wind came down the hill like a dog that knows the way.',
        'Тэр үүдэнд минь хөл нүцгэн зогсож байлаа. Би гутлыг нь өгөв. Одоо ч таарч байна. Бид цэцэн үг хэлсэнгүй. Өглөө нь салхи гэрийнхээ замыг мэддэг нохой шиг уулнаас уруудаад ирэв.',
      ],
    },
    {
      who: 'suren',
      not: 'suren',
      x: [
        'I had eight hundred years of things to say to him. He was an old man with bare feet. I held the door.',
        'Түүнд хэлэх найман зуун жилийн үг надад байсан. Гэтэл хөл нүцгэн нэг өвгөн зогсож байв. Би хаалгыг нь барьж өглөө.',
      ],
    },
  ],
};
/** the last word, whichever way it ended */
export const LAST_WORD = {
  who: 'khaan',
  x: [
    'The banner is not mine. It never was. Look how many horses are in it.',
    'Туг минийх биш. Хэзээ ч минийх байсангүй. Дотор нь хэдэн айлын морь байгааг харагтун.',
  ],
};
/** tied to your banner after a win: pick one of three */
export const BOONS = {
  hair: { t: ['Mare’s hair', 'Гүүний дэл'], d: ['Begin every round with 2 more strands', 'Даваа бүрийг 2 илүү хялгастай эхэлнэ'] },
  curd: { t: ['Dried curds', 'Ааруул'], d: ['12% more health', 'Амь 12% нэмэгдэнэ'] },
  fat: { t: ['Sheep’s tail', 'Хонины сүүл'], d: ['8% more damage', 'Цохилт 8% хүчтэй болно'] },
  milk: { t: ['Milk offering', 'Цацал'], d: ['Begin with a full part of khiimori', 'Хийморийн нэг хэсэг дүүрэн эхэлнэ'] },
  bone: { t: ['Ankle bone', 'Шагай'], d: ['Strands grow back twice as fast', 'Хялгас хоёр дахин хурдан ургана'] },
  silk: { t: ['Blue khadag', 'Хөх хадаг'], d: ['The first wind cancel of a combo is free', 'Холбоо цохилтын анхны салхи үнэгүй'] },
};
export const MORE_PAIRS = {
  'khuder-salkhi': {
    d: [
      'Khüder has lifted bigger things than a horse. None of them had ever looked at him like that.',
      'Хүдэр мориноос том юм ч өргөж л явсан. Тэдний нэг нь ч түүнийг ингэж ширтэж байсангүй.',
    ],
    khuder: ['Come, then. I have stopped a running horse before.', 'За, ир. Давхиж яваа морийг би урьд нь зогсоож байсан.'],
    boy: ['Not this one!', 'Энэ морийг бол үгүй!'],
  },
  'nomin-salkhi': {
    d: [
      'Two fast things met that evening. The grass between them did not know which way to lie.',
      'Тэр орой хоёр хурдан юм таарчээ. Дундах өвс нь аль тийшээ налахаа мэдэхгүй байлаа.',
    ],
    nomin: [
      'I aim two lengths ahead and let go. It has always been enough.',
      'Би хоёр биеийн урдуур онилоод тавьдаг. Одоо болтол алдаагүй.',
    ],
    boy: ['Then aim at five! She is only trotting!', 'Тэгвэл тавын урдуур онил! Тэр одоохондоо хатирч байна!'],
  },
  'tomor-salkhi': {
    d: ['He used to have a horse. He did not say so. She knew.', 'Төмөр урьд нь морьтой явсан. Энэ тухайгаа хэлээгүй. Гүү бол мэдсэн.'],
    tomor: ['Stand, horse. I will not say it twice.', 'Зогс, хүлэг минь. Би хоёр хэлдэггүй.'],
    boy: ['She did not hear it once!', 'Тэр нэгийг нь ч сонсоогүй!'],
  },
  'tselmeg-salkhi': {
    d: [
      'A shaman’s drum is called a horse, because it takes her where she is going. That night it met a real one.',
      'Удганы хэнгэргийг морь гэдэг. Явах газарт нь хүргэдэг болохоор тэгж нэрлэжээ. Тэр шөнө хэнгэрэг жинхэнэ морьтой учрав.',
    ],
    tselmeg: ['She hears them too. Look at her ears.', 'Тэр ч бас сонсож байна. Чихийг нь хар.'],
    boy: ['She says that they are the ones who should run!', 'Зугтах ёстой нь тэд гэнэ ээ!'],
  },
  'salkhi-mangas': {
    d: [
      'It had eaten the luck out of a thousand horses. This one ran straight at it.',
      'Мангас мянган морины хийморийг залгисан байв. Энэ нэг нь өөдөөс нь шууд давхиад орлоо.',
    ],
    boy: ['Do not stop, Salkhi! Whatever it says, do not stop!', 'Бүү зогс, Салхи! Юу ч гэж хэлсэн бүү зогс!'],
    mangas: ['The one that runs. Run. You will taste of wind.', 'Давхидаг нь. Давхи. Салхи амтагдана.'],
  },
};
export const MORE_MIRROR = {
  boy: ['That is not Salkhi! Salkhi would have bitten me by now!', 'Тэр Салхи биш! Салхи байсан бол намайг хазчихсан байгаа!'],
};

/** the night that would have been a fight with yourself: a shadow of the Mangas comes instead */
export const SHADE = {
  rule: [
    'One round against a shadow of the Mangas. It is weak, and it is learning how you fight.',
    'Мангасын сүүдэртэй нэг даваа. Сул дорой ч, чиний тулалдахыг сурч байна.',
  ],
  o: { need: 1, foeHp: 0.45, foeDmg: 0.85, foeSt: 0 },
  a: [
    [
      'This was {me}’s own ground, so nobody came to argue about it. Something else came. It was the shape of the Mangas with nothing inside.',
      '{me:n} өөрийнх нь нутаг болохоор хэн ч булаацалдаж ирсэнгүй. Харин өөр юм ирэв. Мангасын дүртэй, дотор нь хов хоосон.',
    ],
    [
      'It did not say a word. It only held out its hand for the strands, the way a child does for sweets.',
      'Тэр дуугарсангүй. Хүүхэд ааруул гуйх шиг, хялгас гуйн алгаа л тосов.',
    ],
  ],
  z: [
    'When it fell there was only red dust, and one white hair that had never belonged to it.',
    'Унахад нь улаан тоос, бас нэг цагаан хялгас л үлдэв. Тэр хялгас угаасаа түүнийх биш байж.',
  ],
};
/** the number of a chapter in the ids of its lines: those of the nine nights count, the others carry their own */
export const num = (i) => SAGA[i].id ?? i + 1;
/** some lines are not for every hero: because they say it themselves, or because it is only between two people */
export const hears = (q, me) => ![q.not].flat().includes(me) && (!q.only || q.only.includes(me));
