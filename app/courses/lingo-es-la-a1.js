/* Built by tools/lingo/build-es.py from tools/lingo/es/ — edit the source there. */
/* IF Lingo · Spanish A1 (CEFR A1, Instituto Cervantes Plan Curricular): an original IF Academy course for people who speak English.
   Source for both versions: tools/lingo/build-es.py writes app/courses/lingo-es-a1.js (Spain, es-ES) and
   app/courses/lingo-es-la-a1.js (Latin America, es-MX). Latin America marks the places where they differ.
   Word lines: word | part of speech | meaning in English | example | (empty) | how to say it | the example in English.
   Capital letters in "how to say it" show the stressed syllable. */
IFX.course({
  id: 'es-la-a1', track: 'lang', lang: 'es-MX', level: 'A1', next: 'A2', icon: '🌎',
  title: 'Spanish A1 · Latin America', sub: 'Español de América Latina · CEFR A1',
  blurb: 'Sounds and spelling, then greetings, family, numbers, time, food, shopping, the city, your home, transport and your day: 400 words, 20 grammar points, listening in every unit and a level test, explained in English. The Spanish of Latin America: ustedes, carro, celular, pesos.',
  units: []
});
(function () {
  var k = IFX.k;
  IFX.make('es-la-a1', [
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
      g: ['How Spanish sounds', '<p>Spanish is read <b>as it is written</b>. Learn these sounds and you can read any word.</p><table><tr><th>Letter</th><th>Sound</th><th>Example</th></tr><tr><td>a e i o u</td><td>always short and clear: “ah, eh, ee, oh, oo”</td><td>casa, mesa</td></tr><tr><td><b>h</b></td><td>silent</td><td><b>h</b>otel = “otel”</td></tr><tr><td><b>j</b>, g before e/i</td><td>a strong “h” from the throat</td><td><b>j</b>ueves, <b>g</b>ente</td></tr><tr><td><b>ll</b>, y</td><td>like “y” in “yes”</td><td>ca<b>ll</b>e, <b>y</b>o</td></tr><tr><td><b>ñ</b></td><td>“ny” as in “canyon”</td><td>espa<b>ñ</b>a</td></tr><tr><td><b>rr</b>, r at the start</td><td>rolled r</td><td>pe<b>rr</b>o, <b>r</b>ío</td></tr><tr><td><b>v</b></td><td>like b</td><td><b>v</b>ino = “bino”</td></tr><tr><td><b>z</b>, c before e/i</td><td>“s” (all of Latin America)</td><td><b>z</b>apato, <b>c</b>inco</td></tr></table><p><b>Stress:</b> words ending in a vowel, n or s are stressed on the second-last syllable (CA-sa); others on the last (ho-TEL). An accent mark shows a different stress: te<b>lé</b>fono, ca<b>fé</b>.</p>', [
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
gracias | word | thank you | Muchas gracias. | | GRA-syas | Thank you very much.
por favor | phrase | please | Un té, por favor. | | por fa-VOR | A tea, please.
de nada | phrase | you're welcome | —Gracias. —De nada. | | de NA-da | —Thank you. —You're welcome.`],
      g: ['tú and usted: two kinds of “you”', '<p>Spanish has a friendly <b>tú</b> (family, friends, children, people your age) and a polite <b>usted</b> (older people, customers, officials).</p><ul><li>¿Cómo <b>estás</b>? (tú) — How are you?</li><li>¿Cómo <b>está</b> usted? — How are you? (polite)</li></ul><p>For more than one person: <b>ustedes</b>, friendly and polite: in Latin America there is no vosotros.</p><p>Answers: <b>Bien, gracias. ¿Y tú?</b> · <b>Muy bien.</b> · <b>Regular.</b> (so-so)</p><p>Questions and exclamations have an upside-down mark at the start: <b>¿</b>…? <b>¡</b>…!</p>', [
        k.mc('You meet your friend’s grandfather. How are you? = …', ['¿Cómo está usted?', '¿Cómo estás?', '¡Hola, tú!'], 0),
        k.mc('It is 9 pm. You say…', ['Buenas noches.', 'Buenos días.', 'Buenas tardes.'], 0),
        k.mc('—Gracias. —…', ['De nada.', 'Por favor.', 'Adiós.'], 0),
        k.mc('“You” to two friends in Latin America = …', ['ustedes', 'usted', 'tú'], 0),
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
      g: ['ser (to be) and llamarse', '<p><b>ser</b> = to be (who you are, your job, where you are from):</p><table><tr><td>yo <b>soy</b></td><td>nosotros <b>somos</b></td></tr><tr><td>tú <b>eres</b></td><td>ustedes <b>son</b></td></tr><tr><td>él / ella / usted <b>es</b></td><td>ellos / ellas <b>son</b></td></tr></table><p>You usually drop yo, tú…: the verb shows the person. <b>Soy</b> profesor. I am a teacher. (Jobs take no “a”.)</p><p><b>llamarse</b>: <b>me llamo</b> · <b>te llamas</b> · <b>se llama</b>. ¿Cómo <b>te llamas</b>? — <b>Me llamo</b> Ana.</p><p>Negative: <b>no</b> before the verb: <b>No soy</b> profesor.</p>', [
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
Kazajistán | noun (m) | Kazakhstan | Soy de Kazajistán. | | ka-sa-hees-TAN | I am from Kazakhstan.
Rusia | noun (f) | Russia | Él vive en Rusia. | | ROO-sya | He lives in Russia.
español / española | adjective | Spanish | Soy español. | | es-pa-NYOL / es-pa-NYO-la | I am Spanish.
inglés | noun / adjective | English | Hablo inglés. | | een-GLES | I speak English.
hablar | verb | to speak | ¿Hablas español? | | a-BLAR | Do you speak Spanish?`],
      g: ['ser de; nationalities have a masculine and a feminine form', '<p><b>ser de</b> + country = to be from: <b>Soy de</b> Kazajistán. ¿<b>De dónde eres</b>? Where are you from?</p><p>Nationality words change for a woman:</p><table><tr><th>man</th><th>woman</th></tr><tr><td>español</td><td>español<b>a</b></td></tr><tr><td>ruso</td><td>rus<b>a</b></td></tr><tr><td>mexicano</td><td>mexican<b>a</b></td></tr><tr><td>inglés</td><td>ingles<b>a</b></td></tr><tr><td>kazajo</td><td>kazaj<b>a</b></td></tr><tr><td>estadounidense</td><td>estadounidense (no change)</td></tr></table><p>Nationalities and languages are written with a <b>small letter</b>: Soy ruso. Hablo español.</p><p><b>hablar</b> (to speak): habl<b>o</b>, habl<b>as</b>, habl<b>a</b>, habl<b>amos</b>, habl<b>an</b>.</p>', [
        k.mc('Anna is from Russia. She is… = Es ___.', ['rusa', 'ruso', 'Rusa'], 0),
        k.mc('Where are you from? = ¿De dónde ___?', ['eres', 'es', 'soy'], 0),
        k.mc('I speak English. = …', ['Hablo inglés.', 'Hablo Inglés.', 'Hablas inglés.'], 0),
        k.mc('Carlos is Mexican. = Carlos es ___.', ['mexicano', 'mexicana', 'México'], 0),
        k.tf('In Spanish, “español” (the language) starts with a small letter.', true),
        k.ord('Soy de Kazajistán')]],
      r: ['At a party', '— Hola, ¿de dónde eres?\n\n— Soy de Kazajistán, de Kostanái. ¿Y tú?\n\n— Yo soy mexicana, de Guadalajara. ¿Hablas español?\n\n— Sí, un poco. También hablo ruso, kazajo e inglés.\n\n— ¡Muy bien!\n\n(un poco = a little · también = also · e = and, before i-)', [
        k.mc('Where is the first speaker from?', ['Kazakhstan', 'Spain', 'Mexico'], 0), k.mc('Where is the woman from?', ['Guadalajara, Mexico', 'Kostanay', 'England'], 0), k.mc('How many languages does the man speak?', ['four', 'two', 'one'], 0)]] },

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
      g: ['tener; mi, tu, su; a noun is masculine or feminine', '<p>Every noun is <b>masculine</b> (often -o: el hermano) or <b>feminine</b> (often -a: la hermana). <b>el</b> / <b>la</b> = the · <b>un</b> / <b>una</b> = a. Plural: + <b>-s</b> (hermanos), or <b>-es</b> after a consonant (profesores).</p><p><b>hermanos</b> = brothers, or brothers and sisters. <b>padres</b> = parents. <b>hijos</b> = children.</p><p><b>tener</b> (to have): <b>tengo</b>, <b>tienes</b>, <b>tiene</b>, tenemos, tienen.</p><p><b>mi</b> my · <b>tu</b> your · <b>su</b> his, her, your (usted), their. Plural: <b>mis</b> hermanos, <b>tus</b> padres.</p>', [
        k.mc('I have two sisters. = ___ dos hermanas.', ['Tengo', 'Tiene', 'Soy'], 0),
        k.mc('my parents = …', ['mis padres', 'mi padres', 'mis padre'], 0),
        k.mc('___ hermana (the)', ['la', 'el', 'los'], 0),
        k.mc('Do you have children? = ¿___ hijos?', ['Tienes', 'Tengo', 'Eres'], 0),
        k.tf('“hermanos” can mean “brothers and sisters”.', true),
        k.ord('Mi abuela tiene cinco nietos')]],
      r: ['A family photo', 'Me llamo Lucía. En la foto está mi familia. Mi padre se llama Jorge y es profesor. Mi madre, Elena, es médica. Tengo un hermano, Pablo. Tiene veinte años y es estudiante. No tengo hermanas. Mis abuelos viven en Monterrey. ¡Tengo una familia muy simpática!\n\n(la foto = the photo · viven = they live · simpática = nice, friendly)', [
        k.mc('What does Lucía’s mother do?', ['She is a doctor.', 'She is a teacher.', 'She is a student.'], 0), k.tf('Lucía has a sister.', false), k.mc('Where do her grandparents live?', ['in Monterrey', 'with Lucía', 'in Madrid'], 0)]] },

    { id: 'u5', t: 'Los números · Numbers and age', topic: 'Numbers',
      v: ['Numbers', `
uno | number | one | Tengo un hermano. | | OO-no | I have one brother.
dos | number | two | Dos cafés, por favor. | | dos | Two coffees, please.
tres | number | three | Son las tres. | | tres | It's three o'clock.
diez | number | ten | Diez pesos. | | dyes | Ten pesos.
veinte | number | twenty | Tengo veinte años. | | BEYN-te | I am twenty.
cien | number | a hundred | Cien pesos. | | syen | A hundred pesos.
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
jugo | noun (m) | juice | Un jugo de naranja. | | HOO-go | An orange juice.
comer | verb | to eat; to eat (a meal) | ¿Qué comes? | | ko-MER | What are you eating?
beber | verb | to drink | No bebo café. | | be-BER | I don't drink coffee.
querer | verb | to want | Quiero un té. | | ke-RER | I want a tea.
sándwich | noun (m) | sandwich | Quiero un sándwich de queso. | | SAN-weech | I want a cheese sandwich.`],
      g: ['Verbs ending in -er; quiero / quisiera', '<p>Regular <b>-er</b> verbs (comer, beber, leer): com<b>o</b>, com<b>es</b>, com<b>e</b>, com<b>emos</b>, com<b>en</b>.</p><p><b>querer</b> (to want) changes e → ie: <b>quiero</b>, <b>quieres</b>, <b>quiere</b>, queremos, <b>quieren</b>.</p><ul><li><b>Quiero</b> un café. I want a coffee.</li><li><b>Quiero</b> comer. I want to eat.</li><li><b>Quisiera</b> un té. I would like a tea. (very polite)</li></ul><p>In a café: ¿Qué <b>quieres</b>? / ¿Qué <b>desea</b>? (to a customer) — <b>Para mí</b>, un agua. For me, a water.</p>', [
        k.mc('We eat at two. = ___ a las dos.', ['Comemos', 'Comen', 'Como'], 0),
        k.mc('I want a tea. = ___ un té.', ['Quiero', 'Quiere', 'Querer'], 0),
        k.mc('She does not drink coffee. = No ___ café.', ['bebe', 'bebo', 'beben'], 0),
        k.mc('The most polite way: ___ un agua, por favor.', ['Quisiera', 'Quiero', 'Quieres'], 0),
        k.tf('“¿Qué desea?” is what a waiter says to a customer.', true),
        k.ord('Para mí un café con leche')]],
      r: ['In a café', '— Buenos días. ¿Qué desean?\n\n— Para mí, un café con leche y un sándwich de jamón.\n\n— ¿Y para usted?\n\n— Un jugo de naranja, por favor. No quiero comer nada.\n\n— Muy bien. ¿Algo más?\n\n— No, gracias.\n\n(con leche = with milk · jamón = ham · nada = nothing · ¿algo más? = anything else?)', [
        k.mc('What does the first customer drink?', ['white coffee', 'tea', 'orange juice'], 0), k.mc('What does the second customer order?', ['orange juice', 'a ham sandwich', 'water'], 0), k.tf('The second customer is very hungry.', false)]] },

    { id: 'u9', t: 'De compras · Shopping', topic: 'Shopping',
      v: ['Shopping', `
comprar | verb | to buy | Quiero comprar una camiseta. | | kom-PRAR | I want to buy a T-shirt.
tienda | noun (f) | shop | La tienda está cerrada. | | TYEN-da | The shop is closed.
costar | verb | to cost | ¿Cuánto cuesta? | | kos-TAR | How much is it?
peso | noun (m) | peso | Cuesta diez pesos. | | PE-so | It costs ten pesos.
caro / cara | adjective | expensive | Es muy caro. | | KA-ro / KA-ra | It's very expensive.
barato / barata | adjective | cheap | Esta camiseta es barata. | | ba-RA-to / ba-RA-ta | This T-shirt is cheap.
este / esta | demonstrative | this | ¿Cuánto cuesta este libro? | | ES-te / ES-ta | How much is this book?
ese / esa | demonstrative | that | Quiero esa chaqueta. | | E-se / E-sa | I want that jacket.`],
      g: ['Verbs ending in -ar; este / ese; ¿cuánto cuesta?', '<p>Regular <b>-ar</b> verbs (comprar, hablar, trabajar): compr<b>o</b>, compr<b>as</b>, compr<b>a</b>, compr<b>amos</b>, compr<b>an</b>.</p><p><b>este</b> libro (this, near me) · <b>ese</b> libro (that, near you). Feminine: <b>esta</b> / <b>esa</b> camiseta. Plural: <b>estos</b> / <b>estas</b>, <b>esos</b> / <b>esas</b>.</p><p>Price: ¿Cuánto <b>cuesta</b> este libro? (one) · ¿Cuánto <b>cuestan</b> estos zapatos? (more than one). Adjectives agree: un libro car<b>o</b>, una camiseta car<b>a</b>, unos zapatos car<b>os</b>.</p>', [
        k.mc('How much are these shoes? = ¿Cuánto ___ estos zapatos?', ['cuestan', 'cuesta', 'cuestas'], 0),
        k.mc('this jacket = ___ chaqueta', ['esta', 'este', 'estos'], 0),
        k.mc('We buy bread. = ___ pan.', ['Compramos', 'Compran', 'Compro'], 0),
        k.mc('The T-shirt is cheap. = La camiseta es ___.', ['barata', 'barato', 'baratos'], 0),
        k.tf('“ese” means “that”.', true),
        k.ord('Cuánto cuesta esta camiseta')]],
      r: ['In a clothes shop', '— Hola, ¿cuánto cuesta esta camiseta?\n\n— Cuesta doscientos pesos.\n\n— ¿Y esa chaqueta negra?\n\n— Esa cuesta novecientos pesos.\n\n— Es un poco cara. Quiero la camiseta, por favor.\n\n— Muy bien. ¿Va a pagar con tarjeta?\n\n— Sí, con tarjeta.\n\n(negra = black · un poco = a little · con tarjeta = by card)', [
        k.mc('How much is the T-shirt?', ['200 pesos', '900 pesos', '100 pesos'], 0), k.mc('What does the customer buy?', ['the T-shirt', 'the jacket', 'both'], 0), k.tf('The customer pays in cash.', false)]] }
  ]);
})();

