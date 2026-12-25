// What is said before the bell, [who, English, Mongolian], always in this order, whoever the player is. The grandmother opens; the rest is a talk of two or three lines.
// A text in [brackets] is not spoken. The Mangas has no words: the text says what one hears. It is shown in italics, and js/cues.js makes the sound.
export const DUELS = {
  'khuder-nomin': [
    [
      'dolgor',
      'He only has to reach her once. She only has to miss once.',
      'Хүдэр нэг удаа хүрэхэд л болно. Номин нэг удаа алдахад л болно.',
    ],
    ['khuder', 'Just one arrow, Nomin? What if you miss?', 'Номин оо, ганц сумтай гараад ирээ юу? Алдчихвал яах юм?'],
    ['nomin', 'Have you lost that much weight?', 'Чи тэгтлээ турчихсан юм уу?'],
  ],
  'khuder-tomor': [
    [
      'dolgor',
      'Neither of them had ever taken a step back. One of them learned how that day.',
      'Хоёулаа насандаа нэг ч алхам ухарч үзээгүй. Тэр өдөр нэг нь сурсан юм.',
    ],
    ['khuder', 'How much of a man are you without that sword, Tömör?', 'Илдгүй бол чи хэр эр вэ, Төмөр өө?'],
    ['tomor', 'How good a wrestler are you without your hands, Khüder?', 'Гаргүй бол чи хэр бөх вэ, Хүдэр ээ?'],
  ],
  'khuder-tselmeg': [
    ['dolgor', 'His brother was standing behind him. Only she could see it.', 'Хүдэрийн ард ах нь зогсож байв. Үүнийг ганц Цэлмэг харсан.'],
    ['khuder', 'Stop talking in my brother’s voice.', 'Ахын минь дуугаар битгий яриад бай.'],
    ['tselmeg', 'Khüder… These are the first words I’ve said.', 'Хүдэр ээ… Би одоо л ам нээж байна шүү дээ.'],
  ],
  'khuder-mangas': [
    [
      'dolgor',
      'He walked up to it with his hands open, as you walk up to an ox. Nobody had told him how many heads it had.',
      'Хүдэр үхэрт дөхөж байгаа юм шиг алгаа дэлгээд очив. Хэдэн толгойтойг нь түүнд хэн ч хэлээгүй байж.',
    ],
    ['khuder', 'Laugh again and I’ll break your jaw.', 'Дахиад нэг инээгээд үз. Эрүүг чинь хуга цохино шүү.'],
    ['mangas', '[Two heads fall silent. The middle one snickers.]', '[Хоёр толгой нь чимээгүй болж, дундах нь ганцаараа хөхөрнө.]'],
    ['khuder', 'Middle one first, then.', 'За, тэгвэл дундахаас нь эхэлье.'],
  ],
  'nomin-tomor': [
    [
      'dolgor',
      'The trail of white hair ended at the man who should have been guarding it.',
      'Цагаан хялгасны мөр түүнийг сахих ёстой байсан хүн дээр ирээд тасрав.',
    ],
    ['nomin', 'Tömör, have you learned to sleep with your eyes open?', 'Төмөр өө, чи одоо бүр нүдээ хараатай унтдаг болоо юу?'],
    ['tomor', 'Waiting for you to shoot is putting me to sleep.', 'Чамайг харвахыг хүлээж байгаад л нойр хүрчихлээ.'],
  ],
  'nomin-tselmeg': [
    ['dolgor', 'Neither of them blinked. Something in the grass did.', 'Хоёулаа нүд ирмэсэнгүй. Өвсөн дотор нэг юм ирмэлээ.'],
    ['tselmeg', 'Let go of her hand, would you?', 'Наад гарыг нь тавьчих даа.'],
    ['nomin', 'I’m not holding anyone’s hand.', 'Би хэний ч гараас бариагүй шүү дээ.'],
    ['tselmeg', 'I wasn’t talking to you, Nomin.', 'Чамд хэлээгүй ээ, Номин оо.'],
  ],
  'nomin-mangas': [
    [
      'dolgor',
      'She followed two notes of a whistle, all the way to its mouth.',
      'Номин исгэрээний хоёр аялгуу дагасаар мангасын амны үүдэнд тулж ирэв.',
    ],
    ['nomin', 'Which one of you swallowed my falcon?', 'Та гурвын хэн нь миний шонхрыг залгисан бэ?'],
    ['mangas', '[One mouth mimics a falcon’s cry. The other two chuckle.]', '[Нэг амнаас шонхрын дуу гарна. Нөгөө хоёр нь хөхөрнө.]'],
    ['nomin', 'You go last, then. Keep your eyes on the other two.', 'За, чамайг сүүлд нь харвана. Тэр хоёрыгоо сайн харж бай.'],
  ],
  'tomor-tselmeg': [
    [
      'dolgor',
      'He was waiting to be punished. She had brought him something heavier. The truth.',
      'Төмөр шийтгэл хүлээж байв. Цэлмэг түүнээс хүнд юм авчирчээ. Үнэнийг.',
    ],
    ['tselmeg', 'Take off your helmet for me, Tömör.', 'Төмөр өө, дуулгаа тайл даа.'],
    ['tomor', 'You stop beating that drum first.', 'Чи эхлээд наад хэнгэргээ нүдэхээ боль.'],
    [
      'tselmeg',
      'That’s not my drum. Someone’s knocking from inside your helmet.',
      'Хэнгэрэг биш ээ. Дуулгыг чинь дотроос нь хүн тогшоод байна.',
    ],
  ],
  'tomor-mangas': [
    [
      'dolgor',
      'He believed that he had let it out. He had come to put it back.',
      'Би л гаргачихсан гэж Төмөр итгэж явав. Тэгээд буцааж хашихаар ирсэн юм.',
    ],
    [
      'mangas',
      '[One head imitates a man snoring. The other two choke with laughter.]',
      '[Нэг нь хүн хурхирахыг дуурайна. Нөгөө хоёр нь хахаж цацан хөхөрнө.]',
    ],
    ['tomor', 'You should’ve killed me while I was asleep.', 'Намайг унтаж байхад л алчихгүй яав даа.'],
  ],
  'tselmeg-mangas': [
    ['dolgor', 'Everybody else had come to break the door down. She knocked.', 'Бусад нь хаалгыг эвдэх гэж ирсэн. Цэлмэг тогшлоо.'],
    ['tselmeg', 'Quiet for a moment, all three of you.', 'Та гурав түр чимээгүй бай даа.'],
    ['mangas', '[The growling stops. A child giggles inside its belly.]', '[Архирах чимээ тасарна. Гэдсэн дотроос нь хүүхэд инээнэ.]'],
    ['tselmeg', 'Oh, is that where you’ve been hiding?', 'Өө, чи энд нуугдаж байсан юм уу?'],
  ],
  'khuder-salkhi': [
    [
      'dolgor',
      'Khüder has lifted bigger things than a horse. None of them had ever looked at him like that.',
      'Хүдэр мориноос том юм ч өргөж л явсан. Тэдний нэг нь ч түүнийг ингэж ширтэж байсангүй.',
    ],
    [
      'khuder',
      'I’ve stopped a horse at full gallop before. Go on, ride this way.',
      'Давхиж яваа морь ч тогтоож л явлаа даа. Алив, нааш нь давхиулчих.',
    ],
    ['boy', 'Let’s see you stay on your feet first, mister!', 'Та эхлээд өөрөө хөл дээрээ тогтоорой, ах аа!'],
  ],
  'nomin-salkhi': [
    [
      'dolgor',
      'Two fast things met that evening. The grass between them did not know which way to lie.',
      'Тэр орой хоёр хурдан юм таарчээ. Дундах өвс нь аль тийшээ налахаа мэдэхгүй байлаа.',
    ],
    ['nomin', 'Well, kid? Fancy racing your horse against my arrow?', 'За, жаал аа. Морь чинь миний сумтай уралдах уу?'],
    ['boy', 'Sure! You shoot first. We’ll give it a head start!', 'Тэгье! Та эхлээд сумаа тавьчих. Бид хоёр араас нь гаръя!'],
  ],
  'tomor-salkhi': [
    [
      'dolgor',
      'He used to have a horse. He did not say so. She knew.',
      'Төмөр урьд нь морьтой явсан. Энэ тухайгаа хэлээгүй. Гүү бол мэдсэн.',
    ],
    ['tomor', 'No riders past here. Dismount, son.', 'Морьтой хүн цааш гаргахгүй. Буу, хүү минь.'],
    ['boy', 'All right, I’m getting off. Salkhi, you go on ahead!', 'За, би буулаа шүү. Салхи минь, чи явж бай!'],
  ],
  'tselmeg-salkhi': [
    [
      'dolgor',
      'A shaman’s drum is called a horse, because it takes her where she is going. That night it met a real one.',
      'Удганы хэнгэргийг морь гэдэг. Явах газарт нь хүргэдэг болохоор тэгж нэрлэжээ. Тэр шөнө хэнгэрэг жинхэнэ морьтой учрав.',
    ],
    [
      'tselmeg',
      'Scoot forward a little, sweetheart. The one riding behind you’s about to fall off.',
      'Жаахан урагшаа суу даа, миний дүү. Ард чинь сундалсан хүн унах нь.',
    ],
    ['boy', 'Then tell them to hang on tight! We’re about to pick up speed!', 'Тэгвэл сайн зуураарай гээд хэлчих! Одоо л давхина шүү!'],
  ],
  'salkhi-mangas': [
    [
      'dolgor',
      'It had eaten the luck out of a thousand horses. This one ran straight at it.',
      'Мангас мянган морины хийморийг залгисан байв. Энэ нэг нь өөдөөс нь шууд давхиад орлоо.',
    ],
    ['boy', 'Hey, close your mouths! You’ll fill up on Salkhi’s dust!', 'Хөөе, амаа хамхиарай! Манай Салхины тоосоор цадчих вий!'],
    ['mangas', '[The three heads sneeze in quick succession.]', '[Гурван толгой ар араасаа найтаана.]'],
  ],
  'khuder-suren': [
    [
      'dolgor',
      'He puts everybody down gently. She does not think that everything should be put down gently.',
      'Хүдэр хэнийг ч зөөлөн тавьдаг. Сүрэн болохоор бүхнийг зөөлөн тавих албагүй гэж боддог.',
    ],
    ['khuder', 'Don’t worry about falling, big sister. I’ll catch you.', 'Сүрэн эгч ээ, та унахаасаа битгий ай. Би түшээд авна аа.'],
    ['suren', 'Save the family talk. Two steps back and salute.', 'Эгч дүү болохоо азна. Хоёр алхам ухраад ёсол.'],
  ],
  'nomin-suren': [
    ['dolgor', 'Both of them look at a thing for a long time before they strike it.', 'Хоёулаа цохихынхоо өмнө удаан хардаг хүмүүс.'],
    ['nomin', 'Shall I tie your strand to an arrow and send it over, ma’am?', 'Хялгасыг чинь сумандаа уяад явуулчих уу, Сүрэн гуай?'],
    ['suren', 'Bring it yourself. Present it with both hands. Then apologize.', 'Өөрөө авчир. Хоёр гардаж өг. Тэгээд уучлалт гуй.'],
  ],
  'tomor-suren': [
    [
      'dolgor',
      'He was on guard the night the banners were cut. She had slept that night, because he was on guard.',
      'Туг хайчилсан шөнө Төмөр манаанд байсан. Төмөр манаанд байгаа болохоор Сүрэн тэр шөнө санаа амар унтжээ.',
    ],
    ['tomor', 'If you came to hit me, hit me, Süren. I won’t dodge.', 'Цохих гэж ирсэн бол цохь, Сүрэн ээ. Би бултахгүй.'],
    [
      'suren',
      'You sleep on watch and now you’re giving me orders? Attention!',
      'Манаан дээрээ унтчихаад одоо надад тушаал өгөх нь үү? Номхон!',
    ],
  ],
  'tselmeg-suren': [
    [
      'dolgor',
      'One of them could hear that there was a person in there. The other could hear what he had done.',
      'Нэг нь дотор нь хүн байгааг сонсдог. Нөгөө нь тэр хүн юу хийснийг сонсдог.',
    ],
    ['tselmeg', 'Your grandmother’s giving you quite a scolding, Süren.', 'Эмээ чинь чамайг загнаад байна, Сүрэн ээ.'],
    ['suren', 'My grandmother’s been dead a long time.', 'Эмээ минь өөд болоод удаж байна.'],
    ['tselmeg', 'She says that’s no excuse for tying that knot wrong.', 'Тэглээ гээд наад зангилаагаа буруу хийж болохгүй гэнэ ээ.'],
  ],
  'salkhi-suren': [
    ['dolgor', 'There is hair from that mare’s grandmother in the ninth banner.', 'Тэр гүүний эмэг эхийн хялгас ес дэх тугт бий.'],
    ['boy', 'Could you move that stick over a bit, please?', 'Эгч ээ, наад модоо жаахан холдуулаад өгөөч!'],
    [
      'suren',
      'First, it’s a banner pole. Second, get off your horse before you address me.',
      'Нэгдүгээрт, тугийн иш. Хоёрдугаарт, мориноосоо бууж байж надтай ярь.',
    ],
  ],
  'suren-mangas': [
    [
      'dolgor',
      'Everybody else had brought it a question. Süren had brought the pole.',
      'Бусад нь түүнд асуулт авчирсан. Сүрэн болохоор ишээ авчирчээ.',
    ],
    [
      'suren',
      'My grandmother sang you to sleep. So did my mother. Don’t expect a song from me.',
      'Эмээ минь чамайг бүүвэйлсэн. Ээж минь ч бас. Надаас дуу горьдоод хэрэггүй.',
    ],
    [
      'mangas',
      '[One head hums a lullaby softly. Two lower voices join in.]',
      '[Нэг нь бүүвэйн аяыг аяархан аялна. Нөгөө хоёр нь дагаж хүнгэнэнэ.]',
    ],
  ],
  'khuder-erkhem': [
    ['dolgor', 'One of them had the title. The other had the next seat.', 'Нэг нь цолтой. Нөгөө нь дараагийн суудалд.'],
    [
      'khuder',
      'You’ve thrown me plenty of times with your mouth. Let’s see you do it with your hands.',
      'Амаараа ч чи намайг мөн олон хаясан даа. Алив, одоо гараараа нэг хаяадах.',
    ],
    [
      'erkhem',
      'You got your brother’s title, Khüder. You didn’t get his strength.',
      'Чи ахынхаа цолыг л авсан болохоос бярыг нь аваагүй шүү дээ.',
    ],
  ],
  'nomin-erkhem': [
    ['dolgor', 'She wanted distance. He wanted her arm.', 'Номинд зай хэрэгтэй. Эрхэмд гар нь хэрэгтэй.'],
    [
      'nomin',
      'Of all the people here, why pick me? Thought I’d be an easy win?',
      'Энэ олон хүнээс заавал намайг амладаг нь яаж байгаа юм? Амархан даваа харагдаа юу?',
    ],
    ['erkhem', 'No… I couldn’t think of another way to meet you.', 'Үгүй ээ… Чамтай танилцах өөр арга олдсонгүй.'],
  ],
  'tomor-erkhem': [
    ['dolgor', 'Behind every sword there is a hand. That is all he looks at.', 'Илдний цаана гар бий. Эрхэм зөвхөн түүнийг хардаг.'],
    ['tomor', 'Aren’t you afraid of a sword?', 'Чи ер нь илднээс айдаггүй хүн үү?'],
    ['erkhem', 'The sword scares me. The man holding it doesn’t.', 'Илднээс чинь бол айж байна. Барьж байгаа хүнээс нь л айхгүй байна.'],
  ],
  'tselmeg-erkhem': [
    ['dolgor', 'She called the others. He waited until they came.', 'Цэлмэг бусдыгаа дуудлаа. Эрхэм иртэл нь хүлээв.'],
    [
      'tselmeg',
      'Who’s hanging on to your wrestling jacket? Both my hands are right here.',
      'Зодогноос чинь хэн зуурчихаад тавихгүй байна даа? Миний хоёр гар энд байна.',
    ],
    ['erkhem', 'Tell them to hang on. I’ll throw the pair of you.', 'Тавих хэрэггүй гэж хэлээрэй. Хоёуланг чинь хамт хаячихъя.'],
  ],
  'salkhi-erkhem': [
    ['dolgor', 'Nobody had ever thrown that mare.', 'Тэр гүүг хэн ч хаяж үзээгүй.'],
    ['boy', 'Erkhem! Nomin’s watching you!', 'Эрхэм ах аа! Номин эгч таныг хараад байна!'],
    ['erkhem', 'Where?', 'Хаана?'],
    ['boy', 'Now, Salkhi! Go!', 'Одоо, Салхи минь! Давхиарай!'],
  ],
  'suren-erkhem': [
    ['dolgor', 'The pole is longer than his arms. He came anyway.', 'Иш нь гараас нь урт. Тэр мэдсээр байж ирсэн.'],
    ['suren', 'Take your hat off when you salute the banner, wrestler.', 'Тугт ёслохдоо малгайгаа авдаг юм, бөх өө.'],
    [
      'erkhem',
      'All right. First I’ll take off my hat. Then I’ll take your banner.',
      'За, эхлээд малгайгаа авъя. Дараа нь наад тугийг чинь авъя.',
    ],
  ],
  'erkhem-mangas': [
    ['dolgor', 'Nobody had ever taken hold of it before.', 'Түүнээс урьд нь хэн ч зуурч үзээгүй.'],
    ['erkhem', 'Well, which one of you wants to wrestle me?', 'За, та гурвын хэн нь надтай барилдах вэ?'],
    ['mangas', '[The three heads snarl and snap at each other.]', '[Гурван толгой бие бие рүүгээ архирч, шүдээ хавирна.]'],
    ['erkhem', 'Sort it out among yourselves. I’ll take the winner.', 'Та гурав эхлээд учраа олчих. Би давсантай нь барилдъя.'],
  ],
  'khuder-zairan': [
    [
      'dolgor',
      'There was somebody standing behind Khüder. Zairan bowed to him first.',
      'Хүдэрийн ард нэг хүн зогсож байв. Зайран эхлээд түүнтэй мэндэлсэн.',
    ],
    [
      'khuder',
      'You’re here to wrestle me, aren’t you, old man? Who’s getting all those bows?',
      'Өвгөн гуай, надтай барилдах юм байгаа биз дээ? Хэндээ бөхөлзөөд байгаа юм?',
    ],
    ['zairan', 'I’m paying my respects to your brother. Wait your turn.', 'Ахтай чинь мэндэлж байна. Чи түр хүлээж бай.'],
  ],
  'nomin-zairan': [
    ['dolgor', 'She looked for his eyes. There was nothing to aim at.', 'Номин түүний нүдийг хайв. Онилох юм алга байлаа.'],
    ['nomin', 'I could hit you with my eyes shut.', 'Чамайг бол би нүдээ аниад ч ононо.'],
    ['zairan', 'Close them, child. Now which of us will you shoot?', 'Аниад үз дээ, охин минь. Одоо бидний алийг нь харвах вэ?'],
    ['nomin', 'The one who just spoke.', 'Сая дуугарсныг нь.'],
  ],
  'tomor-zairan': [
    ['dolgor', 'A guard, and an open door. One of them had to go.', 'Нэг нь харуул. Нөгөө нь онгорхой хаалга. Нэг нь явах ёстой байлаа.'],
    ['tomor', 'Halt. State your name.', 'Зогс. Нэрээ хэл.'],
    ['zairan', 'All of them?', 'Бүгдийг нь үү?'],
    ['tomor', 'I’m on watch till dawn. Start talking.', 'Би үүр цайтал манаатай. Эхэл.'],
  ],
  'tselmeg-zairan': [
    ['dolgor', 'He had taught her to listen. He had not taught her to stop.', 'Тэр Цэлмэгт сонсохыг заасан. Болихыг заагаагүй.'],
    [
      'tselmeg',
      'Teacher, if you’re here, who’s calling me in your voice from the other side?',
      'Багш аа, та энд байгаа юм бол цаанаас хэн таны дуугаар намайг дуудаад байна вэ?',
    ],
    ['zairan', 'Which of us did you follow here, my pupil?', 'Чи альных нь дууг дагаж ирсэн бэ, шавь минь?'],
  ],
  'salkhi-zairan': [
    ['dolgor', 'That mare is not afraid of the dark. She was afraid of him.', 'Тэр гүү харанхуйгаас айдаггүй. Харин түүнээс айсан.'],
    ['boy', 'What’s wrong, Salkhi? Scared of one old man?', 'Салхи минь, яав аа? Ганц муу өвгөнөөс айгаад байгаа юм уу?'],
    ['zairan', 'You’re the only one who sees me standing here alone, child.', 'Ганцааранг минь харж байгаа нь чи л байна даа, хүү минь.'],
  ],
  'suren-zairan': [
    [
      'dolgor',
      'Her family had kept a thing in the ground. He had given it a house.',
      'Сүрэнгийн удам нэг юмыг газарт хорьсон. Зайран түүнд гэр өгчээ.',
    ],
    [
      'suren',
      'You think you can tame what my family spent eight hundred years keeping buried?',
      'Найман зуун жил дарж ирсэн гайг маань чи ганцаараа дийлэх юм гэнэ ээ?',
    ],
    [
      'zairan',
      'Are you boasting that you tried for eight hundred years and failed?',
      'Найман зуун жил оролдоод дийлээгүйгээ надад гайхуулаад байна уу?',
    ],
  ],
  'erkhem-zairan': [
    ['dolgor', 'He waited with open hands. Nothing came that a hand can hold.', 'Эрхэм гараа тосоод хүлээв. Гарт баригдах юм ирсэнгүй.'],
    ['zairan', 'Left foot back, Erkhem.', 'Зүүн хөлөө хойш нь тат, Эрхэм ээ.'],
    ['erkhem', 'You sound just like my old coach.', 'Та чинь яг манай багш шиг хэлэх юм аа.'],
    ['zairan', 'It’s your coach speaking.', 'Багш чинь л хэлээд байна шүү дээ.'],
  ],
  'zairan-mangas': [
    ['dolgor', 'Everybody else had come to end it. He had brought a saddle.', 'Бусад нь дуусгах гэж ирсэн. Зайран эмээл авчирчээ.'],
    ['zairan', 'Bend down. Let me get this saddle on you.', 'Алив, тонгой. Эмээлээ тохъё.'],
    ['mangas', '[A horse-like snort turns into a roar from all three throats.]', '[Морь шиг тургиснаа гурван хоолойгоор зэрэг хүрхэрнэ.]'],
  ],
};
/** against oneself. The first one to speak is the other one */
export const MIRRORS = {
  khuder: [
    ['khuder', 'Think you know every throw I’ve got?', 'Миний хамаг мэхийг мэддэг гэж чи бодоод байна уу?'],
    ['khuder', 'I do. I even know which side you’re afraid to land on.', 'Мэднэ ээ. Аль тал руугаа унахаас айдгийг чинь ч мэднэ.'],
  ],
  nomin: [
    ['nomin', 'Can you really bring yourself to shoot your own face?', 'Өөр лүүгээ сум тавьж чадах уу, чи?'],
    ['nomin', 'It’s easier with one eye closed.', 'Нэг нүдээ аничихаар гайгүй юм байна.'],
  ],
  tomor: [
    ['tomor', 'Leave the banners to me. Get one night’s rest.', 'Тугаа надад даатгаад ганц шөнө ч гэсэн амар даа.'],
    ['tomor', 'You’re the last man I’d trust. Who was on watch that night?', 'Чамд л лав даатгахгүй. Тэр шөнө хэн манаанд байлаа?'],
  ],
  tselmeg: [
    [
      'tselmeg',
      'I called for my mother. Why do you look just like me?',
      'Би ээжийгээ л дуудсан юмсан. Чи яагаад надтай ийм адилхан юм бэ?',
    ],
    ['tselmeg', 'You’re the one who looks like me, sweetheart.', 'Чи л надтай адилхан юм шүү дээ, миний охин.'],
  ],
  mangas: [
    ['mangas', '[Three heads growl in turn, one short growl each.]', '[Гурван толгой ээлжлэн богинохон архирна.]'],
    ['mangas', '[The other three echo the rhythm, then howl together.]', '[Яг тэр хэмнэлээр хариу архирснаа гурвуулаа зэрэг ульж эхэлнэ.]'],
  ],
  salkhi: [
    [
      'boy',
      'That can’t be Salkhi! Mine would’ve bitten me by now!',
      'Наадах чинь лав Салхи биш ээ! Манай Салхи байсан бол өдийд намайг хазчихсан!',
    ],
    ['boy', 'Go on then, put your hand a little closer!', 'Гараа ойртуулаад үз л дээ!'],
  ],
  suren: [
    ['suren', 'Who did my grandmother leave the ninth banner to?', 'Эмээ минь ес дэх тугийг хэнд үлдээсэн билээ?'],
    ['suren', 'Me. And she said not to stand around chatting on watch.', 'Надад. Бас туг манаж байхдаа хүнтэй бүү чалч гэсэн.'],
  ],
  erkhem: [
    ['erkhem', 'How come you lose your tongue every time you see Nomin?', 'Чи Номинг харахаараа л яагаад хэлгүй болчихдог юм бэ?'],
    ['erkhem', 'Go on, talk to her yourself, then. Look, here she comes.', 'Тэгвэл чи өөрөө очоод үг солиодох л доо. Тээр, ирж явна.'],
  ],
  zairan: [
    ['zairan', 'When did you leave my body?', 'Чи миний биеэс хэзээ гарчихав аа?'],
    ['zairan', 'I never left. I put you out.', 'Би гараагүй ээ. Чамайг л гаргачихсан юм.'],
  ],
};
export const MIRROR_D = ['There is one opponent who has never once lost to you.', 'Чамд нэг ч удаа ялагдаж үзээгүй ганц өрсөлдөгч бий.'];
export const isCue = (text) => text[0] === '[';
/** a line as it stands on the screen */
export const shown = (text) => (isCue(text) ? text.slice(1, -1) : text);
