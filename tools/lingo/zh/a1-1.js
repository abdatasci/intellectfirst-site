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
