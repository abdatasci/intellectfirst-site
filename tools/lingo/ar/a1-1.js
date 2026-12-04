/* IF Lingo · Arabic A1 · Modern Standard Arabic (al-fuṣḥā): an original IF Academy course for people who speak English.
   Word lines: word (with vowel marks) | part of speech | meaning in English | example | (empty) | how to say it | the example in English.
   How to say it: ʿ = ʿayn (a deep sound from the throat) · ʾ = a short stop · ḥ = a strong breathy h · kh = ch in Scottish loch ·
   gh = a French r · q = k from the back of the throat · ṣ ḍ ṭ ẓ = heavy s d t z · ā ī ū = long vowels.
   Readings: each line in Arabic, then the same line in Latin letters. Copied to app/courses by tools/lingo/build-ar.py. */
IFX.course({
  id: 'ar-a1', track: 'lang', lang: 'ar-SA', level: 'A1', next: 'A2', icon: '🌙',
  title: 'Arabic A1 · Modern Standard', sub: 'العربية الفصحى · CEFR A1',
  blurb: 'The alphabet and how to join the letters, then greetings, family, numbers, time, food, shopping, the city, your home and your day: 300 words, 20 grammar points, listening in every unit and a level test, explained in English. Modern Standard Arabic is the Arabic of books, news, signs and formal speech in all 22 Arab countries.',
  units: []
});
(function () {
  var k = IFX.k;
  IFX.make('ar-a1', [
    { id: 'u0', t: 'الحُروف · The alphabet', topic: 'Alphabet',
      v: ['Words you already know', `
تاكْسي | noun | taxi | هذا تاكسي. | | tāksī | This is a taxi.
بَنْك | noun | bank | البنك هنا. | | bank | The bank is here.
قَهْوة | noun | coffee | قهوة، من فضلك. | | qahwa | Coffee, please.
شاي | noun | tea | أريد شاياً. | | shāy | I want tea.
راديو | noun | radio | هذا راديو. | | rādyū | This is a radio.
كُمْبيوتَر | noun | computer | هذا كمبيوتر جديد. | | kumbyūtar | This is a new computer.
فيلْم | noun | film | فيلم جميل. | | fīlm | A beautiful film.
هُنا | adverb | here | أنا هنا. | | hunā | I am here.`],
      g: ['Reading Arabic: right to left, joined letters', '<p>Arabic is written from <b>right to left</b>. It has <b>28 letters</b>; most letters <b>join</b> the next one, so a letter looks a little different at the start, middle or end of a word: ب ← بـ ـبـ ـب.</p><p>Six letters never join the letter after them: <b>ا د ذ ر ز و</b>.</p><table><tr><th>Letters</th><th>Sound</th></tr><tr><td>ا ب ت ث</td><td>a/ā · b · t · th (think)</td></tr><tr><td>ج ح خ</td><td>j · ḥ (breathy h) · kh (loch)</td></tr><tr><td>د ذ ر ز</td><td>d · dh (this) · r (rolled) · z</td></tr><tr><td>س ش ص ض</td><td>s · sh · ṣ (heavy s) · ḍ (heavy d)</td></tr><tr><td>ط ظ ع غ</td><td>ṭ · ẓ · ʿ (from the throat) · gh (French r)</td></tr><tr><td>ف ق ك ل</td><td>f · q (back k) · k · l</td></tr><tr><td>م ن ه و ي</td><td>m · n · h · w/ū · y/ī</td></tr></table><p>Short vowels are small marks above or below a letter: <b>بَ</b> ba · <b>بِ</b> bi · <b>بُ</b> bu · <b>بْ</b> b (no vowel) · <b>بّ</b> bb (double). Books for adults leave them out; this course shows them in new words.</p><p>Numbers are written left to right: ١ ٢ ٣ ٤ ٥ = 1 2 3 4 5.</p>', [
        k.mc('Arabic is written…', ['from right to left', 'from left to right', 'from top to bottom'], 0),
        k.mc('How many letters does the Arabic alphabet have?', ['28', '26', '33'], 0),
        k.mc('Which letter never joins the next letter?', ['د', 'ب', 'م'], 0),
        k.mc('The small mark in بُ makes the sound…', ['bu', 'ba', 'bi'], 0),
        k.tf('The letter ع (ʿayn) has no sound in English.', true),
        k.mc('٣ is the number…', ['3', '7', '2'], 0)]],
      r: ['In the street', 'أحمد: هل هذا بنك؟\nAḥmad: Hal hādhā bank?\n\nسارة: لا، هذا مقهى. البنك هناك.\nSāra: Lā, hādhā maqhā. Al-bank hunāk.\n\nأحمد: شكراً!\nAḥmad: Shukran!\n\n(هل hal = question word · لا lā = no · مقهى maqhā = café · هناك hunāk = there · شكراً shukran = thank you)', [
        k.mc('What is the first building?', ['a café', 'a bank', 'a hotel'], 0), k.mc('Where is the bank?', ['there', 'here', 'next to the café'], 0), k.tf('Ahmad says thank you.', true)]] },

    { id: 'u1', t: 'مَرْحَباً · Hello', topic: 'Greetings',
      v: ['Hello, thank you, goodbye', `
مَرْحَباً | greeting | hello | مرحباً يا سارة! | | marḥaban | Hello, Sara!
السَّلامُ عَلَيْكُم | greeting | peace be upon you (hello) | السلام عليكم يا أستاذ. | | as-salāmu ʿalaykum | Hello, teacher.
وَعَلَيْكُمُ السَّلام | greeting | and upon you peace (answer) | وعليكم السلام! | | wa-ʿalaykumu s-salām | Hello! (in answer)
صَباحُ الخَيْر | greeting | good morning | صباح الخير يا أمي. | | ṣabāḥu l-khayr | Good morning, Mum.
مَساءُ الخَيْر | greeting | good evening | مساء الخير! | | masāʾu l-khayr | Good evening!
شُكْراً | word | thank you | شكراً جزيلاً. | | shukran | Thank you very much.
عَفْواً | word | you're welcome; sorry | —شكراً. —عفواً. | | ʿafwan | —Thank you. —You're welcome.
مَعَ السَّلامة | phrase | goodbye | مع السلامة يا أحمد! | | maʿa s-salāma | Goodbye, Ahmad!`],
      g: ['Greetings come in pairs', '<p>Many Arabic greetings have a <b>fixed answer</b>:</p><table><tr><th>You hear</th><th>You answer</th></tr><tr><td>السلام عليكم as-salāmu ʿalaykum</td><td><b>وعليكم السلام</b> wa-ʿalaykumu s-salām</td></tr><tr><td>صباح الخير ṣabāḥu l-khayr</td><td><b>صباح النور</b> ṣabāḥu n-nūr (morning of light)</td></tr><tr><td>مساء الخير masāʾu l-khayr</td><td><b>مساء النور</b> masāʾu n-nūr</td></tr><tr><td>كيف حالك؟ kayfa ḥāluk?</td><td><b>بخير، الحمد لله</b> bi-khayr, al-ḥamdu li-llāh (fine, thank God)</td></tr><tr><td>شكراً shukran</td><td><b>عفواً</b> ʿafwan</td></tr></table><p><b>يا yā</b> before a name or title = calling someone: <b>يا</b> أحمد! · <b>يا</b> أستاذ! (teacher, sir)</p>', [
        k.mc('Someone says السلام عليكم. You answer…', ['وعليكم السلام', 'مع السلامة', 'صباح النور'], 0),
        k.mc('— صباح الخير! — …', ['صباح النور!', 'مساء الخير!', 'عفواً!'], 0),
        k.mc('— شكراً! — …', ['عفواً.', 'مرحباً.', 'مع السلامة.'], 0),
        k.mc('Goodbye = …', ['مع السلامة', 'مرحباً', 'شكراً'], 0),
        k.tf('“يا أحمد” is how you call Ahmad.', true),
        k.mc('How are you? = …', ['كيف حالك؟', 'ما اسمك؟', 'من أين أنت؟'], 0)]],
      r: ['At the language centre', 'سارة: السلام عليكم!\nSāra: As-salāmu ʿalaykum!\n\nالأستاذ: وعليكم السلام! كيف حالك يا سارة؟\nAl-ustādh: Wa-ʿalaykumu s-salām! Kayfa ḥāluki yā Sāra?\n\nسارة: بخير، الحمد لله. وأنت؟\nSāra: Bi-khayr, al-ḥamdu li-llāh. Wa-anta?\n\nالأستاذ: بخير، شكراً.\nAl-ustādh: Bi-khayr, shukran.\n\n(الأستاذ al-ustādh = the teacher · و wa = and · أنت anta = you)', [
        k.mc('Who speaks first?', ['Sara', 'the teacher', 'Ahmad'], 0), k.mc('How is Sara?', ['fine', 'tired', 'ill'], 0), k.tf('The teacher answers وعليكم السلام.', true)]] },

    { id: 'u2', t: 'ما اسْمُكَ؟ · What is your name?', topic: 'Names',
      v: ['Names and people', `
اِسْم | noun | name | اسمي أحمد. | | ism | My name is Ahmad.
أنا | pronoun | I | أنا طالب. | | anā | I am a student.
أنْتَ | pronoun | you (to a man) | أنتَ مدرّس؟ | | anta | Are you a teacher?
أنْتِ | pronoun | you (to a woman) | أنتِ طالبة؟ | | anti | Are you a student?
هُوَ | pronoun | he | هو صديقي. | | huwa | He is my friend.
هِيَ | pronoun | she | هي سارة. | | hiya | She is Sara.
طالِب / طالِبة | noun | student (m / f) | سارة طالبة. | | ṭālib / ṭāliba | Sara is a student.
مُدَرِّس / مُدَرِّسة | noun | teacher (m / f) | أحمد مدرّس. | | mudarris / mudarrisa | Ahmad is a teacher.`],
      g: ['No word for “is”; male and female', '<p>In the present, Arabic has <b>no word for am / is / are</b>: <b>أنا طالب.</b> anā ṭālib = I (am) a student. · <b>هي مدرّسة.</b> = She (is) a teacher.</p><p><b>ة</b> (tāʾ marbūṭa, said -a) at the end usually makes a word <b>feminine</b>: طالب ṭālib → طالب<b>ة</b> ṭāliba.</p><p>“You” and “your” change for a man or a woman: <b>أنتَ</b> anta / <b>أنتِ</b> anti.</p><p>My / your name: اسم<b>ي</b> ismī (my name) · اسمُ<b>كَ</b> ismuka (your, to a man) · اسمُ<b>كِ</b> ismuki (your, to a woman).</p><p>Questions: <b>ما</b> اسمك؟ What is your name? · <b>مَن</b> هذا؟ Who is this? · <b>هل</b> أنت طالب؟ Are you a student? (هل starts a yes/no question)</p>', [
        k.mc('I am a student. (a man) = …', ['أنا طالب.', 'أنا هو طالب.', 'أنا طالبة.'], 0),
        k.mc('What is your name? (to a woman) = …', ['ما اسمكِ؟', 'ما اسمكَ؟', 'من اسمك؟'], 0),
        k.mc('a female teacher = …', ['مدرّسة', 'مدرّس', 'طالب'], 0),
        k.mc('Is he a student? = ___ هو طالب؟', ['هل', 'ما', 'من'], 0),
        k.tf('Arabic uses no verb “is” in “He is a teacher”.', true),
        k.ord('اسمي سارة')]],
      r: ['A new student', 'أحمد: مرحباً! أنا أحمد. ما اسمكِ؟\nAḥmad: Marḥaban! Anā Aḥmad. Mā smuki?\n\nسارة: مرحباً! اسمي سارة.\nSāra: Marḥaban! Ismī Sāra.\n\nأحمد: هل أنتِ مدرّسة؟\nAḥmad: Hal anti mudarrisa?\n\nسارة: لا، أنا طالبة. من هذا؟\nSāra: Lā, anā ṭāliba. Man hādhā?\n\nأحمد: هذا الأستاذ كريم.\nAḥmad: Hādhā l-ustādh Karīm.', [
        k.mc('What is the woman’s name?', ['Sara', 'Karim', 'Ahmad'], 0), k.tf('Sara is a teacher.', false), k.mc('Who is Karim?', ['the teacher', 'a student', 'Sara’s brother'], 0)]] },

    { id: 'u3', t: 'مِنْ أيْنَ أنْتَ؟ · Where are you from?', topic: 'Countries',
      v: ['Countries and languages', `
مِنْ | preposition | from | أنا من كازاخستان. | | min | I am from Kazakhstan.
أيْن | question word | where | أين البنك؟ | | ayna | Where is the bank?
بَلَد | noun | country | بلدي جميل. | | balad | My country is beautiful.
مِصْر | noun | Egypt | هو من مصر. | | miṣr | He is from Egypt.
كازاخِسْتان | noun | Kazakhstan | كازاخستان بلد كبير. | | kāzākhistān | Kazakhstan is a big country.
روسْيا | noun | Russia | هي من روسيا. | | rūsyā | She is from Russia.
عَرَبيّ / عَرَبيّة | adjective | Arab, Arabic | أنا أدرس اللغة العربية. | | ʿarabiyy / ʿarabiyya | I study Arabic.
لُغة | noun | language | ما لغتك؟ | | lugha | What is your language?`],
      g: ['Nationalities with -ī / -iyya', '<p>Add <b>ـيّ -ī</b> to a country to make its adjective. For a woman or a feminine noun add <b>ـيّة -iyya</b>:</p><table><tr><th>country</th><th>man</th><th>woman</th></tr><tr><td>مصر Miṣr</td><td>مصر<b>يّ</b> miṣrī</td><td>مصر<b>يّة</b> miṣriyya</td></tr><tr><td>روسيا Rūsyā</td><td>روس<b>يّ</b> rūsī</td><td>روس<b>يّة</b> rūsiyya</td></tr><tr><td>كازاخستان</td><td>كازاخستان<b>يّ</b> kāzākhistānī</td><td>كازاخستان<b>يّة</b></td></tr><tr><td>إنجلترا</td><td>إنجليز<b>يّ</b> injilīzī</td><td>إنجليز<b>يّة</b></td></tr></table><p>Languages use the feminine form with <b>ال al-</b> (the): <b>اللغة العربية</b> al-lugha al-ʿarabiyya (Arabic) · <b>الإنجليزية</b> (English) · <b>الروسية</b> (Russian).</p><p>من أين أنتَ؟ min ayna anta? — أنا <b>من</b> كازاخستان.</p>', [
        k.mc('She is Egyptian. = هي ___.', ['مصريّة', 'مصريّ', 'مصر'], 0),
        k.mc('Where are you from? = …', ['من أين أنت؟', 'أين من أنت؟', 'ما بلد؟'], 0),
        k.mc('the Russian language = اللغة ___', ['الروسية', 'الروسي', 'روسيا'], 0),
        k.mc('I am from Russia. = أنا ___ روسيا.', ['من', 'في', 'إلى'], 0),
        k.tf('ـيّة is the feminine ending of a nationality.', true),
        k.ord('أنا من كازاخستان')]],
      r: ['At a conference', 'كريم: من أين أنتِ يا آنا؟\nKarīm: Min ayna anti yā Ānā?\n\nآنا: أنا من كازاخستان، من كوستاناي. وأنتَ؟\nĀnā: Anā min Kāzākhistān, min Kūstānāy. Wa-anta?\n\nكريم: أنا مصري، من القاهرة. هل تتكلمين العربية؟\nKarīm: Anā miṣrī, min al-Qāhira. Hal tatakallamīna l-ʿarabiyya?\n\nآنا: قليلاً. أتكلم الروسية والكازاخية والإنجليزية.\nĀnā: Qalīlan. Atakallamu r-rūsiyya wa-l-kāzākhiyya wa-l-injilīziyya.\n\n(القاهرة = Cairo · تتكلمين = you speak (to a woman) · قليلاً = a little · أتكلم = I speak)', [
        k.mc('Where is Anna from?', ['Kostanay, Kazakhstan', 'Cairo', 'Russia'], 0), k.mc('Where is Karim from?', ['Cairo, Egypt', 'Kostanay', 'Russia'], 0), k.mc('How many languages does Anna speak well?', ['three', 'one', 'four'], 0)]] },

    { id: 'u4', t: 'عائِلَتي · My family', topic: 'Family',
      v: ['Family', `
عائِلة | noun | family | عائلتي كبيرة. | | ʿāʾila | My family is big.
أب | noun | father | أبي طبيب. | | ab | My father is a doctor.
أُمّ | noun | mother | أمي مدرّسة. | | umm | My mother is a teacher.
أخ | noun | brother | عندي أخ واحد. | | akh | I have one brother.
أُخْت | noun | sister | أختي طالبة. | | ukht | My sister is a student.
اِبْن | noun | son | هذا ابني. | | ibn | This is my son.
بِنْت | noun | daughter; girl | عندهم بنت. | | bint | They have a daughter.
عِنْدي | phrase | I have | عندي أختان. | | ʿindī | I have two sisters.`],
      g: ['My, your, his, her: endings; عندي = I have', '<p>Possessive words are <b>endings</b> on the noun:</p><table><tr><td>my</td><td>ـي -ī</td><td>بيت<b>ي</b> baytī my house</td></tr><tr><td>your (m)</td><td>ـكَ -ka</td><td>بيتُ<b>كَ</b> baytuka</td></tr><tr><td>your (f)</td><td>ـكِ -ki</td><td>بيتُ<b>كِ</b> baytuki</td></tr><tr><td>his</td><td>ـهُ -hu</td><td>بيتُ<b>هُ</b> baytuhu</td></tr><tr><td>her</td><td>ـها -hā</td><td>بيتُ<b>ها</b> baytuhā</td></tr></table><p>Words ending in <b>ة</b> change it to <b>ت</b> before an ending: عائلة → عائل<b>ت</b>ي ʿāʾilatī (my family).</p><p><b>To have</b> = عِنْد ʿinda (at) + ending: <b>عندي</b> I have · <b>عندكَ / عندكِ</b> you have · <b>عنده</b> he has · <b>عندها</b> she has. Not have: <b>ليس عندي</b> laysa ʿindī.</p>', [
        k.mc('my sister = …', ['أختي', 'أختك', 'أخته'], 0),
        k.mc('her mother = …', ['أمها', 'أمه', 'أمي'], 0),
        k.mc('my family = …', ['عائلتي', 'عائلةي', 'عائلي'], 0),
        k.mc('I don’t have a brother. = ___ أخ.', ['ليس عندي', 'لا أنا', 'عندي لا'], 0),
        k.tf('عنده means “he has”.', true),
        k.ord('عندي أخ وأختان')]],
      r: ['A family photo', 'هذه عائلتي. أبي اسمه محمد، هو طبيب. أمي اسمها فاطمة، هي مدرّسة. عندي أخ واحد، اسمه علي، هو طالب في الجامعة. وعندي أخت صغيرة، اسمها مريم. ليس عندي أولاد.\nHādhihi ʿāʾilatī. Abī smuhu Muḥammad, huwa ṭabīb. Ummī smuhā Fāṭima, hiya mudarrisa. ʿIndī akh wāḥid, ismuhu ʿAlī, huwa ṭālib fī l-jāmiʿa. Wa-ʿindī ukht ṣaghīra, ismuhā Maryam. Laysa ʿindī awlād.\n\n(هذه = this (f) · طبيب = doctor · الجامعة = the university · صغيرة = little, young · أولاد = children)', [
        k.mc('What does the father do?', ['He is a doctor.', 'He is a teacher.', 'He is a student.'], 0), k.mc('What is the sister’s name?', ['Maryam', 'Fatima', 'Ali'], 0), k.tf('The writer has children.', false)]] },

    { id: 'u5', t: 'الأرْقام · Numbers and age', topic: 'Numbers',
      v: ['Numbers', `
واحِد | number | one (١) | عندي أخ واحد. | | wāḥid | I have one brother.
اِثْنان | number | two (٢) | عندي اثنان. | | ithnān | I have two.
ثَلاثة | number | three (٣) | ثلاثة أيام | | thalātha | three days
خَمْسة | number | five (٥) | خمسة طلاب | | khamsa | five students
عَشَرة | number | ten (١٠) | عشرة دنانير | | ʿashara | ten dinars
كَمْ | question word | how many, how much | كم عمرك؟ | | kam | How old are you?
عُمْر | noun | age | عمري عشرون سنة. | | ʿumr | I am twenty.
سَنة | noun | year | عمره خمس سنوات. | | sana | He is five years old.`],
      g: ['Numbers 0–20; كم عمرك؟', '<p>٠ صِفْر ṣifr · ١ واحد wāḥid · ٢ اثنان ithnān · ٣ ثلاثة thalātha · ٤ أربعة arbaʿa · ٥ خمسة khamsa · ٦ ستة sitta · ٧ سبعة sabʿa · ٨ ثمانية thamāniya · ٩ تسعة tisʿa · ١٠ عشرة ʿashara · ١١ أحد عشر · ١٢ اثنا عشر · ٢٠ عشرون ʿishrūn</p><p>Arabic numbers are written <b>left to right</b> even in right-to-left text: ٢٠٢٦ = 2026.</p><p>After <b>كم</b> the noun is singular: <b>كم أخاً</b> عندك؟ How many brothers do you have?</p><p>Age: <b>كم عمرك؟</b> kam ʿumruk? — <b>عمري</b> عشرون سنة. (my age is 20 years). In everyday speech people just say the number: عمري عشرون.</p><p>Numbers 3–10 have tricky gender rules; for now, learn them as you see them.</p>', [
        k.mc('٧ = …', ['7', '6', '8'], 0),
        k.mc('How old are you? = …', ['كم عمرك؟', 'ما عمرك كم؟', 'كم سنة أنت؟'], 0),
        k.mc('I am twenty. = …', ['عمري عشرون سنة.', 'أنا عشرون عمر.', 'عندي عشرون.'], 0),
        k.mc('٢٠٢٦ is written…', ['left to right', 'right to left', 'top to bottom'], 0),
        k.tf('خمسة means five.', true),
        k.mc('“twelve” = …', ['اثنا عشر', 'عشرون', 'اثنان'], 0)]],
      r: ['At the doctor', 'الطبيب: ما اسمكِ؟\nAṭ-ṭabīb: Mā smuki?\n\nليلى: اسمي ليلى أحمد.\nLaylā: Ismī Laylā Aḥmad.\n\nالطبيب: كم عمركِ؟\nAṭ-ṭabīb: Kam ʿumruki?\n\nليلى: عمري خمس وثلاثون سنة.\nLaylā: ʿUmrī khams wa-thalāthūn sana.\n\nالطبيب: هل عندكِ أولاد؟\nAṭ-ṭabīb: Hal ʿindaki awlād?\n\nليلى: نعم، عندي ولدان: عمر عشر سنوات ويوسف سبع سنوات.\nLaylā: Naʿam, ʿindī waladān: ʿUmar ʿashr sanawāt wa-Yūsuf sabʿ sanawāt.\n\n(نعم = yes · ولدان = two boys)', [
        k.mc('How old is Layla?', ['35', '25', '53'], 0), k.mc('How many children does she have?', ['2', '1', '3'], 0), k.mc('How old is Yusuf?', ['7', '10', '5'], 0)]] },

    { id: 'u6', t: 'الأيّام · Days and dates', topic: 'Dates',
      v: ['Days', `
اليَوْم | noun | today; the day | اليوم الجمعة. | | al-yawm | Today is Friday.
غَداً | adverb | tomorrow | إلى اللقاء غداً! | | ghadan | See you tomorrow!
أمْس | adverb | yesterday | أمس كان الخميس. | | ams | Yesterday was Thursday.
أُسْبوع | noun | week | الأسبوع سبعة أيام. | | usbūʿ | A week is seven days.
شَهْر | noun | month | هذا الشهر بارد. | | shahr | This month is cold.
الجُمُعة | noun | Friday | يوم الجمعة عطلة. | | al-jumuʿa | Friday is a day off.
السَّبْت | noun | Saturday | أعمل يوم السبت. | | as-sabt | I work on Saturday.
عيدُ ميلاد | noun | birthday | عيد ميلاد سعيد! | | ʿīd mīlād | Happy birthday!`],
      g: ['ال (the) and the “sun letters”', '<p><b>ال al-</b> = the. It is joined to the word: بيت bayt (a house) → <b>ال</b>بيت al-bayt (the house).</p><p>Before 14 “sun letters” (ت ث د ذ ر ز س ش ص ض ط ظ ل ن) the <b>l is not said</b>: the next letter is doubled instead: الشمس <b>ash-shams</b> (not al-shams) · السبت <b>as-sabt</b>.</p><p>Days of the week: الأحد Sunday · الاثنين Monday · الثلاثاء Tuesday · الأربعاء Wednesday · الخميس Thursday · الجمعة Friday · السبت Saturday. The week starts on <b>Sunday</b> in most Arab countries; Friday is the day off.</p><p>On Monday = <b>يوم</b> الاثنين yawm al-ithnayn.</p>', [
        k.mc('the house = …', ['البيت', 'بيت ال', 'ال بيت'], 0),
        k.mc('السبت is said…', ['as-sabt', 'al-sabt', 'sabt-al'], 0),
        k.mc('Friday = …', ['الجمعة', 'الأحد', 'الخميس'], 0),
        k.mc('tomorrow = …', ['غداً', 'أمس', 'اليوم'], 0),
        k.tf('In the Arab world, the weekly day off is usually Friday.', true),
        k.ord('اليوم يوم الأحد')]],
      r: ['A busy week', 'يوم الأحد عندي امتحان. يوم الثلاثاء عيد ميلاد أختي. يوم الخميس أذهب إلى السوق مع أمي. ويوم الجمعة أرتاح في البيت.\nYawm al-aḥad ʿindī imtiḥān. Yawm ath-thulāthāʾ ʿīd mīlād ukhtī. Yawm al-khamīs adhhabu ilā s-sūq maʿa ummī. Wa-yawm al-jumuʿa artāḥu fī l-bayt.\n\n(امتحان = exam · أذهب = I go · السوق = the market · أرتاح = I rest)', [
        k.mc('What happens on Sunday?', ['an exam', 'a birthday', 'shopping'], 0), k.mc('Whose birthday is on Tuesday?', ['the sister’s', 'the mother’s', 'the writer’s'], 0), k.tf('The writer rests at home on Friday.', true)]] },

    { id: 'u7', t: 'كَمِ السّاعة؟ · What time is it?', topic: 'Time',
      v: ['Time', `
السّاعة | noun | the hour; o’clock; the clock | الساعة الثالثة. | | as-sāʿa | It is three o’clock.
الآن | adverb | now | أين أنت الآن؟ | | al-ʾān | Where are you now?
نِصْف | noun | half | الساعة الرابعة والنصف. | | niṣf | It is half past four.
رُبْع | noun | quarter | الساعة الخامسة والربع. | | rubʿ | It is quarter past five.
صَباحاً | adverb | in the morning, am | الساعة الثامنة صباحاً | | ṣabāḥan | 8 am
مَساءً | adverb | in the evening, pm | الساعة السابعة مساءً | | masāʾan | 7 pm
دَقيقة | noun | minute | عشر دقائق | | daqīqa | ten minutes
مَتى | question word | when | متى الدرس؟ | | matā | When is the lesson?`],
      g: ['Telling the time', '<p>كم الساعة؟ kam as-sāʿa? What time is it? The hour uses the <b>ordinal</b> (third, fourth…), and it is feminine:</p><p>١:٠٠ الساعة <b>الواحدة</b> · ٢:٠٠ <b>الثانية</b> · ٣:٠٠ <b>الثالثة</b> · ٤:٠٠ <b>الرابعة</b> · ٥:٠٠ <b>الخامسة</b> · ٦:٠٠ <b>السادسة</b> · ٧:٠٠ <b>السابعة</b> · ٨:٠٠ <b>الثامنة</b> · ٩:٠٠ <b>التاسعة</b> · ١٠:٠٠ <b>العاشرة</b> · ١١:٠٠ <b>الحادية عشرة</b> · ١٢:٠٠ <b>الثانية عشرة</b></p><p>Add <b>و wa</b> (and) for past, <b>إلّا illā</b> (except) for to: الثالثة <b>والربع</b> 3:15 · الثالثة <b>والنصف</b> 3:30 · الرابعة <b>إلا ربعاً</b> 3:45.</p><p>At = <b>في</b> fī: الدرس <b>في</b> الساعة التاسعة. The lesson is at nine.</p>', [
        k.mc('It is 5:00. = الساعة ___.', ['الخامسة', 'خمسة', 'الخمس'], 0),
        k.mc('4:30 = الساعة الرابعة ___.', ['والنصف', 'والربع', 'إلا ربعاً'], 0),
        k.mc('When is the lesson? = ___ الدرس؟', ['متى', 'كم', 'أين'], 0),
        k.mc('8 pm = الساعة الثامنة ___', ['مساءً', 'صباحاً', 'الآن'], 0),
        k.tf('الآن means “now”.', true),
        k.ord('الدرس في الساعة التاسعة')]],
      r: ['Before the lesson', 'سارة: كم الساعة الآن؟\nSāra: Kam as-sāʿa l-ʾān?\n\nأحمد: الساعة الثامنة والربع.\nAḥmad: As-sāʿa th-thāmina wa-r-rubʿ.\n\nسارة: متى الدرس؟\nSāra: Matā d-dars?\n\nأحمد: في الساعة التاسعة.\nAḥmad: Fī s-sāʿa t-tāsiʿa.\n\nسارة: جيد، عندنا وقت لفنجان قهوة.\nSāra: Jayyid, ʿindanā waqt li-finjān qahwa.\n\n(الدرس = the lesson · جيد = good · وقت = time · فنجان = cup)', [
        k.mc('What time is it now?', ['8:15', '9:00', '8:30'], 0), k.mc('When is the lesson?', ['9:00', '8:15', '9:30'], 0), k.tf('They have time for a coffee.', true)]] },

    { id: 'u8', t: 'الطَّعام · Food and drink', topic: 'Food',
      v: ['Food and drink', `
أكَلَ - يَأْكُل | verb | to eat | ماذا تأكل؟ | | akala – yaʾkul | What are you eating?
شَرِبَ - يَشْرَب | verb | to drink | أشرب الشاي. | | shariba – yashrab | I drink tea.
أراد - يُريد | verb | to want | أريد ماء، من فضلك. | | arāda – yurīd | I want water, please.
ماء | noun | water | كأس ماء | | māʾ | a glass of water
خُبْز | noun | bread | أريد خبزاً. | | khubz | I want some bread.
حَليب | noun | milk | قهوة بالحليب | | ḥalīb | coffee with milk
دَجاج | noun | chicken | أحب الدجاج. | | dajāj | I like chicken.
مِنْ فَضْلِك | phrase | please | ماء، من فضلك. | | min faḍlik | Water, please.`],
      g: ['The present tense: أنا أشرب, أنت تشرب', '<p>Arabic dictionaries list verbs in the past (he did); the present adds letters at the <b>start</b> (and sometimes the end):</p><table><tr><td>أنا I</td><td><b>أ</b>شرب ashrab</td></tr><tr><td>أنتَ you (m)</td><td><b>ت</b>شرب tashrab</td></tr><tr><td>أنتِ you (f)</td><td><b>ت</b>شرب<b>ين</b> tashrabīn</td></tr><tr><td>هو he</td><td><b>ي</b>شرب yashrab</td></tr><tr><td>هي she</td><td><b>ت</b>شرب tashrab</td></tr><tr><td>نحن we</td><td><b>ن</b>شرب nashrab</td></tr></table><p><b>أريد</b> urīd (I want) + noun: أريد <b>قهوة</b>. + verb: أريد <b>أن</b> آكل. I want to eat.</p><p>Not = <b>لا</b> before the present: <b>لا</b> أشرب القهوة. I don’t drink coffee.</p><p>What? = <b>ماذا</b> before a verb: <b>ماذا</b> تريد؟ What do you want?</p>', [
        k.mc('She drinks tea. = هي ___ الشاي.', ['تشرب', 'يشرب', 'أشرب'], 0),
        k.mc('We eat bread. = نحن ___ الخبز.', ['نأكل', 'تأكل', 'يأكل'], 0),
        k.mc('I don’t drink coffee. = ___ أشرب القهوة.', ['لا', 'ليس', 'ما'], 0),
        k.mc('What do you want? = ___ تريد؟', ['ماذا', 'ما', 'من'], 0),
        k.tf('أريد means “I want”.', true),
        k.ord('أريد ماء من فضلك')]],
      r: ['In a café', 'النادل: أهلاً وسهلاً! ماذا تريدان؟\nAn-nādil: Ahlan wa-sahlan! Mādhā turīdān?\n\nأحمد: أريد قهوة بالحليب، من فضلك.\nAḥmad: Urīdu qahwa bi-l-ḥalīb, min faḍlik.\n\nسارة: وأنا أريد شاياً وكأس ماء.\nSāra: Wa-anā urīdu shāyan wa-kaʾs māʾ.\n\nالنادل: هل تريدان أن تأكلا شيئاً؟\nAn-nādil: Hal turīdāni an taʾkulā shayʾan?\n\nأحمد: لا، شكراً.\nAḥmad: Lā, shukran.\n\n(النادل = the waiter · أهلاً وسهلاً = welcome · كأس = glass · شيئاً = something)', [
        k.mc('What does Ahmad drink?', ['coffee with milk', 'tea', 'water'], 0), k.mc('What does Sara order?', ['tea and a glass of water', 'coffee', 'milk'], 0), k.tf('They order food.', false)]] },

    { id: 'u9', t: 'التَّسَوُّق · Shopping', topic: 'Shopping',
      v: ['Shopping', `
اِشْتَرى - يَشْتَري | verb | to buy | أريد أن أشتري قميصاً. | | ishtarā – yashtarī | I want to buy a shirt.
سوق | noun | market | السوق كبير. | | sūq | The market is big.
بِكَمْ | phrase | how much (price) | بكم هذا؟ | | bikam | How much is this?
سِعْر | noun | price | السعر مناسب. | | siʿr | The price is reasonable.
غالٍ | adjective | expensive | هذا غالٍ جداً! | | ghālin | This is very expensive!
رَخيص | adjective | cheap | هذا القميص رخيص. | | rakhīṣ | This shirt is cheap.
هذا / هذه | pronoun | this (m / f) | هذه الحقيبة جميلة. | | hādhā / hādhihi | This bag is beautiful.
جَديد | adjective | new | هاتف جديد | | jadīd | a new phone`],
      g: ['هذا / هذه; the adjective comes after the noun', '<p><b>هذا</b> hādhā = this (masculine) · <b>هذه</b> hādhihi = this (feminine, and for plural things).</p><p>The adjective comes <b>after</b> the noun and agrees with it: قميص جديد qamīṣ jadīd (a new shirt) · حقيبة جديد<b>ة</b> ḥaqība jadīda (a new bag).</p><p>Two different meanings:</p><ul><li><b>هذا القميص</b> = this shirt (هذا + ال + noun)</li><li><b>هذا قميص.</b> = This is a shirt. (no ال)</li></ul><p>If the noun has ال, the adjective has ال too: <b>ال</b>قميص <b>ال</b>جديد = the new shirt.</p><p>Price: <b>بكم</b> هذا؟ How much is this? — <b>بـ</b>خمسة آلاف تنغي. Five thousand tenge.</p>', [
        k.mc('this bag (f) = ___ الحقيبة', ['هذه', 'هذا', 'هو'], 0),
        k.mc('a new bag = …', ['حقيبة جديدة', 'جديدة حقيبة', 'حقيبة جديد'], 0),
        k.mc('This is a shirt. = …', ['هذا قميص.', 'هذا القميص.', 'القميص هذا.'], 0),
        k.mc('How much is this? = ___ هذا؟', ['بكم', 'كم', 'متى'], 0),
        k.tf('In Arabic, the adjective comes after the noun.', true),
        k.ord('هذا القميص رخيص')]],
      r: ['At the market', 'سارة: بكم هذه الحقيبة؟\nSāra: Bikam hādhihi l-ḥaqība?\n\nالبائع: بثلاثين دولاراً.\nAl-bāʾiʿ: Bi-thalāthīna dūlāran.\n\nسارة: هذا غالٍ! وهذه الحقيبة الصغيرة؟\nSāra: Hādhā ghālin! Wa-hādhihi l-ḥaqība ṣ-ṣaghīra?\n\nالبائع: هذه رخيصة، بخمسة عشر دولاراً.\nAl-bāʾiʿ: Hādhihi rakhīṣa, bi-khamsata ʿashara dūlāran.\n\nسارة: طيب، أشتري هذه.\nSāra: Ṭayyib, ashtarī hādhihi.\n\n(البائع = the seller · الصغيرة = the small · طيب = OK)', [
        k.mc('How much is the first bag?', ['$30', '$15', '$13'], 0), k.mc('Which bag does Sara buy?', ['the small one', 'the first one', 'none'], 0), k.tf('Sara thinks the first bag is cheap.', false)]] }
  ]);
})();
