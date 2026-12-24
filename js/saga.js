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
        'He told {me} the truth straight away. I had the shears in my hand, he said. I do not remember it. I could not look at the fire when I heard that. I had made his tea that night.',
        'Тэр {me:d} шууд үнэнээ хэлсэн. Хайч миний гарт байсан, би санахгүй байна, гэж. Үүнийг сонсоод би гал руу харж чадаагүй. Тэр шөнийн цайг нь би чанасан юм.',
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
          'Somebody had lit the stove in an empty ger. I knew that ger. I did not say so.',
          'Хоосон гэрийн зуухыг хэн нэгэн галлачихсан байлаа. Би тэр гэрийг таньсан. Гэхдээ хэлээгүй.',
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
        'They were all waiting at the edge of the red waste, everyone {me} had put on the ground. Nobody should go in there alone, said the wrestler. So we have come to stop you. Or else to be sure of you.',
        'Улаан цөлийн захад {me:n} унагасан бүхэн хүлээж байв. Тийшээ ганцаараа ордоггүй юм, гэж тэд хэлэв. Бид чамайг зогсоох гэж ирлээ. Эсвэл чамд итгэхийн тулд.',
      ],
      [
        'I had walked there too, with a pair of boots under my coat. I stood at the back. I am small. Nobody saw me.',
        'Би ч бас тийшээ алхсан юм, дээлэн дотроо хос гутал хийгээд. Ард нь зогссон. Би намхан болохоор хэн ч анзаараагүй.',
      ],
    ],
    z: [
      'One after another they tied their hairs to {me}’s banner. That made eight. The ninth was in my sleeve.',
      'Тэд нэг нэгээрээ {me:n} тугт хялгасаа уялаа. Нийт найм болов. Ес дэх нь миний ханцуйд байсан.',
    ],
  },
  {
    t: ['The ninth night', 'Ес дэх шөнө'],
    foe: 'mangas',
    stage: 'waste',
    o: { need: 1, foeHp: 0.7 },
    rule: ['It has a second wind. So do you.', 'Түүнд хоёр дахь амьсгал бий. Чамд ч бас.'],
    a: [
      [
        'It was sitting down when {me} found it. It is very big, but it was sitting the way my brother used to sit, with his back to the door.',
        '{me} олоход тэр сууж байлаа. Маш том, гэхдээ яг ах минь шиг, нуруугаа хаалга руу харуулаад сууж байв.',
      ],
      [
        'I was the one who cut the strands. There. I have told you before I told anyone. I wanted to string his fiddle, so that he would hear it and come home.',
        'Хялгасуудыг би огтолсон юм. За ингээд хэн нэгнээс өмнө чамд хэлчихлээ. Хуурыг нь хялгаслаж, дууг нь сонсгоод гэрт нь авчрах гэсэн юм.',
      ],
    ],
    z: ['', ''],
  },
];
/** between the two halves of the last fight */
export const TURN = [
  { who: 'mangas', x: ['More. Give us. More.', 'Дахиад. Бидэнд. Дахиад.'] },
  {
    who: 'dolgor',
    x: [
      'Two of the heads were roaring. The third was looking past {me}, at an old woman holding a pair of boots.',
      'Хоёр толгой нь архирч байв. Гурав дахь нь {me:n} цаана, хос гутал барьсан хөгшин эмэгтэйг харж байлаа.',
    ],
  },
];
export const FINAL = {
  key: 'end',
  q: [
    'The ninth strand is in your hand. It has begun, very slightly, to move.',
    'Ес дэх хялгас гарт чинь байна. Тэр маш бага ч гэсэн хөдөлж эхэллээ.',
  ],
  c: [
    { v: 'strike', t: ['Finish it', 'Төгсгөе'], d: ['The Mangas rises with nine strands.', 'Мангас есөн хялгастай босож ирнэ.'] },
    {
      v: 'enough',
      t: ['Hold the strand out to it', 'Хялгасыг түүнд сунгая'],
      d: [
        'It has never been offered anything. It will not believe you at once.',
        'Түүнд хэн ч юм сунгаж байгаагүй. Тэр чамд шууд итгэхгүй.',
      ],
    },
    {
      v: 'name',
      t: ['Say his name: Galsan', 'Нэрийг нь хэлье: Галсан'],
      d: [
        'Two of the heads will fight harder. The third will fight them.',
        'Хоёр толгой нь илүү ширүүн тулалдана. Гурав дахь нь тэдэнтэй тулалдана.',
      ],
      need: 'name',
    },
  ],
};
export const FINAL_RULE = {
  strike: { foeHp: 0.8, foeSt: 9 },
  enough: { foeHp: 0.55, foeSt: 0, foeDmg: 1.2 },
  name: { foeHp: 0.5, foeSt: 9, foeDmg: 1.15, half: 1 },
};
export const ENDS = {
  strike: [
    [
      'The Mangas went down the way a hill goes down, slowly and all at once. When the dust had settled there was a hollow in the ground the shape of a man sitting.',
      'Мангас толгод нурах шиг, аажуухан бөгөөд нэг дор унасан. Тоос намжихад газарт хүн сууж байсан хэлбэртэй хонхор үлдлээ.',
    ],
    [
      'I put the boots in it. Then I felt something on the back of my neck, and I thought it was his hand, and it was the wind.',
      'Би гутлыг нь тэнд тавьсан. Тэгтэл шилэн хүзүүнд нэг юм хүрэв. Гар нь байх гэж бодсон, салхи байсан юм.',
    ],
  ],
  enough: [
    [
      'It took the strand between two claws, very carefully, as you would take a baby’s tooth. Is this enough? it asked. And {me} said yes, that is enough. Nobody had ever told it so before.',
      'Тэр хялгасыг хоёр савраараа, хүүхдийн шүд авч байгаа мэт болгоомжтой авлаа. Энэ хангалттай юу? гэж асуув. {me} тийм ээ, хангалттай гэв. Урьд нь хэн ч түүнд тэгж хэлж байгаагүй.',
    ],
    [
      'It lay down and went to sleep, and the grass came back over it by the summer. People picnic there. I have never told them.',
      'Тэр хэвтээд унтчихсан. Зун гэхэд дээр нь өвс ургав. Хүмүүс тэнд ирж амардаг. Би тэдэнд хэлж байгаагүй.',
    ],
  ],
  name: [
    [
      'Galsan, said {say}. And the third head answered, as you answer when somebody calls you in for supper. It said, coming. Then it bit the other two.',
      'Галсан, гэж {say} дуудав. Гурав дахь толгой нь хоолонд дуудахад хариулдаг шиг хариулсан. Ирлээ, гэв. Тэгээд нөгөө хоёрыгоо хазсан.',
    ],
    [
      'An old man walked out of the dust in bare feet. I gave him his boots. They still fitted. We did not say anything clever. We walked home, and the wind walked in front of us like a dog that knows the way.',
      'Тоосон дундаас нэг өвгөн хөл нүцгэн гарч ирлээ. Би гутлыг нь өгсөн. Одоо ч яг таарсан. Бид ямар нэг гоё үг хэлээгүй. Гэр лүүгээ алхсан, салхи замаа мэддэг нохой шиг өмнүүр гүйсэн.',
    ],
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
