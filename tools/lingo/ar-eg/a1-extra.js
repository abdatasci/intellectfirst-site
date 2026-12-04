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
