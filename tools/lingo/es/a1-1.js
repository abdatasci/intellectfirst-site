/* IF Lingo · Spanish A1 (CEFR A1, Instituto Cervantes Plan Curricular): an original IF Academy course for people who speak English.
   Source for both versions: tools/lingo/build-es.py writes app/courses/lingo-es-a1.js (Spain, es-ES) and
   app/courses/lingo-es-la-a1.js (Latin America, es-MX). {{Spain|Latin America}} marks the places where they differ.
   Word lines: word | part of speech | meaning in English | example | (empty) | how to say it | the example in English.
   Capital letters in "how to say it" show the stressed syllable. */
IFX.course({
  id: 'es-a1', track: 'lang', lang: '{{es-ES|es-MX}}', level: 'A1', next: 'A2', icon: '{{🇪🇸|🌎}}',
  title: 'Spanish A1{{ · Spain| · Latin America}}', sub: '{{Español de España|Español de América Latina}} · CEFR A1',
  blurb: 'Sounds and spelling, then greetings, family, numbers, time, food, shopping, the city, your home, transport and your day: 400 words, 20 grammar points, listening in every unit and a level test, explained in English. {{The Spanish of Spain: vosotros, coche, móvil, euros.|The Spanish of Latin America: ustedes, carro, celular, pesos.}}',
  units: []
});
(function () {
  var k = IFX.k;
  IFX.make('es-a1', [
    { id: 'u0', t: 'Los sonidos · Sounds and spelling', topic: 'Sounds',
      v: ['Words you already know', `
hotel | noun (m) | hotel | El hotel es bonito. | | o-TEL | The hotel is nice.
taxi | noun (m) | taxi | ¿Es un taxi? | | TAK-see | Is it a taxi?
café | noun (m) | coffee; café | Un café, por favor. | | ka-FE | A coffee, please.
hospital | noun (m) | hospital | El hospital está aquí. | | os-pee-TAL | The hospital is here.
chocolate | noun (m) | chocolate | Me gusta el chocolate. | | cho-ko-LA-te | I like chocolate.
teléfono | noun (m) | telephone | ¿Dónde está el teléfono? | | te-LE-fo-no | Where is the phone?
música | noun (f) | music | La música es buena. | | MOO-see-ka | The music is good.
familia | noun (f) | family | Es mi familia. | | fa-MEE-lya | It is my family.`],
      g: ['How Spanish sounds', '<p>Spanish is read <b>as it is written</b>. Learn these sounds and you can read any word.</p><table><tr><th>Letter</th><th>Sound</th><th>Example</th></tr><tr><td>a e i o u</td><td>always short and clear: “ah, eh, ee, oh, oo”</td><td>casa, mesa</td></tr><tr><td><b>h</b></td><td>silent</td><td><b>h</b>otel = “otel”</td></tr><tr><td><b>j</b>, g before e/i</td><td>a strong “h” from the throat</td><td><b>j</b>ueves, <b>g</b>ente</td></tr><tr><td><b>ll</b>, y</td><td>like “y” in “yes”</td><td>ca<b>ll</b>e, <b>y</b>o</td></tr><tr><td><b>ñ</b></td><td>“ny” as in “canyon”</td><td>espa<b>ñ</b>a</td></tr><tr><td><b>rr</b>, r at the start</td><td>rolled r</td><td>pe<b>rr</b>o, <b>r</b>ío</td></tr><tr><td><b>v</b></td><td>like b</td><td><b>v</b>ino = “bino”</td></tr><tr><td><b>z</b>, c before e/i</td><td>{{“th” as in “think” (Spain)|“s” (all of Latin America)}}</td><td><b>z</b>apato, <b>c</b>inco</td></tr></table><p><b>Stress:</b> words ending in a vowel, n or s are stressed on the second-last syllable (CA-sa); others on the last (ho-TEL). An accent mark shows a different stress: te<b>lé</b>fono, ca<b>fé</b>.</p>', [
        k.mc('In Spanish, the letter h is…', ['silent', 'like English h', 'like j'], 0),
        k.mc('How do you say ñ?', ['ny, as in canyon', 'n', 'nn'], 0),
        k.mc('Where is the stress in “casa”?', ['CA-sa', 'ca-SA', 'both'], 0),
        k.mc('The accent in “café” shows…', ['the stress is on -fé', 'a long vowel', 'a question'], 0),
        k.tf('The letter v sounds like b.', true),
        k.ord('Un café por favor')]],
      r: ['In the city', '— ¿Es un hotel?\n\n— No, es un hospital. El hotel está allí.\n\n— ¿Y el café?\n\n— El café está aquí, al lado del hotel.\n\n— ¡Gracias!\n\n(allí = there · aquí = here · al lado del = next to the · gracias = thank you)', [
        k.mc('What is the first building?', ['a hospital', 'a hotel', 'a café'], 0), k.mc('Where is the café?', ['next to the hotel', 'next to the hospital', 'there'], 0), k.tf('The hotel is “allí” (there).', true)]] },

    { id: 'u1', t: '¡Hola! · Hello!', topic: 'Greetings',
      v: ['Hello, please, thank you', `
hola | greeting | hello, hi | ¡Hola, Ana! | | O-la | Hi, Ana!
buenos días | greeting | good morning | Buenos días, señor. | | BWE-nos DEE-as | Good morning, sir.
buenas tardes | greeting | good afternoon | Buenas tardes, profesora. | | BWE-nas TAR-des | Good afternoon, teacher.
buenas noches | greeting | good evening, good night | Buenas noches, mamá. | | BWE-nas NO-ches | Good night, Mum.
adiós | greeting | goodbye | Adiós, hasta mañana. | | a-DYOS | Goodbye, see you tomorrow.
gracias | word | thank you | Muchas gracias. | | {{GRA-thyas|GRA-syas}} | Thank you very much.
por favor | phrase | please | Un té, por favor. | | por fa-VOR | A tea, please.
de nada | phrase | you're welcome | —Gracias. —De nada. | | de NA-da | —Thank you. —You're welcome.`],
      g: ['tú and usted: two kinds of “you”', '<p>Spanish has a friendly <b>tú</b> (family, friends, children, people your age) and a polite <b>usted</b> (older people, customers, officials).</p><ul><li>¿Cómo <b>estás</b>? (tú) — How are you?</li><li>¿Cómo <b>está</b> usted? — How are you? (polite)</li></ul><p>For more than one person: {{<b>vosotros</b> (friendly, only in Spain) and <b>ustedes</b> (polite).|<b>ustedes</b>, friendly and polite: in Latin America there is no vosotros.}}</p><p>Answers: <b>Bien, gracias. ¿Y tú?</b> · <b>Muy bien.</b> · <b>Regular.</b> (so-so)</p><p>Questions and exclamations have an upside-down mark at the start: <b>¿</b>…? <b>¡</b>…!</p>', [
        k.mc('You meet your friend’s grandfather. How are you? = …', ['¿Cómo está usted?', '¿Cómo estás?', '¡Hola, tú!'], 0),
        k.mc('It is 9 pm. You say…', ['Buenas noches.', 'Buenos días.', 'Buenas tardes.'], 0),
        k.mc('—Gracias. —…', ['De nada.', 'Por favor.', 'Adiós.'], 0),
        k.mc('“You” to two friends {{in Spain|in Latin America}} = …', ['{{vosotros|ustedes}}', 'usted', 'tú'], 0),
        k.tf('A Spanish question begins with ¿.', true),
        k.ord('Bien gracias y tú')]],
      r: ['At the language school', '— ¡Buenos días! ¿Cómo está usted?\n\n— Muy bien, gracias. ¿Y usted?\n\n— Bien, gracias. ¿Usted es la profesora?\n\n— Sí, soy la profesora de español. ¡Bienvenido!\n\n— ¡Gracias!\n\n(sí = yes · soy = I am · la profesora = the teacher (a woman) · bienvenido = welcome)', [
        k.mc('What time of day is it?', ['morning', 'afternoon', 'night'], 0), k.mc('Who is the woman?', ['the Spanish teacher', 'a student', 'a doctor'], 0), k.tf('They use the polite “usted”.', true)]] },

    { id: 'u2', t: '¿Cómo te llamas? · What’s your name?', topic: 'Names',
      v: ['Names and people', `
llamarse | verb | to be called | Me llamo Carlos. | | lya-MAR-se | My name is Carlos.
nombre | noun (m) | name | ¿Cuál es tu nombre? | | NOM-bre | What is your name?
apellido | noun (m) | surname | Mi apellido es López. | | a-pe-LYEE-do | My surname is López.
yo | pronoun | I | Yo soy Ana. | | yo | I am Ana.
él | pronoun | he | Él es mi amigo. | | el | He is my friend.
ella | pronoun | she | Ella se llama Lucía. | | E-lya | Her name is Lucía.
estudiante | noun (m/f) | student | Soy estudiante. | | es-too-DYAN-te | I am a student.
profesor / profesora | noun | teacher | Ella es profesora. | | pro-fe-SOR / pro-fe-SO-ra | She is a teacher.`],
      g: ['ser (to be) and llamarse', '<p><b>ser</b> = to be (who you are, your job, where you are from):</p><table><tr><td>yo <b>soy</b></td><td>nosotros <b>somos</b></td></tr><tr><td>tú <b>eres</b></td><td>{{vosotros <b>sois</b>|ustedes <b>son</b>}}</td></tr><tr><td>él / ella / usted <b>es</b></td><td>ellos / ellas {{/ ustedes |}}<b>son</b></td></tr></table><p>You usually drop yo, tú…: the verb shows the person. <b>Soy</b> profesor. I am a teacher. (Jobs take no “a”.)</p><p><b>llamarse</b>: <b>me llamo</b> · <b>te llamas</b> · <b>se llama</b>. ¿Cómo <b>te llamas</b>? — <b>Me llamo</b> Ana.</p><p>Negative: <b>no</b> before the verb: <b>No soy</b> profesor.</p>', [
        k.mc('What’s your name? (tú) = …', ['¿Cómo te llamas?', '¿Cómo se llama?', '¿Cómo me llamo?'], 0),
        k.mc('Nosotros ___ estudiantes.', ['somos', 'son', 'soy'], 0),
        k.mc('I am a doctor. = …', ['Soy médico.', 'Soy un médico.', 'Es médico.'], 0),
        k.mc('She is not a teacher. = …', ['No es profesora.', 'Es no profesora.', 'No soy profesora.'], 0),
        k.tf('“Me llamo Ana” means “My name is Ana”.', true),
        k.ord('Ella se llama Lucía')]],
      r: ['A new classmate', '— Hola, me llamo Lucía. ¿Y tú, cómo te llamas?\n\n— Hola, Lucía. Me llamo Carlos. ¿Eres profesora?\n\n— No, no soy profesora. Soy estudiante, como tú.\n\n— ¿Y él? ¿Quién es?\n\n— Es el profesor. Se llama Javier.\n\n(como tú = like you · ¿quién? = who?)', [
        k.mc('What is the man’s name?', ['Carlos', 'Javier', 'Lucía'], 0), k.tf('Lucía is a teacher.', false), k.mc('Who is Javier?', ['the teacher', 'a student', 'Carlos’s brother'], 0)]] },

    { id: 'u3', t: '¿De dónde eres? · Where are you from?', topic: 'Countries',
      v: ['Countries and languages', `
país | noun (m) | country | ¿De qué país eres? | | pa-EES | What country are you from?
España | noun (f) | Spain | Soy de España. | | es-PA-nya | I am from Spain.
México | noun (m) | Mexico | Ella es de México. | | ME-hee-ko | She is from Mexico.
Kazajistán | noun (m) | Kazakhstan | Soy de Kazajistán. | | ka-tha-hees-TAN | I am from Kazakhstan.
Rusia | noun (f) | Russia | Él vive en Rusia. | | ROO-sya | He lives in Russia.
español / española | adjective | Spanish | Soy español. | | es-pa-NYOL / es-pa-NYO-la | I am Spanish.
inglés | noun / adjective | English | Hablo inglés. | | een-GLES | I speak English.
hablar | verb | to speak | ¿Hablas español? | | a-BLAR | Do you speak Spanish?`],
      g: ['ser de; nationalities have a masculine and a feminine form', '<p><b>ser de</b> + country = to be from: <b>Soy de</b> Kazajistán. ¿<b>De dónde eres</b>? Where are you from?</p><p>Nationality words change for a woman:</p><table><tr><th>man</th><th>woman</th></tr><tr><td>español</td><td>español<b>a</b></td></tr><tr><td>ruso</td><td>rus<b>a</b></td></tr><tr><td>mexicano</td><td>mexican<b>a</b></td></tr><tr><td>inglés</td><td>ingles<b>a</b></td></tr><tr><td>kazajo</td><td>kazaj<b>a</b></td></tr><tr><td>estadounidense</td><td>estadounidense (no change)</td></tr></table><p>Nationalities and languages are written with a <b>small letter</b>: Soy ruso. Hablo español.</p><p><b>hablar</b> (to speak): habl<b>o</b>, habl<b>as</b>, habl<b>a</b>, habl<b>amos</b>, {{habl<b>áis</b>, |}}habl<b>an</b>.</p>', [
        k.mc('Anna is from Russia. She is… = Es ___.', ['rusa', 'ruso', 'Rusa'], 0),
        k.mc('Where are you from? = ¿De dónde ___?', ['eres', 'es', 'soy'], 0),
        k.mc('I speak English. = …', ['Hablo inglés.', 'Hablo Inglés.', 'Hablas inglés.'], 0),
        k.mc('Carlos is Mexican. = Carlos es ___.', ['mexicano', 'mexicana', 'México'], 0),
        k.tf('In Spanish, “español” (the language) starts with a small letter.', true),
        k.ord('Soy de Kazajistán')]],
      r: ['At a party', '— Hola, ¿de dónde eres?\n\n— Soy de Kazajistán, de Kostanái. ¿Y tú?\n\n— Yo soy {{española, de Madrid|mexicana, de Guadalajara}}. ¿Hablas español?\n\n— Sí, un poco. También hablo ruso, kazajo e inglés.\n\n— ¡Muy bien!\n\n(un poco = a little · también = also · e = and, before i-)', [
        k.mc('Where is the first speaker from?', ['Kazakhstan', 'Spain', 'Mexico'], 0), k.mc('Where is the woman from?', ['{{Madrid, Spain|Guadalajara, Mexico}}', 'Kostanay', 'England'], 0), k.mc('How many languages does the man speak?', ['four', 'two', 'one'], 0)]] },

    { id: 'u4', t: 'Mi familia · My family', topic: 'Family',
      v: ['Family', `
padre | noun (m) | father | Mi padre es médico. | | PA-dre | My father is a doctor.
madre | noun (f) | mother | Mi madre se llama Elena. | | MA-dre | My mother's name is Elena.
hermano | noun (m) | brother | Tengo un hermano. | | er-MA-no | I have a brother.
hermana | noun (f) | sister | Mi hermana es estudiante. | | er-MA-na | My sister is a student.
hijo / hija | noun | son / daughter | Tienen dos hijos. | | EE-ho / EE-ha | They have two children.
abuelo / abuela | noun | grandfather / grandmother | Mi abuela vive en Almaty. | | a-BWE-lo / a-BWE-la | My grandmother lives in Almaty.
tener | verb | to have | ¿Tienes hermanos? | | te-NER | Do you have brothers and sisters?
mi | possessive | my | Es mi familia. | | mee | It is my family.`],
      g: ['tener; mi, tu, su; a noun is masculine or feminine', '<p>Every noun is <b>masculine</b> (often -o: el hermano) or <b>feminine</b> (often -a: la hermana). <b>el</b> / <b>la</b> = the · <b>un</b> / <b>una</b> = a. Plural: + <b>-s</b> (hermanos), or <b>-es</b> after a consonant (profesores).</p><p><b>hermanos</b> = brothers, or brothers and sisters. <b>padres</b> = parents. <b>hijos</b> = children.</p><p><b>tener</b> (to have): <b>tengo</b>, <b>tienes</b>, <b>tiene</b>, tenemos, {{tenéis, |}}tienen.</p><p><b>mi</b> my · <b>tu</b> your · <b>su</b> his, her, your (usted), their. Plural: <b>mis</b> hermanos, <b>tus</b> padres.</p>', [
        k.mc('I have two sisters. = ___ dos hermanas.', ['Tengo', 'Tiene', 'Soy'], 0),
        k.mc('my parents = …', ['mis padres', 'mi padres', 'mis padre'], 0),
        k.mc('___ hermana (the)', ['la', 'el', 'los'], 0),
        k.mc('Do you have children? = ¿___ hijos?', ['Tienes', 'Tengo', 'Eres'], 0),
        k.tf('“hermanos” can mean “brothers and sisters”.', true),
        k.ord('Mi abuela tiene cinco nietos')]],
      r: ['A family photo', 'Me llamo Lucía. En la foto está mi familia. Mi padre se llama Jorge y es profesor. Mi madre, Elena, es médica. Tengo un hermano, Pablo. Tiene veinte años y es estudiante. No tengo hermanas. Mis abuelos viven en {{Sevilla|Monterrey}}. ¡Tengo una familia muy simpática!\n\n(la foto = the photo · viven = they live · simpática = nice, friendly)', [
        k.mc('What does Lucía’s mother do?', ['She is a doctor.', 'She is a teacher.', 'She is a student.'], 0), k.tf('Lucía has a sister.', false), k.mc('Where do her grandparents live?', ['{{in Seville|in Monterrey}}', 'with Lucía', 'in Madrid'], 0)]] },

    { id: 'u5', t: 'Los números · Numbers and age', topic: 'Numbers',
      v: ['Numbers', `
uno | number | one | Tengo un hermano. | | OO-no | I have one brother.
dos | number | two | Dos cafés, por favor. | | dos | Two coffees, please.
tres | number | three | Son las tres. | | tres | It's three o'clock.
diez | number | ten | Diez {{euros|pesos}}. | | dyeth | Ten {{euros|pesos}}.
veinte | number | twenty | Tengo veinte años. | | BEYN-te | I am twenty.
cien | number | a hundred | Cien {{euros|pesos}}. | | {{thyen|syen}} | A hundred {{euros|pesos}}.
año | noun (m) | year | ¿Cuántos años tienes? | | A-nyo | How old are you?
cuántos / cuántas | question word | how many | ¿Cuántos hermanos tienes? | | KWAN-tos / KWAN-tas | How many brothers and sisters do you have?`],
      g: ['Numbers 0–100; tener … años; hay', '<p>0 cero · 1 uno · 2 dos · 3 tres · 4 cuatro · 5 cinco · 6 seis · 7 siete · 8 ocho · 9 nueve · 10 diez · 11 once · 12 doce · 13 trece · 14 catorce · 15 quince · 16 dieciséis · 20 veinte · 21 veintiuno · 30 treinta · 31 treinta <b>y</b> uno · 40 cuarenta · 50 cincuenta · 60 sesenta · 70 setenta · 80 ochenta · 90 noventa · 100 cien</p><p>From 31, use <b>y</b>: 45 = cuarenta <b>y</b> cinco. Before a noun, uno → <b>un</b> / <b>una</b>: un año, una hermana.</p><p><b>Age uses tener</b>: <b>Tengo</b> 25 <b>años</b>. (not “soy 25”) ¿Cuántos años tienes?</p><p><b>hay</b> = there is / there are (never changes): <b>Hay</b> tres estudiantes.</p>', [
        k.mc('45 = …', ['cuarenta y cinco', 'cuatro y cinco', 'cincuenta y cuatro'], 0),
        k.mc('I am 30. = …', ['Tengo treinta años.', 'Soy treinta años.', 'Tengo treinta.'], 0),
        k.mc('There are two cafés. = ___ dos cafés.', ['Hay', 'Son', 'Tiene'], 0),
        k.mc('How many sisters? = ¿___ hermanas?', ['Cuántas', 'Cuántos', 'Cuál'], 0),
        k.tf('“quince” is 15.', true),
        k.ord('Cuántos años tienes')]],
      r: ['At the doctor', '— Buenos días. ¿Cómo se llama usted?\n\n— Me llamo Marta Ruiz.\n\n— ¿Cuántos años tiene?\n\n— Tengo treinta y ocho años.\n\n— ¿Tiene hijos?\n\n— Sí, tengo dos: una hija de doce años y un hijo de nueve.\n\n— ¿Y su número de teléfono?\n\n— Es el seis, cuarenta y cinco, veinte, treinta y uno, diecisiete.', [
        k.mc('How old is Marta?', ['38', '28', '48'], 0), k.mc('How old is her daughter?', ['12', '9', '2'], 0), k.tf('Marta has three children.', false)]] },

    { id: 'u6', t: 'Días y fechas · Days and dates', topic: 'Dates',
      v: ['Days and dates', `
hoy | adverb | today | Hoy es lunes. | | oy | Today is Monday.
mañana | adverb | tomorrow | Hasta mañana. | | ma-NYA-na | See you tomorrow.
ayer | adverb | yesterday | Ayer fue domingo. | | a-YER | Yesterday was Sunday.
lunes | noun (m) | Monday | El lunes trabajo. | | LOO-nes | On Monday I work.
semana | noun (f) | week | La semana tiene siete días. | | se-MA-na | A week has seven days.
mes | noun (m) | month | Diciembre es mi mes favorito. | | mes | December is my favourite month.
cumpleaños | noun (m) | birthday | ¡Feliz cumpleaños! | | koom-ple-A-nyos | Happy birthday!
fecha | noun (f) | date | ¿Qué fecha es hoy? | | FE-cha | What is the date today?`],
      g: ['Days, months and dates', '<p>Days: lunes · martes · miércoles · jueves · viernes · sábado · domingo. Months: enero, febrero, marzo, abril, mayo, junio, julio, agosto, septiembre, octubre, noviembre, diciembre. Both are written with a <b>small letter</b>.</p><p><b>Date:</b> <b>el</b> + number + <b>de</b> + month: <b>el 4 de diciembre</b>. The 1st is <b>el uno</b> (or el primero) de enero.</p><p><b>On Monday</b> = <b>el lunes</b> (no word for “on”). <b>On Mondays</b> = <b>los lunes</b>.</p><p>¿Qué día es hoy? — Hoy es viernes. · ¿Cuándo es tu cumpleaños? — <b>Es el</b> 10 de mayo.</p>', [
        k.mc('4 December = …', ['el cuatro de diciembre', 'el diciembre cuatro', 'cuatro diciembre'], 0),
        k.mc('On Saturday I rest. = ___ sábado descanso.', ['El', 'En', 'A'], 0),
        k.mc('Thursday = …', ['jueves', 'martes', 'miércoles'], 0),
        k.mc('When is your birthday? = ¿___ es tu cumpleaños?', ['Cuándo', 'Qué', 'Cuántos'], 0),
        k.tf('Months are written with a capital letter in Spanish.', false),
        k.ord('Mi cumpleaños es el diez de mayo')]],
      r: ['A busy week', 'Hola, soy Carlos. Esta semana es muy importante. El lunes tengo un examen de inglés. El miércoles es el cumpleaños de mi madre. El viernes, 12 de diciembre, hay una fiesta en la escuela. Y el domingo... ¡descanso!\n\n(un examen = an exam · una fiesta = a party · la escuela = the school · descanso = I rest)', [
        k.mc('What does Carlos have on Monday?', ['an English exam', 'a party', 'his birthday'], 0), k.mc('Whose birthday is on Wednesday?', ['his mother’s', 'Carlos’s', 'his teacher’s'], 0), k.tf('The party is on 12 December.', true)]] },

    { id: 'u7', t: '¿Qué hora es? · What time is it?', topic: 'Time',
      v: ['Time', `
hora | noun (f) | hour; time | ¿Qué hora es? | | O-ra | What time is it?
media | adjective | half | Son las dos y media. | | ME-dya | It's half past two.
cuarto | noun (m) | quarter | Son las tres y cuarto. | | KWAR-to | It's quarter past three.
la mañana | noun (f) | the morning | Trabajo por la mañana. | | ma-NYA-na | I work in the morning.
la tarde | noun (f) | the afternoon, early evening | Estudio por la tarde. | | TAR-de | I study in the afternoon.
la noche | noun (f) | the night, evening | Leo por la noche. | | NO-che | I read in the evening.
temprano | adverb | early | Me levanto temprano. | | tem-PRA-no | I get up early.
tarde | adverb | late | ¡Es tarde! | | TAR-de | It's late!`],
      g: ['Telling the time', '<p>¿Qué hora es? — <b>Es la una.</b> (1:00) · <b>Son las</b> dos. (2:00) · Son las tres <b>y cuarto</b>. (3:15) · Son las cuatro <b>y media</b>. (4:30) · Son las cinco <b>menos cuarto</b>. (4:45) · Son las seis <b>y diez</b>. (6:10)</p><p>At a time = <b>a la</b> una / <b>a las</b> ocho: La clase es <b>a las</b> ocho.</p><p>Part of the day: <b>de la mañana</b> (am) · <b>de la tarde</b> (pm, until about 8) · <b>de la noche</b>. Las diez <b>de la noche</b> = 10 pm.</p><p>In general: <b>por la mañana</b> = in the morning.</p>', [
        k.mc('It is 1:00. = …', ['Es la una.', 'Son las una.', 'Es las una.'], 0),
        k.mc('7:30 = Son las siete y ___.', ['media', 'cuarto', 'medio'], 0),
        k.mc('The film is at nine. = La película es ___ nueve.', ['a las', 'en las', 'son las'], 0),
        k.mc('5:45 = Son las seis ___ cuarto.', ['menos', 'y', 'de'], 0),
        k.tf('“por la mañana” means “in the morning”.', true),
        k.ord('La clase es a las ocho')]],
      r: ['Making a plan', '— Lucía, ¿a qué hora es la clase de yoga?\n\n— A las siete y media de la tarde.\n\n— ¿Y a qué hora termina?\n\n— A las nueve menos cuarto.\n\n— Uf, es tarde. Mañana trabajo a las siete de la mañana.\n\n— Entonces, ¿vamos el sábado por la mañana?\n\n(termina = it ends · entonces = so, then · ¿vamos? = shall we go?)', [
        k.mc('When does the yoga class start?', ['7:30 pm', '7:00 am', '8:45 pm'], 0), k.mc('When does it end?', ['8:45', '9:15', '9:00'], 0), k.mc('Why is the time a problem?', ['He starts work early.', 'He has no money.', 'He does not like yoga.'], 0)]] },

    { id: 'u8', t: 'Comer y beber · Food and drink', topic: 'Food',
      v: ['Food and drink', `
agua | noun (f) | water | Un vaso de agua, por favor. | | A-gwa | A glass of water, please.
té | noun (m) | tea | Bebo té por la mañana. | | te | I drink tea in the morning.
pan | noun (m) | bread | Compro pan. | | pan | I buy bread.
{{zumo|jugo}} | noun (m) | juice | Un {{zumo|jugo}} de naranja. | | {{THOO-mo|HOO-go}} | An orange juice.
comer | verb | to eat; {{to have lunch|to eat (a meal)}} | ¿Qué comes? | | ko-MER | What are you eating?
beber | verb | to drink | No bebo café. | | be-BER | I don't drink coffee.
querer | verb | to want | Quiero un té. | | ke-RER | I want a tea.
{{bocadillo|sándwich}} | noun (m) | sandwich | Quiero un {{bocadillo|sándwich}} de queso. | | {{bo-ka-DEE-lyo|SAN-weech}} | I want a cheese sandwich.`],
      g: ['Verbs ending in -er; quiero / quisiera', '<p>Regular <b>-er</b> verbs (comer, beber, leer): com<b>o</b>, com<b>es</b>, com<b>e</b>, com<b>emos</b>, {{com<b>éis</b>, |}}com<b>en</b>.</p><p><b>querer</b> (to want) changes e → ie: <b>quiero</b>, <b>quieres</b>, <b>quiere</b>, queremos, {{queréis, |}}<b>quieren</b>.</p><ul><li><b>Quiero</b> un café. I want a coffee.</li><li><b>Quiero</b> comer. I want to eat.</li><li><b>Quisiera</b> un té. I would like a tea. (very polite)</li></ul><p>In a café: ¿Qué <b>quieres</b>? / ¿Qué <b>desea</b>? (to a customer) — <b>Para mí</b>, un agua. For me, a water.</p>', [
        k.mc('We eat at two. = ___ a las dos.', ['Comemos', 'Comen', 'Como'], 0),
        k.mc('I want a tea. = ___ un té.', ['Quiero', 'Quiere', 'Querer'], 0),
        k.mc('She does not drink coffee. = No ___ café.', ['bebe', 'bebo', 'beben'], 0),
        k.mc('The most polite way: ___ un agua, por favor.', ['Quisiera', 'Quiero', 'Quieres'], 0),
        k.tf('“¿Qué desea?” is what a waiter says to a customer.', true),
        k.ord('Para mí un café con leche')]],
      r: ['In a café', '— Buenos días. ¿Qué desean?\n\n— Para mí, un café con leche y un {{bocadillo|sándwich}} de jamón.\n\n— ¿Y para usted?\n\n— Un {{zumo|jugo}} de naranja, por favor. No quiero comer nada.\n\n— Muy bien. ¿Algo más?\n\n— No, gracias.\n\n(con leche = with milk · jamón = ham · nada = nothing · ¿algo más? = anything else?)', [
        k.mc('What does the first customer drink?', ['white coffee', 'tea', 'orange juice'], 0), k.mc('What does the second customer order?', ['orange juice', 'a ham sandwich', 'water'], 0), k.tf('The second customer is very hungry.', false)]] },

    { id: 'u9', t: 'De compras · Shopping', topic: 'Shopping',
      v: ['Shopping', `
comprar | verb | to buy | Quiero comprar una camiseta. | | kom-PRAR | I want to buy a T-shirt.
tienda | noun (f) | shop | La tienda está cerrada. | | TYEN-da | The shop is closed.
costar | verb | to cost | ¿Cuánto cuesta? | | kos-TAR | How much is it?
{{euro|peso}} | noun (m) | {{euro|peso}} | Cuesta diez {{euros|pesos}}. | | {{E-oo-ro|PE-so}} | It costs ten {{euros|pesos}}.
caro / cara | adjective | expensive | Es muy caro. | | KA-ro / KA-ra | It's very expensive.
barato / barata | adjective | cheap | Esta camiseta es barata. | | ba-RA-to / ba-RA-ta | This T-shirt is cheap.
este / esta | demonstrative | this | ¿Cuánto cuesta este libro? | | ES-te / ES-ta | How much is this book?
ese / esa | demonstrative | that | Quiero esa chaqueta. | | E-se / E-sa | I want that jacket.`],
      g: ['Verbs ending in -ar; este / ese; ¿cuánto cuesta?', '<p>Regular <b>-ar</b> verbs (comprar, hablar, trabajar): compr<b>o</b>, compr<b>as</b>, compr<b>a</b>, compr<b>amos</b>, {{compr<b>áis</b>, |}}compr<b>an</b>.</p><p><b>este</b> libro (this, near me) · <b>ese</b> libro (that, near you). Feminine: <b>esta</b> / <b>esa</b> camiseta. Plural: <b>estos</b> / <b>estas</b>, <b>esos</b> / <b>esas</b>.</p><p>Price: ¿Cuánto <b>cuesta</b> este libro? (one) · ¿Cuánto <b>cuestan</b> estos zapatos? (more than one). Adjectives agree: un libro car<b>o</b>, una camiseta car<b>a</b>, unos zapatos car<b>os</b>.</p>', [
        k.mc('How much are these shoes? = ¿Cuánto ___ estos zapatos?', ['cuestan', 'cuesta', 'cuestas'], 0),
        k.mc('this jacket = ___ chaqueta', ['esta', 'este', 'estos'], 0),
        k.mc('We buy bread. = ___ pan.', ['Compramos', 'Compran', 'Compro'], 0),
        k.mc('The T-shirt is cheap. = La camiseta es ___.', ['barata', 'barato', 'baratos'], 0),
        k.tf('“ese” means “that”.', true),
        k.ord('Cuánto cuesta esta camiseta')]],
      r: ['In a clothes shop', '— Hola, ¿cuánto cuesta esta camiseta?\n\n— Cuesta {{quince euros|doscientos pesos}}.\n\n— ¿Y esa chaqueta negra?\n\n— Esa cuesta {{cincuenta euros|novecientos pesos}}.\n\n— Es un poco cara. Quiero la camiseta, por favor.\n\n— Muy bien. ¿{{Paga con tarjeta|Va a pagar con tarjeta}}?\n\n— Sí, con tarjeta.\n\n(negra = black · un poco = a little · con tarjeta = by card)', [
        k.mc('How much is the T-shirt?', ['{{15 euros|200 pesos}}', '{{50 euros|900 pesos}}', '{{5 euros|100 pesos}}'], 0), k.mc('What does the customer buy?', ['the T-shirt', 'the jacket', 'both'], 0), k.tf('The customer pays in cash.', false)]] }
  ]);
})();
