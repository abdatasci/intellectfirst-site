/* IF Lingo · Spanish A1 extras: one listening lesson for every unit, and the level test (DELE A1 style topics).
   Original IF Academy scripts, read by the device's Spanish voice{{ (Spain)| (Latin America)}}; the script can be opened on the screen. */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var L = function (uid, title, intro, script, ex) { IFX.listening('es-a1', uid, { title: title, intro: intro, script: script, ex: ex }); };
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
    f(lu, 'Hola, ¿de dónde eres?'), m('Ruslán', 'Soy de Kazajistán. ¿Y tú?'), f(lu, 'Soy {{española|mexicana}}. ¿Hablas español?'), m('Ruslán', 'Sí, un poco. Hablo kazajo, ruso e inglés.')],
    [K.mc('Where is Ruslan from?', ['Kazakhstan', 'Russia', '{{Spain|Mexico}}'], 0), K.mc('What nationality is Lucía?', ['{{Spanish|Mexican}}', 'Kazakh', 'English'], 0), K.tf('Ruslan speaks four languages.', true)]);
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
    m('{{Camarero|Mesero}}', 'Buenos días. ¿Qué desea?'), f(lu, 'Un café con leche y una tostada, por favor.'), m('{{Camarero|Mesero}}', '¿Algo más?'), f(lu, 'Sí, un {{zumo|jugo}} de naranja.'), m('{{Camarero|Mesero}}', 'Muy bien.')],
    [K.mc('What does Lucía drink?', ['white coffee and orange juice', 'tea', 'water'], 0), K.mc('What does she eat?', ['toast', 'a sandwich', 'nothing'], 0), K.tf('She orders two things to drink.', true)]);
  L('u9', 'How much is it?', 'A customer buys shoes.', [
    m(ca, 'Perdone, ¿cuánto cuestan estos zapatos?'), f('Dependienta', 'Cuestan {{sesenta euros|mil doscientos pesos}}.'), m(ca, 'Son un poco caros. ¿Y esos?'), f('Dependienta', 'Esos son más baratos: {{cuarenta euros|ochocientos pesos}}.'), m(ca, 'Vale, me llevo esos.')],
    [K.mc('How much are the first shoes?', ['{{60 euros|1,200 pesos}}', '{{40 euros|800 pesos}}', '{{16 euros|200 pesos}}'], 0), K.mc('Which shoes does Carlos buy?', ['the cheaper ones', 'the first ones', 'none'], 0), K.tf('Carlos thinks the first shoes are cheap.', false)]);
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
    f(an, 'Me levanto a las siete y me ducho.'), f(an, 'Desayuno a las siete y media y voy a la oficina.'), f(an, 'Trabajo de nueve a cinco. Después voy al gimnasio.'), f(an, 'Ceno a las {{nueve|ocho}} y me acuesto a las once.')],
    [K.mc('When does Ana get up?', ['7:00', '7:30', '9:00'], 0), K.mc('What does she do after work?', ['goes to the gym', 'goes home', 'has dinner'], 0), K.tf('She goes to bed at eleven.', true)]);
  L('u15', 'What do you like?', 'Two friends talk about free time.', [
    m(ca, '¿Te gusta el fútbol?'), f(lu, 'No, no me gusta nada. Me gusta bailar.'), m(ca, 'A mí también me gusta bailar.'), f(lu, '¿Vamos a bailar el sábado?'), m(ca, '¡Claro!')],
    [K.mc('Does Lucía like football?', ['No, not at all.', 'Yes, a lot.', 'A little.'], 0), K.mc('What do they both like?', ['dancing', 'football', 'films'], 0), K.mc('When will they go dancing?', ['Saturday', 'Friday', 'Sunday'], 0)]);
  L('u16', 'Can you cook?', 'Two flatmates talk.', [
    f(lu, '¿Sabes cocinar?'), m(ca, 'Sí, un poco. Sé hacer pasta y tortilla.'), f(lu, 'Yo no sé cocinar nada.'), m(ca, 'Esta noche no puedo cenar en casa, pero mañana cocino yo.')],
    [K.mc('What can Carlos cook?', ['pasta and tortilla', 'nothing', 'fish'], 0), K.tf('Lucía can cook well.', false), K.mc('When will Carlos cook?', ['tomorrow', 'tonight', 'on Sunday'], 0)]);
  L('u17', 'A phone call', 'Ana calls her friend.', [
    m(ca, '{{¿Diga?|¿Bueno?}}'), f(an, 'Hola, Carlos, soy Ana.'), m(ca, '¡Hola, Ana! ¿Qué tal?'), f(an, 'Bien. Oye, ¿qué vas a hacer el domingo?'), m(ca, 'Nada especial.'), f(an, 'Vamos a hacer una comida en mi casa. ¿Quieres venir?'), m(ca, '¡Claro! Te llamo el sábado.')],
    [K.mc('What is Carlos doing on Sunday?', ['nothing special', 'working', 'travelling'], 0), K.mc('What is Ana planning?', ['a lunch at her home', 'a party at a bar', 'a trip'], 0), K.tf('Carlos will call on Saturday.', true)]);
  L('u18', '{{What have you done today?|What did you do at the weekend?}}', '{{Two friends meet in the evening.|Two friends meet on Monday.}}', [
    f(an, '{{¿Qué has hecho hoy?|¿Qué hiciste el fin de semana?}}'), m(ca, '{{He trabajado mucho y después he ido al gimnasio.|El sábado trabajé y el domingo fui al cine.}}'), f(an, '{{¿Has cenado?|¿Qué película viste?}}'), m(ca, '{{No, todavía no he cenado.|Vi una comedia muy divertida.}}')],
    [K.mc('{{What has Carlos done today?|What did Carlos do on Saturday?}}', ['{{worked and gone to the gym|He worked.}}', '{{gone to the cinema|He went to the cinema.}}', '{{nothing|He rested.}}'], 0), K.tf('{{Carlos has already had dinner.|Carlos saw a comedy.}}', {{false|true}}), K.mc('{{Where did Carlos go after work?|What did Carlos do on Sunday?}}', ['{{to the gym|He went to the cinema.}}', '{{home|He worked.}}', '{{to a restaurant|He visited family.}}'], 0)]);
  L('u19', 'At the restaurant', 'Two friends order dinner.', [
    m('{{Camarero|Mesero}}', 'Buenas noches. ¿Qué van a pedir?'), f(lu, 'De primero, una sopa. De segundo, pollo con {{patatas|papas}}.'), m(ca, 'Para mí, una ensalada y pescado.'), m('{{Camarero|Mesero}}', '¿Y para beber?'), f(lu, 'Una botella de agua, por favor.')],
    [K.mc('What does Lucía have as a main course?', ['chicken with potatoes', 'fish', 'salad'], 0), K.mc('What does Carlos order?', ['salad and fish', 'soup and chicken', 'only water'], 0), K.tf('They order wine.', false)]);

  /* Level test: 30 questions, 25 minutes. */
  var n = 0, T = function (q, right, w1, w2) { var o = [w1, w2]; o.splice(n++ % 3, 0, right); return { t: 'mc', q: q, o: o, a: o.indexOf(right) }; };
  var IDS = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19'];
  IFX.units('es-a1', [{ id: 't1', title: 'Spanish A1 level test', topic: 'Level test', lessons: [{ id: 't', type: 'test', title: 'Spanish A1 level test{{ (Spain)| (Latin America)}}', mins: 25, ex: [
    T('The letter h in “hotel” is…', 'silent', 'like English h', 'like j'), T('“gracias” means…', 'thank you', 'please', 'goodbye'), T('How are you? (polite) = …', '¿Cómo está usted?', '¿Cómo estás tú?', '¿Qué tal tú?'),
    T('Me ___ Carlos.', 'llamo', 'llama', 'llamas'), T('Nosotros ___ estudiantes.', 'somos', 'son', 'estamos'), T('She is Russian. = Es ___.', 'rusa', 'ruso', 'Rusa'),
    T('I have two brothers. = ___ dos hermanos.', 'Tengo', 'Soy', 'Hay'), T('I am 20. = …', 'Tengo veinte años.', 'Soy veinte años.', 'Estoy veinte.'), T('45 = …', 'cuarenta y cinco', 'cincuenta y cuatro', 'cuatro y cinco'),
    T('4 December = …', 'el cuatro de diciembre', 'el diciembre cuatro', 'cuatro de Diciembre'), T('It is 1:00. = …', 'Es la una.', 'Son la una.', 'Es las una.'), T('I want a tea. = ___ un té.', 'Quiero', 'Quiere', 'Quieres'),
    T('We eat at two. = ___ a las dos.', 'Comemos', 'Comen', 'Como'), T('How much are these shoes? = ¿Cuánto ___ estos zapatos?', 'cuestan', 'cuesta', 'cuestas'), T('this T-shirt = ___ camiseta', 'esta', 'este', 'esto'),
    T('Where is the bank? = ¿Dónde ___ el banco?', 'está', 'es', 'hay'), T('Is there a pharmacy? = ¿___ una farmacia?', 'Hay', 'Está', 'Es'), T('I’m going to the bank. = Voy ___ banco.', 'al', 'a el', 'del'),
    T('The cat is under the table. = El gato está ___ la mesa.', 'debajo de', 'encima de', 'entre'), T('by train = ___ tren', 'en', 'a', 'por'), T('It is very cold. = Hace ___ frío.', 'mucho', 'muy', 'mucha'),
    T('I get up at 7. = ___ levanto a las siete.', 'Me', 'Se', 'Te'), T('I go to bed at 11. = Me ___ a las once.', 'acuesto', 'acosto', 'acostar'), T('I like cats. = Me ___ los gatos.', 'gustan', 'gusta', 'gusto'),
    T('—No me gusta. —Me neither. = …', 'A mí tampoco.', 'A mí también.', 'Yo no.'), T('I can swim (I know how). = ___ nadar.', 'Sé', 'Puedo', 'Soy'), T('I’m going to call Ana. = ___ a llamar a Ana.', 'Voy', 'Soy', 'He'),
    T('{{Today I have worked a lot. = Hoy ___ trabajado mucho.|Yesterday I worked a lot. = Ayer ___ mucho.}}', '{{he|trabajé}}', '{{ha|trabajo}}', '{{has|trabajó}}'), T('mobile phone = …', '{{móvil|celular}}', 'teléfono rojo', 'mensaje'), T('The bill, please. = …', 'La cuenta, por favor.', 'La carta, por favor.', 'El dinero, por favor.')] }] }]);
  IFX.order('es-a1', IDS.concat(['t1']));
})();
