/* IF Lingo · Arabic A1 · Egyptian (al-ʿāmmiyya al-maṣriyya): an original IF Academy course for people who speak English.
   The spoken Arabic of Egypt, understood across the Arab world through Egyptian films, TV and songs.
   Word lines: word | part of speech | meaning in English | example | (empty) | how to say it | the example in English.
   How to say it: ʿ = ʿayn (from the throat) · ʾ = a short stop (in Cairo the letter ق is said like this) · ḥ = a strong h ·
   kh = loch · gh = a French r · g = ج (Cairo) · ā ī ū ē ō = long vowels.
   Readings: each line in Arabic, then the same line in Latin letters. Copied to app/courses by tools/lingo/build-ar.py. */
IFX.course({
  id: 'ar-eg-a1', track: 'lang', lang: 'ar-EG', level: 'A1', next: 'A2', icon: '🇪🇬',
  title: 'Arabic A1 · Egyptian', sub: 'العامية المصرية · spoken Arabic · CEFR A1',
  blurb: 'The Arabic people speak in Cairo, and the most widely understood dialect in the Arab world. Read the letters, then greet people, talk about your family, numbers and time, order food, shop, find your way and talk about your day: 300 words, 20 grammar points, listening in every unit and a level test, explained in English.',
  units: []
});
(function () {
  var k = IFX.k;
  IFX.make('ar-eg-a1', [
    { id: 'u0', t: 'الحروف · Letters and sounds', topic: 'Alphabet',
      v: ['Words you already know', `
تاكسي | noun | taxi | ده تاكسي. | | taksi | This is a taxi.
أوتوبيس | noun | bus | الأوتوبيس هنا. | | otobīs | The bus is here.
تليفون | noun | telephone | ده تليفوني. | | tilifōn | This is my phone.
موبايل | noun | mobile phone | الموبايل فين؟ | | mobāyl | Where is the mobile?
شاي | noun | tea | شاي، لو سمحت. | | shāy | Tea, please.
قهوة | noun | coffee | قهوة مظبوط. | | ʾahwa | Coffee with a little sugar.
كمبيوتر | noun | computer | ده كمبيوتر جديد. | | kombyūtar | This is a new computer.
هنا | adverb | here | أنا هنا. | | hina | I'm here.`],
      g: ['Arabic letters, Egyptian sounds', '<p>Egyptian is written with the same <b>28 Arabic letters</b>, from <b>right to left</b>, and most letters join the next one. Six letters never join the letter after them: <b>ا د ذ ر ز و</b>.</p><p>In Cairo some letters sound different from Modern Standard Arabic:</p><table><tr><th>Letter</th><th>Standard</th><th>Egyptian</th><th>Example</th></tr><tr><td>ج</td><td>j</td><td><b>g</b></td><td>جميل <b>g</b>amīl (beautiful)</td></tr><tr><td>ق</td><td>q</td><td><b>ʾ</b> (a short stop)</td><td>قهوة <b>ʾ</b>ahwa (coffee)</td></tr><tr><td>ث</td><td>th</td><td><b>t</b> or <b>s</b></td><td>تلاتة <b>t</b>alāta (three)</td></tr><tr><td>ذ</td><td>dh</td><td><b>d</b> or <b>z</b></td><td>ده <b>d</b>a (this)</td></tr></table><p>Everyday Egyptian is usually written without vowel marks, and people often spell words as they say them (تلاتة, not ثلاثة). The Latin letters under each word show how to say it.</p>', [
        k.mc('In Cairo, the letter ج is said…', ['g', 'j', 'y'], 0),
        k.mc('قهوة (coffee) in Egyptian is said…', ['ʾahwa', 'qahwa', 'gahwa'], 0),
        k.mc('Arabic is written…', ['right to left', 'left to right', 'top to bottom'], 0),
        k.mc('Which letter never joins the next one?', ['ر', 'ب', 'س'], 0),
        k.tf('Egyptians often write words the way they say them.', true),
        k.mc('“here” = …', ['هنا', 'هناك', 'ده'], 0)]],
      r: ['In the street', 'أحمد: ده بنك؟\nAḥmad: Da bank?\n\nسارة: لا، ده فندق. البنك هناك.\nSāra: La, da funduʾ. El-bank hināk.\n\nأحمد: شكراً!\nAḥmad: Shukran!\n\n(ده da = this · لا la = no · فندق funduʾ = hotel · هناك hināk = there)', [
        k.mc('What is the first building?', ['a hotel', 'a bank', 'a café'], 0), k.mc('Where is the bank?', ['there', 'here', 'next to the hotel'], 0), k.tf('Ahmad says thank you.', true)]] },

    { id: 'u1', t: 'إزيك؟ · How are you?', topic: 'Greetings',
      v: ['Hello, thank you, goodbye', `
أهلاً | greeting | hi, welcome | أهلاً يا سارة! | | ahlan | Hi, Sara!
إزيك | phrase | how are you? | إزيك يا أحمد؟ | | izzayyak (m) / izzayyik (f) | How are you, Ahmad?
كويس | adjective | good, fine | أنا كويس، الحمد لله. | | kwayyis (m) / kwayyisa (f) | I'm fine, thank God.
صباح الخير | greeting | good morning | صباح الخير يا ماما. | | ṣabāḥ el-khēr | Good morning, Mum.
مساء الخير | greeting | good evening | مساء الخير! | | masāʾ el-khēr | Good evening!
شكراً | word | thank you | شكراً قوي. | | shukran | Thank you very much.
العفو | word | you're welcome | —شكراً. —العفو. | | el-ʿafw | —Thank you. —You're welcome.
مع السلامة | phrase | goodbye | مع السلامة يا كريم! | | maʿa s-salāma | Goodbye, Karim!`],
      g: ['Greetings and their answers; man or woman?', '<p>Egyptian greetings come in pairs:</p><table><tr><th>You hear</th><th>You answer</th></tr><tr><td>صباح الخير ṣabāḥ el-khēr</td><td><b>صباح النور</b> ṣabāḥ en-nūr</td></tr><tr><td>مساء الخير masāʾ el-khēr</td><td><b>مساء النور</b> masāʾ en-nūr</td></tr><tr><td>السلام عليكم</td><td><b>وعليكم السلام</b></td></tr><tr><td>إزيك؟ izzayyak?</td><td><b>كويس، الحمد لله</b> kwayyis, el-ḥamdu li-llāh</td></tr><tr><td>شكراً shukran</td><td><b>العفو</b> el-ʿafw</td></tr></table><p>Words for “you” change for a man or a woman: <b>إزيك</b> izzayy<b>ak</b> (to a man) · izzayy<b>ik</b> (to a woman). The answer changes too: <b>كويس</b> kwayyis (a man) · <b>كويسة</b> kwayyisa (a woman).</p><p><b>يا yā</b> before a name = calling someone: <b>يا</b> سارة!</p>', [
        k.mc('— صباح الخير! — …', ['صباح النور!', 'مساء الخير!', 'العفو!'], 0),
        k.mc('— شكراً! — …', ['العفو.', 'أهلاً.', 'مع السلامة.'], 0),
        k.mc('A woman says “I’m fine”: أنا ___.', ['كويسة', 'كويس', 'كويسين'], 0),
        k.mc('How are you? (to a woman) is said…', ['izzayyik', 'izzayyak', 'izzayyu'], 0),
        k.tf('مع السلامة means goodbye.', true),
        k.mc('Thank you very much. = شكراً ___.', ['قوي', 'كويس', 'أهلاً'], 0)]],
      r: ['At the language centre', 'سارة: صباح الخير يا أستاذ!\nSāra: Ṣabāḥ el-khēr ya ustāz!\n\nالأستاذ: صباح النور يا سارة! إزيك؟\nEl-ustāz: Ṣabāḥ en-nūr ya Sāra! Izzayyik?\n\nسارة: كويسة، الحمد لله. وحضرتك؟\nSāra: Kwayyisa, el-ḥamdu li-llāh. W-ḥaḍretak?\n\nالأستاذ: الحمد لله، تمام.\nEl-ustāz: El-ḥamdu li-llāh, tamām.\n\n(أستاذ ustāz = teacher, sir · حضرتك ḥaḍretak = you (polite) · تمام tamām = fine, perfect)', [
        k.mc('What time of day is it?', ['morning', 'evening', 'night'], 0), k.mc('How is Sara?', ['fine', 'tired', 'ill'], 0), k.tf('Sara uses the polite “you” (حضرتك) with the teacher.', true)]] },

    { id: 'u2', t: 'اسمك إيه؟ · What’s your name?', topic: 'Names',
      v: ['Names and people', `
اسم | noun | name | اسمي أحمد. | | ism | My name is Ahmad.
إيه | question word | what | اسمك إيه؟ | | ēh | What's your name?
مين | question word | who | ده مين؟ | | mīn | Who is this?
أنا | pronoun | I | أنا طالب. | | ana | I'm a student.
إنت / إنتي | pronoun | you (m / f) | إنتي مصرية؟ | | inta / inti | Are you Egyptian?
هو / هي | pronoun | he / she | هي صاحبتي. | | huwwa / hiyya | She's my friend.
طالب / طالبة | noun | student (m / f) | سارة طالبة. | | ṭālib / ṭāliba | Sara is a student.
مدرس / مدرسة | noun | teacher (m / f) | أحمد مدرس. | | mudarris / mudarrisa | Ahmad is a teacher.`],
      g: ['No “is”; question words go at the end', '<p>Like Modern Standard Arabic, Egyptian has no word for am / is / are: <b>أنا طالب.</b> ana ṭālib = I’m a student.</p><p>In Egyptian, the <b>question word usually goes at the end</b>, where the answer would be:</p><ul><li>اسمك <b>إيه</b>؟ ismak ēh? What’s your name? — اسمي <b>سارة</b>.</li><li>ده <b>مين</b>؟ da mīn? Who’s this? — ده <b>كريم</b>.</li></ul><p>A yes/no question is just a statement with a question voice: إنت طالب؟ inta ṭālib? Are you a student?</p><p>My / your name: اسم<b>ي</b> ismī · اسم<b>ك</b> ism<b>ak</b> (m) / ism<b>ik</b> (f).</p><p>This / that: <b>ده</b> da (m) · <b>دي</b> di (f).</p>', [
        k.mc('What’s your name? = …', ['اسمك إيه؟', 'إيه اسمك إيه؟', 'مين اسمك؟'], 0),
        k.mc('Who’s this? (a man) = …', ['ده مين؟', 'مين دي إيه؟', 'إيه ده مين؟'], 0),
        k.mc('She is a teacher. = هي ___.', ['مدرسة', 'مدرس', 'طالب'], 0),
        k.mc('this (a woman) = …', ['دي', 'ده', 'هو'], 0),
        k.tf('In Egyptian, question words often come at the end.', true),
        k.ord('اسمي سارة')]],
      r: ['A new classmate', 'كريم: أهلاً! أنا كريم. اسمك إيه؟\nKarīm: Ahlan! Ana Karīm. Ismik ēh?\n\nسارة: أهلاً! اسمي سارة.\nSāra: Ahlan! Ismī Sāra.\n\nكريم: إنتي مدرسة؟\nKarīm: Inti mudarrisa?\n\nسارة: لا، أنا طالبة. وده مين؟\nSāra: La, ana ṭāliba. W-da mīn?\n\nكريم: ده الأستاذ عمر.\nKarīm: Da l-ustāz ʿOmar.', [
        k.mc('What is the woman’s name?', ['Sara', 'Omar', 'Karim'], 0), k.tf('Sara is a teacher.', false), k.mc('Who is Omar?', ['the teacher', 'a student', 'Karim’s brother'], 0)]] },

    { id: 'u3', t: 'إنت منين؟ · Where are you from?', topic: 'Countries',
      v: ['Countries and languages', `
منين | question word | from where | إنت منين؟ | | minēn | Where are you from?
من | preposition | from | أنا من كازاخستان. | | min | I'm from Kazakhstan.
مصر | noun | Egypt; Cairo | أنا من مصر. | | maṣr | I'm from Egypt.
مصري / مصرية | adjective | Egyptian | هو مصري. | | maṣri / maṣreyya | He's Egyptian.
كازاخستان | noun | Kazakhstan | كازاخستان كبيرة. | | kazakhistān | Kazakhstan is big.
روسي / روسية | adjective | Russian | هي روسية. | | rūsi / rusiyya | She's Russian.
عربي | noun / adjective | Arabic; Arab | بتكلم عربي شوية. | | ʿarabi | I speak a little Arabic.
بلد | noun | country; hometown | بلدك فين؟ | | balad | Where is your hometown?`],
      g: ['منين and nationalities', '<p><b>إنت منين؟</b> inta minēn? (m) · <b>إنتي منين؟</b> inti minēn? (f) — Where are you from? — أنا <b>من</b> كازاخستان.</p><p>In Egypt, <b>مصر Maṣr</b> means both Egypt and Cairo.</p><p>Nationalities add <b>-i</b> (a man) or <b>-iyya / -eyya</b> (a woman): مصر<b>ي</b> maṣri / مصر<b>ية</b> maṣreyya · روس<b>ي</b> rūsi / روس<b>ية</b> rusiyya · كازاخستان<b>ي</b> kazakhistāni.</p><p>Languages need no “the” in Egyptian: بتكلم <b>عربي</b> (I speak Arabic) · <b>روسي</b> · <b>إنجليزي</b>.</p><p><b>شوية</b> shwayya = a little: بتكلم عربي <b>شوية</b>.</p>', [
        k.mc('Where are you from? (to a woman) = …', ['إنتي منين؟', 'إنت منين؟', 'منين هي؟'], 0),
        k.mc('She is Egyptian. = هي ___.', ['مصرية', 'مصري', 'مصر'], 0),
        k.mc('I speak a little Arabic. = بتكلم عربي ___.', ['شوية', 'قوي', 'منين'], 0),
        k.mc('In Egypt, “Maṣr” can mean…', ['Egypt or Cairo', 'only Egypt', 'Alexandria'], 0),
        k.tf('In Egyptian you say “بتكلم عربي”, without “the”.', true),
        k.ord('أنا من كازاخستان')]],
      r: ['At a party in Cairo', 'كريم: إنتي منين يا آنا؟\nKarīm: Inti minēn ya Āna?\n\nآنا: أنا من كازاخستان، من كوستاناي. وإنت؟\nĀna: Ana min Kazakhistān, min Kostanāy. W-inta?\n\nكريم: أنا مصري، من إسكندرية. إنتي بتتكلمي عربي؟\nKarīm: Ana maṣri, min Iskandariyya. Inti bitikallimi ʿarabi?\n\nآنا: شوية بس. بتكلم روسي وكازاخي وإنجليزي.\nĀna: Shwayya bass. Batkallim rūsi w-kazākhi w-ingilīzi.\n\n(إسكندرية = Alexandria · بتتكلمي = you (f) speak · بس bass = only · بتكلم = I speak)', [
        k.mc('Where is Anna from?', ['Kostanay', 'Alexandria', 'Cairo'], 0), k.mc('Where is Karim from?', ['Alexandria', 'Cairo', 'Kostanay'], 0), k.mc('How much Arabic does Anna speak?', ['only a little', 'very well', 'none'], 0)]] },

    { id: 'u4', t: 'عيلتي · My family', topic: 'Family',
      v: ['Family', `
عيلة | noun | family | عيلتي كبيرة. | | ʿēla | My family is big.
بابا | noun | dad | بابا دكتور. | | bāba | My dad is a doctor.
ماما | noun | mum | ماما مدرسة. | | māma | My mum is a teacher.
أخ | noun | brother | عندي أخ واحد. | | akh | I have one brother.
أخت | noun | sister | أختي طالبة. | | ukht | My sister is a student.
ابن | noun | son | ده ابني. | | ibn | This is my son.
بنت | noun | daughter; girl | عندهم بنت. | | bint | They have a daughter.
عندي | phrase | I have | عندي أختين. | | ʿandi | I have two sisters.`],
      g: ['My, your…: endings; عندي = I have; مش', '<p>Possessive endings in Egyptian:</p><table><tr><td>my</td><td>-i</td><td>بيت<b>ي</b> bēti</td></tr><tr><td>your (m)</td><td>-ak</td><td>بيت<b>ك</b> bēt<b>ak</b></td></tr><tr><td>your (f)</td><td>-ik</td><td>بيت<b>ك</b> bēt<b>ik</b></td></tr><tr><td>his</td><td>-uh</td><td>بيت<b>ه</b> bēt<b>uh</b></td></tr><tr><td>her</td><td>-ha</td><td>بيت<b>ها</b> bet<b>ha</b></td></tr></table><p>Words ending in <b>ة</b> take a <b>t</b>: عيلة → عيل<b>ت</b>ي ʿelti (my family).</p><p><b>عند</b> + ending = to have: <b>عندي</b> ʿandi (I have) · <b>عندك</b> ʿandak / ʿandik · <b>عنده</b> ʿanduh · <b>عندها</b> ʿandaha.</p><p>Not have: <b>معنديش</b> maʿandīsh (I don’t have). Not (with nouns and adjectives): <b>مش</b> mish: أنا <b>مش</b> مدرس.</p>', [
        k.mc('my sister = …', ['أختي', 'أختك', 'أخته'], 0),
        k.mc('I don’t have a brother. = ___ أخ.', ['معنديش', 'مش عندي', 'لا عندي'], 0),
        k.mc('I’m not a teacher. = أنا ___ مدرس.', ['مش', 'معنديش', 'لا'], 0),
        k.mc('her mum = …', ['مامتها', 'مامته', 'مامتي'], 0),
        k.tf('عنده means “he has”.', true),
        k.ord('عندي أخ وأختين')]],
      r: ['A family photo', 'دي عيلتي. بابا اسمه محمد، هو دكتور. ماما اسمها فاطمة، هي مدرسة. عندي أخ واحد، اسمه علي، هو طالب في الجامعة. وعندي أخت صغيرة، اسمها مريم. أنا معنديش ولاد.\nDi ʿelti. Bāba ismuh Maḥammad, huwwa doktōr. Māma ismaha Faṭma, hiyya mudarrisa. ʿAndi akh wāḥid, ismuh ʿAli, huwwa ṭālib fi l-gamʿa. W-ʿandi ukht ṣughayyara, ismaha Maryam. Ana maʿandīsh wilād.\n\n(دكتور = doctor · الجامعة el-gamʿa = the university · صغيرة = little, young · ولاد = children)', [
        k.mc('What does the father do?', ['He is a doctor.', 'He is a teacher.', 'He is a student.'], 0), k.mc('What is the sister’s name?', ['Maryam', 'Fatma', 'Ali'], 0), k.tf('The writer has children.', false)]] },

    { id: 'u5', t: 'الأرقام · Numbers and age', topic: 'Numbers',
      v: ['Numbers', `
واحد | number | one (١) | عندي أخ واحد. | | wāḥid | I have one brother.
اتنين | number | two (٢) | عندي اتنين. | | itnēn | I have two.
تلاتة | number | three (٣) | تلات أيام | | talāta | three days
خمسة | number | five (٥) | خمس جنيه | | khamsa | five pounds
عشرة | number | ten (١٠) | عشر دقايق | | ʿashara | ten minutes
كام | question word | how many, how much | عندك كام سنة؟ | | kām | How old are you?
سنة | noun | year | عندي عشرين سنة. | | sana | I'm twenty.
عشرين | number | twenty (٢٠) | عشرين جنيه | | ʿishrīn | twenty pounds`],
      g: ['Numbers 0–20; how old are you?', '<p>٠ صفر ṣifr · ١ واحد wāḥid · ٢ اتنين itnēn · ٣ تلاتة talāta · ٤ أربعة arbaʿa · ٥ خمسة khamsa · ٦ ستة sitta · ٧ سبعة sabʿa · ٨ تمانية tamanya · ٩ تسعة tisʿa · ١٠ عشرة ʿashara · ١١ حداشر ḥidāshar · ١٢ اتناشر itnāshar · ١٥ خمستاشر khamastāshar · ٢٠ عشرين ʿishrīn</p><p>Before a noun, 3–10 lose their -a: <b>تلات</b> أيام talat ayyām (three days) · <b>خمس</b> دقايق.</p><p>After <b>كام</b> the noun is singular: <b>كام</b> أخ؟ How many brothers?</p><p>Age uses <b>عند</b>: <b>عندك كام سنة؟</b> ʿandak kām sana? (How many years do you have?) — <b>عندي</b> عشرين سنة.</p>', [
        k.mc('How old are you? = …', ['عندك كام سنة؟', 'إنت كام سنة؟', 'كام عندك؟ سنة'], 0),
        k.mc('I’m 20. = ___ عشرين سنة.', ['عندي', 'أنا', 'عمري هو'], 0),
        k.mc('two in Egyptian = …', ['اتنين', 'اثنان', 'تنين'], 0),
        k.mc('three days = ___ أيام', ['تلات', 'تلاتة', 'تالت'], 0),
        k.tf('كام means “how many / how much”.', true),
        k.mc('١٢ = …', ['اتناشر', 'عشرين', 'اتنين'], 0)]],
      r: ['At the doctor', 'الدكتور: اسمك إيه؟\nEd-doktōr: Ismik ēh?\n\nليلى: اسمي ليلى أحمد.\nLēla: Ismī Lēla Aḥmad.\n\nالدكتور: عندك كام سنة؟\nEd-doktōr: ʿAndik kām sana?\n\nليلى: عندي خمسة وتلاتين سنة.\nLēla: ʿAndi khamsa w-talatīn sana.\n\nالدكتور: عندك ولاد؟\nEd-doktōr: ʿAndik wilād?\n\nليلى: أيوه، عندي ولدين: عمر عنده عشر سنين ويوسف عنده سبع سنين.\nLēla: Aywa, ʿandi waladēn: ʿOmar ʿanduh ʿashar sinīn w-Yūsef ʿanduh sabaʿ sinīn.\n\n(أيوه aywa = yes · ولدين = two boys · سنين = years)', [
        k.mc('How old is Layla?', ['35', '25', '53'], 0), k.mc('How many children does she have?', ['2', '1', '3'], 0), k.mc('How old is Omar?', ['10', '7', '5'], 0)]] },

    { id: 'u6', t: 'النهارده إيه؟ · Days', topic: 'Dates',
      v: ['Days', `
النهارده | adverb | today | النهارده الجمعة. | | en-naharda | Today is Friday.
بكرة | adverb | tomorrow | أشوفك بكرة! | | bukra | See you tomorrow!
امبارح | adverb | yesterday | امبارح كان الخميس. | | imbāriḥ | Yesterday was Thursday.
يوم | noun | day | يوم السبت | | yōm | Saturday
أسبوع | noun | week | الأسبوع ده | | usbūʿ | this week
شهر | noun | month | الشهر الجاي | | shahr | next month
الجمعة | noun | Friday | يوم الجمعة أجازة. | | eg-gumʿa | Friday is a day off.
عيد ميلاد | noun | birthday | عيد ميلاد سعيد! | | ʿīd milād | Happy birthday!`],
      g: ['Days of the week; “the” (el-)', '<p>Days: الحد el-ḥadd (Sunday) · الاتنين el-itnēn (Monday) · التلات et-talāt (Tuesday) · الأربع el-arbaʿ (Wednesday) · الخميس el-khamīs (Thursday) · الجمعة eg-gumʿa (Friday) · السبت es-sabt (Saturday).</p><p><b>ال</b> = <b>el-</b> in Egyptian. Before “sun letters” the l joins the next sound: السبت <b>es-sabt</b>, الشمس <b>esh-shams</b>. Because ج is g in Cairo, it is a sun letter too: الجمعة <b>eg-gumʿa</b>.</p><p>On Friday = <b>يوم الجمعة</b> yōm eg-gumʿa.</p><p>this week = الأسبوع <b>ده</b> (ده after the noun) · next week = الأسبوع <b>الجاي</b> · last week = الأسبوع <b>اللي فات</b>.</p>', [
        k.mc('today = …', ['النهارده', 'بكرة', 'امبارح'], 0),
        k.mc('yesterday = …', ['امبارح', 'بكرة', 'النهارده'], 0),
        k.mc('this week = …', ['الأسبوع ده', 'ده الأسبوع ده', 'أسبوع الده'], 0),
        k.mc('السبت is said…', ['es-sabt', 'el-sabt', 'is-sabt-el'], 0),
        k.tf('“الأسبوع الجاي” means “next week”.', true),
        k.ord('النهارده يوم الحد')]],
      r: ['A busy week', 'يوم الحد عندي امتحان. يوم التلات عيد ميلاد أختي. يوم الخميس هروح السوق مع ماما. ويوم الجمعة هرتاح في البيت.\nYōm el-ḥadd ʿandi imtiḥān. Yōm et-talāt ʿīd milād ukhti. Yōm el-khamīs haruḥ es-sūʾ maʿa māma. W-yōm eg-gumʿa hartāḥ fi l-bēt.\n\n(امتحان = exam · هروح = I will go · السوق = the market · هرتاح = I will rest)', [
        k.mc('What happens on Sunday?', ['an exam', 'a birthday', 'shopping'], 0), k.mc('Whose birthday is on Tuesday?', ['the sister’s', 'the mother’s', 'the writer’s'], 0), k.tf('The writer will rest at home on Friday.', true)]] },

    { id: 'u7', t: 'الساعة كام؟ · What time is it?', topic: 'Time',
      v: ['Time', `
الساعة | noun | the hour; o'clock; watch | الساعة تلاتة. | | es-sāʿa | It's three o'clock.
دلوقتي | adverb | now | إنت فين دلوقتي؟ | | dilwaʾti | Where are you now?
نص | noun | half | الساعة أربعة ونص. | | nuṣṣ | It's half past four.
ربع | noun | quarter | الساعة خمسة وربع. | | rubʿ | It's quarter past five.
الصبح | noun | in the morning | الساعة تمانية الصبح | | eṣ-ṣubḥ | 8 in the morning
بالليل | adverb | at night, in the evening | الساعة عشرة بالليل | | bi-l-lēl | 10 at night
دقيقة | noun | minute | عشر دقايق | | diʾīʾa | ten minutes
إمتى | question word | when | الدرس إمتى؟ | | imta | When is the lesson?`],
      g: ['Telling the time', '<p><b>الساعة كام؟</b> es-sāʿa kām? What time is it? Egyptian uses the plain numbers:</p><ul><li>الساعة <b>اتنين</b> 2:00 · الساعة <b>اتنين وربع</b> 2:15 · الساعة <b>اتنين ونص</b> 2:30 · الساعة <b>تلاتة إلا ربع</b> 2:45 · الساعة <b>اتنين وعشرة</b> 2:10</li></ul><p>Part of the day after the time: الساعة سبعة <b>الصبح</b> (7 am) · الساعة سبعة <b>بالليل</b> (7 pm) · <b>الضهر</b> eḍ-ḍuhr (noon) · <b>العصر</b> el-ʿaṣr (afternoon).</p><p><b>إمتى</b> usually goes at the end: الدرس <b>إمتى</b>؟ When is the lesson? — <b>الساعة</b> تسعة.</p>', [
        k.mc('What time is it? = …', ['الساعة كام؟', 'كام الساعة كام؟', 'إمتى الساعة؟'], 0),
        k.mc('4:30 = الساعة أربعة ___.', ['ونص', 'وربع', 'إلا ربع'], 0),
        k.mc('When is the film? = الفيلم ___؟', ['إمتى', 'فين', 'كام'], 0),
        k.mc('now = …', ['دلوقتي', 'بكرة', 'امبارح'], 0),
        k.tf('بالليل means “at night”.', true),
        k.ord('الدرس الساعة تسعة')]],
      r: ['Before the lesson', 'سارة: الساعة كام دلوقتي؟\nSāra: Es-sāʿa kām dilwaʾti?\n\nأحمد: الساعة تمانية وربع.\nAḥmad: Es-sāʿa tamanya w-rubʿ.\n\nسارة: والدرس إمتى؟\nSāra: W-id-dars imta?\n\nأحمد: الساعة تسعة.\nAḥmad: Es-sāʿa tisʿa.\n\nسارة: كويس، عندنا وقت نشرب قهوة.\nSāra: Kwayyis, ʿandina waʾt nishrab ʾahwa.\n\n(الدرس = the lesson · وقت waʾt = time · نشرب = we drink)', [
        k.mc('What time is it now?', ['8:15', '9:00', '8:30'], 0), k.mc('When is the lesson?', ['9:00', '8:15', '9:30'], 0), k.tf('They have time for a coffee.', true)]] },

    { id: 'u8', t: 'عايز إيه؟ · Food and drink', topic: 'Food',
      v: ['Food and drink', `
عايز / عايزة | adjective | want (m / f) | عايز شاي. | | ʿāyiz / ʿayza | I want tea.
باكل | verb | I eat | باكل فول الصبح. | | bākul | I eat beans in the morning.
بشرب | verb | I drink | بشرب قهوة كل يوم. | | bashrab | I drink coffee every day.
مية | noun | water | كوباية مية | | mayya | a glass of water
عيش | noun | bread | عايز عيش، لو سمحت. | | ʿēsh | I want bread, please.
فول | noun | fava beans (Egypt's breakfast) | الفول لذيذ. | | fūl | Fūl is delicious.
لبن | noun | milk | شاي بلبن | | laban | tea with milk
لو سمحت | phrase | please, excuse me | مية، لو سمحت. | | law samaḥt (m) / law samaḥti (f) | Water, please.`],
      g: ['عايز (want) and the present with b-', '<p><b>عايز</b> ʿāyiz (a man) / <b>عايزة</b> ʿayza (a woman) / <b>عايزين</b> ʿayzīn (more people) = want. It is not a verb, so it does not change for I / you / he: أنا عايز · إنت عايز · هو عايز.</p><ul><li>عايز <b>شاي</b>. I want tea. · عايز <b>أشرب</b> شاي. I want to drink tea.</li></ul><p>The everyday present adds <b>بـ b-</b>: <b>ب</b>شرب bashrab (I drink) · <b>بت</b>شرب bitishrab (you, m) · <b>بت</b>شرب<b>ي</b> bitishrabi (you, f) · <b>بي</b>شرب biyishrab (he) · <b>بت</b>شرب (she) · <b>بن</b>شرب binishrab (we).</p><p>Not: <b>ما…ش</b> around the verb: <b>مب</b>شرب<b>ش</b> قهوة mabashrabsh ʾahwa (I don’t drink coffee) · <b>مش</b> عايز (I don’t want).</p>', [
        k.mc('She wants water. = هي ___ مية.', ['عايزة', 'عايز', 'عايزين'], 0),
        k.mc('He drinks tea. = هو ___ شاي.', ['بيشرب', 'بشرب', 'بنشرب'], 0),
        k.mc('I don’t drink coffee. = ___ قهوة.', ['مبشربش', 'مش بشرب لا', 'لا بشرب'], 0),
        k.mc('I don’t want. = …', ['مش عايز.', 'معايزش لا.', 'لا عايز مش.'], 0),
        k.tf('فول is a popular Egyptian breakfast.', true),
        k.ord('عايز شاي لو سمحت')]],
      r: ['In a café', 'الجرسون: أهلاً! تحبوا تشربوا إيه؟\nEg-garsōn: Ahlan! Tiḥibbu tishrabu ēh?\n\nأحمد: أنا عايز قهوة مظبوط، لو سمحت.\nAḥmad: Ana ʿāyiz ʾahwa maẓbūṭ, law samaḥt.\n\nسارة: وأنا عايزة شاي بلبن وكوباية مية.\nSāra: W-ana ʿayza shāy bi-laban w-kubbāyet mayya.\n\nالجرسون: تحبوا تاكلوا حاجة؟\nEg-garsōn: Tiḥibbu tākulu ḥāga?\n\nأحمد: لا، شكراً.\nAḥmad: La, shukran.\n\n(الجرسون = the waiter · تحبوا = would you (pl) like · مظبوط = with a little sugar · كوباية = glass · حاجة = something)', [
        k.mc('What does Ahmad drink?', ['coffee with a little sugar', 'tea', 'water'], 0), k.mc('What does Sara order?', ['tea with milk and water', 'coffee', 'juice'], 0), k.tf('They order food.', false)]] },

    { id: 'u9', t: 'بكام ده؟ · Shopping', topic: 'Shopping',
      v: ['Shopping', `
بكام | phrase | how much (price) | ده بكام؟ | | bikām | How much is this?
غالي | adjective | expensive | ده غالي أوي! | | ghāli | That's too expensive!
رخيص | adjective | cheap | القميص ده رخيص. | | rikhīṣ | This shirt is cheap.
ده / دي | pronoun | this (m / f) | الشنطة دي حلوة. | | da / di | This bag is nice.
اشتري | verb | to buy (I buy) | عايز اشتري قميص. | | ashtiri | I want to buy a shirt.
فلوس | noun | money | معاييش فلوس. | | filūs | I don't have money on me.
جنيه | noun | pound (Egyptian money) | عشرين جنيه | | ginēh | twenty pounds
السوق | noun | the market | رايح السوق. | | es-sūʾ | I'm going to the market.`],
      g: ['ده / دي / دول after the noun', '<p><b>ده</b> da (m) · <b>دي</b> di (f) · <b>دول</b> dōl (plural) = this, these.</p><p>In Egyptian, “this” usually comes <b>after</b> the noun, which has el-: <b>القميص ده</b> el-ʾamīṣ da (this shirt) · <b>الشنطة دي</b> esh-shanṭa di (this bag) · <b>الجزم دول</b> (these shoes).</p><p>Before a noun without el- it means “this is”: <b>ده قميص.</b> This is a shirt.</p><p>Adjectives come after the noun and agree: قميص <b>رخيص</b> · شنطة <b>رخيصة</b>.</p><p>Price: <b>بكام</b> ده؟ — <b>بـ</b>خمسين جنيه. · Very: <b>أوي</b> awi, after the adjective: غالي <b>أوي</b>.</p>', [
        k.mc('this bag = …', ['الشنطة دي', 'دي شنطة الـ', 'الشنطة ده'], 0),
        k.mc('How much is this? = …', ['ده بكام؟', 'كام ده؟', 'بكام إمتى؟'], 0),
        k.mc('very expensive = …', ['غالي أوي', 'أوي غالي', 'غالي كتير أوي'], 0),
        k.mc('a cheap bag = شنطة ___', ['رخيصة', 'رخيص', 'رخاص'], 0),
        k.tf('جنيه is the Egyptian pound.', true),
        k.ord('القميص ده رخيص')]],
      r: ['At the market', 'سارة: الشنطة دي بكام؟\nSāra: Esh-shanṭa di bikām?\n\nالبياع: بتلاتمية جنيه.\nEl-bayyāʿ: Bi-tultumiyyit ginēh.\n\nسارة: ده غالي أوي! والشنطة الصغيرة دي؟\nSāra: Da ghāli awi! W-esh-shanṭa eṣ-ṣughayyara di?\n\nالبياع: دي رخيصة، بمية وخمسين.\nEl-bayyāʿ: Di rikhīṣa, bi-miyya w-khamsīn.\n\nسارة: ماشي، هاخد دي.\nSāra: Māshi, hākhud di.\n\n(البياع = the seller · تلاتمية = 300 · مية = 100 · ماشي = OK · هاخد = I will take)', [
        k.mc('How much is the first bag?', ['300 pounds', '150 pounds', '50 pounds'], 0), k.mc('Which bag does Sara take?', ['the small one', 'the first one', 'none'], 0), k.tf('Sara thinks the first bag is cheap.', false)]] }
  ]);
})();
