// Every spoken line in the game, [English, Mongolian]. The voice script reads this same file, so text and recordings cannot drift apart.
import { CHARS, ORDER, PROLOGUE } from './data.js';
import { SAGA, num, TURN, FINAL, ENDS, BARKS, LAST_WORD, MORE_PAIRS, MORE_MIRROR, SHADE } from './saga.js';
import { LINES } from './tutorial.js';
// Before a fight: d = grandmother Dolgor, then what each fighter says. Keys follow the order khuder, nomin, tomor, tselmeg, mangas.
export const PAIRS = {
  'khuder-nomin': {
    d: ['He puts people down gently. She never lets them get close enough.', 'Хүдэр хүнийг зөөлөн тавина. Номин хүнийг дөхүүлэх ч үгүй.'],
    khuder: ['Come a little closer, sister. I will not drop you.', 'Жаахан дөхөөд ир дээ, дүү минь. Би алдаж унагахгүй.'],
    nomin: ['Eleven paces. That is close enough.', 'Арван нэгэн алхам. Үүнээс ойртох хэрэггүй.'],
  },
  'khuder-tomor': {
    d: ['Iron met ore that day, and neither of them wanted to win.', 'Тэр өдөр төмөр хүдэртэйгээ тулжээ. Аль нь ч ялахыг хүссэнгүй.'],
    khuder: ['You look tired, guard. Let me carry you for a while.', 'Манаач аа, чи ядарчээ. Би чамайг жаахан үүрээд явъя.'],
    tomor: ['I have been awake for seven months. One more day is nothing.', 'Би долоон сар нүд аниагүй. Дахин нэг өдөр юухан байх вэ.'],
  },
  'khuder-tselmeg': {
    d: [
      'She could feel his brother standing behind him. She did not say so at once.',
      'Хүдэрийн ард ах нь зогсож байгааг Цэлмэг мэдэрчээ. Мэдэрсэн ч тэр дороо хэлсэнгүй.',
    ],
    khuder: ['They say you talk with the dead. Is he saying anything?', 'Чамайг өнгөрсөн хүнтэй ярьдаг гэх юм. Ах минь юм хэлж байна уу?'],
    tselmeg: ['He says you are carrying it all in your back again.', 'Дахиад л бүхнээ нуруундаа үүрчихэж гэнэ ээ, ах чинь.'],
  },
  'khuder-mangas': {
    d: [
      'He walked up to it with his hands open, as you walk up to an ox. Nobody had told him how many heads it had.',
      'Хүдэр үхэрт дөхөж байгаа юм шиг алгаа дэлгээд очив. Хэдэн толгойтойг нь түүнд хэн ч хэлээгүй байж.',
    ],
    khuder: ['You are heavy. Good. I know what to do with heavy.', 'Чи хүнд юм байна. Сайн. Хүнд юмыг яадгийг би мэднэ.'],
    mangas: ['More. Give us more.', 'Дахиад. Дахиад. Бидэнд өг.'],
  },
  'nomin-tomor': {
    d: [
      'The girl brought him the hair. He looked at the silk, and his hand began to shake.',
      'Охин түүнд хялгасыг авчрав. Ороосон торгыг нь хармагц Төмөрийн гар салгалж эхэллээ.',
    ],
    nomin: ['What are you guarding? They are already cut.', 'Чи юугаа манаад байгаа юм? Хялгасыг нь хэдийнээ хайчилсан.'],
    tomor: ['I know. That is why I am still here.', 'Мэднэ. Тийм учраас л би энд зогсож буй.'],
  },
  'nomin-tselmeg': {
    d: ['Two women who see too much, looking straight at each other.', 'Хэтэрхий олныг хардаг хоёр бүсгүй нүд нүдээ ширтэн зогсов.'],
    nomin: ['Somebody tied a feather in that knot. Who was it?', 'Тэр зангилаанд өд уясан байсан. Хэн уясан бэ?'],
    tselmeg: [
      'Put the bow down and I will tell you. He does a very good goat.',
      'Нумаа буулга, тэгвэл хэлье. Ямаа дуурайхдаа гарамгай хүн байна лээ.',
    ],
  },
  'nomin-mangas': {
    d: [
      'She followed two notes of a whistle, all the way to its mouth.',
      'Номин исгэрээний хоёр аялгуу дагасаар мангасын амны үүдэнд тулж ирэв.',
    ],
    nomin: ['You have my bird.', 'Миний шувуу чамд байна.'],
    mangas: ['He was cold. We kept him warm.', 'Тэр даарч байв. Бид дулаацуулав.'],
  },
  'tomor-tselmeg': {
    d: [
      'He was afraid of what he might have done. She already knew who had done it.',
      'Өөрийгөө юу хийчихсэн бол гэж Төмөр айж явав. Хэн хийснийг Цэлмэг хэдийнээ мэддэг байжээ.',
    ],
    tomor: ['If I did it, say so. It has to be written down.', 'Хэрэв би хийсэн бол хэлж хайрла. Дэвтэрт тэмдэглэх ёстой.'],
    tselmeg: ['You slept. That is all you ever did.', 'Чи унтсан. Ердөө л унтсан. Өөр юу ч хийгээгүй.'],
  },
  'tomor-mangas': {
    d: [
      'He believed that he had let it out. So he went to put it back.',
      'Мангасыг би л суллачихсан гэж Төмөр боддог байв. Тийм болохоор буцааж хашихаар мордсон юм.',
    ],
    tomor: ['Who is there?', 'Хэн явна?'],
    mangas: ['Nobody is coming to relieve you. Lie down.', 'Чамайг халах хүн ирэхгүй. Хэвт.'],
  },
  'tselmeg-mangas': {
    d: ['She was the only one who thought to knock.', 'Тогшиж үзье гэж бодсон нь ганц Цэлмэг байлаа.'],
    tselmeg: ['I brought no boots. I am sorry. She is on her way with them.', 'Гутал авчирсангүй, уучлаарай. Авчрах хүн нь замдаа яваа.'],
    mangas: ['Do not open it. Please. Do not open it.', 'Бүү онгойлго. Гуйя. Бүү онгойлго.'],
  },
};
export const MIRROR = {
  d: [
    'Some nights you have to wrestle yourself. There is no longer bout than that one.',
    'Зарим шөнө хүн өөртэйгөө барилддаг юм. Түүнээс урт барилдаан гэж үгүй дээ.',
  ],
  khuder: ['You stand like my brother.', 'Чи ах шиг минь зогсдог юм байна.'],
  nomin: ['And what is behind you?', 'Тэгээд цаана чинь юу байна?'],
  tomor: ['That is my post.', 'Энэ харуул минийх.'],
  tselmeg: ['I did not call you.', 'Би чамайг дуудаагүй дээ.'],
  mangas: ['There are six of us now. Good.', 'Одоо бид зургуул боллоо. Сайн.'],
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
    boy: ['She likes you! She never likes anybody!', 'Чи түүнд таалагдаж байна! Тэр хэнийг ч тоодоггүй юм шүү дээ!'],
    suren: ['I need one hair from her mane. She may say no.', 'Дэлнээс нь ганц хялгас хэрэгтэй. Өгөхгүй гэвэл болно.'],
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
MIRROR.suren = ['There is only one ninth banner.', 'Ес дэх туг ганц л бий.'];
/** Erkhem, who says that Khüder's title belongs to a dead man, against everybody. draft: his real words are still to be written */
Object.assign(PAIRS, {
  'khuder-erkhem': {
    d: [
      'They had wrestled at the same Naadams for ten years, and had never been drawn against each other.',
      'Хоёулаа арван жил нэг наадамд барилдсан ч нэг ч удаа таарч байгаагүй юм.',
    ], // draft
    khuder: ['I know you. You were sitting in the front row.', 'Би чамайг таньж байна. Чи түрүү эгнээнд суусан.'], // draft
    erkhem: ['I was next. That title of yours belongs to a dead man.', 'Дараагийнх нь би байсан. Тэр цол чинь нас барсан хүнийх.'], // draft
  },
  'nomin-erkhem': {
    d: ['She does not let people come close. He does not go to them.', 'Номин хүнийг ойртуулдаггүй. Эрхэм хүн рүү очдоггүй.'], // draft
    nomin: ['Eleven paces. You will have to walk all of them.', 'Арван нэгэн алхам. Бүгдийг нь чи өөрөө алхана.'], // draft
    erkhem: ['I have time. How many arrows do you have?', 'Надад цаг бий. Чамд хэдэн сум бий?'], // draft
  },
  'tomor-erkhem': {
    d: ['Two men who know how to stand still. It was a long evening.', 'Хөдлөлгүй зогсож чаддаг хоёр эр. Урт орой болсон доо.'], // draft
    tomor: ['Take your hands out of my way, wrestler. This is a blade.', 'Гараа зайлуул, бөх өө. Энэ чинь илд шүү.'], // draft
    erkhem: ['A blade has an arm behind it. That will do.', 'Илдний цаана гар байдаг. Надад тэр нь хангалттай.'], // draft
  },
  'tselmeg-erkhem': {
    d: ['She asked him a question, and he answered another one.', 'Цэлмэг нэг юм асуухад Эрхэм өөр юмны хариу хэлэв.'], // draft
    tselmeg: ['You wear a lot of silk. Who tied it on you?', 'Торго ихтэй юм аа. Хэн зүүж өгсөн бэ?'], // draft
    erkhem: ['People who lost their bets. Put the drum down.', 'Бооцоогоо алдсан улс. Хэнгэргээ тавь.'], // draft
  },
  'salkhi-erkhem': {
    d: ['Nobody had ever asked him to wrestle a horse.', 'Морьтой барилдаач гэж түүнээс хэн ч гуйж байгаагүй.'], // draft
    boy: ['Can you throw a horse? Nobody can throw a horse!', 'Чи морь хаяж чадах уу? Морийг хэн ч хаяж чадахгүй!'], // draft
    erkhem: ['A horse has four heels. I only need one.', 'Морь дөрвөн туурайтай. Надад нэг нь л хэрэгтэй.'], // draft
  },
  'suren-erkhem': {
    d: ['The pole is longer than his arms. He knew that, and came anyway.', 'Иш нь Эрхэмийн гараас урт. Үүнийг мэдсээр байж тэр ирсэн.'], // draft
    suren: ['That is close enough.', 'Тэндээ зогс.'], // draft
    erkhem: ['Then hit me with it. Go on.', 'Тэгвэл цохиод үз. Цохь.'], // draft
  },
  'erkhem-mangas': {
    d: ['He counted the heads, and then he counted the feet.', 'Тэр эхлээд толгойг нь, дараа нь хөлийг нь тоолов.'], // draft
    erkhem: [
      'Three heads, and still only two feet. You will fall like anybody.',
      'Гурван толгойтой мөртлөө хоёрхон хөлтэй. Чи бусадтай адилхан л унана.',
    ], // draft
    mangas: ['Come here. We will hold you, too.', 'Нааш ир. Бид ч бас чамайг барина.'], // draft
  },
});
MIRROR.erkhem = ['Stand up straight. People are watching.', 'Цэх зогс. Хүмүүс харж байна.']; // draft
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
/** lines that are still placeholders: tools/voice.mjs does not record them. Take this out when Erkhem has his real words */
export const DRAFT = /^((story|end|line|win|lose|mirror)_erkhem$|[a-z]+-erkhem_|erkhem-[a-z]+_)/;
/** put the fighters' names into a story line */
const CASE = {
  khuder: ['Хүдэрийн', 'Хүдэрийг', 'Хүдэрт'],
  nomin: ['Номингийн', 'Номинг', 'Номинд'],
  tomor: ['Төмөрийн', 'Төмөрийг', 'Төмөрт'],
  tselmeg: ['Цэлмэгийн', 'Цэлмэгийг', 'Цэлмэгт'],
  salkhi: ['Салхины', 'Салхийг', 'Салхинд'],
  suren: ['Сүрэнгийн', 'Сүрэнг', 'Сүрэнд'],
  erkhem: ['Эрхэмийн', 'Эрхэмийг', 'Эрхэмд'],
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
  const each = (id, who, x, not) => {
    if (!x?.[0]) return;
    if (/\{(me|say)/.test(x[0] + x[1]))
      for (const c of ORDER.filter((q) => q !== 'mangas' && q !== not)) add(`${id}--${c}`, who, fill(x, c));
    else add(id, who, x);
  };
  const part = (id, q, not) => (q.who ? each(id, q.who, q.x, q.not ?? not) : each(id, 'dolgor', q, not));
  SAGA.forEach((c, i) => {
    const id = `saga_${num(i)}`;
    c.a.forEach((x, j) => part(`${id}_${j}`, x, j || c.own ? c.foe : null));
    part(`${id}_z`, c.z, c.foe);
    c.k?.forEach((x, j) => part(`${id}_k${j}`, x));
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
