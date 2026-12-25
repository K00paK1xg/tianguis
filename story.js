// Chapter 1. Beats run in order:
//  n: narration in English ({wordId|english} turns Spanish once you remember the word)
//  c + s + e: a character speaks (e: English, m: mood)      p: Chispa explains
//  ask + opts: choose what to say or do. ok marks good ones; r: beats that follow that choice
//  build / type: make your own line. ok: accepted answers, show: with punctuation, x: decoys
//  route: follow directions    note: a written clue    late: beats only if you missed the bus
//  past: only if the bus has already gone (true) or not yet (false)    ring: you ring the bell
//  clue (on a scene): what goes in the case notes
//  id: practice item that gets graded, topic: which weak spot a slip counts toward
const SLIPS = { serestar:'ser and estar', usted:'tú and usted', genero:'el and la', tener:'tener', plural:'one or many', derecho:'derecho and derecha', al:'al and a la', verbo:'verb endings', mexico:'Mexican expressions' };

const CAST = {
  chela: { name:'Doña Chela', pitch:.8 }, beto: { name:'Don Beto', pitch:.7 }, diego: { name:'Diego', pitch:1.5 },
  tono: { name:'Toño', pitch:.9 }, lupita: { name:'Lupita', pitch:1.2 }, chofer: { name:'The combi driver', pitch:.75 }
};

const CHAPTER = { title:'La campana', place:'San Jacinto', start:240, bus:300 }; // minutes after noon

