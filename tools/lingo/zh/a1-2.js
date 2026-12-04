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