(function () {
  var k = IFX.k;
  IFX.make('es-la-a1', [
    { id: 'u10', t: 'La ciudad · In town', topic: 'Places',
      v: ['Places in town', `
estar | verb | to be (place, how you feel) | ¿Dónde está el banco? | | es-TAR | Where is the bank?
dónde | question word | where | ¿Dónde estás? | | DON-de | Where are you?
banco | noun (m) | bank | El banco está cerca. | | BAN-ko | The bank is near.
farmacia | noun (f) | chemist's, pharmacy | ¿Hay una farmacia por aquí? | | far-MA-sya | Is there a pharmacy around here?
calle | noun (f) | street | Vivo en la calle Mayor. | | KA-lye | I live on Mayor Street.
plaza | noun (f) | square | La plaza es muy bonita. | | PLA-sa | The square is very pretty.
cerca | adverb | near | La estación está cerca. | | SER-ka | The station is near.
lejos | adverb | far | El aeropuerto está lejos. | | LE-hos | The airport is far.`],
      g: ['estar for places; hay or está?', '<p><b>estar</b> = to be, for <b>where</b> something is and <b>how</b> you are: <b>estoy</b>, <b>estás</b>, <b>está</b>, estamos, <b>están</b>.</p><ul><li>¿Dónde <b>está</b> la farmacia? — <b>Está</b> en la calle Mayor.</li><li>¿Cómo <b>estás</b>? — <b>Estoy</b> bien.</li></ul><p><b>hay</b> = there is (something new, with un / una / numbers): <b>Hay</b> un banco cerca. · <b>está</b> = it is (a thing we know, with el / la): <b>El</b> banco <b>está</b> cerca.</p><p><b>a</b> + <b>el</b> = <b>al</b>: Voy <b>al</b> banco. · <b>de</b> + <b>el</b> = <b>del</b>: cerca <b>del</b> hotel.</p>', [
        k.mc('Where is the station? = ¿Dónde ___ la estación?', ['está', 'es', 'hay'], 0),
        k.mc('Is there a pharmacy here? = ¿___ una farmacia aquí?', ['Hay', 'Está', 'Es'], 0),
        k.mc('I am going to the bank. = Voy ___ banco.', ['al', 'a el', 'del'], 0),
        k.mc('We are in the square. = ___ en la plaza.', ['Estamos', 'Somos', 'Están'], 0),
        k.tf('“lejos” means “far”.', true),
        k.ord('El hotel está cerca de la plaza')]],
      r: ['Asking the way', '— Perdone, ¿hay un banco por aquí?\n\n— Sí, hay uno en la calle Mayor.\n\n— ¿Está lejos?\n\n— No, está muy cerca, a cinco minutos. Está al lado de la farmacia, enfrente de la plaza.\n\n— Muchas gracias.\n\n— De nada.\n\n(perdone = excuse me · a cinco minutos = five minutes away · al lado de = next to · enfrente de = opposite)', [
        k.mc('What is the person looking for?', ['a bank', 'a pharmacy', 'a square'], 0), k.tf('It is far.', false), k.mc('What is next to the bank?', ['a pharmacy', 'a hotel', 'a café'], 0)]] },

    { id: 'u11', t: 'Mi casa · My home', topic: 'Home',
      v: ['Home', `
casa | noun (f) | house, home | Estoy en casa. | | KA-sa | I'm at home.
departamento | noun (m) | flat, apartment | Vivo en un departamento pequeño. | | de-par-ta-MEN-to | I live in a small flat.
cocina | noun (f) | kitchen | La cocina es grande. | | ko-SEE-na | The kitchen is big.
recámara | noun | bedroom | Mi recámara es azul. | | re-KA-ma-ra | My bedroom is blue.
baño | noun (m) | bathroom | ¿Dónde está el baño? | | BA-nyo | Where is the bathroom?
mesa | noun (f) | table | Las llaves están en la mesa. | | ME-sa | The keys are on the table.
cama | noun (f) | bed | El gato está en la cama. | | KA-ma | The cat is on the bed.
vivir | verb | to live | ¿Dónde vives? | | bee-BEER | Where do you live?`],
      g: ['Where things are; verbs ending in -ir', '<p>Position words + <b>de</b>: <b>encima de</b> on top of · <b>debajo de</b> under · <b>al lado de</b> next to · <b>delante de</b> in front of · <b>detrás de</b> behind · <b>entre</b> between · <b>en</b> in, on.</p><ul><li>El gato está <b>debajo de la</b> mesa.</li><li>La silla está <b>al lado del</b> sofá. (de + el = del)</li></ul><p>Regular <b>-ir</b> verbs (vivir, escribir, abrir): viv<b>o</b>, viv<b>es</b>, viv<b>e</b>, viv<b>imos</b>, viv<b>en</b>.</p><p>In Latin America the word for bedroom changes from country to country: <b>recámara</b> (Mexico), <b>cuarto</b> or <b>habitación</b> (most countries), <b>pieza</b> (Chile, Argentina).</p>', [
        k.mc('The cat is under the bed. = El gato está ___ la cama.', ['debajo de', 'encima de', 'detrás'], 0),
        k.mc('next to the sofa = al lado ___ sofá', ['del', 'de el', 'al'], 0),
        k.mc('We live in Kostanay. = ___ en Kostanái.', ['Vivimos', 'Viven', 'Vivo'], 0),
        k.mc('flat, apartment = …', ['departamento', 'cocina', 'baño'], 0),
        k.tf('“encima de” means “on top of”.', true),
        k.ord('Las llaves están encima de la mesa')]],
      r: ['My flat', 'Vivo en un departamento en el centro de la ciudad. No es muy grande: tiene una cocina, un salón, un baño y dos recámaras. Mi recámara es pequeñoa, pero tiene una ventana grande. En el salón hay un sofá, una mesa y una televisión. ¡Me gusta mucho mi casa!\n\n(el centro = the centre · el salón = the living room · pequeño = small · pero = but · la ventana = the window)', [
        k.mc('How many bedrooms are there?', ['2', '1', '3'], 0), k.mc('What is in the living room?', ['a sofa, a table and a TV', 'a bed', 'a cooker'], 0), k.tf('The flat is very big.', false)]] },

    { id: 'u12', t: '¿Cómo vas? · Getting around', topic: 'Transport',
      v: ['Transport', `
ir | verb | to go | Voy a Madrid. | | eer | I'm going to Madrid.
carro | noun (m) | car | Voy en carro. | | KA-rro | I go by car.
autobús | noun (m) | bus | ¿A qué hora sale el autobús? | | ow-to-BOOS | What time does the bus leave?
metro | noun (m) | underground, metro | Voy al trabajo en metro. | | ME-tro | I go to work by metro.
tren | noun (m) | train | El tren llega a las seis. | | tren | The train arrives at six.
avión | noun (m) | plane | Viajo en avión. | | a-BYON | I travel by plane.
a pie | phrase | on foot | Voy a la escuela a pie. | | a pye | I walk to school.
tomar | verb | to take (a bus, a taxi) | Vamos a tomar un taxi. | | to-MAR | Let's take a taxi.`],
      g: ['ir a + place; en + transport', '<p><b>ir</b> (to go) is irregular: <b>voy</b>, <b>vas</b>, <b>va</b>, <b>vamos</b>, <b>van</b>.</p><ul><li><b>ir a</b> + place: Voy <b>a</b> Astana. Voy <b>al</b> centro.</li><li><b>en</b> + transport: Voy <b>en</b> tren / <b>en</b> autobús / <b>en</b> carro. But: <b>a pie</b> (on foot).</li></ul><p>¿<b>Cómo</b> vas al trabajo? How do you get to work? · ¿<b>Adónde</b> vas? Where are you going?</p><p><b>tomar</b> = to take (a bus, a taxi). In Spain people say <b>coger</b>, but in most of Latin America that word is rude: always say tomar.</p>', [
        k.mc('We are going to the airport. = ___ al aeropuerto.', ['Vamos', 'Van', 'Voy'], 0),
        k.mc('by train = ___ tren', ['en', 'a', 'con'], 0),
        k.mc('on foot = …', ['a pie', 'en pie', 'por pie'], 0),
        k.mc('How do you get to work? = ¿___ vas al trabajo?', ['Cómo', 'Dónde', 'Qué'], 0),
        k.tf('“tomar un taxi” means “to take a taxi”.', true),
        k.ord('Voy al trabajo en metro')]],
      r: ['Going to work', 'Me llamo Ana. Vivo en Ciudad de México y trabajo en una oficina en el centro. Todos los días voy al trabajo en metro: es rápido y barato. Mi marido va en carro, pero siempre hay mucho tráfico. Los fines de semana vamos al parque a pie. En verano viajamos a la playa en autobús.\n\n(rápido = fast · mi marido = my husband · siempre = always · los fines de semana = at weekends · la playa = the beach)', [
        k.mc('How does Ana go to work?', ['by metro', 'by car', 'on foot'], 0), k.mc('What is the problem with the car?', ['There is a lot of traffic.', 'It is expensive.', 'It is old.'], 0), k.mc('How do they go to the beach?', ['by bus', 'by plane', 'on foot'], 0)]] },

    { id: 'u13', t: '¿Qué tiempo hace? · The weather', topic: 'Weather',
      v: ['Weather', `
tiempo | noun (m) | weather; time | ¿Qué tiempo hace? | | TYEM-po | What's the weather like?
calor | noun (m) | heat | Hace mucho calor. | | ka-LOR | It's very hot.
frío | noun (m) | cold | En invierno hace frío. | | FREE-o | It's cold in winter.
sol | noun (m) | sun | Hace sol. | | sol | It's sunny.
llover | verb | to rain | Hoy llueve. | | lyo-BER | It's raining today.
nevar | verb | to snow | En Kostanái nieva mucho. | | ne-BAR | It snows a lot in Kostanay.
invierno | noun (m) | winter | El invierno es largo. | | een-BYER-no | Winter is long.
verano | noun (m) | summer | En verano voy a la playa. | | be-RA-no | In summer I go to the beach.`],
      g: ['hace calor, llueve; muy and mucho', '<p>Weather with <b>hace</b> + noun: <b>hace</b> calor · <b>hace</b> frío · <b>hace</b> sol · <b>hace</b> viento (it’s windy) · <b>hace</b> buen / mal tiempo.</p><p>Weather verbs: <b>llueve</b> (it rains) · <b>nieva</b> (it snows). <b>Está</b> nublado (cloudy).</p><p><b>muy</b> + adjective / adverb: <b>muy</b> bonito, <b>muy</b> bien. <b>mucho</b> + noun: Hace <b>mucho</b> calor. Hay <b>mucha</b> gente. After a verb: Llueve <b>mucho</b>.</p><p>Seasons: primavera (spring) · verano · otoño (autumn) · invierno.</p>', [
        k.mc('It is very cold. = Hace ___ frío.', ['mucho', 'muy', 'mucha'], 0),
        k.mc('It is raining. = …', ['Llueve.', 'Hace lluvia.', 'Es llueve.'], 0),
        k.mc('The weather is good. = Hace ___ tiempo.', ['buen', 'bueno', 'bien'], 0),
        k.mc('The beach is very pretty. = La playa es ___ bonita.', ['muy', 'mucho', 'mucha'], 0),
        k.tf('“nieva” means “it snows”.', true),
        k.ord('En verano hace mucho calor')]],
      r: ['Kostanay and Cancún', '— Hola, Diego. ¿Qué tiempo hace en Cancún?\n\n— ¡Hace sol y mucho calor! Estamos a treinta grados. ¿Y en Kostanái?\n\n— Aquí hace mucho frío: veinte grados bajo cero. Y nieva.\n\n— ¡Qué frío! ¿Te gusta el invierno?\n\n— Sí, me gusta la nieve, pero el invierno es muy largo.\n\n(grados = degrees · bajo cero = below zero · la nieve = the snow · largo = long)', [
        k.mc('What is the weather like in Cancún?', ['sunny and hot', 'cold and snowy', 'rainy'], 0), k.mc('What is the temperature in Kostanay?', ['−20°', '20°', '0°'], 0), k.tf('The speaker in Kostanay likes the snow.', true)]] },

    { id: 'u14', t: 'Mi día · My day', topic: 'Daily routine',
      v: ['Daily routine', `
levantarse | verb | to get up | Me levanto a las siete. | | le-ban-TAR-se | I get up at seven.
ducharse | verb | to have a shower | Me ducho por la mañana. | | doo-CHAR-se | I shower in the morning.
desayunar | verb | to have breakfast | Desayuno café y tostadas. | | de-sa-yoo-NAR | I have coffee and toast for breakfast.
trabajar | verb | to work | Trabajo en un hospital. | | tra-ba-HAR | I work in a hospital.
almorzar | verb | to have lunch | Almuerzo a la una. | | al-mor-SAR | I have lunch at one.
cenar | verb | to have dinner | Cenamos a las ocho. | | se-NAR | We have dinner at eight.
acostarse | verb | to go to bed | Me acuesto a las once. | | a-kos-TAR-se | I go to bed at eleven.
todos los días | phrase | every day | Estudio español todos los días. | | TO-dos los DEE-as | I study Spanish every day.`],
      g: ['Reflexive verbs: me levanto, te duchas', '<p>Some verbs have <b>se</b> at the end: levantar<b>se</b>, duchar<b>se</b>, llamar<b>se</b>. The <b>se</b> changes and goes <b>before</b> the verb:</p><table><tr><td><b>me</b> levanto</td><td><b>nos</b> levantamos</td></tr><tr><td><b>te</b> levantas</td><td><b>se</b> levantan (ustedes)</td></tr><tr><td><b>se</b> levanta</td><td><b>se</b> levantan</td></tr></table><p><b>acostarse</b> changes o → ue: me <b>acuesto</b>, te <b>acuestas</b>, se <b>acuesta</b> (but nos acostamos).</p><p>Order of the day: <b>primero</b> (first) · <b>después</b> (then, after) · <b>luego</b> (then) · <b>por último</b> (finally).</p>', [
        k.mc('I get up at 7. = ___ levanto a las siete.', ['Me', 'Se', 'Te'], 0),
        k.mc('She has a shower. = ___ ducha.', ['Se', 'Me', 'Te'], 0),
        k.mc('I go to bed at 11. = Me ___ a las once.', ['acuesto', 'acosto', 'acuesta'], 0),
        k.mc('First I have breakfast, ___ I go to work.', ['después', 'primero', 'todos'], 0),
        k.tf('“cenar” means “to have dinner”.', true),
        k.ord('Nos levantamos a las siete')]],
      r: ['A day in the life', 'Me llamo Pablo y soy enfermero. Todos los días me levanto a las seis. Primero me ducho y después desayuno un café con tostadas. Voy al hospital en autobús y trabajo de ocho a cuatro. Almuerzo en el hospital. Por la tarde voy al gimnasio. Ceno con mi familia a las ocho y me acuesto a las once.\n\n(enfermero = nurse · tostadas = toast · el gimnasio = the gym)', [
        k.mc('What is Pablo’s job?', ['nurse', 'doctor', 'teacher'], 0), k.mc('What does he do in the afternoon?', ['He goes to the gym.', 'He sleeps.', 'He studies.'], 0), k.tf('He goes to bed at ten.', false)]] },

    { id: 'u15', t: 'Me gusta · Free time', topic: 'Hobbies',
      v: ['Free time', `
gustar | verb | to like (be pleasing to) | Me gusta leer. | | goos-TAR | I like reading.
leer | verb | to read | Leo un libro. | | le-ER | I'm reading a book.
deporte | noun (m) | sport | Hago deporte. | | de-POR-te | I do sport.
fútbol | noun (m) | football | ¿Te gusta el fútbol? | | FOOT-bol | Do you like football?
cine | noun (m) | cinema | Vamos al cine. | | SEE-ne | Let's go to the cinema.
bailar | verb | to dance | Me encanta bailar. | | bay-LAR | I love dancing.
también | adverb | also, too | A mí también. | | tam-BYEN | Me too.
tampoco | adverb | neither | A mí tampoco. | | tam-PO-ko | Me neither.`],
      g: ['me gusta / me gustan; también and tampoco', '<p><b>gustar</b> works like “to be pleasing”: the thing you like is the subject.</p><ul><li>Me <b>gusta</b> el café. (one thing) · Me <b>gustan</b> los gatos. (more than one)</li><li>Me <b>gusta</b> bailar. (a verb: always gusta)</li></ul><p><b>me</b> gusta (I like) · <b>te</b> gusta (you like) · <b>le</b> gusta (he / she likes) · <b>nos</b> gusta · <b>les</b> gusta.</p><p>Agreeing: Me gusta. — <b>A mí también.</b> (me too) · No me gusta. — <b>A mí tampoco.</b> (me neither). <b>Me encanta</b> = I love it.</p>', [
        k.mc('I like cats. = Me ___ los gatos.', ['gustan', 'gusta', 'gusto'], 0),
        k.mc('Do you like dancing? = ¿Te ___ bailar?', ['gusta', 'gustan', 'gustas'], 0),
        k.mc('—No me gusta el fútbol. —…', ['A mí tampoco.', 'A mí también.', 'Yo también.'], 0),
        k.mc('She likes reading. = ___ gusta leer.', ['Le', 'Me', 'Se'], 0),
        k.tf('“Me encanta” is stronger than “me gusta”.', true),
        k.ord('Nos gusta mucho el cine')]],
      r: ['Free time', '— ¿Qué te gusta hacer en tu tiempo libre?\n\n— Me gusta mucho leer y escuchar música. ¿Y a ti?\n\n— A mí me encanta el deporte: juego al fútbol los sábados.\n\n— A mí no me gusta el fútbol, pero me gusta el cine.\n\n— ¡A mí también! ¿Vamos al cine el viernes?\n\n— ¡Vale! / ¡Claro!\n\n(tiempo libre = free time · escuchar = to listen · juego = I play · vale / claro = OK, sure)', [
        k.mc('What does the first speaker like?', ['reading and music', 'football', 'dancing'], 0), k.mc('When does the second speaker play football?', ['on Saturdays', 'on Fridays', 'every day'], 0), k.mc('What will they do on Friday?', ['go to the cinema', 'play football', 'read'], 0)]] },

    { id: 'u16', t: '¿Puedes…? · Can you…?', topic: 'Ability',
      v: ['Abilities', `
poder | verb | can, to be able to | ¿Puedes venir mañana? | | po-DER | Can you come tomorrow?
saber | verb | to know (how to) | Sé nadar. | | sa-BER | I can swim.
nadar | verb | to swim | ¿Sabes nadar? | | na-DAR | Can you swim?
cocinar | verb | to cook | Mi padre cocina muy bien. | | ko-see-NAR | My father cooks very well.
conducir | verb | to drive | No sé conducir. | | man-HAR | I can't drive.
entender | verb | to understand | No entiendo. | | en-ten-DER | I don't understand.
un poco | phrase | a little | Hablo un poco de español. | | oon PO-ko | I speak a little Spanish.
bien | adverb | well | Cantas muy bien. | | byen | You sing very well.`],
      g: ['poder and saber: two kinds of “can”; o → ue and e → ie', '<p><b>saber</b> + verb = can because you <b>know how</b>: <b>Sé</b> nadar. I can swim. (sé, sabes, sabe, sabemos, saben)</p><p><b>poder</b> + verb = can because it is <b>possible</b> or allowed: Hoy no <b>puedo</b> ir. I can’t go today. ¿<b>Puedo</b> entrar? May I come in?</p><p>Many verbs change their vowel when it is stressed:</p><ul><li>o → <b>ue</b>: p<b>ue</b>do, p<b>ue</b>des, p<b>ue</b>de, podemos, p<b>ue</b>den</li><li>e → <b>ie</b>: ent<b>ie</b>ndo, ent<b>ie</b>ndes, ent<b>ie</b>nde, entendemos, ent<b>ie</b>nden</li></ul><p>Useful: <b>¿Puede repetir, por favor?</b> Can you repeat, please? · <b>No entiendo.</b> · In Mexico, to drive is <b>manejar</b>; conducir is used in Spain.</p>', [
        k.mc('I can swim (I know how). = ___ nadar.', ['Sé', 'Puedo', 'Soy'], 0),
        k.mc('I can’t come today (I’m busy). = Hoy no ___ ir.', ['puedo', 'sé', 'podo'], 0),
        k.mc('I don’t understand. = No ___.', ['entiendo', 'entendo', 'entiende'], 0),
        k.mc('Can you repeat, please? = ¿___ repetir, por favor?', ['Puede', 'Sabe', 'Es'], 0),
        k.tf('“Hablo un poco de español” means “I speak a little Spanish”.', true),
        k.ord('Mi hermana sabe cocinar muy bien')]],
      r: ['A job advert', 'Busco una persona para cuidar a dos niños por las tardes. Necesito una persona que sepa cocinar y hablar inglés.\n\n— Hola, llamo por el anuncio. Me llamo Sara.\n\n— Hola, Sara. ¿Sabes cocinar?\n\n— Sí, sé cocinar bien. Y hablo inglés y un poco de francés.\n\n— ¿Sabes manejar?\n\n— No, no sé, pero puedo ir en bicicleta.\n\n(busco = I am looking for · cuidar = to look after · el anuncio = the advert)', [
        k.mc('What is the job?', ['looking after two children', 'cooking in a restaurant', 'teaching English'], 0), k.mc('What languages does Sara speak?', ['English and a little French', 'only Spanish', 'French and Russian'], 0), k.tf('Sara can drive.', false)]] },

    { id: 'u17', t: 'Te llamo · I’ll call you', topic: 'Phone',
      v: ['Phone and friends', `
celular | noun (m) | mobile phone | ¿Cuál es tu número de celular? | | se-loo-LAR | What's your mobile number?
llamar | verb | to call | Te llamo mañana. | | lya-MAR | I'll call you tomorrow.
número | noun (m) | number | Mi número es el seis, cinco… | | NOO-me-ro | My number is six, five…
mensaje | noun (m) | message | Te mando un mensaje. | | men-SA-he | I'll send you a message.
amigo / amiga | noun | friend | Es mi mejor amiga. | | a-MEE-go / a-MEE-ga | She's my best friend.
conocer | verb | to know (a person, a place), to meet | Encantado de conocerte. | | ko-no-SER | Nice to meet you.
¿Bueno? | phrase | Hello? (answering the phone) | ¿Bueno? ¿Quién es? | | BWE-no | Hello? Who is it?
ir a + verb | phrase | to be going to | Voy a llamar a Ana. | | eer a | I'm going to call Ana.`],
      g: ['ir a + verb (plans); te llamo', '<p><b>ir a</b> + verb = to be going to (plans, the near future):</p><ul><li><b>Voy a</b> llamar a mi madre. I’m going to call my mother.</li><li>¿Qué <b>vas a</b> hacer mañana? What are you going to do tomorrow?</li><li><b>Vamos a</b> cenar juntos. We’re going to have dinner together.</li></ul><p>Object pronouns go <b>before</b> the verb: <b>Te</b> llamo. I’ll call you. · ¿<b>Me</b> mandas un mensaje? Will you send me a message? · <b>Lo</b> sé. I know it.</p><p>Answering the phone: Mexico: <b>¿Bueno?</b> · most of South America: <b>¿Aló?</b> · Spain: ¿Diga?</p><p>Phone numbers are often read in pairs: 65 43 21 = sesenta y cinco, cuarenta y tres, veintiuno.</p>', [
        k.mc('I’m going to study. = ___ a estudiar.', ['Voy', 'Vas', 'Es'], 0),
        k.mc('I’ll call you tomorrow. = ___ llamo mañana.', ['Te', 'Tu', 'Ti'], 0),
        k.mc('What are you going to do? = ¿Qué ___ a hacer?', ['vas', 'va', 'voy'], 0),
        k.mc('mobile phone = …', ['celular', 'mensaje', 'número'], 0),
        k.tf('“Encantado de conocerte” means “Nice to meet you”.', true),
        k.ord('Vamos a cenar juntos el sábado')]],
      r: ['On the phone', '— ¿Bueno?\n\n— Hola, ¿está Carmen?\n\n— Sí, soy yo. ¿Quién es?\n\n— Soy Luis, el amigo de Pedro. Pedro me dio tu número.\n\n— ¡Ah, hola, Luis! Encantada.\n\n— Mira, el sábado vamos a hacer una fiesta en casa de Pedro. ¿Quieres venir?\n\n— ¡Sí, claro! ¿A qué hora?\n\n— A las ocho. Te mando la dirección por mensaje.\n\n(me dio = gave me · la dirección = the address)', [
        k.mc('How does Luis know Carmen’s number?', ['Pedro gave it to him.', 'From the internet.', 'He doesn’t.'], 0), k.mc('What is happening on Saturday?', ['a party at Pedro’s house', 'a football match', 'a dinner at a restaurant'], 0), k.tf('Luis will send the address by message.', true)]] },

    { id: 'u18', t: '¿Qué hiciste ayer? · What did you do yesterday?', topic: 'Past',
      v: ['Things you did', `
anteayer | adverb | the day before yesterday | Anteayer trabajé mucho. | | an-te-a-YER | I worked a lot the day before yesterday.
anoche | phrase | last night | Anoche vi una película. | | a-NO-che | I watched a film last night.
el fin de semana pasado | phrase | last weekend | El fin de semana pasado visité a mis abuelos. | | el feen de se-MA-na pa-SA-do | Last weekend I visited my grandparents.
la semana pasada | phrase | last week | La semana pasada estudié mucho. | | la se-MA-na pa-SA-da | Last week I studied a lot.
visitar | verb | to visit | Visité a mi abuela. | | bee-see-TAR | I visited my grandmother.
terminar | verb | to finish | ¿Terminaste? | | ter-mee-NAR | Did you finish?
estudiar | verb | to study | Ayer estudié dos horas. | | es-too-DYAR | I studied for two hours yesterday.
salir | verb | to go out | Salimos a cenar. | | sa-LEER | We went out for dinner.`],
      g: ['The past: trabajé (pretérito indefinido)', '<p>For finished actions (<b>yesterday, last week, in 2020</b>), use the pretérito indefinido. Regular verbs:</p><table><tr><th></th><th>-ar (trabajar)</th><th>-er / -ir (comer, salir)</th></tr><tr><td>yo</td><td>trabaj<b>é</b></td><td>com<b>í</b></td></tr><tr><td>tú</td><td>trabaj<b>aste</b></td><td>com<b>iste</b></td></tr><tr><td>él / ella / usted</td><td>trabaj<b>ó</b></td><td>com<b>ió</b></td></tr><tr><td>nosotros</td><td>trabaj<b>amos</b></td><td>com<b>imos</b></td></tr><tr><td>ellos / ustedes</td><td>trabaj<b>aron</b></td><td>com<b>ieron</b></td></tr></table><p>Ayer <b>trabajé</b> mucho. · ¿Qué <b>hiciste</b> el fin de semana? — <b>Visité</b> a mis abuelos.</p><p>Very common irregular forms: <b>fui</b> (I went / I was) · <b>hice</b> (I did) · <b>vi</b> (I saw).</p><p>In Latin America this form is also used for today: Hoy <b>comí</b> tacos.</p>', [
        k.mc('I ate. = ___.', ['Comí', 'Comido', 'Comió'], 0),
        k.mc('Did you finish? = ¿___?', ['Terminaste', 'Terminó', 'Terminé'], 0),
        k.mc('We went out. = ___.', ['Salimos', 'Salieron', 'Salí'], 0),
        k.mc('What did you do yesterday? = ¿Qué ___ ayer?', ['hiciste', 'hiciaste', 'hacer'], 0),
        k.tf('“anoche” means “last night”.', true),
        k.ord('Ayer estudié dos horas')]],
      r: ['The weekend', '— Hola, Marta. ¿Qué hiciste el fin de semana?\n\n— El sábado visité a mis abuelos y comí con ellos. Por la noche salí con unas amigas.\n\n— ¿Y el domingo?\n\n— El domingo estudié para el examen. ¿Y tú?\n\n— Yo fui al cine y vi una película muy buena.\n\n(con ellos = with them · unas amigas = some friends)', [
        k.mc('What did Marta do on Saturday?', ['She visited her grandparents.', 'She studied.', 'She went to the cinema.'], 0), k.tf('Marta went out on Saturday night.', true), k.mc('What did the second person do?', ['went to the cinema', 'studied', 'visited family'], 0)]] },

    { id: 'u19', t: 'En el restaurante · At the restaurant', topic: 'Review',
      v: ['At the restaurant', `
mesero / mesera | noun | waiter / waitress | ¡Mesero, por favor! | | me-SE-ro | Excuse me, waiter!
el menú | noun | the menu | ¿Me trae el menú, por favor? | | el me-NOO | Could you bring me the menu, please?
la cuenta | noun (f) | the bill | La cuenta, por favor. | | la KWEN-ta | The bill, please.
pedir | verb | to order, to ask for | ¿Qué vas a pedir? | | pe-DEER | What are you going to order?
de primero | phrase | as a starter | De primero, una sopa. | | de pree-ME-ro | As a starter, a soup.
postre | noun (m) | dessert | ¿Qué hay de postre? | | POS-tre | What is there for dessert?
rico / rica | adjective | delicious; rich | ¡Qué rico! | | REE-ko / REE-ka | How delicious!
traer | verb | to bring | ¿Nos trae agua? | | tra-ER | Could you bring us some water?`],
      g: ['Review: what you can say now', '<table><tr><th>You can…</th><th>Spanish</th></tr><tr><td>say who you are</td><td><b>Me llamo</b> Ana. <b>Soy</b> de Kazajistán.</td></tr><tr><td>say what you have</td><td><b>Tengo</b> dos hermanos. <b>Tengo</b> 30 años.</td></tr><tr><td>say where things are</td><td>El banco <b>está</b> cerca. <b>Hay</b> una farmacia.</td></tr><tr><td>tell the time</td><td><b>Son las</b> tres y media.</td></tr><tr><td>talk about your day</td><td><b>Me levanto</b> a las siete.</td></tr><tr><td>say what you like</td><td><b>Me gusta</b> leer. <b>Me gustan</b> los gatos.</td></tr><tr><td>say what you can do</td><td><b>Sé</b> nadar. No <b>puedo</b> ir.</td></tr><tr><td>talk about plans</td><td><b>Voy a</b> llamar a Ana.</td></tr><tr><td>talk about the past</td><td>Ayer <b>trabajé</b> mucho.</td></tr></table><p>In a restaurant: <b>¿Me trae…?</b> · <b>Para mí…</b> · <b>La cuenta, por favor.</b></p><p>This is the end of Spanish A1. ¡Enhorabuena, felicidades!</p>', [
        k.mc('Tengo ___ años.', ['veinte', 'veinte de', 'los veinte'], 0),
        k.mc('El banco ___ cerca de la plaza.', ['está', 'es', 'hay'], 0),
        k.mc('Me ___ los gatos.', ['gustan', 'gusta', 'gusto'], 0),
        k.mc('Mañana ___ a visitar a mi abuela.', ['voy', 'he', 'soy'], 0),
        k.mc('The bill, please. = …', ['La cuenta, por favor.', 'El dinero, por favor.', 'La carta, por favor.'], 0),
        k.ord('Para mí una sopa de primero')]],
      r: ['Dinner for two', '— Buenas noches. ¿Tienen mesa para dos?\n\n— Sí, por aquí, por favor. Aquí tienen el menú.\n\n— Gracias.\n\n…\n\n— ¿Qué van a pedir?\n\n— De primero, una ensalada para mí y una sopa para ella. De segundo, pescado con papas.\n\n— ¿Y para beber?\n\n— Una botella de agua y dos jugos.\n\n…\n\n— ¿Qué tal todo?\n\n— ¡Muy rico, gracias! ¿Nos trae la cuenta, por favor?\n\n(mesa = table · de segundo = as a main course · pescado = fish · papas = potatoes)', [
        k.mc('How many people are eating?', ['2', '1', '3'], 0), k.mc('What do they have as a main course?', ['fish with potatoes', 'soup', 'salad'], 0), k.tf('They did not like the food.', false)]] }
  ]);
  IFX.order('es-la-a1', ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19']);
})();

/* IF Lingo · Spanish A1 word bank: 12 more words for every unit (240 words), studied in the Vocabulary tab.
   With the 160 lesson words this makes 400 words. Latin America where they differ.
   word | part of speech | meaning in English | example | (empty) | how to say it | the example in English */
IFX.moreWords('es-la-a1', {
u0: `
radio | noun (f) | radio | Escucho la radio. | | RA-dyo | I listen to the radio.
universidad | noun (f) | university | Estudio en la universidad. | | oo-nee-ber-see-DAD | I study at university.
televisión | noun (f) | television | Veo la televisión. | | te-le-bee-SYON | I watch television.
internet | noun (m) | internet | No hay internet. | | een-ter-NET | There is no internet.
problema | noun (m) | problem | No hay problema. | | pro-BLE-ma | No problem.
tomate | noun (m) | tomato | Una ensalada de tomate. | | to-MA-te | A tomato salad.
aquí | adverb | here | Estoy aquí. | | a-KEE | I'm here.
allí | adverb | there | El taxi está allí. | | a-LYEE | The taxi is there.
sí | adverb | yes | Sí, es un hotel. | | see | Yes, it is a hotel.
no | adverb | no, not | No, no es un banco. | | no | No, it's not a bank.
y | conjunction | and | café y té | | ee | coffee and tea
o | conjunction | or | ¿Café o té? | | o | Coffee or tea?`,
u1: `
señor | noun (m) | Mr, sir | Buenos días, señor García. | | se-NYOR | Good morning, Mr García.
señora | noun (f) | Mrs, madam | Buenas tardes, señora. | | se-NYO-ra | Good afternoon, madam.
hasta luego | phrase | see you later | ¡Hasta luego! | | AS-ta LWE-go | See you later!
hasta mañana | phrase | see you tomorrow | Hasta mañana, Ana. | | AS-ta ma-NYA-na | See you tomorrow, Ana.
perdón | word | sorry, excuse me | Perdón, ¿es usted Juan? | | per-DON | Excuse me, are you Juan?
lo siento | phrase | I'm sorry | Lo siento mucho. | | lo SYEN-to | I'm very sorry.
bienvenido / bienvenida | adjective | welcome | ¡Bienvenida a Kostanái! | | byen-be-NEE-do | Welcome to Kostanay!
buenas | greeting | hi (informal, any time of day) | ¡Buenas! ¿Qué tal? | | BWE-nas | Hi! How are you?
regular | adjective | so-so | —¿Qué tal? —Regular. | | rre-goo-LAR | —How are you? —So-so.
muy | adverb | very | Muy bien, gracias. | | mooy | Very well, thank you.
¿qué tal? | phrase | how are you?, how's it going? | Hola, ¿qué tal? | | ke tal | Hi, how are you?
encantado / encantada | adjective | pleased to meet you | Encantada, Carlos. | | en-kan-TA-do | Nice to meet you, Carlos.`,
u2: `
nosotros / nosotras | pronoun | we | Nosotros somos estudiantes. | | no-SO-tros | We are students.
ellos / ellas | pronoun | they | Ellos son mis amigos. | | E-lyos / E-lyas | They are my friends.
usted | pronoun | you (polite) | ¿Usted es el profesor? | | oos-TED | Are you the teacher?
quién | question word | who | ¿Quién es ella? | | kyen | Who is she?
cómo | question word | how | ¿Cómo te llamas? | | KO-mo | What's your name?
cuál | question word | which, what | ¿Cuál es tu apellido? | | kwal | What's your surname?
chico / chica | noun | boy / girl | La chica se llama Rosa. | | CHEE-ko / CHEE-ka | The girl's name is Rosa.
hombre | noun (m) | man | El hombre es mi padre. | | OM-bre | The man is my father.
persona | noun (f) | person | Es una persona muy simpática. | | per-SO-na | He is a very nice person.
médico / médica | noun | doctor | Mi madre es médica. | | ME-dee-ko | My mother is a doctor.
clase | noun (f) | class | La clase es grande. | | KLA-se | The class is big.
compañero / compañera | noun | classmate, colleague | Es mi compañero de clase. | | kom-pa-NYE-ro | He's my classmate.`,
u3: `
de | preposition | from, of | Soy de Rusia. | | de | I'm from Russia.
francés / francesa | adjective | French | Mi profesora es francesa. | | fran-SES | My teacher is French.
ruso / rusa | adjective | Russian | Ella es rusa. | | ROO-so | She's Russian.
kazajo / kazaja | adjective | Kazakh | Hablo kazajo. | | ka-SA-ho | I speak Kazakh.
mexicano / mexicana | adjective | Mexican | Es un chico mexicano. | | me-hee-KA-no | He's a Mexican boy.
chino / china | adjective | Chinese | La comida china es rica. | | CHEE-no | Chinese food is tasty.
Estados Unidos | noun (m) | United States | Vive en Estados Unidos. | | es-TA-dos oo-NEE-dos | She lives in the United States.
Argentina | noun (f) | Argentina | Mi amigo es de Argentina. | | ar-hen-TEE-na | My friend is from Argentina.
ciudad | noun (f) | city | Kostanái es una ciudad bonita. | | syoo-DAD | Kostanay is a pretty city.
idioma | noun (m) | language | ¿Qué idiomas hablas? | | ee-DYO-ma | What languages do you speak?
alemán / alemana | adjective | German | Hablo alemán. | | a-le-MAN | I speak German.
extranjero / extranjera | noun / adjective | foreigner; foreign | Soy extranjero. | | eks-tran-HE-ro | I'm a foreigner.`,
u4: `
padres | noun (m pl) | parents | Mis padres viven en Almaty. | | PA-dres | My parents live in Almaty.
hijos | noun (m pl) | children (sons and daughters) | No tengo hijos. | | EE-hos | I don't have children.
esposo | noun (m) | husband | Mi esposo es ingeniero. | | es-PO-so | My husband is an engineer.
esposa | noun (f) | wife | Su esposa es profesora. | | es-PO-sa | His wife is a teacher.
tío / tía | noun | uncle / aunt | Mi tía vive en Astana. | | TEE-o / TEE-a | My aunt lives in Astana.
primo / prima | noun | cousin | Tengo muchos primos. | | PREE-mo | I have a lot of cousins.
nieto / nieta | noun | grandson / granddaughter | Mi abuela tiene cinco nietos. | | NYE-to | My grandmother has five grandchildren.
tu | possessive | your (tú) | ¿Es tu hermano? | | too | Is he your brother?
su | possessive | his, her, their, your (usted) | Su hija es médica. | | soo | Her daughter is a doctor.
nuestro / nuestra | possessive | our | Nuestra casa es pequeña. | | NWES-tro | Our house is small.
mayor | adjective | older | Mi hermano mayor tiene 30 años. | | ma-YOR | My older brother is 30.
menor | adjective | younger | Mi hermana menor es estudiante. | | me-NOR | My younger sister is a student.`,
u5: `
cero | number | zero | cero grados | | SE-ro | zero degrees
cuatro | number | four | cuatro libros | | KWA-tro | four books
cinco | number | five | cinco pesos | | SEEN-ko | five pesos
seis | number | six | seis años | | seys | six years
siete | number | seven | siete días | | SYE-te | seven days
ocho | number | eight | Son las ocho. | | O-cho | It's eight o'clock.
nueve | number | nine | nueve meses | | NWE-be | nine months
once | number | eleven | once estudiantes | | ON-se | eleven students
doce | number | twelve | doce meses | | DO-se | twelve months
treinta | number | thirty | Tengo treinta años. | | TREYN-ta | I'm thirty.
cincuenta | number | fifty | cincuenta pesos | | seen-KWEN-ta | fifty pesos
hay | verb | there is, there are | Hay diez personas. | | ay | There are ten people.`,
u6: `
martes | noun (m) | Tuesday | El martes tengo clase. | | MAR-tes | On Tuesday I have class.
miércoles | noun (m) | Wednesday | Hoy es miércoles. | | MYER-ko-les | Today is Wednesday.
jueves | noun (m) | Thursday | El jueves voy al cine. | | HWE-bes | On Thursday I'm going to the cinema.
viernes | noun (m) | Friday | ¡Por fin es viernes! | | BYER-nes | It's Friday at last!
sábado | noun (m) | Saturday | El sábado descanso. | | SA-ba-do | On Saturday I rest.
domingo | noun (m) | Sunday | Los domingos como con mi familia. | | do-MEEN-go | On Sundays I have lunch with my family.
enero | noun (m) | January | Mi cumpleaños es en enero. | | e-NE-ro | My birthday is in January.
mayo | noun (m) | May | En mayo hace buen tiempo. | | MA-yo | In May the weather is good.
diciembre | noun (m) | December | Hoy es el 4 de diciembre. | | dee-SYEM-bre | Today is 4 December.
fin de semana | noun (m) | weekend | ¿Qué haces el fin de semana? | | feen de se-MA-na | What do you do at the weekend?
fiesta | noun (f) | party; holiday | Hay una fiesta el sábado. | | FYES-ta | There's a party on Saturday.
feliz | adjective | happy | ¡Feliz cumpleaños! | | fe-LEES | Happy birthday!`,
u7: `
minuto | noun (m) | minute | Cinco minutos, por favor. | | mee-NOO-to | Five minutes, please.
mediodía | noun (m) | midday, noon | Comemos al mediodía. | | me-dyo-DEE-a | We have lunch at midday.
medianoche | noun (f) | midnight | Me acuesto a medianoche. | | me-dya-NO-che | I go to bed at midnight.
ahora | adverb | now | Ahora estoy ocupado. | | a-O-ra | I'm busy now.
siempre | adverb | always | Siempre llego tarde. | | SYEM-pre | I'm always late.
nunca | adverb | never | Nunca bebo café. | | NOON-ka | I never drink coffee.
a veces | phrase | sometimes | A veces voy al cine. | | a BE-ses | Sometimes I go to the cinema.
empezar | verb | to begin | La clase empieza a las nueve. | | em-pe-SAR | The class begins at nine.
cerrado / cerrada | adjective | closed | El banco está cerrado. | | se-RRA-do | The bank is closed.
reloj | noun (m) | watch, clock | Mi reloj es nuevo. | | re-LOH | My watch is new.
pronto | adverb | soon | ¡Hasta pronto! | | PRON-to | See you soon!
abierto / abierta | adjective | open | La tienda está abierta. | | a-BYER-to | The shop is open.`,
u8: `
leche | noun (f) | milk | Café con leche, por favor. | | LE-che | White coffee, please.
carne | noun (f) | meat | No como carne. | | KAR-ne | I don't eat meat.
pollo | noun (m) | chicken | Quiero pollo con arroz. | | PO-lyo | I want chicken with rice.
pescado | noun (m) | fish (food) | Me gusta el pescado. | | pes-KA-do | I like fish.
arroz | noun (m) | rice | Arroz con verduras. | | a-RROS | Rice with vegetables.
fruta | noun (f) | fruit | Como mucha fruta. | | FROO-ta | I eat a lot of fruit.
manzana | noun (f) | apple | Una manzana roja. | | man-SA-na | A red apple.
huevo | noun (m) | egg | Desayuno dos huevos. | | WE-bo | I have two eggs for breakfast.
queso | noun (m) | cheese | Un sándwich de queso. | | KE-so | A cheese sandwich.
vino | noun (m) | wine | Un vaso de vino tinto. | | BEE-no | A glass of red wine.
desayuno | noun (m) | breakfast | El desayuno es a las ocho. | | de-sa-YOO-no | Breakfast is at eight.
hambre | noun (f) | hunger | Tengo hambre. | | AM-bre | I'm hungry.`,
u9: `
dinero | noun (m) | money | No tengo dinero. | | dee-NE-ro | I don't have any money.
tarjeta | noun (f) | card | ¿Puedo pagar con tarjeta? | | tar-HE-ta | Can I pay by card?
pagar | verb | to pay | Pago yo. | | pa-GAR | I'll pay.
camiseta | noun (f) | T-shirt | Una camiseta blanca. | | ka-mee-SE-ta | A white T-shirt.
pantalones | noun (m pl) | trousers | Estos pantalones son caros. | | pan-ta-LO-nes | These trousers are expensive.
zapatos | noun (m pl) | shoes | Quiero zapatos negros. | | sa-PA-tos | I want black shoes.
chaqueta | noun (f) | jacket | La chaqueta es grande. | | cha-KE-ta | The jacket is big.
talla | noun (f) | size (clothes) | ¿Qué talla tiene? | | TA-lya | What size are you?
blanco / blanca | adjective | white | una camisa blanca | | BLAN-ko | a white shirt
negro / negra | adjective | black | un carro negro | | NE-gro | a black car
rojo / roja | adjective | red | Me gusta el color rojo. | | RRO-ho | I like the colour red.
azul | adjective | blue | Tengo los ojos azules. | | a-SOOL | I have blue eyes.`,
u10: `
estación | noun (f) | station | La estación de tren está cerca. | | es-ta-SYON | The train station is near.
aeropuerto | noun (m) | airport | Voy al aeropuerto. | | a-e-ro-PWER-to | I'm going to the airport.
supermercado | noun (m) | supermarket | Compro en el supermercado. | | soo-per-mer-KA-do | I shop at the supermarket.
parque | noun (m) | park | Vamos al parque. | | PAR-ke | Let's go to the park.
museo | noun (m) | museum | El museo está en el centro. | | moo-SE-o | The museum is in the centre.
escuela | noun (f) | school | Mi escuela es grande. | | es-KWE-la | My school is big.
restaurante | noun (m) | restaurant | Es un restaurante italiano. | | res-tow-RAN-te | It's an Italian restaurant.
centro | noun (m) | centre | Vivo en el centro. | | SEN-tro | I live in the centre.
a la derecha | phrase | on the right | El banco está a la derecha. | | a la de-RE-cha | The bank is on the right.
a la izquierda | phrase | on the left | Gire a la izquierda. | | a la ees-KYER-da | Turn left.
todo recto | phrase | straight on | Siga todo recto. | | TO-do RREK-to | Go straight on.
enfrente de | phrase | opposite | Está enfrente del museo. | | en-FREN-te de | It's opposite the museum.`,
u11: `
salón | noun (m) | living room | Vemos la tele en el salón. | | sa-LON | We watch TV in the living room.
silla | noun (f) | chair | Hay cuatro sillas. | | SEE-lya | There are four chairs.
sofá | noun (m) | sofa | El sofá es cómodo. | | so-FA | The sofa is comfortable.
ventana | noun (f) | window | Abre la ventana, por favor. | | ben-TA-na | Open the window, please.
puerta | noun (f) | door | Cierra la puerta. | | PWER-ta | Close the door.
llave | noun (f) | key | ¿Dónde están las llaves? | | LYA-be | Where are the keys?
grande | adjective | big | Una casa grande. | | GRAN-de | A big house.
pequeño / pequeña | adjective | small | Mi habitación es pequeña. | | pe-KE-nyo | My room is small.
nuevo / nueva | adjective | new | Un departamento nuevo. | | NWE-bo | A new flat.
viejo / vieja | adjective | old | Un carro viejo. | | BYE-ho | An old car.
debajo de | phrase | under | El perro está debajo de la mesa. | | de-BA-ho de | The dog is under the table.
al lado de | phrase | next to | Al lado de la cama. | | al LA-do de | Next to the bed.`,
u12: `
conductor / conductora | noun | driver | El conductor es muy simpático. | | kon-dook-TOR | The driver is very nice.
bicicleta | noun (f) | bicycle | Voy en bicicleta. | | bee-see-KLE-ta | I go by bike.
billete / boleto | noun (m) | ticket | Un boleto de autobús, por favor. | | bo-LE-to | A bus ticket, please.
llegar | verb | to arrive | El tren llega a las tres. | | lye-GAR | The train arrives at three.
mapa | noun (m) | map | ¿Tienes un mapa de la ciudad? | | MA-pa | Do you have a map of the city?
viajar | verb | to travel | Me gusta viajar. | | bya-HAR | I like travelling.
parada | noun (f) | stop (bus) | La parada está aquí. | | pa-RA-da | The stop is here.
rápido / rápida | adjective | fast | El tren es rápido. | | RRA-pee-do | The train is fast.
lento / lenta | adjective | slow | El autobús es lento. | | LEN-to | The bus is slow.
adónde | question word | where to | ¿Adónde vas? | | a-DON-de | Where are you going?
tráfico | noun (m) | traffic | Hay mucho tráfico. | | TRA-fee-ko | There's a lot of traffic.
vacaciones | noun (f pl) | holidays | Voy de vacaciones. | | ba-ka-SYO-nes | I'm going on holiday.`,
u13: `
lluvia | noun (f) | rain | Hay mucha lluvia. | | LYOO-bya | There's a lot of rain.
nieve | noun (f) | snow | Me gusta la nieve. | | NYE-be | I like snow.
viento | noun (m) | wind | Hace mucho viento. | | BYEN-to | It's very windy.
nublado | adjective | cloudy | Está nublado. | | noo-BLA-do | It's cloudy.
primavera | noun (f) | spring | En primavera hay flores. | | pree-ma-BE-ra | In spring there are flowers.
otoño | noun (m) | autumn | El otoño es bonito. | | o-TO-nyo | Autumn is pretty.
grado | noun (m) | degree | Hace diez grados. | | GRA-do | It's ten degrees.
temperatura | noun (f) | temperature | La temperatura es alta. | | tem-pe-ra-TOO-ra | The temperature is high.
playa | noun (f) | beach | Vamos a la playa. | | PLA-ya | Let's go to the beach.
montaña | noun (f) | mountain | Me gusta la montaña. | | mon-TA-nya | I like the mountains.
mucho / mucha | adjective | a lot of | Hace mucho frío. | | MOO-cho | It's very cold.
bueno / buena | adjective | good | Hace buen tiempo. | | BWE-no | The weather is good.`,
u14: `
despertarse | verb | to wake up | Me despierto a las seis. | | des-per-TAR-se | I wake up at six.
vestirse | verb | to get dressed | Me visto rápido. | | bes-TEER-se | I get dressed quickly.
lavarse | verb | to wash (yourself) | Me lavo los dientes. | | la-BAR-se | I brush my teeth.
dormir | verb | to sleep | Duermo ocho horas. | | dor-MEER | I sleep eight hours.
volver | verb | to come back, return | Vuelvo a casa a las seis. | | bol-BER | I come home at six.
oficina | noun (f) | office | Trabajo en una oficina. | | o-fee-SEE-na | I work in an office.
gimnasio | noun (m) | gym | Voy al gimnasio. | | heem-NA-syo | I go to the gym.
primero | adverb | first | Primero me ducho. | | pree-ME-ro | First I have a shower.
después | adverb | then, afterwards | Después desayuno. | | des-PWES | Then I have breakfast.
normalmente | adverb | usually | Normalmente ceno a las ocho. | | nor-mal-MEN-te | I usually have dinner at eight.
cansado / cansada | adjective | tired | Estoy muy cansada. | | kan-SA-do | I'm very tired.
ocupado / ocupada | adjective | busy | Hoy estoy ocupado. | | o-koo-PA-do | I'm busy today.`,
u15: `
escuchar | verb | to listen (to) | Escucho música. | | es-koo-CHAR | I listen to music.
jugar | verb | to play (a game, a sport) | Juego al tenis. | | hoo-GAR | I play tennis.
ver | verb | to see, to watch | Veo una película. | | ber | I'm watching a film.
película | noun (f) | film | Es una película divertida. | | pe-LEE-koo-la | It's a funny film.
libro | noun (m) | book | Leo un libro. | | LEE-bro | I'm reading a book.
correr | verb | to run | Corro en el parque. | | ko-RRER | I run in the park.
cantar | verb | to sing | Me gusta cantar. | | kan-TAR | I like singing.
pasear | verb | to go for a walk | Paseo con mi perro. | | pa-se-AR | I go for a walk with my dog.
encantar | verb | to love (a thing) | Me encanta el chocolate. | | en-kan-TAR | I love chocolate.
hacer | verb | to do, to make | ¿Qué haces? | | a-SER | What are you doing?
tiempo libre | noun (m) | free time | No tengo tiempo libre. | | TYEM-po LEE-bre | I have no free time.
juntos / juntas | adjective | together | Vamos juntos. | | HOON-tos | Let's go together.`,
u16: `
aprender | verb | to learn | Aprendo español. | | a-pren-DER | I am learning Spanish.
escribir | verb | to write | Escribo un correo. | | es-kree-BEER | I'm writing an email.
dibujar | verb | to draw | Mi hijo dibuja muy bien. | | dee-boo-HAR | My son draws very well.
tocar | verb | to play (an instrument) | Toco la guitarra. | | to-KAR | I play the guitar.
repetir | verb | to repeat | ¿Puede repetir? | | rre-pe-TEER | Can you repeat?
fácil | adjective | easy | El español es fácil. | | FA-seel | Spanish is easy.
difícil | adjective | difficult | Es un poco difícil. | | dee-FEE-seel | It's a bit difficult.
ayudar | verb | to help | ¿Me puedes ayudar? | | a-yoo-DAR | Can you help me?
pregunta | noun (f) | question | Tengo una pregunta. | | pre-GOON-ta | I have a question.
palabra | noun (f) | word | ¿Qué significa esta palabra? | | pa-LA-bra | What does this word mean?
mal | adverb | badly | Canto muy mal. | | mal | I sing very badly.
nada | pronoun | nothing | No entiendo nada. | | NA-da | I don't understand anything.`,
u17: `
mandar | verb | to send | Te mando una foto. | | man-DAR | I'll send you a photo.
correo electrónico | noun (m) | email | Te escribo un correo electrónico. | | ko-RRE-o e-lek-TRO-nee-ko | I'll write you an email.
dirección | noun (f) | address | ¿Cuál es tu dirección? | | dee-rek-SYON | What's your address?
foto | noun (f) | photo | Una foto de mi familia. | | FO-to | A photo of my family.
invitar | verb | to invite | Te invito a cenar. | | een-bee-TAR | I'm inviting you to dinner.
venir | verb | to come | ¿Quieres venir? | | be-NEER | Do you want to come?
mejor | adjective | best, better | Es mi mejor amigo. | | me-HOR | He's my best friend.
claro | adverb | of course | ¡Claro que sí! | | KLA-ro | Of course!
bueno | word | OK | ¡Bueno, nos vemos! | | BWE-no | OK, see you!
nos vemos | phrase | see you | Nos vemos el lunes. | | nos BE-mos | See you on Monday.
mañana por la tarde | phrase | tomorrow afternoon | Te llamo mañana por la tarde. | | ma-NYA-na por la TAR-de | I'll call you tomorrow afternoon.
esta noche | phrase | tonight | ¿Qué haces esta noche? | | ES-ta NO-che | What are you doing tonight?`,
u18: `
limpiar | verb | to clean | Limpié la cocina. | | leem-PYAR | I cleaned the kitchen.
perder | verb | to lose | Perdí las llaves. | | per-DER | I lost my keys.
olvidar | verb | to forget | Olvidé tu número. | | ol-bee-DAR | I forgot your number.
encontrar | verb | to find | ¿Encontraste las llaves? | | en-kon-TRAR | Did you find the keys?
ganar | verb | to win; to earn | Ganamos el partido. | | ga-NAR | We won the match.
recibir | verb | to receive | Recibí tu mensaje. | | rre-see-BEER | I received your message.
aprobar | verb | to pass (an exam) | Aprobé el examen. | | a-pro-BAR | I passed the exam.
pasado / pasada | adjective | last (week, year) | El año pasado fui a México. | | pa-SA-do | Last year I went to Mexico.
este año | phrase | this year | Este año viajé mucho. | | ES-te A-nyo | I travelled a lot this year.
alguna vez | phrase | ever | ¿Fuiste alguna vez a México? | | al-GOO-na bes | Did you ever go to Mexico?
mercado | noun (m) | market | El mercado está cerrado. | | mer-KA-do | The market is closed.
examen | noun (m) | exam | Ayer tuve un examen. | | ek-SA-men | I had an exam yesterday.`,
u19: `
sopa | noun (f) | soup | Una sopa de verduras. | | SO-pa | A vegetable soup.
ensalada | noun (f) | salad | Una ensalada mixta. | | en-sa-LA-da | A mixed salad.
papas fritas | noun (f pl) | chips, fries | Pollo con papas fritas. | | PA-pas FREE-tas | Chicken and chips.
botella | noun (f) | bottle | Una botella de agua. | | bo-TE-lya | A bottle of water.
vaso | noun (m) | glass | Un vaso de leche. | | BA-so | A glass of milk.
plato | noun (m) | plate; dish | Es mi plato favorito. | | PLA-to | It's my favourite dish.
reservar | verb | to book | Quiero reservar una mesa. | | rre-ser-BAR | I'd like to book a table.
de segundo | phrase | as a main course | De segundo, pescado. | | de se-GOON-do | As a main course, fish.
para mí | phrase | for me | Para mí, una ensalada. | | PA-ra mee | For me, a salad.
propina | noun (f) | tip | Dejamos propina. | | pro-PEE-na | We leave a tip.
sed | noun (f) | thirst | Tengo sed. | | sed | I'm thirsty.
picante | adjective | spicy, hot | La comida mexicana es picante. | | pee-KAN-te | Mexican food is spicy.`
});

/* IF Lingo · Spanish A1 extras: one listening lesson for every unit, and the level test (DELE A1 style topics).
   Original IF Academy scripts, read by the device's Spanish voice (Latin America); the script can be opened on the screen. */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var L = function (uid, title, intro, script, ex) { IFX.listening('es-la-a1', uid, { title: title, intro: intro, script: script, ex: ex }); };
  var lu = 'Lucía', ca = 'Carlos', an = 'Ana', pr = 'Profesora';

  L('u0', 'Is it a hotel?', 'A tourist asks about the buildings in a street.', [
    m(ca, '¿Es un hotel?'), f(lu, 'No, es un hospital.'), m(ca, '¿Y eso? ¿Es un café?'), f(lu, 'Sí, es un café. El hotel está allí.')],
    [K.mc('What is the first building?', ['a hospital', 'a hotel', 'a café'], 0), K.tf('The second building is a café.', true), K.mc('Where is the hotel?', ['there (allí)', 'here (aquí)', 'nobody knows'], 0)]);
  L('u1', 'Good morning', 'A student meets her teacher.', [
    f(lu, 'Buenos días, profesora.'), f(pr, 'Buenos días, Lucía. ¿Cómo estás?'), f(lu, 'Muy bien, gracias. ¿Y usted?'), f(pr, 'Bien, gracias. ¡Hasta luego!'), f(lu, '¡Adiós!')],
    [K.mc('What time of day is it?', ['morning', 'afternoon', 'night'], 0), K.mc('How is Lucía?', ['very well', 'so-so', 'not well'], 0), K.tf('Lucía uses “usted” with the teacher.', true)]);
  L('u2', 'What’s his name?', 'Two students talk about a new classmate.', [
    f(an, '¿Quién es él?'), m(ca, 'Es un compañero nuevo.'), f(an, '¿Cómo se llama?'), m(ca, 'Se llama Diego. Es estudiante de medicina.')],
    [K.mc('What is the new student’s name?', ['Diego', 'Carlos', 'Ana'], 0), K.mc('What does he study?', ['medicine', 'Spanish', 'English'], 0), K.tf('Diego is a teacher.', false)]);
  L('u3', 'Where are you from?', 'Two people meet at a language school.', [
    f(lu, 'Hola, ¿de dónde eres?'), m('Ruslán', 'Soy de Kazajistán. ¿Y tú?'), f(lu, 'Soy mexicana. ¿Hablas español?'), m('Ruslán', 'Sí, un poco. Hablo kazajo, ruso e inglés.')],
    [K.mc('Where is Ruslan from?', ['Kazakhstan', 'Russia', 'Mexico'], 0), K.mc('What nationality is Lucía?', ['Mexican', 'Kazakh', 'English'], 0), K.tf('Ruslan speaks four languages.', true)]);
  L('u4', 'My family', 'Carlos talks about his family.', [
    m(ca, 'Mi familia es pequeña. Mi padre se llama Juan y mi madre se llama Rosa.'), m(ca, 'Tengo una hermana, Marta. Tiene quince años.'), m(ca, 'No tengo hermanos. Mis abuelos viven con nosotros.')],
    [K.mc('What is his mother’s name?', ['Rosa', 'Marta', 'Juan'], 0), K.mc('How old is his sister?', ['15', '50', '5'], 0), K.tf('His grandparents live with them.', true)]);
  L('u5', 'Phone numbers', 'A receptionist checks some details.', [
    f('Recepcionista', '¿Su nombre, por favor?'), m(ca, 'Carlos Pérez.'), f('Recepcionista', '¿Cuántos años tiene?'), m(ca, 'Treinta y dos.'), f('Recepcionista', '¿Su número de teléfono?'), m(ca, 'Seis, cuarenta y ocho, quince, veintidós, noventa.')],
    [K.mc('How old is Carlos?', ['32', '23', '42'], 0), K.mc('What is his surname?', ['Pérez', 'Carlos', 'García'], 0), K.mc('His number is…', ['6 48 15 22 90', '6 84 50 22 19', '6 48 50 12 90'], 0)]);
  L('u6', 'When is your birthday?', 'Two friends compare birthdays.', [
    f(an, 'Carlos, ¿cuándo es tu cumpleaños?'), m(ca, 'Es el veinte de marzo. ¿Y el tuyo?'), f(an, 'El mío es el cinco de diciembre... ¡mañana!'), m(ca, '¡Feliz cumpleaños!')],
    [K.mc('When is Carlos’s birthday?', ['20 March', '5 December', '20 May'], 0), K.mc('When is Ana’s birthday?', ['5 December', '20 March', 'today'], 0), K.tf('Ana’s birthday is tomorrow.', true)]);
  L('u7', 'What time is it?', 'Two colleagues check the time before a meeting.', [
    f(an, 'Perdona, ¿qué hora es?'), m(ca, 'Son las diez menos cuarto.'), f(an, '¿A qué hora es la reunión?'), m(ca, 'A las diez y media.'), f(an, 'Bien, tengo tiempo para un café.')],
    [K.mc('What time is it?', ['9:45', '10:15', '10:45'], 0), K.mc('When is the meeting?', ['10:30', '10:00', '9:30'], 0), K.tf('Ana has time for a coffee.', true)]);
  L('u8', 'In a café', 'A customer orders breakfast.', [
    m('Mesero', 'Buenos días. ¿Qué desea?'), f(lu, 'Un café con leche y una tostada, por favor.'), m('Mesero', '¿Algo más?'), f(lu, 'Sí, un jugo de naranja.'), m('Mesero', 'Muy bien.')],
    [K.mc('What does Lucía drink?', ['white coffee and orange juice', 'tea', 'water'], 0), K.mc('What does she eat?', ['toast', 'a sandwich', 'nothing'], 0), K.tf('She orders two things to drink.', true)]);
  L('u9', 'How much is it?', 'A customer buys shoes.', [
    m(ca, 'Perdone, ¿cuánto cuestan estos zapatos?'), f('Dependienta', 'Cuestan mil doscientos pesos.'), m(ca, 'Son un poco caros. ¿Y esos?'), f('Dependienta', 'Esos son más baratos: ochocientos pesos.'), m(ca, 'Vale, me llevo esos.')],
    [K.mc('How much are the first shoes?', ['1,200 pesos', '800 pesos', '200 pesos'], 0), K.mc('Which shoes does Carlos buy?', ['the cheaper ones', 'the first ones', 'none'], 0), K.tf('Carlos thinks the first shoes are cheap.', false)]);
  L('u10', 'Where is the pharmacy?', 'A tourist asks for directions.', [
    f(an, 'Perdone, ¿hay una farmacia por aquí?'), m('Señor', 'Sí, hay una en la calle Sol.'), f(an, '¿Está lejos?'), m('Señor', 'No, está cerca. Todo recto y a la derecha, al lado del banco.'), f(an, 'Muchas gracias.')],
    [K.mc('What is Ana looking for?', ['a pharmacy', 'a bank', 'the station'], 0), K.mc('Where is it?', ['straight on and right, next to the bank', 'on the left, opposite the bank', 'far, by bus'], 0), K.tf('The pharmacy is far.', false)]);
  L('u11', 'Where are my keys?', 'Carlos can’t find his keys.', [
    m(ca, 'Mamá, ¿dónde están mis llaves?'), f('Madre', '¿No están en la mesa de la cocina?'), m(ca, 'No, en la mesa no están.'), f('Madre', 'Mira debajo del sofá.'), m(ca, '¡Sí, aquí están!')],
    [K.mc('What is Carlos looking for?', ['his keys', 'his phone', 'his wallet'], 0), K.mc('Where are they?', ['under the sofa', 'on the kitchen table', 'in the bedroom'], 0), K.tf('The keys were on the table.', false)]);
  L('u12', 'How do you get to work?', 'Two colleagues talk about transport.', [
    f(an, '¿Cómo vas al trabajo?'), m(ca, 'Normalmente voy en metro. ¿Y tú?'), f(an, 'Yo voy a pie, vivo muy cerca.'), m(ca, '¡Qué suerte! El metro tarda cuarenta minutos.')],
    [K.mc('How does Carlos usually go to work?', ['by metro', 'on foot', 'by car'], 0), K.mc('How does Ana go?', ['on foot', 'by bus', 'by bike'], 0), K.mc('How long is Carlos’s trip?', ['40 minutes', '14 minutes', '4 minutes'], 0)]);
  L('u13', 'The weather forecast', 'Listen to tomorrow’s weather.', [
    f('Radio', 'Mañana en Madrid hace sol y calor, treinta grados.'), f('Radio', 'En Barcelona llueve por la tarde.'), f('Radio', 'Y en el norte hace frío y viento, doce grados.')],
    [K.mc('What is the weather in Madrid?', ['sunny and hot', 'rainy', 'cold and windy'], 0), K.mc('Where will it rain?', ['Barcelona', 'Madrid', 'the north'], 0), K.mc('What is the temperature in the north?', ['12°', '30°', '20°'], 0)]);
  L('u14', 'My day', 'Ana talks about her routine.', [
    f(an, 'Me levanto a las siete y me ducho.'), f(an, 'Desayuno a las siete y media y voy a la oficina.'), f(an, 'Trabajo de nueve a cinco. Después voy al gimnasio.'), f(an, 'Ceno a las ocho y me acuesto a las once.')],
    [K.mc('When does Ana get up?', ['7:00', '7:30', '9:00'], 0), K.mc('What does she do after work?', ['goes to the gym', 'goes home', 'has dinner'], 0), K.tf('She goes to bed at eleven.', true)]);
  L('u15', 'What do you like?', 'Two friends talk about free time.', [
    m(ca, '¿Te gusta el fútbol?'), f(lu, 'No, no me gusta nada. Me gusta bailar.'), m(ca, 'A mí también me gusta bailar.'), f(lu, '¿Vamos a bailar el sábado?'), m(ca, '¡Claro!')],
    [K.mc('Does Lucía like football?', ['No, not at all.', 'Yes, a lot.', 'A little.'], 0), K.mc('What do they both like?', ['dancing', 'football', 'films'], 0), K.mc('When will they go dancing?', ['Saturday', 'Friday', 'Sunday'], 0)]);
  L('u16', 'Can you cook?', 'Two flatmates talk.', [
    f(lu, '¿Sabes cocinar?'), m(ca, 'Sí, un poco. Sé hacer pasta y tortilla.'), f(lu, 'Yo no sé cocinar nada.'), m(ca, 'Esta noche no puedo cenar en casa, pero mañana cocino yo.')],
    [K.mc('What can Carlos cook?', ['pasta and tortilla', 'nothing', 'fish'], 0), K.tf('Lucía can cook well.', false), K.mc('When will Carlos cook?', ['tomorrow', 'tonight', 'on Sunday'], 0)]);
  L('u17', 'A phone call', 'Ana calls her friend.', [
    m(ca, '¿Bueno?'), f(an, 'Hola, Carlos, soy Ana.'), m(ca, '¡Hola, Ana! ¿Qué tal?'), f(an, 'Bien. Oye, ¿qué vas a hacer el domingo?'), m(ca, 'Nada especial.'), f(an, 'Vamos a hacer una comida en mi casa. ¿Quieres venir?'), m(ca, '¡Claro! Te llamo el sábado.')],
    [K.mc('What is Carlos doing on Sunday?', ['nothing special', 'working', 'travelling'], 0), K.mc('What is Ana planning?', ['a lunch at her home', 'a party at a bar', 'a trip'], 0), K.tf('Carlos will call on Saturday.', true)]);
  L('u18', 'What did you do at the weekend?', 'Two friends meet on Monday.', [
    f(an, '¿Qué hiciste el fin de semana?'), m(ca, 'El sábado trabajé y el domingo fui al cine.'), f(an, '¿Qué película viste?'), m(ca, 'Vi una comedia muy divertida.')],
    [K.mc('What did Carlos do on Saturday?', ['He worked.', 'He went to the cinema.', 'He rested.'], 0), K.tf('Carlos saw a comedy.', true), K.mc('What did Carlos do on Sunday?', ['He went to the cinema.', 'He worked.', 'He visited family.'], 0)]);
  L('u19', 'At the restaurant', 'Two friends order dinner.', [
    m('Mesero', 'Buenas noches. ¿Qué van a pedir?'), f(lu, 'De primero, una sopa. De segundo, pollo con papas.'), m(ca, 'Para mí, una ensalada y pescado.'), m('Mesero', '¿Y para beber?'), f(lu, 'Una botella de agua, por favor.')],
    [K.mc('What does Lucía have as a main course?', ['chicken with potatoes', 'fish', 'salad'], 0), K.mc('What does Carlos order?', ['salad and fish', 'soup and chicken', 'only water'], 0), K.tf('They order wine.', false)]);

  /* Level test: 30 questions, 25 minutes. */
  var n = 0, T = function (q, right, w1, w2) { var o = [w1, w2]; o.splice(n++ % 3, 0, right); return { t: 'mc', q: q, o: o, a: o.indexOf(right) }; };
  var IDS = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19'];
  IFX.units('es-la-a1', [{ id: 't1', title: 'Spanish A1 level test', topic: 'Level test', lessons: [{ id: 't', type: 'test', title: 'Spanish A1 level test (Latin America)', mins: 25, ex: [
    T('The letter h in “hotel” is…', 'silent', 'like English h', 'like j'), T('“gracias” means…', 'thank you', 'please', 'goodbye'), T('How are you? (polite) = …', '¿Cómo está usted?', '¿Cómo estás tú?', '¿Qué tal tú?'),
    T('Me ___ Carlos.', 'llamo', 'llama', 'llamas'), T('Nosotros ___ estudiantes.', 'somos', 'son', 'estamos'), T('She is Russian. = Es ___.', 'rusa', 'ruso', 'Rusa'),
    T('I have two brothers. = ___ dos hermanos.', 'Tengo', 'Soy', 'Hay'), T('I am 20. = …', 'Tengo veinte años.', 'Soy veinte años.', 'Estoy veinte.'), T('45 = …', 'cuarenta y cinco', 'cincuenta y cuatro', 'cuatro y cinco'),
    T('4 December = …', 'el cuatro de diciembre', 'el diciembre cuatro', 'cuatro de Diciembre'), T('It is 1:00. = …', 'Es la una.', 'Son la una.', 'Es las una.'), T('I want a tea. = ___ un té.', 'Quiero', 'Quiere', 'Quieres'),
    T('We eat at two. = ___ a las dos.', 'Comemos', 'Comen', 'Como'), T('How much are these shoes? = ¿Cuánto ___ estos zapatos?', 'cuestan', 'cuesta', 'cuestas'), T('this T-shirt = ___ camiseta', 'esta', 'este', 'esto'),
    T('Where is the bank? = ¿Dónde ___ el banco?', 'está', 'es', 'hay'), T('Is there a pharmacy? = ¿___ una farmacia?', 'Hay', 'Está', 'Es'), T('I’m going to the bank. = Voy ___ banco.', 'al', 'a el', 'del'),
    T('The cat is under the table. = El gato está ___ la mesa.', 'debajo de', 'encima de', 'entre'), T('by train = ___ tren', 'en', 'a', 'por'), T('It is very cold. = Hace ___ frío.', 'mucho', 'muy', 'mucha'),
    T('I get up at 7. = ___ levanto a las siete.', 'Me', 'Se', 'Te'), T('I go to bed at 11. = Me ___ a las once.', 'acuesto', 'acosto', 'acostar'), T('I like cats. = Me ___ los gatos.', 'gustan', 'gusta', 'gusto'),
    T('—No me gusta. —Me neither. = …', 'A mí tampoco.', 'A mí también.', 'Yo no.'), T('I can swim (I know how). = ___ nadar.', 'Sé', 'Puedo', 'Soy'), T('I’m going to call Ana. = ___ a llamar a Ana.', 'Voy', 'Soy', 'He'),
    T('Yesterday I worked a lot. = Ayer ___ mucho.', 'trabajé', 'trabajo', 'trabajó'), T('mobile phone = …', 'celular', 'teléfono rojo', 'mensaje'), T('The bill, please. = …', 'La cuenta, por favor.', 'La carta, por favor.', 'El dinero, por favor.')] }] }]);
  IFX.order('es-la-a1', IDS.concat(['t1']));
})();
