// Every spoken line in the game, [English, Mongolian]. The voice script reads this same file, so text and recordings cannot drift apart.
import { CHARS, ORDER, PROLOGUE } from './data.js';
import { SAGA, num, hears, TURN, FINAL, ENDS, BARKS, LAST_WORD, MORE_PAIRS, MORE_MIRROR, SHADE } from './saga.js';
import { LINES } from './tutorial.js';
// Before a fight: d = grandmother Dolgor, then what each fighter says. Keys follow the order khuder, nomin, tomor, tselmeg, mangas.
export const PAIRS = {
  'khuder-nomin': {
    d: ['He only has to reach her once. She only has to miss once.', 'Хүдэр нэг удаа хүрэхэд л болно. Номин нэг удаа алдахад л болно.'],
    khuder: ['You have time for one arrow. Use it.', 'Чамд нэг сум тавих зав байна. Тавь.'],
    nomin: ['I already have. Look down.', 'Тавьчихсан. Доошоо хар.'],
  },
  'khuder-tomor': {
    d: [
      'Neither of them had ever taken a step back. One of them learned how that day.',
      'Хоёулаа насандаа нэг ч алхам ухарч үзээгүй. Тэр өдөр нэг нь сурсан юм.',
    ],
    khuder: ['Take off the armour, guard. It will only make you land harder.', 'Хуягаа тайл, хишигтэн. Унахад чинь улам хүнд болно.'],
    tomor: ['Then come past the sword. Many have tried.', 'Тэгвэл илдийг минь даваад ир. Оролдсон хүн олон бий.'],
  },
  'khuder-tselmeg': {
    d: ['His brother was standing behind him. Only she could see it.', 'Хүдэрийн ард ах нь зогсож байв. Үүнийг ганц Цэлмэг харсан.'],
    khuder: [
      'They say you speak with the dead. Then tell him to look away.',
      'Чамайг үхсэн хүнтэй ярьдаг гэдэг. Ахад минь бүү хар гэж хэл.',
    ],
    tselmeg: [
      'He will not. He wants to see if you still put people down softly.',
      'Харна гэнэ. Чамайг одоо ч зөөлөн тавьдаг эсэхийг үзэх гэнэ.',
    ],
  },
  'khuder-mangas': {
    d: [
      'He walked up to it with his hands open, as you walk up to an ox. Nobody had told him how many heads it had.',
      'Хүдэр үхэрт дөхөж байгаа юм шиг алгаа дэлгээд очив. Хэдэн толгойтойг нь түүнд хэн ч хэлээгүй байж.',
    ],
    khuder: ['I have lifted heavier than you. He was my brother.', 'Чамаас хүндийг би өргөсөн. Тэр миний ах байсан.'],
    mangas: ['We know. It is still on your hands.', 'Мэднэ. Үнэр нь гарт чинь үлджээ.'],
  },
  'nomin-tomor': {
    d: [
      'The trail of white hair ended at the man who should have been guarding it.',
      'Цагаан хялгасны мөр түүнийг сахих ёстой байсан хүн дээр ирээд тасрав.',
    ],
    nomin: ['You were on guard. Explain it, before I let go of this string.', 'Манаанд чи байсан. Хөвч тавихаас минь өмнө тайлбарла.'],
    tomor: ['I do not explain. I stand where I stood.', 'Би тайлбар хэлдэггүй. Зогссон газраа зогсоно.'],
  },
  'nomin-tselmeg': {
    d: ['Neither of them blinked. Something in the grass did.', 'Хоёулаа нүд ирмэсэнгүй. Өвсөн дотор нэг юм ирмэлээ.'],
    nomin: ['Call them off me, or I start with the drum.', 'Онгодоо надаас холдуул. Үгүй бол хэнгэргээс чинь эхэлнэ.'],
    tselmeg: ['They are not on you. They are on your bird.', 'Тэд чам дээр алга. Шувуун дээр чинь сууж байна.'],
  },
  'nomin-mangas': {
    d: [
      'She followed two notes of a whistle, all the way to its mouth.',
      'Номин исгэрээний хоёр аялгуу дагасаар мангасын амны үүдэнд тулж ирэв.',
    ],
    nomin: ['You have my bird. Open your mouth, or I will open it.', 'Шувуу минь чамд байна. Амаа ангай. Үгүй бол би ангайлгана.'],
    mangas: ['He sang for three days. Then he stopped.', 'Гурав хоног дуулсан. Тэгээд болисон.'],
  },
  'tomor-tselmeg': {
    d: [
      'He was waiting to be punished. She had brought him something heavier. The truth.',
      'Төмөр шийтгэл хүлээж байв. Цэлмэг түүнээс хүнд юм авчирчээ. Үнэнийг.',
    ],
    tomor: [
      'If I did it, say it to my face, and I will kneel. If not, get out of my way.',
      'Би хийсэн бол нүүрэн дээр минь хэл. Сөгдье. Үгүй бол замаас зайл.',
    ],
    tselmeg: ['You slept. It stepped over you.', 'Чи унтсан. Тэр чам дээгүүр алхаад гарсан.'],
  },
  'tomor-mangas': {
    d: [
      'He believed that he had let it out. He had come to put it back.',
      'Би л гаргачихсан гэж Төмөр итгэж явав. Тэгээд буцааж хашихаар ирсэн юм.',
    ],
    tomor: ['Halt. One more step, and I stop asking.', 'Зогс. Дахиад нэг алхвал би асуухаа болино.'],
    mangas: ['Your relief is not coming. We ate him.', 'Халаа чинь ирэхгүй. Бид идчихсэн.'],
  },
  'tselmeg-mangas': {
    d: ['Everybody else had come to break the door down. She knocked.', 'Бусад нь хаалгыг эвдэх гэж ирсэн. Цэлмэг тогшлоо.'],
    tselmeg: ['There is a man in there. Let me speak to him.', 'Дотор чинь нэг хүн байгаа. Би түүнтэй ярина.'],
    mangas: ['Do not open it. Please. He is the one holding it shut.', 'Бүү онгойлго. Гуйя. Дотроос нь хааж байгаа хүн нь тэр.'],
  },
};
export const MIRROR = {
  d: ['There is one opponent who has never once lost to you.', 'Чамд нэг ч удаа ялагдаж үзээгүй ганц өрсөлдөгч бий.'],
  khuder: ['That is my brother’s stance. Where did you get it?', 'Тэр чинь ахын минь зогсоц. Хаанаас авсан юм?'],
  nomin: ['Breathe out. You always hold it before you shoot.', 'Амьсгаагаа гарга. Харвахын өмнө чи дандаа түгждэг.'],
  tomor: ['There is one post. One of us is leaving it.', 'Харуул ганц. Хоёрын нэг нь эндээс явна.'],
  tselmeg: ['I did not call you. So who did?', 'Би чамайг дуудаагүй. Тэгвэл хэн дуудсан бэ?'],
  mangas: ['Six mouths. We begin with you.', 'Зургаан ам. Бид чамаас эхэлнэ.'],
};
// Dolgor's tales give things away, so each opens once that many nights of the story are behind you; 10 is the end
export const TALE_AFTER = [0, 10, 1, 4, 10, 6, 1, 8, 10];
export const NIGHTS = [
  {
    t: ['Nine white banners', 'Есөн цагаан туг'],
    p: [
      [
        'A banner is not a flag. You take hair from the horse of every family you can reach, and you tie it to a pole, and when you have finished you have made a place where the wind can live.',
        'Туг гэдэг зүгээр нэг даавуу биш. Хүрч чадах айл бүрийн мориноос хялгас гуйж, урт ишинд уяна. Уяж дуусахад чинь салхины нутаглах газар бий болчихсон байдаг юм.',
      ],
      [
        'There were nine on that hill. And under the hill there was something asleep. The wind in the hair sounded like a mother breathing in the dark, and that is what kept it sleeping.',
        'Тэр толгой дээр есөн туг байлаа. Толгойн доор нэг юм унтаж байв. Хялгас үлээх салхи нь харанхуйд амьсгалах эхийн амьсгаа шиг сонсогддог байж. Тэр л түүнийг сэрээлгүй нойрсуулдаг байжээ.',
      ],
    ],
  },
  {
    t: ['The man who asked for more', 'Илүүг гуйсан хүн'],
    p: [
      [
        'There was a white winter. My brother had four hundred animals in the autumn, and at the full moon he had thirty-one. The little ones lay still with their eyes open.',
        'Цагаан зуд болов. Намар ах минь дөрвөн зуун малтай байсан нь тэргэл сар гарахад гучин нэг болжээ. Балчирууд маань нүдээ нээсэн чигтээ хөдлөхгүй хэвтэнэ.',
      ],
      [
        'He heard something under the hill being hungry. And he said to it, I know. Us too. They will tell you that he was greedy. I am the one who told them that. It was a lie.',
        'Толгойн доор нэг юм өлсөж байгааг ах минь сонсжээ. Сонсоод «Мэднэ ээ, бид ч бас» гэсэн юм. Хүмүүс чамд түүнийг шунахай байсан гэх биз. Анх тэгж хэлсэн хүн нь би. Худал үг билээ.',
      ],
    ],
  },
  {
    t: ['Khüder, who never fell', 'Өвдөг шороодоогүй Хүдэр'],
    p: [
      [
        'Anyone can throw, his brother used to say. You take a man’s whole weight in your hands, and then you have to give it back. Put him down as if his mother is watching.',
        '«Хүн хаях амархан» гэж ах нь хэлдэг байв. «Хүний бүтэн биеийг гартаа авсан бол буцааж өгөх учиртай. Эх нь харж суугаа юм шиг тавь».',
      ],
      [
        'In the ninth round he put his own brother down, more softly than anyone in his life. And the brother did not get up. And the crowd went quiet. It took him eleven years to find out why.',
        'Есийн даваанд тэр төрсөн ахтайгаа таарч, насандаа хэнийг ч тавиагүй зөөлнөөр тавьжээ. Ах нь боссонгүй. Олон түмэн нам болов. Учрыг нь мэдтэл арван нэгэн жил өнгөрсөн юм.',
      ],
    ],
  },
  {
    t: ['Nomin and the two falcons', 'Номин ба хоёр шонхор'],
    p: [
      [
        'Tell me what is behind it, her father would say, before he let her shoot. So she learned to see two things at once, the thing, and what was behind the thing.',
        '«Цаана нь юу байна?» гэж аав нь харвуулахынхаа өмнө заавал асуудаг байв. Ингэж Номин хоёр юмыг зэрэг хардаг болжээ. Урдахыг нь, бас цаадахыг нь.',
      ],
      [
        'She had a whistle for each bird. One evening the gold one turned his head to the east. She had the whistle in her hand, and she thought, let him have one more turn.',
        'Шувуу бүртээ өөр өөр исгэрээтэй байлаа. Нэг орой алтан шонхор нь дорно зүг толгойгоо эргүүлэв. Исгэрээ нь гарт нь байсан. «Дахиад нэг эргэг дээ» гэж Номин боджээ.',
      ],
    ],
  },
  {
    t: ['Tömör, who slept', 'Унтсан Төмөр'],
    p: [
      [
        'In twenty-two years he had not missed a watch. On the night the wind dropped, an old woman brought him tea. It was good tea. He thanked her for it.',
        'Хорин хоёр жил тэр нэг ч манаа таслаагүй. Салхи намдсан шөнө нэг эмгэн түүнд цай авчирч өгчээ. Сайхан цай байсан. Төмөр баярлалаа гэсэн юм.',
      ],
      [
        'He woke with the shears in his own hand. He did not say that it was not him. He took off his helmet in front of all those people, and he said, it was my watch.',
        'Сэрэхэд нь хайч өөрийнх нь гарт байв. Би биш гэж тэр хэлсэнгүй. Олон түмний өмнө дуулгаа тайлж аваад, «Миний манаа байсан юм» гэжээ.',
      ],
    ],
  },
  {
    t: ['Tselmeg and the voice at the door', 'Цэлмэг ба хаалганы цаадах дуу'],
    p: [
      [
        'You are not a powerful person, her teacher told her. You are a door. A door does not go anywhere. It only has to know who is knocking.',
        '«Чи хүчтэн биш» гэж багш нь түүнд хэлжээ. «Чи бол хаалга. Хаалга хаашаа ч явдаггүй юм. Хэн тогшиж байгааг л мэдэхэд болно».',
      ],
      [
        'When all her spirits had gone quiet, there was one voice left inside the drum. He asked if people still put salt in their tea. Then he did the goat, and she laughed out loud.',
        'Онгод бүгд дуугаа хураахад хэнгэрэг дотор ганц хоолой үлджээ. «Хүмүүс цайгаа давсалсаар л байна уу?» гэж тэр асуув. Дараа нь ямаа болж майлахад нь Цэлмэг тас тас инээлээ.',
      ],
    ],
  },
  {
    t: ['The Naadam without a prize', 'Бай шагналгүй наадам'],
    p: [
      [
        'The old book said, do not send a soldier. Let the people play. Watch who gets up when they have fallen, and watch who helps.',
        'Хуучин дэвтэрт ийн бичжээ. Цэрэг бүү явуул. Олныг наадуул. Унаад хэн босохыг хар. Хэн түшиж босгохыг хар.',
      ],
      [
        'You will want to know who won. I have heard it told four ways. I was there, next to the stove, with the ladle, and I could tell you. But I think that you should find out for yourself.',
        'Хэн түрүүлснийг мэдмээр байгаа биз дээ. Дөрвөн янзаар ярихыг нь би сонссон. Би чинь тэнд, зуухны дэргэд, шанагаа бариад зогсож байсан болохоор хэлээд өгч чадна. Гэхдээ чи өөрөө олж мэдсэн нь дээр.',
      ],
    ],
  },
  {
    t: ['The red waste', 'Улаан цөл'],
    p: [
      [
        'The ground there is the colour of the inside of a mouth. It breathes in, and you take two steps. It breathes out, and it smells of iron.',
        'Тэндхийн газар амны хөндий шиг улаан. Амьсгаа авахад нь чи хоёр алхана. Амьсгаа гаргахад нь төмөр ханхална.',
      ],
      [
        'The one with the hair was meant to go alone. The other three followed a mile behind, hiding from each other like children. And behind them came an old woman with a pair of boots.',
        'Хялгас авсан нь ганцаар явах ёстой байв. Нөгөө гурав нь хүүхэд шиг бие биеэсээ нуугдан, нэг бээрийн зайтай дагажээ. Тэдний хойноос нэг эмгэн хос гутал тэвэрсээр явлаа.',
      ],
    ],
  },
  {
    t: ['The ninth strand', 'Ес дэх хялгас'],
    p: [
      [
        'You do not play at them. You play a little behind, as you would walk beside a person who has had bad news. I sang the camel song. Khuus. Khuus. Khuus.',
        'Хуурыг тэдэн рүү тулгаж татдаггүй юм. Муу мэдээ сонссон хүнтэй зэрэгцэн алхаж яваа юм шиг, ялимгүй хойгуур нь татна. Би ботго авахуулах аяа аялав. Хөөс. Хөөс. Хөөс.',
      ],
      [
        'And there was water running down all three of its faces. It is the smoke, said the one in the middle. There was no smoke. I gave him his boots.',
        'Тэгтэл гурван нүүрээр нь нулимс урсаж байх нь тэр. «Утаанд нүд хорсоод байна» гэж дундах нь хэлэв. Утаа гэж байсангүй. Би гутлыг нь өгсөн юм.',
      ],
    ],
  },
];
Object.assign(PAIRS, MORE_PAIRS);
Object.assign(MIRROR, MORE_MIRROR);
/** Süren, who keeps the ninth banner, against everybody */
Object.assign(PAIRS, {
  'khuder-suren': {
    d: [
      'He puts everybody down gently. She does not think that everything should be put down gently.',
      'Хүдэр хэнийг ч зөөлөн тавьдаг. Сүрэн болохоор бүхнийг зөөлөн тавих албагүй гэж боддог.',
    ],
    khuder: ['Put the pole down, sister. I have only hands.', 'Ишээ тавьчих, эгч минь. Надад гараас өөр юм алга.'],
    suren: [
      'We have held it up for eight hundred years. Your arms would shake by noon.',
      'Бид үүнийг найман зуун жил өргөж ирсэн. Чиний гар үд гэхэд л салгална.',
    ],
  },
  'nomin-suren': {
    d: ['Both of them look at a thing for a long time before they strike it.', 'Хоёулаа цохихынхоо өмнө удаан хардаг хүмүүс.'],
    nomin: ['I found a white hair. Answer me one question and it is yours.', 'Цагаан хялгас олсон. Ганц асуултад минь хариулбал чинийх.'],
    suren: [
      'It was tied with my grandmother’s knot. I do not answer for it. I take it back.',
      'Тэр хялгасыг эмээгийн минь зангилаагаар уясан байсан. Би хариулдаггүй, буцааж авдаг.',
    ],
  },
  'tomor-suren': {
    d: [
      'He was on guard the night the banners were cut. She had slept that night, because he was on guard.',
      'Туг хайчилсан шөнө Төмөр манаанд байсан. Төмөр манаанд байгаа болохоор Сүрэн тэр шөнө санаа амар унтжээ.',
    ],
    tomor: ['It was my watch. I have nothing to say for myself. Strike.', 'Миний манаа байсан. Өмөөрч хэлэх үг алга. Цохь.'],
    suren: [
      'No. You want to be punished. I want to know whose tea bowl that is.',
      'Үгүй. Чи шийтгүүлэхийг хүсэж байна. Би тэр аяга хэнийх болохыг мэдэхийг хүсэж байна.',
    ],
  },
  'tselmeg-suren': {
    d: [
      'One of them could hear that there was a person in there. The other could hear what he had done.',
      'Нэг нь дотор нь хүн байгааг сонсдог. Нөгөө нь тэр хүн юу хийснийг сонсдог.',
    ],
    tselmeg: ['He asks about the salt in the tea, Süren. He is still somebody.', 'Тэр цайны давс асуудаг юм, Сүрэн. Хүн хэвээрээ байгаа.'],
    suren: ['So were the people he ate.', 'Түүний идсэн улс ч бас хүн байсан.'],
  },
  'salkhi-suren': {
    d: ['There is hair from that mare’s grandmother in the ninth banner.', 'Тэр гүүний эмэг эхийн хялгас ес дэх тугт бий.'],
    boy: ['Salkhi does not like that stick!', 'Салхи тэр ишинд чинь дургүй байна!'],
    suren: ['Good. Nothing that runs has ever liked it.', 'Зөв. Гүйдэг юм бүхэн үүнд дургүй.'],
  },
  'suren-mangas': {
    d: [
      'Everybody else had brought it a question. Süren had brought the pole.',
      'Бусад нь түүнд асуулт авчирсан. Сүрэн болохоор ишээ авчирчээ.',
    ],
    suren: [
      'My mother sang to you. Her mother sang to you. I am done with singing.',
      'Ээж минь чамд дуулсан. Эмээ минь ч чамд дуулсан. Би дуулахгүй.',
    ],
    mangas: ['That stick. We remember that stick.', 'Тэр иш. Бид тэр ишийг мэднэ.'],
  },
});
MIRROR.suren = ['There is only one ninth banner. Let go of it.', 'Ес дэх туг ганцхан. Тавь.'];
/** Erkhem, who says that Khüder's title belongs to a dead man, against everybody */
Object.assign(PAIRS, {
  'khuder-erkhem': {
    d: ['One of them had the title. The other had the next seat.', 'Нэг нь цолтой. Нөгөө нь дараагийн суудалд.'],
    khuder: ['You want my title. Come and take it off me.', 'Чи цолыг минь хүсэж байна. Ирээд ав.'],
    erkhem: ['It is not yours to give. It belongs to a dead man.', 'Чинийх биш юмыг чи өгч чадахгүй. Эзэн нь үхсэн.'],
  },
  'nomin-erkhem': {
    d: ['She wanted distance. He wanted her arm.', 'Номинд зай хэрэгтэй. Эрхэмд гар нь хэрэгтэй.'],
    nomin: ['One more step, and this goes through your hand.', 'Дахиад нэг алхвал алгыг чинь нэвт харвана.'],
    erkhem: ['Shoot. Then your bow is empty, and you are mine.', 'Харва. Нум чинь хоосорно. Тэгээд чи минийх.'],
  },
  'tomor-erkhem': {
    d: ['Behind every sword there is a hand. That is all he looks at.', 'Илдний цаана гар бий. Эрхэм зөвхөн түүнийг хардаг.'],
    tomor: ['Open hands, against this sword?', 'Энэ илдний өөдөөс хоосон гараар уу?'],
    erkhem: ['Swing it. I only need your wrist.', 'Далай. Надад бугуй чинь л хэрэгтэй.'],
  },
  'tselmeg-erkhem': {
    d: ['She called the others. He waited until they came.', 'Цэлмэг бусдыгаа дуудлаа. Эрхэм иртэл нь хүлээв.'],
    tselmeg: ['Four of them are standing behind me.', 'Миний ард тэд дөрвүүлээ зогсож байна.'],
    erkhem: ['Then five of you will lie here.', 'Тэгвэл энд тавуулаа хэвтэнэ.'],
  },
  'salkhi-erkhem': {
    d: ['Nobody had ever thrown that mare.', 'Тэр гүүг хэн ч хаяж үзээгүй.'],
    boy: ['Nobody can stop her! Get out of the way!', 'Түүнийг хэн ч зогсоож чадахгүй! Замаас зайл!'],
    erkhem: ['She only has to put one foot wrong.', 'Ганц хөлөө буруу тавихад нь л болно.'],
  },
  'suren-erkhem': {
    d: ['The pole is longer than his arms. He came anyway.', 'Иш нь гараас нь урт. Тэр мэдсээр байж ирсэн.'],
    suren: ['Come closer, and I plant you here.', 'Ойртвол энд чинь шигтгэнэ.'],
    erkhem: ['Hit me with it. Once.', 'Түүгээрээ цохь. Ганц удаа.'],
  },
  'erkhem-mangas': {
    d: ['Nobody had ever taken hold of it before.', 'Түүнээс урьд нь хэн ч зуурч үзээгүй.'],
    erkhem: ['Three heads. One neck is enough for me.', 'Гурван толгой. Надад нэг хүзүү хангалттай.'],
    mangas: ['Put your hand in. You will not get it back.', 'Гараа хий. Буцааж авахгүй.'],
  },
});
MIRROR.erkhem = ['You wait. I wait. One of us will not get up.', 'Чи хүлээ. Би хүлээе. Нэг нь босохгүй.'];
/** Zairan, who taught Tselmeg and never closed his own door, against everybody. draft: all of it (see DRAFT below) */
Object.assign(PAIRS, {
  'khuder-zairan': {
    d: [
      'There was somebody standing behind Khüder. Zairan bowed to him first.',
      'Хүдэрийн ард нэг хүн зогсож байв. Зайран эхлээд түүнтэй мэндэлсэн.',
    ], // draft
    khuder: ['Look at me, old man. Not past me.', 'Над руу хар, өвгөөн. Цаашаа биш.'], // draft
    zairan: ['He says that you were gentle. He says that it did not help.', 'Чамайг зөөлөн тавьсан гэж байна. Нэмэр болоогүй гэж байна.'], // draft
  },
  'nomin-zairan': {
    d: ['She looked for his eyes. There was nothing to aim at.', 'Номин түүний нүдийг хайв. Онилох юм алга байлаа.'], // draft
    nomin: ['I do not need your eyes. I need your throat.', 'Нүд чинь хэрэггүй. Надад хоолой чинь л хэрэгтэй.'], // draft
    zairan: ['Shoot, my girl. It will come out behind you.', 'Харва, охин минь. Сум чинь ард чинь гарч ирнэ.'], // draft
  },
  'tomor-zairan': {
    d: ['A guard, and an open door. One of them had to go.', 'Нэг нь харуул. Нөгөө нь онгорхой хаалга. Нэг нь явах ёстой байлаа.'], // draft
    tomor: ['This is as far as you come.', 'Чи үүнээс цааш явахгүй.'], // draft
    zairan: ['You are guarding a door with no wall round it.', 'Чи ханагүй хаалга манаж байна.'], // draft
  },
  'tselmeg-zairan': {
    d: ['He had taught her to listen. He had not taught her to stop.', 'Тэр Цэлмэгт сонсохыг заасан. Болихыг заагаагүй.'], // draft
    tselmeg: ['Close it, teacher. While you still can.', 'Хаачих, багш аа. Чадаж байгаа дээрээ.'], // draft
    zairan: ['Nobody is standing at it any more. Come in and see.', 'Тэнд хүн байхаа больсон. Орж ирээд хар.'], // draft
  },
  'salkhi-zairan': {
    d: ['That mare is not afraid of the dark. She was afraid of him.', 'Тэр гүү харанхуйгаас айдаггүй. Харин түүнээс айсан.'], // draft
    boy: ['Do not look at him, Salkhi! Just run!', 'Салхи, түүн рүү бүү хар! Зүгээр гүй!'], // draft
    zairan: ['She can see it. So will you, when you are tired enough.', 'Гүү чинь харж байна. Ядрахаараа чи ч бас харна.'], // draft
  },
  'suren-zairan': {
    d: [
      'Her family had kept a thing in the ground. He had given it a house.',
      'Сүрэнгийн удам нэг юмыг газарт хорьсон. Зайран түүнд гэр өгчээ.',
    ], // draft
    suren: ['What is standing in you goes back into the ground.', 'Чиний дотор зогсож байгаа юмыг би газарт буцаана.'], // draft
    zairan: ['Then dig, keeper. It goes down a long way.', 'Тэгвэл ух, сахигч аа. Гүн шүү.'], // draft
  },
  'erkhem-zairan': {
    d: ['He waited with open hands. Nothing came that a hand can hold.', 'Эрхэм гараа тосоод хүлээв. Гарт баригдах юм ирсэнгүй.'], // draft
    erkhem: ['You have a wrist, like anybody.', 'Чамд ч бас бугуй бий.'], // draft
    zairan: ['Take it. Then ask who is holding whom.', 'Барь. Тэгээд хэн нь хэнийг барьж байгааг хар.'], // draft
  },
  'zairan-mangas': {
    d: ['Everybody else had come to end it. He had brought a saddle.', 'Бусад нь дуусгах гэж ирсэн. Зайран эмээл авчирчээ.'], // draft
    zairan: ['Bow your heads. All three.', 'Толгойгоо бөхий. Гурвууланг нь.'], // draft
    mangas: ['You are empty. We shall fit.', 'Чи хоосон юм байна. Бид багтана.'], // draft
  },
});
MIRROR.zairan = ['So you are what was left of me.', 'Надаас үлдсэн юм нь чи байх нь.']; // draft
/** lines that are still placeholders: tools/voice.mjs does not record them. Take this out when Zairan has his real words */
export const DRAFT = /^((story|end|line|win|lose|mirror)_zairan$|[a-z]+-zairan_|zairan-[a-z]+_)/;
/** Salkhi does not talk; the boy talks for her */
export const voice = (c) => CHARS[c].voice || c;
const pairKey = (a, b) => [a, b].sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y)).join('-');
/** the three lines before a fight: [{id, who, text}] with the opponent speaking first */
export function duel(me, op) {
  if (me === op)
    return [
      { id: 'mirror_d', who: 'dolgor', text: MIRROR.d },
      { id: 'mirror_' + voice(op), who: voice(op), side: 1, text: MIRROR[voice(op)] },
      { id: 'line_' + me, who: voice(me), side: 0, text: CHARS[me].line },
    ];
  const k = pairKey(me, op),
    P = PAIRS[k],
    first = k.split('-')[0]; // the second name answers the first
  const say = (w) => ({ id: `${k}_${voice(w)}`, who: voice(w), side: w === me ? 0 : 1, text: P[voice(w)] }),
    other = first === me ? op : me;
  return [{ id: k + '_d', who: 'dolgor', text: P.d }, say(first), say(other)];
}
/** put the fighters' names into a story line */
const CASE = {
  khuder: ['Хүдэрийн', 'Хүдэрийг', 'Хүдэрт'],
  nomin: ['Номингийн', 'Номинг', 'Номинд'],
  tomor: ['Төмөрийн', 'Төмөрийг', 'Төмөрт'],
  tselmeg: ['Цэлмэгийн', 'Цэлмэгийг', 'Цэлмэгт'],
  salkhi: ['Салхины', 'Салхийг', 'Салхинд'],
  suren: ['Сүрэнгийн', 'Сүрэнг', 'Сүрэнд'],
  erkhem: ['Эрхэмийн', 'Эрхэмийг', 'Эрхэмд'],
  zairan: ['Зайрангийн', 'Зайранг', 'Зайранд'],
  mangas: ['Мангасын', 'Мангасыг', 'Мангаст'],
};
export const fill = (x, me) =>
  x.map((s, i) =>
    s
      .replaceAll('{say}', CHARS[me === 'salkhi' ? 'boy' : me].name[i])
      .replaceAll('{me}', CHARS[me].name[i])
      .replaceAll('{me:n}', CASE[me][0])
      .replaceAll('{me:g}', CASE[me][1])
      .replaceAll('{me:d}', CASE[me][2]),
  );
