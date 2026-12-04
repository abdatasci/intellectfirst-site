/* Built by tools/lingo/build-ar.py from tools/lingo/ar-eg/ — edit the source there. */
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

/* IF Lingo · Arabic A1 (Egyptian) word bank: 7 more words for every unit (140), studied in the Vocabulary tab.
   With the 160 lesson words this makes 300 words.
   word | part of speech | meaning in English | example | (empty) | how to say it | the example in English */
IFX.moreWords('ar-eg-a1', {
u0: `
تليفزيون | noun | television | التليفزيون في الصالة. | | tilifizyōn | The TV is in the living room.
إنترنت | noun | internet | مفيش إنترنت. | | internet | There's no internet.
هناك | adverb | there | الفندق هناك. | | hināk | The hotel is there.
أيوه | word | yes | أيوه، ده بنك. | | aywa | Yes, this is a bank.
لا | word | no | لا، ده فندق. | | la | No, this is a hotel.
و | conjunction | and | شاي وقهوة | | wi / w- | tea and coffee
ولا | conjunction | or (in questions) | شاي ولا قهوة؟ | | walla | Tea or coffee?`,
u1: `
صباح النور | greeting | good morning (answer) | —صباح الخير. —صباح النور. | | ṣabāḥ en-nūr | —Good morning. —Good morning.
الحمد لله | phrase | thank God (I'm fine) | كويس، الحمد لله. | | el-ḥamdu li-llāh | Fine, thank God.
نهارك سعيد | phrase | have a nice day | نهارك سعيد! | | nahārak saʿīd | Have a nice day!
حضرتك | pronoun | you (polite) | إزي حضرتك؟ | | ḥaḍretak / ḥaḍretik | How are you, sir / madam?
أهلاً وسهلاً | greeting | welcome | أهلاً وسهلاً في مصر! | | ahlan wa-sahlan | Welcome to Egypt!
تصبح على خير | phrase | good night | تصبح على خير يا بابا. | | tiṣbaḥ ʿala khēr | Good night, Dad.
آسف / آسفة | adjective | sorry (m / f) | أنا آسف! | | āsif / asfa | I'm sorry!`,
u2: `
إحنا | pronoun | we | إحنا طلبة. | | iḥna | We're students.
هما | pronoun | they | هما صحابي. | | humma | They're my friends.
راجل | noun | man | الراجل ده مين؟ | | rāgil | Who's that man?
ست | noun | woman, lady | الست دي مدرسة. | | sitt | That lady is a teacher.
أستاذ | noun | teacher; sir; Mr | أستاذ كريم | | ustāz | Mr Karim
ولد | noun | boy | الولد ده ابني. | | walad | This boy is my son.
طلبة | noun | students | الطلبة في الفصل. | | ṭalaba | The students are in the classroom.`,
u3: `
إنجليزي | adjective / noun | English | بتكلم إنجليزي. | | ingilīzi | I speak English.
كازاخي | adjective / noun | Kazakh | أنا كازاخي. | | kazākhi | I'm Kazakh.
إسكندرية | noun | Alexandria | هو من إسكندرية. | | iskandariyya | He's from Alexandria.
الصين | noun | China | هي من الصين. | | eṣ-ṣīn | She's from China.
لغة | noun | language | بتتكلم كام لغة؟ | | lugha | How many languages do you speak?
فرنساوي | adjective / noun | French | بتكلم فرنساوي. | | faransāwi | I speak French.
بس | word | only; but; enough | شوية بس. | | bass | Only a little.`,
u4: `
جوز | noun | husband | جوزي مهندس. | | gōz | My husband is an engineer.
مرات | noun | wife (of) | مراته دكتورة. | | mirāt | His wife is a doctor.
ولاد | noun | children | عندهم تلات ولاد. | | wilād | They have three children.
جدو | noun | grandad | جدو في البلد. | | geddo | Grandad is in the village.
تيتة | noun | grandma | تيتة بتطبخ أحسن أكل. | | tēta | Grandma cooks the best food.
كبير | adjective | big; older | أخويا الكبير | | kibīr | my older brother
صغير | adjective | small; younger | أختي الصغيرة | | ṣughayyar | my younger sister`,
u5: `
أربعة | number | four (٤) | أربع أيام | | arbaʿa | four days
ستة | number | six (٦) | ست ساعات | | sitta | six hours
سبعة | number | seven (٧) | سبع سنين | | sabʿa | seven years
تمانية | number | eight (٨) | تمن ساعات | | tamanya | eight hours
تسعة | number | nine (٩) | تسع شهور | | tisʿa | nine months
مية | number | hundred (١٠٠) | مية جنيه | | miyya | a hundred pounds
ألف | number | thousand | ألف جنيه | | alf | a thousand pounds`,
u6: `
الحد | noun | Sunday | يوم الحد بشتغل. | | el-ḥadd | On Sunday I work.
الاتنين | noun | Monday | الاتنين يوم صعب. | | el-itnēn | Monday is a hard day.
التلات | noun | Tuesday | الدرس يوم التلات. | | et-talāt | The lesson is on Tuesday.
الأربع | noun | Wednesday | الأربع عندي امتحان. | | el-arbaʿ | On Wednesday I have an exam.
الخميس | noun | Thursday | الخميس بروح السوق. | | el-khamīs | On Thursday I go to the market.
أجازة | noun | holiday, day off | النهارده أجازة. | | agāza | Today is a day off.
الجاي | adjective | next | الأسبوع الجاي | | eg-gayy | next week`,
u7: `
وقت | noun | time | معنديش وقت. | | waʾt | I don't have time.
الضهر | noun | noon | بنتغدى الضهر. | | eḍ-ḍuhr | We have lunch at noon.
العصر | noun | late afternoon | بنشرب شاي العصر. | | el-ʿaṣr | We drink tea in the late afternoon.
بدري | adverb | early | بصحى بدري. | | badri | I wake up early.
متأخر | adjective | late | آسف، أنا متأخر. | | mitʾakhkhar | Sorry, I'm late.
ساعة | noun | an hour; a watch | ساعة واحدة بس | | sāʿa | only one hour
لسه | adverb | still; not yet | لسه بدري. | | lissa | It's still early.`,
u8: `
رز | noun | rice | رز وفراخ | | ruzz | rice and chicken
لحمة | noun | meat | مباكلش لحمة. | | laḥma | I don't eat meat.
سمك | noun | fish | السمك طازة. | | samak | The fish is fresh.
فراخ | noun | chicken | فراخ مشوية | | firākh | grilled chicken
بيض | noun | eggs | بفطر بيض. | | bēḍ | I have eggs for breakfast.
عصير | noun | juice | عصير مانجة | | ʿaṣīr | mango juice
جبنة | noun | cheese | عيش وجبنة | | gibna | bread and cheese`,
u9: `
قميص | noun | shirt | قميص أبيض | | ʾamīṣ | a white shirt
شنطة | noun | bag | شنطة جديدة | | shanṭa | a new bag
جزمة | noun | shoes | الجزمة دي غالية. | | gazma | These shoes are expensive.
أبيض | adjective | white | قميص أبيض | | abyaḍ | a white shirt
إسود | adjective | black | شنطة سودا | | iswid | a black bag
فيزا | noun | (bank) card | ممكن أدفع بالفيزا؟ | | viza | Can I pay by card?
أدفع | verb | (to) pay | عايز أدفع كاش. | | adfaʿ | I want to pay cash.`,
u10: `
مطار | noun | airport | رايح المطار. | | maṭār | I'm going to the airport.
محطة | noun | station | محطة المترو | | maḥaṭṭa | the metro station
مدرسة | noun | school | المدرسة قريبة. | | madrasa | The school is near.
جامع | noun | mosque | الجامع كبير. | | gāmiʿ | The mosque is big.
جنينة | noun | garden, park | نروح الجنينة؟ | | genēna | Shall we go to the park?
يمين | noun | right | البنك على اليمين. | | yimīn | The bank is on the right.
شمال | noun | left | لف شمال. | | shimāl | Turn left.`,
u11: `
باب | noun | door | افتح الباب لو سمحت. | | bāb | Open the door, please.
شباك | noun | window | الشباك كبير. | | shibbāk | The window is big.
سرير | noun | bed | السرير مريح. | | sirīr | The bed is comfortable.
كرسي | noun | chair | الكرسي جنب الترابيزة. | | kursi | The chair is next to the table.
مفتاح | noun | key | المفتاح فين؟ | | muftāḥ | Where's the key?
الصالة | noun | living room | إحنا في الصالة. | | eṣ-ṣāla | We're in the living room.
تحت | preposition | under; downstairs | تحت السرير | | taḥt | under the bed`,
u12: `
تذكرة | noun | ticket | تذكرة مترو | | tazkara | a metro ticket
أسافر | verb | (to) travel | بحب أسافر. | | asāfir | I like travelling.
بيوصل | verb | it arrives | القطر بيوصل الساعة خمسة. | | biyiwṣal | The train arrives at five.
سريع | adjective | fast | المترو سريع. | | sarīʿ | The metro is fast.
بطيء | adjective | slow | الأوتوبيس بطيء. | | baṭīʾ | The bus is slow.
زحمة | noun | traffic, crowd | فيه زحمة. | | zaḥma | There's traffic.
الشغل | noun | work | رايح الشغل. | | esh-shughl | I'm going to work.`,
u13: `
الربيع | noun | spring | الربيع حلو. | | er-rabīʿ | Spring is nice.
الخريف | noun | autumn | الجو لطيف في الخريف. | | el-kharīf | The weather is mild in autumn.
هوا | noun | wind; air | فيه هوا جامد. | | hawa | It's very windy.
تلج | noun | snow; ice | فيه تلج في كوستاناي. | | talg | There's snow in Kostanay.
درجة | noun | degree | تلاتين درجة | | daraga | thirty degrees
لطيف | adjective | mild; nice, kind | الجو لطيف. | | laṭīf | The weather is mild.
خالص | adverb | at all; completely | مفيش مطر خالص. | | khāliṣ | There's no rain at all.`,
u14: `
بتعشى | verb | I have dinner | بتعشى الساعة تمانية. | | batʿashsha | I have dinner at eight.
مكتب | noun | office | بشتغل في مكتب. | | maktab | I work in an office.
مشغول | adjective | busy | أنا مشغول النهارده. | | mashghūl | I'm busy today.
تعبان | adjective | tired | أنا تعبان أوي. | | taʿbān | I'm very tired.
الأول | adverb | first | الأول بشرب قهوة. | | el-awwil | First I drink coffee.
بعد | preposition | after | بعد الشغل بستريح. | | baʿd | After work I rest.
بذاكر | verb | I study | بذاكر بالليل. | | bazākir | I study at night.`,
u15: `
بقرا | verb | I read | بقرا كتاب. | | baʾra | I'm reading a book.
بسمع | verb | I listen | بسمع مزيكا. | | basmaʿ | I listen to music.
العوم | noun | swimming | بحب العوم. | | el-ʿōm | I like swimming.
الطبيخ | noun | cooking | الطبيخ هوايتي. | | eṭ-ṭabīkh | Cooking is my hobby.
كتاب | noun | book | الكتاب ده حلو. | | kitāb | This book is good.
فيلم | noun | film | فيلم مصري | | film | an Egyptian film
وقت الفراغ | noun | free time | بتعمل إيه في وقت الفراغ؟ | | waʾt el-farāgh | What do you do in your free time?`,
u16: `
تساعدني | verb | (to) help me | ممكن تساعدني؟ | | tisāʿidni | Can you help me?
سؤال | noun | question | عندي سؤال. | | suʾāl | I have a question.
كلمة | noun | word | الكلمة دي يعني إيه؟ | | kilma | What does this word mean?
صعب | adjective | difficult | العربي مش صعب. | | ṣaʿb | Arabic isn't difficult.
سهل | adjective | easy | ده سهل. | | sahl | That's easy.
ممكن | word | possible; can I…? | ممكن تقول تاني؟ | | mumkin | Can you say it again?
بالراحة | phrase | slowly, gently | اتكلم بالراحة لو سمحت. | | bi-r-rāḥa | Speak slowly, please.`,
u17: `
بعت | verb | to send (he sent) | بعتلي صورة. | | baʿat | He sent me a photo.
عنوان | noun | address | العنوان إيه؟ | | ʿinwān | What's the address?
صورة | noun | photo | صورة حلوة | | ṣūra | a nice photo
نتقابل | verb | (to) meet (each other) | نتقابل فين؟ | | nitʾābil | Where shall we meet?
موجود | adjective | here, present | أحمد موجود؟ | | mawgūd | Is Ahmad there?
سلام | greeting | bye; peace | سلام! | | salām | Bye!
واتساب | noun | WhatsApp | ابعتلي على الواتساب. | | wotsāb | Send it to me on WhatsApp.`,
u18: `
خرجت | verb | I went out | خرجت مع صحابي. | | kharagt | I went out with my friends.
اشتريت | verb | I bought | اشتريت قميص. | | ishtarēt | I bought a shirt.
كان | verb | was | الجو كان حلو. | | kān | The weather was nice.
امتحان | noun | exam | الامتحان كان سهل. | | imtiḥān | The exam was easy.
سوا | adverb | together | اتغدينا سوا. | | sawa | We had lunch together.
من زمان | phrase | a long time ago | من زمان ماشفتكش! | | min zamān | Long time no see!
خلصت | verb | I finished | خلصت الشغل. | | khallaṣt | I finished work.`,
u19: `
شوربة | noun | soup | شوربة عدس | | shurba | lentil soup
إزازة | noun | bottle | إزازة مية | | izāza | a bottle of water
عطشان | adjective | thirsty | أنا عطشان. | | ʿaṭshān | I'm thirsty.
حلويات | noun | desserts, sweets | عندكم حلويات إيه؟ | | ḥalawiyyāt | What desserts do you have?
بالهنا والشفا | phrase | enjoy your meal | بالهنا والشفا! | | bi-l-hana w-esh-shifa | Enjoy your meal!
اتفضل | phrase | here you are; please, come in | اتفضل المنيو. | | itfaḍḍal | Here's the menu.
فول وطعمية | noun | beans and falafel | فطرنا فول وطعمية. | | fūl w-ṭaʿmiyya | We had beans and falafel for breakfast.`
});