const SCENES = [
 { id:'plaza', es:'La plaza', en:'A town without its bell', bg:'plaza', words:['campana','plaza','gusto'], clue:['La campana no está. La fiesta es a las ocho.','The bell is gone. The fiesta is at eight.'], beats:[
  { n:"You step off the bus in San Jacinto, population 900, on the day of its fiesta. At eight tonight the whole town waits for one sound: {campana|the bell}." },
  { n:'A painted wooden creature drops onto your shoulder as if it had been expecting you.' },
  { p:"I'm Chispa. I'm an alebrije, and I speak both. Tap any Spanish word to see what it means. Speak to people properly and they'll tell you everything." },
  { n:'An older woman is searching under a bench. She looks up.' },
  { c:'chela', s:'Buenas tardes. ¿Quién es usted?', e:'Good afternoon. Who are you?', m:'worry' },
  { p:'She said usted, the respectful "you". Remember that.' },
  { build:"Introduce yourself: I'm @. Nice to meet you.", show:'Soy @. Mucho gusto.', ok:['soy @ mucho gusto','mucho gusto soy @'], x:['estoy','es'], why:'Saying who you are uses ser: soy.', topic:'serestar' },
  { c:'chela', s:'Mucho gusto. Soy doña Chela.', e:"Nice to meet you. I'm Doña Chela.", m:'calm' },
  { c:'chela', s:'¡Ay! La campana no está.', e:"Oh! The bell isn't here.", m:'worry' },
  { ask:"She looks shaken. She's an elder and you've just met. What do you say?", topic:'usted', opts:[
    { s:'¿Está usted bien?', e:'Are you all right?', ok:1 },
    { s:'¿Estás bien?', e:'Are you all right?', set:'rude', r:[
      { c:'chela', s:'¿Estás? ¿Somos amigos?', e:'"Estás"? Are we friends?', m:'cross' },
      { p:'Estás is the tú form, for friends and children. With an elder you have just met it lands badly. Fix it.' },
      { build:'Excuse yourself, then ask again respectfully.', show:'Disculpe. ¿Está usted bien?', ok:['disculpe está usted bien','disculpe usted está bien'], x:['estás','tú'], why:'Usted takes está, the same form as he and she.', topic:'usted' } ] },
    { s:'¿Qué onda?', e:"What's up?", set:'rude', r:[
      { c:'chela', s:'¿Qué onda? ¡Ay, joven!', e:'"What\'s up"? Oh, young one!', m:'cross' },
      { p:'¿Qué onda? is great with friends your age. Not here. Fix it.' },
      { build:'Excuse yourself, then ask respectfully if she is all right.', show:'Disculpe. ¿Está usted bien?', ok:['disculpe está usted bien','disculpe usted está bien'], x:['estás','tú'], why:'Usted takes está, the same form as he and she.', topic:'usted' } ] } ] },
  { c:'chela', s:'No, no estoy bien. La fiesta es a las ocho. Sin campana, no hay fiesta.', e:"No, I'm not all right. The fiesta is at eight. Without a bell, there's no fiesta.", m:'worry' },
  { build:'Offer: I can help.', show:'Puedo ayudar.', ok:['puedo ayudar'], x:['puede','ayuda'], why:'Puedo is I can. The next verb stays whole: ayudar.', id:'v:poder-0', topic:'verbo' },
  { c:'chela', s:'Gracias. Don Beto sabe todo. Está en su puesto.', e:"Thank you. Don Beto knows everything. He's at his stall.", m:'happy' } ] },

 { id:'puesto', es:'El puesto', en:'The man who knows everything', bg:'puesto', words:['aguacate','puesto','ahorita'], clue:['Toño está malo.','That is what Don Beto said. What did he mean?'], beats:[
  { c:'beto', s:'¡Pásele, pásele! ¿Qué va a llevar?', e:'Come in, come in! What will you have?', m:'happy' },
  { n:'Don Beto knows everything, but he is also a businessman. Buy something first.' },
  { build:'Politely order two avocados.', show:'¿Me da dos aguacates, por favor?', ok:['me da dos aguacates por favor','por favor me da dos aguacates','me da por favor dos aguacates','dos aguacates por favor'], x:['puedo','doy'], why:'You ask "do you give me…?" and da is the usted form.', id:'l:l1', topic:'usted' },
  { c:'beto', s:'Claro que sí. Son veinte pesos.', e:'Of course. That will be … pesos.', m:'happy', hide:1 },
  { ask:'How much do you hand over?', topic:'mexico', plain:1, opts:[
    { s:'$20', ok:1 },
    { s:'$12', r:[ { c:'beto', s:'No, no. Doce no. Veinte.', e:'No, no. Not twelve. Twenty.', m:'cross' }, { p:'Doce is 12, veinte is 20, treinta is 30.' } ] },
    { s:'$30', r:[ { c:'beto', s:'Es mucho. Son veinte.', e:"That's too much. It's twenty.", m:'happy' }, { p:'Doce is 12, veinte is 20, treinta is 30. He gave you the change, which is more than some would.' } ] } ] },
  { build:'Now ask him where the bell is.', show:'¿Dónde está la campana?', ok:['dónde está la campana','la campana dónde está'], x:['es','el'], why:'Where things are uses estar, and campana is feminine.', topic:'serestar' },
  { c:'beto', s:'¿La campana? No sé. Pero Toño está malo.', e:'The bell? I don\'t know. But Toño "está malo". What he means by that is your problem.', m:'worry', hide:1 },
  { c:'beto', s:'Ahorita vengo.', e:"I'll be right back. Supposedly.", m:'calm' },
  { n:'He wipes his hands and wanders off into the crowd.' },
  { ask:'He was about to say more. What do you do?', topic:'mexico', plain:1, opts:[
    { s:'Wait right here', set:'waited', cost:20, r:[
      { n:'Twenty minutes later he strolls back with an elote, surprised to see you.' },
      { c:'beto', s:'¿Todavía aquí?', e:'Still here?', m:'happy' },
      { p:'Ahorita can mean now, soon or never. He wasn\'t lying. You just needed to ask when.' } ] },
    { s:'Call after him: ¿A qué hora?', ok:1, r:[ { c:'beto', s:'Mmm… en media hora.', e:'Mmm… in half an hour.', m:'happy' }, { p:'Well played. Ahorita is elastic, so asking the hour is how you pin it down.' } ] },
    { s:"Don't wait, look for Toño", ok:1, r:[ { p:'Good instinct. Ahorita can mean now, soon or never.' } ] } ] },
  { n:'A boy by the crates has been watching you. He looks away a little too fast.' },
  { c:'diego', s:'Hola. Soy Diego. Doña Chela es mi abuela.', e:"Hi. I'm Diego. Doña Chela is my grandmother.", m:'worry' },
  { build:"Ask him where Toño's house is.", show:'¿Dónde está la casa de Toño?', ok:['dónde está la casa de toño','la casa de toño dónde está'], x:['es','el'], why:"Spanish has no 's. Toño's house is the house of Toño.", topic:'serestar' },
  { p:"Between us: somebody in this town knows more than they're saying. Who do you suspect? There's no wrong answer. I just like to be right later." },
  { ask:'Who do you suspect?', plain:1, opts:[
    { s:'Don Beto. He left in a hurry', ok:1, set:'sus_beto' }, { s:'Toño. What is wrong with him?', ok:1, set:'sus_tono' }, { s:'Diego. He looked away', ok:1, set:'sus_diego' }, { s:'Doña Chela. It is her bell', ok:1, set:'sus_chela' } ] } ] },

 { id:'calle', es:'La calle', en:'Straight, or to the right?', bg:'calle', words:['derecho','derecha','izquierda'], clue:['La casa de Toño está a la derecha.','Toño\'s house is on the right.'], beats:[
  { c:'diego', s:'Sigue derecho dos cuadras. Luego, a la izquierda. La casa está a la derecha.', e:'Go … two blocks. Then, to the … . The house is on the … .', m:'calm', hide:1, keep:1 },
  { p:"Derecho and derecha are one letter apart and send you to different places. Read it as often as you like." },
  { route:'Follow Diego\'s directions.', seq:['s','s','l'], side:'r', topic:'derecho', id:'w:derecho' },
  { n:'A blue door. Behind it, somebody coughs.' } ] },

 { id:'casa', es:'La casa de Toño', en:'Toño está malo', bg:'casa', words:['enfermo','nota','papa','papadad'], clue:['La campana está con la papa.','The bell is with the potatoes, not with dad.'], beats:[
  { n:'The door opens a crack. Remember what Don Beto said: Toño está malo.' },
  { ask:'What do you say to him?', topic:'serestar', opts:[
    { s:'¿Cómo está usted? ¿Necesita algo?', e:'How are you? Do you need anything?', ok:1, r:[ { c:'tono', s:'Estoy enfermo, pero gracias.', e:"I'm sick, but thank you.", m:'happy' }, { p:'You caught it. Está malo is casual for sick, and you will hear malito even more. Es malo would mean he is a bad man.' } ] },
    { s:'¿Usted tiene la campana?', e:'Do you have the bell?', set:'accused', cost:5, r:[
      { c:'tono', s:'¿Yo? ¡No! ¡Estoy enfermo!', e:"Me? No! I'm sick!", m:'cross' },
      { p:'Beto said está malo: he is sick. Es malo would mean he is a bad man. You just accused someone with a fever.' },
      { build:'Say sorry, and ask if he needs anything.', show:'Perdón. ¿Necesita algo?', ok:['perdón necesita algo'], x:['necesitas','es'], why:'Necesita is the usted form.', id:'v:necesitar-2', topic:'usted' } ] },
    { s:'¿Por qué es usted malo?', e:'Why are you a bad person?', set:'accused', cost:5, r:[
      { c:'tono', s:'¡Yo no soy malo! ¡Estoy malo!', e:"I'm not bad! I'm sick!", m:'cross' },
      { p:'He said it better than I could. Soy malo: I am bad. Estoy malo: I am sick.' },
      { build:'Say sorry, and ask if he needs anything.', show:'Perdón. ¿Necesita algo?', ok:['perdón necesita algo'], x:['necesitas','es'], why:'Necesita is the usted form.', id:'v:necesitar-2', topic:'usted' } ] } ] },
  { c:'tono', s:'Esta nota es de Diego. Es para su hermana, Lupita.', e:"This note is from Diego. It's for his sister, Lupita.", m:'calm' },
  { n:'Diego dropped it here this morning. It is written in a hurry, by a ten-year-old who never bothers with accents.' },
  { note:['Lupita:','La campana esta','con la papa.','Diego'], say:'Lupita: la campana está con la papa. Diego.' },
  { c:'tono', s:'¡Con su papá! Su papá está en Puebla.', e:'With his dad! His dad is in Puebla.', m:'worry' },
  { n:'Puebla is two hours away. If Toño is right, the fiesta is lost. Look at the note again.' },
  { ask:'Diego forgets accents. So who has the bell?', topic:'genero', plain:1, loop:1, opts:[
    { s:'His dad. Papa is papá without the accent', cost:10, r:[ { p:"Dad is el papá. Diego wrote la papa. He skips accents, but no Mexican kid gets la wrong." } ] },
    { s:'The Pope', cost:5, r:[ { p:'The Pope is el papa. Masculine, and rather busy.' } ] },
    { s:'The potatoes. It says la papa', ok:1, r:[ { p:'Exactly. The article gave it away. El papá is dad, el papa is the Pope, la papa is a potato.' } ] } ] },
  { type:'Tell Toño who has it: "the potatoes!"', show:'¡Las papas!', ok:['las papas','la papa'], why:'Plural la becomes las.', id:'w:papa', topic:'genero' },
  { c:'tono', s:'¡Las papas de don Beto!', e:"Don Beto's potatoes!", m:'happy' } ] },

 { id:'papas', es:'Las papas', en:'Five o\'clock', bg:'puesto', words:['camion','parada','cerca','lejos'], clue:['Las papas están en el camión de las cinco.','The potatoes are on the five o\'clock bus.'], beats:[
  { n:'Don Beto is back. The potato crates are empty.' },
  { build:'Ask him where the potatoes are.', show:'¿Dónde están las papas?', ok:['dónde están las papas','las papas dónde están'], x:['está','los'], why:'Many potatoes, so están and las.', id:'v:estar-4', topic:'plural' },
  { c:'beto', s:'Uy, las papas están en el camión de las cinco.', e:'Oof, the potatoes are on the five o\'clock … .', m:'worry', hide:1 },
  { ask:'Where do you run?', topic:'mexico', plain:1, opts:[
    { s:'To the bus stop', ok:1, r:[ { p:'Yes. In most countries camión is a truck. In Mexico it is also the bus, and only a bus leaves at five sharp. In theory.' } ] },
    { s:'To the truck yard', cost:15, r:[ { n:'Three parked trucks and a sleeping dog. No potatoes.' }, { p:'In most countries camión is a truck. In Mexico it is also the bus, and el camión de las cinco has a timetable. Bus stop, quick.' } ] },
    { s:'To the train station', cost:10, r:[ { n:'San Jacinto has no train station. A man selling hats confirms this, kindly.' }, { p:'Train is tren. Camión, in Mexico, is the bus. Bus stop, quick.' } ] } ] },
  { build:'Ask if the bus stop is far.', show:'¿Está lejos la parada?', ok:['está lejos la parada','la parada está lejos'], x:['es','el'], why:'Location again, so estar.', topic:'serestar' },
  { past:false, c:'beto', s:'No, está cerca. ¡Corra!', e:"No, it's close. Run!", m:'happy' },
  { past:true, c:'beto', s:'No, está cerca. ¡Pero ya es tarde!', e:"No, it's close. But it's late already!", m:'worry' } ] },

 { id:'parada', es:'La parada', en:'What was in the sack', bg:'parada', words:['roto','abuela'], clue:['La campana está rota. Se le cayó a Diego.','The bell is broken. Diego dropped it, by accident.'], beats:[
  { late:[
    { n:'You are too late. The bus is a cloud of dust. A combi rattles to a stop beside you.' },
    { c:'chofer', s:'¿A dónde va?', e:'Where are you going?', m:'calm' },
    { ask:'Tell him you are going to the next stop.', topic:'verbo', id:'v:ir-0', opts:[ { s:'Voy a la otra parada.', ok:1 }, { s:'Vas a la otra parada.', r:[ { p:'Vas is you go. You are talking about yourself: voy.' } ] }, { s:'Va a la otra parada.', r:[ { p:'Va is he, she or usted goes. You are talking about yourself: voy.' } ] } ] },
    { c:'chofer', s:'¿Tiene cambio?', e:'Do you have change?', m:'calm' },
    { ask:'Answer him.', topic:'tener', id:'v:tener-0', opts:[ { s:'Sí, tengo cambio.', ok:1 }, { s:'Sí, tiene cambio.', r:[ { p:'He asks tiene, you answer tengo. Questions and answers swap the ending.' } ] }, { s:'Sí, soy cambio.', r:[ { p:'You just told him you are small change. Having is tener: tengo.' } ] } ] },
    { c:'chofer', s:'¡Ahí está el camión!', e:"There's the bus!", m:'happy' },
    { n:'You bang on the door of the bus. It opens.' } ] },
  { c:'lupita', s:'¡Súbale, súbale! ¿A dónde va?', e:'Hop on, hop on! Where are you headed?', m:'happy' },
  { p:"That's Lupita, Diego's sister. She never got the note." },
  { build:'Tell her: I need to see the potatoes, please.', show:'Necesito ver las papas, por favor.', ok:['necesito ver las papas por favor','por favor necesito ver las papas'], x:['necesita','los'], why:'After necesito, the second verb stays whole: ver.', id:'v:necesitar-0', topic:'verbo' },
  { c:'lupita', s:'¿Las papas? ¿Por qué?', e:'The potatoes? Why?', m:'worry' },
  { build:'Explain: the bell is with the potatoes.', show:'La campana está con las papas.', ok:['la campana está con las papas','con las papas está la campana'], x:['es','los'], why:'One bell, so está. Its place, so estar.', topic:'serestar' },
  { c:'lupita', s:'¡No manches! ¡Ayúdeme!', e:'No way! Help me!', m:'cross' },
  { n:'You haul down the sacks together. In the third one, under {papa|the potatoes}, there it is: {campana|the bell}, with a crack down one side.' },
  { c:'lupita', s:'Ay, no. Está rota.', e:"Oh no. It's broken.", m:'worry' },
  { n:'On the back seat, very small, sits Diego. He must have run the whole way here.' },
  { c:'diego', s:'Se me cayó.', e:'Three small words. What he means by them is your next problem.', m:'sad', hide:1 },
  { ask:'What did Diego just tell you?', topic:'mexico', plain:1, loop:1, opts:[
    { s:'The bell fell. It was an accident', ok:1, r:[ { p:'Yes. Se me cayó is how you say "I dropped it", but word for word the bell did the falling and it happened to him. He is not dodging. Spanish simply does not treat an accident as something you did.' } ] },
    { s:'He threw the bell', r:[ { p:'Throwing it would be la aventé. In se me cayó, nobody throws anything. The bell does something by itself.' } ] },
    { s:'He fell off something', r:[ { p:'That would be me caí. Look again: se cayó, it fell. The me only says who it happened to.' } ] } ] },
  { c:'diego', s:'Quería una campana bonita para mi abuela.', e:'I wanted a beautiful bell for my grandmother.', m:'sad' },
  { n:'He had taken it down at dawn to polish it for the fiesta. Then the crash, then panic, then the nearest sack of {papa|potatoes}.' },
  { c:'diego', s:'Mi abuela va a estar muy enojada.', e:'My grandmother is going to be very angry.', m:'sad' },
  { ask:'He is ten, so tú is right. What do you tell him?', topic:'serestar', opts:[
    { s:'No estás solo. Vamos juntos.', e:"You're not alone. We'll go together.", ok:1, set:'kind' },
    { s:'Tu abuela te quiere mucho.', e:'Your grandmother loves you very much.', ok:1, set:'kind', r:[ { p:'Querer is to want, but with a person it is to love.' } ] },
    { s:'Eres muy malo.', e:'You are very bad.', set:'harsh', r:[
      { n:'His chin starts to shake.' },
      { p:'You used ser, so you called him a bad person, not a boy who made a mistake. Take it back.' },
      { build:"Say: Sorry. You're not bad.", show:'Perdón. No eres malo.', ok:['perdón no eres malo'], x:['estás','es'], why:'Eres is the tú form of ser. No estás malo would only tell him he is not sick.', id:'v:ser-1', topic:'serestar' } ] } ] },
  { c:'diego', s:'¿Vamos a la plaza?', e:'Are we going to the plaza?', m:'worry' },
  { build:"Say yes, let's go to the plaza.", show:'Sí, vamos a la plaza.', ok:['sí vamos a la plaza'], x:['al','van'], why:'Al is only a + el. Plaza is feminine: a la plaza.', id:'v:ir-3', topic:'al' } ] },

 { id:'asamblea', es:'La fiesta', en:'Doña Chela wants the truth', bg:'noche', words:['boleto','padre'], clue:['Hay un boleto en la campana.','There is a ticket in the bell.'], boss:3, beats:[
  { n:'Lanterns, brass band, 900 people, and no sound. They part to let you through. Doña Chela is waiting.' },
  { p:"She'll question you in front of everyone, and she has a nose for whatever you find hardest. Three slips and she makes you start again." },
  { c:'chela', s:'¿Y bien? ¿Dónde está la campana?', e:'Well? Where is the bell?', m:'cross' },
  { build:'Tell her: here is the bell.', show:'Aquí está la campana.', ok:['aquí está la campana','la campana está aquí','está aquí la campana'], x:['es','el'], why:'Location, so estar.', topic:'serestar' },
  { c:'chela', s:'¿Toño tiene la culpa?', e:"Is it Toño's fault?", m:'cross' },
  { build:'Clear his name: no, Toño is sick.', show:'No, Toño está enfermo.', ok:['no toño está enfermo'], x:['es','enferma'], why:'Está enfermo is a condition. Toño is a man, so enfermo.', topic:'serestar' },
  { weak:3 },
  { c:'chela', s:'¿Entonces quién?', e:'Then who?', m:'cross' },
  { ask:'Diego is behind you, holding your sleeve.', topic:'mexico', loop:1, opts:[
    { s:'Diego quiere hablar con usted.', e:'Diego wants to talk to you.', ok:1 },
    { s:'No sé.', e:"I don't know.", r:[ { c:'chela', s:'Usted sabe.', e:'You do know.', m:'cross' }, { p:'She can tell. Let Diego speak for himself.' } ] },
    { s:'Diego es malo.', e:'Diego is bad.', set:'harsh', r:[ { c:'chela', s:'Mi Diego no es malo.', e:'My Diego is not bad.', m:'cross' }, { p:'Ser again. You judged the boy, not what happened. Let him speak.' } ] } ] },
  { c:'diego', s:'Abuela… se me cayó la campana. Perdón.', e:"Grandma… I dropped the bell. I'm sorry.", m:'sad' },
  { n:'Nobody breathes.' },
  { c:'chela', s:'Ay, Diego. Las cosas se caen.', e:'Oh, Diego. Things fall.', m:'calm' },
  { c:'chela', s:'Ven aquí, mi niño. Rota o no, es nuestra campana.', e:'Come here, my boy. Broken or not, it is our bell.', m:'happy' },
  { ring:"Eight o'clock. Diego holds out half of the rope. The other half is for you.", after:'Clonk. Not a note, a clonk. A silence. Then 900 people burst out laughing, and the fiesta begins.' },
  { c:'lupita', s:'¡Qué padre suena!', e:'It sounds so cool!', m:'happy' },
  { when:'accused', c:'tono', s:'¡Yo no soy malo!', e:"I'm not a bad man!", m:'happy' },
  { unless:'accused', c:'tono', s:'¡Ya estoy mejor!', e:"I'm better now!", m:'happy' },
  { c:'chela', s:'Ya somos amigos. Háblame de tú.', e:"We're friends now. Call me tú.", m:'happy' },
  { p:'Do you know what she just gave you? With tú, a door opens. Go on, use it.' },
  { build:"Ask her if she's all right. As a friend, this time.", show:'¿Estás bien?', ok:['estás bien'], x:['está','usted'], why:'In your first minute here these words were too familiar. Now they are exactly right.', topic:'usted' },
  { c:'chela', s:'Sí. Ahora sí.', e:'Yes. Now I am.', m:'happy' },
  { c:'lupita', s:'Oigan… hay algo en la campana.', e:"Hey, everyone… there's something in the bell.", m:'worry' },
  { n:'Rolled up inside is {boleto|a ticket}. One seat, San Jacinto to Oaxaca, 1962. Never used. Doña Chela goes very quiet.' },
  { p:'…I know that ticket. I was there the day she bought it.' } ] }
];

