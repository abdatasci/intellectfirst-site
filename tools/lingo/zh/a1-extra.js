/* IF Lingo · Mandarin Chinese A1 extras: one listening lesson for every unit, and the level test (HSK 3.0 Level 1 style).
   Original IF Academy scripts, read by the device's Chinese voice; the script can be opened on the screen. */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var L = function (uid, title, intro, script, ex) { IFX.listening('zh-a1', uid, { title: title, intro: intro, script: script, ex: ex }); };
  var an = '安娜', dw = '大卫', lm = '李明', ls = '老师';

  L('u0', 'Tones', 'The teacher says four words. Listen for the tones.', [
    f(ls, '妈妈。'), f(ls, '你好。'), f(ls, '我是老师。'), f(ls, '我不是学生。')],
    [K.mc('The first word is…', ['妈妈 māma', '马 mǎ', '骂 mà'], 0), K.mc('How is 你好 said?', ['ní hǎo', 'nǐ hǎo with two low tones', 'nì hào'], 0), K.tf('The teacher says she is not a student.', true)]);
  L('u1', 'Good morning, teacher', 'A student arrives late.', [
    m(dw, '老师，早上好！'), f(ls, '早上好！'), m(dw, '对不起，老师。'), f(ls, '没关系。请坐。'), m(dw, '谢谢！'), f(ls, '不客气。')],
    [K.mc('What time of day is it?', ['morning', 'evening', 'night'], 0), K.mc('What does the teacher say to 对不起?', ['没关系', '不客气', '再见'], 0), K.tf('The teacher asks David to sit down.', true)]);
  L('u2', 'What is her name?', 'Two classmates talk about a new student.', [
    m(dw, '她是谁？'), f(an, '她是我同学。'), m(dw, '她叫什么名字？'), f(an, '她叫王小红。'), m(dw, '她是老师吗？'), f(an, '不是，她是学生。')],
    [K.mc('What is the new student’s name?', ['王小红', '安娜', '李明'], 0), K.tf('She is a teacher.', false), K.mc('Who is she to Anna?', ['a classmate', 'a sister', 'a teacher'], 0)]);
  L('u3', 'Where are you from?', 'Two people meet at a café.', [
    f(an, '你好！你是美国人吗？'), m(dw, '不是，我是英国人。你呢？'), f(an, '我是哈萨克斯坦人。'), m(dw, '你会说汉语吗？'), f(an, '会一点儿。')],
    [K.mc('Where is the man from?', ['the UK', 'the USA', 'China'], 0), K.mc('Where is the woman from?', ['Kazakhstan', 'Russia', 'China'], 0), K.tf('The woman speaks a little Chinese.', true)]);
  L('u4', 'My family', 'Li Ming talks about his family.', [
    m(lm, '我家有四个人：爸爸、妈妈、姐姐和我。'), m(lm, '我爸爸是医生，我妈妈是老师。'), m(lm, '我姐姐二十五岁，她没有孩子。'), m(lm, '我没有弟弟，也没有妹妹。')],
    [K.mc('How many people are in Li Ming’s family?', ['4', '5', '3'], 0), K.mc('What does his father do?', ['He is a doctor.', 'He is a teacher.', 'He is a student.'], 0), K.tf('Li Ming has a younger brother.', false)]);
  L('u5', 'How old?', 'A teacher asks a child some questions.', [
    f(ls, '小朋友，你几岁？'), m('小明', '我七岁。'), f(ls, '你有哥哥吗？'), m('小明', '有，我有两个哥哥。一个十岁，一个十二岁。')],
    [K.mc('How old is the child?', ['7', '10', '12'], 0), K.mc('How many brothers does he have?', ['2', '1', '3'], 0), K.mc('How old is the oldest brother?', ['12', '10', '7'], 0)]);
  L('u6', 'When is your birthday?', 'Anna and David talk about birthdays.', [
    m(dw, '安娜，你的生日是几月几号？'), f(an, '六月十八号。你呢？'), m(dw, '我的生日是十二月五号，星期六。'), f(an, '那是明天！生日快乐！')],
    [K.mc('When is Anna’s birthday?', ['18 June', '8 June', '5 December'], 0), K.mc('What day is David’s birthday?', ['Saturday', 'Friday', 'Sunday'], 0), K.tf('David’s birthday is tomorrow.', true)]);
  L('u7', 'What time is the class?', 'Two classmates check the time.', [
    f(an, '现在几点？'), m(dw, '现在八点二十分。'), f(an, '我们几点上课？'), m(dw, '八点半。'), f(an, '好，我们走吧！')],
    [K.mc('What time is it now?', ['8:20', '8:30', '8:10'], 0), K.mc('When does the class start?', ['8:30', '8:20', '9:00'], 0), K.tf('They have ten minutes before class.', true)]);
  L('u8', 'In a café', 'A customer orders.', [
    f('服务员', '您好！您要什么？'), m(dw, '我要一杯茶。'), f('服务员', '您想吃什么？'), m(dw, '我想吃面条。'), f('服务员', '好的。')],
    [K.mc('What does he drink?', ['tea', 'coffee', 'water'], 0), K.mc('What does he eat?', ['noodles', 'rice', 'bread'], 0), K.tf('He orders two cups of tea.', false)]);
  L('u9', 'How much?', 'Anna buys apples.', [
    f(an, '苹果多少钱一斤？'), m('卖水果的', '六块。'), f(an, '太贵了！五块，好吗？'), m('卖水果的', '好吧。你要几斤？'), f(an, '两斤。'), m('卖水果的', '一共十块。')],
    [K.mc('How much are apples at first?', ['6 yuan a jin', '5 yuan a jin', '10 yuan a jin'], 0), K.mc('How much does Anna pay?', ['10 yuan', '12 yuan', '5 yuan'], 0), K.tf('Anna buys three jin.', false)]);
  L('u10', 'Where is the bank?', 'A tourist asks for directions.', [
    m(dw, '请问，银行在哪儿？'), f('女人', '银行在医院前面。'), m(dw, '医院在哪儿？'), f('女人', '在那儿，学校旁边。'), m(dw, '谢谢！'), f('女人', '不客气。')],
    [K.mc('What is David looking for?', ['the bank', 'the hospital', 'the school'], 0), K.mc('Where is the bank?', ['in front of the hospital', 'behind the school', 'next to the hotel'], 0), K.tf('The hospital is next to the school.', true)]);
  L('u11', 'Where is my phone?', 'Anna can’t find her phone.', [
    f(an, '妈妈，我的手机呢？'), f('妈妈', '桌子上有吗？'), f(an, '没有。桌子上只有书。'), f('妈妈', '你的包里呢？'), f(an, '啊，在包里！')],
    [K.mc('What is Anna looking for?', ['her phone', 'her keys', 'her book'], 0), K.mc('Where is it?', ['in her bag', 'on the table', 'under the chair'], 0), K.tf('There are books on the table.', true)]);
  L('u12', 'How do you go to work?', 'Two colleagues talk.', [
    m(lm, '你每天怎么去上班？'), f(an, '我坐公共汽车去。你呢？'), m(lm, '我开车去。'), f(an, '远吗？'), m(lm, '不远，十分钟。')],
    [K.mc('How does Anna go to work?', ['by bus', 'by car', 'on foot'], 0), K.mc('How does Li Ming go to work?', ['He drives.', 'by taxi', 'by train'], 0), K.mc('How long is Li Ming’s trip?', ['10 minutes', '1 hour', '30 minutes'], 0)]);
  L('u13', 'The weather report', 'Listen to tomorrow’s weather.', [
    f('天气', '明天北京天气很好，晴天，二十五度。'), f('天气', '上海下雨，二十度。'), f('天气', '哈尔滨很冷，零下十度，下雪。')],
    [K.mc('What is the weather in Beijing?', ['sunny, 25°', 'rainy, 20°', 'snowy, −10°'], 0), K.mc('Where will it rain?', ['Shanghai', 'Beijing', 'Harbin'], 0), K.tf('It will snow in Harbin.', true)]);
  L('u14', 'Anna’s day', 'Anna talks about her day.', [
    f(an, '我每天七点起床，七点半吃早饭。'), f(an, '八点半我去学校上课。'), f(an, '中午十二点我在学校吃午饭。'), f(an, '下午四点回家，晚上十点半睡觉。')],
    [K.mc('When does Anna get up?', ['7:00', '7:30', '8:30'], 0), K.mc('Where does she have lunch?', ['at school', 'at home', 'at a restaurant'], 0), K.tf('She goes to bed at eleven.', false)]);
  L('u15', 'At the weekend', 'Friends make a plan.', [
    m(dw, '你喜欢看电影吗？'), f(an, '很喜欢！我也喜欢听音乐。'), m(dw, '星期天我们一起去看电影吧。'), f(an, '好啊！几点？'), m(dw, '下午三点。')],
    [K.mc('What will they do?', ['see a film', 'play basketball', 'listen to music'], 0), K.mc('When?', ['Sunday, 3 pm', 'Saturday, 3 pm', 'Sunday, 1 pm'], 0), K.tf('Anna also likes music.', true)]);
  L('u16', 'Can you swim?', 'Two friends talk about what they can do.', [
    f(an, '你会游泳吗？'), m(dw, '会。你呢？'), f(an, '我不会。我会唱歌。'), m(dw, '明天你能来我家吗？'), f(an, '对不起，明天我不能去，我很忙。')],
    [K.mc('Who can swim?', ['David', 'Anna', 'both'], 0), K.mc('What can Anna do?', ['sing', 'swim', 'drive'], 0), K.tf('Anna can go to David’s home tomorrow.', false)]);
  L('u17', 'A phone call', 'Li Ming calls Anna.', [
    m(lm, '喂，是安娜吗？'), f(an, '是我。你是谁？'), m(lm, '我是李明。你的电话号码是多少？我的手机里没有。'), f(an, '一三九，八七六五，四三二一。'), m(lm, '好，谢谢！我明天给你打电话。')],
    [K.mc('Who is calling?', ['Li Ming', 'David', 'the teacher'], 0), K.mc('What is Anna’s number?', ['139 8765 4321', '193 8765 4321', '139 5678 1234'], 0), K.tf('Li Ming will call again tomorrow.', true)]);
  L('u18', 'Last Sunday', 'Anna asks David about his Sunday.', [
    f(an, '你星期天做什么了？'), m(dw, '我去商店买了一些东西。'), f(an, '你买了什么？'), m(dw, '买了两本书。下午我在家休息了。'), f(an, '你没去看电影吗？'), m(dw, '没去。')],
    [K.mc('What did David buy?', ['two books', 'clothes', 'fruit'], 0), K.mc('What did he do in the afternoon?', ['rested at home', 'saw a film', 'played football'], 0), K.tf('David went to the cinema.', false)]);
  L('u19', 'At the restaurant', 'Two friends order dinner.', [
    f('服务员', '欢迎光临！几位？'), m(dw, '两位。'), f('服务员', '你们要什么？'), m(dw, '一个鱼，一个鸡肉，两碗米饭。'), f(an, '还要一壶茶。'), f('服务员', '好的，请等一下。')],
    [K.mc('How many people?', ['2', '3', '4'], 0), K.mc('What do they drink?', ['tea', 'coffee', 'water'], 0), K.tf('They order two bowls of rice.', true)]);

  /* Level test: 30 questions, 25 minutes. The right answer moves between A, B and C. */
  var n = 0, T = function (q, right, w1, w2) { var o = [w1, w2]; o.splice(n++ % 3, 0, right); return { t: 'mc', q: q, o: o, a: o.indexOf(right) }; };
  var IDS = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19'];
  IFX.units('zh-a1', [{ id: 't1', title: 'Mandarin Chinese A1 level test', topic: 'Level test', lessons: [{ id: 't', type: 'test', title: 'Mandarin Chinese A1 level test (HSK 3.0 Level 1)', mins: 25, ex: [
    T('“谢谢” means…', 'thank you', 'sorry', 'goodbye'), T('The polite “you” is…', '您', '你们', '他'), T('Which mark shows the falling 4th tone?', 'à', 'á', 'ā'),
    T('I am a student. = …', '我是学生。', '我学生。', '我是学生吗。'), T('Are you Chinese? = 你是中国人 ___？', '吗', '呢', '吧'), T('I don’t have a brother. = 我 ___ 哥哥。', '没有', '不有', '不是'),
    T('“妹妹” is…', 'younger sister', 'older sister', 'younger brother'), T('two people = …', '两个人', '二个人', '两人个'), T('56 = …', '五十六', '六十五', '五六'),
    T('How old are you? (to an adult) = …', '你多大？', '你几岁个？', '你多少？'), T('Monday = …', '星期一', '星期天', '一星期'), T('3:30 = …', '三点半', '半三点', '三半点'),
    T('I get up at 7. = …', '我七点起床。', '我起床七点。', '七点我起床了了。'), T('I would like tea. = 我 ___ 喝茶。', '想', '是', '在'), T('a cup of coffee = 一 ___ 咖啡', '杯', '本', '个个'),
    T('How much is it? = …', '多少钱？', '几钱？', '什么钱？'), T('Where is the hospital? = …', '医院在哪儿？', '医院是哪儿？', '哪儿医院在？'), T('There is a book on the table. = …', '桌子上有一本书。', '一本书有桌子上。', '桌子有上书。'),
    T('I go to Astana by train. = …', '我坐火车去阿斯塔纳。', '我去阿斯塔纳坐火车。', '我火车坐去阿斯塔纳。'), T('It is too cold! = …', '太冷了！', '很冷了！', '太冷！'), T('It is hot today. = …', '今天很热。', '今天是热。', '今天热是。'),
    T('We all like music. = 我们 ___ 喜欢音乐。', '都', '也', '和'), T('I like it too. = …', '我也喜欢。', '我喜欢也。', '也我喜欢。'), T('I can swim (I learned). = 我 ___ 游泳。', '会', '能', '想'),
    T('I can speak a little Chinese. = …', '我会说一点儿汉语。', '我一点儿会说汉语。', '我会一点儿说汉语。'), T('I’ll call you. = …', '我给你打电话。', '我打电话你。', '我你给打电话。'), T('I’m fine, and you? = 我很好，你 ___？', '呢', '吗', '吧'),
    T('I bought a book yesterday. = …', '我昨天买了一本书。', '我昨天买一本书了了。', '我买了昨天一本书。'), T('I didn’t go. = …', '我没去。', '我不去了。', '我没去了。'), T('“好吃” means…', 'delicious', 'hungry', 'expensive')] }] }]);
  IFX.order('zh-a1', IDS.concat(['t1']));
})();
