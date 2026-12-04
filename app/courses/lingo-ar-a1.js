/* Built by tools/lingo/build-ar.py from tools/lingo/ar/ — edit the source there. */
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

/* IF Lingo · Arabic A1 (Modern Standard) word bank: 7 more words for every unit (140), studied in the Vocabulary tab.
   With the 160 lesson words this makes 300 words.
   word | part of speech | meaning in English | example | (empty) | how to say it | the example in English */
IFX.moreWords('ar-a1', {
u0: `
تِلْفاز | noun | television | التلفاز في البيت. | | tilfāz | The TV is at home.
إنْتَرْنِت | noun | internet | لا يوجد إنترنت. | | intarnit | There is no internet.
مَتْحَف | noun | museum | المتحف كبير. | | matḥaf | The museum is big.
نَعَم | word | yes | نعم، هذا بنك. | | naʿam | Yes, this is a bank.
لا | word | no | لا، هذا مقهى. | | lā | No, this is a café.
و | conjunction | and | شاي وقهوة | | wa | tea and coffee
أوْ | conjunction | or | شاي أو قهوة؟ | | aw | Tea or coffee?`,
u1: `
أهْلاً وَسَهْلاً | greeting | welcome | أهلاً وسهلاً في بيتنا! | | ahlan wa-sahlan | Welcome to our home!
كَيْفَ حالُك | phrase | how are you? | كيف حالك يا أحمد؟ | | kayfa ḥāluk | How are you, Ahmad?
بِخَيْر | phrase | fine, well | أنا بخير، شكراً. | | bi-khayr | I'm fine, thanks.
الحَمْدُ لِلّه | phrase | thank God (I'm fine) | بخير، الحمد لله. | | al-ḥamdu li-llāh | Fine, thank God.
إلى اللِّقاء | phrase | see you, goodbye | إلى اللقاء غداً! | | ilā l-liqāʾ | See you tomorrow!
تُصْبِحُ عَلى خَيْر | phrase | good night | تصبح على خير يا أبي. | | tuṣbiḥu ʿalā khayr | Good night, Dad.
آسِف / آسِفة | adjective | sorry (m / f) | أنا آسف! | | āsif / āsifa | I'm sorry!`,
u2: `
مَنْ | question word | who | من هذا؟ | | man | Who is this?
ما | question word | what (before a noun) | ما اسمك؟ | | mā | What is your name?
رَجُل | noun | man | هذا رجل طويل. | | rajul | This is a tall man.
اِمْرأة | noun | woman | هذه امرأة لطيفة. | | imraʾa | This is a kind woman.
نَحْنُ | pronoun | we | نحن طلاب. | | naḥnu | We are students.
هُمْ | pronoun | they | هم أصدقائي. | | hum | They are my friends.
أُسْتاذ | noun | teacher, professor; sir | الأستاذ في الصف. | | ustādh | The teacher is in the classroom.`,
u3: `
إنْجِلِيزِيّ | adjective | English | الكتاب إنجليزي. | | injilīzī | The book is English.
روسِيّ | adjective | Russian | أنا روسي. | | rūsī | I am Russian.
مِصْرِيّ | adjective | Egyptian | الطعام المصري لذيذ. | | miṣrī | Egyptian food is delicious.
الصّين | noun | China | هو من الصين. | | aṣ-ṣīn | He is from China.
السُّعودِيّة | noun | Saudi Arabia | أسكن في السعودية. | | as-suʿūdiyya | I live in Saudi Arabia.
الهِنْد | noun | India | هي من الهند. | | al-hind | She is from India.
اليابان | noun | Japan | اليابان بلد جميل. | | al-yābān | Japan is a beautiful country.`,
u4: `
جَدّ / جَدّة | noun | grandfather / grandmother | جدتي في القرية. | | jadd / jadda | My grandmother is in the village.
زَوْج | noun | husband | زوجي مهندس. | | zawj | My husband is an engineer.
زَوْجة | noun | wife | زوجته طبيبة. | | zawja | His wife is a doctor.
أوْلاد | noun | children | عندهم ثلاثة أولاد. | | awlād | They have three children.
طِفْل | noun | child, baby | الطفل صغير. | | ṭifl | The child is little.
كَبير | adjective | big; old (people) | أخي الكبير | | kabīr | my older brother
صَغير | adjective | small; young | أختي الصغيرة | | ṣaghīr | my younger sister`,
u5: `
أرْبَعة | number | four (٤) | أربعة أيام | | arbaʿa | four days
سِتّة | number | six (٦) | ستة كتب | | sitta | six books
سَبْعة | number | seven (٧) | سبعة أيام | | sabʿa | seven days
ثَمانِية | number | eight (٨) | ثمانية طلاب | | thamāniya | eight students
تِسْعة | number | nine (٩) | تسعة أشهر | | tisʿa | nine months
عِشْرون | number | twenty (٢٠) | عشرون سنة | | ʿishrūn | twenty years
مِئة | number | hundred (١٠٠) | مئة دولار | | miʾa | a hundred dollars`,
u6: `
الأحَد | noun | Sunday | يوم الأحد أعمل. | | al-aḥad | On Sunday I work.
الاِثْنَيْن | noun | Monday | الاثنين يوم صعب. | | al-ithnayn | Monday is a hard day.
الثُّلاثاء | noun | Tuesday | الدرس يوم الثلاثاء. | | ath-thulāthāʾ | The lesson is on Tuesday.
الأرْبِعاء | noun | Wednesday | الأربعاء عندي امتحان. | | al-arbiʿāʾ | On Wednesday I have an exam.
الخَميس | noun | Thursday | الخميس أذهب إلى السوق. | | al-khamīs | On Thursday I go to the market.
عُطْلة | noun | holiday, day off | اليوم عطلة. | | ʿuṭla | Today is a day off.
سَعيد | adjective | happy | عيد سعيد! | | saʿīd | Happy holiday!`,
u7: `
وَقْت | noun | time | ليس عندي وقت. | | waqt | I don't have time.
صَباح | noun | morning | في الصباح أشرب القهوة. | | ṣabāḥ | In the morning I drink coffee.
عَصْر | noun | late afternoon | أشرب الشاي في العصر. | | ʿaṣr | I drink tea in the late afternoon.
لَيْل | noun | night | في الليل أنام. | | layl | At night I sleep.
ظُهْر | noun | noon | نأكل في الظهر. | | ẓuhr | We eat at noon.
مُبَكِّراً | adverb | early | أستيقظ مبكراً. | | mubakkiran | I wake up early.
مُتَأخِّراً | adverb | late | جئت متأخراً. | | mutaʾakhkhiran | I came late.`,
u8: `
أرُزّ | noun | rice | أرز ودجاج | | aruzz | rice and chicken
لَحْم | noun | meat | لا آكل اللحم. | | laḥm | I don't eat meat.
سَمَك | noun | fish | السمك لذيذ. | | samak | The fish is delicious.
بَيْض | noun | eggs | أفطر البيض. | | bayḍ | I have eggs for breakfast.
فاكِهة | noun | fruit | آكل الفاكهة كل يوم. | | fākiha | I eat fruit every day.
عَصير | noun | juice | عصير برتقال | | ʿaṣīr | orange juice
فُطور | noun | breakfast | الفطور جاهز. | | fuṭūr | Breakfast is ready.`,
u9: `
قَميص | noun | shirt | قميص أبيض | | qamīṣ | a white shirt
حَقيبة | noun | bag | حقيبة جديدة | | ḥaqība | a new bag
حِذاء | noun | shoes | هذا الحذاء غالٍ. | | ḥidhāʾ | These shoes are expensive.
نُقود | noun | money | ليس عندي نقود. | | nuqūd | I have no money.
دَفَعَ - يَدْفَع | verb | to pay | أدفع بالبطاقة. | | dafaʿa – yadfaʿ | I pay by card.
أبْيَض | adjective | white | قميص أبيض | | abyaḍ | a white shirt
أسْوَد | adjective | black | حقيبة سوداء | | aswad | a black bag`,
u10: `
مَكْتَبة | noun | library; bookshop | المكتبة بجانب المدرسة. | | maktaba | The library is next to the school.
مَطار | noun | airport | أذهب إلى المطار. | | maṭār | I'm going to the airport.
مَحَطّة | noun | station | محطة القطار | | maḥaṭṭa | the train station
مَدْرَسة | noun | school | المدرسة قريبة. | | madrasa | The school is near.
مَسْجِد | noun | mosque | المسجد كبير وجميل. | | masjid | The mosque is big and beautiful.
حَديقة | noun | park, garden | نذهب إلى الحديقة. | | ḥadīqa | We go to the park.
يَمين / يَسار | noun | right / left | البنك على اليمين. | | yamīn / yasār | The bank is on the right.`,
u11: `
باب | noun | door | افتح الباب من فضلك. | | bāb | Open the door, please.
نافِذة | noun | window | النافذة كبيرة. | | nāfidha | The window is big.
سَرير | noun | bed | السرير مريح. | | sarīr | The bed is comfortable.
كُرْسِيّ | noun | chair | الكرسي بجانب الطاولة. | | kursī | The chair is next to the table.
مِفْتاح | noun | key | أين المفتاح؟ | | miftāḥ | Where is the key?
عَلى | preposition | on | على الطاولة | | ʿalā | on the table
تَحْت | preposition | under | تحت السرير | | taḥta | under the bed`,
u12: `
تَذْكِرة | noun | ticket | تذكرة قطار من فضلك. | | tadhkira | A train ticket, please.
سافَرَ - يُسافِر | verb | to travel | أحب أن أسافر. | | sāfara – yusāfir | I like to travel.
وَصَلَ - يَصِل | verb | to arrive | يصل القطار في الخامسة. | | waṣala – yaṣil | The train arrives at five.
سَريع | adjective | fast | القطار سريع. | | sarīʿ | The train is fast.
بَطيء | adjective | slow | الحافلة بطيئة. | | baṭīʾ | The bus is slow.
مِتْرو | noun | metro | أذهب بالمترو. | | mitrū | I go by metro.
عَمَل | noun | work | أذهب إلى العمل. | | ʿamal | I go to work.`,
u13: `
الرَّبيع | noun | spring | الربيع جميل. | | ar-rabīʿ | Spring is beautiful.
الخَريف | noun | autumn | في الخريف مطر. | | al-kharīf | In autumn there is rain.
ريح | noun | wind | الريح قوية. | | rīḥ | The wind is strong.
غائِم | adjective | cloudy | الجو غائم. | | ghāʾim | It is cloudy.
دَرَجة | noun | degree | ثلاثون درجة | | daraja | thirty degrees
جَوّ | noun | weather, air | الجو جميل اليوم. | | jaww | The weather is nice today.
جِدّاً | adverb | very | حار جداً | | jiddan | very hot`,
u14: `
تَغَدّى - يَتَغَدّى | verb | to have lunch | أتغدى في الواحدة. | | taghaddā – yataghaddā | I have lunch at one.
تَعَشّى - يَتَعَشّى | verb | to have dinner | نتعشى في الثامنة. | | taʿashshā – yataʿashshā | We have dinner at eight.
مَكْتَب | noun | office | أعمل في مكتب. | | maktab | I work in an office.
مَشْغول | adjective | busy | أنا مشغول اليوم. | | mashghūl | I'm busy today.
تَعْبان | adjective | tired | أنا تعبان. | | taʿbān | I'm tired.
أوَّلاً | adverb | first | أولاً أشرب القهوة. | | awwalan | First I drink coffee.
بَعْدَ | preposition | after | بعد العمل أرتاح. | | baʿda | After work I rest.`,
u15: `
قَرَأ - يَقْرَأ | verb | to read | أقرأ كتاباً. | | qaraʾa – yaqraʾ | I'm reading a book.
سَمِعَ - يَسْمَع | verb | to hear, listen | أسمع الموسيقى. | | samiʿa – yasmaʿ | I listen to music.
السِّباحة | noun | swimming | أحب السباحة. | | as-sibāḥa | I like swimming.
الطَّبْخ | noun | cooking | الطبخ هوايتي. | | aṭ-ṭabkh | Cooking is my hobby.
كِتاب | noun | book | هذا كتاب جيد. | | kitāb | This is a good book.
وَقْت الفَراغ | noun | free time | ماذا تفعل في وقت الفراغ؟ | | waqt al-farāgh | What do you do in your free time?
كَثيراً | adverb | a lot | أحبه كثيراً. | | kathīran | I like it a lot.`,
u16: `
ساعَدَ - يُساعِد | verb | to help | هل تستطيع أن تساعدني؟ | | sāʿada – yusāʿid | Can you help me?
سُؤال | noun | question | عندي سؤال. | | suʾāl | I have a question.
كَلِمة | noun | word | ما معنى هذه الكلمة؟ | | kalima | What does this word mean?
صَعْب | adjective | difficult | العربية ليست صعبة. | | ṣaʿb | Arabic is not difficult.
سَهْل | adjective | easy | هذا سهل. | | sahl | This is easy.
تَعَلَّمَ - يَتَعَلَّم | verb | to learn | أتعلم العربية. | | taʿallama – yataʿallam | I am learning Arabic.
بِبُطْء | phrase | slowly | تكلم ببطء من فضلك. | | bi-buṭʾ | Speak slowly, please.`,
u17: `
أرْسَلَ - يُرْسِل | verb | to send | سأرسل لك رسالة. | | arsala – yursil | I'll send you a message.
عُنْوان | noun | address | ما عنوانك؟ | | ʿunwān | What is your address?
صورة | noun | photo | أرسل لي صورة. | | ṣūra | Send me a photo.
دَعا - يَدْعو | verb | to invite | أدعوك إلى العشاء. | | daʿā – yadʿū | I'm inviting you to dinner.
مَوْجود | adjective | here, present | هل أحمد موجود؟ | | mawjūd | Is Ahmad there?
بَعْدَ غَد | phrase | the day after tomorrow | سأتصل بك بعد غد. | | baʿda ghad | I'll call you the day after tomorrow.
لَنْ | particle | will not | لن أتأخر. | | lan | I won't be late.`,
u18: `
خَرَجَ - يَخْرُج | verb | to go out | خرجت مع أصدقائي. | | kharaja – yakhruj | I went out with my friends.
اِشْتَرَيْتُ | verb | I bought | اشتريت قميصاً. | | ishtaraytu | I bought a shirt.
فَعَلَ - يَفْعَل | verb | to do | ماذا فعلت أمس؟ | | faʿala – yafʿal | What did you do yesterday?
كانَ - يَكون | verb | to be (past: was) | كان الطقس جميلاً. | | kāna – yakūn | The weather was nice.
اِمْتِحان | noun | exam | كان الامتحان سهلاً. | | imtiḥān | The exam was easy.
مَعاً | adverb | together | أكلنا معاً. | | maʿan | We ate together.
قَبْلَ | preposition | before, ago | قبل سنة | | qabla | a year ago`,
u19: `
شَرْبة | noun | soup | شربة عدس | | shurba | lentil soup
زُجاجة | noun | bottle | زجاجة ماء | | zujāja | a bottle of water
عَطْشان | adjective | thirsty | أنا عطشان. | | ʿaṭshān | I'm thirsty.
حُلْو | adjective / noun | sweet; dessert | ماذا عندكم من الحلو؟ | | ḥulw | What do you have for dessert?
طاوِلة لِشَخْصَيْن | phrase | a table for two | طاولة لشخصين من فضلك. | | ṭāwila li-shakhṣayn | A table for two, please.
تَفَضَّل | phrase | here you are; please (come in) | تفضل، هذه القائمة. | | tafaḍḍal | Here you are, this is the menu.
بالهَناء والشِّفاء | phrase | enjoy your meal | بالهناء والشفاء! | | bi-l-hanāʾ wa-sh-shifāʾ | Enjoy your meal!`
});