// Doña Chela's extra questions. She picks the topics where you slip most.
const PROBES = [
  { topic:'serestar', q:'Set the rumor straight: Toño isn\'t bad, he…', o:['está enfermo','es enfermo','tiene enfermo'], why:'Being sick is a condition: estar.' },
  { topic:'usted', q:'Ask Doña Chela how she is.', o:['¿Cómo está usted?','¿Cómo estás tú?','¿Qué onda?'], why:'She has not offered you tú yet.' },
  { topic:'genero', q:'Describe the damage: La campana está…', o:['rota','roto','rotos'], why:'La campana is feminine, so rota.' },
  { topic:'tener', q:'Tell her his age: Diego ___ diez años.', o:['tiene','es','está'], why:'In Spanish you have years.' },
  { topic:'plural', q:'Say where the potatoes are: Las papas ___ en el camión.', o:['están','está','es'], why:'Many potatoes, in a place: están.' },
  { topic:'derecho', q:'Tell her how to reach the bus stop: go straight.', o:['Siga derecho','Siga a la derecha','Siga a la izquierda'], why:'Derecho is straight. A la derecha is to the right.' },
  { topic:'al', q:'Say where you are heading: Voy ___ parada.', o:['a la','al','a el'], why:'Parada is feminine, so a la.' },
  { topic:'verbo', q:'Speak for the two of you: Diego y yo ___ la campana.', o:['tenemos','tienen','tengo'], why:'Diego y yo makes we: tenemos.' },
  { topic:'mexico', q:'Somebody is about to back into the bell. Shout!', o:['¡Aguas!','¡Provecho!','¡Mande!'], why:'¡Aguas! is the Mexican "watch out!"' }
];