/** flat list for the recording script */
export function allLines() {
  const L = [];
  const add = (id, who, text) => L.push({ id, who, en: text[0], mn: text[1] });
  PROLOGUE.forEach((p, i) => add('prologue_' + i, 'dolgor', p));
  for (const c of ORDER) {
    add('story_' + c, 'dolgor', CHARS[c].story);
    add('end_' + c, 'dolgor', CHARS[c].end);
    add('line_' + c, voice(c), CHARS[c].line);
    add('win_' + c, voice(c), CHARS[c].win);
    add('lose_' + c, voice(c), CHARS[c].lose);
  }
  for (const k of ['line', 'win', 'lose']) add(k + '_dolgor', 'dolgor', CHARS.dolgor[k]); // she is only met at the end of the story
  for (const [k, P] of Object.entries(PAIRS)) for (const w in P) add(`${k}_${w}`, w === 'd' ? 'dolgor' : w, P[w]);
  for (const w in MIRROR) add('mirror_' + w, w === 'd' ? 'dolgor' : w, MIRROR[w]);
  NIGHTS.forEach((n, i) => n.p.forEach((p, j) => add(`night_${i + 1}_${j}`, 'dolgor', p)));
  // story mode: lines that name the fighter are recorded once for each of them
  const each = (id, who, x, not, q = {}) => {
    if (!x?.[0]) return;
    if (/\{(me|say)/.test(x[0] + x[1]))
      for (const c of ORDER.filter((w) => w !== 'mangas' && w !== not && hears(q, w))) add(`${id}--${c}`, who, fill(x, c));
    else add(id, who, x);
  };
  const part = (id, q, not) => (q.who ? each(id, q.who, q.x, not, q) : each(id, 'dolgor', q, not));
  SAGA.forEach((c, i) => {
    const id = `saga_${num(i)}`;
    c.a.forEach((x, j) => part(`${id}_${j}`, x, j || c.own ? c.foe : null));
    part(`${id}_z`, c.z, c.foe);
    c.k?.forEach((x, j) => part(`${id}_k${x.id ?? j}`, x));
    if (c.alt) {
      c.alt.a.forEach((x, j) => part(`${id}b_${j}`, x));
      part(`${id}b_z`, c.alt.z);
    }
    if (c.own) {
      c.own.a.forEach((x, j) => part(`saga_${c.own.id}_${j}`, x));
      part(`saga_${c.own.id}_z`, c.own.z);
    }
  });
  SHADE.a.forEach((x, i) => each('home_' + i, 'dolgor', x));
  each('home_z', 'dolgor', SHADE.z);
  for (const k in BARKS) each('bark_' + k, 'dolgor', BARKS[k]);
  TURN.forEach((q, i) => part('turn_' + i, q));
  for (const k in ENDS) ENDS[k].forEach((q, i) => part(`fin_${k}_${i}`, q));
  part('fin_last', LAST_WORD);
  LINES.forEach((x, i) => add('learn_' + (i + 1), 'dolgor', x));
  return L;
}
