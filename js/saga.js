// Story mode: nine nights. Text is [English, Mongolian]. {me} is the player's fighter, {op} the opponent.
// foe: who you meet (the game swaps in someone else if that is you). o: rules for the fight, read by sim.js.
export const SAGA = [
  {
    t: ['The Naadam with no prize', 'Бай шагналгүй наадам'],
    foe: 'khuder',
    stage: 'naadam',
    o: { need: 2 },
    a: [
      [
        'Nobody had put up a flag that morning, because a flag with no wind is only washing. {me} came anyway, and stood in the middle of the field until somebody had to do something about it.',
        'Тэр өглөө хэн ч туг мандуулаагүй. Салхигүй туг бол угаасан даавуу л шүү дээ. {me} гэсэн ч ирээд, хэн нэгэн яаж ийх хүртэл талбайн голд зогссон.',
      ],
      [
        'The rule was simple. Lose, and you go home. Win, and the old people tie a white hair to your banner and stop looking you in the eye.',
        'Дүрэм энгийн байв. Ялагдвал гэртээ харина. Ялбал хөгшчүүл тугт чинь цагаан хялгас уяад, нүүр өөд чинь харахаа болино.',
      ],
    ],
    z: [
      'The first hair went on. It should have moved a little. We all watched it not move.',
      'Анхны хялгасыг уялаа. Жаахан хөдлөх ёстой байсан юм. Хөдлөхгүй байгааг нь бид бүгд харлаа.',
    ],
    k: [
      {
        who: 'dolgor',
        x: [
          'An old man was sitting under the middle banner, holding up his hand for a wind that was not there. Somebody asked me who he was. I said that I did not know him.',
          'Дунд тугийн дор нэг өвгөн, байхгүй салхи руу гараа өргөөд сууж байлаа. Тэр хэн бэ гэж надаас нэг хүн асуув. Би танихгүй гэсэн.',
        ],
      },
    ],
  },
  {
    t: ['The horse that would not stop', 'Зогсдоггүй морь'],
    foe: 'salkhi',
    stage: 'orkhon',
    o: { need: 1, time: 40, foeSt: 9 },
    rule: ['One round. She begins with all nine strands.', 'Нэг даваа. Тэр есөн хялгас бүгдтэй нь эхэлнэ.'],
    a: [
      [
        'Every herd on the steppe was standing still, facing the same way, as they do before snow. One horse was running. There was a boy on her, for the moment.',
        'Талын бүх адуу цас орохын өмнөх шиг нэг зүг хараад зогсчихсон байв. Ганц морь давхиж байлаа. Дээр нь нэг хүү байсан, түр зуур.',
      ],
      [
        'She was not running away. I know that now. She was running to find out how big the quiet was.',
        'Тэр зугтаж байгаагүй. Би одоо мэддэг болсон. Тэр нам гүм хаа хүрснийг мэдэх гэж давхиж байсан юм.',
      ],
    ],
    z: [
      'She let {me} touch her neck. There was a white hair in her mane that was not hers.',
      'Тэр {me:g} хүзүүндээ хүргүүлэв. Дэлэнд нь өөрийнх нь биш нэг цагаан хялгас байлаа.',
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
    quiet: 1,
    o: { need: 2, foeHp: 0.55, foeDmg: 0.9, foeSt: 3 },
    rule: ['The Mangas has sent its shadow. It is weaker than the real one.', 'Мангас сүүдрээ илгээжээ. Жинхэнээсээ сул дорой.'],
    a: [
      [
        'At sunset every shadow on the field lay pointing east, except one. That one was walking.',
        'Нар жаргахад талбайн бүх сүүдэр зүүн зүг рүү хэвтэж байв. Ганцаас бусад нь. Тэр нэг нь алхаж явлаа.',
      ],
      [
        'It had three heads and no feet. It went from banner to banner, smelling each one, and then it smelled {me}.',
        'Гурван толгойтой, хөлгүй. Туг бүрийг ээлжлэн үнэрлэж яваад {me:g} үнэрлэв.',
      ],
    ],
    z: [
      'It went out like a lamp. There was a white hair in the ash, and the ash was still warm.',
      'Тэр дэн шиг унтарлаа. Үнсэн дотор нь нэг цагаан хялгас байсан, үнс нь бүлээн хэвээр байв.',
    ],
    k: [
      {
        who: 'khaan',
        as: ['An old man', 'Нэгэн өвгөн'],
        x: ['You fight well, for somebody who is asking the wrong question.', 'Буруу юм асууж яваа хүнд бол чи сайн тулалдаж байна.'],
      },
      {
        who: 'dolgor',
        x: ['He is very old. Old people say things. Drink your tea.', 'Тэр их хөгшин хүн. Хөгшчүүл юу л эс ярих вэ. Цайгаа уу.'],
      },
    ],
  },
  {
    t: ['Eleven paces', 'Арван нэгэн алхам'],
    foe: 'nomin',
    stage: 'orkhon',
    o: { need: 2, noWind: 1 },
    rule: ['The wind is dead tonight. Nobody has any strands.', 'Энэ шөнө салхи огт алга. Хэнд ч хялгас байхгүй.'],
    a: [
      [
        'There was not enough wind that night to bend a candle. It is the only kind of night an archer trusts completely.',
        'Тэр шөнө лааны дөл ч хөдөлгөх салхи байсангүй. Харваач хүний бүрэн итгэдэг ганц шөнө тэр юм.',
      ],
      [
        'Nomin had followed her falcon’s line as far as it went. It ended at {me}, and she had been hoping for something that would hold still.',
        'Номин шувууныхаа зурлагыг эцэс хүртэл нь дагажээ. Тэр нь {me} дээр ирж дуусав. Номин хөдөлгөөнгүй юм таарна гэж найдаж байсан юм.',
      ],
    ],
    z: [
      'She counted her arrows and gave up her strand without being asked. Keep going that way, she said, and pointed at nothing at all.',
      'Тэр сумаа тоолоод, гуйхаас нь өмнө хялгасаа өглөө. Тийшээ яв, гээд хоосон зүг рүү заав.',
    ],
  },
  {
    t: ['The guard who does not sleep', 'Нойргүй манаач'],
    foe: 'tomor',
    stage: 'altai',
    o: { need: 2, foeHp: 0.8, foeDmg: 1.25 },
    rule: ['He is worn out: less health, but every blow lands harder.', 'Тэр туйлдсан: амь багатай ч цохилт бүр нь илүү хүнд.'],
    a: [
      [
        'Nine poles, and one man walking round them in the snow. He had worn a path as deep as his knee.',
        'Есөн шон, тэднийг тойрон цасан дунд алхах ганц хүн. Гишгэсэн мөр нь өвдөг хүрсэн жим болжээ.',
      ],
      [
        'I had the shears in my hand, he said, and I do not remember it. A tea bowl was standing in the snow beside the path. He had been walking round it for a year.',
        'Хайч миний гарт байсан, би санахгүй байна, гэж тэр хэлэв. Замынх нь хажууд цасан дээр нэг цайны аяга байлаа. Тэр бүтэн жил түүнийг тойрон алхсан юм.',
      ],
    ],
    z: [
      'He did not sit down when he had lost. He asked if he could keep walking until {me} was out of sight.',
      'Ялагдсан ч тэр суусангүй. {me} харагдахгүй болтол алхаж байж болох уу гэж асуулаа.',
    ],
  },
  {
    t: ['Two roads', 'Хоёр зам'],
    foe: 'tselmeg',
    stage: 'khuvsgul',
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
        'Tselmeg sat on the ice with her ear against the drum. There is a man knocking, she said. He says he is sorry about the noise.',
        'Цэлмэг хэнгэрэгтээ чихээ наагаад мөсөн дээр сууж байлаа. Нэг хүн хаалга тогшиж байна, гэж тэр хэлэв. Чимээ гаргаснаа уучлаарай гэнэ.',
      ],
      [
        'She would tell {me} his name, but not for free. Nothing that comes through that drum is free.',
        'Нэрийг нь {me:d} хэлнэ, гэхдээ зүгээр биш. Тэр хэнгэргээр ирсэн юм зүгээр байдаггүй.',
      ],
    ],
    z: [
      'Galsan, she said. The third head is called Galsan. I dropped a cup when they told me that. I said it was my hands.',
      'Галсан, гэж тэр хэлэв. Гурав дахь толгойг Галсан гэдэг. Үүнийг сонсоод би аяга унагасан. Гар минь салгалаад байна л гэсэн.',
    ],
    k: [
      {
        who: 'khaan',
        x: [
          'I raised those nine banners the year they made me khaan. White, for peace. I have slept in the middle one ever since. Somebody woke me with a pair of shears.',
          'Намайг хаан өргөмжилсөн жил би тэр есөн тугийг мандуулсан. Цагаан нь энх тайвных. Түүнээс хойш дунд тугт нь нойрссон. Намайг нэг хүн хайчаар сэрээлээ.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'You will have guessed who he is. Everybody does. He never learned to sit like an ordinary man.',
          'Хэн болохыг нь таасан биз. Хүн бүр таадаг юм. Тэр жирийн хүн шиг сууж сураагүй.',
        ],
      },
    ],
    alt: {
      foe: 'mangas',
      quiet: 1,
      o: { need: 1, foeHp: 0.6, foeSt: 9 },
      rule: [
        'One round against a shadow of the Mangas. It holds all nine strands.',
        'Мангасын сүүдэртэй нэг даваа. Есөн хялгас бүгд түүнд байна.',
      ],
      a: [
        [
          'Somebody had lit the stove in an empty ger. A man’s deel still hung on the hook, sixty years out of fashion. Nobody had moved it.',
          'Хоосон гэрийн зуухыг хэн нэгэн галлачихсан байлаа. Жаран жилийн өмнөх загварын эр дээл өлгүүрт өлгөөтэй хэвээр. Хэн ч хөдөлгөөгүй ажээ.',
        ],
        [
          'A shadow was sitting by the fire with strands in its lap. It had put out two bowls, as if it were expecting a guest. {me} was not the guest.',
          'Галын дэргэд нэг сүүдэр өвөр дүүрэн хялгастай сууж байв. Зочин хүлээж байгаа юм шиг хоёр аяга тавьжээ. Тэр зочин нь {me} биш байсан.',
        ],
      ],
      z: [
        'Under the bed there were three more strands, and a fiddle with no strings. I told {me} to leave the fiddle where it was.',
        'Орон доор дахиад гурван хялгас, чавхдасгүй нэг хуур байлаа. Хуурыг байсан газарт нь үлдээ гэж би {me:d} хэлсэн.',
      ],
    },
  },
  {
    t: ['The one who walks behind', 'Ардаас алхагч'],
    foe: 'self',
    stage: 'khuvsgul',
    o: { need: 1, survive: 1, time: 45, foeDmg: 1.1 },
    rule: ['Stay standing until the clock runs out, or win outright.', 'Цаг дуустал тогтож үлд, эсвэл шууд ял.'],
    a: [
      [
        'Without wind a person’s khiimori has nowhere to go, so it walks behind them. On the seventh night {me} turned round.',
        'Салхигүй бол хүний хийморь явах газаргүй болдог, тэгээд ардаас нь алхдаг. Долоо дахь шөнө {me} эргэж харав.',
      ],
      [
        'It had the same face, and it was angry, and it was right about most things.',
        'Царай нь яг адилхан, ууртай, бас ихэнх зүйлийг зөв хэлж байлаа.',
      ],
    ],
    z: [
      'You do not beat that one. You last until morning, and it gets tired, and the two of you go on.',
      'Түүнийг ялдаггүй юм. Өглөө хүртэл тэснэ, тэр ядарна, тэгээд хоюулаа цааш явна.',
    ],
  },
  {
    t: ['Everyone you knocked down', 'Чиний унагасан бүхэн'],
    foe: 'gauntlet',
    stage: 'naadam',
    o: { need: 1 },
    rule: ['Two opponents, one round each. Your wounds stay with you.', 'Хоёр өрсөлдөгч, тус бүр нэг даваа. Авсан шарх чинь үлдэнэ.'],
    a: [
      [
        'They were all waiting at the edge of the red waste, everyone {me} had put on the ground. Nobody should go in there alone, they said. So we have come to stop you. Or else to be sure of you.',
        'Улаан цөлийн захад {me:n} унагасан бүхэн хүлээж байв. Тийшээ ганцаараа ордоггүй юм, гэж тэд хэлэв. Бид чамайг зогсоох гэж ирлээ. Эсвэл чамд итгэхийн тулд.',
      ],
      [
        'I had walked there too, with a pair of boots under my coat. I stood at the back. I am small. Nobody saw me.',
        'Би ч бас тийшээ алхсан юм, дээлэн дотроо хос гутал хийгээд. Ард нь зогссон. Би намхан болохоор хэн ч анзаараагүй.',
      ],
    ],
    z: [
      'One after another they tied their hairs to {me}’s banner. That made eight. Nobody could say where the ninth had gone.',
      'Тэд нэг нэгээрээ {me:n} тугт хялгасаа уялаа. Нийт найм болов. Ес дэх нь хаачсаныг хэн ч хэлж чадсангүй.',
    ],
    k: [
      {
        who: 'khaan',
        x: [
          'Eight. I counted my people every night of my life, and I always knew who was standing at the back.',
          'Найм. Би насан туршдаа шөнө бүр хүмүүсээ тоолдог байсан. Хамгийн ард хэн зогсож байгааг үргэлж мэддэг байв.',
        ],
      },
    ],
  },
  {
    t: ['The ninth night', 'Ес дэх шөнө'],
    foe: 'mangas',
    stage: 'waste',
    o: { need: 2, foeHp: 0.95, foeSt: 6 },
    rule: ['All of it, at last, and awake.', 'Эцэст нь бүхлээрээ, сэрүүн.'],
    a: [
      [
        'It was sitting down when {me} found it, with its back to the way in, like somebody who has stopped expecting guests.',
        '{me} олоход тэр сууж байлаа. Зочин хүлээхээ больсон хүн шиг ирэх зам руу нуруугаа харуулчихсан.',
      ],
      [
        'It did not turn round. Put it by the door, it said, as you would say to whoever brings the milk.',
        'Тэр эргэж харсангүй. Үүдэнд тавьчих, гэв. Сүү авчирсан хүнд хэлдэг шиг.',
      ],
    ],
    z: [
      'It went down. Two of the heads shut their eyes. The third one opened his, and they were my brother’s.',
      'Тэр уналаа. Хоёр толгой нь нүдээ анив. Гурав дахь нь нүдээ нээхэд ахын минь нүд байлаа.',
    ],
    k: [
      {
        who: 'khaan',
        x: [
          'Now tie the strands back. The wind returns, and he sleeps. That is what the banners are for.',
          'Одоо хялгасуудаа буцааж уя. Салхи эргэж ирнэ, тэр нойрсоно. Туг гэдэг үүний төлөө байдаг юм.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'Sleeps. That is a nice word for it. I have been listening to that word for sixty years.',
          'Нойрсоно гэнэ ээ. Ямар сайхан үг вэ. Би тэр үгийг жаран жил сонслоо.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'I cut them. All nine. The last one has been in my sleeve since the first night. I only wanted to string his fiddle, so that he would hear it and come home.',
          'Би огтолсон юм. Есүүлэнг нь. Сүүлчийнх нь анхны шөнөөс хойш миний ханцуйд байгаа. Хуурыг нь хялгаслаж, дууг нь сонсгоод гэрт нь авчрах гэсэн юм л даа.',
        ],
      },
      {
        who: 'dolgor',
        x: ['No. I am sorry, {me}. Give me back what I tied on you.', 'Үгүй. Уучлаарай, {me}. Чамд уяж өгсөн юмнуудаа буцааж авъя.'],
      },
    ],
    gift: 0, // nobody ties anything to your banner that night
  },
  {
    n: ['Before morning', 'Үүрийн өмнө'],
    t: ['Tea for two', 'Хоёр аяга цай'],
    foe: 'dolgor',
    stage: 'home',
    quiet: 1,
    last: 1,
    o: { need: 1, foeHp: 0.85, foeSt: 9 },
    rule: [
      'She holds all nine strands, and she has taken back every gift she gave you.',
      'Есөн хялгас бүгд түүнд байна. Чамд өгсөн бэлэг бүрээ ч буцааж авлаа.',
    ],
    a: [
      { who: 'khaan', x: ['She has stopped telling it. Then I will.', 'Тэр ярихаа больчихлоо. Тэгвэл би үргэлжлүүлье.'] },
      {
        who: 'khaan',
        x: [
          'She took all nine strands home, tied them round her own wrists, and put the kettle on for two. When {me} came to the door, the wind was inside.',
          'Тэр есөн хялгасыг гэртээ авч очоод бугуйндаа уяж, хоёр хүний цай чанав. {me} үүдэнд нь ирэхэд салхи гэр дотор нь байлаа.',
        ],
      },
      {
        who: 'dolgor',
        x: [
          'Sit down, child. I know every move you have. Who do you think has been telling them?',
          'Суу, хүү минь. Чиний мэх бүрийг би мэднэ. Энэ бүгдийг хэн ярьж байсан гэж бодоо вэ?',
        ],
      },
    ],
    z: ['', ''],
  },
];
/** she tells the fight while she is in it: short lines over the action */
export const BARKS = {
  jump: ['And then you jumped. You always jump.', 'Тэгээд чи үсэрсэн. Чи дандаа үсэрдэг.'],
  low: ['This is the part where you get tired.', 'Энэ хэсэг дээр чи ядардаг юм.'],
  combo: ['No, no. I told it better than that.', 'Үгүй, үгүй. Би үүнийг арай дээр ярьсан даа.'],
  stove: ['Mind the stove!', 'Зууханд болгоомжтой!'],
};
/** she is down on one knee: between the two halves of the last fight */
export const TURN = [
  {
    who: 'dolgor',
    x: [
      'Sixty years I have put out two bowls. Do you know how loud an empty bowl is?',
      'Жаран жил би хоёр аяга тавьсан. Хоосон аяга ямар чанга дуутай байдгийг чи мэдэх үү?',
    ],
  },
  {
    who: 'khaan',
    x: [
      'I had a brother called Bekhter. I was a boy with a bow, and I was angry about a fish. I would have given back half the world to hear him at the door.',
      'Би Бэхтэр гэдэг ахтай байлаа. Нумтай балчир хүү байсан би нэг загаснаас болж уурласан юм. Түүнийг үүдээр орж ирэхийг сонсох гэж би дэлхийн хагасыг буцааж өгөхсөн.',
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
        'Сүүлчийн хялгасыг тэр өөрөө тавьсан. Хүмүүс энэ хэсгийг мартдаг. Салхи тооноор гарч, утааг нь аваад явлаа.',
      ],
    },
    {
      who: 'dolgor',
      x: [
        'He is asleep. In the evenings I go out and tell him who won the wrestling. One of you pour the tea. My hands are not good today.',
        'Тэр нойрсож байна. Орой бүр би гарч, бөхөд хэн түрүүлснийг түүнд ярьж өгдөг. Цайгаа нэг нь аягалаарай. Өнөөдөр миний гар салгалаад байна.',
      ],
    },
  ],
  enough: [
    {
      who: 'dolgor',
      x: [
        '{me} sat down and drank it. It had gone cold. It was the worst tea I ever made, and {me} asked for a second bowl.',
        '{me} суугаад уусан. Хөрчихсөн байсан. Миний чанасан хамгийн муу цай, тэгсэн ч {me} дахиад нэг аягыг гуйсан.',
      ],
    },
    {
      who: 'dolgor',
      x: [
        'In the morning we tied the strands back, all of us, one each. When the wind came he closed his eyes, like a boy riding home in the back of a cart.',
        'Өглөө нь бид бүгдээрээ нэг нэгээр нь хялгасаа буцааж уяв. Салхи ирэхэд тэр тэргэн дээр гэртээ харьж яваа хүү шиг нүдээ анилаа.',
      ],
    },
  ],
  name: [
    {
      who: 'dolgor',
      x: [
        'Galsan, said {say}. The strands stopped moving. And outside in the dark somebody answered, as you answer when you are called in for supper. Coming, he said.',
        'Галсан, гэж {say} дуудав. Хялгаснууд хөдлөхөө болив. Тэгтэл гадаа харанхуйд нэг хүн, хоолонд дуудахад хариулдаг шиг хариулсан. Ирлээ, гэв.',
      ],
    },
    {
      who: 'dolgor',
      x: [
        'He stood in my door in bare feet. I gave him his boots. They still fitted. We did not say anything clever. In the morning the wind came down the hill like a dog that knows the way.',
        'Тэр үүдэнд минь хөл нүцгэн зогсож байлаа. Би гутлыг нь өгсөн. Одоо ч яг таарсан. Бид ямар нэг гоё үг хэлээгүй. Өглөө нь салхи гэрийн замаа мэддэг нохой шиг уулаас бууж ирэв.',
      ],
    },
  ],
};
/** the last word, whichever way it ended */
export const LAST_WORD = {
  who: 'khaan',
  x: [
    'The banner is not mine. It never was. Look how many horses are in it.',
    'Туг минийх биш. Хэзээ ч минийх байгаагүй. Дотор нь хэдэн морины хялгас байгааг хар даа.',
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
      'Хүдэр мориноос том юм өргөж л байсан. Гэхдээ аль нь ч түүнийг тэгж харж байгаагүй.',
    ],
    khuder: ['Easy, girl. I carry horses. Horses do not carry me.', 'Тайван, охин минь. Би морь өргөдөг, морь намайг биш.'],
    boy: ['She says you look slow. Sorry. I only translate.', 'Чамайг удаан юм шиг байна гэнэ. Уучлаарай, би зөвхөн орчуулж байна.'],
  },
  'nomin-salkhi': {
    d: [
      'Two fast things met that evening. The grass between them did not know which way to lie.',
      'Тэр орой хоёр хурдан юм тааралдав. Хоорондох өвс аль тийш налахаа мэдэхгүй байлаа.',
    ],
    nomin: ['I can hit a running hare. A horse is only a larger hare.', 'Би гүйж яваа туулай онодог. Морь бол томхон туулай л гэсэн үг.'],
    boy: ['She has never been a hare in her life!', 'Тэр амьдралдаа нэг ч удаа туулай байгаагүй!'],
  },
  'tomor-salkhi': {
    d: ['He used to have a horse. He did not say so. She knew.', 'Төмөр урьд нь морьтой байсан юм. Тэр хэлээгүй. Салхи мэдсэн.'],
    tomor: ['Stand, horse. That is an order.', 'Зогс, морь минь. Энэ бол тушаал.'],
    boy: ['She does not do orders. I have tried.', 'Тэр тушаал дагадаггүй. Би үзсэн.'],
  },
  'tselmeg-salkhi': {
    d: [
      'A shaman’s drum is called a horse, because it takes her where she is going. That night it met a real one.',
      'Удган хүний хэнгэргийг морь гэдэг, учир нь тэр түүнийг хүргэдэг. Тэр шөнө жинхэнэ морьтой тааралдав.',
    ],
    tselmeg: [
      'She is the only one here who still hears them. Do not frighten her.',
      'Энд тэднийг сонсдог ганц амьтан нь тэр. Битгий айлгаарай.',
    ],
    boy: ['Frighten her? She threw me into a river for sneezing.', 'Айлгах аа? Намайг найтаасан гэж гол руу шидсэн.'],
  },
  'salkhi-mangas': {
    d: [
      'It had eaten the luck out of a thousand horses. This one ran straight at it.',
      'Тэр мянган морины хийморийг идсэн байв. Энэ нэг нь шууд түүн рүү давхилаа.',
    ],
    boy: ['Salkhi. Salkhi, that is the wrong way.', 'Салхи. Салхиа, энэ чинь буруу зүг.'],
    mangas: ['The one that runs. We have been so hungry for that one.', 'Давхидаг нь. Бид энийг л хүсэж өлссөн.'],
  },
};
export const MORE_MIRROR = { boy: ['That is not Salkhi! Salkhi is much ruder!', 'Энэ Салхи биш! Салхи үүнээс хамаагүй ширүүн!'] };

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
      'Энэ бол {me:n} өөрийн нутаг болохоор хэн ч маргах гэж ирсэнгүй. Өөр юм ирсэн. Мангасын дүрстэй, дотроо хоосон.',
    ],
    [
      'It did not say a word. It only held out its hand for the strands, the way a child does for sweets.',
      'Тэр дуугарсангүй. Хүүхэд чихэр гуйдаг шиг, хялгас руу зүгээр л гараа сунгав.',
    ],
  ],
  z: [
    'When it fell there was only red dust, and one white hair that had never belonged to it.',
    'Унахад нь зөвхөн улаан тоос, өөрийнх нь хэзээ ч байгаагүй нэг цагаан хялгас үлдлээ.',
  ],
};