const RANKS = [ ['Turista',0,'Just off the bus'], ['Visitante',10,'People nod at you'], ['Marchante',30,'Vendors know your order'], ['Compa',60,'You are in on the jokes'], ['Paisa',100,'They forget you are not from here'], ['Leyenda',150,'They tell stories about you'] ];

// Tap-a-word meanings for everything the characters say
const GLOSS = { buenas:'good',tardes:'afternoon',quién:'who',es:'is (ser: what something is)',usted:'you, respectful',mucho:'much, a lot',gusto:'pleasure',soy:'I am (ser)',doña:'respectful title before a first name',don:'respectful title before a first name',chela:'her name',ay:'oh!',la:'the (feminine)',las:'the (feminine, plural)',el:'the (masculine)',los:'the (masculine, plural)',campana:'bell',no:'no, not',está:'is (estar: how or where something is)',estás:'you are (estar, with tú)',somos:'we are (ser)',amigos:'friends',qué:'what',onda:'wave; ¿qué onda? is "what\'s up?"',joven:'young person',estoy:'I am (estar)',bien:'well, all right',fiesta:'party, town festival',a:'at, to',ocho:'eight',sin:'without',hay:'there is, there are',gracias:'thank you',beto:'his name',sabe:'knows',todo:'everything',en:'in, on, at',su:'his, her, your',puesto:'stall',pásele:'come on in',va:'go, goes; va a: going to',llevar:'to take, to buy',claro:'of course',que:'that',sí:'yes',son:'are; for prices, "it comes to"',veinte:'20',pesos:'pesos',doce:'12',sé:'I know',pero:'but',toño:'his name',malo:'depends on the verb: es malo or está malo. Which did he say?',ahorita:'now, soon or never',vengo:"I'm coming (back)",todavía:'still',aquí:'here',mmm:'hmm',cinco:'five',hola:'hi',diego:'his name',mi:'my',abuela:'grandmother',sigue:'keep going',derecho:'straight ahead',dos:'two',cuadras:'blocks',luego:'then',izquierda:'left',casa:'house',derecha:'right',enfermo:'sick',yo:'I',esta:'this',nota:'note',de:'of, from',para:'for',hermana:'sister',lupita:'her name',con:'with',papá:'dad (el papá)',puebla:'a big city, two hours away',papas:'potatoes',uy:'oof',están:'are (estar)',camión:'a big vehicle. Which one depends on the country',cerca:'near',corra:'run!',dónde:'where',tiene:'have, has',cambio:'change (money)',ahí:'there',súbale:'hop on',por:'for; ¿por qué? is "why?"',manches:'no manches: "no way!" (casual)',ayúdeme:'help me',rota:'broken (feminine)',estar:'to be',muy:'very',enojada:'angry (a woman)',vamos:'we go, let\'s go',plaza:'main square',y:'and',culpa:'fault',entonces:'then, so',perdón:'sorry',ven:'come (to a friend or child)',niño:'boy, child',o:'or',nuestra:'our',ya:'now, already',mejor:'better',háblame:'talk to me',tú:'you, friendly',oigan:'hey, everyone',algo:'something',mucha:'a lot',media:'half',hora:'hour',se:'a small word for things that happen by themselves',me:'to me',cayó:'it fell. Who dropped it? Think about the small words',quería:'I wanted',una:'a (feminine)',bonita:'pretty, beautiful',cosas:'things',caen:'(se caen) fall',tarde:'late',padre:'here: cool, great',suena:'it sounds',ahora:'now',un:'a (masculine)',boleto:'ticket',le:'to him' };
if (typeof module !== 'undefined') module.exports = { SLIPS, CAST, SCENES, PROBES, GLOSS, RANKS };
