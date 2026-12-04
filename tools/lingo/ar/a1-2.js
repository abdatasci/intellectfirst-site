(function () {
  var k = IFX.k;
  IFX.make('ar-a1', [
    { id: 'u10', t: 'المَدينة · In town', topic: 'Places',
      v: ['Places in town', `
مَدينة | noun | city | كوستاناي مدينة جميلة. | | madīna | Kostanay is a beautiful city.
شارِع | noun | street | أسكن في هذا الشارع. | | shāriʿ | I live on this street.
صَيْدَلِيّة | noun | pharmacy | هل هناك صيدلية قريبة؟ | | ṣaydaliyya | Is there a pharmacy nearby?
مُسْتَشْفى | noun | hospital | المستشفى بعيد. | | mustashfā | The hospital is far.
فُنْدُق | noun | hotel | الفندق في وسط المدينة. | | funduq | The hotel is in the city centre.
قَريب | adjective | near | البنك قريب من هنا. | | qarīb | The bank is near here.
بَعيد | adjective | far | المطار بعيد. | | baʿīd | The airport is far.
هُناك | adverb | there; there is | هناك مطعم جيد. | | hunāka | There is a good restaurant.`],
      g: ['Where is…? هناك (there is); في, أمام, بجانب', '<p><b>أين</b> البنك؟ Where is the bank? — البنك <b>في</b> شارع السلام. The bank is on Salam Street.</p><p><b>هناك</b> hunāka = there is / there are: <b>هناك</b> صيدلية قريبة. There is a pharmacy nearby. Question: <b>هل هناك</b> بنك هنا؟</p><p>Place words:</p><ul><li><b>في</b> fī in · <b>على</b> ʿalā on · <b>أمام</b> amāma in front of · <b>وراء</b> warāʾa behind · <b>بجانب</b> bi-jānib next to · <b>بين</b> bayna between</li></ul><p><b>قريب من</b> = near (to) · <b>بعيد عن</b> = far from: البيت قريب <b>من</b> المدرسة.</p>', [
        k.mc('Where is the hotel? = ___ الفندق؟', ['أين', 'متى', 'كم'], 0),
        k.mc('There is a pharmacy here. = ___ صيدلية هنا.', ['هناك', 'هنا', 'في'], 0),
        k.mc('next to the bank = ___ البنك', ['بجانب', 'بعيد', 'قريب'], 0),
        k.mc('near the school = قريب ___ المدرسة', ['من', 'عن', 'على'], 0),
        k.tf('بعيد means “far”.', true),
        k.ord('المستشفى بجانب الفندق')]],
      r: ['Asking the way', 'آنا: عفواً، هل هناك صيدلية قريبة؟\nĀnā: ʿAfwan, hal hunāka ṣaydaliyya qarība?\n\nرجل: نعم، في شارع النصر.\nRajul: Naʿam, fī shāriʿ an-Naṣr.\n\nآنا: هل هي بعيدة؟\nĀnā: Hal hiya baʿīda?\n\nرجل: لا، قريبة جداً. هي بجانب البنك، أمام الفندق.\nRajul: Lā, qarība jiddan. Hiya bi-jānib al-bank, amāma l-funduq.\n\nآنا: شكراً جزيلاً.\nĀnā: Shukran jazīlan.\n\n(رجل = a man · جداً = very)', [
        k.mc('What is Anna looking for?', ['a pharmacy', 'a bank', 'a hotel'], 0), k.mc('Where is it?', ['next to the bank, opposite the hotel', 'behind the hotel', 'far away'], 0), k.tf('It is far.', false)]] },

    { id: 'u11', t: 'بَيْتي · My home', topic: 'Home',
      v: ['Home', `
بَيْت | noun | house, home | بيتي كبير. | | bayt | My house is big.
شَقّة | noun | flat, apartment | أسكن في شقة. | | shaqqa | I live in a flat.
غُرْفة | noun | room | عندي غرفة صغيرة. | | ghurfa | I have a small room.
غُرْفة النَّوْم | noun | bedroom | غرفة النوم هنا. | | ghurfat an-nawm | The bedroom is here.
مَطْبَخ | noun | kitchen | أمي في المطبخ. | | maṭbakh | My mother is in the kitchen.
حَمّام | noun | bathroom | أين الحمام؟ | | ḥammām | Where is the bathroom?
طاوِلة | noun | table | الكتاب على الطاولة. | | ṭāwila | The book is on the table.
سَكَنَ - يَسْكُن | verb | to live (somewhere) | أين تسكن؟ | | sakana – yaskun | Where do you live?`],
      g: ['Two nouns together: غرفة النوم (the iḍāfa)', '<p>Arabic puts two nouns side by side to say “the … of …” (the <b>iḍāfa</b>):</p><ul><li>غرفة + النوم = <b>غرفةُ النوم</b> ghurfat an-nawm (the room of sleep = the bedroom)</li><li>باب البيت bāb al-bayt (the door of the house)</li><li>كتاب أحمد kitāb Aḥmad (Ahmad’s book)</li></ul><p>Rules: only the <b>last</b> noun can have ال; a final <b>ة</b> on the first noun is said <b>-t</b>: غرف<b>ة</b> → ghurfa<b>t</b>.</p><p>Position: الكتاب <b>على</b> الطاولة (on) · القطة <b>تحت</b> السرير (under) · الكرسي <b>بجانب</b> الطاولة (next to).</p>', [
        k.mc('the kitchen door = …', ['باب المطبخ', 'الباب المطبخ', 'مطبخ الباب'], 0),
        k.mc('The cat is under the bed. = القطة ___ السرير.', ['تحت', 'على', 'في'], 0),
        k.mc('Where do you live? = أين ___؟', ['تسكن', 'أسكن', 'يسكن'], 0),
        k.mc('غرفة النوم is said…', ['ghurfat an-nawm', 'al-ghurfa al-nawm', 'ghurfa nawm'], 0),
        k.tf('In “باب البيت” only the second word has ال.', true),
        k.ord('الكتاب على الطاولة')]],
      r: ['My flat', 'أسكن في شقة في وسط المدينة. الشقة ليست كبيرة: فيها غرفتان، ومطبخ، وحمام. غرفة النوم صغيرة ولكن فيها نافذة كبيرة. في غرفة الجلوس كنبة وطاولة وتلفاز. أحب بيتي كثيراً.\nAskunu fī shaqqa fī wasaṭ al-madīna. Ash-shaqqa laysat kabīra: fīhā ghurfatān, wa-maṭbakh, wa-ḥammām. Ghurfat an-nawm ṣaghīra wa-lākin fīhā nāfidha kabīra. Fī ghurfat al-julūs kanaba wa-ṭāwila wa-tilfāz. Uḥibbu baytī kathīran.\n\n(ليست = is not (f) · فيها = in it, it has · لكن = but · نافذة = window · غرفة الجلوس = living room · كنبة = sofa)', [
        k.mc('Where is the flat?', ['in the city centre', 'far from the city', 'near the sea'], 0), k.mc('How many rooms are there?', ['2', '3', '1'], 0), k.tf('The bedroom is big.', false)]] },

    { id: 'u12', t: 'المُواصَلات · Getting around', topic: 'Transport',
      v: ['Transport', `
ذَهَبَ - يَذْهَب | verb | to go | أذهب إلى العمل. | | dhahaba – yadhhab | I go to work.
إلى | preposition | to | أذهب إلى المدرسة. | | ilā | I go to school.
سَيّارة | noun | car | أذهب بالسيارة. | | sayyāra | I go by car.
حافِلة | noun | bus | الحافلة بطيئة. | | ḥāfila | The bus is slow.
قِطار | noun | train | أسافر بالقطار. | | qiṭār | I travel by train.
طائِرة | noun | plane | الطائرة سريعة. | | ṭāʾira | The plane is fast.
مَشْياً | adverb | on foot | أذهب مشياً. | | mashyan | I go on foot.
كَيْف | question word | how | كيف تذهب إلى العمل؟ | | kayfa | How do you get to work?`],
      g: ['إلى (to) a place; بـ (by) transport', '<p><b>إلى</b> ilā = to (a place): أذهب <b>إلى</b> المدرسة. · <b>بـ bi-</b> = by (transport), joined to the word: <b>بال</b>سيارة bi-s-sayyāra (by car) · <b>بال</b>قطار (by train). On foot: <b>مشياً</b>.</p><p><b>كيف</b> تذهب إلى العمل؟ How do you get to work? — أذهب <b>بالحافلة</b>.</p><p>The present of ذهب: <b>أ</b>ذهب · <b>ت</b>ذهب (you, m) · <b>ت</b>ذهبين (you, f) · <b>ي</b>ذهب (he) · <b>ت</b>ذهب (she) · <b>ن</b>ذهب (we).</p><p>Taxi is <b>تاكسي</b> in everyday speech and <b>سيارة أجرة</b> sayyārat ujra in formal Arabic.</p>', [
        k.mc('by train = …', ['بالقطار', 'إلى القطار', 'في القطار'], 0),
        k.mc('We go to the airport. = ___ إلى المطار.', ['نذهب', 'تذهب', 'أذهب'], 0),
        k.mc('How do you get to school? = ___ تذهب إلى المدرسة؟', ['كيف', 'أين', 'متى'], 0),
        k.mc('on foot = …', ['مشياً', 'بالمشي', 'إلى مشي'], 0),
        k.tf('“سيارة أجرة” is a formal word for taxi.', true),
        k.ord('أذهب إلى العمل بالحافلة')]],
      r: ['Going to work', 'اسمي ليلى. أسكن في القاهرة وأعمل في مكتب في وسط المدينة. كل يوم أذهب إلى العمل بالمترو لأنه سريع ورخيص. زوجي يذهب بالسيارة، لكن هناك زحام كبير. في الصيف نسافر إلى الإسكندرية بالقطار.\nIsmī Laylā. Askunu fī l-Qāhira wa-aʿmalu fī maktab fī wasaṭ al-madīna. Kulla yawm adhhabu ilā l-ʿamal bi-l-mitrū li-annahu sarīʿ wa-rakhīṣ. Zawjī yadhhabu bi-s-sayyāra, lākin hunāka ziḥām kabīr. Fī ṣ-ṣayf nusāfiru ilā l-Iskandariyya bi-l-qiṭār.\n\n(مكتب = office · كل يوم = every day · لأنه = because it · زوجي = my husband · زحام = traffic · نسافر = we travel)', [
        k.mc('How does Layla go to work?', ['by metro', 'by car', 'on foot'], 0), k.mc('What is the problem with the car?', ['the traffic', 'the price', 'it is old'], 0), k.mc('How do they go to Alexandria?', ['by train', 'by plane', 'by bus'], 0)]] },

    { id: 'u13', t: 'الطَّقْس · The weather', topic: 'Weather',
      v: ['Weather', `
الطَّقْس | noun | the weather | كيف الطقس اليوم؟ | | aṭ-ṭaqs | What is the weather like today?
حارّ | adjective | hot | الصيف حارّ. | | ḥārr | Summer is hot.
بارِد | adjective | cold | اليوم بارد جداً. | | bārid | It is very cold today.
مَطَر | noun | rain | هناك مطر اليوم. | | maṭar | It is raining today.
ثَلْج | noun | snow | في الشتاء ثلج. | | thalj | There is snow in winter.
شَمْس | noun | sun | الشمس جميلة. | | shams | The sun is lovely.
الشِّتاء | noun | winter | الشتاء في كوستاناي طويل. | | ash-shitāʾ | Winter in Kostanay is long.
الصَّيْف | noun | summer | أحب الصيف. | | aṣ-ṣayf | I love summer.`],
      g: ['Weather sentences; جداً (very)', '<p>No verb is needed: <b>الجو حارّ.</b> al-jaww ḥārr (The weather is hot.) · <b>اليوم بارد.</b> (It is cold today.)</p><p><b>جداً</b> jiddan (very) comes <b>after</b> the adjective: بارد <b>جداً</b> very cold.</p><p>Rain and snow: <b>هناك</b> مطر / ثلج (there is rain / snow) · <b>تمطر</b> tumṭir (it is raining) · <b>تثلج</b> tuthlij (it is snowing).</p><p>Seasons: الربيع spring · الصيف summer · الخريف autumn · الشتاء winter. In = <b>في</b>: <b>في</b> الشتاء.</p>', [
        k.mc('very hot = …', ['حارّ جداً', 'جداً حارّ', 'حارّة جداً حارّ'], 0),
        k.mc('It is raining. = …', ['تمطر.', 'هو مطر.', 'المطر حارّ.'], 0),
        k.mc('in winter = …', ['في الشتاء', 'على الشتاء', 'إلى الشتاء'], 0),
        k.mc('What is the weather like? = كيف ___؟', ['الطقس', 'الشمس', 'المطر'], 0),
        k.tf('ثلج means snow.', true),
        k.ord('الطقس بارد جداً اليوم')]],
      r: ['Kostanay and Dubai', 'آنا: مرحباً يا خالد! كيف الطقس في دبي؟\nĀnā: Marḥaban yā Khālid! Kayfa ṭ-ṭaqs fī Dubayy?\n\nخالد: الطقس حارّ والشمس قوية، ثلاثون درجة. وفي كوستاناي؟\nKhālid: Aṭ-ṭaqs ḥārr wa-sh-shams qawiyya, thalāthūna daraja. Wa-fī Kūstānāy?\n\nآنا: هنا بارد جداً، عشرون تحت الصفر، وهناك ثلج.\nĀnā: Hunā bārid jiddan, ʿishrūna taḥta ṣ-ṣifr, wa-hunāka thalj.\n\nخالد: أوه! أنا لا أحب البرد.\nKhālid: Ūh! Anā lā uḥibbu l-bard.\n\n(قوية = strong · درجة = degree · تحت الصفر = below zero · البرد = the cold)', [
        k.mc('What is the weather like in Dubai?', ['hot and sunny, 30°', 'cold, −20°', 'rainy'], 0), k.mc('What is the weather like in Kostanay?', ['very cold with snow', 'hot', 'rainy'], 0), k.tf('Khalid likes the cold.', false)]] },

    { id: 'u14', t: 'يَوْمي · My day', topic: 'Daily routine',
      v: ['Daily routine', `
اِسْتَيْقَظَ - يَسْتَيْقِظ | verb | to wake up | أستيقظ في السادسة. | | istayqaẓa – yastayqiẓ | I wake up at six.
فَطَرَ - يَفْطُر | verb | to have breakfast | أفطر في البيت. | | faṭara – yafṭur | I have breakfast at home.
عَمِلَ - يَعْمَل | verb | to work | أعمل في مستشفى. | | ʿamila – yaʿmal | I work in a hospital.
رَجَعَ - يَرْجِع | verb | to come back | أرجع إلى البيت في الخامسة. | | rajaʿa – yarjiʿ | I come home at five.
نامَ - يَنام | verb | to sleep | أنام في الحادية عشرة. | | nāma – yanām | I go to bed at eleven.
كُلَّ يَوْم | phrase | every day | أدرس العربية كل يوم. | | kulla yawm | I study Arabic every day.
عادةً | adverb | usually | عادةً أشرب الشاي. | | ʿādatan | I usually drink tea.
ثُمَّ | conjunction | then | أفطر ثم أذهب إلى العمل. | | thumma | I have breakfast, then I go to work.`],
      g: ['The present tense: all the persons', '<p><b>يعمل</b> yaʿmal (to work) in the present:</p><table><tr><td>أنا</td><td><b>أ</b>عمل aʿmal</td><td>نحن</td><td><b>ن</b>عمل naʿmal</td></tr><tr><td>أنتَ</td><td><b>ت</b>عمل taʿmal</td><td>أنتم</td><td><b>ت</b>عمل<b>ون</b> taʿmalūn</td></tr><tr><td>أنتِ</td><td><b>ت</b>عمل<b>ين</b> taʿmalīn</td><td>هم</td><td><b>ي</b>عمل<b>ون</b> yaʿmalūn</td></tr><tr><td>هو</td><td><b>ي</b>عمل yaʿmal</td><td></td><td></td></tr><tr><td>هي</td><td><b>ت</b>عمل taʿmal</td><td></td><td></td></tr></table><p>Order of the day: <b>أولاً</b> first · <b>ثم</b> then · <b>بعد ذلك</b> after that · <b>أخيراً</b> finally.</p><p>At what time? <b>في أي ساعة</b>…؟ — <b>في</b> السابعة.</p>', [
        k.mc('They work. = هم ___.', ['يعملون', 'يعمل', 'تعملون'], 0),
        k.mc('You (f) work. = أنتِ ___.', ['تعملين', 'تعمل', 'يعمل'], 0),
        k.mc('I wake up at six. = ___ في السادسة.', ['أستيقظ', 'يستيقظ', 'نستيقظ'], 0),
        k.mc('then = …', ['ثم', 'كل', 'عادةً'], 0),
        k.tf('نعمل means “we work”.', true),
        k.ord('أفطر ثم أذهب إلى العمل')]],
      r: ['Omar’s day', 'اسمي عمر وأنا ممرض. كل يوم أستيقظ في الساعة السادسة. أولاً أصلي، ثم أفطر خبزاً وجبناً وشاياً. أذهب إلى المستشفى بالحافلة وأعمل من الثامنة إلى الثالثة. بعد العمل أذهب إلى النادي الرياضي. أتعشى مع عائلتي وأنام في الحادية عشرة.\nIsmī ʿUmar wa-anā mumarriḍ. Kulla yawm astayqiẓu fī s-sāʿa s-sādisa. Awwalan uṣallī, thumma afṭuru khubzan wa-jubnan wa-shāyan. Adhhabu ilā l-mustashfā bi-l-ḥāfila wa-aʿmalu min ath-thāmina ilā th-thālitha. Baʿda l-ʿamal adhhabu ilā n-nādī r-riyāḍī. Ataʿashshā maʿa ʿāʾilatī wa-anāmu fī l-ḥādiya ʿashra.\n\n(ممرض = nurse · أصلي = I pray · جبن = cheese · النادي الرياضي = the gym · أتعشى = I have dinner)', [
        k.mc('What is Omar’s job?', ['nurse', 'doctor', 'teacher'], 0), k.mc('What does he do after work?', ['goes to the gym', 'goes to bed', 'studies'], 0), k.tf('He goes to bed at ten.', false)]] },

    { id: 'u15', t: 'الهِوايات · Free time', topic: 'Hobbies',
      v: ['Free time', `
أحَبَّ - يُحِبّ | verb | to like, to love | أحب القراءة. | | aḥabba – yuḥibb | I like reading.
القِراءة | noun | reading | القراءة مفيدة. | | al-qirāʾa | Reading is useful.
رِياضة | noun | sport | أمارس الرياضة. | | riyāḍa | I do sport.
كُرة القَدَم | noun | football | هل تحب كرة القدم؟ | | kurat al-qadam | Do you like football?
سينَما | noun | cinema | نذهب إلى السينما. | | sīnamā | We go to the cinema.
موسيقى | noun | music | أسمع الموسيقى. | | mūsīqā | I listen to music.
أيْضاً | adverb | also, too | أنا أيضاً. | | ayḍan | Me too.
لَعِبَ - يَلْعَب | verb | to play | يلعب كرة القدم. | | laʿiba – yalʿab | He plays football.`],
      g: ['أحب + a noun or a verb-noun', '<p><b>أحب</b> uḥibbu (I like) + noun: أحب <b>الموسيقى</b>. Activities are usually a <b>verb-noun</b> (maṣdar) with ال: أحب <b>القراءة</b> (I like reading) · أحب <b>السباحة</b> (swimming) · أحب <b>الطبخ</b> (cooking).</p><p>Or <b>أن</b> + verb: أحب <b>أن أقرأ</b>. (I like to read.)</p><p>Not: <b>لا</b> أحب كرة القدم. I don’t like football.</p><p>Agreeing: أنا <b>أيضاً</b> me too · ولا أنا <b>wa-lā anā</b> me neither.</p><p>Like a lot: أحب الموسيقى <b>كثيراً</b>.</p>', [
        k.mc('I like swimming. = أحب ___.', ['السباحة', 'سباحة أنا', 'أسبح أحب'], 0),
        k.mc('I don’t like football. = ___ أحب كرة القدم.', ['لا', 'ليس', 'ما هو'], 0),
        k.mc('— أحب السينما. — Me too. = …', ['أنا أيضاً.', 'ولا أنا.', 'لا أحب.'], 0),
        k.mc('He plays football. = ___ كرة القدم.', ['يلعب', 'ألعب', 'تلعب'], 0),
        k.tf('كثيراً after a verb means “a lot”.', true),
        k.ord('أحب الموسيقى كثيراً')]],
      r: ['Free time', 'كريم: ماذا تحبين أن تفعلي في وقت الفراغ؟\nKarīm: Mādhā tuḥibbīna an tafʿalī fī waqt al-farāgh?\n\nسارة: أحب القراءة والموسيقى. وأنت؟\nSāra: Uḥibbu l-qirāʾa wa-l-mūsīqā. Wa-anta?\n\nكريم: أحب الرياضة كثيراً. ألعب كرة القدم يوم الجمعة.\nKarīm: Uḥibbu r-riyāḍa kathīran. Alʿabu kurat al-qadam yawm al-jumuʿa.\n\nسارة: أنا لا أحب كرة القدم، لكني أحب السينما.\nSāra: Anā lā uḥibbu kurat al-qadam, lākinnī uḥibbu s-sīnamā.\n\nكريم: وأنا أيضاً! هل نذهب إلى السينما يوم السبت؟\nKarīm: Wa-anā ayḍan! Hal nadhhabu ilā s-sīnamā yawm as-sabt?\n\n(وقت الفراغ = free time · لكني = but I)', [
        k.mc('What does Sara like?', ['reading and music', 'football', 'swimming'], 0), k.mc('When does Karim play football?', ['on Friday', 'on Saturday', 'every day'], 0), k.mc('What will they do on Saturday?', ['go to the cinema', 'play football', 'read'], 0)]] },

    { id: 'u16', t: 'أسْتَطيع · I can', topic: 'Ability',
      v: ['Abilities', `
اِسْتَطاعَ - يَسْتَطيع | verb | can, to be able to | أستطيع أن أسبح. | | istaṭāʿa – yastaṭīʿ | I can swim.
عَرَفَ - يَعْرِف | verb | to know | لا أعرف. | | ʿarafa – yaʿrif | I don't know.
تَكَلَّمَ - يَتَكَلَّم | verb | to speak | أتكلم العربية قليلاً. | | takallama – yatakallam | I speak a little Arabic.
سَبَحَ - يَسْبَح | verb | to swim | هل تسبح؟ | | sabaḥa – yasbaḥ | Do you swim?
طَبَخَ - يَطْبُخ | verb | to cook | أمي تطبخ جيداً. | | ṭabakha – yaṭbukh | My mother cooks well.
فَهِمَ - يَفْهَم | verb | to understand | لا أفهم. | | fahima – yafham | I don't understand.
قَليلاً | adverb | a little | أفهم قليلاً. | | qalīlan | I understand a little.
جَيِّداً | adverb | well | تتكلم جيداً. | | jayyidan | You speak well.`],
      g: ['أستطيع أن + verb; لا أعرف', '<p><b>أستطيع أن</b> + present verb = I can…: أستطيع <b>أن</b> أسبح. (I can swim.) · هل تستطيع <b>أن</b> تساعدني؟ (Can you help me?)</p><p>Not: <b>لا</b> أستطيع أن آتي اليوم. (I can’t come today.)</p><p><b>أعرف</b> = I know (how to): أعرف السباحة. / أعرف <b>كيف</b> أطبخ. (I know how to cook.) · <b>لا أعرف</b> = I don’t know.</p><p>Useful in class: <b>لا أفهم.</b> I don’t understand. · <b>أعد من فضلك.</b> aʿid min faḍlik (Repeat, please.) · <b>ببطء من فضلك.</b> bi-buṭʾ (Slowly, please.)</p>', [
        k.mc('I can swim. = أستطيع ___ أسبح.', ['أن', 'إلى', 'في'], 0),
        k.mc('I can’t come today. = ___ أستطيع أن آتي اليوم.', ['لا', 'ليس', 'لن'], 0),
        k.mc('I don’t understand. = …', ['لا أفهم.', 'لا أعرف أن.', 'أفهم لا.'], 0),
        k.mc('He speaks Arabic well. = يتكلم العربية ___.', ['جيداً', 'قليل', 'جيد جيد'], 0),
        k.tf('أعرف can mean “I know how to”.', true),
        k.ord('أتكلم العربية قليلاً')]],
      r: ['A job advert', 'نبحث عن موظف يستطيع أن يتكلم العربية والإنجليزية.\n\nالمدير: هل تتكلم العربية؟\nAl-mudīr: Hal tatakallamu l-ʿarabiyya?\n\nرسلان: نعم، أتكلم العربية قليلاً، وأتكلم الإنجليزية جيداً.\nRuslān: Naʿam, atakallamu l-ʿarabiyya qalīlan, wa-atakallamu l-injilīziyya jayyidan.\n\nالمدير: هل تعرف أن تستعمل الكمبيوتر؟\nAl-mudīr: Hal taʿrifu an tastaʿmila l-kumbyūtar?\n\nرسلان: نعم، أعرف.\nRuslān: Naʿam, aʿrif.\n\nالمدير: هل تستطيع أن تبدأ يوم الأحد؟\nAl-mudīr: Hal tastaṭīʿu an tabdaʾa yawm al-aḥad?\n\n(نبحث عن = we are looking for · موظف = employee · المدير = the manager · تستعمل = use · تبدأ = start)', [
        k.mc('What languages does the job need?', ['Arabic and English', 'Russian and Arabic', 'only English'], 0), k.mc('How well does Ruslan speak English?', ['well', 'a little', 'not at all'], 0), k.tf('Ruslan can use a computer.', true)]] },

    { id: 'u17', t: 'الهاتِف · On the phone', topic: 'Phone',
      v: ['Phone and friends', `
هاتِف | noun | telephone | ما رقم هاتفك؟ | | hātif | What is your phone number?
جَوّال | noun | mobile phone | جوالي جديد. | | jawwāl | My mobile is new.
رَقْم | noun | number | رقمي سبعة، سبعة، صفر… | | raqm | My number is 7, 7, 0…
رِسالة | noun | message, letter | أرسلت لك رسالة. | | risāla | I sent you a message.
صَديق / صَديقة | noun | friend (m / f) | هو صديقي. | | ṣadīq / ṣadīqa | He is my friend.
اِتَّصَلَ بـ - يَتَّصِل بـ | verb | to call (someone) | سأتصل بك غداً. | | ittaṣala bi – yattaṣil bi | I will call you tomorrow.
ألو | greeting | hello (on the phone) | ألو، من يتكلم؟ | | alū | Hello, who is speaking?
سَـ / سَوْفَ | particle | will (future) | سوف أسافر غداً. | | sa- / sawfa | I will travel tomorrow.`],
      g: ['The future: سـ / سوف + present verb', '<p>Put <b>سـ sa-</b> (joined) or <b>سوف sawfa</b> before the present verb to talk about the future:</p><ul><li><b>سـ</b>أتصل بك غداً. sa-attaṣilu bika ghadan. I will call you tomorrow.</li><li><b>سوف</b> نسافر في الصيف. We will travel in the summer.</li></ul><p>Will not: <b>لن</b> lan + verb: <b>لن</b> أذهب. I will not go.</p><p><b>اتصل بـ</b> = to call someone (with bi-): أتصل <b>بـ</b>أمي · أتصل <b>بك</b> (you, m) / <b>بكِ</b> (you, f).</p><p>Phone: <b>ألو؟</b> Hello? · <b>من يتكلم؟</b> Who is speaking? · <b>هل … موجود؟</b> Is … there?</p>', [
        k.mc('I will call you. = ___أتصل بك.', ['سـ', 'لا', 'قد'], 0),
        k.mc('We will travel. = ___ نسافر.', ['سوف', 'لن نسافر سوف', 'كان'], 0),
        k.mc('I will not go. = ___ أذهب.', ['لن', 'لا سوف', 'ليس'], 0),
        k.mc('I call my mother. = أتصل ___أمي.', ['بـ', 'إلى', 'في'], 0),
        k.tf('ألو is “hello” on the phone.', true),
        k.ord('سأتصل بك غداً')]],
      r: ['On the phone', 'ليلى: ألو؟\nLaylā: Alū?\n\nيوسف: ألو، مرحباً. هل سارة موجودة؟\nYūsuf: Alū, marḥaban. Hal Sāra mawjūda?\n\nليلى: لا، هي في الجامعة. من يتكلم؟\nLaylā: Lā, hiya fī l-jāmiʿa. Man yatakallam?\n\nيوسف: أنا يوسف، صديقها. سوف نذهب إلى السينما يوم الخميس.\nYūsuf: Anā Yūsuf, ṣadīquhā. Sawfa nadhhabu ilā s-sīnamā yawm al-khamīs.\n\nليلى: طيب، سأقول لها. ما رقمك؟\nLaylā: Ṭayyib, sa-aqūlu lahā. Mā raqmuk?\n\n(موجودة = here, present · سأقول لها = I will tell her)', [
        k.mc('Where is Sara?', ['at the university', 'at home', 'at the cinema'], 0), k.mc('Who is Yusuf?', ['Sara’s friend', 'Sara’s brother', 'the teacher'], 0), k.tf('They will go to the cinema on Thursday.', true)]] },

    { id: 'u18', t: 'أمْس · Yesterday', topic: 'Past',
      v: ['Things you did', `
ذَهَبْتُ | verb | I went | ذهبت إلى السوق أمس. | | dhahabtu | I went to the market yesterday.
أكَلْتُ | verb | I ate | أكلت في المطعم. | | akaltu | I ate at the restaurant.
شاهَدَ - يُشاهِد | verb | to watch | شاهدت فيلماً. | | shāhada – yushāhid | I watched a film.
زارَ - يَزور | verb | to visit | زرت جدتي. | | zāra – yazūr | I visited my grandmother.
كَتَبَ - يَكْتُب | verb | to write | كتبت رسالة. | | kataba – yaktub | I wrote a message.
دَرَسَ - يَدْرُس | verb | to study | درست ساعتين. | | darasa – yadrus | I studied for two hours.
الماضي | adjective | last, past | الأسبوع الماضي | | al-māḍī | last week
لَمْ | particle | did not (+ present form) | لم أذهب. | | lam | I didn't go.`],
      g: ['The past tense', '<p>The past tense adds <b>endings</b> to the basic verb (kataba = he wrote):</p><table><tr><td>أنا</td><td>كتب<b>تُ</b> katabtu</td><td>نحن</td><td>كتب<b>نا</b> katabnā</td></tr><tr><td>أنتَ</td><td>كتب<b>تَ</b> katabta</td><td>أنتم</td><td>كتب<b>تم</b> katabtum</td></tr><tr><td>أنتِ</td><td>كتب<b>تِ</b> katabti</td><td>هم</td><td>كتب<b>وا</b> katabū</td></tr><tr><td>هو</td><td>كتب kataba</td><td></td><td></td></tr><tr><td>هي</td><td>كتب<b>ت</b> katabat</td><td></td><td></td></tr></table><p>Negative: <b>لم</b> lam + the present (short) form: <b>لم أذهب</b> I didn’t go · <b>لم يكتب</b> he didn’t write. (Spoken: <b>ما</b> ذهبت.)</p><p>Verbs with a long ā (زار, نام) shorten it: زُرْتُ zurtu (I visited).</p>', [
        k.mc('I wrote. = …', ['كتبتُ', 'كتبَ', 'أكتب'], 0),
        k.mc('She went. = هي ___.', ['ذهبت', 'ذهبتُ', 'تذهب'], 0),
        k.mc('We studied. = ___.', ['درسنا', 'درسوا', 'ندرس'], 0),
        k.mc('I didn’t go. = …', ['لم أذهب.', 'لا ذهبت.', 'لم ذهبت.'], 0),
        k.tf('“الأسبوع الماضي” means “last week”.', true),
        k.ord('زرت جدتي يوم الجمعة')]],
      r: ['The weekend', 'خالد: ماذا فعلتِ يوم الجمعة يا مريم؟\nKhālid: Mādhā faʿalti yawm al-jumuʿa yā Maryam?\n\nمريم: زرت جدتي وأكلنا معاً. وفي المساء شاهدت فيلماً. وأنت؟\nMaryam: Zurtu jaddatī wa-akalnā maʿan. Wa-fī l-masāʾ shāhadtu fīlman. Wa-anta?\n\nخالد: أنا درست للامتحان. لم أخرج من البيت!\nKhālid: Anā darastu li-l-imtiḥān. Lam akhruj min al-bayt!\n\n(فعلتِ = you (f) did · معاً = together · لم أخرج = I didn’t go out)', [
        k.mc('What did Maryam do on Friday?', ['She visited her grandmother.', 'She studied.', 'She worked.'], 0), k.mc('What did Khalid do?', ['studied for an exam', 'watched a film', 'visited family'], 0), k.tf('Khalid went out on Friday.', false)]] },

    { id: 'u19', t: 'في المَطْعَم · At the restaurant', topic: 'Review',
      v: ['At the restaurant', `
مَطْعَم | noun | restaurant | هذا المطعم مشهور. | | maṭʿam | This restaurant is famous.
نادِل | noun | waiter | يا نادل، من فضلك! | | nādil | Excuse me, waiter!
قائِمة الطَّعام | noun | menu | القائمة من فضلك. | | qāʾimat aṭ-ṭaʿām | The menu, please.
الحِساب | noun | the bill | الحساب من فضلك. | | al-ḥisāb | The bill, please.
طَبَق | noun | dish, plate | هذا طبقي المفضل. | | ṭabaq | This is my favourite dish.
لَذيذ | adjective | delicious | الطعام لذيذ جداً. | | ladhīdh | The food is very delicious.
جائِع | adjective | hungry | أنا جائع. | | jāʾiʿ | I am hungry.
سَلَطة | noun | salad | أريد سلطة. | | salaṭa | I want a salad.`],
      g: ['Review: what you can say now', '<table><tr><th>You can…</th><th>Arabic</th></tr><tr><td>greet and answer</td><td>السلام عليكم — <b>وعليكم السلام</b></td></tr><tr><td>say who you are</td><td><b>اسمي</b> آنا. <b>أنا من</b> كازاخستان.</td></tr><tr><td>say what you have</td><td><b>عندي</b> أخ وأختان.</td></tr><tr><td>say where things are</td><td><b>هناك</b> صيدلية <b>بجانب</b> البنك.</td></tr><tr><td>tell the time</td><td>الساعة <b>الثالثة والنصف</b>.</td></tr><tr><td>talk about your day</td><td><b>أ</b>ستيقظ في السادسة <b>ثم</b> <b>أ</b>فطر.</td></tr><tr><td>say what you like and can do</td><td><b>أحب</b> القراءة. <b>أستطيع أن</b> أسبح.</td></tr><tr><td>talk about the future</td><td><b>سـ</b>أتصل بك غداً.</td></tr><tr><td>talk about the past</td><td><b>ذهبتُ</b> إلى السوق. <b>لم</b> أذهب.</td></tr></table><p>In a restaurant: <b>أريد…</b> · <b>من فضلك</b> · <b>الحساب من فضلك.</b></p><p>This is the end of Arabic A1 (Modern Standard). مبروك! mabrūk (congratulations)</p>', [
        k.mc('— السلام عليكم. — …', ['وعليكم السلام.', 'مع السلامة.', 'صباح النور.'], 0),
        k.mc('I have two sisters. = ___ أختان.', ['عندي', 'أنا', 'لي هو'], 0),
        k.mc('I will call you. = ___أتصل بك.', ['سـ', 'لم', 'لا'], 0),
        k.mc('I went to the market. = ___ إلى السوق.', ['ذهبتُ', 'أذهب', 'سأذهب'], 0),
        k.mc('The bill, please. = …', ['الحساب من فضلك.', 'القائمة من فضلك.', 'الطبق من فضلك.'], 0),
        k.ord('أريد سلطة من فضلك')]],
      r: ['Dinner for two', 'النادل: أهلاً وسهلاً! تفضلوا.\nAn-nādil: Ahlan wa-sahlan! Tafaḍḍalū.\n\nأحمد: شكراً. القائمة من فضلك.\nAḥmad: Shukran. Al-qāʾima min faḍlik.\n\nالنادل: ماذا تريدون؟\nAn-nādil: Mādhā turīdūn?\n\nأحمد: أريد دجاجاً مع أرز، وسلطة.\nAḥmad: Urīdu dajājan maʿa aruzz, wa-salaṭa.\n\nسارة: وأنا أريد سمكاً. ونريد زجاجة ماء.\nSāra: Wa-anā urīdu samakan. Wa-nurīdu zujājat māʾ.\n\n…\n\nأحمد: الطعام لذيذ جداً! الحساب من فضلك.\nAḥmad: Aṭ-ṭaʿām ladhīdh jiddan! Al-ḥisāb min faḍlik.\n\n(تفضلوا = please come in, sit down · أرز = rice · سمك = fish · زجاجة = bottle)', [
        k.mc('What does Ahmad eat?', ['chicken with rice, and a salad', 'fish', 'only salad'], 0), k.mc('What do they drink?', ['a bottle of water', 'tea', 'coffee'], 0), k.tf('They liked the food.', true)]] }
  ]);
  IFX.order('ar-a1', ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19']);
})();
