/* Built by tools/lingo/build-zh.py from tools/lingo/zh/ — edit the source there. */
/* IF Lingo · Mandarin Chinese A1 (HSK 3.0 Level 1): an original IF Academy course for people who speak English.
   Source for both versions: tools/lingo/build-zh.py writes app/courses/lingo-zh.js (Simplified, zh-CN) and
   app/courses/lingo-zh-tw.js (Traditional, zh-TW, Taiwan usage). Do not edit the app/courses files by hand.
   Word lines: word | part of speech | meaning in English | example | (empty) | pinyin with tone marks | the example in English.
   Readings: each line in characters, then the same line in pinyin. Word-order exercises: words separated by spaces. */
IFX.course({
  id: 'zh-a1', track: 'lang', lang: 'zh-CN', level: 'A1', next: 'A2', icon: '🀄',
  title: 'Mandarin Chinese A1', sub: 'HSK 3.0 Level 1 · Simplified characters',
  blurb: 'Pinyin and the four tones, then greetings, family, numbers, time, food, shopping, places, transport and your day: 300 words (the HSK 3.0 Level 1 list), the first 250 characters, 20 grammar points, listening in every unit and a level test, explained in English.',
  units: []
});
(function () {
  var k = IFX.k;
  IFX.make('zh-a1', [
    { id: 'u0', t: '拼音和声调 · Pinyin and tones', topic: 'Pinyin',
      v: ['Your first Chinese words', `
你 | pronoun | you | 你好！ | | nǐ | Hello!
好 | adjective | good, well | 很好。 | | hǎo | Very good.
我 | pronoun | I, me | 我很好。 | | wǒ | I am fine.
是 | verb | to be (am, is, are) | 我是老师。 | | shì | I am a teacher.
不 | adverb | not, no | 我不是老师。 | | bù | I am not a teacher.
妈妈 | noun | mum, mother | 我妈妈很好。 | | māma | My mum is well.
人 | noun | person, people | 他是好人。 | | rén | He is a good person.
老师 | noun | teacher | 你好，老师！ | | lǎoshī | Hello, teacher!`],
      g: ['The four tones', '<p>Chinese words are written in <b>characters</b> (汉字 hànzì). <b>Pinyin</b> shows how to say them in Latin letters. Every syllable has a <b>tone</b>: the voice goes up, down, or stays level, and the tone changes the meaning.</p><table><tr><th>Tone</th><th>Mark</th><th>Voice</th><th>Example</th></tr><tr><td>1st</td><td>ā</td><td>high and level</td><td><b>mā</b> 妈 mum</td></tr><tr><td>2nd</td><td>á</td><td>rises, like “What?”</td><td><b>má</b> 麻 hemp</td></tr><tr><td>3rd</td><td>ǎ</td><td>low, dips</td><td><b>mǎ</b> 马 horse</td></tr><tr><td>4th</td><td>à</td><td>falls fast, like “No!”</td><td><b>mà</b> 骂 to scold</td></tr><tr><td>neutral</td><td>a</td><td>short and light</td><td>ma 吗 (question word)</td></tr></table><p><b>Two 3rd tones together:</b> the first one is said as a 2nd tone: nǐ hǎo → <b>ní hǎo</b>.</p><p><b>不 bù</b> becomes <b>bú</b> before a 4th tone: 不是 <b>bú shì</b>.</p><p>Hard sounds: <b>x</b> ≈ “sh” with a smile · <b>q</b> ≈ “ch” with a smile · <b>j</b> ≈ “j” with a smile · <b>zh, ch, sh, r</b>: tongue back · <b>c</b> = “ts” · <b>z</b> = “dz” · <b>ü</b> = “ee” with round lips.</p>', [
        k.mc('Which tone is high and level?', ['1st tone: ā', '3rd tone: ǎ', '4th tone: à'], 0),
        k.mc('mā and mǎ are…', ['different words', 'the same word', 'the same tone'], 0),
        k.mc('How do you really say 你好 nǐ hǎo?', ['ní hǎo', 'nǐ hǎo with two low tones', 'nì hào'], 0),
        k.mc('不是 is said…', ['bú shì', 'bù shì', 'bǔ shì'], 0),
        k.tf('The pinyin letter “x” sounds a little like English “sh”.', true),
        k.ord('我 是 老师')]],
      r: ['In the classroom', '老师：你好！\nLǎoshī: Nǐ hǎo!\n\n安娜：老师好！\nĀnnà: Lǎoshī hǎo!\n\n老师：你是老师吗？\nLǎoshī: Nǐ shì lǎoshī ma?\n\n安娜：我不是老师。\nĀnnà: Wǒ bú shì lǎoshī.\n\n(吗 ma = a question word, see Unit 3)', [
        k.mc('What does Anna say to the teacher?', ['老师好！', '我是老师。', '妈妈好！'], 0), k.tf('Anna is a teacher.', false), k.mc('How is 不是 said here?', ['bú shì', 'bù shì', 'bǔ shì'], 0)]] },

    { id: 'u1', t: '你好！· Hello!', topic: 'Greetings',
      v: ['Hello, thank you, goodbye', `
你好 | phrase | hello | 你好，安娜！ | | nǐ hǎo | Hello, Anna!
您 | pronoun | you (polite) | 您好，王老师！ | | nín | Hello, Teacher Wang!
谢谢 | verb | thank you | 谢谢你！ | | xièxie | Thank you!
不客气 | phrase | you are welcome | 不客气！ | | bú kèqi | You are welcome!
对不起 | phrase | sorry | 对不起，老师。 | | duìbuqǐ | Sorry, teacher.
没关系 | phrase | it does not matter | 没关系！ | | méi guānxi | That's OK!
再见 | phrase | goodbye | 老师，再见！ | | zàijiàn | Goodbye, teacher!
你们 | pronoun | you (more than one) | 你们好！ | | nǐmen | Hello, everyone!`],
      g: ['Saying hello: 你 / 您 / 你们, and 们', '<p><b>你好</b> nǐ hǎo is “hello” to one person. To be polite (a teacher, an older person, a customer) say <b>您好</b> nín hǎo.</p><p><b>们</b> men makes a pronoun plural:</p><ul><li>我 wǒ I → <b>我们</b> wǒmen we</li><li>你 nǐ you → <b>你们</b> nǐmen you (all)</li><li>他 tā he → <b>他们</b> tāmen they</li></ul><p>Chinese often puts the person first: <b>老师好！</b> = Hello, teacher! · <b>大家好！</b> dàjiā hǎo = Hello, everyone!</p><p>Answering: 谢谢！→ <b>不客气！</b> · 对不起！→ <b>没关系！</b></p>', [
        k.mc('You meet your friend’s grandmother. You say…', ['您好！', '你们好！', '再见！'], 0),
        k.mc('Someone says 谢谢！ You answer…', ['不客气！', '没关系！', '对不起！'], 0),
        k.mc('Someone says 对不起！ You answer…', ['没关系！', '谢谢！', '你好！'], 0),
        k.mc('我 + 们 = …', ['我们 (we)', '你们 (you all)', '他们 (they)'], 0),
        k.tf('老师好！ means “Hello, teacher!”', true),
        k.ord('你们 好')]],
      r: ['At the language school', '王老师：同学们好！\nWáng lǎoshī: Tóngxuémen hǎo!\n\n学生：老师好！\nXuésheng: Lǎoshī hǎo!\n\n大卫：对不起，老师！\nDàwèi: Duìbuqǐ, lǎoshī!\n\n王老师：没关系。\nWáng lǎoshī: Méi guānxi.\n\n大卫：谢谢您！\nDàwèi: Xièxie nín!\n\n王老师：不客气。\nWáng lǎoshī: Bú kèqi.\n\n(同学们 tóngxuémen = classmates, students · 学生 xuésheng = student)', [
        k.mc('Why does David say 对不起?', ['He is late or made a mistake.', 'He is saying hello.', 'He is saying goodbye.'], 0), k.mc('What does the teacher answer to 谢谢您?', ['不客气。', '没关系。', '再见。'], 0), k.tf('David uses the polite “you” with the teacher.', true)]] },

    { id: 'u2', t: '我叫大卫 · My name is David', topic: 'Names',
      v: ['Names and people', `
叫 | verb | to be called | 我叫大卫。 | | jiào | My name is David.
名字 | noun | name | 你叫什么名字？ | | míngzi | What is your name?
什么 | question word | what | 这是什么？ | | shénme | What is this?
他 | pronoun | he, him | 他是我老师。 | | tā | He is my teacher.
她 | pronoun | she, her | 她叫安娜。 | | tā | Her name is Anna.
学生 | noun | student | 我是学生。 | | xuésheng | I am a student.
同学 | noun | classmate | 他是我同学。 | | tóngxué | He is my classmate.
谁 | question word | who | 她是谁？ | | shéi | Who is she?`],
      g: ['是 and 叫: “I am…”, “I am called…”', '<p><b>A 是 B</b> = A is B (two nouns). The verb never changes: 我是, 你是, 他是, 我们是.</p><ul><li>我<b>是</b>学生。 I am a student.</li><li>她<b>不是</b>老师。 She is not a teacher. (不 before the verb)</li></ul><p><b>叫</b> jiào = to be called: 我<b>叫</b>安娜。 My name is Anna.</p><p><b>Question words stay in the place of the answer.</b> No change of word order:</p><ul><li>你叫<b>什么</b>名字？ → 我叫<b>大卫</b>。</li><li>她是<b>谁</b>？ → 她是<b>安娜</b>。</li></ul><p>他 and 她 are both said <b>tā</b>: only the characters are different.</p>', [
        k.mc('What is your name? = …', ['你叫什么名字？', '什么你叫名字？', '你是什么？'], 0),
        k.mc('She is not a student. = 她 ___ 学生。', ['不是', '是不', '没是'], 0),
        k.mc('— 他是谁？ — …', ['他是我同学。', '他叫什么。', '我是学生。'], 0),
        k.tf('他 (he) and 她 (she) sound the same.', true),
        k.mc('我们 ___ 学生。 (We are students.)', ['是', '叫', '们'], 0),
        k.ord('我 叫 安娜')]],
      r: ['A new classmate', '安娜：你好！我叫安娜。你叫什么名字？\nĀnnà: Nǐ hǎo! Wǒ jiào Ānnà. Nǐ jiào shénme míngzi?\n\n大卫：你好！我叫大卫。\nDàwèi: Nǐ hǎo! Wǒ jiào Dàwèi.\n\n安娜：你是老师吗？\nĀnnà: Nǐ shì lǎoshī ma?\n\n大卫：不是，我是学生。她是谁？\nDàwèi: Bú shì, wǒ shì xuésheng. Tā shì shéi?\n\n安娜：她是王老师。\nĀnnà: Tā shì Wáng lǎoshī.', [
        k.mc('What is the man’s name?', ['大卫', '安娜', '王老师'], 0), k.tf('David is a teacher.', false), k.mc('Who is the woman they talk about?', ['the teacher, Ms Wang', 'Anna’s mum', 'a student'], 0)]] },

    { id: 'u3', t: '你是哪国人？· Where are you from?', topic: 'Countries',
      v: ['Countries and languages', `
哪 | question word | which | 你是哪国人？ | | nǎ | Which country are you from?
国 | noun | country | 中国是大国。 | | guó | China is a big country.
中国 | noun | China | 我是中国人。 | | Zhōngguó | I am Chinese.
哈萨克斯坦 | noun | Kazakhstan | 我是哈萨克斯坦人。 | | Hāsàkèsītǎn | I am from Kazakhstan.
俄罗斯 | noun | Russia | 她是俄罗斯人。 | | Éluósī | She is Russian.
美国 | noun | the USA | 他是美国人吗？ | | Měiguó | Is he American?
英国 | noun | the UK | 我是英国人。 | | Yīngguó | I am British.
汉语 | noun | Chinese (the language) | 我学习汉语。 | | Hànyǔ | I study Chinese.`],
      g: ['Yes/no questions with 吗', '<p>To make a yes/no question, put <b>吗 ma</b> at the end. The word order does not change.</p><ul><li>你是中国人。 You are Chinese. → 你是中国人<b>吗</b>？ Are you Chinese?</li></ul><p>There is no word for “yes” or “no”: answer with the verb.</p><ul><li>— 你是老师吗？ — <b>是</b>，我是老师。 / <b>不是</b>，我是学生。</li></ul><p>Country + <b>人</b> = a person from that country: 中国<b>人</b> Chinese person · 俄罗斯<b>人</b> Russian · 哈萨克斯坦<b>人</b> Kazakhstani.</p><p><b>哪国人？</b> Which country person? = Where are you from?</p>', [
        k.mc('Are you Russian? = …', ['你是俄罗斯人吗？', '吗你是俄罗斯人？', '你吗是俄罗斯人？'], 0),
        k.mc('— 你是美国人吗？ — No. = …', ['不是。', '不。', '没有。'], 0),
        k.mc('a person from China = …', ['中国人', '人中国', '中国国'], 0),
        k.mc('Where are you from? = 你是 ___ 国人？', ['哪', '吗', '什么'], 0),
        k.tf('In a 吗 question the word order changes.', false),
        k.ord('他 是 英国 人 吗')]],
      r: ['At a party in Kostanay', '安娜：你好！你是中国人吗？\nĀnnà: Nǐ hǎo! Nǐ shì Zhōngguó rén ma?\n\n李明：是，我是中国人。你是哪国人？\nLǐ Míng: Shì, wǒ shì Zhōngguó rén. Nǐ shì nǎ guó rén?\n\n安娜：我是哈萨克斯坦人。他是美国人吗？\nĀnnà: Wǒ shì Hāsàkèsītǎn rén. Tā shì Měiguó rén ma?\n\n李明：不是，他是英国人，他叫大卫。他学习汉语。\nLǐ Míng: Bú shì, tā shì Yīngguó rén, tā jiào Dàwèi. Tā xuéxí Hànyǔ.', [
        k.mc('Where is Li Ming from?', ['China', 'Kazakhstan', 'the UK'], 0), k.mc('Where is David from?', ['the UK', 'the USA', 'Russia'], 0), k.tf('David studies Chinese.', true)]] },

    { id: 'u4', t: '我的家 · My family', topic: 'Family',
      v: ['Family', `
家 | noun | family, home | 我家有四个人。 | | jiā | There are four people in my family.
爸爸 | noun | dad, father | 我爸爸是老师。 | | bàba | My dad is a teacher.
哥哥 | noun | older brother | 我有一个哥哥。 | | gēge | I have an older brother.
姐姐 | noun | older sister | 她是我姐姐。 | | jiějie | She is my older sister.
弟弟 | noun | younger brother | 我弟弟是学生。 | | dìdi | My younger brother is a student.
妹妹 | noun | younger sister | 你有妹妹吗？ | | mèimei | Do you have a younger sister?
有 | verb | to have; there is | 我有一个妹妹。 | | yǒu | I have a younger sister.
的 | particle | ’s, of (belonging) | 这是我的家。 | | de | This is my home.`],
      g: ['的 (my, your) and 有 / 没有', '<p><b>的 de</b> shows belonging, like ’s: 我<b>的</b>书 my book · 安娜<b>的</b>哥哥 Anna’s brother.</p><p>With family and close people, 的 is often dropped: <b>我妈妈</b> my mum · <b>我家</b> my family.</p><p><b>有 yǒu</b> = to have. The negative is always <b>没有 méiyǒu</b> (never 不有):</p><ul><li>我<b>有</b>一个哥哥。 I have an older brother.</li><li>我<b>没有</b>妹妹。 I do not have a younger sister.</li><li>你<b>有</b>弟弟<b>吗</b>？ Do you have a younger brother?</li></ul><p>Chinese has different words for older and younger brothers and sisters.</p>', [
        k.mc('I do not have a brother. = 我 ___ 哥哥。', ['没有', '不有', '不是'], 0),
        k.mc('Anna’s dad = …', ['安娜的爸爸', '爸爸的安娜', '安娜爸爸的'], 0),
        k.mc('your older sister = …', ['你姐姐', '你妹妹', '你哥哥'], 0),
        k.mc('— 你有弟弟吗？ — Yes. = …', ['有。', '是。', '好。'], 0),
        k.tf('我妈妈 (without 的) is correct Chinese.', true),
        k.ord('这 是 我 的 家')]],
      r: ['A family photo', '这是我的家。我家有五个人：爸爸、妈妈、哥哥、妹妹和我。\nZhè shì wǒ de jiā. Wǒ jiā yǒu wǔ ge rén: bàba, māma, gēge, mèimei hé wǒ.\n\n我爸爸是医生，我妈妈是老师。\nWǒ bàba shì yīshēng, wǒ māma shì lǎoshī.\n\n我哥哥叫大明，他是学生。我妹妹叫小红。\nWǒ gēge jiào Dàmíng, tā shì xuésheng. Wǒ mèimei jiào Xiǎohóng.\n\n我没有姐姐，也没有弟弟。\nWǒ méiyǒu jiějie, yě méiyǒu dìdi.\n\n(这 zhè = this · 五 wǔ = five · 和 hé = and · 医生 yīshēng = doctor · 也 yě = also)', [
        k.mc('How many people are in the family?', ['5', '4', '3'], 0), k.mc('What is the mother’s job?', ['teacher', 'doctor', 'student'], 0), k.tf('The writer has an older sister.', false)]] },

    { id: 'u5', t: '你多大？· Numbers and age', topic: 'Numbers',
      v: ['Numbers', `
一 | number | one | 一个人 | | yī | one person
二 | number | two | 二月 | | èr | February
三 | number | three | 三个学生 | | sān | three students
十 | number | ten | 十个人 | | shí | ten people
两 | number | two (before a measure word) | 我有两个姐姐。 | | liǎng | I have two older sisters.
几 | question word | how many (small number) | 你家有几个人？ | | jǐ | How many people are in your family?
岁 | noun | year (of age) | 我二十岁。 | | suì | I am twenty.
多大 | phrase | how old | 你多大？ | | duō dà | How old are you?`],
      g: ['Numbers 1–99, 个, and 两', '<p>0 líng · 1 yī · 2 èr · 3 sān · 4 sì · 5 wǔ · 6 liù · 7 qī · 8 bā · 9 jiǔ · 10 shí</p><p>Build the rest like a sum: 11 = <b>十一</b> · 20 = <b>二十</b> (two tens) · 35 = <b>三十五</b> · 99 = <b>九十九</b>.</p><p>Between a number and a noun you need a <b>measure word</b>. The general one is <b>个 ge</b>: 三<b>个</b>人 three people.</p><p>For “two” before a measure word, say <b>两 liǎng</b>, not 二: <b>两个</b>哥哥.</p><p>Age: 我<b>二十岁</b>。 I am 20 (no 是). Ask a child: 你<b>几</b>岁？ Ask an adult: 你<b>多大</b>？</p>', [
        k.mc('45 = …', ['四十五', '五十四', '四五'], 0),
        k.mc('two brothers = …', ['两个哥哥', '二个哥哥', '两哥哥'], 0),
        k.mc('I am 30. = …', ['我三十岁。', '我是三十。', '我有三十岁。'], 0),
        k.mc('You ask a seven-year-old: …', ['你几岁？', '你多大？', '你几个？'], 0),
        k.tf('十八 is 18.', true),
        k.ord('我 有 两 个 妹妹')]],
      r: ['How old is everyone?', '老师：大卫，你多大？\nLǎoshī: Dàwèi, nǐ duō dà?\n\n大卫：我二十二岁。\nDàwèi: Wǒ èrshí\'èr suì.\n\n老师：你有弟弟妹妹吗？\nLǎoshī: Nǐ yǒu dìdi mèimei ma?\n\n大卫：我有两个妹妹。一个十岁，一个十五岁。\nDàwèi: Wǒ yǒu liǎng ge mèimei. Yí ge shí suì, yí ge shíwǔ suì.\n\n老师：你家有几个人？\nLǎoshī: Nǐ jiā yǒu jǐ ge rén?\n\n大卫：五个人。\nDàwèi: Wǔ ge rén.', [
        k.mc('How old is David?', ['22', '20', '12'], 0), k.mc('How many younger sisters does he have?', ['2', '1', '5'], 0), k.tf('One sister is ten.', true)]] },

    { id: 'u6', t: '今天几号？· Days and dates', topic: 'Dates',
      v: ['Days and dates', `
今天 | noun | today | 今天几号？ | | jīntiān | What is the date today?
明天 | noun | tomorrow | 明天见！ | | míngtiān | See you tomorrow!
昨天 | noun | yesterday | 昨天是星期一。 | | zuótiān | Yesterday was Monday.
年 | noun | year | 今年是二〇二六年。 | | nián | This year is 2026.
月 | noun | month | 我的生日是三月。 | | yuè | My birthday is in March.
号 | noun | day of the month (spoken) | 今天十二月四号。 | | hào | Today is the fourth of December.
星期 | noun | week | 今天星期几？ | | xīngqī | What day is it today?
生日 | noun | birthday | 生日快乐！ | | shēngrì | Happy birthday!`],
      g: ['Dates: big to small', '<p>Chinese dates go from <b>big to small</b>: year → month → day → weekday.</p><p><b>二〇二六年十二月四号，星期五</b> = Friday, 4 December 2026. Years are read digit by digit: èr líng èr liù nián.</p><p>Months are numbers: 一月 January · 二月 February … 十二月 December.</p><p>Weekdays are numbers too: 星期<b>一</b> Monday … 星期<b>六</b> Saturday, and <b>星期天</b> (or 星期日) Sunday.</p><p>Ask: 今天<b>几</b>号？ What is the date? · 今天星期<b>几</b>？ What day is it? No 是 is needed: 今天星期五。</p>', [
        k.mc('Wednesday = …', ['星期三', '星期四', '三星期'], 0),
        k.mc('Sunday = …', ['星期天', '星期七', '星期一'], 0),
        k.mc('8 March = …', ['三月八号', '八号三月', '八月三号'], 0),
        k.mc('What day is it today? = 今天星期 ___？', ['几', '什么', '哪'], 0),
        k.tf('In Chinese, the year comes before the month.', true),
        k.ord('我 的 生日 是 五月 十 号')]],
      r: ['A birthday', '安娜：大卫，你的生日是几月几号？\nĀnnà: Dàwèi, nǐ de shēngrì shì jǐ yuè jǐ hào?\n\n大卫：十二月五号。\nDàwèi: Shí\'èr yuè wǔ hào.\n\n安娜：明天？今天是十二月四号！\nĀnnà: Míngtiān? Jīntiān shì shí\'èr yuè sì hào!\n\n大卫：对，明天是我的生日，星期六。\nDàwèi: Duì, míngtiān shì wǒ de shēngrì, xīngqīliù.\n\n安娜：生日快乐！\nĀnnà: Shēngrì kuàilè!\n\n(对 duì = right, yes · 快乐 kuàilè = happy)', [
        k.mc('When is David’s birthday?', ['5 December', '4 December', '12 May'], 0), k.mc('What day is tomorrow?', ['Saturday', 'Friday', 'Sunday'], 0), k.tf('Today is David’s birthday.', false)]] },

    { id: 'u7', t: '现在几点？· What time is it?', topic: 'Time',
      v: ['Time of day', `
现在 | noun | now | 现在几点？ | | xiànzài | What time is it now?
点 | measure word | o’clock | 现在八点。 | | diǎn | It is eight o’clock.
分 | measure word | minute | 七点十分 | | fēn | ten past seven
半 | number | half | 三点半 | | bàn | half past three
上午 | noun | morning (before noon) | 我上午上课。 | | shàngwǔ | I have class in the morning.
中午 | noun | noon | 中午见！ | | zhōngwǔ | See you at noon!
下午 | noun | afternoon | 下午三点 | | xiàwǔ | three in the afternoon
晚上 | noun | evening | 晚上好！ | | wǎnshang | Good evening!`],
      g: ['Telling the time; time words go before the verb', '<p><b>点 diǎn</b> = o’clock · <b>分 fēn</b> = minutes · <b>半 bàn</b> = half.</p><ul><li>8:00 八<b>点</b> · 8:10 八点十<b>分</b> · 8:30 八点<b>半</b> · 2:00 <b>两</b>点 (not 二点)</li></ul><p>Part of the day comes first: <b>下午</b>三点 3 pm · <b>晚上</b>八点 8 pm.</p><p><b>When</b> something happens goes <b>before the verb</b>, never at the end:</p><ul><li>我<b>八点</b>上课。 I have class at eight.</li><li>我们<b>明天下午</b>见。 We meet tomorrow afternoon.</li></ul>', [
        k.mc('2:30 = …', ['两点半', '二点半', '半两点'], 0),
        k.mc('7 pm = …', ['晚上七点', '七点晚上', '上午七点'], 0),
        k.mc('I start work at nine. = …', ['我九点上班。', '我上班九点。', '九点上班我。'], 0),
        k.mc('What time is it now? = 现在 ___ 点？', ['几', '多少', '什么'], 0),
        k.tf('十点二十分 is 10:20.', true),
        k.ord('我们 晚上 七 点 见')]],
      r: ['Making a plan', '李明：安娜，你明天上午有课吗？\nLǐ Míng: Ānnà, nǐ míngtiān shàngwǔ yǒu kè ma?\n\n安娜：有，我八点半上课，十二点下课。\nĀnnà: Yǒu, wǒ bā diǎn bàn shàngkè, shí\'èr diǎn xiàkè.\n\n李明：下午呢？\nLǐ Míng: Xiàwǔ ne?\n\n安娜：下午我没有课。\nĀnnà: Xiàwǔ wǒ méiyǒu kè.\n\n李明：我们下午两点见，好吗？\nLǐ Míng: Wǒmen xiàwǔ liǎng diǎn jiàn, hǎo ma?\n\n安娜：好！\nĀnnà: Hǎo!\n\n(课 kè = class · 上课 = class starts · 下课 = class ends · 呢 ne = and…? · 见 jiàn = to meet)', [
        k.mc('When does Anna’s class start?', ['8:30', '8:00', '12:00'], 0), k.tf('Anna has class in the afternoon.', false), k.mc('When do they meet?', ['2 pm tomorrow', '12 noon tomorrow', '8:30 tomorrow'], 0)]] },

    { id: 'u8', t: '我想喝茶 · Food and drink', topic: 'Food',
      v: ['Food and drink', `
吃 | verb | to eat | 你想吃什么？ | | chī | What would you like to eat?
喝 | verb | to drink | 我喝水。 | | hē | I drink water.
茶 | noun | tea | 我想喝茶。 | | chá | I would like some tea.
水 | noun | water | 请给我水。 | | shuǐ | Water for me, please.
咖啡 | noun | coffee | 你喝咖啡吗？ | | kāfēi | Do you drink coffee?
米饭 | noun | cooked rice | 我吃米饭。 | | mǐfàn | I eat rice.
面条 | noun | noodles | 我很喜欢面条。 | | miàntiáo | I really like noodles.
想 | verb | to want to, would like to | 我想吃面条。 | | xiǎng | I would like noodles.`],
      g: ['想 and 要: wanting something', '<p><b>想 xiǎng + verb</b> = would like to (polite, a wish): 我<b>想</b>喝茶。 I would like to drink tea.</p><p><b>要 yào + noun</b> = to want, to order (clear and direct, normal in shops and cafés): 我<b>要</b>一杯咖啡。 I want a coffee.</p><p>The negative of both is <b>不想</b>: 我不想喝咖啡。 I do not want coffee. (不要 means “don’t!”)</p><p>Ask: 你<b>想</b>吃什么？ What would you like to eat? · 你<b>要</b>茶<b>还是</b>咖啡？ Tea or coffee? (还是 háishi = or, in questions)</p>', [
        k.mc('I would like to eat noodles. = 我 ___ 吃面条。', ['想', '是', '有'], 0),
        k.mc('I don’t want coffee. = 我 ___ 喝咖啡。', ['不想', '没想', '想不'], 0),
        k.mc('Tea or coffee? = 茶 ___ 咖啡？', ['还是', '和', '吗'], 0),
        k.mc('In a café you say: 我 ___ 一杯茶。', ['要', '是', '叫'], 0),
        k.tf('喝 means “to drink”.', true),
        k.ord('你 想 吃 什么')]],
      r: ['At a café', '服务员：您好！您要什么？\nFúwùyuán: Nín hǎo! Nín yào shénme?\n\n大卫：我要一杯咖啡。\nDàwèi: Wǒ yào yì bēi kāfēi.\n\n服务员：您呢？您要咖啡还是茶？\nFúwùyuán: Nín ne? Nín yào kāfēi háishi chá?\n\n安娜：我不想喝咖啡，我想喝茶。\nĀnnà: Wǒ bù xiǎng hē kāfēi, wǒ xiǎng hē chá.\n\n服务员：好的。你们想吃什么吗？\nFúwùyuán: Hǎo de. Nǐmen xiǎng chī shénme ma?\n\n大卫：我们想吃面条。\nDàwèi: Wǒmen xiǎng chī miàntiáo.\n\n(服务员 fúwùyuán = waiter · 杯 bēi = cup)', [
        k.mc('What does David drink?', ['coffee', 'tea', 'water'], 0), k.mc('What does Anna drink?', ['tea', 'coffee', 'nothing'], 0), k.mc('What do they want to eat?', ['noodles', 'rice', 'nothing'], 0)]] },

    { id: 'u9', t: '多少钱？· How much is it?', topic: 'Shopping',
      v: ['Shopping and money', `
买 | verb | to buy | 我想买水果。 | | mǎi | I want to buy some fruit.
钱 | noun | money | 多少钱？ | | qián | How much is it?
块 | measure word | yuan (spoken money word) | 十块钱 | | kuài | ten yuan
多少 | question word | how many, how much | 一共多少钱？ | | duōshao | How much is it altogether?
个 | measure word | general measure word | 一个苹果 | | gè | an apple
苹果 | noun | apple | 苹果多少钱一斤？ | | píngguǒ | How much are apples per jin?
贵 | adjective | expensive | 太贵了！ | | guì | Too expensive!
便宜 | adjective | cheap | 这个很便宜。 | | piányi | This one is cheap.`],
      g: ['Measure words, and 多少 / 几', '<p>Number + <b>measure word</b> + noun. Learn the noun with its measure word:</p><table><tr><td><b>个</b> gè</td><td>people and most things</td><td>三个人, 一个苹果</td></tr><tr><td><b>杯</b> bēi</td><td>a cup / glass of</td><td>一杯茶</td></tr><tr><td><b>本</b> běn</td><td>books</td><td>两本书</td></tr><tr><td><b>块</b> kuài</td><td>yuan (money)</td><td>五块钱</td></tr></table><p><b>几 jǐ</b> asks about a small number (under 10) and needs a measure word: 几<b>个</b>？ <b>多少 duōshao</b> is for any number: <b>多少钱</b>？ How much?</p><p><b>这 zhè</b> this · <b>那 nà</b> that: 这<b>个</b> this one · 那<b>个</b> that one.</p>', [
        k.mc('two cups of coffee = …', ['两杯咖啡', '两个杯咖啡', '二杯咖啡'], 0),
        k.mc('How much is this? = 这个 ___ 钱？', ['多少', '几', '什么'], 0),
        k.mc('three books = 三 ___ 书', ['本', '个', '杯'], 0),
        k.mc('“That one” = …', ['那个', '这个', '哪个'], 0),
        k.tf('In a shop, 块 is a word for yuan.', true),
        k.ord('这 个 苹果 很 贵')]],
      r: ['At the fruit stall', '大卫：你好！苹果多少钱一斤？\nDàwèi: Nǐ hǎo! Píngguǒ duōshao qián yì jīn?\n\n卖水果的：八块。\nMài shuǐguǒ de: Bā kuài.\n\n大卫：太贵了！这个呢？\nDàwèi: Tài guì le! Zhège ne?\n\n卖水果的：这个便宜，五块一斤。\nMài shuǐguǒ de: Zhège piányi, wǔ kuài yì jīn.\n\n大卫：好，我买两斤。\nDàwèi: Hǎo, wǒ mǎi liǎng jīn.\n\n卖水果的：一共十块钱。谢谢！\nMài shuǐguǒ de: Yígòng shí kuài qián. Xièxie!\n\n(斤 jīn = half a kilo · 卖水果的 = fruit seller · 一共 yígòng = altogether · 太…了 = too…)', [
        k.mc('How much are the first apples?', ['8 yuan a jin', '5 yuan a jin', '10 yuan a jin'], 0), k.mc('How much does David pay?', ['10 yuan', '16 yuan', '5 yuan'], 0), k.tf('David thinks the first apples are cheap.', false)]] }
  ]);
})();

