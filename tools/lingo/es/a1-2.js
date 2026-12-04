(function () {
  var k = IFX.k;
  IFX.make('es-a1', [
    { id: 'u10', t: 'La ciudad · In town', topic: 'Places',
      v: ['Places in town', `
estar | verb | to be (place, how you feel) | ¿Dónde está el banco? | | es-TAR | Where is the bank?
dónde | question word | where | ¿Dónde estás? | | DON-de | Where are you?
banco | noun (m) | bank | El banco está cerca. | | BAN-ko | The bank is near.
farmacia | noun (f) | chemist's, pharmacy | ¿Hay una farmacia por aquí? | | far-MA-{{thya|sya}} | Is there a pharmacy around here?
calle | noun (f) | street | Vivo en la calle Mayor. | | KA-lye | I live on Mayor Street.
plaza | noun (f) | square | La plaza es muy bonita. | | PLA-{{tha|sa}} | The square is very pretty.
cerca | adverb | near | La estación está cerca. | | {{THER-ka|SER-ka}} | The station is near.
lejos | adverb | far | El aeropuerto está lejos. | | LE-hos | The airport is far.`],
      g: ['estar for places; hay or está?', '<p><b>estar</b> = to be, for <b>where</b> something is and <b>how</b> you are: <b>estoy</b>, <b>estás</b>, <b>está</b>, estamos, {{estáis, |}}<b>están</b>.</p><ul><li>¿Dónde <b>está</b> la farmacia? — <b>Está</b> en la calle Mayor.</li><li>¿Cómo <b>estás</b>? — <b>Estoy</b> bien.</li></ul><p><b>hay</b> = there is (something new, with un / una / numbers): <b>Hay</b> un banco cerca. · <b>está</b> = it is (a thing we know, with el / la): <b>El</b> banco <b>está</b> cerca.</p><p><b>a</b> + <b>el</b> = <b>al</b>: Voy <b>al</b> banco. · <b>de</b> + <b>el</b> = <b>del</b>: cerca <b>del</b> hotel.</p>', [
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
{{piso|departamento}} | noun (m) | flat, apartment | Vivo en un {{piso|departamento}} pequeño. | | {{PEE-so|de-par-ta-MEN-to}} | I live in a small flat.
cocina | noun (f) | kitchen | La cocina es grande. | | ko-{{THEE|SEE}}-na | The kitchen is big.
{{dormitorio|recámara}} | noun | bedroom | Mi {{dormitorio|recámara}} es azul. | | {{dor-mee-TO-ryo|re-KA-ma-ra}} | My bedroom is blue.
baño | noun (m) | bathroom | ¿Dónde está el baño? | | BA-nyo | Where is the bathroom?
mesa | noun (f) | table | Las llaves están en la mesa. | | ME-sa | The keys are on the table.
cama | noun (f) | bed | El gato está en la cama. | | KA-ma | The cat is on the bed.
vivir | verb | to live | ¿Dónde vives? | | bee-BEER | Where do you live?`],
      g: ['Where things are; verbs ending in -ir', '<p>Position words + <b>de</b>: <b>encima de</b> on top of · <b>debajo de</b> under · <b>al lado de</b> next to · <b>delante de</b> in front of · <b>detrás de</b> behind · <b>entre</b> between · <b>en</b> in, on.</p><ul><li>El gato está <b>debajo de la</b> mesa.</li><li>La silla está <b>al lado del</b> sofá. (de + el = del)</li></ul><p>Regular <b>-ir</b> verbs (vivir, escribir, abrir): viv<b>o</b>, viv<b>es</b>, viv<b>e</b>, viv<b>imos</b>, {{viv<b>ís</b>, |}}viv<b>en</b>.</p>{{|<p>In Latin America the word for bedroom changes from country to country: <b>recámara</b> (Mexico), <b>cuarto</b> or <b>habitación</b> (most countries), <b>pieza</b> (Chile, Argentina).</p>}}', [
        k.mc('The cat is under the bed. = El gato está ___ la cama.', ['debajo de', 'encima de', 'detrás'], 0),
        k.mc('next to the sofa = al lado ___ sofá', ['del', 'de el', 'al'], 0),
        k.mc('We live in Kostanay. = ___ en Kostanái.', ['Vivimos', 'Viven', 'Vivo'], 0),
        k.mc('flat, apartment = …', ['{{piso|departamento}}', 'cocina', 'baño'], 0),
        k.tf('“encima de” means “on top of”.', true),
        k.ord('Las llaves están encima de la mesa')]],
      r: ['My flat', 'Vivo en un {{piso|departamento}} en el centro de la ciudad. No es muy grande: tiene una cocina, un salón, un baño y dos {{dormitorios|recámaras}}. Mi {{dormitorio|recámara}} es pequeño{{|a}}, pero tiene una ventana grande. En el salón hay un sofá, una mesa y una televisión. ¡Me gusta mucho mi casa!\n\n(el centro = the centre · el salón = the living room · pequeño = small · pero = but · la ventana = the window)', [
        k.mc('How many bedrooms are there?', ['2', '1', '3'], 0), k.mc('What is in the living room?', ['a sofa, a table and a TV', 'a bed', 'a cooker'], 0), k.tf('The flat is very big.', false)]] },

    { id: 'u12', t: '¿Cómo vas? · Getting around', topic: 'Transport',
      v: ['Transport', `
ir | verb | to go | Voy a Madrid. | | eer | I'm going to Madrid.
{{coche|carro}} | noun (m) | car | Voy en {{coche|carro}}. | | {{KO-che|KA-rro}} | I go by car.
autobús | noun (m) | bus | ¿A qué hora sale el autobús? | | ow-to-BOOS | What time does the bus leave?
metro | noun (m) | underground, metro | Voy al trabajo en metro. | | ME-tro | I go to work by metro.
tren | noun (m) | train | El tren llega a las seis. | | tren | The train arrives at six.
avión | noun (m) | plane | Viajo en avión. | | a-BYON | I travel by plane.
a pie | phrase | on foot | Voy a la escuela a pie. | | a pye | I walk to school.
{{coger|tomar}} | verb | to take (a bus, a taxi) | Vamos a {{coger|tomar}} un taxi. | | {{ko-HER|to-MAR}} | Let's take a taxi.`],
      g: ['ir a + place; en + transport', '<p><b>ir</b> (to go) is irregular: <b>voy</b>, <b>vas</b>, <b>va</b>, <b>vamos</b>, {{<b>vais</b>, |}}<b>van</b>.</p><ul><li><b>ir a</b> + place: Voy <b>a</b> Astana. Voy <b>al</b> centro.</li><li><b>en</b> + transport: Voy <b>en</b> tren / <b>en</b> autobús / <b>en</b> {{coche|carro}}. But: <b>a pie</b> (on foot).</li></ul><p>¿<b>Cómo</b> vas al trabajo? How do you get to work? · ¿<b>Adónde</b> vas? Where are you going?</p><p>{{<b>coger</b> = to take (a bus, a taxi). In Latin America people say <b>tomar</b>: coger is a rude word there!|<b>tomar</b> = to take (a bus, a taxi). In Spain people say <b>coger</b>, but in most of Latin America that word is rude: always say tomar.}}</p>', [
        k.mc('We are going to the airport. = ___ al aeropuerto.', ['Vamos', 'Van', 'Voy'], 0),
        k.mc('by train = ___ tren', ['en', 'a', 'con'], 0),
        k.mc('on foot = …', ['a pie', 'en pie', 'por pie'], 0),
        k.mc('How do you get to work? = ¿___ vas al trabajo?', ['Cómo', 'Dónde', 'Qué'], 0),
        k.tf('“{{coger|tomar}} un taxi” means “to take a taxi”.', true),
        k.ord('Voy al trabajo en metro')]],
      r: ['Going to work', 'Me llamo Ana. Vivo en {{Madrid|Ciudad de México}} y trabajo en una oficina en el centro. Todos los días voy al trabajo en metro: es rápido y barato. Mi marido va en {{coche|carro}}, pero siempre hay mucho tráfico. Los fines de semana vamos al parque a pie. En verano viajamos a la playa en {{tren|autobús}}.\n\n(rápido = fast · mi marido = my husband · siempre = always · los fines de semana = at weekends · la playa = the beach)', [
        k.mc('How does Ana go to work?', ['by metro', 'by car', 'on foot'], 0), k.mc('What is the problem with the car?', ['There is a lot of traffic.', 'It is expensive.', 'It is old.'], 0), k.mc('How do they go to the beach?', ['{{by train|by bus}}', 'by plane', 'on foot'], 0)]] },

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
      r: ['Kostanay and {{Málaga|Cancún}}', '— Hola, Diego. ¿Qué tiempo hace en {{Málaga|Cancún}}?\n\n— ¡Hace sol y mucho calor! Estamos a {{veinte|treinta}} grados. ¿Y en Kostanái?\n\n— Aquí hace mucho frío: veinte grados bajo cero. Y nieva.\n\n— ¡Qué frío! ¿Te gusta el invierno?\n\n— Sí, me gusta la nieve, pero el invierno es muy largo.\n\n(grados = degrees · bajo cero = below zero · la nieve = the snow · largo = long)', [
        k.mc('What is the weather like in {{Málaga|Cancún}}?', ['sunny and hot', 'cold and snowy', 'rainy'], 0), k.mc('What is the temperature in Kostanay?', ['−20°', '20°', '0°'], 0), k.tf('The speaker in Kostanay likes the snow.', true)]] },

    { id: 'u14', t: 'Mi día · My day', topic: 'Daily routine',
      v: ['Daily routine', `
levantarse | verb | to get up | Me levanto a las siete. | | le-ban-TAR-se | I get up at seven.
ducharse | verb | to have a shower | Me ducho por la mañana. | | doo-CHAR-se | I shower in the morning.
desayunar | verb | to have breakfast | Desayuno café y tostadas. | | de-sa-yoo-NAR | I have coffee and toast for breakfast.
trabajar | verb | to work | Trabajo en un hospital. | | tra-ba-HAR | I work in a hospital.
{{la comida|almorzar}} | {{noun (f)|verb}} | {{lunch (the main meal, at about 2 pm)|to have lunch}} | {{La comida es a las dos.|Almuerzo a la una.}} | | {{la ko-MEE-da|al-mor-SAR}} | {{Lunch is at two.|I have lunch at one.}}
cenar | verb | to have dinner | Cenamos a las {{nueve|ocho}}. | | {{the-NAR|se-NAR}} | We have dinner at {{nine|eight}}.
acostarse | verb | to go to bed | Me acuesto a las once. | | a-kos-TAR-se | I go to bed at eleven.
todos los días | phrase | every day | Estudio español todos los días. | | TO-dos los DEE-as | I study Spanish every day.`],
      g: ['Reflexive verbs: me levanto, te duchas', '<p>Some verbs have <b>se</b> at the end: levantar<b>se</b>, duchar<b>se</b>, llamar<b>se</b>. The <b>se</b> changes and goes <b>before</b> the verb:</p><table><tr><td><b>me</b> levanto</td><td><b>nos</b> levantamos</td></tr><tr><td><b>te</b> levantas</td><td>{{<b>os</b> levantáis|<b>se</b> levantan (ustedes)}}</td></tr><tr><td><b>se</b> levanta</td><td><b>se</b> levantan</td></tr></table><p><b>acostarse</b> changes o → ue: me <b>acuesto</b>, te <b>acuestas</b>, se <b>acuesta</b> (but nos acostamos).</p><p>Order of the day: <b>primero</b> (first) · <b>después</b> (then, after) · <b>luego</b> (then) · <b>por último</b> (finally).</p>', [
        k.mc('I get up at 7. = ___ levanto a las siete.', ['Me', 'Se', 'Te'], 0),
        k.mc('She has a shower. = ___ ducha.', ['Se', 'Me', 'Te'], 0),
        k.mc('I go to bed at 11. = Me ___ a las once.', ['acuesto', 'acosto', 'acuesta'], 0),
        k.mc('First I have breakfast, ___ I go to work.', ['después', 'primero', 'todos'], 0),
        k.tf('“cenar” means “to have dinner”.', true),
        k.ord('Nos levantamos a las siete')]],
      r: ['A day in the life', 'Me llamo Pablo y soy enfermero. Todos los días me levanto a las seis. Primero me ducho y después desayuno un café con tostadas. Voy al hospital en autobús y trabajo de ocho a {{tres|cuatro}}. {{Como|Almuerzo}} en el hospital. Por la tarde voy al gimnasio. Ceno con mi familia a las {{nueve|ocho}} y me acuesto a las once.\n\n(enfermero = nurse · tostadas = toast · el gimnasio = the gym)', [
        k.mc('What is Pablo’s job?', ['nurse', 'doctor', 'teacher'], 0), k.mc('What does he do in the afternoon?', ['He goes to the gym.', 'He sleeps.', 'He studies.'], 0), k.tf('He goes to bed at ten.', false)]] },

    { id: 'u15', t: 'Me gusta · Free time', topic: 'Hobbies',
      v: ['Free time', `
gustar | verb | to like (be pleasing to) | Me gusta leer. | | goos-TAR | I like reading.
leer | verb | to read | Leo un libro. | | le-ER | I'm reading a book.
deporte | noun (m) | sport | Hago deporte. | | de-POR-te | I do sport.
fútbol | noun (m) | football | ¿Te gusta el fútbol? | | FOOT-bol | Do you like football?
cine | noun (m) | cinema | Vamos al cine. | | {{THEE-ne|SEE-ne}} | Let's go to the cinema.
bailar | verb | to dance | Me encanta bailar. | | bay-LAR | I love dancing.
también | adverb | also, too | A mí también. | | tam-BYEN | Me too.
tampoco | adverb | neither | A mí tampoco. | | tam-PO-ko | Me neither.`],
      g: ['me gusta / me gustan; también and tampoco', '<p><b>gustar</b> works like “to be pleasing”: the thing you like is the subject.</p><ul><li>Me <b>gusta</b> el café. (one thing) · Me <b>gustan</b> los gatos. (more than one)</li><li>Me <b>gusta</b> bailar. (a verb: always gusta)</li></ul><p><b>me</b> gusta (I like) · <b>te</b> gusta (you like) · <b>le</b> gusta (he / she likes) · <b>nos</b> gusta {{· <b>os</b> gusta |}}· <b>les</b> gusta.</p><p>Agreeing: Me gusta. — <b>A mí también.</b> (me too) · No me gusta. — <b>A mí tampoco.</b> (me neither). <b>Me encanta</b> = I love it.</p>', [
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
cocinar | verb | to cook | Mi padre cocina muy bien. | | ko-{{thee|see}}-NAR | My father cooks very well.
conducir | verb | to drive | No sé conducir. | | {{kon-doo-THEER|man-HAR}} | I can't drive.
entender | verb | to understand | No entiendo. | | en-ten-DER | I don't understand.
un poco | phrase | a little | Hablo un poco de español. | | oon PO-ko | I speak a little Spanish.
bien | adverb | well | Cantas muy bien. | | byen | You sing very well.`],
      g: ['poder and saber: two kinds of “can”; o → ue and e → ie', '<p><b>saber</b> + verb = can because you <b>know how</b>: <b>Sé</b> nadar. I can swim. (sé, sabes, sabe, sabemos, {{sabéis, |}}saben)</p><p><b>poder</b> + verb = can because it is <b>possible</b> or allowed: Hoy no <b>puedo</b> ir. I can’t go today. ¿<b>Puedo</b> entrar? May I come in?</p><p>Many verbs change their vowel when it is stressed:</p><ul><li>o → <b>ue</b>: p<b>ue</b>do, p<b>ue</b>des, p<b>ue</b>de, podemos, {{podéis, |}}p<b>ue</b>den</li><li>e → <b>ie</b>: ent<b>ie</b>ndo, ent<b>ie</b>ndes, ent<b>ie</b>nde, entendemos, {{entendéis, |}}ent<b>ie</b>nden</li></ul><p>Useful: <b>¿Puede repetir, por favor?</b> Can you repeat, please? · <b>No entiendo.</b>{{| · In Mexico, to drive is <b>manejar</b>; conducir is used in Spain.}}</p>', [
        k.mc('I can swim (I know how). = ___ nadar.', ['Sé', 'Puedo', 'Soy'], 0),
        k.mc('I can’t come today (I’m busy). = Hoy no ___ ir.', ['puedo', 'sé', 'podo'], 0),
        k.mc('I don’t understand. = No ___.', ['entiendo', 'entendo', 'entiende'], 0),
        k.mc('Can you repeat, please? = ¿___ repetir, por favor?', ['Puede', 'Sabe', 'Es'], 0),
        k.tf('“Hablo un poco de español” means “I speak a little Spanish”.', true),
        k.ord('Mi hermana sabe cocinar muy bien')]],
      r: ['A job advert', 'Busco una persona para cuidar a dos niños por las tardes. Necesito una persona que sepa cocinar y hablar inglés.\n\n— Hola, llamo por el anuncio. Me llamo Sara.\n\n— Hola, Sara. ¿Sabes cocinar?\n\n— Sí, sé cocinar bien. Y hablo inglés y un poco de francés.\n\n— ¿Sabes {{conducir|manejar}}?\n\n— No, no sé, pero puedo ir en bicicleta.\n\n(busco = I am looking for · cuidar = to look after · el anuncio = the advert)', [
        k.mc('What is the job?', ['looking after two children', 'cooking in a restaurant', 'teaching English'], 0), k.mc('What languages does Sara speak?', ['English and a little French', 'only Spanish', 'French and Russian'], 0), k.tf('Sara can drive.', false)]] },

    { id: 'u17', t: 'Te llamo · I’ll call you', topic: 'Phone',
      v: ['Phone and friends', `
{{móvil|celular}} | noun (m) | mobile phone | ¿Cuál es tu número de {{móvil|celular}}? | | {{MO-beel|se-loo-LAR}} | What's your mobile number?
llamar | verb | to call | Te llamo mañana. | | lya-MAR | I'll call you tomorrow.
número | noun (m) | number | Mi número es el seis, cinco… | | NOO-me-ro | My number is six, five…
mensaje | noun (m) | message | Te mando un mensaje. | | men-SA-he | I'll send you a message.
amigo / amiga | noun | friend | Es mi mejor amiga. | | a-MEE-go / a-MEE-ga | She's my best friend.
conocer | verb | to know (a person, a place), to meet | Encantado de conocerte. | | ko-no-{{THER|SER}} | Nice to meet you.
{{¿Diga?|¿Bueno?}} | phrase | Hello? (answering the phone) | {{¿Diga?|¿Bueno?}} ¿Quién es? | | {{DEE-ga|BWE-no}} | Hello? Who is it?
ir a + verb | phrase | to be going to | Voy a llamar a Ana. | | eer a | I'm going to call Ana.`],
      g: ['ir a + verb (plans); te llamo', '<p><b>ir a</b> + verb = to be going to (plans, the near future):</p><ul><li><b>Voy a</b> llamar a mi madre. I’m going to call my mother.</li><li>¿Qué <b>vas a</b> hacer mañana? What are you going to do tomorrow?</li><li><b>Vamos a</b> cenar juntos. We’re going to have dinner together.</li></ul><p>Object pronouns go <b>before</b> the verb: <b>Te</b> llamo. I’ll call you. · ¿<b>Me</b> mandas un mensaje? Will you send me a message? · <b>Lo</b> sé. I know it.</p><p>Answering the phone: {{Spain: <b>¿Diga?</b> / <b>¿Sí?</b> (Mexico: ¿Bueno?, most of South America: ¿Aló?)|Mexico: <b>¿Bueno?</b> · most of South America: <b>¿Aló?</b> · Spain: ¿Diga?}}</p><p>Phone numbers are often read in pairs: 65 43 21 = sesenta y cinco, cuarenta y tres, veintiuno.</p>', [
        k.mc('I’m going to study. = ___ a estudiar.', ['Voy', 'Vas', 'Es'], 0),
        k.mc('I’ll call you tomorrow. = ___ llamo mañana.', ['Te', 'Tu', 'Ti'], 0),
        k.mc('What are you going to do? = ¿Qué ___ a hacer?', ['vas', 'va', 'voy'], 0),
        k.mc('mobile phone = …', ['{{móvil|celular}}', 'mensaje', 'número'], 0),
        k.tf('“Encantado de conocerte” means “Nice to meet you”.', true),
        k.ord('Vamos a cenar juntos el sábado')]],
      r: ['On the phone', '— {{¿Diga?|¿Bueno?}}\n\n— Hola, ¿está Carmen?\n\n— Sí, soy yo. ¿Quién es?\n\n— Soy Luis, el amigo de Pedro. Pedro me dio tu número.\n\n— ¡Ah, hola, Luis! Encantada.\n\n— Mira, el sábado vamos a hacer una fiesta en casa de Pedro. ¿Quieres venir?\n\n— ¡Sí, claro! ¿A qué hora?\n\n— A las ocho. Te mando la dirección por mensaje.\n\n(me dio = gave me · la dirección = the address)', [
        k.mc('How does Luis know Carmen’s number?', ['Pedro gave it to him.', 'From the internet.', 'He doesn’t.'], 0), k.mc('What is happening on Saturday?', ['a party at Pedro’s house', 'a football match', 'a dinner at a restaurant'], 0), k.tf('Luis will send the address by message.', true)]] },

    { id: 'u18', t: '{{¿Qué has hecho hoy?|¿Qué hiciste ayer?}} · {{What have you done today?|What did you do yesterday?}}', topic: 'Past',
      v: ['Things you did', `
{{esta semana|anteayer}} | {{phrase|adverb}} | {{this week|the day before yesterday}} | {{Esta semana he trabajado mucho.|Anteayer trabajé mucho.}} | | {{ES-ta se-MA-na|an-te-a-YER}} | {{I've worked a lot this week.|I worked a lot the day before yesterday.}}
{{esta mañana|anoche}} | phrase | {{this morning|last night}} | {{Esta mañana he ido al médico.|Anoche vi una película.}} | | {{ES-ta ma-NYA-na|a-NO-che}} | {{I went to the doctor this morning.|I watched a film last night.}}
{{ya|el fin de semana pasado}} | {{adverb|phrase}} | {{already|last weekend}} | {{Ya he comido.|El fin de semana pasado visité a mis abuelos.}} | | {{ya|el feen de se-MA-na pa-SA-do}} | {{I've already eaten.|Last weekend I visited my grandparents.}}
{{todavía no|la semana pasada}} | phrase | {{not yet|last week}} | {{Todavía no he terminado.|La semana pasada estudié mucho.}} | | {{to-da-BEE-a no|la se-MA-na pa-SA-da}} | {{I haven't finished yet.|Last week I studied a lot.}}
visitar | verb | to visit | {{He visitado a mi abuela.|Visité a mi abuela.}} | | bee-see-TAR | {{I've visited my grandmother.|I visited my grandmother.}}
terminar | verb | to finish | {{¿Has terminado?|¿Terminaste?}} | | ter-mee-NAR | {{Have you finished?|Did you finish?}}
estudiar | verb | to study | {{Hoy he estudiado dos horas.|Ayer estudié dos horas.}} | | es-too-DYAR | {{I've studied for two hours today.|I studied for two hours yesterday.}}
salir | verb | to go out | {{Hemos salido a cenar.|Salimos a cenar.}} | | sa-LEER | {{We've gone out for dinner.|We went out for dinner.}}`],
      g: ['{{The past: he trabajado (pretérito perfecto)|The past: trabajé (pretérito indefinido)}}', '{{<p>In Spain, for things that happened <b>today, this week, this year</b> or <b>ever</b>, use <b>haber</b> + past participle:</p><table><tr><td>he</td><td rowspan="6">trabaj<b>ado</b> (-ar)<br>com<b>ido</b> (-er)<br>sal<b>ido</b> (-ir)</td></tr><tr><td>has</td></tr><tr><td>ha</td></tr><tr><td>hemos</td></tr><tr><td>habéis</td></tr><tr><td>han</td></tr></table><p>Hoy <b>he trabajado</b> mucho. · Esta semana <b>hemos visitado</b> a la abuela. · ¿<b>Has comido</b>? — Sí, <b>ya he comido</b>. / No, <b>todavía no</b>.</p><p>Irregular: hacer → <b>hecho</b> · ver → <b>visto</b> · escribir → <b>escrito</b> · ir → <b>ido</b>.</p><p>For <b>yesterday, last week</b>, Spain uses another past form (trabajé), which you learn in A2.</p>|<p>For finished actions (<b>yesterday, last week, in 2020</b>), use the pretérito indefinido. Regular verbs:</p><table><tr><th></th><th>-ar (trabajar)</th><th>-er / -ir (comer, salir)</th></tr><tr><td>yo</td><td>trabaj<b>é</b></td><td>com<b>í</b></td></tr><tr><td>tú</td><td>trabaj<b>aste</b></td><td>com<b>iste</b></td></tr><tr><td>él / ella / usted</td><td>trabaj<b>ó</b></td><td>com<b>ió</b></td></tr><tr><td>nosotros</td><td>trabaj<b>amos</b></td><td>com<b>imos</b></td></tr><tr><td>ellos / ustedes</td><td>trabaj<b>aron</b></td><td>com<b>ieron</b></td></tr></table><p>Ayer <b>trabajé</b> mucho. · ¿Qué <b>hiciste</b> el fin de semana? — <b>Visité</b> a mis abuelos.</p><p>Very common irregular forms: <b>fui</b> (I went / I was) · <b>hice</b> (I did) · <b>vi</b> (I saw).</p><p>In Latin America this form is also used for today: Hoy <b>comí</b> tacos.</p>}}', [
        k.mc('{{I have eaten. = He ___.|I ate. = ___.}}', ['{{comido|Comí}}', '{{comí|Comido}}', '{{comer|Comió}}'], 0),
        k.mc('{{Have you finished? = ¿___ terminado?|Did you finish? = ¿___?}}', ['{{Has|Terminaste}}', '{{Ha|Terminó}}', '{{He|Terminé}}'], 0),
        k.mc('{{We have gone out. = ___ salido.|We went out. = ___.}}', ['{{Hemos|Salimos}}', '{{Han|Salieron}}', '{{Habéis|Salí}}'], 0),
        k.mc('{{What have you done today? = ¿Qué has ___ hoy?|What did you do yesterday? = ¿Qué ___ ayer?}}', ['{{hecho|hiciste}}', '{{hacido|hiciaste}}', '{{hace|hacer}}'], 0),
        k.tf('{{“todavía no” means “not yet”.|“anoche” means “last night”.}}', true),
        k.ord('{{Hoy he estudiado dos horas|Ayer estudié dos horas}}')]],
      r: ['{{A busy day|The weekend}}', '{{— Hola, Marta. ¿Qué tal el día?\n\n— Uf, ¡muy largo! Esta mañana he ido al médico y después he trabajado hasta las cinco.\n\n— ¿Has comido?\n\n— No, todavía no he comido nada.\n\n— ¿Y tú? ¿Qué has hecho hoy?\n\n— Yo he estudiado para el examen y he limpiado la casa.\n\n(¿qué tal? = how was…? · hasta = until · he limpiado = I have cleaned)|— Hola, Marta. ¿Qué hiciste el fin de semana?\n\n— El sábado visité a mis abuelos y comí con ellos. Por la noche salí con unas amigas.\n\n— ¿Y el domingo?\n\n— El domingo estudié para el examen. ¿Y tú?\n\n— Yo fui al cine y vi una película muy buena.\n\n(con ellos = with them · unas amigas = some friends)}}', [
        k.mc('{{Where did Marta go this morning?|What did Marta do on Saturday?}}', ['{{to the doctor|She visited her grandparents.}}', '{{to the cinema|She studied.}}', '{{to school|She went to the cinema.}}'], 0), k.tf('{{Marta has already had lunch.|Marta went out on Saturday night.}}', {{false|true}}), k.mc('{{What has the second person done today?|What did the second person do?}}', ['{{studied and cleaned|went to the cinema}}', '{{went to the doctor|studied}}', '{{went to work|visited family}}'], 0)]] },

    { id: 'u19', t: 'En el restaurante · At the restaurant', topic: 'Review',
      v: ['At the restaurant', `
{{camarero / camarera|mesero / mesera}} | noun | waiter / waitress | ¡{{Camarero|Mesero}}, por favor! | | {{ka-ma-RE-ro|me-SE-ro}} | Excuse me, waiter!
{{la carta|el menú}} | noun | the menu | ¿Me trae {{la carta|el menú}}, por favor? | | {{la KAR-ta|el me-NOO}} | Could you bring me the menu, please?
la cuenta | noun (f) | the bill | La cuenta, por favor. | | la KWEN-ta | The bill, please.
pedir | verb | to order, to ask for | ¿Qué vas a pedir? | | pe-DEER | What are you going to order?
de primero | phrase | as a starter | De primero, una sopa. | | de pree-ME-ro | As a starter, a soup.
postre | noun (m) | dessert | ¿Qué hay de postre? | | POS-tre | What is there for dessert?
rico / rica | adjective | delicious; rich | ¡Qué rico! | | REE-ko / REE-ka | How delicious!
traer | verb | to bring | ¿Nos trae agua? | | tra-ER | Could you bring us some water?`],
      g: ['Review: what you can say now', '<table><tr><th>You can…</th><th>Spanish</th></tr><tr><td>say who you are</td><td><b>Me llamo</b> Ana. <b>Soy</b> de Kazajistán.</td></tr><tr><td>say what you have</td><td><b>Tengo</b> dos hermanos. <b>Tengo</b> 30 años.</td></tr><tr><td>say where things are</td><td>El banco <b>está</b> cerca. <b>Hay</b> una farmacia.</td></tr><tr><td>tell the time</td><td><b>Son las</b> tres y media.</td></tr><tr><td>talk about your day</td><td><b>Me levanto</b> a las siete.</td></tr><tr><td>say what you like</td><td><b>Me gusta</b> leer. <b>Me gustan</b> los gatos.</td></tr><tr><td>say what you can do</td><td><b>Sé</b> nadar. No <b>puedo</b> ir.</td></tr><tr><td>talk about plans</td><td><b>Voy a</b> llamar a Ana.</td></tr><tr><td>talk about the past</td><td>{{Hoy <b>he trabajado</b> mucho.|Ayer <b>trabajé</b> mucho.}}</td></tr></table><p>In a restaurant: <b>¿Me trae…?</b> · <b>Para mí…</b> · <b>La cuenta, por favor.</b></p><p>This is the end of Spanish A1. ¡Enhorabuena{{|, felicidades}}!</p>', [
        k.mc('Tengo ___ años.', ['veinte', 'veinte de', 'los veinte'], 0),
        k.mc('El banco ___ cerca de la plaza.', ['está', 'es', 'hay'], 0),
        k.mc('Me ___ los gatos.', ['gustan', 'gusta', 'gusto'], 0),
        k.mc('Mañana ___ a visitar a mi abuela.', ['voy', 'he', 'soy'], 0),
        k.mc('The bill, please. = …', ['La cuenta, por favor.', 'El dinero, por favor.', 'La carta, por favor.'], 0),
        k.ord('Para mí una sopa de primero')]],
      r: ['Dinner for two', '— Buenas noches. ¿Tienen mesa para dos?\n\n— Sí, por aquí, por favor. Aquí tienen {{la carta|el menú}}.\n\n— Gracias.\n\n…\n\n— ¿Qué van a pedir?\n\n— De primero, una ensalada para mí y una sopa para ella. De segundo, pescado con {{patatas|papas}}.\n\n— ¿Y para beber?\n\n— Una botella de agua y dos {{zumos|jugos}}.\n\n…\n\n— ¿Qué tal todo?\n\n— ¡Muy rico, gracias! ¿Nos trae la cuenta, por favor?\n\n(mesa = table · de segundo = as a main course · pescado = fish · {{patatas|papas}} = potatoes)', [
        k.mc('How many people are eating?', ['2', '1', '3'], 0), k.mc('What do they have as a main course?', ['fish with potatoes', 'soup', 'salad'], 0), k.tf('They did not like the food.', false)]] }
  ]);
  IFX.order('es-a1', ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19']);
})();
