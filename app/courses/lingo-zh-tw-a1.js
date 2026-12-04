/* Built by tools/lingo/build-zh.py from tools/lingo/zh/ — edit the source there. */
/* IF Lingo · Mandarin Chinese A1 (HSK 3.0 Level 1): an original IF Academy course for people who speak English.
   Source for both versions: tools/lingo/build-zh.py writes app/courses/lingo-zh.js (Simplified, zh-CN) and
   app/courses/lingo-zh-tw.js (Traditional, zh-TW, Taiwan usage). Do not edit the app/courses files by hand.
   Word lines: word | part of speech | meaning in English | example | (empty) | pinyin with tone marks | the example in English.
   Readings: each line in characters, then the same line in pinyin. Word-order exercises: words separated by spaces. */
IFX.course({
  id: 'zh-tw-a1', track: 'lang', lang: 'zh-TW', level: 'A1', next: 'A2', icon: '🀄',
  title: 'Mandarin Chinese A1 · Traditional', sub: 'HSK 3.0 Level 1 · Traditional characters (Taiwan usage)',
  blurb: 'Pinyin and the four tones, then greetings, family, numbers, time, food, shopping, places, transport and your day: 300 words (the HSK 3.0 Level 1 list), the first 250 characters, 20 grammar points, listening in every unit and a level test, explained in English.',
  units: []
});
(function () {
  var k = IFX.k;
  IFX.make('zh-tw-a1', [
    { id: 'u0', t: '拼音和聲調 · Pinyin and tones', topic: 'Pinyin',
      v: ['Your first Chinese words', `
你 | pronoun | you | 你好！ | | nǐ | Hello!
好 | adjective | good, well | 很好。 | | hǎo | Very good.
我 | pronoun | I, me | 我很好。 | | wǒ | I am fine.
是 | verb | to be (am, is, are) | 我是老師。 | | shì | I am a teacher.
不 | adverb | not, no | 我不是老師。 | | bù | I am not a teacher.
媽媽 | noun | mum, mother | 我媽媽很好。 | | māma | My mum is well.
人 | noun | person, people | 他是好人。 | | rén | He is a good person.
老師 | noun | teacher | 你好，老師！ | | lǎoshī | Hello, teacher!`],
      g: ['The four tones', '<p>Chinese words are written in <b>characters</b> (漢字 hànzì). <b>Pinyin</b> shows how to say them in Latin letters. Every syllable has a <b>tone</b>: the voice goes up, down, or stays level, and the tone changes the meaning.</p><table><tr><th>Tone</th><th>Mark</th><th>Voice</th><th>Example</th></tr><tr><td>1st</td><td>ā</td><td>high and level</td><td><b>mā</b> 媽 mum</td></tr><tr><td>2nd</td><td>á</td><td>rises, like “What?”</td><td><b>má</b> 麻 hemp</td></tr><tr><td>3rd</td><td>ǎ</td><td>low, dips</td><td><b>mǎ</b> 馬 horse</td></tr><tr><td>4th</td><td>à</td><td>falls fast, like “No!”</td><td><b>mà</b> 罵 to scold</td></tr><tr><td>neutral</td><td>a</td><td>short and light</td><td>ma 嗎 (question word)</td></tr></table><p><b>Two 3rd tones together:</b> the first one is said as a 2nd tone: nǐ hǎo → <b>ní hǎo</b>.</p><p><b>不 bù</b> becomes <b>bú</b> before a 4th tone: 不是 <b>bú shì</b>.</p><p>Hard sounds: <b>x</b> ≈ “sh” with a smile · <b>q</b> ≈ “ch” with a smile · <b>j</b> ≈ “j” with a smile · <b>zh, ch, sh, r</b>: tongue back · <b>c</b> = “ts” · <b>z</b> = “dz” · <b>ü</b> = “ee” with round lips.</p>', [
        k.mc('Which tone is high and level?', ['1st tone: ā', '3rd tone: ǎ', '4th tone: à'], 0),
        k.mc('mā and mǎ are…', ['different words', 'the same word', 'the same tone'], 0),
        k.mc('How do you really say 你好 nǐ hǎo?', ['ní hǎo', 'nǐ hǎo with two low tones', 'nì hào'], 0),
        k.mc('不是 is said…', ['bú shì', 'bù shì', 'bǔ shì'], 0),
        k.tf('The pinyin letter “x” sounds a little like English “sh”.', true),
        k.ord('我 是 老師')]],
      r: ['In the classroom', '老師：你好！\nLǎoshī: Nǐ hǎo!\n\n安娜：老師好！\nĀnnà: Lǎoshī hǎo!\n\n老師：你是老師嗎？\nLǎoshī: Nǐ shì lǎoshī ma?\n\n安娜：我不是老師。\nĀnnà: Wǒ bú shì lǎoshī.\n\n(嗎 ma = a question word, see Unit 3)', [
        k.mc('What does Anna say to the teacher?', ['老師好！', '我是老師。', '媽媽好！'], 0), k.tf('Anna is a teacher.', false), k.mc('How is 不是 said here?', ['bú shì', 'bù shì', 'bǔ shì'], 0)]] },

    { id: 'u1', t: '你好！· Hello!', topic: 'Greetings',
      v: ['Hello, thank you, goodbye', `
你好 | phrase | hello | 你好，安娜！ | | nǐ hǎo | Hello, Anna!
您 | pronoun | you (polite) | 您好，王老師！ | | nín | Hello, Teacher Wang!
謝謝 | verb | thank you | 謝謝你！ | | xièxie | Thank you!
不客氣 | phrase | you are welcome | 不客氣！ | | bú kèqi | You are welcome!
對不起 | phrase | sorry | 對不起，老師。 | | duìbuqǐ | Sorry, teacher.
沒關係 | phrase | it does not matter | 沒關係！ | | méi guānxi | That's OK!
再見 | phrase | goodbye | 老師，再見！ | | zàijiàn | Goodbye, teacher!
你們 | pronoun | you (more than one) | 你們好！ | | nǐmen | Hello, everyone!`],
      g: ['Saying hello: 你 / 您 / 你們, and 們', '<p><b>你好</b> nǐ hǎo is “hello” to one person. To be polite (a teacher, an older person, a customer) say <b>您好</b> nín hǎo.</p><p><b>們</b> men makes a pronoun plural:</p><ul><li>我 wǒ I → <b>我們</b> wǒmen we</li><li>你 nǐ you → <b>你們</b> nǐmen you (all)</li><li>他 tā he → <b>他們</b> tāmen they</li></ul><p>Chinese often puts the person first: <b>老師好！</b> = Hello, teacher! · <b>大家好！</b> dàjiā hǎo = Hello, everyone!</p><p>Answering: 謝謝！→ <b>不客氣！</b> · 對不起！→ <b>沒關係！</b></p>', [
        k.mc('You meet your friend’s grandmother. You say…', ['您好！', '你們好！', '再見！'], 0),
        k.mc('Someone says 謝謝！ You answer…', ['不客氣！', '沒關係！', '對不起！'], 0),
        k.mc('Someone says 對不起！ You answer…', ['沒關係！', '謝謝！', '你好！'], 0),
        k.mc('我 + 們 = …', ['我們 (we)', '你們 (you all)', '他們 (they)'], 0),
        k.tf('老師好！ means “Hello, teacher!”', true),
        k.ord('你們 好')]],
      r: ['At the language school', '王老師：同學們好！\nWáng lǎoshī: Tóngxuémen hǎo!\n\n學生：老師好！\nXuésheng: Lǎoshī hǎo!\n\n大衛：對不起，老師！\nDàwèi: Duìbuqǐ, lǎoshī!\n\n王老師：沒關係。\nWáng lǎoshī: Méi guānxi.\n\n大衛：謝謝您！\nDàwèi: Xièxie nín!\n\n王老師：不客氣。\nWáng lǎoshī: Bú kèqi.\n\n(同學們 tóngxuémen = classmates, students · 學生 xuésheng = student)', [
        k.mc('Why does David say 對不起?', ['He is late or made a mistake.', 'He is saying hello.', 'He is saying goodbye.'], 0), k.mc('What does the teacher answer to 謝謝您?', ['不客氣。', '沒關係。', '再見。'], 0), k.tf('David uses the polite “you” with the teacher.', true)]] },

    { id: 'u2', t: '我叫大衛 · My name is David', topic: 'Names',
      v: ['Names and people', `
叫 | verb | to be called | 我叫大衛。 | | jiào | My name is David.
名字 | noun | name | 你叫什麼名字？ | | míngzi | What is your name?
什麼 | question word | what | 這是什麼？ | | shénme | What is this?
他 | pronoun | he, him | 他是我老師。 | | tā | He is my teacher.
她 | pronoun | she, her | 她叫安娜。 | | tā | Her name is Anna.
學生 | noun | student | 我是學生。 | | xuésheng | I am a student.
同學 | noun | classmate | 他是我同學。 | | tóngxué | He is my classmate.
誰 | question word | who | 她是誰？ | | shéi | Who is she?`],
      g: ['是 and 叫: “I am…”, “I am called…”', '<p><b>A 是 B</b> = A is B (two nouns). The verb never changes: 我是, 你是, 他是, 我們是.</p><ul><li>我<b>是</b>學生。 I am a student.</li><li>她<b>不是</b>老師。 She is not a teacher. (不 before the verb)</li></ul><p><b>叫</b> jiào = to be called: 我<b>叫</b>安娜。 My name is Anna.</p><p><b>Question words stay in the place of the answer.</b> No change of word order:</p><ul><li>你叫<b>什麼</b>名字？ → 我叫<b>大衛</b>。</li><li>她是<b>誰</b>？ → 她是<b>安娜</b>。</li></ul><p>他 and 她 are both said <b>tā</b>: only the characters are different.</p>', [
        k.mc('What is your name? = …', ['你叫什麼名字？', '什麼你叫名字？', '你是什麼？'], 0),
        k.mc('She is not a student. = 她 ___ 學生。', ['不是', '是不', '沒是'], 0),
        k.mc('— 他是誰？ — …', ['他是我同學。', '他叫什麼。', '我是學生。'], 0),
        k.tf('他 (he) and 她 (she) sound the same.', true),
        k.mc('我們 ___ 學生。 (We are students.)', ['是', '叫', '們'], 0),
        k.ord('我 叫 安娜')]],
      r: ['A new classmate', '安娜：你好！我叫安娜。你叫什麼名字？\nĀnnà: Nǐ hǎo! Wǒ jiào Ānnà. Nǐ jiào shénme míngzi?\n\n大衛：你好！我叫大衛。\nDàwèi: Nǐ hǎo! Wǒ jiào Dàwèi.\n\n安娜：你是老師嗎？\nĀnnà: Nǐ shì lǎoshī ma?\n\n大衛：不是，我是學生。她是誰？\nDàwèi: Bú shì, wǒ shì xuésheng. Tā shì shéi?\n\n安娜：她是王老師。\nĀnnà: Tā shì Wáng lǎoshī.', [
        k.mc('What is the man’s name?', ['大衛', '安娜', '王老師'], 0), k.tf('David is a teacher.', false), k.mc('Who is the woman they talk about?', ['the teacher, Ms Wang', 'Anna’s mum', 'a student'], 0)]] },

    { id: 'u3', t: '你是哪國人？· Where are you from?', topic: 'Countries',
      v: ['Countries and languages', `
哪 | question word | which | 你是哪國人？ | | nǎ | Which country are you from?
國 | noun | country | 中國是大國。 | | guó | China is a big country.
中國 | noun | China | 我是中國人。 | | Zhōngguó | I am Chinese.
哈薩克斯坦 | noun | Kazakhstan | 我是哈薩克斯坦人。 | | Hāsàkèsītǎn | I am from Kazakhstan.
俄羅斯 | noun | Russia | 她是俄羅斯人。 | | Éluósī | She is Russian.
美國 | noun | the USA | 他是美國人嗎？ | | Měiguó | Is he American?
英國 | noun | the UK | 我是英國人。 | | Yīngguó | I am British.
漢語 | noun | Chinese (the language) | 我學習漢語。 | | Hànyǔ | I study Chinese.`],
      g: ['Yes/no questions with 嗎', '<p>To make a yes/no question, put <b>嗎 ma</b> at the end. The word order does not change.</p><ul><li>你是中國人。 You are Chinese. → 你是中國人<b>嗎</b>？ Are you Chinese?</li></ul><p>There is no word for “yes” or “no”: answer with the verb.</p><ul><li>— 你是老師嗎？ — <b>是</b>，我是老師。 / <b>不是</b>，我是學生。</li></ul><p>Country + <b>人</b> = a person from that country: 中國<b>人</b> Chinese person · 俄羅斯<b>人</b> Russian · 哈薩克斯坦<b>人</b> Kazakhstani.</p><p><b>哪國人？</b> Which country person? = Where are you from?</p>', [
        k.mc('Are you Russian? = …', ['你是俄羅斯人嗎？', '嗎你是俄羅斯人？', '你嗎是俄羅斯人？'], 0),
        k.mc('— 你是美國人嗎？ — No. = …', ['不是。', '不。', '沒有。'], 0),
        k.mc('a person from China = …', ['中國人', '人中國', '中國國'], 0),
        k.mc('Where are you from? = 你是 ___ 國人？', ['哪', '嗎', '什麼'], 0),
        k.tf('In a 嗎 question the word order changes.', false),
        k.ord('他 是 英國 人 嗎')]],
      r: ['At a party in Kostanay', '安娜：你好！你是中國人嗎？\nĀnnà: Nǐ hǎo! Nǐ shì Zhōngguó rén ma?\n\n李明：是，我是中國人。你是哪國人？\nLǐ Míng: Shì, wǒ shì Zhōngguó rén. Nǐ shì nǎ guó rén?\n\n安娜：我是哈薩克斯坦人。他是美國人嗎？\nĀnnà: Wǒ shì Hāsàkèsītǎn rén. Tā shì Měiguó rén ma?\n\n李明：不是，他是英國人，他叫大衛。他學習漢語。\nLǐ Míng: Bú shì, tā shì Yīngguó rén, tā jiào Dàwèi. Tā xuéxí Hànyǔ.', [
        k.mc('Where is Li Ming from?', ['China', 'Kazakhstan', 'the UK'], 0), k.mc('Where is David from?', ['the UK', 'the USA', 'Russia'], 0), k.tf('David studies Chinese.', true)]] },

    { id: 'u4', t: '我的家 · My family', topic: 'Family',
      v: ['Family', `
家 | noun | family, home | 我家有四個人。 | | jiā | There are four people in my family.
爸爸 | noun | dad, father | 我爸爸是老師。 | | bàba | My dad is a teacher.
哥哥 | noun | older brother | 我有一個哥哥。 | | gēge | I have an older brother.
姐姐 | noun | older sister | 她是我姐姐。 | | jiějie | She is my older sister.
弟弟 | noun | younger brother | 我弟弟是學生。 | | dìdi | My younger brother is a student.
妹妹 | noun | younger sister | 你有妹妹嗎？ | | mèimei | Do you have a younger sister?
有 | verb | to have; there is | 我有一個妹妹。 | | yǒu | I have a younger sister.
的 | particle | ’s, of (belonging) | 這是我的家。 | | de | This is my home.`],
      g: ['的 (my, your) and 有 / 沒有', '<p><b>的 de</b> shows belonging, like ’s: 我<b>的</b>書 my book · 安娜<b>的</b>哥哥 Anna’s brother.</p><p>With family and close people, 的 is often dropped: <b>我媽媽</b> my mum · <b>我家</b> my family.</p><p><b>有 yǒu</b> = to have. The negative is always <b>沒有 méiyǒu</b> (never 不有):</p><ul><li>我<b>有</b>一個哥哥。 I have an older brother.</li><li>我<b>沒有</b>妹妹。 I do not have a younger sister.</li><li>你<b>有</b>弟弟<b>嗎</b>？ Do you have a younger brother?</li></ul><p>Chinese has different words for older and younger brothers and sisters.</p>', [
        k.mc('I do not have a brother. = 我 ___ 哥哥。', ['沒有', '不有', '不是'], 0),
        k.mc('Anna’s dad = …', ['安娜的爸爸', '爸爸的安娜', '安娜爸爸的'], 0),
        k.mc('your older sister = …', ['你姐姐', '你妹妹', '你哥哥'], 0),
        k.mc('— 你有弟弟嗎？ — Yes. = …', ['有。', '是。', '好。'], 0),
        k.tf('我媽媽 (without 的) is correct Chinese.', true),
        k.ord('這 是 我 的 家')]],
      r: ['A family photo', '這是我的家。我家有五個人：爸爸、媽媽、哥哥、妹妹和我。\nZhè shì wǒ de jiā. Wǒ jiā yǒu wǔ ge rén: bàba, māma, gēge, mèimei hé wǒ.\n\n我爸爸是醫生，我媽媽是老師。\nWǒ bàba shì yīshēng, wǒ māma shì lǎoshī.\n\n我哥哥叫大明，他是學生。我妹妹叫小紅。\nWǒ gēge jiào Dàmíng, tā shì xuésheng. Wǒ mèimei jiào Xiǎohóng.\n\n我沒有姐姐，也沒有弟弟。\nWǒ méiyǒu jiějie, yě méiyǒu dìdi.\n\n(這 zhè = this · 五 wǔ = five · 和 hé = and · 醫生 yīshēng = doctor · 也 yě = also)', [
        k.mc('How many people are in the family?', ['5', '4', '3'], 0), k.mc('What is the mother’s job?', ['teacher', 'doctor', 'student'], 0), k.tf('The writer has an older sister.', false)]] },

    { id: 'u5', t: '你多大？· Numbers and age', topic: 'Numbers',
      v: ['Numbers', `
一 | number | one | 一個人 | | yī | one person
二 | number | two | 二月 | | èr | February
三 | number | three | 三個學生 | | sān | three students
十 | number | ten | 十個人 | | shí | ten people
兩 | number | two (before a measure word) | 我有兩個姐姐。 | | liǎng | I have two older sisters.
幾 | question word | how many (small number) | 你家有幾個人？ | | jǐ | How many people are in your family?
歲 | noun | year (of age) | 我二十歲。 | | suì | I am twenty.
多大 | phrase | how old | 你多大？ | | duō dà | How old are you?`],
      g: ['Numbers 1–99, 個, and 兩', '<p>0 líng · 1 yī · 2 èr · 3 sān · 4 sì · 5 wǔ · 6 liù · 7 qī · 8 bā · 9 jiǔ · 10 shí</p><p>Build the rest like a sum: 11 = <b>十一</b> · 20 = <b>二十</b> (two tens) · 35 = <b>三十五</b> · 99 = <b>九十九</b>.</p><p>Between a number and a noun you need a <b>measure word</b>. The general one is <b>個 ge</b>: 三<b>個</b>人 three people.</p><p>For “two” before a measure word, say <b>兩 liǎng</b>, not 二: <b>兩個</b>哥哥.</p><p>Age: 我<b>二十歲</b>。 I am 20 (no 是). Ask a child: 你<b>幾</b>歲？ Ask an adult: 你<b>多大</b>？</p>', [
        k.mc('45 = …', ['四十五', '五十四', '四五'], 0),
        k.mc('two brothers = …', ['兩個哥哥', '二個哥哥', '兩哥哥'], 0),
        k.mc('I am 30. = …', ['我三十歲。', '我是三十。', '我有三十歲。'], 0),
        k.mc('You ask a seven-year-old: …', ['你幾歲？', '你多大？', '你幾個？'], 0),
        k.tf('十八 is 18.', true),
        k.ord('我 有 兩 個 妹妹')]],
      r: ['How old is everyone?', '老師：大衛，你多大？\nLǎoshī: Dàwèi, nǐ duō dà?\n\n大衛：我二十二歲。\nDàwèi: Wǒ èrshí\'èr suì.\n\n老師：你有弟弟妹妹嗎？\nLǎoshī: Nǐ yǒu dìdi mèimei ma?\n\n大衛：我有兩個妹妹。一個十歲，一個十五歲。\nDàwèi: Wǒ yǒu liǎng ge mèimei. Yí ge shí suì, yí ge shíwǔ suì.\n\n老師：你家有幾個人？\nLǎoshī: Nǐ jiā yǒu jǐ ge rén?\n\n大衛：五個人。\nDàwèi: Wǔ ge rén.', [
        k.mc('How old is David?', ['22', '20', '12'], 0), k.mc('How many younger sisters does he have?', ['2', '1', '5'], 0), k.tf('One sister is ten.', true)]] },

    { id: 'u6', t: '今天幾號？· Days and dates', topic: 'Dates',
      v: ['Days and dates', `
今天 | noun | today | 今天幾號？ | | jīntiān | What is the date today?
明天 | noun | tomorrow | 明天見！ | | míngtiān | See you tomorrow!
昨天 | noun | yesterday | 昨天是星期一。 | | zuótiān | Yesterday was Monday.
年 | noun | year | 今年是二〇二六年。 | | nián | This year is 2026.
月 | noun | month | 我的生日是三月。 | | yuè | My birthday is in March.
號 | noun | day of the month (spoken) | 今天十二月四號。 | | hào | Today is the fourth of December.
星期 | noun | week | 今天星期幾？ | | xīngqī | What day is it today?
生日 | noun | birthday | 生日快樂！ | | shēngrì | Happy birthday!`],
      g: ['Dates: big to small', '<p>Chinese dates go from <b>big to small</b>: year → month → day → weekday.</p><p><b>二〇二六年十二月四號，星期五</b> = Friday, 4 December 2026. Years are read digit by digit: èr líng èr liù nián.</p><p>Months are numbers: 一月 January · 二月 February … 十二月 December.</p><p>Weekdays are numbers too: 星期<b>一</b> Monday … 星期<b>六</b> Saturday, and <b>星期日</b> (or 星期日) Sunday.</p><p>Ask: 今天<b>幾</b>號？ What is the date? · 今天星期<b>幾</b>？ What day is it? No 是 is needed: 今天星期五。</p>', [
        k.mc('Wednesday = …', ['星期三', '星期四', '三星期'], 0),
        k.mc('Sunday = …', ['星期日', '星期七', '星期一'], 0),
        k.mc('8 March = …', ['三月八號', '八號三月', '八月三號'], 0),
        k.mc('What day is it today? = 今天星期 ___？', ['幾', '什麼', '哪'], 0),
        k.tf('In Chinese, the year comes before the month.', true),
        k.ord('我 的 生日 是 五月 十 號')]],
      r: ['A birthday', '安娜：大衛，你的生日是幾月幾號？\nĀnnà: Dàwèi, nǐ de shēngrì shì jǐ yuè jǐ hào?\n\n大衛：十二月五號。\nDàwèi: Shí\'èr yuè wǔ hào.\n\n安娜：明天？今天是十二月四號！\nĀnnà: Míngtiān? Jīntiān shì shí\'èr yuè sì hào!\n\n大衛：對，明天是我的生日，星期六。\nDàwèi: Duì, míngtiān shì wǒ de shēngrì, xīngqīliù.\n\n安娜：生日快樂！\nĀnnà: Shēngrì kuàilè!\n\n(對 duì = right, yes · 快樂 kuàilè = happy)', [
        k.mc('When is David’s birthday?', ['5 December', '4 December', '12 May'], 0), k.mc('What day is tomorrow?', ['Saturday', 'Friday', 'Sunday'], 0), k.tf('Today is David’s birthday.', false)]] },

    { id: 'u7', t: '現在幾點？· What time is it?', topic: 'Time',
      v: ['Time of day', `
現在 | noun | now | 現在幾點？ | | xiànzài | What time is it now?
點 | measure word | o’clock | 現在八點。 | | diǎn | It is eight o’clock.
分 | measure word | minute | 七點十分 | | fēn | ten past seven
半 | number | half | 三點半 | | bàn | half past three
上午 | noun | morning (before noon) | 我上午上課。 | | shàngwǔ | I have class in the morning.
中午 | noun | noon | 中午見！ | | zhōngwǔ | See you at noon!
下午 | noun | afternoon | 下午三點 | | xiàwǔ | three in the afternoon
晚上 | noun | evening | 晚上好！ | | wǎnshang | Good evening!`],
      g: ['Telling the time; time words go before the verb', '<p><b>點 diǎn</b> = o’clock · <b>分 fēn</b> = minutes · <b>半 bàn</b> = half.</p><ul><li>8:00 八<b>點</b> · 8:10 八點十<b>分</b> · 8:30 八點<b>半</b> · 2:00 <b>兩</b>點 (not 二點)</li></ul><p>Part of the day comes first: <b>下午</b>三點 3 pm · <b>晚上</b>八點 8 pm.</p><p><b>When</b> something happens goes <b>before the verb</b>, never at the end:</p><ul><li>我<b>八點</b>上課。 I have class at eight.</li><li>我們<b>明天下午</b>見。 We meet tomorrow afternoon.</li></ul>', [
        k.mc('2:30 = …', ['兩點半', '二點半', '半兩點'], 0),
        k.mc('7 pm = …', ['晚上七點', '七點晚上', '上午七點'], 0),
        k.mc('I start work at nine. = …', ['我九點上班。', '我上班九點。', '九點上班我。'], 0),
        k.mc('What time is it now? = 現在 ___ 點？', ['幾', '多少', '什麼'], 0),
        k.tf('十點二十分 is 10:20.', true),
        k.ord('我們 晚上 七 點 見')]],
      r: ['Making a plan', '李明：安娜，你明天上午有課嗎？\nLǐ Míng: Ānnà, nǐ míngtiān shàngwǔ yǒu kè ma?\n\n安娜：有，我八點半上課，十二點下課。\nĀnnà: Yǒu, wǒ bā diǎn bàn shàngkè, shí\'èr diǎn xiàkè.\n\n李明：下午呢？\nLǐ Míng: Xiàwǔ ne?\n\n安娜：下午我沒有課。\nĀnnà: Xiàwǔ wǒ méiyǒu kè.\n\n李明：我們下午兩點見，好嗎？\nLǐ Míng: Wǒmen xiàwǔ liǎng diǎn jiàn, hǎo ma?\n\n安娜：好！\nĀnnà: Hǎo!\n\n(課 kè = class · 上課 = class starts · 下課 = class ends · 呢 ne = and…? · 見 jiàn = to meet)', [
        k.mc('When does Anna’s class start?', ['8:30', '8:00', '12:00'], 0), k.tf('Anna has class in the afternoon.', false), k.mc('When do they meet?', ['2 pm tomorrow', '12 noon tomorrow', '8:30 tomorrow'], 0)]] },

    { id: 'u8', t: '我想喝茶 · Food and drink', topic: 'Food',
      v: ['Food and drink', `
吃 | verb | to eat | 你想吃什麼？ | | chī | What would you like to eat?
喝 | verb | to drink | 我喝水。 | | hē | I drink water.
茶 | noun | tea | 我想喝茶。 | | chá | I would like some tea.
水 | noun | water | 請給我水。 | | shuǐ | Water for me, please.
咖啡 | noun | coffee | 你喝咖啡嗎？ | | kāfēi | Do you drink coffee?
米飯 | noun | cooked rice | 我吃米飯。 | | mǐfàn | I eat rice.
麵條 | noun | noodles | 我很喜歡麵條。 | | miàntiáo | I really like noodles.
想 | verb | to want to, would like to | 我想吃麵條。 | | xiǎng | I would like noodles.`],
      g: ['想 and 要: wanting something', '<p><b>想 xiǎng + verb</b> = would like to (polite, a wish): 我<b>想</b>喝茶。 I would like to drink tea.</p><p><b>要 yào + noun</b> = to want, to order (clear and direct, normal in shops and cafés): 我<b>要</b>一杯咖啡。 I want a coffee.</p><p>The negative of both is <b>不想</b>: 我不想喝咖啡。 I do not want coffee. (不要 means “don’t!”)</p><p>Ask: 你<b>想</b>吃什麼？ What would you like to eat? · 你<b>要</b>茶<b>還是</b>咖啡？ Tea or coffee? (還是 háishi = or, in questions)</p>', [
        k.mc('I would like to eat noodles. = 我 ___ 吃麵條。', ['想', '是', '有'], 0),
        k.mc('I don’t want coffee. = 我 ___ 喝咖啡。', ['不想', '沒想', '想不'], 0),
        k.mc('Tea or coffee? = 茶 ___ 咖啡？', ['還是', '和', '嗎'], 0),
        k.mc('In a café you say: 我 ___ 一杯茶。', ['要', '是', '叫'], 0),
        k.tf('喝 means “to drink”.', true),
        k.ord('你 想 吃 什麼')]],
      r: ['At a café', '服務員：您好！您要什麼？\nFúwùyuán: Nín hǎo! Nín yào shénme?\n\n大衛：我要一杯咖啡。\nDàwèi: Wǒ yào yì bēi kāfēi.\n\n服務員：您呢？您要咖啡還是茶？\nFúwùyuán: Nín ne? Nín yào kāfēi háishi chá?\n\n安娜：我不想喝咖啡，我想喝茶。\nĀnnà: Wǒ bù xiǎng hē kāfēi, wǒ xiǎng hē chá.\n\n服務員：好的。你們想吃什麼嗎？\nFúwùyuán: Hǎo de. Nǐmen xiǎng chī shénme ma?\n\n大衛：我們想吃麵條。\nDàwèi: Wǒmen xiǎng chī miàntiáo.\n\n(服務員 fúwùyuán = waiter · 杯 bēi = cup)', [
        k.mc('What does David drink?', ['coffee', 'tea', 'water'], 0), k.mc('What does Anna drink?', ['tea', 'coffee', 'nothing'], 0), k.mc('What do they want to eat?', ['noodles', 'rice', 'nothing'], 0)]] },

    { id: 'u9', t: '多少錢？· How much is it?', topic: 'Shopping',
      v: ['Shopping and money', `
買 | verb | to buy | 我想買水果。 | | mǎi | I want to buy some fruit.
錢 | noun | money | 多少錢？ | | qián | How much is it?
塊 | measure word | yuan (spoken money word) | 十塊錢 | | kuài | ten yuan
多少 | question word | how many, how much | 一共多少錢？ | | duōshao | How much is it altogether?
個 | measure word | general measure word | 一個蘋果 | | gè | an apple
蘋果 | noun | apple | 蘋果多少錢一斤？ | | píngguǒ | How much are apples per jin?
貴 | adjective | expensive | 太貴了！ | | guì | Too expensive!
便宜 | adjective | cheap | 這個很便宜。 | | piányi | This one is cheap.`],
      g: ['Measure words, and 多少 / 幾', '<p>Number + <b>measure word</b> + noun. Learn the noun with its measure word:</p><table><tr><td><b>個</b> gè</td><td>people and most things</td><td>三個人, 一個蘋果</td></tr><tr><td><b>杯</b> bēi</td><td>a cup / glass of</td><td>一杯茶</td></tr><tr><td><b>本</b> běn</td><td>books</td><td>兩本書</td></tr><tr><td><b>塊</b> kuài</td><td>yuan (money)</td><td>五塊錢</td></tr></table><p><b>幾 jǐ</b> asks about a small number (under 10) and needs a measure word: 幾<b>個</b>？ <b>多少 duōshao</b> is for any number: <b>多少錢</b>？ How much?</p><p><b>這 zhè</b> this · <b>那 nà</b> that: 這<b>個</b> this one · 那<b>個</b> that one.</p>', [
        k.mc('two cups of coffee = …', ['兩杯咖啡', '兩個杯咖啡', '二杯咖啡'], 0),
        k.mc('How much is this? = 這個 ___ 錢？', ['多少', '幾', '什麼'], 0),
        k.mc('three books = 三 ___ 書', ['本', '個', '杯'], 0),
        k.mc('“That one” = …', ['那個', '這個', '哪個'], 0),
        k.tf('In a shop, 塊 is a word for yuan.', true),
        k.ord('這 個 蘋果 很 貴')]],
      r: ['At the fruit stall', '大衛：你好！蘋果多少錢一斤？\nDàwèi: Nǐ hǎo! Píngguǒ duōshao qián yì jīn?\n\n賣水果的：八塊。\nMài shuǐguǒ de: Bā kuài.\n\n大衛：太貴了！這個呢？\nDàwèi: Tài guì le! Zhège ne?\n\n賣水果的：這個便宜，五塊一斤。\nMài shuǐguǒ de: Zhège piányi, wǔ kuài yì jīn.\n\n大衛：好，我買兩斤。\nDàwèi: Hǎo, wǒ mǎi liǎng jīn.\n\n賣水果的：一共十塊錢。謝謝！\nMài shuǐguǒ de: Yígòng shí kuài qián. Xièxie!\n\n(斤 jīn = half a kilo · 賣水果的 = fruit seller · 一共 yígòng = altogether · 太…了 = too…)', [
        k.mc('How much are the first apples?', ['8 yuan a jin', '5 yuan a jin', '10 yuan a jin'], 0), k.mc('How much does David pay?', ['10 yuan', '16 yuan', '5 yuan'], 0), k.tf('David thinks the first apples are cheap.', false)]] }
  ]);
})();

