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
