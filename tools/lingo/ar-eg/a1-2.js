(function () {
  var k = IFX.k;
  IFX.make('ar-eg-a1', [
    { id: 'u10', t: 'فين؟ · In town', topic: 'Places',
      v: ['Places in town', `
فين | question word | where | البنك فين؟ | | fēn | Where is the bank?
فيه | phrase | there is | فيه صيدلية قريبة. | | fī | There's a pharmacy nearby.
شارع | noun | street | ساكن في الشارع ده. | | shāriʿ | I live on this street.
صيدلية | noun | pharmacy | الصيدلية فاتحة؟ | | ṣaydaliyya | Is the pharmacy open?
مستشفى | noun | hospital | المستشفى بعيدة. | | mustashfa | The hospital is far.
قريب | adjective | near | البيت قريب من هنا. | | ʾurayyib | The house is near here.
بعيد | adjective | far | المطار بعيد. | | biʿīd | The airport is far.
جنب | preposition | next to | البنك جنب الفندق. | | gamb | The bank is next to the hotel.`],
      g: ['فين? فيه / مفيش', '<p><b>فين</b> fēn = where, usually at the end: البنك <b>فين</b>؟ Where is the bank?</p><p><b>فيه</b> fī = there is / there are: <b>فيه</b> صيدلية هنا. · Question: <b>فيه</b> بنك قريب؟ · There isn’t: <b>مفيش</b> mafīsh: <b>مفيش</b> مشكلة. No problem.</p><p>Place words: <b>في</b> fi (in) · <b>على</b> ʿala (on) · <b>جنب</b> gamb (next to) · <b>قدام</b> ʾuddām (in front of) · <b>ورا</b> wara (behind) · <b>بين</b> bēn (between).</p><p>Directions: <b>على طول</b> ʿala ṭūl (straight on) · <b>يمين</b> yimīn (right) · <b>شمال</b> shimāl (left).</p>', [
        k.mc('Where is the hotel? = …', ['الفندق فين؟', 'فين فين الفندق؟', 'إمتى الفندق؟'], 0),
        k.mc('There is no problem. = ___ مشكلة.', ['مفيش', 'مش فيه', 'لا فيه'], 0),
        k.mc('next to the bank = ___ البنك', ['جنب', 'بعيد', 'فيه'], 0),
        k.mc('straight on = …', ['على طول', 'يمين', 'شمال'], 0),
        k.tf('شمال means “left” in directions.', true),
        k.ord('فيه صيدلية جنب البنك')]],
      r: ['Asking the way', 'آنا: لو سمحت، فيه صيدلية قريبة؟\nĀna: Law samaḥt, fī ṣaydaliyya ʾurayyiba?\n\nراجل: أيوه، في شارع التحرير.\nRāgil: Aywa, fi shāriʿ et-Taḥrīr.\n\nآنا: بعيدة؟\nĀna: Biʿīda?\n\nراجل: لا، قريبة أوي. امشي على طول وبعدين يمين. هي جنب البنك.\nRāgil: La, ʾurayyiba awi. Imshi ʿala ṭūl w-baʿdēn yimīn. Hiyya gamb el-bank.\n\nآنا: شكراً.\nĀna: Shukran.\n\n(راجل = a man · امشي = walk · وبعدين = and then)', [
        k.mc('What is Anna looking for?', ['a pharmacy', 'a bank', 'a hotel'], 0), k.mc('How does she get there?', ['straight on, then right', 'left, then straight on', 'by taxi'], 0), k.tf('It is far.', false)]] },

    { id: 'u11', t: 'بيتي · My home', topic: 'Home',
      v: ['Home', `
بيت | noun | house, home | بيتي كبير. | | bēt | My house is big.
شقة | noun | flat, apartment | ساكن في شقة. | | shaʾʾa | I live in a flat.
أوضة | noun | room | عندي أوضة صغيرة. | | ōḍa | I have a small room.
أوضة النوم | noun | bedroom | أوضة النوم هنا. | | ōḍet en-nōm | The bedroom is here.
مطبخ | noun | kitchen | ماما في المطبخ. | | maṭbakh | Mum is in the kitchen.
حمام | noun | bathroom | الحمام فين؟ | | ḥammām | Where is the bathroom?
ترابيزة | noun | table | الكتاب على الترابيزة. | | ṭarabēza | The book is on the table.
ساكن / ساكنة | adjective | living (somewhere) | إنتي ساكنة فين؟ | | sākin / sakna | Where do you live?`],
      g: ['ساكن (I live); two nouns together', '<p>To say where you live, Egyptians use <b>ساكن</b> sākin (a man) / <b>ساكنة</b> sakna (a woman) / <b>ساكنين</b> saknīn (people): أنا <b>ساكن</b> في كوستاناي. · إنتي <b>ساكنة</b> فين؟</p><p>Two nouns side by side = “the … of …”: <b>أوضة النوم</b> ōḍet en-nōm (the bedroom) · <b>باب البيت</b> (the door of the house). A final <b>ة</b> on the first noun is said <b>-et / -it</b>.</p><p>Position: الكتاب <b>على</b> الترابيزة (on) · القطة <b>تحت</b> السرير (under) · الكرسي <b>جنب</b> الترابيزة (next to).</p>', [
        k.mc('Where do you live? (to a man) = …', ['إنت ساكن فين؟', 'إنت ساكنة فين؟', 'فين إنت ساكن فين؟'], 0),
        k.mc('the kitchen door = …', ['باب المطبخ', 'الباب المطبخ', 'مطبخ الباب'], 0),
        k.mc('The cat is under the bed. = القطة ___ السرير.', ['تحت', 'على', 'جنب'], 0),
        k.mc('أوضة النوم is said…', ['ōḍet en-nōm', 'el-ōḍa en-nōm', 'ōḍa nōm'], 0),
        k.tf('ترابيزة means “table”.', true),
        k.ord('أنا ساكن في شقة')]],
      r: ['My flat', 'أنا ساكنة في شقة في وسط البلد. الشقة مش كبيرة: فيها أوضتين ومطبخ وحمام. أوضة النوم صغيرة بس فيها شباك كبير. في الصالة فيه كنبة وترابيزة وتليفزيون. أنا بحب بيتي أوي.\nAna sakna fi shaʾʾa fi wusṭ el-balad. Esh-shaʾʾa mish kibīra: fīha ōḍtēn w-maṭbakh w-ḥammām. Ōḍet en-nōm ṣughayyara bass fīha shibbāk kibīr. Fi ṣ-ṣāla fī kanaba w-ṭarabēza w-tilifizyōn. Ana baḥibb bēti awi.\n\n(وسط البلد = downtown · أوضتين = two rooms · بس = but · شباك = window · الصالة = living room · كنبة = sofa)', [
        k.mc('Where is the flat?', ['downtown', 'far from the city', 'near the sea'], 0), k.mc('How many rooms?', ['2', '3', '1'], 0), k.tf('The bedroom is big.', false)]] },

    { id: 'u12', t: 'رايح فين؟ · Getting around', topic: 'Transport',
      v: ['Transport', `
رايح / رايحة | adjective | going (m / f) | رايح الشغل. | | rāyiḥ / rayḥa | I'm going to work.
عربية | noun | car | بروح الشغل بالعربية. | | ʿarabiyya | I go to work by car.
مترو | noun | metro | المترو سريع. | | metro | The metro is fast.
قطر | noun | train | بسافر بالقطر. | | ʾaṭr | I travel by train.
طيارة | noun | plane | الطيارة الساعة خمسة. | | ṭayyāra | The plane is at five.
ماشي | adjective | walking; OK! | أنا ماشي. | | māshi | I'm walking. / OK!
إزاي | question word | how | بتروح الشغل إزاي؟ | | izzāy | How do you get to work?
بروح | verb | I go (usually) | بروح الجامعة كل يوم. | | barūḥ | I go to university every day.`],
      g: ['رايح (going) and بالـ (by)', '<p>For “going” right now Egyptians use <b>رايح</b> rāyiḥ (a man) / <b>رايحة</b> rayḥa (a woman) / <b>رايحين</b> rayḥīn (people). No word for “to” is needed: <b>رايح</b> السوق. I’m going to the market. · <b>رايحة</b> فين؟ Where are you going?</p><p>For habits use the b-present: <b>بروح</b> barūḥ (I go) · <b>بتروح</b> bitrūḥ (you go) · <b>بيروح</b> biyrūḥ (he goes).</p><p>By (transport) = <b>بالـ bi-</b>: <b>بالعربية</b> bi-l-ʿarabiyya (by car) · <b>بالمترو</b> · <b>بالأوتوبيس</b>. On foot = <b>مشي</b> mashy.</p><p><b>إزاي</b> izzāy (how) goes at the end: بتروح الشغل <b>إزاي</b>؟</p>', [
        k.mc('She is going to the market. = هي ___ السوق.', ['رايحة', 'رايح', 'بروح'], 0),
        k.mc('by metro = …', ['بالمترو', 'في المترو رايح', 'المترو بـ'], 0),
        k.mc('How do you get to work? = بتروح الشغل ___؟', ['إزاي', 'فين', 'إمتى'], 0),
        k.mc('I go to university every day. = ___ الجامعة كل يوم.', ['بروح', 'رايح', 'روحت'], 0),
        k.tf('ماشي can mean “OK”.', true),
        k.ord('أنا رايح الشغل بالمترو')]],
      r: ['Going to work', 'أنا اسمي ليلى. ساكنة في مصر الجديدة وبشتغل في مكتب في وسط البلد. كل يوم بروح الشغل بالمترو عشان هو سريع ورخيص. جوزي بيروح بالعربية، بس فيه زحمة جامدة. في الصيف بنسافر إسكندرية بالقطر.\nAna ismi Lēla. Sakna fi Maṣr eg-Gidīda w-bashtaghal fi maktab fi wusṭ el-balad. Kull yōm barūḥ esh-shughl bi-l-metro ʿashān huwwa sarīʿ w-rikhīṣ. Gōzi biyrūḥ bi-l-ʿarabiyya, bass fī zaḥma gamda. Fi ṣ-ṣēf binsāfir Iskandariyya bi-l-ʾaṭr.\n\n(بشتغل = I work · عشان = because · جوزي = my husband · زحمة جامدة = heavy traffic · بنسافر = we travel)', [
        k.mc('How does Layla go to work?', ['by metro', 'by car', 'on foot'], 0), k.mc('What is the problem with the car?', ['heavy traffic', 'it is expensive', 'it is old'], 0), k.mc('How do they travel to Alexandria?', ['by train', 'by plane', 'by car'], 0)]] },

    { id: 'u13', t: 'الجو · The weather', topic: 'Weather',
      v: ['Weather', `
الجو | noun | the weather | الجو حلو النهارده. | | eg-gaww | The weather is nice today.
حر | noun / adjective | heat; hot | الجو حر أوي. | | ḥarr | It's very hot.
برد | noun / adjective | cold | الجو برد. | | bard | It's cold.
مطر | noun | rain | فيه مطر. | | maṭar | It's raining.
شمس | noun | sun | الشمس جامدة. | | shams | The sun is strong.
الشتا | noun | winter | الشتا في مصر لطيف. | | esh-shita | Winter in Egypt is mild.
الصيف | noun | summer | الصيف حر. | | eṣ-ṣēf | Summer is hot.
أوي | adverb | very | حلو أوي | | awi | very nice`],
      g: ['الجو حر أوي', '<p>No verb is needed: <b>الجو حر.</b> eg-gaww ḥarr (It’s hot.) · <b>الجو برد.</b> (It’s cold.) · <b>الجو حلو.</b> (The weather is nice.)</p><p><b>أوي</b> awi (very) comes <b>after</b> the word: حر <b>أوي</b> · برد <b>أوي</b>. Also: <b>خالص</b> khāliṣ (at all): مفيش مطر <b>خالص</b>. (No rain at all.)</p><p>Rain: <b>فيه مطر</b> (there is rain) · <b>بتمطر</b> bitmaṭṭar (it’s raining).</p><p>Seasons: الربيع er-rabīʿ (spring) · الصيف eṣ-ṣēf · الخريف el-kharīf · الشتا esh-shita. In = <b>في</b>: <b>في</b> الشتا.</p>', [
        k.mc('It’s very hot. = الجو حر ___.', ['أوي', 'خالص', 'كتير جدا'], 0),
        k.mc('It’s raining. = …', ['بتمطر.', 'الجو مطر هو.', 'المطر حر.'], 0),
        k.mc('in winter = …', ['في الشتا', 'على الشتا', 'الشتا في'], 0),
        k.mc('The weather is nice. = الجو ___.', ['حلو', 'برد', 'حر أوي'], 0),
        k.tf('خالص can mean “at all”.', true),
        k.ord('الجو برد أوي النهارده')]],
      r: ['Kostanay and Aswan', 'آنا: أهلاً يا خالد! الجو عامل إيه في أسوان؟\nĀna: Ahlan ya Khālid! Eg-gaww ʿāmil ēh fi Aswān?\n\nخالد: حر أوي! الشمس جامدة، أربعين درجة. وعندكم؟\nKhālid: Ḥarr awi! Esh-shams gamda, arbaʿīn daraga. W-ʿandukum?\n\nآنا: هنا برد أوي، عشرين تحت الصفر، وفيه تلج.\nĀna: Hina bard awi, ʿishrīn taḥt eṣ-ṣifr, w-fī talg.\n\nخالد: يا ساتر! أنا مبحبش البرد خالص.\nKhālid: Ya sātir! Ana mabaḥibbish el-bard khāliṣ.\n\n(عامل إيه = how is it · درجة = degree · تلج = snow · يا ساتر = oh my God · مبحبش = I don’t like)', [
        k.mc('What is the weather like in Aswan?', ['very hot, 40°', 'cold', 'rainy'], 0), k.mc('What is the weather like in Kostanay?', ['very cold with snow', 'hot', 'rainy'], 0), k.tf('Khalid likes the cold.', false)]] },

    { id: 'u14', t: 'يومي · My day', topic: 'Daily routine',
      v: ['Daily routine', `
بصحى | verb | I wake up | بصحى الساعة ستة. | | baṣḥa | I wake up at six.
بفطر | verb | I have breakfast | بفطر في البيت. | | bafṭar | I have breakfast at home.
بشتغل | verb | I work | بشتغل في مستشفى. | | bashtaghal | I work in a hospital.
بتغدى | verb | I have lunch | بتغدى الساعة اتنين. | | batghadda | I have lunch at two.
برجع | verb | I come back | برجع البيت الساعة خمسة. | | barga | I come home at five.
بنام | verb | I sleep | بنام الساعة حداشر. | | banām | I go to bed at eleven.
كل يوم | phrase | every day | بذاكر عربي كل يوم. | | kull yōm | I study Arabic every day.
وبعدين | phrase | and then | بفطر وبعدين بروح الشغل. | | w-baʿdēn | I have breakfast and then I go to work.`],
      g: ['The b-present: all the persons', '<p><b>بشتغل</b> (to work, every day) in the present:</p><table><tr><td>أنا</td><td><b>ب</b>شتغل bashtaghal</td><td>إحنا</td><td><b>بن</b>شتغل binishtaghal</td></tr><tr><td>إنت</td><td><b>بت</b>شتغل bitishtaghal</td><td>إنتو</td><td><b>بت</b>شتغل<b>وا</b> bitishtaghalu</td></tr><tr><td>إنتي</td><td><b>بت</b>شتغل<b>ي</b> bitishtaghali</td><td>هما</td><td><b>بي</b>شتغل<b>وا</b> biyishtaghalu</td></tr><tr><td>هو</td><td><b>بي</b>شتغل biyishtaghal</td><td></td><td></td></tr><tr><td>هي</td><td><b>بت</b>شتغل bitishtaghal</td><td></td><td></td></tr></table><p>Order of the day: <b>الأول</b> el-awwil (first) · <b>وبعدين</b> w-baʿdēn (and then) · <b>بعد كده</b> baʿd kida (after that) · <b>في الآخر</b> fi l-ākhir (finally).</p><p>Not: <b>ما…ش</b>: <b>مب</b>شتغل<b>ش</b> يوم الجمعة. I don’t work on Friday.</p>', [
        k.mc('They work. = هما ___.', ['بيشتغلوا', 'بيشتغل', 'بنشتغل'], 0),
        k.mc('You (f) work. = إنتي ___.', ['بتشتغلي', 'بتشتغل', 'بيشتغل'], 0),
        k.mc('I don’t work on Friday. = ___ يوم الجمعة.', ['مبشتغلش', 'مش بشتغل لا', 'لا بشتغل'], 0),
        k.mc('and then = …', ['وبعدين', 'كل يوم', 'الأول'], 0),
        k.tf('بنشتغل means “we work”.', true),
        k.ord('بفطر وبعدين بروح الشغل')]],
      r: ['Omar’s day', 'أنا اسمي عمر وأنا ممرض. كل يوم بصحى الساعة ستة. الأول بصلي، وبعدين بفطر عيش وجبنة وشاي. بروح المستشفى بالأوتوبيس وبشتغل من تمانية لتلاتة. بعد الشغل بروح الجيم. بتعشى مع عيلتي وبنام الساعة حداشر.\nAna ismi ʿOmar w-ana mumarriḍ. Kull yōm baṣḥa s-sāʿa sitta. El-awwil baṣalli, w-baʿdēn bafṭar ʿēsh w-gibna w-shāy. Barūḥ el-mustashfa bi-l-otobīs w-bashtaghal min tamanya li-talāta. Baʿd esh-shughl barūḥ eg-gym. Batʿashsha maʿa ʿelti w-banām es-sāʿa ḥidāshar.\n\n(ممرض = nurse · بصلي = I pray · جبنة = cheese · الجيم = the gym · بتعشى = I have dinner)', [
        k.mc('What is Omar’s job?', ['nurse', 'doctor', 'teacher'], 0), k.mc('What does he do after work?', ['goes to the gym', 'goes to bed', 'studies'], 0), k.tf('He goes to bed at ten.', false)]] },

    { id: 'u15', t: 'بتحب إيه؟ · Free time', topic: 'Hobbies',
      v: ['Free time', `
بحب | verb | I like, I love | بحب القراية. | | baḥibb | I like reading.
القراية | noun | reading | القراية مفيدة. | | el-ʾirāya | Reading is useful.
الرياضة | noun | sport | بلعب رياضة. | | er-riyāḍa | I do sport.
الكورة | noun | football | بتحب الكورة؟ | | el-kōra | Do you like football?
السينما | noun | cinema | نروح السينما؟ | | es-sinima | Shall we go to the cinema?
المزيكا | noun | music | بسمع مزيكا. | | el-mazzīka | I listen to music.
كمان | adverb | also, too | وأنا كمان! | | kamān | Me too!
بلعب | verb | I play | بلعب كورة يوم الجمعة. | | balʿab | I play football on Fridays.`],
      g: ['بحب; not: مبحبش', '<p><b>بحب</b> baḥibb (I like) + noun or verb: بحب <b>المزيكا</b>. · بحب <b>أقرا</b>. (I like to read.)</p><p>Other people: <b>بتحب</b> bitḥibb (you, m) · <b>بتحبي</b> bitḥibbi (you, f) · <b>بيحب</b> biyḥibb (he) · <b>بتحب</b> (she) · <b>بنحب</b> binḥibb (we).</p><p>Not like: <b>مبحبش</b> mabaḥibbish (I don’t like) · <b>مبيحبش</b> mabiyḥibbish (he doesn’t like).</p><p>Agreeing: <b>وأنا كمان</b> w-ana kamān (me too) · <b>ولا أنا</b> wala ana (me neither).</p><p>A lot: بحبها <b>أوي</b>.</p>', [
        k.mc('I don’t like football. = ___ الكورة.', ['مبحبش', 'مش بحب لا', 'لا بحب'], 0),
        k.mc('— بحب السينما. — Me too. = …', ['وأنا كمان.', 'ولا أنا.', 'مبحبش.'], 0),
        k.mc('Do you (f) like music? = ___ المزيكا؟', ['بتحبي', 'بتحب', 'بحب'], 0),
        k.mc('He plays football. = ___ كورة.', ['بيلعب', 'بلعب', 'بنلعب'], 0),
        k.tf('المزيكا means “music” in Egyptian.', true),
        k.ord('بحب المزيكا أوي')]],
      r: ['Free time', 'كريم: بتحبي تعملي إيه في وقت الفراغ؟\nKarīm: Bitḥibbi tiʿmili ēh fi waʾt el-farāgh?\n\nسارة: بحب القراية والمزيكا. وإنت؟\nSāra: Baḥibb el-ʾirāya w-el-mazzīka. W-inta?\n\nكريم: بحب الرياضة أوي. بلعب كورة يوم الجمعة.\nKarīm: Baḥibb er-riyāḍa awi. Balʿab kōra yōm eg-gumʿa.\n\nسارة: أنا مبحبش الكورة، بس بحب السينما.\nSāra: Ana mabaḥibbish el-kōra, bass baḥibb es-sinima.\n\nكريم: وأنا كمان! نروح السينما يوم السبت؟\nKarīm: W-ana kamān! Nirūḥ es-sinima yōm es-sabt?\n\n(تعملي = you (f) do · وقت الفراغ = free time · بس = but · نروح = shall we go)', [
        k.mc('What does Sara like?', ['reading and music', 'football', 'swimming'], 0), k.mc('When does Karim play football?', ['on Friday', 'on Saturday', 'every day'], 0), k.mc('What will they do on Saturday?', ['go to the cinema', 'play football', 'read'], 0)]] },

    { id: 'u16', t: 'تقدر؟ · Can you?', topic: 'Ability',
      v: ['Abilities', `
أقدر | verb | I can | أقدر أعوم. | | aʾdar | I can swim.
أعرف | verb | I know (how) | أعرف أطبخ. | | aʿraf | I know how to cook.
بتكلم | verb | I speak | بتكلم عربي شوية. | | batkallim | I speak a little Arabic.
أعوم | verb | (to) swim | مقدرش أعوم. | | aʿūm | I can't swim.
أطبخ | verb | (to) cook | ماما بتطبخ كويس. | | aṭbukh | Mum cooks well.
فاهم / فاهمة | adjective | understanding (m / f) | مش فاهم. | | fāhim / fahma | I don't understand.
شوية | adverb | a little | فاهم شوية. | | shwayya | I understand a little.
أحسن | adjective | better, best | بتتكلم عربي أحسن مني! | | aḥsan | You speak Arabic better than me!`],
      g: ['أقدر + verb; فاهم / مش فاهم', '<p><b>أقدر</b> aʾdar + verb (no word between) = I can: <b>أقدر أعوم</b>. I can swim. · <b>تقدر</b> تساعدني؟ Can you help me? (to a man) · <b>تقدري</b>…؟ (to a woman)</p><p>Not: <b>مقدرش</b> maʾdarsh: <b>مقدرش</b> آجي النهارده. I can’t come today.</p><p><b>أعرف</b> aʿraf + verb = I know how to: أعرف أطبخ. · Not know: <b>معرفش</b> maʿrafsh (I don’t know).</p><p>Understand: <b>فاهم</b> (m) / <b>فاهمة</b> (f): أنا <b>مش فاهم</b>. I don’t understand. · <b>ممكن</b> تقول تاني؟ Can you say it again? · <b>بالراحة</b> لو سمحت. Slowly, please.</p>', [
        k.mc('I can swim. = ___ أعوم.', ['أقدر', 'أقدر أن', 'بقدر لا'], 0),
        k.mc('I can’t come today. = ___ آجي النهارده.', ['مقدرش', 'مش أقدر لا', 'لا أقدر مش'], 0),
        k.mc('I don’t know. = …', ['معرفش.', 'مش أعرف لا.', 'لا عرف.'], 0),
        k.mc('I don’t understand. (a woman) = أنا ___.', ['مش فاهمة', 'مش فاهم', 'مفهمش لا'], 0),
        k.tf('بالراحة means “slowly”.', true),
        k.ord('بتكلم عربي شوية')]],
      r: ['A job interview', 'المدير: بتتكلم عربي؟\nEl-mudīr: Bititkallim ʿarabi?\n\nرسلان: أيوه، بتكلم عربي شوية، وبتكلم إنجليزي كويس.\nRuslān: Aywa, batkallim ʿarabi shwayya, w-batkallim ingilīzi kwayyis.\n\nالمدير: تعرف تستعمل الكمبيوتر؟\nEl-mudīr: Tiʿraf tistaʿmil el-kombyūtar?\n\nرسلان: أيوه، أعرف.\nRuslān: Aywa, aʿraf.\n\nالمدير: تقدر تبدأ يوم الحد؟\nEl-mudīr: Tiʾdar tibdaʾ yōm el-ḥadd?\n\nرسلان: أيوه، أقدر.\nRuslān: Aywa, aʾdar.\n\n(المدير = the manager · تستعمل = use · تبدأ = start)', [
        k.mc('How well does Ruslan speak English?', ['well', 'a little', 'not at all'], 0), k.tf('Ruslan can use a computer.', true), k.mc('When can he start?', ['Sunday', 'Friday', 'tomorrow'], 0)]] },

    { id: 'u17', t: 'هكلمك · I’ll call you', topic: 'Phone',
      v: ['Phone and friends', `
أبعتلك | verb | (to) send you | هبعتلك العنوان. | | abʿatlak | I'll send you the address.
رقم | noun | number | رقمي زيرو واحد… | | raʾam | My number is zero one…
رسالة | noun | message | بعتلك رسالة. | | risāla | I sent you a message.
صاحب / صاحبة | noun | friend (m / f) | ده صاحبي. | | ṣāḥib / ṣaḥba | He's my friend.
أكلمك | verb | (to) call you | هكلمك بكرة. | | akallimak | I'll call you tomorrow.
ألو | greeting | hello (on the phone) | ألو، مين معايا؟ | | alō | Hello, who's this?
ح / هـ | particle | will (future) | هروح بكرة. | | ḥa- / ha- | I'll go tomorrow.
تمام | word | fine, OK, perfect | تمام، نتقابل الساعة تمانية. | | tamām | OK, we'll meet at eight.`],
      g: ['The future: ح / هـ + verb', '<p>Put <b>ح ḥa-</b> or <b>هـ ha-</b> before the verb (without b-) for the future:</p><ul><li><b>ه</b>كلمك بكرة. hakallimak bukra. I’ll call you tomorrow.</li><li><b>ه</b>نروح السينما. hanrūḥ es-sinima. We’ll go to the cinema.</li><li>إنت <b>هت</b>عمل إيه؟ What will you do?</li></ul><p>Not: <b>مش</b> + future: <b>مش هروح</b>. I won’t go.</p><p>On the phone: <b>ألو؟</b> · <b>مين معايا؟</b> mīn maʿāya? (Who’s this?) · <b>… موجود؟</b> (Is … there?) · <b>سلام</b> salām (bye).</p><p>Egyptian phone numbers start with <b>01</b>: zīro wāḥid…</p>', [
        k.mc('I’ll call you tomorrow. = ___ بكرة.', ['هكلمك', 'بكلمك', 'كلمتك'], 0),
        k.mc('I won’t go. = …', ['مش هروح.', 'مهروحش لا.', 'لا هروح.'], 0),
        k.mc('What will you do? = إنت ___ إيه؟', ['هتعمل', 'بتعمل', 'عملت'], 0),
        k.mc('Who’s this? (on the phone) = …', ['مين معايا؟', 'إنت مين فين؟', 'ده إيه؟'], 0),
        k.tf('تمام means “OK”.', true),
        k.ord('هكلمك بكرة الصبح')]],
      r: ['On the phone', 'ليلى: ألو؟\nLēla: Alō?\n\nيوسف: ألو، أهلاً. سارة موجودة؟\nYūsef: Alō, ahlan. Sāra mawgūda?\n\nليلى: لا، هي في الجامعة. مين معايا؟\nLēla: La, hiyya fi l-gamʿa. Mīn maʿāya?\n\nيوسف: أنا يوسف، صاحبها. إحنا هنروح السينما يوم الخميس.\nYūsef: Ana Yūsef, ṣaḥbaha. Iḥna hanrūḥ es-sinima yōm el-khamīs.\n\nليلى: تمام، هقولها. رقمك كام؟\nLēla: Tamām, haʾulha. Raʾamak kām?\n\n(موجودة = here, at home · هقولها = I’ll tell her)', [
        k.mc('Where is Sara?', ['at the university', 'at home', 'at the cinema'], 0), k.mc('Who is Yusef?', ['Sara’s friend', 'Sara’s brother', 'the teacher'], 0), k.tf('They will go to the cinema on Thursday.', true)]] },

    { id: 'u18', t: 'امبارح عملت إيه؟ · Yesterday', topic: 'Past',
      v: ['Things you did', `
روحت | verb | I went | روحت السوق امبارح. | | ruḥt | I went to the market yesterday.
كلت | verb | I ate | كلت في مطعم. | | kalt | I ate at a restaurant.
شفت | verb | I saw, watched | شفت فيلم حلو. | | shuft | I saw a good film.
زرت | verb | I visited | زرت تيتة. | | zurt | I visited Grandma.
كتبت | verb | I wrote | كتبت رسالة. | | katabt | I wrote a message.
ذاكرت | verb | I studied | ذاكرت ساعتين. | | zākirt | I studied for two hours.
اللي فات | phrase | last (week, month) | الأسبوع اللي فات | | elli fāt | last week
عملت | verb | I did; you did | عملت إيه امبارح؟ | | ʿamalt | What did you do yesterday?`],
      g: ['The past in Egyptian', '<p>The past adds endings to the basic verb (katab = he wrote):</p><table><tr><td>أنا</td><td>كتب<b>ت</b> katabt</td><td>إحنا</td><td>كتب<b>نا</b> katabna</td></tr><tr><td>إنت</td><td>كتب<b>ت</b> katabt</td><td>إنتو</td><td>كتب<b>تو</b> katabtu</td></tr><tr><td>إنتي</td><td>كتب<b>تي</b> katabti</td><td>هما</td><td>كتب<b>وا</b> katabu</td></tr><tr><td>هو</td><td>كتب katab</td><td></td><td></td></tr><tr><td>هي</td><td>كتب<b>ت</b> katabit</td><td></td><td></td></tr></table><p>Verbs like راح (went) and شاف (saw) shorten their vowel: <b>روحت</b> ruḥt · <b>شفت</b> shuft · <b>زرت</b> zurt.</p><p>Not: <b>ما…ش</b> around the verb: <b>مروحتش</b> maruḥtish (I didn’t go) · <b>ماكلتش</b> makaltish (I didn’t eat).</p>', [
        k.mc('I went. = …', ['روحت', 'بروح', 'هروح'], 0),
        k.mc('She wrote. = هي ___.', ['كتبت', 'كتب', 'كتبتي'], 0),
        k.mc('I didn’t go. = …', ['مروحتش', 'مش روحت لا', 'لا روحت'], 0),
        k.mc('What did you do yesterday? = ___ إيه امبارح؟', ['عملت', 'بتعمل', 'هتعمل'], 0),
        k.tf('“الأسبوع اللي فات” means “last week”.', true),
        k.ord('زرت تيتة يوم الجمعة')]],
      r: ['The weekend', 'خالد: عملتي إيه يوم الجمعة يا مريم؟\nKhālid: ʿAmalti ēh yōm eg-gumʿa ya Maryam?\n\nمريم: زرت تيتة واتغدينا سوا. وبالليل شفت فيلم. وإنت؟\nMaryam: Zurt tēta w-itghaddēna sawa. W-bi-l-lēl shuft film. W-inta?\n\nخالد: أنا ذاكرت للامتحان. مخرجتش من البيت خالص!\nKhālid: Ana zākirt li-l-imtiḥān. Makharagtish min el-bēt khāliṣ!\n\n(تيتة = Grandma · اتغدينا = we had lunch · سوا = together · مخرجتش = I didn’t go out)', [
        k.mc('What did Maryam do on Friday?', ['visited her grandmother', 'studied', 'worked'], 0), k.mc('What did Khalid do?', ['studied for an exam', 'watched a film', 'visited family'], 0), k.tf('Khalid went out on Friday.', false)]] },

    { id: 'u19', t: 'في المطعم · At the restaurant', topic: 'Review',
      v: ['At the restaurant', `
مطعم | noun | restaurant | المطعم ده مشهور. | | maṭʿam | This restaurant is famous.
جرسون | noun | waiter | يا جرسون، لو سمحت! | | garsōn | Excuse me, waiter!
المنيو | noun | the menu | المنيو لو سمحت. | | el-menyu | The menu, please.
الحساب | noun | the bill | الحساب لو سمحت. | | el-ḥisāb | The bill, please.
طبق | noun | dish, plate | ده طبقي المفضل. | | ṭabaʾ | This is my favourite dish.
حلو | adjective | nice; sweet; tasty | الأكل حلو أوي. | | ḥilw | The food is really good.
جعان / جعانة | adjective | hungry (m / f) | أنا جعان أوي. | | gaʿān / gaʿāna | I'm very hungry.
كشري | noun | koshari (rice, lentils and pasta) | الكشري أكلة مصرية. | | koshari | Koshari is an Egyptian dish.`],
      g: ['Review: what you can say now', '<table><tr><th>You can…</th><th>Egyptian Arabic</th></tr><tr><td>greet</td><td><b>إزيك؟</b> — <b>كويس</b>، الحمد لله.</td></tr><tr><td>say who you are</td><td><b>اسمي</b> آنا. <b>أنا من</b> كازاخستان.</td></tr><tr><td>ask questions</td><td>اسمك <b>إيه</b>؟ البنك <b>فين</b>؟ الدرس <b>إمتى</b>؟</td></tr><tr><td>say what you have</td><td><b>عندي</b> أخ. <b>معنديش</b> عربية.</td></tr><tr><td>say what you want</td><td><b>عايز</b> شاي، لو سمحت.</td></tr><tr><td>talk about your day</td><td><b>ب</b>صحى الساعة ستة <b>وبعدين</b> <b>ب</b>فطر.</td></tr><tr><td>say what you like and can do</td><td><b>بحب</b> المزيكا. <b>أقدر</b> أعوم.</td></tr><tr><td>talk about the future</td><td><b>ه</b>كلمك بكرة.</td></tr><tr><td>talk about the past</td><td><b>روحت</b> السوق. <b>مروحتش</b>.</td></tr></table><p>In a restaurant: <b>عايز…</b> · <b>لو سمحت</b> · <b>الحساب لو سمحت.</b></p><p>This is the end of Egyptian Arabic A1. مبروك! mabrūk</p>', [
        k.mc('— إزيك؟ — …', ['كويس، الحمد لله.', 'مع السلامة.', 'العفو.'], 0),
        k.mc('Where is the bank? = …', ['البنك فين؟', 'فين فين البنك؟', 'البنك إمتى؟'], 0),
        k.mc('I want tea, please. = ___ شاي، لو سمحت.', ['عايز', 'بحب لا', 'هات أنا'], 0),
        k.mc('I’ll call you tomorrow. = ___ بكرة.', ['هكلمك', 'كلمتك', 'بكلمك امبارح'], 0),
        k.mc('The bill, please. = …', ['الحساب لو سمحت.', 'المنيو لو سمحت.', 'الطبق لو سمحت.'], 0),
        k.ord('عايز كشري لو سمحت')]],
      r: ['Dinner for two', 'الجرسون: أهلاً وسهلاً! اتفضلوا.\nEg-garsōn: Ahlan wa-sahlan! Itfaḍḍalu.\n\nأحمد: شكراً. المنيو لو سمحت.\nAḥmad: Shukran. El-menyu law samaḥt.\n\nالجرسون: تحبوا تاكلوا إيه؟\nEg-garsōn: Tiḥibbu tākulu ēh?\n\nأحمد: أنا عايز فراخ بالرز وسلطة.\nAḥmad: Ana ʿāyiz firākh bi-r-ruzz w-salaṭa.\n\nسارة: وأنا عايزة سمك. وإزازة مية كبيرة.\nSāra: W-ana ʿayza samak. W-izāzit mayya kbīra.\n\n…\n\nأحمد: الأكل حلو أوي! الحساب لو سمحت.\nAḥmad: El-akl ḥilw awi! El-ḥisāb law samaḥt.\n\n(اتفضلوا = please come in · فراخ = chicken · رز = rice · سمك = fish · إزازة = bottle)', [
        k.mc('What does Ahmad eat?', ['chicken with rice and a salad', 'fish', 'koshari'], 0), k.mc('What do they drink?', ['a big bottle of water', 'tea', 'juice'], 0), k.tf('They liked the food.', true)]] }
  ]);
  IFX.order('ar-eg-a1', ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19']);
})();