(function () {
  var k = IFX.k;
  IFX.make('zh-a1', [
    { id: 'u10', t: '你在哪儿？· Where are you?', topic: 'Places',
      v: ['Places in town', `
在 | verb | to be at, in | 我在家。 | | zài | I am at home.
哪儿 | question word | where | 你在哪儿？ | | nǎr | Where are you?
这儿 | pronoun | here | 我在这儿！ | | zhèr | I am here!
那儿 | pronoun | there | 商店在那儿。 | | nàr | The shop is over there.
商店 | noun | shop | 我去商店。 | | shāngdiàn | I am going to the shop.
医院 | noun | hospital | 医院在哪儿？ | | yīyuàn | Where is the hospital?
学校 | noun | school | 我在学校学习。 | | xuéxiào | I study at school.
饭店 | noun | restaurant; hotel | 这个饭店很好。 | | fàndiàn | This restaurant is very good.`],
      g: ['在: where people and things are', '<p><b>Person / thing + 在 + place</b> = is at / in the place:</p><ul><li>我<b>在</b>学校。 I am at school.</li><li>医院<b>在</b>哪儿？ Where is the hospital?</li><li>他<b>不在</b>家。 He is not at home.</li></ul><p><b>在 + place</b> before another verb = where you do it: 我<b>在家</b>吃饭。 I eat at home. (The place goes <b>before</b> the verb.)</p><p><b>去 qù</b> = to go (to): 我<b>去</b>商店。 I go to the shop. No word for “to” is needed.</p><p>这儿 / 那儿 / 哪儿 are the northern words; you will also hear 这里 / 那里 / 哪里.</p>', [
        k.mc('Where is the school? = …', ['学校在哪儿？', '哪儿在学校？', '学校是哪儿？'], 0),
        k.mc('He is not here. = 他 ___ 这儿。', ['不在', '没在', '不是'], 0),
        k.mc('I eat at a restaurant. = …', ['我在饭店吃饭。', '我吃饭在饭店。', '饭店我在吃饭。'], 0),
        k.mc('I am going to the hospital. = 我 ___ 医院。', ['去', '在', '是'], 0),
        k.tf('In Chinese, the place usually comes before the verb.', true),
        k.ord('你 在 哪儿')]],
      r: ['On the phone', '安娜：喂，大卫，你在哪儿？\nĀnnà: Wéi, Dàwèi, nǐ zài nǎr?\n\n大卫：我在商店。你呢？\nDàwèi: Wǒ zài shāngdiàn. Nǐ ne?\n\n安娜：我在学校。你下午去哪儿？\nĀnnà: Wǒ zài xuéxiào. Nǐ xiàwǔ qù nǎr?\n\n大卫：我去医院看我朋友。\nDàwèi: Wǒ qù yīyuàn kàn wǒ péngyou.\n\n安娜：晚上我们在饭店吃饭，好吗？\nĀnnà: Wǎnshang wǒmen zài fàndiàn chīfàn, hǎo ma?\n\n大卫：好！\nDàwèi: Hǎo!\n\n(喂 wéi = hello on the phone · 看 kàn = to see, visit · 朋友 péngyou = friend)', [
        k.mc('Where is David now?', ['at the shop', 'at school', 'at the hospital'], 0), k.mc('Why is David going to the hospital?', ['to see a friend', 'he is ill', 'he works there'], 0), k.mc('Where will they eat this evening?', ['at a restaurant', 'at home', 'at school'], 0)]] },

    { id: 'u11', t: '桌子上有什么？· On, under, in front', topic: 'Position',
      v: ['Where things are', `
上 | noun | on, above | 桌子上有书。 | | shàng | There is a book on the table.
下 | noun | under, below | 猫在椅子下。 | | xià | The cat is under the chair.
里 | noun | in, inside | 包里有什么？ | | lǐ | What is in the bag?
前面 | noun | in front | 学校前面有商店。 | | qiánmiàn | There is a shop in front of the school.
后面 | noun | behind | 医院在学校后面。 | | hòumiàn | The hospital is behind the school.
桌子 | noun | table, desk | 这是我的桌子。 | | zhuōzi | This is my desk.
椅子 | noun | chair | 椅子在哪儿？ | | yǐzi | Where is the chair?
书 | noun | book | 桌子上有两本书。 | | shū | There are two books on the table.`],
      g: ['Place + 有 (there is) and position words', '<p>Position words come <b>after</b> the noun: 桌子<b>上</b> on the table · 包<b>里</b> in the bag · 学校<b>前面</b> in front of the school.</p><p><b>Place + 有 + thing</b> = there is / are … in that place:</p><ul><li>桌子上<b>有</b>一本书。 There is a book on the table.</li><li>包里<b>没有</b>钱。 There is no money in the bag.</li></ul><p>Compare: <b>Thing + 在 + place</b> (you know which thing): 我的书<b>在</b>桌子上。 My book is on the table.</p>', [
        k.mc('There is a cat under the chair. = …', ['椅子下有一只猫。', '有猫椅子下。', '椅子有猫下。'], 0),
        k.mc('My phone is in the bag. = 我的手机 ___ 包里。', ['在', '有', '是'], 0),
        k.mc('in front of the shop = …', ['商店前面', '前面商店', '商店的前'], 0),
        k.mc('What is on the table? = 桌子上 ___ 什么？', ['有', '在', '是'], 0),
        k.tf('In Chinese, “on the table” is 桌子上 (table + on).', true),
        k.ord('包 里 没有 钱')]],
      r: ['Where are my keys?', '大卫：妈妈，我的钥匙在哪儿？\nDàwèi: Māma, wǒ de yàoshi zài nǎr?\n\n妈妈：桌子上有吗？\nMāma: Zhuōzi shang yǒu ma?\n\n大卫：桌子上没有，只有两本书。\nDàwèi: Zhuōzi shang méiyǒu, zhǐ yǒu liǎng běn shū.\n\n妈妈：你的包里呢？\nMāma: Nǐ de bāo li ne?\n\n大卫：包里也没有……啊，在椅子下！\nDàwèi: Bāo li yě méiyǒu… À, zài yǐzi xià!\n\n(钥匙 yàoshi = keys · 只 zhǐ = only · 包 bāo = bag)', [
        k.mc('What is on the table?', ['two books', 'the keys', 'a bag'], 0), k.mc('Where are the keys?', ['under the chair', 'in the bag', 'on the table'], 0), k.tf('The keys are in the bag.', false)]] },

    { id: 'u12', t: '你怎么去？· Getting around', topic: 'Transport',
      v: ['Transport', `
去 | verb | to go | 我去北京。 | | qù | I am going to Beijing.
来 | verb | to come | 你来我家吧！ | | lái | Come to my place!
坐 | verb | to sit; to go by (bus, train, plane) | 我坐飞机去。 | | zuò | I am going by plane.
开车 | verb | to drive | 我爸爸开车去上班。 | | kāichē | My dad drives to work.
出租车 | noun | taxi | 我们坐出租车吧。 | | chūzūchē | Let's take a taxi.
飞机 | noun | plane | 飞机几点到？ | | fēijī | What time does the plane arrive?
火车 | noun | train | 我坐火车去阿斯塔纳。 | | huǒchē | I go to Astana by train.
怎么 | question word | how | 你怎么去学校？ | | zěnme | How do you get to school?`],
      g: ['坐 … 去: how you travel', '<p>How you travel comes <b>before</b> the place: <b>坐</b> + transport + <b>去</b> + place.</p><ul><li>我<b>坐</b>火车<b>去</b>阿斯塔纳。 I go to Astana by train.</li><li>他<b>开车去</b>上班。 He drives to work.</li></ul><p>Walking: <b>走路</b>去 zǒulù qù. Ask: 你<b>怎么</b>去？ How are you getting there?</p><p><b>吧 ba</b> at the end makes a suggestion: 我们坐出租车<b>吧</b>。 Let’s take a taxi.</p>', [
        k.mc('I go to work by bus. = …', ['我坐公共汽车去上班。', '我去上班坐公共汽车。', '我坐去上班公共汽车。'], 0),
        k.mc('How do you get to school? = 你 ___ 去学校？', ['怎么', '什么', '哪儿'], 0),
        k.mc('Let’s go! = 我们走 ___！', ['吧', '吗', '呢'], 0),
        k.mc('He drives to Kostanay. = 他 ___ 去科斯塔奈。', ['开车', '坐车开', '车开'], 0),
        k.tf('来 means “to come”.', true),
        k.ord('我 坐 飞机 去 北京')]],
      r: ['A trip to Beijing', '李明：大卫，你什么时候去北京？\nLǐ Míng: Dàwèi, nǐ shénme shíhou qù Běijīng?\n\n大卫：下星期一。\nDàwèi: Xià xīngqīyī.\n\n李明：你怎么去？坐火车吗？\nLǐ Míng: Nǐ zěnme qù? Zuò huǒchē ma?\n\n大卫：不，坐火车太慢了。我坐飞机去。\nDàwèi: Bù, zuò huǒchē tài màn le. Wǒ zuò fēijī qù.\n\n李明：你怎么去机场？\nLǐ Míng: Nǐ zěnme qù jīchǎng?\n\n大卫：坐出租车。\nDàwèi: Zuò chūzūchē.\n\n(什么时候 shénme shíhou = when · 下星期一 = next Monday · 慢 màn = slow · 机场 jīchǎng = airport)', [
        k.mc('When is David going to Beijing?', ['next Monday', 'tomorrow', 'today'], 0), k.mc('How is he going to Beijing?', ['by plane', 'by train', 'by car'], 0), k.mc('How is he going to the airport?', ['by taxi', 'by bus', 'on foot'], 0)]] },

    { id: 'u13', t: '今天天气怎么样？· The weather', topic: 'Weather',
      v: ['Weather', `
天气 | noun | weather | 今天天气怎么样？ | | tiānqì | What is the weather like today?
冷 | adjective | cold | 今天很冷。 | | lěng | It is cold today.
热 | adjective | hot | 夏天很热。 | | rè | Summer is hot.
下雨 | verb | to rain | 明天下雨吗？ | | xià yǔ | Will it rain tomorrow?
下雪 | verb | to snow | 科斯塔奈冬天下雪。 | | xià xuě | It snows in Kostanay in winter.
很 | adverb | very | 我很好。 | | hěn | I am very well.
太 | adverb | too | 太冷了！ | | tài | It's too cold!
怎么样 | question word | how is it, what is it like | 你的家怎么样？ | | zěnmeyàng | What is your home like?`],
      g: ['Adjectives: 很, 太…了, 不', '<p>Chinese adjectives work like verbs: <b>no 是</b>. Put <b>很</b> before the adjective in a simple statement (it is often not strong “very”):</p><ul><li>今天<b>很冷</b>。 It is cold today. (not 今天是冷)</li><li>今天<b>不冷</b>。 It is not cold today.</li></ul><p><b>太 + adjective + 了</b> = too…! 太<b>热了</b>！ It’s too hot!</p><p><b>怎么样？</b> = How is…? 天气<b>怎么样</b>？ What is the weather like? It also makes suggestions: 我们去公园，<b>怎么样</b>？ Let’s go to the park. How about it?</p>', [
        k.mc('It is hot today. = …', ['今天很热。', '今天是热。', '今天热是。'], 0),
        k.mc('It is too expensive! = …', ['太贵了！', '很贵了！', '太贵！了'], 0),
        k.mc('It is not cold. = …', ['不冷。', '没冷。', '冷不。'], 0),
        k.mc('What is the weather like? = 天气 ___？', ['怎么样', '什么', '几'], 0),
        k.tf('下雪 means “to snow”.', true),
        k.ord('明天 天气 怎么样')]],
      r: ['Kostanay and Guangzhou', '安娜：小王，广州今天天气怎么样？\nĀnnà: Xiǎo Wáng, Guǎngzhōu jīntiān tiānqì zěnmeyàng?\n\n小王：很热，三十度！科斯塔奈呢？\nXiǎo Wáng: Hěn rè, sānshí dù! Kēsītǎnài ne?\n\n安娜：太冷了！零下二十度，下雪。\nĀnnà: Tài lěng le! Líng xià èrshí dù, xià xuě.\n\n小王：明天下雪吗？\nXiǎo Wáng: Míngtiān xià xuě ma?\n\n安娜：不下雪，可是很冷。\nĀnnà: Bú xià xuě, kěshì hěn lěng.\n\n(度 dù = degree · 零下 líng xià = below zero · 可是 kěshì = but)', [
        k.mc('What is the weather like in Guangzhou?', ['hot, 30°', 'cold, −20°', 'rainy'], 0), k.mc('What is the weather like in Kostanay?', ['very cold and snowing', 'hot', 'rainy'], 0), k.tf('It will snow in Kostanay tomorrow.', false)]] },

    { id: 'u14', t: '我的一天 · My day', topic: 'Daily routine',
      v: ['Daily routine', `
起床 | verb | to get up | 我七点起床。 | | qǐchuáng | I get up at seven.
睡觉 | verb | to sleep, to go to bed | 我十一点睡觉。 | | shuìjiào | I go to bed at eleven.
上班 | verb | to go to work, to be at work | 你几点上班？ | | shàngbān | What time do you start work?
下班 | verb | to finish work | 他六点下班。 | | xiàbān | He finishes work at six.
吃饭 | verb | to eat, to have a meal | 我们一起吃饭吧。 | | chīfàn | Let's eat together.
回家 | verb | to go home | 我下午回家。 | | huí jiā | I go home in the afternoon.
每天 | noun | every day | 我每天学习汉语。 | | měitiān | I study Chinese every day.
早上 | noun | early morning | 早上好！ | | zǎoshang | Good morning!`],
      g: ['Word order: who – when – where – do what', '<p>The usual order of a Chinese sentence is fixed:</p><p><b>Who + when + where + verb + what</b></p><ul><li>我 <b>每天早上</b> <b>在家</b> 吃 饭。 I eat at home every morning.</li><li>他 <b>晚上</b> <b>在学校</b> 学习 汉语。 He studies Chinese at school in the evening.</li></ul><p>The time word can also go at the very start: <b>每天早上</b>我七点起床。</p><p><b>每 měi</b> = every: 每天 every day · 每个星期 every week.</p>', [
        k.mc('I get up at 7 every day. = …', ['我每天七点起床。', '我起床每天七点。', '每天起床我七点。'], 0),
        k.mc('He has lunch at school. = …', ['他在学校吃午饭。', '他吃午饭在学校。', '在学校他吃午饭在。'], 0),
        k.mc('every week = …', ['每个星期', '每星期个', '星期每'], 0),
        k.mc('What time do you finish work? = 你几点 ___？', ['下班', '上班', '起床'], 0),
        k.tf('Time words usually go after the verb in Chinese.', false),
        k.ord('我 晚上 在 家 学习')]],
      r: ['Li Ming’s day', '我叫李明，我是医生。\nWǒ jiào Lǐ Míng, wǒ shì yīshēng.\n\n我每天早上六点半起床，七点吃早饭，八点上班。\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn, bā diǎn shàngbān.\n\n中午我在医院吃饭。下午五点半下班。\nZhōngwǔ wǒ zài yīyuàn chīfàn. Xiàwǔ wǔ diǎn bàn xiàbān.\n\n六点我回家。晚上我看书，十一点睡觉。\nLiù diǎn wǒ huí jiā. Wǎnshang wǒ kàn shū, shíyī diǎn shuìjiào.\n\n(早饭 zǎofàn = breakfast · 看书 kàn shū = to read)', [
        k.mc('What time does Li Ming get up?', ['6:30', '7:00', '8:00'], 0), k.mc('Where does he have lunch?', ['at the hospital', 'at home', 'at a restaurant'], 0), k.tf('He goes to bed at eleven.', true)]] },

    { id: 'u15', t: '我喜欢看电影 · Free time', topic: 'Hobbies',
      v: ['Free time', `
喜欢 | verb | to like | 我喜欢喝茶。 | | xǐhuan | I like drinking tea.
看 | verb | to look, watch, read | 我看书。 | | kàn | I read.
电影 | noun | film | 我们去看电影吧！ | | diànyǐng | Let's go and see a film!
听 | verb | to listen | 我喜欢听音乐。 | | tīng | I like listening to music.
音乐 | noun | music | 你喜欢什么音乐？ | | yīnyuè | What music do you like?
打球 | verb | to play ball games | 他每天打球。 | | dǎ qiú | He plays ball every day.
也 | adverb | also, too | 我也喜欢。 | | yě | I like it too.
都 | adverb | all, both | 我们都是学生。 | | dōu | We are all students.`],
      g: ['喜欢 + verb; 也 and 都', '<p><b>喜欢 + noun / verb</b>: 我<b>喜欢</b>音乐。 I like music. · 我<b>喜欢看</b>电影。 I like watching films.</p><p><b>也 yě</b> (also) and <b>都 dōu</b> (all, both) go <b>before the verb</b>, never at the end:</p><ul><li>我<b>也</b>喜欢。 I like it too. (not 我喜欢也)</li><li>我们<b>都</b>喜欢音乐。 We all like music.</li><li>他们<b>也都</b>是学生。 They are all students too.</li></ul><p>Ball games use <b>打 dǎ</b> (to hit): 打篮球 basketball · 打网球 tennis. Football uses <b>踢 tī</b> (to kick): 踢足球.</p>', [
        k.mc('I like it too. = …', ['我也喜欢。', '我喜欢也。', '也我喜欢。'], 0),
        k.mc('We all like films. = 我们 ___ 喜欢电影。', ['都', '也', '很'], 0),
        k.mc('He likes listening to music. = 他喜欢 ___ 音乐。', ['听', '看', '打'], 0),
        k.mc('to play football = …', ['踢足球', '打足球', '看足球打'], 0),
        k.tf('也 goes before the verb.', true),
        k.ord('我们 都 喜欢 看 电影')]],
      r: ['What do you like doing?', '大卫：安娜，你喜欢做什么？\nDàwèi: Ānnà, nǐ xǐhuan zuò shénme?\n\n安娜：我喜欢看电影，也喜欢听音乐。你呢？\nĀnnà: Wǒ xǐhuan kàn diànyǐng, yě xǐhuan tīng yīnyuè. Nǐ ne?\n\n大卫：我也喜欢看电影。我还喜欢打篮球。\nDàwèi: Wǒ yě xǐhuan kàn diànyǐng. Wǒ hái xǐhuan dǎ lánqiú.\n\n安娜：星期六我们一起去看电影，怎么样？\nĀnnà: Xīngqīliù wǒmen yìqǐ qù kàn diànyǐng, zěnmeyàng?\n\n大卫：太好了！\nDàwèi: Tài hǎo le!\n\n(做 zuò = to do · 还 hái = also, as well · 篮球 lánqiú = basketball · 一起 yìqǐ = together)', [
        k.mc('What do they both like?', ['films', 'basketball', 'music'], 0), k.mc('What else does David like?', ['basketball', 'music', 'tea'], 0), k.mc('When will they go to the cinema?', ['Saturday', 'Sunday', 'today'], 0)]] },

    { id: 'u16', t: '你会说汉语吗？· Can you speak Chinese?', topic: 'Ability',
      v: ['Abilities', `
会 | verb | can (learned skill) | 我会说汉语。 | | huì | I can speak Chinese.
能 | verb | can, be able to | 你明天能来吗？ | | néng | Can you come tomorrow?
说 | verb | to speak, to say | 请再说一遍。 | | shuō | Please say it again.
写 | verb | to write | 我会写汉字。 | | xiě | I can write Chinese characters.
汉字 | noun | Chinese character | 这个汉字怎么写？ | | Hànzì | How do you write this character?
学习 | verb | to study, learn | 我学习汉语。 | | xuéxí | I am learning Chinese.
一点儿 | phrase | a little | 我会说一点儿汉语。 | | yìdiǎnr | I can speak a little Chinese.
懂 | verb | to understand | 你懂吗？ | | dǒng | Do you understand?`],
      g: ['会 and 能: two kinds of “can”', '<p><b>会 huì</b> = can because you <b>learned</b> it: 我<b>会</b>游泳。 I can swim. · 我<b>会</b>说汉语。</p><p><b>能 néng</b> = can because it is <b>possible</b> now, or allowed: 我今天<b>不能</b>来。 I can’t come today. · 这儿<b>能</b>上网吗？ Can I go online here?</p><p>Negative: <b>不会</b>, <b>不能</b>. Question: 你<b>会不会</b>说汉语？ (verb + 不 + verb) = 你会说汉语吗？</p><p><b>一点儿</b> goes after the verb, before the noun: 我会说<b>一点儿</b>汉语。</p>', [
        k.mc('I can swim (I learned). = 我 ___ 游泳。', ['会', '能', '想'], 0),
        k.mc('I can’t come tomorrow (I’m busy). = 我明天 ___ 来。', ['不能', '不会', '没会'], 0),
        k.mc('I speak a little Chinese. = …', ['我会说一点儿汉语。', '我一点儿会说汉语。', '我会一点儿说汉语。'], 0),
        k.mc('Can you write characters? = 你 ___ 写汉字？', ['会不会', '会没会', '不会会'], 0),
        k.tf('懂 means “to understand”.', true),
        k.ord('请 再 说 一 遍')]],
      r: ['In the Chinese class', '老师：大卫，你会写汉字吗？\nLǎoshī: Dàwèi, nǐ huì xiě Hànzì ma?\n\n大卫：会一点儿。我会写“中国”。\nDàwèi: Huì yìdiǎnr. Wǒ huì xiě “Zhōngguó”.\n\n老师：很好！安娜，你呢？\nLǎoshī: Hěn hǎo! Ānnà, nǐ ne?\n\n安娜：对不起，老师，我不懂。请再说一遍。\nĀnnà: Duìbuqǐ, lǎoshī, wǒ bù dǒng. Qǐng zài shuō yí biàn.\n\n老师：你会写汉字吗？\nLǎoshī: Nǐ huì xiě Hànzì ma?\n\n安娜：不会，我只会说。\nĀnnà: Bú huì, wǒ zhǐ huì shuō.\n\n(请 qǐng = please · 再 zài = again · 遍 biàn = time, once · 只 zhǐ = only)', [
        k.mc('What can David write?', ['中国', 'nothing', 'his name'], 0), k.mc('Why does Anna ask the teacher to say it again?', ['She did not understand.', 'She was late.', 'She can’t hear.'], 0), k.tf('Anna can write Chinese characters.', false)]] },

    { id: 'u17', t: '给我打电话 · Call me', topic: 'Phone',
      v: ['Phone and friends', `
电话 | noun | telephone, phone call | 我给你打电话。 | | diànhuà | I'll call you.
手机 | noun | mobile phone | 我的手机在哪儿？ | | shǒujī | Where is my phone?
号码 | noun | number | 你的电话号码是多少？ | | hàomǎ | What is your phone number?
朋友 | noun | friend | 他是我的好朋友。 | | péngyou | He is my good friend.
认识 | verb | to know (a person), to meet | 认识你很高兴！ | | rènshi | Nice to meet you!
给 | preposition | for, to | 我给妈妈买了茶。 | | gěi | I bought tea for Mum.
喂 | interjection | hello (on the phone) | 喂，你好！ | | wéi | Hello? (on the phone)
呢 | particle | and…? / what about…? | 我很好，你呢？ | | ne | I'm fine, and you?`],
      g: ['给 + person + verb; 呢 questions', '<p><b>给 gěi + person</b> goes before the verb = to / for someone:</p><ul><li>我<b>给你</b>打电话。 I’ll call you. (not 我打电话给你 in simple speech)</li><li>请<b>给我</b>写信。 Please write to me.</li></ul><p><b>呢 ne</b> after a noun asks “and …?” — the question is clear from what was just said:</p><ul><li>我很好，<b>你呢</b>？ I’m fine, and you?</li><li>我的手机<b>呢</b>？ Where is my phone?</li></ul><p>Phone numbers are read digit by digit; <b>1 is said yāo</b>: 139 = yāo sān jiǔ.</p>', [
        k.mc('Call me! = …', ['给我打电话！', '打电话给我我！', '我给打电话！'], 0),
        k.mc('I’m a student, and you? = 我是学生，你 ___？', ['呢', '吗', '吧'], 0),
        k.mc('In phone numbers, 1 is said…', ['yāo', 'yī', 'èr'], 0),
        k.mc('Nice to meet you! = ___ 你很高兴！', ['认识', '喜欢', '给'], 0),
        k.tf('喂 is “hello” on the phone.', true),
        k.ord('我 明天 给 你 打 电话')]],
      r: ['A new friend', '大卫：喂，你好！是王小红吗？\nDàwèi: Wéi, nǐ hǎo! Shì Wáng Xiǎohóng ma?\n\n小红：是我。你是谁？\nXiǎohóng: Shì wǒ. Nǐ shì shéi?\n\n大卫：我是大卫，安娜的朋友。安娜给我你的电话号码。\nDàwèi: Wǒ shì Dàwèi, Ānnà de péngyou. Ānnà gěi wǒ nǐ de diànhuà hàomǎ.\n\n小红：哦，你好！认识你很高兴。\nXiǎohóng: Ò, nǐ hǎo! Rènshi nǐ hěn gāoxìng.\n\n大卫：我也很高兴。你明天有时间吗？我们一起喝咖啡吧。\nDàwèi: Wǒ yě hěn gāoxìng. Nǐ míngtiān yǒu shíjiān ma? Wǒmen yìqǐ hē kāfēi ba.\n\n(高兴 gāoxìng = happy, glad · 时间 shíjiān = time)', [
        k.mc('Who gave David Xiaohong’s number?', ['Anna', 'the teacher', 'his mum'], 0), k.tf('David and Xiaohong already know each other well.', false), k.mc('What does David suggest?', ['coffee tomorrow', 'a film tonight', 'dinner today'], 0)]] },

    { id: 'u18', t: '你昨天做什么了？· What did you do yesterday?', topic: 'Past',
      v: ['Things you did', `
了 | particle | (shows a finished action) | 我吃了。 | | le | I have eaten.
做 | verb | to do, to make | 你做什么了？ | | zuò | What did you do?
没 | adverb | did not, have not | 我昨天没去。 | | méi | I did not go yesterday.
见 | verb | to see, to meet | 昨天我见了一个朋友。 | | jiàn | I met a friend yesterday.
东西 | noun | thing, stuff | 你买了什么东西？ | | dōngxi | What did you buy?
衣服 | noun | clothes | 我买了一件衣服。 | | yīfu | I bought a piece of clothing.
休息 | verb | to rest | 星期天我在家休息。 | | xiūxi | On Sunday I rest at home.
上网 | verb | to go online | 晚上我上网了。 | | shàngwǎng | I went online in the evening.`],
      g: ['了 for finished actions; 没 for “didn’t”', '<p>Chinese verbs do not change for the past. Put <b>了 le</b> after the verb (or at the end) to show the action is <b>finished</b>:</p><ul><li>我昨天<b>买了</b>一件衣服。 I bought a piece of clothing yesterday.</li><li>他去商店<b>了</b>。 He has gone to the shop.</li></ul><p>For “didn’t / haven’t”, use <b>没 (没有) + verb</b>, and <b>no 了</b>:</p><ul><li>我昨天<b>没去</b>学校。 I didn’t go to school yesterday. (not 我没去了)</li></ul><p>Question: 你吃饭<b>了吗</b>？ Have you eaten? — <b>吃了</b>。 / <b>还没吃</b>。 Not yet.</p><p>Habits in the past do not take 了: 我以前<b>每天</b>跑步。</p>', [
        k.mc('I bought a book yesterday. = …', ['我昨天买了一本书。', '我昨天买一本书了了。', '我买昨天了一本书。'], 0),
        k.mc('I didn’t go. = …', ['我没去。', '我不去了。', '我没去了。'], 0),
        k.mc('— 你吃饭了吗？ — Not yet. = …', ['还没吃。', '不吃了。', '没吃了。'], 0),
        k.mc('What did you do yesterday? = 你昨天做什么 ___？', ['了', '吗', '的'], 0),
        k.tf('In the negative 没 sentence, you do not use 了.', true),
        k.ord('我 昨天 没 上班')]],
      r: ['The weekend', '安娜：大卫，你星期六做什么了？\nĀnnà: Dàwèi, nǐ xīngqīliù zuò shénme le?\n\n大卫：上午我去商店了，买了一些东西。\nDàwèi: Shàngwǔ wǒ qù shāngdiàn le, mǎile yìxiē dōngxi.\n\n安娜：你买了什么？\nĀnnà: Nǐ mǎile shénme?\n\n大卫：我买了两件衣服。下午我和朋友打篮球了。你呢？\nDàwèi: Wǒ mǎile liǎng jiàn yīfu. Xiàwǔ wǒ hé péngyou dǎ lánqiú le. Nǐ ne?\n\n安娜：我没出去，在家休息了，上网看了一个电影。\nĀnnà: Wǒ méi chūqù, zài jiā xiūxi le, shàngwǎng kànle yí ge diànyǐng.\n\n(一些 yìxiē = some · 件 jiàn = measure word for clothes · 出去 chūqù = to go out)', [
        k.mc('What did David buy?', ['two pieces of clothing', 'a book', 'fruit'], 0), k.mc('What did David do in the afternoon?', ['played basketball', 'watched a film', 'rested'], 0), k.tf('Anna went out on Saturday.', false)]] },

    { id: 'u19', t: '在饭店 · At the restaurant', topic: 'Review',
      v: ['At the restaurant', `
服务员 | noun | waiter, waitress | 服务员，请来一下！ | | fúwùyuán | Excuse me, waiter!
菜 | noun | dish, food; vegetable | 这个菜很好吃。 | | cài | This dish is delicious.
好吃 | adjective | tasty, delicious | 中国菜很好吃。 | | hǎochī | Chinese food is delicious.
请 | verb | please; to invite | 请坐！ | | qǐng | Please sit down!
一起 | adverb | together | 我们一起吃饭吧。 | | yìqǐ | Let's eat together.
欢迎 | verb | to welcome | 欢迎光临！ | | huānyíng | Welcome! (in shops, restaurants)
饿 | adjective | hungry | 我很饿。 | | è | I am very hungry.
买单 | verb | to pay the bill | 服务员，买单！ | | mǎidān | Waiter, the bill please!`],
      g: ['Review: what you can say now', '<table><tr><th>You can…</th><th>Chinese</th></tr><tr><td>say who you are</td><td>我<b>叫</b>大卫，我<b>是</b>英国人。</td></tr><tr><td>ask yes/no questions</td><td>你是学生<b>吗</b>？</td></tr><tr><td>say what you have</td><td>我<b>有</b>两个姐姐，<b>没有</b>弟弟。</td></tr><tr><td>count things</td><td>三<b>个</b>人 · 两<b>杯</b>茶 · <b>多少</b>钱？</td></tr><tr><td>say where</td><td>医院<b>在</b>学校后面。</td></tr><tr><td>say when</td><td>我<b>每天七点</b>起床。</td></tr><tr><td>say what you want and like</td><td>我<b>想</b>喝茶。 我<b>喜欢</b>看电影。</td></tr><tr><td>say what you can do</td><td>我<b>会</b>说一点儿汉语。</td></tr><tr><td>talk about yesterday</td><td>我昨天<b>买了</b>衣服。 我<b>没</b>去。</td></tr></table><p>This is the end of Mandarin Chinese A1 (HSK 3.0 Level 1). 太好了！</p>', [
        k.mc('我 ___ 两个哥哥。', ['有', '是', '在'], 0),
        k.mc('医院 ___ 哪儿？', ['在', '有', '是'], 0),
        k.mc('三 ___ 茶 (three cups)', ['杯', '个', '本'], 0),
        k.mc('我昨天 ___ 去学校。 (didn’t)', ['没', '不', '没有了'], 0),
        k.mc('我 ___ 说汉语。 (I learned)', ['会', '能', '想'], 0),
        k.ord('服务员 我们 要 两 杯 茶')]],
      r: ['Dinner with friends', '服务员：欢迎光临！几位？\nFúwùyuán: Huānyíng guānglín! Jǐ wèi?\n\n大卫：三位。\nDàwèi: Sān wèi.\n\n服务员：请坐。你们想吃什么？\nFúwùyuán: Qǐng zuò. Nǐmen xiǎng chī shénme?\n\n安娜：我们很饿！我们要一个鱼，一个鸡肉，还要三碗米饭。\nĀnnà: Wǒmen hěn è! Wǒmen yào yí ge yú, yí ge jīròu, hái yào sān wǎn mǐfàn.\n\n服务员：喝什么？\nFúwùyuán: Hē shénme?\n\n小红：一壶茶，谢谢。\nXiǎohóng: Yì hú chá, xièxie.\n\n……\n\n大卫：服务员，买单！这个菜真好吃。\nDàwèi: Fúwùyuán, mǎidān! Zhège cài zhēn hǎochī.\n\n(位 wèi = polite measure word for people · 鱼 yú = fish · 鸡肉 jīròu = chicken · 碗 wǎn = bowl · 壶 hú = pot · 真 zhēn = really)', [
        k.mc('How many people are eating?', ['3', '2', '4'], 0), k.mc('What do they drink?', ['a pot of tea', 'coffee', 'water'], 0), k.tf('David liked the food.', true)]] }
  ]);
  IFX.order('zh-a1', ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19']);
})();

/* IF Lingo · Mandarin Chinese A1 word bank: 7 more words for every unit (140 words), studied in the Vocabulary tab.
   With the 160 lesson words this makes 300 words, the size of the HSK 3.0 Level 1 list.
   word | part of speech | meaning in English | example | (empty) | pinyin | the example in English */
IFX.moreWords('zh-a1', {
u0: `
他们 | pronoun | they, them | 他们是老师。 | | tāmen | They are teachers.
我们 | pronoun | we, us | 我们是学生。 | | wǒmen | We are students.
大 | adjective | big | 中国很大。 | | dà | China is big.
小 | adjective | small, little | 我家很小。 | | xiǎo | My home is small.
中文 | noun | Chinese (language, written) | 你会中文吗？ | | Zhōngwén | Do you know Chinese?
请问 | phrase | excuse me, may I ask | 请问，你是王老师吗？ | | qǐngwèn | Excuse me, are you Teacher Wang?
对 | adjective | right, correct | 对，我是。 | | duì | Yes, that's right.`,
u1: `
早上好 | phrase | good morning | 老师，早上好！ | | zǎoshang hǎo | Good morning, teacher!
晚上好 | phrase | good evening | 大家晚上好！ | | wǎnshang hǎo | Good evening, everyone!
大家 | pronoun | everyone | 大家好！ | | dàjiā | Hello, everyone!
先生 | noun | Mr, sir; husband | 王先生，您好！ | | xiānsheng | Hello, Mr Wang!
小姐 | noun | Miss, young lady | 李小姐是老师。 | | xiǎojiě | Miss Li is a teacher.
明天见 | phrase | see you tomorrow | 明天见！ | | míngtiān jiàn | See you tomorrow!
晚安 | phrase | good night | 妈妈，晚安！ | | wǎn'ān | Good night, Mum!`,
u2: `
男 | adjective | male | 他是男老师。 | | nán | He is a male teacher.
女 | adjective | female | 她是女学生。 | | nǚ | She is a female student.
姓 | verb | surname is | 我姓王。 | | xìng | My surname is Wang.
这 | pronoun | this | 这是我的书。 | | zhè | This is my book.
那 | pronoun | that | 那是谁？ | | nà | Who is that?
您贵姓 | phrase | what is your surname? (polite) | 您贵姓？我姓李。 | | nín guìxìng | What is your surname? My surname is Li.
介绍 | verb | to introduce | 我介绍一下，这是安娜。 | | jièshào | Let me introduce: this is Anna.`,
u3: `
国家 | noun | country | 你去过哪些国家？ | | guójiā | Which countries have you been to?
英语 | noun | English (language) | 我会说英语。 | | Yīngyǔ | I can speak English.
俄语 | noun | Russian (language) | 她说俄语。 | | Éyǔ | She speaks Russian.
外国 | noun | foreign country | 他是外国人。 | | wàiguó | He is a foreigner.
北京 | noun | Beijing | 我想去北京。 | | Běijīng | I want to go to Beijing.
住 | verb | to live (somewhere) | 我住在科斯塔奈。 | | zhù | I live in Kostanay.
来自 | verb | to come from | 我来自哈萨克斯坦。 | | láizì | I come from Kazakhstan.`,
u4: `
儿子 | noun | son | 我儿子五岁。 | | érzi | My son is five.
女儿 | noun | daughter | 她有一个女儿。 | | nǚ'ér | She has a daughter.
孩子 | noun | child | 你有孩子吗？ | | háizi | Do you have children?
和 | conjunction | and (between nouns) | 爸爸和妈妈 | | hé | Dad and Mum
爱 | verb | to love | 我爱我的家。 | | ài | I love my family.
医生 | noun | doctor | 我妈妈是医生。 | | yīshēng | My mum is a doctor.
工作 | noun / verb | work, job; to work | 你做什么工作？ | | gōngzuò | What do you do for a living?`,
u5: `
零 | number | zero | 二〇二六 | | líng | 2026
四 | number | four | 四个人 | | sì | four people
五 | number | five | 五本书 | | wǔ | five books
六 | number | six | 六点 | | liù | six o'clock
七 | number | seven | 七岁 | | qī | seven years old
八 | number | eight | 八个苹果 | | bā | eight apples
九 | number | nine | 九月 | | jiǔ | September`,
u6: `
百 | number | hundred | 一百块 | | bǎi | one hundred yuan
今年 | noun | this year | 今年我二十岁。 | | jīnnián | This year I am twenty.
去年 | noun | last year | 去年我去了中国。 | | qùnián | Last year I went to China.
明年 | noun | next year | 明年见！ | | míngnián | See you next year!
天 | noun | day | 一个星期有七天。 | | tiān | A week has seven days.
周末 | noun | weekend | 周末你做什么？ | | zhōumò | What do you do at the weekend?
快乐 | adjective | happy | 新年快乐！ | | kuàilè | Happy New Year!`,
u7: `
时候 | noun | time, moment | 你什么时候来？ | | shíhou | When are you coming?
时间 | noun | time | 你有时间吗？ | | shíjiān | Do you have time?
小时 | noun | hour | 一个小时 | | xiǎoshí | one hour
分钟 | noun | minute | 十分钟 | | fēnzhōng | ten minutes
早 | adjective | early | 你来得很早。 | | zǎo | You are early.
晚 | adjective | late | 对不起，我来晚了。 | | wǎn | Sorry, I am late.
等 | verb | to wait | 请等一下。 | | děng | Please wait a moment.`,
u8: `
牛奶 | noun | milk | 我每天喝牛奶。 | | niúnǎi | I drink milk every day.
鸡蛋 | noun | egg | 早饭我吃鸡蛋。 | | jīdàn | I have eggs for breakfast.
鱼 | noun | fish | 我喜欢吃鱼。 | | yú | I like eating fish.
肉 | noun | meat | 他不吃肉。 | | ròu | He does not eat meat.
面包 | noun | bread | 我要面包。 | | miànbāo | I want bread.
早饭 | noun | breakfast | 你吃早饭了吗？ | | zǎofàn | Have you had breakfast?
杯 | measure word | cup, glass of | 一杯水 | | bēi | a glass of water`,
u9: `
卖 | verb | to sell | 这儿卖水果吗？ | | mài | Do they sell fruit here?
水果 | noun | fruit | 我买了很多水果。 | | shuǐguǒ | I bought a lot of fruit.
一共 | adverb | altogether | 一共二十块。 | | yígòng | Twenty yuan altogether.
多 | adjective | many, much | 人很多。 | | duō | There are a lot of people.
少 | adjective | few, little | 钱太少了。 | | shǎo | The money is too little.
超市 | noun | supermarket | 我去超市买东西。 | | chāoshì | I'm going to the supermarket to buy things.
本 | measure word | for books | 一本书 | | běn | a book`,
u10: `
银行 | noun | bank | 银行在哪儿？ | | yínháng | Where is the bank?
公园 | noun | park | 我们去公园吧。 | | gōngyuán | Let's go to the park.
房间 | noun | room | 我的房间很小。 | | fángjiān | My room is small.
教室 | noun | classroom | 老师在教室。 | | jiàoshì | The teacher is in the classroom.
厕所 | noun | toilet | 请问，厕所在哪儿？ | | cèsuǒ | Excuse me, where is the toilet?
附近 | noun | nearby | 附近有银行吗？ | | fùjìn | Is there a bank nearby?
楼 | noun | building; floor | 我住在三楼。 | | lóu | I live on the third floor.`,
u11: `
旁边 | noun | next to, beside | 银行在医院旁边。 | | pángbiān | The bank is next to the hospital.
左边 | noun | left side | 学校在左边。 | | zuǒbian | The school is on the left.
右边 | noun | right side | 右边是公园。 | | yòubian | On the right is the park.
中间 | noun | middle, between | 我坐在中间。 | | zhōngjiān | I sit in the middle.
外面 | noun | outside | 外面很冷。 | | wàimiàn | It is cold outside.
包 | noun | bag | 我的包很大。 | | bāo | My bag is big.
电脑 | noun | computer | 桌子上有电脑。 | | diànnǎo | There is a computer on the desk.`,
u12: `
公共汽车 | noun | bus | 我坐公共汽车去学校。 | | gōnggòng qìchē | I go to school by bus.
车 | noun | car, vehicle | 这是我的车。 | | chē | This is my car.
机场 | noun | airport | 我去机场。 | | jīchǎng | I am going to the airport.
车站 | noun | station, stop | 车站在前面。 | | chēzhàn | The station is ahead.
走路 | verb | to walk | 我走路去上班。 | | zǒulù | I walk to work.
到 | verb | to arrive | 我们到了。 | | dào | We have arrived.
远 | adjective | far | 学校很远。 | | yuǎn | The school is far.`,
u13: `
春天 | noun | spring | 春天不冷也不热。 | | chūntiān | Spring is neither cold nor hot.
夏天 | noun | summer | 夏天很热。 | | xiàtiān | Summer is hot.
秋天 | noun | autumn | 我喜欢秋天。 | | qiūtiān | I like autumn.
冬天 | noun | winter | 冬天下雪。 | | dōngtiān | It snows in winter.
晴 | adjective | sunny, clear | 今天是晴天。 | | qíng | It is sunny today.
风 | noun | wind | 今天风很大。 | | fēng | It is very windy today.
度 | measure word | degree | 今天二十度。 | | dù | It is twenty degrees today.`,
u14: `
午饭 | noun | lunch | 我们一起吃午饭吧。 | | wǔfàn | Let's have lunch together.
晚饭 | noun | dinner | 晚饭吃什么？ | | wǎnfàn | What's for dinner?
洗 | verb | to wash | 我洗衣服。 | | xǐ | I wash clothes.
忙 | adjective | busy | 我今天很忙。 | | máng | I am busy today.
累 | adjective | tired | 你累吗？ | | lèi | Are you tired?
开始 | verb | to begin | 八点开始上课。 | | kāishǐ | Class begins at eight.
以后 | noun | after, later | 下班以后我回家。 | | yǐhòu | After work I go home.`,
u15: `
电视 | noun | television | 晚上我看电视。 | | diànshì | I watch TV in the evening.
唱歌 | verb | to sing | 她很喜欢唱歌。 | | chànggē | She loves singing.
跑步 | verb | to run, jog | 我每天早上跑步。 | | pǎobù | I run every morning.
游泳 | verb | to swim | 你会游泳吗？ | | yóuyǒng | Can you swim?
足球 | noun | football | 他踢足球。 | | zúqiú | He plays football.
玩 | verb | to play, have fun | 我们去公园玩吧。 | | wán | Let's go and have fun in the park.
还 | adverb | also, as well | 我还喜欢唱歌。 | | hái | I also like singing.`,
u16: `
读 | verb | to read (aloud) | 请读一下。 | | dú | Please read it out.
字 | noun | character, word | 这个字很难。 | | zì | This character is hard.
难 | adjective | difficult | 汉语难吗？ | | nán | Is Chinese difficult?
容易 | adjective | easy | 这个很容易。 | | róngyì | This is easy.
问 | verb | to ask | 我问老师。 | | wèn | I ask the teacher.
知道 | verb | to know (a fact) | 我不知道。 | | zhīdào | I don't know.
课 | noun | class, lesson | 今天有汉语课。 | | kè | There is a Chinese class today.`,
u17: `
打电话 | verb | to make a phone call | 我给你打电话。 | | dǎ diànhuà | I will call you.
高兴 | adjective | happy, glad | 我很高兴。 | | gāoxìng | I am very glad.
告诉 | verb | to tell | 请告诉我。 | | gàosu | Please tell me.
再 | adverb | again | 请再说一次。 | | zài | Please say it once more.
发 | verb | to send | 我给你发信息。 | | fā | I'll send you a message.
信息 | noun | message, information | 我收到了你的信息。 | | xìnxī | I got your message.
一下 | phrase | a moment, a bit | 我看一下。 | | yíxià | Let me have a look.`,
u18: `
以前 | noun | before, in the past | 以前我住在北京。 | | yǐqián | I used to live in Beijing.
已经 | adverb | already | 我已经吃了。 | | yǐjīng | I have already eaten.
还没 | phrase | not yet | 他还没来。 | | hái méi | He has not come yet.
回来 | verb | to come back | 你什么时候回来？ | | huílai | When will you come back?
出去 | verb | to go out | 我们出去吧。 | | chūqù | Let's go out.
找 | verb | to look for | 你找什么？ | | zhǎo | What are you looking for?
件 | measure word | for clothes, matters | 一件衣服 | | jiàn | a piece of clothing`,
u19: `
菜单 | noun | menu | 请给我菜单。 | | càidān | The menu, please.
碗 | noun / measure word | bowl | 一碗米饭 | | wǎn | a bowl of rice
筷子 | noun | chopsticks | 你会用筷子吗？ | | kuàizi | Can you use chopsticks?
用 | verb | to use | 我用手机买单。 | | yòng | I pay with my phone.
鸡肉 | noun | chicken (meat) | 我要鸡肉。 | | jīròu | I'll have the chicken.
渴 | adjective | thirsty | 我很渴。 | | kě | I am very thirsty.
真 | adverb | really | 这个菜真好吃！ | | zhēn | This dish is really delicious!`
});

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