/* IF Lingo · Arabic A1 (Egyptian) extras: one listening lesson for every unit, and the level test.
   Original IF Academy scripts, read by the device's Arabic voice (Egyptian where the device has one); the script can be opened. */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var L = function (uid, title, intro, script, ex) { IFX.listening('ar-eg-a1', uid, { title: title, intro: intro, script: script, ex: ex }); };
  var ah = 'أحمد', sa = 'سارة', ka = 'كريم', us = 'الأستاذة';

  L('u0', 'Is this a bank?', 'A visitor asks about the buildings in a street.', [
    m(ah, 'ده بنك؟'), f(sa, 'لا، ده فندق.'), m(ah, 'والبنك فين؟'), f(sa, 'البنك هنا.')],
    [K.mc('What is the first building?', ['a hotel', 'a bank', 'a café'], 0), K.mc('Where is the bank?', ['here', 'there', 'far'], 0), K.tf('The first building is a bank.', false)]);
  L('u1', 'Good morning', 'A student meets her teacher.', [
    f(sa, 'صباح الخير يا أستاذة.'), f(us, 'صباح النور يا سارة. إزيك؟'), f(sa, 'كويسة، الحمد لله. وحضرتك؟'), f(us, 'تمام، الحمد لله.')],
    [K.mc('What time of day is it?', ['morning', 'evening', 'night'], 0), K.mc('How does the teacher answer صباح الخير?', ['صباح النور', 'مساء الخير', 'العفو'], 0), K.tf('Sara is fine.', true)]);
  L('u2', 'Who is he?', 'Two students talk about a new classmate.', [
    f(sa, 'ده مين؟'), m(ka, 'ده طالب جديد.'), f(sa, 'اسمه إيه؟'), m(ka, 'اسمه يوسف.')],
    [K.mc('What is the new student’s name?', ['Yusef', 'Karim', 'Ahmad'], 0), K.tf('He is a new teacher.', false), K.mc('Who asks the questions?', ['Sara', 'Karim', 'Yusef'], 0)]);
  L('u3', 'Where are you from?', 'Two people meet at a party.', [
    m(ka, 'إنتي منين؟'), f('آنا', 'أنا من كازاخستان. وإنت؟'), m(ka, 'أنا مصري، من إسكندرية.'), f('آنا', 'أهلاً وسهلاً!')],
    [K.mc('Where is Anna from?', ['Kazakhstan', 'Egypt', 'Russia'], 0), K.mc('Where is Karim from?', ['Alexandria', 'Cairo', 'Aswan'], 0), K.tf('Karim is Egyptian.', true)]);
  L('u4', 'My family', 'Ahmad talks about his family.', [
    m(ah, 'عيلتي مش كبيرة. بابا اسمه علي وماما اسمها مريم.'), m(ah, 'عندي أخت واحدة، اسمها ليلى. هي طالبة.'), m(ah, 'معنديش أخ.')],
    [K.mc('What is his mother’s name?', ['Maryam', 'Layla', 'Ali'], 0), K.mc('What does Layla do?', ['She is a student.', 'She is a teacher.', 'She is a doctor.'], 0), K.tf('Ahmad has a brother.', false)]);
  L('u5', 'How old?', 'A receptionist asks some questions.', [
    f('الموظفة', 'اسم حضرتك إيه؟'), m(ka, 'كريم حسن.'), f('الموظفة', 'عندك كام سنة؟'), m(ka, 'عندي تلاتين سنة.'), f('الموظفة', 'عندك ولاد؟'), m(ka, 'أيوه، عندي بنتين.')],
    [K.mc('How old is Karim?', ['30', '13', '20'], 0), K.mc('How many daughters does he have?', ['2', '1', '3'], 0), K.tf('Karim’s surname is Hasan.', true)]);
  L('u6', 'When is your birthday?', 'Two friends talk.', [
    f(sa, 'عيد ميلادك إمتى يا أحمد؟'), m(ah, 'يوم الخميس.'), f(sa, 'الخميس؟ ده بكرة!'), m(ah, 'أيوه، النهارده الأربع.'), f(sa, 'كل سنة وإنت طيب!')],
    [K.mc('When is Ahmad’s birthday?', ['Thursday', 'Wednesday', 'Friday'], 0), K.mc('What day is it today?', ['Wednesday', 'Thursday', 'Sunday'], 0), K.tf('His birthday is tomorrow.', true)]);
  L('u7', 'What time is it?', 'Two colleagues check the time.', [
    m(ka, 'الساعة كام دلوقتي؟'), f(sa, 'الساعة عشرة إلا ربع.'), m(ka, 'والاجتماع إمتى؟'), f(sa, 'الساعة عشرة ونص.')],
    [K.mc('What time is it now?', ['9:45', '10:15', '10:30'], 0), K.mc('When is the meeting?', ['10:30', '10:00', '9:30'], 0), K.tf('The meeting is in 45 minutes.', true)]);
  L('u8', 'In a café', 'A customer orders.', [
    m('الجرسون', 'أهلاً! تحبي تشربي إيه؟'), f(sa, 'عايزة شاي بلبن، لو سمحت.'), m('الجرسون', 'تحبي تاكلي حاجة؟'), f(sa, 'أيوه، عايزة عيش وجبنة.')],
    [K.mc('What does Sara drink?', ['tea with milk', 'coffee', 'juice'], 0), K.mc('What does she eat?', ['bread and cheese', 'chicken', 'nothing'], 0), K.tf('Sara orders coffee.', false)]);
  L('u9', 'How much is it?', 'Ahmad buys a shirt.', [
    m(ah, 'القميص ده بكام؟'), f('البياعة', 'بتلاتمية جنيه.'), m(ah, 'ده غالي أوي. والقميص الأبيض ده؟'), f('البياعة', 'بمية وخمسين.'), m(ah, 'ماشي، هاخد الأبيض.')],
    [K.mc('How much is the first shirt?', ['300 pounds', '150 pounds', '50 pounds'], 0), K.mc('Which shirt does Ahmad take?', ['the white one', 'the first one', 'none'], 0), K.tf('The white shirt is cheaper.', true)]);
  L('u10', 'Where is the hospital?', 'A visitor asks for directions.', [
    f('آنا', 'لو سمحت، المستشفى فين؟'), m('راجل', 'في شارع الجامعة، جنب الجنينة.'), f('آنا', 'بعيدة؟'), m('راجل', 'لا، قريبة. خمس دقايق مشي.')],
    [K.mc('What is Anna looking for?', ['the hospital', 'the park', 'the university'], 0), K.mc('Where is it?', ['next to the park', 'behind the bank', 'opposite the hotel'], 0), K.mc('How far is it?', ['5 minutes on foot', '15 minutes by car', 'very far'], 0)]);
  L('u11', 'Where is the key?', 'Karim can’t find his key.', [
    m(ka, 'ماما، المفتاح فين؟'), f('الأم', 'على الترابيزة في المطبخ.'), m(ka, 'لا، مش على الترابيزة.'), f('الأم', 'بص تحت الكرسي.'), m(ka, 'أيوه، أهو!')],
    [K.mc('What is Karim looking for?', ['his key', 'his phone', 'his bag'], 0), K.mc('Where is it?', ['under the chair', 'on the table', 'in the bedroom'], 0), K.tf('It was on the kitchen table.', false)]);
  L('u12', 'How do you go to work?', 'Two colleagues talk.', [
    f(sa, 'بتروح الشغل إزاي يا كريم؟'), m(ka, 'بالعربية. وإنتي؟'), f(sa, 'أنا بروح مشي، البيت قريب.'), m(ka, 'يا بختك!')],
    [K.mc('How does Karim go to work?', ['by car', 'on foot', 'by bus'], 0), K.mc('How does Sara go?', ['on foot', 'by metro', 'by car'], 0), K.tf('Sara’s home is far from work.', false)]);
  L('u13', 'The weather', 'Listen to tomorrow’s weather.', [
    f('النشرة', 'بكرة في القاهرة الجو حر، خمسة وتلاتين درجة.'), f('النشرة', 'في إسكندرية الجو لطيف وفيه هوا.'), f('النشرة', 'وفي أسوان حر أوي، أربعين درجة.')],
    [K.mc('What is the weather in Cairo?', ['hot, 35°', 'mild and windy', 'very hot, 40°'], 0), K.mc('Where is it windy?', ['Alexandria', 'Cairo', 'Aswan'], 0), K.tf('Aswan will be the hottest.', true)]);
  L('u14', 'My day', 'Sara talks about her day.', [
    f(sa, 'بصحى الساعة ستة ونص.'), f(sa, 'بفطر وبعدين بروح الجامعة الساعة تمانية.'), f(sa, 'برجع البيت الساعة تلاتة.'), f(sa, 'بالليل بذاكر، وبنام الساعة حداشر.')],
    [K.mc('When does Sara wake up?', ['6:30', '8:00', '7:00'], 0), K.mc('When does she come home?', ['at 3', 'at 8', 'at 11'], 0), K.tf('Sara studies at night.', true)]);
  L('u15', 'What do you like?', 'Two friends talk about free time.', [
    m(ah, 'بتحبي الكورة؟'), f(sa, 'لا، بحب العوم.'), m(ah, 'وأنا كمان بحب العوم!'), f(sa, 'نروح يوم الجمعة؟'), m(ah, 'ماشي!')],
    [K.mc('Does Sara like football?', ['no', 'yes', 'a little'], 0), K.mc('What do they both like?', ['swimming', 'football', 'films'], 0), K.mc('When will they go?', ['Friday', 'Saturday', 'Thursday'], 0)]);
  L('u16', 'Can you cook?', 'Two flatmates talk.', [
    f(sa, 'تعرف تطبخ؟'), m(ka, 'أيوه، شوية. أعرف أعمل رز.'), f(sa, 'أنا معرفش أطبخ خالص.'), m(ka, 'مفيش مشكلة، أنا هطبخ بكرة.')],
    [K.mc('What can Karim cook?', ['rice', 'fish', 'nothing'], 0), K.tf('Sara can cook well.', false), K.mc('When will Karim cook?', ['tomorrow', 'today', 'on Friday'], 0)]);
  L('u17', 'A phone call', 'Ahmad calls Karim.', [
    m(ka, 'ألو؟'), m(ah, 'ألو، كريم؟ أنا أحمد.'), m(ka, 'أهلاً يا أحمد! إزيك؟'), m(ah, 'تمام. إحنا هنروح المطعم يوم السبت. هتيجي؟'), m(ka, 'أيوه طبعاً! هكلمك يوم الجمعة.')],
    [K.mc('Where are they going on Saturday?', ['to a restaurant', 'to the cinema', 'to the park'], 0), K.tf('Karim will come.', true), K.mc('When will Karim call?', ['Friday', 'Saturday', 'today'], 0)]);
  L('u18', 'The weekend', 'Two friends meet on Sunday.', [
    f(sa, 'عملت إيه يوم الجمعة؟'), m(ah, 'زرت بابا وماما واتغدينا سوا.'), f(sa, 'وبالليل؟'), m(ah, 'شفت فيلم في البيت. مخرجتش.')],
    [K.mc('Who did Ahmad visit?', ['his parents', 'his friend', 'his teacher'], 0), K.mc('What did he do at night?', ['watched a film at home', 'went out', 'studied'], 0), K.tf('Ahmad went out at night.', false)]);
  L('u19', 'At the restaurant', 'Two friends order dinner.', [
    m('الجرسون', 'أهلاً وسهلاً! تحبوا تاكلوا إيه؟'), f(sa, 'عايزة سمك ورز.'), m(ah, 'وأنا عايز كشري وسلطة.'), m('الجرسون', 'وتشربوا إيه؟'), f(sa, 'عصير مانجة، لو سمحت.')],
    [K.mc('What does Sara order?', ['fish and rice', 'koshari', 'salad'], 0), K.mc('What does Ahmad order?', ['koshari and salad', 'fish', 'soup'], 0), K.tf('They order mango juice.', true)]);

  var n = 0, T = function (q, right, w1, w2) { var o = [w1, w2]; o.splice(n++ % 3, 0, right); return { t: 'mc', q: q, o: o, a: o.indexOf(right) }; };
  var IDS = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19'];
  IFX.units('ar-eg-a1', [{ id: 't1', title: 'Egyptian Arabic A1 level test', topic: 'Level test', lessons: [{ id: 't', type: 'test', title: 'Arabic A1 level test (Egyptian)', mins: 25, ex: [
    T('In Cairo, ج is said…', 'g', 'j', 'y'), T('— صباح الخير. — …', 'صباح النور.', 'مع السلامة.', 'العفو.'), T('— شكراً. — …', 'العفو.', 'أهلاً.', 'لا.'),
    T('What’s your name? = …', 'اسمك إيه؟', 'إيه اسمك إيه؟', 'مين اسمك؟'), T('Who’s this? = ده ___؟', 'مين', 'إيه', 'فين'), T('She is Egyptian. = هي ___.', 'مصرية', 'مصري', 'مصر'),
    T('my sister = …', 'أختي', 'أختك', 'أخته'), T('I don’t have a car. = ___ عربية.', 'معنديش', 'مش عندي لا', 'لا عندي'), T('How old are you? = …', 'عندك كام سنة؟', 'إنت كام؟', 'سنة كام إنت؟'),
    T('two = …', 'اتنين', 'اثنان', 'تنين'), T('today = …', 'النهارده', 'بكرة', 'امبارح'), T('What time is it? = …', 'الساعة كام؟', 'إمتى الساعة؟', 'كام إمتى؟'),
    T('4:30 = الساعة أربعة ___.', 'ونص', 'وربع', 'إلا ربع'), T('She wants water. = هي ___ مية.', 'عايزة', 'عايز', 'عايزين'), T('He drinks tea. = هو ___ شاي.', 'بيشرب', 'بشرب', 'بنشرب'),
    T('I don’t drink coffee. = ___ قهوة.', 'مبشربش', 'لا بشرب', 'مش بشرب لا'), T('this bag = …', 'الشنطة دي', 'دي شنطة الـ', 'الشنطة ده'), T('How much is this? = …', 'ده بكام؟', 'كام ده إيه؟', 'بكام إمتى؟'),
    T('Where is the bank? = …', 'البنك فين؟', 'فين فين البنك؟', 'البنك إمتى؟'), T('There is no problem. = ___ مشكلة.', 'مفيش', 'مش فيه', 'لا فيه'), T('She is going to the market. = هي ___ السوق.', 'رايحة', 'رايح', 'بروح'),
    T('very hot = …', 'حر أوي', 'أوي حر', 'حر كتير أوي'), T('They work. = هما ___.', 'بيشتغلوا', 'بيشتغل', 'بنشتغل'), T('I don’t like football. = ___ الكورة.', 'مبحبش', 'لا بحب', 'مش بحب لا'),
    T('I can swim. = ___ أعوم.', 'أقدر', 'أقدر أن', 'بقدر لا'), T('I don’t understand. (a man) = أنا ___.', 'مش فاهم', 'مش فاهمة', 'مفهمش لا'), T('I’ll call you tomorrow. = ___ بكرة.', 'هكلمك', 'كلمتك', 'بكلمك'),
    T('I went. = …', 'روحت', 'بروح', 'هروح'), T('I didn’t go. = …', 'مروحتش', 'لا روحت', 'مش روحت لا'), T('The bill, please. = …', 'الحساب لو سمحت.', 'المنيو لو سمحت.', 'الطبق لو سمحت.')] }] }]);
  IFX.order('ar-eg-a1', IDS.concat(['t1']));
})();