(function () {
  var k = IFX.k;
  IFX.make('zh-tw-a1', [
    { id: 'u10', t: '你在哪裡？· Where are you?', topic: 'Places',
      v: ['Places in town', `
在 | verb | to be at, in | 我在家。 | | zài | I am at home.
哪裡 | question word | where | 你在哪裡？ | | nǎlǐ | Where are you?
這裡 | pronoun | here | 我在這裡！ | | zhèlǐ | I am here!
那裡 | pronoun | there | 商店在那裡。 | | nàlǐ | The shop is over there.
商店 | noun | shop | 我去商店。 | | shāngdiàn | I am going to the shop.
醫院 | noun | hospital | 醫院在哪裡？ | | yīyuàn | Where is the hospital?
學校 | noun | school | 我在學校學習。 | | xuéxiào | I study at school.
飯店 | noun | restaurant; hotel | 這個飯店很好。 | | fàndiàn | This restaurant is very good.`],
      g: ['在: where people and things are', '<p><b>Person / thing + 在 + place</b> = is at / in the place:</p><ul><li>我<b>在</b>學校。 I am at school.</li><li>醫院<b>在</b>哪裡？ Where is the hospital?</li><li>他<b>不在</b>家。 He is not at home.</li></ul><p><b>在 + place</b> before another verb = where you do it: 我<b>在家</b>吃飯。 I eat at home. (The place goes <b>before</b> the verb.)</p><p><b>去 qù</b> = to go (to): 我<b>去</b>商店。 I go to the shop. No word for “to” is needed.</p><p>In Taiwan people say 這裡 / 那裡 / 哪裡. In Beijing you will also hear 這裡 zhèlǐ / 那裡 nàlǐ / 哪裡 nǎlǐ.</p>', [
        k.mc('Where is the school? = …', ['學校在哪裡？', '哪裡在學校？', '學校是哪裡？'], 0),
        k.mc('He is not here. = 他 ___ 這裡。', ['不在', '沒在', '不是'], 0),
        k.mc('I eat at a restaurant. = …', ['我在飯店吃飯。', '我吃飯在飯店。', '飯店我在吃飯。'], 0),
        k.mc('I am going to the hospital. = 我 ___ 醫院。', ['去', '在', '是'], 0),
        k.tf('In Chinese, the place usually comes before the verb.', true),
        k.ord('你 在 哪裡')]],
      r: ['On the phone', '安娜：喂，大衛，你在哪裡？\nĀnnà: Wéi, Dàwèi, nǐ zài nǎlǐ?\n\n大衛：我在商店。你呢？\nDàwèi: Wǒ zài shāngdiàn. Nǐ ne?\n\n安娜：我在學校。你下午去哪裡？\nĀnnà: Wǒ zài xuéxiào. Nǐ xiàwǔ qù nǎlǐ?\n\n大衛：我去醫院看我朋友。\nDàwèi: Wǒ qù yīyuàn kàn wǒ péngyou.\n\n安娜：晚上我們在飯店吃飯，好嗎？\nĀnnà: Wǎnshang wǒmen zài fàndiàn chīfàn, hǎo ma?\n\n大衛：好！\nDàwèi: Hǎo!\n\n(喂 wéi = hello on the phone · 看 kàn = to see, visit · 朋友 péngyou = friend)', [
        k.mc('Where is David now?', ['at the shop', 'at school', 'at the hospital'], 0), k.mc('Why is David going to the hospital?', ['to see a friend', 'he is ill', 'he works there'], 0), k.mc('Where will they eat this evening?', ['at a restaurant', 'at home', 'at school'], 0)]] },

    { id: 'u11', t: '桌子上有什麼？· On, under, in front', topic: 'Position',
      v: ['Where things are', `
上 | noun | on, above | 桌子上有書。 | | shàng | There is a book on the table.
下 | noun | under, below | 貓在椅子下。 | | xià | The cat is under the chair.
裡 | noun | in, inside | 包裡有什麼？ | | lǐ | What is in the bag?
前面 | noun | in front | 學校前面有商店。 | | qiánmiàn | There is a shop in front of the school.
後面 | noun | behind | 醫院在學校後面。 | | hòumiàn | The hospital is behind the school.
桌子 | noun | table, desk | 這是我的桌子。 | | zhuōzi | This is my desk.
椅子 | noun | chair | 椅子在哪裡？ | | yǐzi | Where is the chair?
書 | noun | book | 桌子上有兩本書。 | | shū | There are two books on the table.`],
      g: ['Place + 有 (there is) and position words', '<p>Position words come <b>after</b> the noun: 桌子<b>上</b> on the table · 包<b>裡</b> in the bag · 學校<b>前面</b> in front of the school.</p><p><b>Place + 有 + thing</b> = there is / are … in that place:</p><ul><li>桌子上<b>有</b>一本書。 There is a book on the table.</li><li>包裡<b>沒有</b>錢。 There is no money in the bag.</li></ul><p>Compare: <b>Thing + 在 + place</b> (you know which thing): 我的書<b>在</b>桌子上。 My book is on the table.</p>', [
        k.mc('There is a cat under the chair. = …', ['椅子下有一隻貓。', '有貓椅子下。', '椅子有貓下。'], 0),
        k.mc('My phone is in the bag. = 我的手機 ___ 包裡。', ['在', '有', '是'], 0),
        k.mc('in front of the shop = …', ['商店前面', '前面商店', '商店的前'], 0),
        k.mc('What is on the table? = 桌子上 ___ 什麼？', ['有', '在', '是'], 0),
        k.tf('In Chinese, “on the table” is 桌子上 (table + on).', true),
        k.ord('包 裡 沒有 錢')]],
      r: ['Where are my keys?', '大衛：媽媽，我的鑰匙在哪裡？\nDàwèi: Māma, wǒ de yàoshi zài nǎlǐ?\n\n媽媽：桌子上有嗎？\nMāma: Zhuōzi shang yǒu ma?\n\n大衛：桌子上沒有，只有兩本書。\nDàwèi: Zhuōzi shang méiyǒu, zhǐ yǒu liǎng běn shū.\n\n媽媽：你的包裡呢？\nMāma: Nǐ de bāo li ne?\n\n大衛：包裡也沒有……啊，在椅子下！\nDàwèi: Bāo li yě méiyǒu… À, zài yǐzi xià!\n\n(鑰匙 yàoshi = keys · 只 zhǐ = only · 包 bāo = bag)', [
        k.mc('What is on the table?', ['two books', 'the keys', 'a bag'], 0), k.mc('Where are the keys?', ['under the chair', 'in the bag', 'on the table'], 0), k.tf('The keys are in the bag.', false)]] },

    { id: 'u12', t: '你怎麼去？· Getting around', topic: 'Transport',
      v: ['Transport', `
去 | verb | to go | 我去北京。 | | qù | I am going to Beijing.
來 | verb | to come | 你來我家吧！ | | lái | Come to my place!
坐 | verb | to sit; to go by (bus, train, plane) | 我坐飛機去。 | | zuò | I am going by plane.
開車 | verb | to drive | 我爸爸開車去上班。 | | kāichē | My dad drives to work.
計程車 | noun | taxi | 我們坐計程車吧。 | | jìchéngchē | Let's take a taxi.
飛機 | noun | plane | 飛機幾點到？ | | fēijī | What time does the plane arrive?
火車 | noun | train | 我坐火車去阿斯塔納。 | | huǒchē | I go to Astana by train.
怎麼 | question word | how | 你怎麼去學校？ | | zěnme | How do you get to school?`],
      g: ['坐 … 去: how you travel', '<p>How you travel comes <b>before</b> the place: <b>坐</b> + transport + <b>去</b> + place.</p><ul><li>我<b>坐</b>火車<b>去</b>阿斯塔納。 I go to Astana by train.</li><li>他<b>開車去</b>上班。 He drives to work.</li></ul><p>Walking: <b>走路</b>去 zǒulù qù. Ask: 你<b>怎麼</b>去？ How are you getting there?</p><p><b>吧 ba</b> at the end makes a suggestion: 我們坐計程車<b>吧</b>。 Let’s take a taxi.</p>', [
        k.mc('I go to work by bus. = …', ['我坐公車去上班。', '我去上班坐公車。', '我坐去上班公車。'], 0),
        k.mc('How do you get to school? = 你 ___ 去學校？', ['怎麼', '什麼', '哪裡'], 0),
        k.mc('Let’s go! = 我們走 ___！', ['吧', '嗎', '呢'], 0),
        k.mc('He drives to Kostanay. = 他 ___ 去科斯塔奈。', ['開車', '坐車開', '車開'], 0),
        k.tf('來 means “to come”.', true),
        k.ord('我 坐 飛機 去 北京')]],
      r: ['A trip to Beijing', '李明：大衛，你什麼時候去北京？\nLǐ Míng: Dàwèi, nǐ shénme shíhou qù Běijīng?\n\n大衛：下星期一。\nDàwèi: Xià xīngqīyī.\n\n李明：你怎麼去？坐火車嗎？\nLǐ Míng: Nǐ zěnme qù? Zuò huǒchē ma?\n\n大衛：不，坐火車太慢了。我坐飛機去。\nDàwèi: Bù, zuò huǒchē tài màn le. Wǒ zuò fēijī qù.\n\n李明：你怎麼去機場？\nLǐ Míng: Nǐ zěnme qù jīchǎng?\n\n大衛：坐計程車。\nDàwèi: Zuò jìchéngchē.\n\n(什麼時候 shénme shíhou = when · 下星期一 = next Monday · 慢 màn = slow · 機場 jīchǎng = airport)', [
        k.mc('When is David going to Beijing?', ['next Monday', 'tomorrow', 'today'], 0), k.mc('How is he going to Beijing?', ['by plane', 'by train', 'by car'], 0), k.mc('How is he going to the airport?', ['by taxi', 'by bus', 'on foot'], 0)]] },

    { id: 'u13', t: '今天天氣怎麼樣？· The weather', topic: 'Weather',
      v: ['Weather', `
天氣 | noun | weather | 今天天氣怎麼樣？ | | tiānqì | What is the weather like today?
冷 | adjective | cold | 今天很冷。 | | lěng | It is cold today.
熱 | adjective | hot | 夏天很熱。 | | rè | Summer is hot.
下雨 | verb | to rain | 明天下雨嗎？ | | xià yǔ | Will it rain tomorrow?
下雪 | verb | to snow | 科斯塔奈冬天下雪。 | | xià xuě | It snows in Kostanay in winter.
很 | adverb | very | 我很好。 | | hěn | I am very well.
太 | adverb | too | 太冷了！ | | tài | It's too cold!
怎麼樣 | question word | how is it, what is it like | 你的家怎麼樣？ | | zěnmeyàng | What is your home like?`],
      g: ['Adjectives: 很, 太…了, 不', '<p>Chinese adjectives work like verbs: <b>no 是</b>. Put <b>很</b> before the adjective in a simple statement (it is often not strong “very”):</p><ul><li>今天<b>很冷</b>。 It is cold today. (not 今天是冷)</li><li>今天<b>不冷</b>。 It is not cold today.</li></ul><p><b>太 + adjective + 了</b> = too…! 太<b>熱了</b>！ It’s too hot!</p><p><b>怎麼樣？</b> = How is…? 天氣<b>怎麼樣</b>？ What is the weather like? It also makes suggestions: 我們去公園，<b>怎麼樣</b>？ Let’s go to the park. How about it?</p>', [
        k.mc('It is hot today. = …', ['今天很熱。', '今天是熱。', '今天熱是。'], 0),
        k.mc('It is too expensive! = …', ['太貴了！', '很貴了！', '太貴！了'], 0),
        k.mc('It is not cold. = …', ['不冷。', '沒冷。', '冷不。'], 0),
        k.mc('What is the weather like? = 天氣 ___？', ['怎麼樣', '什麼', '幾'], 0),
        k.tf('下雪 means “to snow”.', true),
        k.ord('明天 天氣 怎麼樣')]],
      r: ['Kostanay and Guangzhou', '安娜：小王，廣州今天天氣怎麼樣？\nĀnnà: Xiǎo Wáng, Guǎngzhōu jīntiān tiānqì zěnmeyàng?\n\n小王：很熱，三十度！科斯塔奈呢？\nXiǎo Wáng: Hěn rè, sānshí dù! Kēsītǎnài ne?\n\n安娜：太冷了！零下二十度，下雪。\nĀnnà: Tài lěng le! Líng xià èrshí dù, xià xuě.\n\n小王：明天下雪嗎？\nXiǎo Wáng: Míngtiān xià xuě ma?\n\n安娜：不下雪，可是很冷。\nĀnnà: Bú xià xuě, kěshì hěn lěng.\n\n(度 dù = degree · 零下 líng xià = below zero · 可是 kěshì = but)', [
        k.mc('What is the weather like in Guangzhou?', ['hot, 30°', 'cold, −20°', 'rainy'], 0), k.mc('What is the weather like in Kostanay?', ['very cold and snowing', 'hot', 'rainy'], 0), k.tf('It will snow in Kostanay tomorrow.', false)]] },

    { id: 'u14', t: '我的一天 · My day', topic: 'Daily routine',
      v: ['Daily routine', `
起床 | verb | to get up | 我七點起床。 | | qǐchuáng | I get up at seven.
睡覺 | verb | to sleep, to go to bed | 我十一點睡覺。 | | shuìjiào | I go to bed at eleven.
上班 | verb | to go to work, to be at work | 你幾點上班？ | | shàngbān | What time do you start work?
下班 | verb | to finish work | 他六點下班。 | | xiàbān | He finishes work at six.
吃飯 | verb | to eat, to have a meal | 我們一起吃飯吧。 | | chīfàn | Let's eat together.
回家 | verb | to go home | 我下午回家。 | | huí jiā | I go home in the afternoon.
每天 | noun | every day | 我每天學習漢語。 | | měitiān | I study Chinese every day.
早上 | noun | early morning | 早上好！ | | zǎoshang | Good morning!`],
      g: ['Word order: who – when – where – do what', '<p>The usual order of a Chinese sentence is fixed:</p><p><b>Who + when + where + verb + what</b></p><ul><li>我 <b>每天早上</b> <b>在家</b> 吃 飯。 I eat at home every morning.</li><li>他 <b>晚上</b> <b>在學校</b> 學習 漢語。 He studies Chinese at school in the evening.</li></ul><p>The time word can also go at the very start: <b>每天早上</b>我七點起床。</p><p><b>每 měi</b> = every: 每天 every day · 每個星期 every week.</p>', [
        k.mc('I get up at 7 every day. = …', ['我每天七點起床。', '我起床每天七點。', '每天起床我七點。'], 0),
        k.mc('He has lunch at school. = …', ['他在學校吃午飯。', '他吃午飯在學校。', '在學校他吃午飯在。'], 0),
        k.mc('every week = …', ['每個星期', '每星期個', '星期每'], 0),
        k.mc('What time do you finish work? = 你幾點 ___？', ['下班', '上班', '起床'], 0),
        k.tf('Time words usually go after the verb in Chinese.', false),
        k.ord('我 晚上 在 家 學習')]],
      r: ['Li Ming’s day', '我叫李明，我是醫生。\nWǒ jiào Lǐ Míng, wǒ shì yīshēng.\n\n我每天早上六點半起床，七點吃早飯，八點上班。\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn, bā diǎn shàngbān.\n\n中午我在醫院吃飯。下午五點半下班。\nZhōngwǔ wǒ zài yīyuàn chīfàn. Xiàwǔ wǔ diǎn bàn xiàbān.\n\n六點我回家。晚上我看書，十一點睡覺。\nLiù diǎn wǒ huí jiā. Wǎnshang wǒ kàn shū, shíyī diǎn shuìjiào.\n\n(早飯 zǎofàn = breakfast · 看書 kàn shū = to read)', [
        k.mc('What time does Li Ming get up?', ['6:30', '7:00', '8:00'], 0), k.mc('Where does he have lunch?', ['at the hospital', 'at home', 'at a restaurant'], 0), k.tf('He goes to bed at eleven.', true)]] },

    { id: 'u15', t: '我喜歡看電影 · Free time', topic: 'Hobbies',
      v: ['Free time', `
喜歡 | verb | to like | 我喜歡喝茶。 | | xǐhuan | I like drinking tea.
看 | verb | to look, watch, read | 我看書。 | | kàn | I read.
電影 | noun | film | 我們去看電影吧！ | | diànyǐng | Let's go and see a film!
聽 | verb | to listen | 我喜歡聽音樂。 | | tīng | I like listening to music.
音樂 | noun | music | 你喜歡什麼音樂？ | | yīnyuè | What music do you like?
打球 | verb | to play ball games | 他每天打球。 | | dǎ qiú | He plays ball every day.
也 | adverb | also, too | 我也喜歡。 | | yě | I like it too.
都 | adverb | all, both | 我們都是學生。 | | dōu | We are all students.`],
      g: ['喜歡 + verb; 也 and 都', '<p><b>喜歡 + noun / verb</b>: 我<b>喜歡</b>音樂。 I like music. · 我<b>喜歡看</b>電影。 I like watching films.</p><p><b>也 yě</b> (also) and <b>都 dōu</b> (all, both) go <b>before the verb</b>, never at the end:</p><ul><li>我<b>也</b>喜歡。 I like it too. (not 我喜歡也)</li><li>我們<b>都</b>喜歡音樂。 We all like music.</li><li>他們<b>也都</b>是學生。 They are all students too.</li></ul><p>Ball games use <b>打 dǎ</b> (to hit): 打籃球 basketball · 打網球 tennis. Football uses <b>踢 tī</b> (to kick): 踢足球.</p>', [
        k.mc('I like it too. = …', ['我也喜歡。', '我喜歡也。', '也我喜歡。'], 0),
        k.mc('We all like films. = 我們 ___ 喜歡電影。', ['都', '也', '很'], 0),
        k.mc('He likes listening to music. = 他喜歡 ___ 音樂。', ['聽', '看', '打'], 0),
        k.mc('to play football = …', ['踢足球', '打足球', '看足球打'], 0),
        k.tf('也 goes before the verb.', true),
        k.ord('我們 都 喜歡 看 電影')]],
      r: ['What do you like doing?', '大衛：安娜，你喜歡做什麼？\nDàwèi: Ānnà, nǐ xǐhuan zuò shénme?\n\n安娜：我喜歡看電影，也喜歡聽音樂。你呢？\nĀnnà: Wǒ xǐhuan kàn diànyǐng, yě xǐhuan tīng yīnyuè. Nǐ ne?\n\n大衛：我也喜歡看電影。我還喜歡打籃球。\nDàwèi: Wǒ yě xǐhuan kàn diànyǐng. Wǒ hái xǐhuan dǎ lánqiú.\n\n安娜：星期六我們一起去看電影，怎麼樣？\nĀnnà: Xīngqīliù wǒmen yìqǐ qù kàn diànyǐng, zěnmeyàng?\n\n大衛：太好了！\nDàwèi: Tài hǎo le!\n\n(做 zuò = to do · 還 hái = also, as well · 籃球 lánqiú = basketball · 一起 yìqǐ = together)', [
        k.mc('What do they both like?', ['films', 'basketball', 'music'], 0), k.mc('What else does David like?', ['basketball', 'music', 'tea'], 0), k.mc('When will they go to the cinema?', ['Saturday', 'Sunday', 'today'], 0)]] },

    { id: 'u16', t: '你會說漢語嗎？· Can you speak Chinese?', topic: 'Ability',
      v: ['Abilities', `
會 | verb | can (learned skill) | 我會說漢語。 | | huì | I can speak Chinese.
能 | verb | can, be able to | 你明天能來嗎？ | | néng | Can you come tomorrow?
說 | verb | to speak, to say | 請再說一遍。 | | shuō | Please say it again.
寫 | verb | to write | 我會寫漢字。 | | xiě | I can write Chinese characters.
漢字 | noun | Chinese character | 這個漢字怎麼寫？ | | Hànzì | How do you write this character?
學習 | verb | to study, learn | 我學習漢語。 | | xuéxí | I am learning Chinese.
一點 | phrase | a little | 我會說一點漢語。 | | yìdiǎn | I can speak a little Chinese.
懂 | verb | to understand | 你懂嗎？ | | dǒng | Do you understand?`],
      g: ['會 and 能: two kinds of “can”', '<p><b>會 huì</b> = can because you <b>learned</b> it: 我<b>會</b>游泳。 I can swim. · 我<b>會</b>說漢語。</p><p><b>能 néng</b> = can because it is <b>possible</b> now, or allowed: 我今天<b>不能</b>來。 I can’t come today. · 這裡<b>能</b>上網嗎？ Can I go online here?</p><p>Negative: <b>不會</b>, <b>不能</b>. Question: 你<b>會不會</b>說漢語？ (verb + 不 + verb) = 你會說漢語嗎？</p><p><b>一點</b> goes after the verb, before the noun: 我會說<b>一點</b>漢語。</p>', [
        k.mc('I can swim (I learned). = 我 ___ 游泳。', ['會', '能', '想'], 0),
        k.mc('I can’t come tomorrow (I’m busy). = 我明天 ___ 來。', ['不能', '不會', '沒會'], 0),
        k.mc('I speak a little Chinese. = …', ['我會說一點漢語。', '我一點會說漢語。', '我會一點說漢語。'], 0),
        k.mc('Can you write characters? = 你 ___ 寫漢字？', ['會不會', '會沒會', '不會會'], 0),
        k.tf('懂 means “to understand”.', true),
        k.ord('請 再 說 一 遍')]],
      r: ['In the Chinese class', '老師：大衛，你會寫漢字嗎？\nLǎoshī: Dàwèi, nǐ huì xiě Hànzì ma?\n\n大衛：會一點。我會寫“中國”。\nDàwèi: Huì yìdiǎn. Wǒ huì xiě “Zhōngguó”.\n\n老師：很好！安娜，你呢？\nLǎoshī: Hěn hǎo! Ānnà, nǐ ne?\n\n安娜：對不起，老師，我不懂。請再說一遍。\nĀnnà: Duìbuqǐ, lǎoshī, wǒ bù dǒng. Qǐng zài shuō yí biàn.\n\n老師：你會寫漢字嗎？\nLǎoshī: Nǐ huì xiě Hànzì ma?\n\n安娜：不會，我只會說。\nĀnnà: Bú huì, wǒ zhǐ huì shuō.\n\n(請 qǐng = please · 再 zài = again · 遍 biàn = time, once · 只 zhǐ = only)', [
        k.mc('What can David write?', ['中國', 'nothing', 'his name'], 0), k.mc('Why does Anna ask the teacher to say it again?', ['She did not understand.', 'She was late.', 'She can’t hear.'], 0), k.tf('Anna can write Chinese characters.', false)]] },

    { id: 'u17', t: '給我打電話 · Call me', topic: 'Phone',
      v: ['Phone and friends', `
電話 | noun | telephone, phone call | 我給你打電話。 | | diànhuà | I'll call you.
手機 | noun | mobile phone | 我的手機在哪裡？ | | shǒujī | Where is my phone?
號碼 | noun | number | 你的電話號碼是多少？ | | hàomǎ | What is your phone number?
朋友 | noun | friend | 他是我的好朋友。 | | péngyou | He is my good friend.
認識 | verb | to know (a person), to meet | 認識你很高興！ | | rènshi | Nice to meet you!
給 | preposition | for, to | 我給媽媽買了茶。 | | gěi | I bought tea for Mum.
喂 | interjection | hello (on the phone) | 喂，你好！ | | wéi | Hello? (on the phone)
呢 | particle | and…? / what about…? | 我很好，你呢？ | | ne | I'm fine, and you?`],
      g: ['給 + person + verb; 呢 questions', '<p><b>給 gěi + person</b> goes before the verb = to / for someone:</p><ul><li>我<b>給你</b>打電話。 I’ll call you. (not 我打電話給你 in simple speech)</li><li>請<b>給我</b>寫信。 Please write to me.</li></ul><p><b>呢 ne</b> after a noun asks “and …?” — the question is clear from what was just said:</p><ul><li>我很好，<b>你呢</b>？ I’m fine, and you?</li><li>我的手機<b>呢</b>？ Where is my phone?</li></ul><p>Phone numbers are read digit by digit. In mainland China <b>1 is said yāo</b>; in Taiwan most people say <b>yī</b>.</p>', [
        k.mc('Call me! = …', ['給我打電話！', '打電話給我我！', '我給打電話！'], 0),
        k.mc('I’m a student, and you? = 我是學生，你 ___？', ['呢', '嗎', '吧'], 0),
        k.mc('In phone numbers, 1 is said…', ['yāo', 'yī', 'èr'], 0),
        k.mc('Nice to meet you! = ___ 你很高興！', ['認識', '喜歡', '給'], 0),
        k.tf('喂 is “hello” on the phone.', true),
        k.ord('我 明天 給 你 打 電話')]],
      r: ['A new friend', '大衛：喂，你好！是王小紅嗎？\nDàwèi: Wéi, nǐ hǎo! Shì Wáng Xiǎohóng ma?\n\n小紅：是我。你是誰？\nXiǎohóng: Shì wǒ. Nǐ shì shéi?\n\n大衛：我是大衛，安娜的朋友。安娜給我你的電話號碼。\nDàwèi: Wǒ shì Dàwèi, Ānnà de péngyou. Ānnà gěi wǒ nǐ de diànhuà hàomǎ.\n\n小紅：哦，你好！認識你很高興。\nXiǎohóng: Ò, nǐ hǎo! Rènshi nǐ hěn gāoxìng.\n\n大衛：我也很高興。你明天有時間嗎？我們一起喝咖啡吧。\nDàwèi: Wǒ yě hěn gāoxìng. Nǐ míngtiān yǒu shíjiān ma? Wǒmen yìqǐ hē kāfēi ba.\n\n(高興 gāoxìng = happy, glad · 時間 shíjiān = time)', [
        k.mc('Who gave David Xiaohong’s number?', ['Anna', 'the teacher', 'his mum'], 0), k.tf('David and Xiaohong already know each other well.', false), k.mc('What does David suggest?', ['coffee tomorrow', 'a film tonight', 'dinner today'], 0)]] },

    { id: 'u18', t: '你昨天做什麼了？· What did you do yesterday?', topic: 'Past',
      v: ['Things you did', `
了 | particle | (shows a finished action) | 我吃了。 | | le | I have eaten.
做 | verb | to do, to make | 你做什麼了？ | | zuò | What did you do?
沒 | adverb | did not, have not | 我昨天沒去。 | | méi | I did not go yesterday.
見 | verb | to see, to meet | 昨天我見了一個朋友。 | | jiàn | I met a friend yesterday.
東西 | noun | thing, stuff | 你買了什麼東西？ | | dōngxi | What did you buy?
衣服 | noun | clothes | 我買了一件衣服。 | | yīfu | I bought a piece of clothing.
休息 | verb | to rest | 星期日我在家休息。 | | xiūxi | On Sunday I rest at home.
上網 | verb | to go online | 晚上我上網了。 | | shàngwǎng | I went online in the evening.`],
      g: ['了 for finished actions; 沒 for “didn’t”', '<p>Chinese verbs do not change for the past. Put <b>了 le</b> after the verb (or at the end) to show the action is <b>finished</b>:</p><ul><li>我昨天<b>買了</b>一件衣服。 I bought a piece of clothing yesterday.</li><li>他去商店<b>了</b>。 He has gone to the shop.</li></ul><p>For “didn’t / haven’t”, use <b>沒 (沒有) + verb</b>, and <b>no 了</b>:</p><ul><li>我昨天<b>沒去</b>學校。 I didn’t go to school yesterday. (not 我沒去了)</li></ul><p>Question: 你吃飯<b>了嗎</b>？ Have you eaten? — <b>吃了</b>。 / <b>還沒吃</b>。 Not yet.</p><p>Habits in the past do not take 了: 我以前<b>每天</b>跑步。</p>', [
        k.mc('I bought a book yesterday. = …', ['我昨天買了一本書。', '我昨天買一本書了了。', '我買昨天了一本書。'], 0),
        k.mc('I didn’t go. = …', ['我沒去。', '我不去了。', '我沒去了。'], 0),
        k.mc('— 你吃飯了嗎？ — Not yet. = …', ['還沒吃。', '不吃了。', '沒吃了。'], 0),
        k.mc('What did you do yesterday? = 你昨天做什麼 ___？', ['了', '嗎', '的'], 0),
        k.tf('In the negative 沒 sentence, you do not use 了.', true),
        k.ord('我 昨天 沒 上班')]],
      r: ['The weekend', '安娜：大衛，你星期六做什麼了？\nĀnnà: Dàwèi, nǐ xīngqīliù zuò shénme le?\n\n大衛：上午我去商店了，買了一些東西。\nDàwèi: Shàngwǔ wǒ qù shāngdiàn le, mǎile yìxiē dōngxi.\n\n安娜：你買了什麼？\nĀnnà: Nǐ mǎile shénme?\n\n大衛：我買了兩件衣服。下午我和朋友打籃球了。你呢？\nDàwèi: Wǒ mǎile liǎng jiàn yīfu. Xiàwǔ wǒ hé péngyou dǎ lánqiú le. Nǐ ne?\n\n安娜：我沒出去，在家休息了，上網看了一個電影。\nĀnnà: Wǒ méi chūqù, zài jiā xiūxi le, shàngwǎng kànle yí ge diànyǐng.\n\n(一些 yìxiē = some · 件 jiàn = measure word for clothes · 出去 chūqù = to go out)', [
        k.mc('What did David buy?', ['two pieces of clothing', 'a book', 'fruit'], 0), k.mc('What did David do in the afternoon?', ['played basketball', 'watched a film', 'rested'], 0), k.tf('Anna went out on Saturday.', false)]] },

    { id: 'u19', t: '在飯店 · At the restaurant', topic: 'Review',
      v: ['At the restaurant', `
服務員 | noun | waiter, waitress | 服務員，請來一下！ | | fúwùyuán | Excuse me, waiter!
菜 | noun | dish, food; vegetable | 這個菜很好吃。 | | cài | This dish is delicious.
好吃 | adjective | tasty, delicious | 中國菜很好吃。 | | hǎochī | Chinese food is delicious.
請 | verb | please; to invite | 請坐！ | | qǐng | Please sit down!
一起 | adverb | together | 我們一起吃飯吧。 | | yìqǐ | Let's eat together.
歡迎 | verb | to welcome | 歡迎光臨！ | | huānyíng | Welcome! (in shops, restaurants)
餓 | adjective | hungry | 我很餓。 | | è | I am very hungry.
結賬 | verb | to pay the bill | 服務員，結賬！ | | jiézhàng | Waiter, the bill please!`],
      g: ['Review: what you can say now', '<table><tr><th>You can…</th><th>Chinese</th></tr><tr><td>say who you are</td><td>我<b>叫</b>大衛，我<b>是</b>英國人。</td></tr><tr><td>ask yes/no questions</td><td>你是學生<b>嗎</b>？</td></tr><tr><td>say what you have</td><td>我<b>有</b>兩個姐姐，<b>沒有</b>弟弟。</td></tr><tr><td>count things</td><td>三<b>個</b>人 · 兩<b>杯</b>茶 · <b>多少</b>錢？</td></tr><tr><td>say where</td><td>醫院<b>在</b>學校後面。</td></tr><tr><td>say when</td><td>我<b>每天七點</b>起床。</td></tr><tr><td>say what you want and like</td><td>我<b>想</b>喝茶。 我<b>喜歡</b>看電影。</td></tr><tr><td>say what you can do</td><td>我<b>會</b>說一點漢語。</td></tr><tr><td>talk about yesterday</td><td>我昨天<b>買了</b>衣服。 我<b>沒</b>去。</td></tr></table><p>This is the end of Mandarin Chinese A1 (HSK 3.0 Level 1). 太好了！</p>', [
        k.mc('我 ___ 兩個哥哥。', ['有', '是', '在'], 0),
        k.mc('醫院 ___ 哪裡？', ['在', '有', '是'], 0),
        k.mc('三 ___ 茶 (three cups)', ['杯', '個', '本'], 0),
        k.mc('我昨天 ___ 去學校。 (didn’t)', ['沒', '不', '沒有了'], 0),
        k.mc('我 ___ 說漢語。 (I learned)', ['會', '能', '想'], 0),
        k.ord('服務員 我們 要 兩 杯 茶')]],
      r: ['Dinner with friends', '服務員：歡迎光臨！幾位？\nFúwùyuán: Huānyíng guānglín! Jǐ wèi?\n\n大衛：三位。\nDàwèi: Sān wèi.\n\n服務員：請坐。你們想吃什麼？\nFúwùyuán: Qǐng zuò. Nǐmen xiǎng chī shénme?\n\n安娜：我們很餓！我們要一個魚，一個雞肉，還要三碗米飯。\nĀnnà: Wǒmen hěn è! Wǒmen yào yí ge yú, yí ge jīròu, hái yào sān wǎn mǐfàn.\n\n服務員：喝什麼？\nFúwùyuán: Hē shénme?\n\n小紅：一壺茶，謝謝。\nXiǎohóng: Yì hú chá, xièxie.\n\n……\n\n大衛：服務員，結賬！這個菜真好吃。\nDàwèi: Fúwùyuán, jiézhàng! Zhège cài zhēn hǎochī.\n\n(位 wèi = polite measure word for people · 魚 yú = fish · 雞肉 jīròu = chicken · 碗 wǎn = bowl · 壺 hú = pot · 真 zhēn = really)', [
        k.mc('How many people are eating?', ['3', '2', '4'], 0), k.mc('What do they drink?', ['a pot of tea', 'coffee', 'water'], 0), k.tf('David liked the food.', true)]] }
  ]);
  IFX.order('zh-tw-a1', ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19']);
})();

/* IF Lingo · Mandarin Chinese A1 word bank: 7 more words for every unit (140 words), studied in the Vocabulary tab.
   With the 160 lesson words this makes 300 words, the size of the HSK 3.0 Level 1 list.
   word | part of speech | meaning in English | example | (empty) | pinyin | the example in English */
IFX.moreWords('zh-tw-a1', {
u0: `
他們 | pronoun | they, them | 他們是老師。 | | tāmen | They are teachers.
我們 | pronoun | we, us | 我們是學生。 | | wǒmen | We are students.
大 | adjective | big | 中國很大。 | | dà | China is big.
小 | adjective | small, little | 我家很小。 | | xiǎo | My home is small.
中文 | noun | Chinese (language, written) | 你會中文嗎？ | | Zhōngwén | Do you know Chinese?
請問 | phrase | excuse me, may I ask | 請問，你是王老師嗎？ | | qǐngwèn | Excuse me, are you Teacher Wang?
對 | adjective | right, correct | 對，我是。 | | duì | Yes, that's right.`,
u1: `
早上好 | phrase | good morning | 老師，早上好！ | | zǎoshang hǎo | Good morning, teacher!
晚上好 | phrase | good evening | 大家晚上好！ | | wǎnshang hǎo | Good evening, everyone!
大家 | pronoun | everyone | 大家好！ | | dàjiā | Hello, everyone!
先生 | noun | Mr, sir; husband | 王先生，您好！ | | xiānsheng | Hello, Mr Wang!
小姐 | noun | Miss, young lady | 李小姐是老師。 | | xiǎojiě | Miss Li is a teacher.
明天見 | phrase | see you tomorrow | 明天見！ | | míngtiān jiàn | See you tomorrow!
晚安 | phrase | good night | 媽媽，晚安！ | | wǎn'ān | Good night, Mum!`,
u2: `
男 | adjective | male | 他是男老師。 | | nán | He is a male teacher.
女 | adjective | female | 她是女學生。 | | nǚ | She is a female student.
姓 | verb | surname is | 我姓王。 | | xìng | My surname is Wang.
這 | pronoun | this | 這是我的書。 | | zhè | This is my book.
那 | pronoun | that | 那是誰？ | | nà | Who is that?
您貴姓 | phrase | what is your surname? (polite) | 您貴姓？我姓李。 | | nín guìxìng | What is your surname? My surname is Li.
介紹 | verb | to introduce | 我介紹一下，這是安娜。 | | jièshào | Let me introduce: this is Anna.`,
u3: `
國家 | noun | country | 你去過哪些國家？ | | guójiā | Which countries have you been to?
英語 | noun | English (language) | 我會說英語。 | | Yīngyǔ | I can speak English.
俄語 | noun | Russian (language) | 她說俄語。 | | Éyǔ | She speaks Russian.
外國 | noun | foreign country | 他是外國人。 | | wàiguó | He is a foreigner.
北京 | noun | Beijing | 我想去北京。 | | Běijīng | I want to go to Beijing.
住 | verb | to live (somewhere) | 我住在科斯塔奈。 | | zhù | I live in Kostanay.
來自 | verb | to come from | 我來自哈薩克斯坦。 | | láizì | I come from Kazakhstan.`,
u4: `
兒子 | noun | son | 我兒子五歲。 | | érzi | My son is five.
女兒 | noun | daughter | 她有一個女兒。 | | nǚ'ér | She has a daughter.
孩子 | noun | child | 你有孩子嗎？ | | háizi | Do you have children?
和 | conjunction | and (between nouns) | 爸爸和媽媽 | | hé | Dad and Mum
愛 | verb | to love | 我愛我的家。 | | ài | I love my family.
醫生 | noun | doctor | 我媽媽是醫生。 | | yīshēng | My mum is a doctor.
工作 | noun / verb | work, job; to work | 你做什麼工作？ | | gōngzuò | What do you do for a living?`,
u5: `
零 | number | zero | 二〇二六 | | líng | 2026
四 | number | four | 四個人 | | sì | four people
五 | number | five | 五本書 | | wǔ | five books
六 | number | six | 六點 | | liù | six o'clock
七 | number | seven | 七歲 | | qī | seven years old
八 | number | eight | 八個蘋果 | | bā | eight apples
九 | number | nine | 九月 | | jiǔ | September`,
u6: `
百 | number | hundred | 一百塊 | | bǎi | one hundred yuan
今年 | noun | this year | 今年我二十歲。 | | jīnnián | This year I am twenty.
去年 | noun | last year | 去年我去了中國。 | | qùnián | Last year I went to China.
明年 | noun | next year | 明年見！ | | míngnián | See you next year!
天 | noun | day | 一個星期有七天。 | | tiān | A week has seven days.
週末 | noun | weekend | 週末你做什麼？ | | zhōumò | What do you do at the weekend?
快樂 | adjective | happy | 新年快樂！ | | kuàilè | Happy New Year!`,
u7: `
時候 | noun | time, moment | 你什麼時候來？ | | shíhou | When are you coming?
時間 | noun | time | 你有時間嗎？ | | shíjiān | Do you have time?
小時 | noun | hour | 一個小時 | | xiǎoshí | one hour
分鐘 | noun | minute | 十分鐘 | | fēnzhōng | ten minutes
早 | adjective | early | 你來得很早。 | | zǎo | You are early.
晚 | adjective | late | 對不起，我來晚了。 | | wǎn | Sorry, I am late.
等 | verb | to wait | 請等一下。 | | děng | Please wait a moment.`,
u8: `
牛奶 | noun | milk | 我每天喝牛奶。 | | niúnǎi | I drink milk every day.
雞蛋 | noun | egg | 早飯我吃雞蛋。 | | jīdàn | I have eggs for breakfast.
魚 | noun | fish | 我喜歡吃魚。 | | yú | I like eating fish.
肉 | noun | meat | 他不吃肉。 | | ròu | He does not eat meat.
麵包 | noun | bread | 我要麵包。 | | miànbāo | I want bread.
早飯 | noun | breakfast | 你吃早飯了嗎？ | | zǎofàn | Have you had breakfast?
杯 | measure word | cup, glass of | 一杯水 | | bēi | a glass of water`,
u9: `
賣 | verb | to sell | 這裡賣水果嗎？ | | mài | Do they sell fruit here?
水果 | noun | fruit | 我買了很多水果。 | | shuǐguǒ | I bought a lot of fruit.
一共 | adverb | altogether | 一共二十塊。 | | yígòng | Twenty yuan altogether.
多 | adjective | many, much | 人很多。 | | duō | There are a lot of people.
少 | adjective | few, little | 錢太少了。 | | shǎo | The money is too little.
超市 | noun | supermarket | 我去超市買東西。 | | chāoshì | I'm going to the supermarket to buy things.
本 | measure word | for books | 一本書 | | běn | a book`,
u10: `
銀行 | noun | bank | 銀行在哪裡？ | | yínháng | Where is the bank?
公園 | noun | park | 我們去公園吧。 | | gōngyuán | Let's go to the park.
房間 | noun | room | 我的房間很小。 | | fángjiān | My room is small.
教室 | noun | classroom | 老師在教室。 | | jiàoshì | The teacher is in the classroom.
廁所 | noun | toilet | 請問，廁所在哪裡？ | | cèsuǒ | Excuse me, where is the toilet?
附近 | noun | nearby | 附近有銀行嗎？ | | fùjìn | Is there a bank nearby?
樓 | noun | building; floor | 我住在三樓。 | | lóu | I live on the third floor.`,
u11: `
旁邊 | noun | next to, beside | 銀行在醫院旁邊。 | | pángbiān | The bank is next to the hospital.
左邊 | noun | left side | 學校在左邊。 | | zuǒbian | The school is on the left.
右邊 | noun | right side | 右邊是公園。 | | yòubian | On the right is the park.
中間 | noun | middle, between | 我坐在中間。 | | zhōngjiān | I sit in the middle.
外面 | noun | outside | 外面很冷。 | | wàimiàn | It is cold outside.
包 | noun | bag | 我的包很大。 | | bāo | My bag is big.
電腦 | noun | computer | 桌子上有電腦。 | | diànnǎo | There is a computer on the desk.`,
u12: `
公車 | noun | bus | 我坐公車去學校。 | | gōngchē | I go to school by bus.
車 | noun | car, vehicle | 這是我的車。 | | chē | This is my car.
機場 | noun | airport | 我去機場。 | | jīchǎng | I am going to the airport.
車站 | noun | station, stop | 車站在前面。 | | chēzhàn | The station is ahead.
走路 | verb | to walk | 我走路去上班。 | | zǒulù | I walk to work.
到 | verb | to arrive | 我們到了。 | | dào | We have arrived.
遠 | adjective | far | 學校很遠。 | | yuǎn | The school is far.`,
u13: `
春天 | noun | spring | 春天不冷也不熱。 | | chūntiān | Spring is neither cold nor hot.
夏天 | noun | summer | 夏天很熱。 | | xiàtiān | Summer is hot.
秋天 | noun | autumn | 我喜歡秋天。 | | qiūtiān | I like autumn.
冬天 | noun | winter | 冬天下雪。 | | dōngtiān | It snows in winter.
晴 | adjective | sunny, clear | 今天是晴天。 | | qíng | It is sunny today.
風 | noun | wind | 今天風很大。 | | fēng | It is very windy today.
度 | measure word | degree | 今天二十度。 | | dù | It is twenty degrees today.`,
u14: `
午飯 | noun | lunch | 我們一起吃午飯吧。 | | wǔfàn | Let's have lunch together.
晚飯 | noun | dinner | 晚飯吃什麼？ | | wǎnfàn | What's for dinner?
洗 | verb | to wash | 我洗衣服。 | | xǐ | I wash clothes.
忙 | adjective | busy | 我今天很忙。 | | máng | I am busy today.
累 | adjective | tired | 你累嗎？ | | lèi | Are you tired?
開始 | verb | to begin | 八點開始上課。 | | kāishǐ | Class begins at eight.
以後 | noun | after, later | 下班以後我回家。 | | yǐhòu | After work I go home.`,
u15: `
電視 | noun | television | 晚上我看電視。 | | diànshì | I watch TV in the evening.
唱歌 | verb | to sing | 她很喜歡唱歌。 | | chànggē | She loves singing.
跑步 | verb | to run, jog | 我每天早上跑步。 | | pǎobù | I run every morning.
游泳 | verb | to swim | 你會游泳嗎？ | | yóuyǒng | Can you swim?
足球 | noun | football | 他踢足球。 | | zúqiú | He plays football.
玩 | verb | to play, have fun | 我們去公園玩吧。 | | wán | Let's go and have fun in the park.
還 | adverb | also, as well | 我還喜歡唱歌。 | | hái | I also like singing.`,
u16: `
讀 | verb | to read (aloud) | 請讀一下。 | | dú | Please read it out.
字 | noun | character, word | 這個字很難。 | | zì | This character is hard.
難 | adjective | difficult | 漢語難嗎？ | | nán | Is Chinese difficult?
容易 | adjective | easy | 這個很容易。 | | róngyì | This is easy.
問 | verb | to ask | 我問老師。 | | wèn | I ask the teacher.
知道 | verb | to know (a fact) | 我不知道。 | | zhīdào | I don't know.
課 | noun | class, lesson | 今天有漢語課。 | | kè | There is a Chinese class today.`,
u17: `
打電話 | verb | to make a phone call | 我給你打電話。 | | dǎ diànhuà | I will call you.
高興 | adjective | happy, glad | 我很高興。 | | gāoxìng | I am very glad.
告訴 | verb | to tell | 請告訴我。 | | gàosu | Please tell me.
再 | adverb | again | 請再說一次。 | | zài | Please say it once more.
發 | verb | to send | 我給你發訊息。 | | fā | I'll send you a message.
訊息 | noun | message, information | 我收到了你的訊息。 | | xùnxí | I got your message.
一下 | phrase | a moment, a bit | 我看一下。 | | yíxià | Let me have a look.`,
u18: `
以前 | noun | before, in the past | 以前我住在北京。 | | yǐqián | I used to live in Beijing.
已經 | adverb | already | 我已經吃了。 | | yǐjīng | I have already eaten.
還沒 | phrase | not yet | 他還沒來。 | | hái méi | He has not come yet.
回來 | verb | to come back | 你什麼時候回來？ | | huílai | When will you come back?
出去 | verb | to go out | 我們出去吧。 | | chūqù | Let's go out.
找 | verb | to look for | 你找什麼？ | | zhǎo | What are you looking for?
件 | measure word | for clothes, matters | 一件衣服 | | jiàn | a piece of clothing`,
u19: `
菜單 | noun | menu | 請給我菜單。 | | càidān | The menu, please.
碗 | noun / measure word | bowl | 一碗米飯 | | wǎn | a bowl of rice
筷子 | noun | chopsticks | 你會用筷子嗎？ | | kuàizi | Can you use chopsticks?
用 | verb | to use | 我用手機結賬。 | | yòng | I pay with my phone.
雞肉 | noun | chicken (meat) | 我要雞肉。 | | jīròu | I'll have the chicken.
渴 | adjective | thirsty | 我很渴。 | | kě | I am very thirsty.
真 | adverb | really | 這個菜真好吃！ | | zhēn | This dish is really delicious!`
});

/* IF Lingo · Mandarin Chinese A1 extras: one listening lesson for every unit, and the level test (HSK 3.0 Level 1 style).
   Original IF Academy scripts, read by the device's Chinese voice; the script can be opened on the screen. */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var L = function (uid, title, intro, script, ex) { IFX.listening('zh-tw-a1', uid, { title: title, intro: intro, script: script, ex: ex }); };
  var an = '安娜', dw = '大衛', lm = '李明', ls = '老師';

  L('u0', 'Tones', 'The teacher says four words. Listen for the tones.', [
    f(ls, '媽媽。'), f(ls, '你好。'), f(ls, '我是老師。'), f(ls, '我不是學生。')],
    [K.mc('The first word is…', ['媽媽 māma', '馬 mǎ', '罵 mà'], 0), K.mc('How is 你好 said?', ['ní hǎo', 'nǐ hǎo with two low tones', 'nì hào'], 0), K.tf('The teacher says she is not a student.', true)]);
  L('u1', 'Good morning, teacher', 'A student arrives late.', [
    m(dw, '老師，早上好！'), f(ls, '早上好！'), m(dw, '對不起，老師。'), f(ls, '沒關係。請坐。'), m(dw, '謝謝！'), f(ls, '不客氣。')],
    [K.mc('What time of day is it?', ['morning', 'evening', 'night'], 0), K.mc('What does the teacher say to 對不起?', ['沒關係', '不客氣', '再見'], 0), K.tf('The teacher asks David to sit down.', true)]);
  L('u2', 'What is her name?', 'Two classmates talk about a new student.', [
    m(dw, '她是誰？'), f(an, '她是我同學。'), m(dw, '她叫什麼名字？'), f(an, '她叫王小紅。'), m(dw, '她是老師嗎？'), f(an, '不是，她是學生。')],
    [K.mc('What is the new student’s name?', ['王小紅', '安娜', '李明'], 0), K.tf('She is a teacher.', false), K.mc('Who is she to Anna?', ['a classmate', 'a sister', 'a teacher'], 0)]);
  L('u3', 'Where are you from?', 'Two people meet at a café.', [
    f(an, '你好！你是美國人嗎？'), m(dw, '不是，我是英國人。你呢？'), f(an, '我是哈薩克斯坦人。'), m(dw, '你會說漢語嗎？'), f(an, '會一點。')],
    [K.mc('Where is the man from?', ['the UK', 'the USA', 'China'], 0), K.mc('Where is the woman from?', ['Kazakhstan', 'Russia', 'China'], 0), K.tf('The woman speaks a little Chinese.', true)]);
  L('u4', 'My family', 'Li Ming talks about his family.', [
    m(lm, '我家有四個人：爸爸、媽媽、姐姐和我。'), m(lm, '我爸爸是醫生，我媽媽是老師。'), m(lm, '我姐姐二十五歲，她沒有孩子。'), m(lm, '我沒有弟弟，也沒有妹妹。')],
    [K.mc('How many people are in Li Ming’s family?', ['4', '5', '3'], 0), K.mc('What does his father do?', ['He is a doctor.', 'He is a teacher.', 'He is a student.'], 0), K.tf('Li Ming has a younger brother.', false)]);
  L('u5', 'How old?', 'A teacher asks a child some questions.', [
    f(ls, '小朋友，你幾歲？'), m('小明', '我七歲。'), f(ls, '你有哥哥嗎？'), m('小明', '有，我有兩個哥哥。一個十歲，一個十二歲。')],
    [K.mc('How old is the child?', ['7', '10', '12'], 0), K.mc('How many brothers does he have?', ['2', '1', '3'], 0), K.mc('How old is the oldest brother?', ['12', '10', '7'], 0)]);
  L('u6', 'When is your birthday?', 'Anna and David talk about birthdays.', [
    m(dw, '安娜，你的生日是幾月幾號？'), f(an, '六月十八號。你呢？'), m(dw, '我的生日是十二月五號，星期六。'), f(an, '那是明天！生日快樂！')],
    [K.mc('When is Anna’s birthday?', ['18 June', '8 June', '5 December'], 0), K.mc('What day is David’s birthday?', ['Saturday', 'Friday', 'Sunday'], 0), K.tf('David’s birthday is tomorrow.', true)]);
  L('u7', 'What time is the class?', 'Two classmates check the time.', [
    f(an, '現在幾點？'), m(dw, '現在八點二十分。'), f(an, '我們幾點上課？'), m(dw, '八點半。'), f(an, '好，我們走吧！')],
    [K.mc('What time is it now?', ['8:20', '8:30', '8:10'], 0), K.mc('When does the class start?', ['8:30', '8:20', '9:00'], 0), K.tf('They have ten minutes before class.', true)]);
  L('u8', 'In a café', 'A customer orders.', [
    f('服務員', '您好！您要什麼？'), m(dw, '我要一杯茶。'), f('服務員', '您想吃什麼？'), m(dw, '我想吃麵條。'), f('服務員', '好的。')],
    [K.mc('What does he drink?', ['tea', 'coffee', 'water'], 0), K.mc('What does he eat?', ['noodles', 'rice', 'bread'], 0), K.tf('He orders two cups of tea.', false)]);
  L('u9', 'How much?', 'Anna buys apples.', [
    f(an, '蘋果多少錢一斤？'), m('賣水果的', '六塊。'), f(an, '太貴了！五塊，好嗎？'), m('賣水果的', '好吧。你要幾斤？'), f(an, '兩斤。'), m('賣水果的', '一共十塊。')],
    [K.mc('How much are apples at first?', ['6 yuan a jin', '5 yuan a jin', '10 yuan a jin'], 0), K.mc('How much does Anna pay?', ['10 yuan', '12 yuan', '5 yuan'], 0), K.tf('Anna buys three jin.', false)]);
  L('u10', 'Where is the bank?', 'A tourist asks for directions.', [
    m(dw, '請問，銀行在哪裡？'), f('女人', '銀行在醫院前面。'), m(dw, '醫院在哪裡？'), f('女人', '在那裡，學校旁邊。'), m(dw, '謝謝！'), f('女人', '不客氣。')],
    [K.mc('What is David looking for?', ['the bank', 'the hospital', 'the school'], 0), K.mc('Where is the bank?', ['in front of the hospital', 'behind the school', 'next to the hotel'], 0), K.tf('The hospital is next to the school.', true)]);
  L('u11', 'Where is my phone?', 'Anna can’t find her phone.', [
    f(an, '媽媽，我的手機呢？'), f('媽媽', '桌子上有嗎？'), f(an, '沒有。桌子上只有書。'), f('媽媽', '你的包裡呢？'), f(an, '啊，在包裡！')],
    [K.mc('What is Anna looking for?', ['her phone', 'her keys', 'her book'], 0), K.mc('Where is it?', ['in her bag', 'on the table', 'under the chair'], 0), K.tf('There are books on the table.', true)]);
  L('u12', 'How do you go to work?', 'Two colleagues talk.', [
    m(lm, '你每天怎麼去上班？'), f(an, '我坐公車去。你呢？'), m(lm, '我開車去。'), f(an, '遠嗎？'), m(lm, '不遠，十分鐘。')],
    [K.mc('How does Anna go to work?', ['by bus', 'by car', 'on foot'], 0), K.mc('How does Li Ming go to work?', ['He drives.', 'by taxi', 'by train'], 0), K.mc('How long is Li Ming’s trip?', ['10 minutes', '1 hour', '30 minutes'], 0)]);
  L('u13', 'The weather report', 'Listen to tomorrow’s weather.', [
    f('天氣', '明天北京天氣很好，晴天，二十五度。'), f('天氣', '上海下雨，二十度。'), f('天氣', '哈爾濱很冷，零下十度，下雪。')],
    [K.mc('What is the weather in Beijing?', ['sunny, 25°', 'rainy, 20°', 'snowy, −10°'], 0), K.mc('Where will it rain?', ['Shanghai', 'Beijing', 'Harbin'], 0), K.tf('It will snow in Harbin.', true)]);
  L('u14', 'Anna’s day', 'Anna talks about her day.', [
    f(an, '我每天七點起床，七點半吃早飯。'), f(an, '八點半我去學校上課。'), f(an, '中午十二點我在學校吃午飯。'), f(an, '下午四點回家，晚上十點半睡覺。')],
    [K.mc('When does Anna get up?', ['7:00', '7:30', '8:30'], 0), K.mc('Where does she have lunch?', ['at school', 'at home', 'at a restaurant'], 0), K.tf('She goes to bed at eleven.', false)]);
  L('u15', 'At the weekend', 'Friends make a plan.', [
    m(dw, '你喜歡看電影嗎？'), f(an, '很喜歡！我也喜歡聽音樂。'), m(dw, '星期日我們一起去看電影吧。'), f(an, '好啊！幾點？'), m(dw, '下午三點。')],
    [K.mc('What will they do?', ['see a film', 'play basketball', 'listen to music'], 0), K.mc('When?', ['Sunday, 3 pm', 'Saturday, 3 pm', 'Sunday, 1 pm'], 0), K.tf('Anna also likes music.', true)]);
  L('u16', 'Can you swim?', 'Two friends talk about what they can do.', [
    f(an, '你會游泳嗎？'), m(dw, '會。你呢？'), f(an, '我不會。我會唱歌。'), m(dw, '明天你能來我家嗎？'), f(an, '對不起，明天我不能去，我很忙。')],
    [K.mc('Who can swim?', ['David', 'Anna', 'both'], 0), K.mc('What can Anna do?', ['sing', 'swim', 'drive'], 0), K.tf('Anna can go to David’s home tomorrow.', false)]);
  L('u17', 'A phone call', 'Li Ming calls Anna.', [
    m(lm, '喂，是安娜嗎？'), f(an, '是我。你是誰？'), m(lm, '我是李明。你的電話號碼是多少？我的手機裡沒有。'), f(an, '一三九，八七六五，四三二一。'), m(lm, '好，謝謝！我明天給你打電話。')],
    [K.mc('Who is calling?', ['Li Ming', 'David', 'the teacher'], 0), K.mc('What is Anna’s number?', ['139 8765 4321', '193 8765 4321', '139 5678 1234'], 0), K.tf('Li Ming will call again tomorrow.', true)]);
  L('u18', 'Last Sunday', 'Anna asks David about his Sunday.', [
    f(an, '你星期日做什麼了？'), m(dw, '我去商店買了一些東西。'), f(an, '你買了什麼？'), m(dw, '買了兩本書。下午我在家休息了。'), f(an, '你沒去看電影嗎？'), m(dw, '沒去。')],
    [K.mc('What did David buy?', ['two books', 'clothes', 'fruit'], 0), K.mc('What did he do in the afternoon?', ['rested at home', 'saw a film', 'played football'], 0), K.tf('David went to the cinema.', false)]);
  L('u19', 'At the restaurant', 'Two friends order dinner.', [
    f('服務員', '歡迎光臨！幾位？'), m(dw, '兩位。'), f('服務員', '你們要什麼？'), m(dw, '一個魚，一個雞肉，兩碗米飯。'), f(an, '還要一壺茶。'), f('服務員', '好的，請等一下。')],
    [K.mc('How many people?', ['2', '3', '4'], 0), K.mc('What do they drink?', ['tea', 'coffee', 'water'], 0), K.tf('They order two bowls of rice.', true)]);

  /* Level test: 30 questions, 25 minutes. The right answer moves between A, B and C. */
  var n = 0, T = function (q, right, w1, w2) { var o = [w1, w2]; o.splice(n++ % 3, 0, right); return { t: 'mc', q: q, o: o, a: o.indexOf(right) }; };
  var IDS = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19'];
  IFX.units('zh-tw-a1', [{ id: 't1', title: 'Mandarin Chinese A1 level test (Traditional)', topic: 'Level test', lessons: [{ id: 't', type: 'test', title: 'Mandarin Chinese A1 level test (HSK 3.0 Level 1)', mins: 25, ex: [
    T('“謝謝” means…', 'thank you', 'sorry', 'goodbye'), T('The polite “you” is…', '您', '你們', '他'), T('Which mark shows the falling 4th tone?', 'à', 'á', 'ā'),
    T('I am a student. = …', '我是學生。', '我學生。', '我是學生嗎。'), T('Are you Chinese? = 你是中國人 ___？', '嗎', '呢', '吧'), T('I don’t have a brother. = 我 ___ 哥哥。', '沒有', '不有', '不是'),
    T('“妹妹” is…', 'younger sister', 'older sister', 'younger brother'), T('two people = …', '兩個人', '二個人', '兩人個'), T('56 = …', '五十六', '六十五', '五六'),
    T('How old are you? (to an adult) = …', '你多大？', '你幾歲個？', '你多少？'), T('Monday = …', '星期一', '星期日', '一星期'), T('3:30 = …', '三點半', '半三點', '三半點'),
    T('I get up at 7. = …', '我七點起床。', '我起床七點。', '七點我起床了了。'), T('I would like tea. = 我 ___ 喝茶。', '想', '是', '在'), T('a cup of coffee = 一 ___ 咖啡', '杯', '本', '個個'),
    T('How much is it? = …', '多少錢？', '幾錢？', '什麼錢？'), T('Where is the hospital? = …', '醫院在哪裡？', '醫院是哪裡？', '哪裡醫院在？'), T('There is a book on the table. = …', '桌子上有一本書。', '一本書有桌子上。', '桌子有上書。'),
    T('I go to Astana by train. = …', '我坐火車去阿斯塔納。', '我去阿斯塔納坐火車。', '我火車坐去阿斯塔納。'), T('It is too cold! = …', '太冷了！', '很冷了！', '太冷！'), T('It is hot today. = …', '今天很熱。', '今天是熱。', '今天熱是。'),
    T('We all like music. = 我們 ___ 喜歡音樂。', '都', '也', '和'), T('I like it too. = …', '我也喜歡。', '我喜歡也。', '也我喜歡。'), T('I can swim (I learned). = 我 ___ 游泳。', '會', '能', '想'),
    T('I can speak a little Chinese. = …', '我會說一點漢語。', '我一點會說漢語。', '我會一點說漢語。'), T('I’ll call you. = …', '我給你打電話。', '我打電話你。', '我你給打電話。'), T('I’m fine, and you? = 我很好，你 ___？', '呢', '嗎', '吧'),
    T('I bought a book yesterday. = …', '我昨天買了一本書。', '我昨天買一本書了了。', '我買了昨天一本書。'), T('I didn’t go. = …', '我沒去。', '我不去了。', '我沒去了。'), T('“好吃” means…', 'delicious', 'hungry', 'expensive')] }] }]);
  IFX.order('zh-tw-a1', IDS.concat(['t1']));
})();