/* IF Lingo · Arabic A1 (Modern Standard) extras: one listening lesson for every unit, and the level test.
   Original IF Academy scripts, read by the device's Arabic voice; the script can be opened on the screen. */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var L = function (uid, title, intro, script, ex) { IFX.listening('ar-a1', uid, { title: title, intro: intro, script: script, ex: ex }); };
  var ah = 'أحمد', sa = 'سارة', ka = 'كريم', us = 'الأستاذة';

  L('u0', 'Is this a bank?', 'A visitor asks about the buildings in a street.', [
    m(ah, 'هل هذا بنك؟'), f(sa, 'لا، هذا فندق.'), m(ah, 'وأين البنك؟'), f(sa, 'البنك هنا.')],
    [K.mc('What is the first building?', ['a hotel', 'a bank', 'a café'], 0), K.mc('Where is the bank?', ['here', 'there', 'far'], 0), K.tf('The first building is a bank.', false)]);
  L('u1', 'Good morning', 'A student meets her teacher.', [
    f(sa, 'صباح الخير يا أستاذة.'), f(us, 'صباح النور يا سارة. كيف حالك؟'), f(sa, 'بخير، الحمد لله. وأنتِ؟'), f(us, 'بخير، شكراً.')],
    [K.mc('What time of day is it?', ['morning', 'evening', 'night'], 0), K.mc('How does the teacher answer صباح الخير?', ['صباح النور', 'مساء الخير', 'عفواً'], 0), K.tf('Sara is fine.', true)]);
  L('u2', 'Who is he?', 'Two students talk about a new classmate.', [
    f(sa, 'من هذا؟'), m(ka, 'هذا طالب جديد.'), f(sa, 'ما اسمه؟'), m(ka, 'اسمه يوسف.')],
    [K.mc('What is the new student’s name?', ['Yusuf', 'Karim', 'Ahmad'], 0), K.tf('He is a new teacher.', false), K.mc('Who asks the question?', ['Sara', 'Karim', 'Yusuf'], 0)]);
  L('u3', 'Where are you from?', 'Two people meet at a conference.', [
    m(ka, 'من أين أنتِ؟'), f('آنا', 'أنا من كازاخستان. وأنت؟'), m(ka, 'أنا مصري، من القاهرة.'), f('آنا', 'أهلاً وسهلاً!')],
    [K.mc('Where is Anna from?', ['Kazakhstan', 'Egypt', 'Russia'], 0), K.mc('Where is Karim from?', ['Cairo', 'Dubai', 'Kostanay'], 0), K.tf('Karim is Egyptian.', true)]);
  L('u4', 'My family', 'Ahmad talks about his family.', [
    m(ah, 'عائلتي ليست كبيرة. أبي اسمه علي وأمي اسمها مريم.'), m(ah, 'عندي أخت واحدة، اسمها ليلى. هي طالبة.'), m(ah, 'ليس عندي أخ.')],
    [K.mc('What is his mother’s name?', ['Maryam', 'Layla', 'Ali'], 0), K.mc('What does Layla do?', ['She is a student.', 'She is a teacher.', 'She is a doctor.'], 0), K.tf('Ahmad has a brother.', false)]);
  L('u5', 'How old?', 'A receptionist asks some questions.', [
    f('الموظفة', 'ما اسمك؟'), m(ka, 'كريم حسن.'), f('الموظفة', 'كم عمرك؟'), m(ka, 'عمري ثلاثون سنة.'), f('الموظفة', 'هل عندك أولاد؟'), m(ka, 'نعم، عندي بنتان.')],
    [K.mc('How old is Karim?', ['30', '13', '20'], 0), K.mc('How many daughters does he have?', ['2', '1', '3'], 0), K.tf('Karim’s surname is Hasan.', true)]);
  L('u6', 'When is your birthday?', 'Two friends talk.', [
    f(sa, 'متى عيد ميلادك يا أحمد؟'), m(ah, 'يوم الخميس.'), f(sa, 'الخميس؟ غداً!'), m(ah, 'نعم، اليوم الأربعاء.'), f(sa, 'عيد ميلاد سعيد!')],
    [K.mc('When is Ahmad’s birthday?', ['Thursday', 'Wednesday', 'Friday'], 0), K.mc('What day is it today?', ['Wednesday', 'Thursday', 'Sunday'], 0), K.tf('His birthday is tomorrow.', true)]);
  L('u7', 'What time is it?', 'Two colleagues check the time.', [
    m(ka, 'كم الساعة الآن؟'), f(sa, 'الساعة العاشرة إلا ربعاً.'), m(ka, 'متى الاجتماع؟'), f(sa, 'في الساعة العاشرة والنصف.')],
    [K.mc('What time is it now?', ['9:45', '10:15', '10:30'], 0), K.mc('When is the meeting?', ['10:30', '10:00', '9:30'], 0), K.tf('The meeting is in 45 minutes.', true)]);
  L('u8', 'In a café', 'A customer orders.', [
    m('النادل', 'أهلاً! ماذا تريدين؟'), f(sa, 'أريد شاياً بالحليب، من فضلك.'), m('النادل', 'هل تريدين أن تأكلي شيئاً؟'), f(sa, 'نعم، أريد خبزاً وجبناً.')],
    [K.mc('What does Sara drink?', ['tea with milk', 'coffee', 'juice'], 0), K.mc('What does she eat?', ['bread and cheese', 'chicken', 'nothing'], 0), K.tf('Sara orders coffee.', false)]);
  L('u9', 'How much is it?', 'Ahmad buys a shirt.', [
    m(ah, 'بكم هذا القميص؟'), f('البائعة', 'بعشرين دولاراً.'), m(ah, 'هذا غالٍ. وهذا القميص الأبيض؟'), f('البائعة', 'بعشرة دولارات.'), m(ah, 'طيب، أشتري الأبيض.')],
    [K.mc('How much is the first shirt?', ['$20', '$10', '$12'], 0), K.mc('Which shirt does Ahmad buy?', ['the white one', 'the first one', 'none'], 0), K.tf('The white shirt is cheaper.', true)]);
  L('u10', 'Where is the hospital?', 'A visitor asks for directions.', [
    f('آنا', 'عفواً، أين المستشفى؟'), m('رجل', 'المستشفى في شارع الجامعة، بجانب الحديقة.'), f('آنا', 'هل هو بعيد؟'), m('رجل', 'لا، قريب. خمس دقائق مشياً.')],
    [K.mc('What is Anna looking for?', ['the hospital', 'the park', 'the university'], 0), K.mc('Where is it?', ['next to the park', 'behind the bank', 'opposite the hotel'], 0), K.mc('How far is it?', ['5 minutes on foot', '15 minutes by car', 'very far'], 0)]);
  L('u11', 'Where is the key?', 'Karim can’t find his key.', [
    m(ka, 'أمي، أين مفتاحي؟'), f('الأم', 'على الطاولة في المطبخ.'), m(ka, 'لا، ليس على الطاولة.'), f('الأم', 'انظر تحت الكرسي.'), m(ka, 'نعم، هنا!')],
    [K.mc('What is Karim looking for?', ['his key', 'his phone', 'his bag'], 0), K.mc('Where is it?', ['under the chair', 'on the table', 'in the bedroom'], 0), K.tf('It was on the kitchen table.', false)]);
  L('u12', 'How do you go to work?', 'Two colleagues talk.', [
    f(sa, 'كيف تذهب إلى العمل يا كريم؟'), m(ka, 'أذهب بالسيارة. وأنتِ؟'), f(sa, 'أنا أذهب مشياً، البيت قريب.'), m(ka, 'أنتِ محظوظة!')],
    [K.mc('How does Karim go to work?', ['by car', 'on foot', 'by bus'], 0), K.mc('How does Sara go?', ['on foot', 'by metro', 'by car'], 0), K.tf('Sara’s home is far from work.', false)]);
  L('u13', 'The weather report', 'Listen to tomorrow’s weather.', [
    f('النشرة', 'غداً في القاهرة الجو حار، خمس وثلاثون درجة.'), f('النشرة', 'في عمّان الجو غائم وبارد قليلاً.'), f('النشرة', 'وفي بيروت مطر.')],
    [K.mc('What is the weather in Cairo?', ['hot, 35°', 'rainy', 'cloudy'], 0), K.mc('Where will it rain?', ['Beirut', 'Cairo', 'Amman'], 0), K.tf('It will be cloudy in Amman.', true)]);
  L('u14', 'My day', 'Sara talks about her day.', [
    f(sa, 'أستيقظ في السادسة والنصف.'), f(sa, 'أفطر ثم أذهب إلى الجامعة في الثامنة.'), f(sa, 'أرجع إلى البيت في الثالثة.'), f(sa, 'في المساء أدرس، وأنام في الحادية عشرة.')],
    [K.mc('When does Sara wake up?', ['6:30', '8:00', '7:00'], 0), K.mc('When does she come home?', ['at 3', 'at 8', 'at 11'], 0), K.tf('Sara studies in the evening.', true)]);
  L('u15', 'What do you like?', 'Two friends talk about free time.', [
    m(ah, 'هل تحبين كرة القدم؟'), f(sa, 'لا، أحب السباحة.'), m(ah, 'أنا أيضاً أحب السباحة!'), f(sa, 'هل نذهب يوم الجمعة؟'), m(ah, 'نعم!')],
    [K.mc('Does Sara like football?', ['no', 'yes', 'a little'], 0), K.mc('What do they both like?', ['swimming', 'football', 'films'], 0), K.mc('When will they go?', ['Friday', 'Saturday', 'Thursday'], 0)]);
  L('u16', 'Can you cook?', 'Two flatmates talk.', [
    f(sa, 'هل تستطيع أن تطبخ؟'), m(ka, 'نعم، قليلاً. أعرف كيف أطبخ الأرز.'), f(sa, 'أنا لا أعرف الطبخ.'), m(ka, 'لا مشكلة، سأطبخ غداً.')],
    [K.mc('What can Karim cook?', ['rice', 'fish', 'nothing'], 0), K.tf('Sara can cook well.', false), K.mc('When will Karim cook?', ['tomorrow', 'today', 'on Friday'], 0)]);
  L('u17', 'A phone call', 'Ahmad calls Karim.', [
    m(ka, 'ألو؟'), m(ah, 'ألو، كريم؟ أنا أحمد.'), m(ka, 'أهلاً يا أحمد! كيف حالك؟'), m(ah, 'بخير. سنذهب إلى المطعم يوم السبت. هل تأتي؟'), m(ka, 'نعم، طبعاً! سأتصل بك يوم الجمعة.')],
    [K.mc('Where are they going on Saturday?', ['to a restaurant', 'to the cinema', 'to the park'], 0), K.tf('Karim will come.', true), K.mc('When will Karim call?', ['Friday', 'Saturday', 'today'], 0)]);
  L('u18', 'Last week', 'Two friends meet on Sunday.', [
    f(sa, 'ماذا فعلت يوم الجمعة؟'), m(ah, 'زرت أبي وأمي، وأكلنا معاً.'), f(sa, 'وفي المساء؟'), m(ah, 'شاهدت فيلماً في البيت. لم أخرج.')],
    [K.mc('Who did Ahmad visit?', ['his parents', 'his friend', 'his teacher'], 0), K.mc('What did he do in the evening?', ['watched a film at home', 'went out', 'studied'], 0), K.tf('Ahmad went out in the evening.', false)]);
  L('u19', 'At the restaurant', 'Two friends order dinner.', [
    m('النادل', 'أهلاً وسهلاً! ماذا تريدون؟'), f(sa, 'أريد سمكاً مع أرز.'), m(ah, 'وأنا أريد دجاجاً وسلطة.'), m('النادل', 'وماذا تشربون؟'), f(sa, 'عصير برتقال، من فضلك.')],
    [K.mc('What does Sara order?', ['fish with rice', 'chicken', 'salad'], 0), K.mc('What does Ahmad order?', ['chicken and salad', 'fish', 'soup'], 0), K.tf('They order orange juice.', true)]);

  var n = 0, T = function (q, right, w1, w2) { var o = [w1, w2]; o.splice(n++ % 3, 0, right); return { t: 'mc', q: q, o: o, a: o.indexOf(right) }; };
  var IDS = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19'];
  IFX.units('ar-a1', [{ id: 't1', title: 'Arabic A1 level test', topic: 'Level test', lessons: [{ id: 't', type: 'test', title: 'Arabic A1 level test (Modern Standard)', mins: 25, ex: [
    T('Arabic is written…', 'right to left', 'left to right', 'top to bottom'), T('— السلام عليكم. — …', 'وعليكم السلام.', 'مع السلامة.', 'صباح النور.'), T('“شكراً” means…', 'thank you', 'please', 'goodbye'),
    T('I am a student. (a man) = …', 'أنا طالب.', 'أنا هو طالب.', 'أنا طالبة.'), T('What is your name? (to a man) = …', 'ما اسمكَ؟', 'ما اسمكِ؟', 'من اسمك؟'), T('She is Egyptian. = هي ___.', 'مصرية', 'مصري', 'مصر'),
    T('my sister = …', 'أختي', 'أختك', 'أخته'), T('I have a brother. = ___ أخ.', 'عندي', 'أنا', 'لي هو'), T('٥ = …', '5', '4', '6'),
    T('How old are you? = …', 'كم عمرك؟', 'كم أنت؟', 'ما عمر كم؟'), T('Friday = …', 'الجمعة', 'السبت', 'الأحد'), T('the sun = …', 'الشمس', 'شمس ال', 'ال شمس'),
    T('It is 3:30. = الساعة الثالثة ___.', 'والنصف', 'والربع', 'إلا ربعاً'), T('She drinks tea. = هي ___ الشاي.', 'تشرب', 'يشرب', 'أشرب'), T('I don’t drink coffee. = ___ أشرب القهوة.', 'لا', 'لم', 'لن'),
    T('this bag (f) = ___ الحقيبة', 'هذه', 'هذا', 'هي'), T('a new shirt = …', 'قميص جديد', 'جديد قميص', 'قميص جديدة'), T('There is a pharmacy here. = ___ صيدلية هنا.', 'هناك', 'هنا', 'في'),
    T('the bedroom = …', 'غرفة النوم', 'الغرفة النوم', 'نوم الغرفة'), T('by train = …', 'بالقطار', 'إلى القطار', 'في القطار'), T('very cold = …', 'بارد جداً', 'جداً بارد', 'بارد كثير'),
    T('They work. = هم ___.', 'يعملون', 'يعمل', 'نعمل'), T('I like reading. = أحب ___.', 'القراءة', 'أقرأ القراءة', 'قراءة أنا'), T('I can swim. = أستطيع ___ أسبح.', 'أن', 'إلى', 'في'),
    T('I don’t understand. = …', 'لا أفهم.', 'لم فهم.', 'أفهم لا.'), T('I will call you. = ___أتصل بك.', 'سـ', 'لم', 'لا'), T('I wrote. = …', 'كتبتُ', 'كتبَ', 'أكتب'),
    T('I didn’t go. = …', 'لم أذهب.', 'لا ذهبت.', 'لن ذهبت.'), T('We studied. = …', 'درسنا', 'درسوا', 'ندرس'), T('The bill, please. = …', 'الحساب من فضلك.', 'القائمة من فضلك.', 'الطبق من فضلك.')] }] }]);
  IFX.order('ar-a1', IDS.concat(['t1']));
})();
