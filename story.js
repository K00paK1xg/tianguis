// Chapter 1. Beats run in order:
//  n: narration in English ({wordId|english} turns Spanish once you remember the word)
//  c + s + e: a character speaks (e: English, m: mood)      p: Chispa explains
//  ask + opts: choose what to say or do. ok marks good ones; r: beats that follow that choice
//  build / type: make your own line. ok: accepted answers, show: with punctuation, x: decoys
//  route: follow directions    note: a written clue    late: beats only if you missed the bus
//  look + spots: optional things to poke at    soft (on a choice): not right, not a slip either
//  teach + t + note: a small lesson before you need it (skipped when English help is off)    tip: a reminder shown with help on
//  past: only if the bus has already gone (true) or not yet (false)    ring: you ring the bell
//  clue (on a scene): what goes in the case notes
//  id: practice item that gets graded, topic: which weak spot a slip counts toward
const SLIPS = { serestar:'ser and estar', usted:'tú and usted', genero:'el and la', tener:'tener', plural:'one or many', derecho:'derecho and derecha', al:'al and a la', verbo:'verb endings', mexico:'Mexican expressions' };

const CAST = {
  chela: { name:'Doña Chela', pitch:.8 }, beto: { name:'Don Beto', pitch:.7 }, diego: { name:'Diego', pitch:1.5 },
  tono: { name:'Toño', pitch:.9 }, lupita: { name:'Lupita', pitch:1.2 }, chofer: { name:'The combi driver', pitch:.75 }, meche: { name:'Meche', pitch:1.1 }, doctora: { name:'Dr. Solís', pitch:1 }, yadira: { name:'Yadira', pitch:1.25 }, paco: { name:'Paco, the vet', pitch:.95 }, ramirez: { name:'Officer Ramírez', pitch:.8 }, fermin: { name:'The mayor of Santa Rita', pitch:.7 }, licenciado: { name:'El Licenciado', pitch:1.9 }, paloma: { name:'The pigeon', pitch:1.3 }
};

const CHAPTER = { title:'La campana', place:'San Jacinto', start:240, bus:300 }; // minutes after noon

const SCENES = [
 { id:'plaza', es:'La plaza', en:'A town without its bell', bg:'plaza', words:['campana','plaza','gusto'], clue:['La campana no está. La fiesta es a las ocho.','The bell is gone. The fiesta is at eight.'], beats:[
  { n:"You step off the bus in San Jacinto, population 900, on the day of its fiesta. At eight tonight the whole town waits for one sound: {campana|the bell}." },
  { n:"A painted wooden creature drops onto your shoulder as if it had a reservation." },
  { p:"I'm Chispa. I'm an alebrije: part cat, part something that hasn't arrived yet. I speak two languages and I'm modest in neither. Tap any Spanish word to see what it means." },
  { look:"You have a minute before anyone notices you.", spots:[["The bench", "Carved into the wood: BETO + ???. The question marks are also his."], ["A sign", "<b lang='es'>NO PISAR EL PASTO</b>. Keep off the grass. There is no grass. There is only the sign.", "pasto", "<b lang='es'>NO PISAR EL PASTO</b>. Keep off the grass. There is grass now, thanks to you. The sign has never stood so straight."], ["The church tower", "An empty hook where a bell should be. A pigeon sits beside it, trying to look uninvolved."]] },
  { n:'An older woman is searching under a bench. She looks up.' },
  { c:'chela', s:'Buenas tardes. ¿Quién es usted?', e:'Good afternoon. Who are you?', m:'worry' },
  { teach:"How to answer her", t:[["Soy …", "I am …"], ["Mucho gusto.", "Nice to meet you."], ["usted", "you, said with respect"]], note:"She called you usted. Give that same respect back to any older person you've just met." },
  { build:"Introduce yourself: I'm @. Nice to meet you.", show:'Soy @. Mucho gusto.', ok:['soy @ mucho gusto','mucho gusto soy @'], x:['estoy','es'], why:'Saying who you are uses ser: soy.', topic:'serestar' },
  { c:'chela', s:'Mucho gusto. Soy doña Chela.', e:"Nice to meet you. I'm Doña Chela.", m:'calm' },
  { c:'chela', s:'¡Ay! La campana no está.', e:"Oh! The bell isn't here.", m:'worry' },
  { teach:"Two ways to say you are", t:[["usted está", "you are, with respect"], ["tú estás", "you are, to a friend or a child"]], note:"Think about who you're talking to, then pick." },
  { ask:"She looks shaken. She's an elder and you've just met. What do you say?", topic:'usted', opts:[
    { s:'¿Está usted bien?', e:'Are you all right?', ok:1 },
    { s:'¿Estás bien?', e:'Are you all right?', set:'rude', r:[
      { c:'chela', s:'¿Estás? ¿Somos amigos?', e:'"Estás"? Are we friends?', m:'cross' },
      { p:'Estás is the tú form, for friends and children. With an elder you have just met it lands badly. Fix it.' },
      { build:'Excuse yourself, then ask again respectfully.', show:'Disculpe. ¿Está usted bien?', ok:['disculpe está usted bien','disculpe usted está bien'], x:['estás','tú'], tip:'Disculpe means excuse me. Bien means well, all right. Then ask with usted está, turned around: está usted.', why:'Usted takes está, the same form as he and she.', topic:'usted' } ] },
    { s:'¿Qué onda?', e:"What's up?", set:'rude', r:[
      { c:'chela', s:'¿Qué onda? ¡Ay, joven!', e:'"What\'s up"? Oh, young one!', m:'cross' },
      { p:'¿Qué onda? is great with friends your age. Not here. Fix it.' },
      { build:'Excuse yourself, then ask respectfully if she is all right.', show:'Disculpe. ¿Está usted bien?', ok:['disculpe está usted bien','disculpe usted está bien'], x:['estás','tú'], tip:'Disculpe means excuse me. Bien means well, all right. Then ask with usted está, turned around: está usted.', why:'Usted takes está, the same form as he and she.', topic:'usted' } ] } ] },
  { c:'chela', s:'No, no estoy bien. La fiesta es a las ocho. Sin campana, no hay fiesta.', e:"No, I'm not all right. The fiesta is at eight. Without a bell, there's no fiesta.", m:'worry' },
  { c:'chela', s:"… ¿Ya comió?", e:"… Have you eaten yet?", m:'worry' },
  { p:"That isn't a question. That's a Mexican grandmother taking your pulse. The town could be on fire and she'd still ask." },
  { teach:"Offering help", t:[["puedo", "I can"], ["ayudar", "to help"]], note:"The person goes in the first verb. The second verb stays whole, just like I can help." },
  { build:'Offer: I can help.', show:'Puedo ayudar.', ok:['puedo ayudar'], x:['puede','ayuda'], why:'Puedo is I can. The next verb stays whole: ayudar.', id:'v:poder-0', topic:'verbo' },
  { c:'chela', s:'Gracias. Don Beto sabe todo. Está en su puesto.', e:"Thank you. Don Beto knows everything. He's at his stall.", m:'happy' } ] },

 { id:'puesto', es:'El puesto', en:'The man who knows everything', bg:'puesto', words:['aguacate','puesto','ahorita'], clue:['Toño está malo.','That is what Don Beto said. What did he mean?'], beats:[
  { c:'beto', s:'¡Pásele, pásele! ¿Qué va a llevar?', e:'Come in, come in! What will you have?', m:'happy' },
  { c:'beto', s:"Yo sé todo. Pregunte.", e:"I know everything. Ask.", m:'happy' },
  { n:"You open your mouth. He points at the merchandise. Buy something first." },
  { look:"The stall, while he rearranges fruit that was already arranged.", spots:[["A handwritten sign", "<b lang='es'>HOY NO FÍO, MAÑANA SÍ</b>. No credit today, tomorrow yes. It has said this for thirty years. It has never been tomorrow."], ["The avocados", "Each one wears a name tag. The big one is Ricardo."], ["The cash box", "A butter cookie tin. For once, there is money in it and not thread."]] },
  { teach:"How to order", t:[["¿Me da …?", "Will you give me …?"], ["dos aguacates", "two avocados"], ["por favor", "please"]], note:"It sounds blunt in English. In Mexico it's the normal, polite way." },
  { build:'Politely order two avocados.', show:'¿Me da dos aguacates, por favor?', ok:['me da dos aguacates por favor','por favor me da dos aguacates','me da por favor dos aguacates','dos aguacates por favor'], x:['puedo','doy'], why:'You ask "do you give me…?" and da is the usted form.', id:'l:l1', topic:'usted' },
  { c:'beto', s:"Este es Ricardo. Es muy listo.", e:"This is Ricardo. He is very clever.", m:'happy' },
  { n:"He places an avocado in your hands with both of his. It is still wearing the name tag." },
  { p:"Don't get attached. I've seen how this ends. It ends in a tortilla." },
  { teach:"Listen for the price", t:[["doce", "12"], ["veinte", "20"], ["treinta", "30"]], note:"Don Beto is about to say one of these." },
  { c:'beto', s:'Claro que sí. Son veinte pesos.', e:'Of course. That will be … pesos.', m:'happy', hide:1 },
  { ask:'How much do you hand over?', topic:'mexico', plain:1, opts:[
    { s:'$20', ok:1 },
    { s:'$12', r:[ { c:'beto', s:'No, no. Doce no. Veinte.', e:'No, no. Not twelve. Twenty.', m:'cross' }, { p:'Doce is 12, veinte is 20, treinta is 30.' } ] },
    { s:'$30', r:[ { c:'beto', s:'Es mucho. Son veinte.', e:"That's too much. It's twenty.", m:'happy' }, { p:'Doce is 12, veinte is 20, treinta is 30. He gave you the change, which is more than some would.' } ] } ] },
  { teach:"Asking where something is", t:[["¿Dónde está …?", "Where is …?"], ["la campana", "the bell"]], note:"Está is the word for where things are." },
  { build:'Now ask him where the bell is.', show:'¿Dónde está la campana?', ok:['dónde está la campana','la campana dónde está'], x:['es','el'], why:'Where things are uses estar, and campana is feminine.', topic:'serestar' },
  { c:'beto', s:"¿La campana? No sé.", e:"The bell? I don't know.", m:'worry' },
  { n:"Two stalls down, somebody drops a crate. Don Beto has never said those words before." },
  { c:'beto', s:"Pero… Toño está malo.", e:"But… Toño \"está malo\". What he means by that is your problem.", m:'worry', hide:1 },
  { teach:"Two words for is", t:[["es malo", "he's a bad person: what he is like"], ["está malo", "something is wrong with him right now"]], note:"English uses one word for both. Remember which one Don Beto used." },
  { c:'beto', s:'Ahorita vengo.', e:"I'll be right back. Supposedly.", m:'calm' },
  { n:'He wipes his hands and wanders off into the crowd.' },
  { p:"Careful with ahorita. It can mean right now, soon, or never, and he didn't say which." },
  { ask:'He was about to say more. What do you do?', topic:'mexico', plain:1, opts:[
    { s:'Wait right here', set:'waited', cost:20, r:[
      { n:'Twenty minutes later he strolls back with an elote, surprised to see you.' },
      { c:'beto', s:'¿Todavía aquí?', e:'Still here?', m:'happy' },
      { p:'He wasn\'t lying. You just needed to ask when.' } ] },
    { s:'Call after him: ¿A qué hora?', ok:1, r:[ { c:'beto', s:'Mmm… en media hora.', e:'Mmm… in half an hour.', m:'happy' }, { p:'Well played. Asking the hour is how you pin an ahorita down.' } ] },
    { s:"Don't wait, look for Toño", ok:1, r:[ { p:'Good instinct. He could be five minutes or an hour.' } ] } ] },
  { n:'A boy by the crates has been watching you. He looks away a little too fast.' },
  { c:'diego', s:"Hola. Yo no sé nada.", e:"Hi. I don't know anything.", m:'worry' },
  { n:"You haven't asked him anything." },
  { c:'diego', s:"Soy Diego. Doña Chela es mi abuela.", e:"I'm Diego. Doña Chela is my grandmother.", m:'worry' },
  { teach:"Whose house?", t:[["la casa", "the house"], ["la casa de Toño", "Toño's house"]], note:"Spanish says the house of Toño. Start with ¿Dónde está …? again." },
  { build:"Ask him where Toño's house is.", show:'¿Dónde está la casa de Toño?', ok:['dónde está la casa de toño','la casa de toño dónde está'], x:['es','el'], why:"Spanish has no 's. Toño's house is the house of Toño.", topic:'serestar' },
  { p:"Between us: somebody in this town knows more than they're saying. Who do you suspect? There's no wrong answer. I just like to be right later." },
  { ask:'Who do you suspect?', plain:1, opts:[
    { s:'Don Beto. He left in a hurry', ok:1, set:'sus_beto' }, { s:'Toño. What is wrong with him?', ok:1, set:'sus_tono' }, { s:'Diego. He looked away', ok:1, set:'sus_diego' }, { s:'Doña Chela. It is her bell', ok:1, set:'sus_chela' } ] } ] },

 { id:'calle', es:'La calle', en:'Straight, or to the right?', bg:'calle', words:['derecho','derecha','izquierda','permiso'], clue:['La casa de Toño está a la derecha.','Toño\'s house is on the right.'], beats:[
  { c:'diego', s:'Sigue derecho dos cuadras. Luego, a la izquierda. La casa está a la derecha.', e:'Go … two blocks. Then, to the … . The house is on the … .', m:'calm', hide:1, keep:1 },
  { teach:"Directions", t:[["derecho", "straight ahead"], ["a la derecha", "to the right"], ["a la izquierda", "to the left"], ["dos cuadras", "two blocks"]], note:"Derecho and derecha are one letter apart and send you to different places. You'll see Diego's words again on the map." },
  { route:'Follow Diego\'s directions.', seq:['s','s','l'], side:'r', topic:'derecho', id:'w:derecho' },
  { n:"The house is right there. Then somebody steps into the road." },
  { c:'licenciado', s:"Quiquiriquí.", e:"Cock-a-doodle-doo.", m:'calm' },
  { p:"That's el Licenciado. Years ago somebody put a tie on him as a joke, and the respect just stuck. The whole town calls him usted. He once settled a land dispute." },
  { teach:'Getting past someone', t:[['con permiso','excuse me, coming through'],['muévete','move! (tú, blunt)']], note:'Con permiso is what you say to squeeze past anyone, in a market, on a bus, or in this situation.' },
  { ask:'He is not moving. What do you say?', topic:'usted', loop:1, opts:[
    { s:'Con permiso, Licenciado.', e:'Excuse me, sir.', ok:1, set:'lic', r:[ { n:'He considers it. He steps aside one foot at a time, like a man signing a contract.' } ] },
    { s:'¡Muévete!', e:'Move!', r:[ { c:'licenciado', s:'Quiquiriquí.', e:'Cock-a-doodle-doo. Colder, this time.', m:'cross' }, { p:'You just used tú on a rooster in a tie. He is not angry. He is disappointed, and he has written it down.' } ] },
    { s:'Buenas tardes, Licenciado.', e:'Good afternoon, sir.', soft:1, r:[ { n:'He bows, visibly moved. He is still in the way.' } ] } ] },
  { n:'A blue door. Behind it, somebody coughs, checks whether anyone heard, and coughs louder.' } ] },

 { id:'casa', es:'La casa de Toño', en:'Toño está malo', bg:'casa', words:['enfermo','nota','papa','papadad'], clue:['La campana está con la papa.','The bell is with the potatoes, not with dad.'], beats:[
  { n:'The door opens a crack. Remember what Don Beto said: Toño está malo.' },
  { p:'Está, not es. So something is wrong with him right now. It says nothing about his character.', help:1 },
  { ask:'What do you say to him?', topic:'serestar', opts:[
    { s:'¿Cómo está usted? ¿Necesita algo?', e:'How are you? Do you need anything?', ok:1, r:[ { c:'tono', s:'Estoy enfermo, pero gracias.', e:"I'm sick, but thank you.", m:'happy' }, { p:'You caught it. Está malo is casual for sick, and you will hear malito even more. Es malo would mean he is a bad man.' } ] },
    { s:'¿Usted tiene la campana?', e:'Do you have the bell?', set:'accused', cost:5, r:[
      { c:'tono', s:'¿Yo? ¡No! ¡Estoy enfermo!', e:"Me? No! I'm sick!", m:'cross' },
      { p:'Beto said está malo: he is sick. Es malo would mean he is a bad man. You just accused someone with a fever.' },
      { build:'Say sorry, and ask if he needs anything.', show:'Perdón. ¿Necesita algo?', ok:['perdón necesita algo'], x:['necesitas','es'], tip:'Perdón: sorry. Necesita: you need, with usted. Algo: anything.', why:'Necesita is the usted form.', id:'v:necesitar-2', topic:'usted' } ] },
    { s:'¿Por qué es usted malo?', e:'Why are you a bad person?', set:'accused', cost:5, r:[
      { c:'tono', s:'¡Yo no soy malo! ¡Estoy malo!', e:"I'm not bad! I'm sick!", m:'cross' },
      { p:'He said it better than I could. Soy malo: I am bad. Estoy malo: I am sick.' },
      { build:'Say sorry, and ask if he needs anything.', show:'Perdón. ¿Necesita algo?', ok:['perdón necesita algo'], x:['necesitas','es'], tip:'Perdón: sorry. Necesita: you need, with usted. Algo: anything.', why:'Necesita is the usted form.', id:'v:necesitar-2', topic:'usted' } ] } ] },
  { c:'tono', s:"¡Es el fin!", e:"This is the end!", m:'sad' },
  { n:"He has a cold." },
  { look:"Toño's doorway, while he rests between sentences.", spots:[["The medicine table", "Fourteen bottles. Thirteen are honey."], ["A framed photo", "Toño on a beach, smiling. The frame says <b lang='es'>ANTES</b>. Before."], ["The television", "Paused on a soap opera. A woman is fainting in almost exactly his position."]] },
  { c:'tono', s:'Esta nota es de Diego. Es para su hermana, Lupita.', e:"This note is from Diego. It's for his sister, Lupita.", m:'calm' },
  { n:'Diego dropped it here this morning. It is written in a hurry, by a ten-year-old who never bothers with accents.' },
  { note:['Lupita:','La campana esta','con la papa.','Diego'], say:'Lupita: la campana está con la papa. Diego.' },
  { c:'tono', s:'¡Con su papá! Su papá está en Puebla.', e:'With his dad! His dad is in Puebla.', m:'worry' },
  { n:'Puebla is two hours away. If Toño is right, the fiesta is lost. Look at the note again.' },
  { teach:"Three words that look alike", t:[["el papá", "dad"], ["el papa", "the Pope"], ["la papa", "the potato"]], note:"Diego skips accents. He would never skip el or la. Which one did he write?" },
  { ask:'Diego forgets accents. So who has the bell?', topic:'genero', plain:1, loop:1, opts:[
    { s:'His dad. Papa is papá without the accent', cost:10, r:[ { p:"Dad is el papá. Diego wrote la papa. He skips accents, but no Mexican kid gets la wrong." } ] },
    { s:'The Pope', cost:5, r:[ { p:'The Pope is el papa. Masculine, and rather busy.' } ] },
    { s:'The potatoes. It says la papa', ok:1, r:[ { p:'Exactly. The article gave it away. El papá is dad, el papa is the Pope, la papa is a potato.' } ] } ] },
  { type:'Tell Toño who has it: "the potatoes!"', show:'¡Las papas!', ok:['las papas','la papa'], tip:'One potato is la papa. For more than one, both words add an s: las …s.', why:'Plural la becomes las.', id:'w:papa', topic:'genero' },
  { c:'tono', s:'¡Las papas de don Beto!', e:"Don Beto's potatoes!", m:'happy' },
  { c:'tono', s:"Yo ya no puedo más. Adiós, mundo cruel.", e:"I can't go on. Goodbye, cruel world.", m:'sad' },
  { n:'He closes the door with great dignity. Behind it, a television comes back on.' } ] },

 { id:'papas', es:'Las papas', en:'Five o\'clock', bg:'puesto', words:['camion','parada','cerca','lejos'], clue:['Las papas están en el camión de las cinco.','The potatoes are on the five o\'clock bus.'], beats:[
  { n:"Don Beto is back. He looks past you, at the avocado in your hand, and goes pale." },
  { c:'beto', s:"¡Ricardo está listo!", e:"Ricardo \"está listo\"! He says it like a doctor.", m:'worry', hide:1 },
  { teach:'Listo, twice', t:[['es listo','he is clever: what he is like'],['está listo','he is ready: how he is right now']], note:'The same split as es malo and está malo. Same word, different verb, different news.' },
  { ask:'What is Don Beto telling you about the avocado?', topic:'serestar', plain:1, loop:1, opts:[
    { s:'He is ripe. It is time', ok:1, r:[ { p:'Está listo: ready, right now. An avocado stays ready for about nine minutes. Be strong.' } ] },
    { s:'He is clever. We knew that', r:[ { p:'That was es listo, back when you met. Something about Ricardo has changed since then. Listen to the verb.' } ] },
    { s:'He is guilty', r:[ { p:'Ricardo has an alibi. He was with you.' } ] } ] },
  { n:"Behind him, the potato crates are empty." },
  { teach:"One thing or many", t:[["¿Dónde está …?", "Where is …? (one)"], ["¿Dónde están …?", "Where are …? (more than one)"], ["las papas", "the potatoes"]], note:"When there are many, the verb changes too." },
  { build:'Ask him where the potatoes are.', show:'¿Dónde están las papas?', ok:['dónde están las papas','las papas dónde están'], x:['está','los'], why:'Many potatoes, so están and las.', id:'v:estar-4', topic:'plural' },
  { c:'beto', s:'Uy, las papas están en el camión de las cinco.', e:'Oof, the potatoes are on the five o\'clock … .', m:'worry', hide:1 },
  { teach:"A tricky word", t:[["el camión", "a truck. In Mexico, also the bus"], ["de las cinco", "of five o'clock, so the five o'clock one"]], note:"Which of those two leaves at a fixed hour?" },
  { ask:'Where do you run?', topic:'mexico', plain:1, opts:[
    { s:'To the bus stop', ok:1, r:[ { p:'Yes. In most countries camión is a truck. In Mexico it is also the bus, and only a bus leaves at five sharp. In theory.' } ] },
    { s:'To the truck yard', cost:15, r:[ { n:'Three parked trucks and a sleeping dog. No potatoes.' }, { p:'In most countries camión is a truck. In Mexico it is also the bus, and el camión de las cinco has a timetable. Bus stop, quick.' } ] },
    { s:'To the train station', cost:10, r:[ { n:'San Jacinto has no train station. A man selling hats confirms this, kindly.' }, { p:'Train is tren. Camión, in Mexico, is the bus. Bus stop, quick.' } ] } ] },
  { teach:"Near and far", t:[["lejos", "far"], ["cerca", "near"], ["la parada", "the bus stop"]], note:"You're still asking where something is, so use está." },
  { build:'Ask if the bus stop is far.', show:'¿Está lejos la parada?', ok:['está lejos la parada','la parada está lejos'], x:['es','el'], why:'Location again, so estar.', topic:'serestar' },
  { past:false, c:'beto', s:'No, está cerca. ¡Corra!', e:"No, it's close. Run!", m:'happy' },
  { past:true, c:'beto', s:'No, está cerca. ¡Pero ya es tarde!', e:"No, it's close. But it's late already!", m:'worry' } ] },

 { id:'parada', es:'La parada', en:'What was in the sack', bg:'parada', words:['roto','abuela'], clue:['La campana está rota. Se le cayó a Diego.','The bell is broken. Diego dropped it, by accident.'], beats:[
  { late:[
    { n:'You are too late. The bus is a cloud of dust. A combi rattles to a stop beside you.' },
    { c:'chofer', s:'¿A dónde va?', e:'Where are you going?', m:'calm' },
    { teach:"Going", t:[["voy", "I go, I'm going"], ["vas", "you go (tú)"], ["va", "he, she or usted goes"]], note:"He asked with va. You answer about yourself." },
    { ask:'Tell him you are going to the next stop.', topic:'verbo', id:'v:ir-0', opts:[ { s:'Voy a la otra parada.', ok:1 }, { s:'Vas a la otra parada.', r:[ { p:'Vas is you go. You are talking about yourself: voy.' } ] }, { s:'Va a la otra parada.', r:[ { p:'Va is he, she or usted goes. You are talking about yourself: voy.' } ] } ] },
    { c:'chofer', s:'¿Tiene cambio?', e:'Do you have change?', m:'calm' },
    { teach:"Having", t:[["tengo", "I have"], ["tiene", "he, she has, or you have (usted)"]], note:"He asks tiene. You answer about yourself." },
    { ask:'Answer him.', topic:'tener', id:'v:tener-0', opts:[ { s:'Sí, tengo cambio.', ok:1 }, { s:'Sí, tiene cambio.', r:[ { p:'He asks tiene, you answer tengo. Questions and answers swap the ending.' } ] }, { s:'Sí, soy cambio.', r:[ { p:'You just told him you are small change. Having is tener: tengo.' } ] } ] },
    { c:'chofer', s:'¡Ahí está el camión!', e:"There's the bus!", m:'happy' },
    { n:'You bang on the door of the bus. It opens.' } ] },
  { c:'lupita', s:'¡Súbale, súbale! ¿A dónde va?', e:'Hop on, hop on! Where are you headed?', m:'happy' },
  { c:'lupita', s:"Mi camión se llama Relámpago.", e:"My bus is called Lightning.", m:'happy' },
  { n:"Relámpago has a top speed of twenty, a crocheted curtain, and a horn that plays most of a song." },
  { look:"Relámpago, from the inside.", spots:[["A sticker", "<b lang='es'>VELOCIDAD MÁXIMA: 20</b>. Top speed: 20. Somebody has added <b lang='es'>CON VIENTO</b>. With wind."], ["The curtain", "Crocheted by Doña Chela. It has outlived three engines."], ["The bell cord", "You pull it. Nothing rings. This town has a type."]] },
  { p:"That's Lupita, Diego's sister. She never got the note." },
  { teach:"Saying what you need", t:[["necesito", "I need"], ["ver", "to see"], ["las papas", "the potatoes"]], note:"Same pattern as puedo ayudar: the second verb stays whole." },
  { build:'Tell her: I need to see the potatoes, please.', show:'Necesito ver las papas, por favor.', ok:['necesito ver las papas por favor','por favor necesito ver las papas'], x:['necesita','los'], why:'After necesito, the second verb stays whole: ver.', id:'v:necesitar-0', topic:'verbo' },
  { c:'lupita', s:'¿Las papas? ¿Por qué?', e:'The potatoes? Why?', m:'worry' },
  { build:'Explain: the bell is with the potatoes.', show:'La campana está con las papas.', ok:['la campana está con las papas','con las papas está la campana'], x:['es','los'], tip:'Con means with. You are saying where the bell is, so use the word for places.', why:'One bell, so está. Its place, so estar.', topic:'serestar' },
  { c:'lupita', s:'¡No manches! ¡Ayúdeme!', e:'No way! Help me!', m:'cross' },
  { n:'You haul down the sacks together. In the third one, under {papa|the potatoes}, there it is: {campana|the bell}, with a crack down one side.' },
  { c:'lupita', s:'Ay, no. Está rota.', e:"Oh no. It's broken.", m:'worry' },
  { n:'On the back seat, very small, sits Diego. He must have run the whole way here.' },
  { c:'diego', s:'Se me cayó.', e:'Three small words. What he means by them is your next problem.', m:'sad', hide:1 },
  { teach:"Three small words", t:[["se cayó", "it fell, by itself"], ["me", "to me"]], note:"Put them together. What happened, and to whom?" },
  { ask:'What did Diego just tell you?', topic:'mexico', plain:1, loop:1, opts:[
    { s:'The bell fell. It was an accident', ok:1, r:[ { p:'Yes. Se me cayó is how you say "I dropped it", but word for word the bell did the falling and it happened to him. He is not dodging. Spanish simply does not treat an accident as something you did.' } ] },
    { s:'He threw the bell', r:[ { p:'Throwing it would be la aventé. In se me cayó, nobody throws anything. The bell does something by itself.' } ] },
    { s:'He fell off something', r:[ { p:'That would be me caí. Look again: se cayó, it fell. The me only says who it happened to.' } ] } ] },
  { c:'diego', s:'Quería una campana bonita para mi abuela.', e:'I wanted a beautiful bell for my grandmother.', m:'sad' },
  { n:'He had taken it down at dawn to polish it for the fiesta. Then the crash, then panic, then the nearest sack of {papa|potatoes}.' },
  { c:'diego', s:'Mi abuela va a estar muy enojada.', e:'My grandmother is going to be very angry.', m:'sad' },
  { teach:"You are, for a child", t:[["estás …", "you are … right now"], ["eres …", "you are … as a person"]], note:"Same split as está and es, now with tú. One of these can hurt." },
  { ask:'He is ten, so tú is right. What do you tell him?', topic:'serestar', opts:[
    { s:'No estás solo. Vamos juntos.', e:"You're not alone. We'll go together.", ok:1, set:'kind' },
    { s:'Tu abuela te quiere mucho.', e:'Your grandmother loves you very much.', ok:1, set:'kind', r:[ { p:'Querer is to want, but with a person it is to love.' } ] },
    { s:'Eres muy malo.', e:'You are very bad.', set:'harsh', r:[
      { n:'His chin starts to shake.' },
      { p:'You used ser, so you called him a bad person, not a boy who made a mistake. Take it back.' },
      { build:"Say: Sorry. You're not bad.", show:'Perdón. No eres malo.', ok:['perdón no eres malo'], x:['estás','es'], tip:'Perdón: sorry. Malo: bad. You are talking about what he is like, so use eres.', why:'Eres is the tú form of ser. No estás malo would only tell him he is not sick.', id:'v:ser-1', topic:'serestar' } ] } ] },
  { c:'diego', s:'¿Vamos a la plaza?', e:'Are we going to the plaza?', m:'worry' },
  { teach:"Let's go", t:[["vamos", "we go, or let's go"], ["a la plaza", "to the plaza"], ["al mercado", "to the market"]], note:"A + el joins into al. A + la stays apart." },
  { build:"Say yes, let's go to the plaza.", show:'Sí, vamos a la plaza.', ok:['sí vamos a la plaza'], x:['al','van'], why:'Al is only a + el. Plaza is feminine: a la plaza.', id:'v:ir-3', topic:'al' },
  { n:'Lupita turns Relámpago around and gives it everything. You are overtaken by a man carrying a wardrobe.' } ] },

 { id:'asamblea', es:'La fiesta', en:'Doña Chela wants the truth', bg:'noche', words:['boleto','padre'], clue:['Hay un boleto en la campana.','There is a ticket in the bell.'], boss:3, beats:[
  { n:'Lanterns, brass band, 900 people, and no sound. They part to let you through. Doña Chela is waiting.' },
  { n:"El Licenciado has a seat in the front row. He has changed his tie." },
  { p:"She'll question you in front of everyone, and she has a nose for whatever you find hardest. Three slips and she makes you start again." },
  { c:'chela', s:'¿Y bien? ¿Dónde está la campana?', e:'Well? Where is the bell?', m:'cross' },
  { build:'Tell her: here is the bell.', show:'Aquí está la campana.', ok:['aquí está la campana','la campana está aquí','está aquí la campana'], x:['es','el'], tip:'Aquí means here. You are saying where the bell is.', why:'Location, so estar.', topic:'serestar' },
  { c:'chela', s:'¿Toño tiene la culpa?', e:"Is it Toño's fault?", m:'cross' },
  { build:'Clear his name: no, Toño is sick.', show:'No, Toño está enfermo.', ok:['no toño está enfermo'], x:['es','enferma'], tip:'Enfermo means sick. It is how he is right now, not what he is like.', why:'Está enfermo is a condition. Toño is a man, so enfermo.', topic:'serestar' },
  { weak:3 },
  { c:'licenciado', s:"Quiquiriquí.", e:"Cock-a-doodle-doo.", m:'calm' },
  { n:"A murmur goes through the crowd. He makes a good point." },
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
  { c:'beto', s:"¿Y Ricardo?", e:"And Ricardo?", m:'worry' },
  { n:"You look down at the taco in your hand. Don Beto looks at it too. He takes off his hat." },
  { when:'accused', c:'tono', s:'¡Yo no soy malo!', e:"I'm not a bad man!", m:'happy' },
  { unless:'accused', c:'tono', s:'¡Ya estoy mejor!', e:"I'm better now!", m:'happy' },
  { c:'chela', s:'Ya somos amigos. Háblame de tú.', e:"We're friends now. Call me tú.", m:'happy' },
  { p:'Do you know what she just gave you? With tú, a door opens. Go on, use it.' },
  { build:"Ask her if she's all right. As a friend, this time.", show:'¿Estás bien?', ok:['estás bien'], x:['está','usted'], tip:'With tú, you are is estás.', why:'In your first minute here these words were too familiar. Now they are exactly right.', topic:'usted' },
  { c:'chela', s:'Sí. Ahora sí.', e:'Yes. Now I am.', m:'happy' },
  { c:'chela', s:"… ¿Ya comiste?", e:"… Have you eaten yet?", m:'happy' },
  { p:"Did you hear it? This morning it was ¿Ya comió? Now it's ¿Ya comiste? She changed the ending for you. I'm not crying. It's varnish." },
  { c:'lupita', s:'Oigan… hay algo en la campana.', e:"Hey, everyone… there's something in the bell.", m:'worry' },
  { n:'Rolled up inside is {boleto|a ticket}. One seat, San Jacinto to Oaxaca, 1962. Never used. Doña Chela goes very quiet.' },
  { p:'…I know that ticket. I was there the day she bought it.' } ] }
];

// Who you have met, and what they think of you. The first line whose flag is set wins.
const PEOPLE = [
  { id:'chispa', name:'Chispa', from:0, lines:[[null,'Says the varnish is natural.']] },
  { id:'chela', name:'Doña Chela', from:0, lines:[['seen:cocina','Has saved you a plate. It is not a small plate.'],['done','You may call her tú. She still wants to know if you ate.'],['rude','Knows you used tú too soon. Has decided to find it funny.'],[null,'Believes most problems are hunger.']] },
  { id:'beto', name:'Don Beto', from:1, lines:[['seen:paloma','Knows everything. Has told nobody the one thing.'],['waited','Moved that you waited twenty minutes. Also a little worried about you.'],[null,'Knows everything, with one exception so far.']] },
  { id:'ricardo', name:'Ricardo', from:1, lines:[['done','Was clever. Was ready. Was delicious.'],[null,'An avocado. Very clever.']] },
  { id:'diego', name:'Diego', from:1, lines:[['done','Tells everyone the two of you rang it.'],[null,'Knows nothing. Keeps bringing it up.']] },
  { id:'licenciado', name:'El Licenciado', from:2, lines:[['seen:corbata','Guards a nest. Wears red now. Has never looked happier, for a rooster.'],[null,'A rooster. Nobody mentions it.']] },
  { id:'paloma', name:'The pigeon', from:99, secret:'paloma', lines:[[null,'Saw everything. Waiting to be asked.']] },
  { id:'tono', name:'Toño', from:3, lines:[['accused','Introduces you as the one who thinks he is a bad man.'],[null,'Has survived nine fatal colds.']] },
  { id:'lupita', name:'Lupita', from:5, lines:[['late','Swears she left at five. The clock disagrees.'],[null,'The fastest driver in San Jacinto. Also the only one.']] }
];

// One reminder per weak spot, shown before a question while English help is on
const TIPS = {
  serestar: 'Es: what someone or something is. Está: how it is right now, or where it is.',
  usted: 'Usted for elders and people you have just met. Tú for friends and children.',
  genero: 'El goes with masculine words, la with feminine ones, and the describing word matches: el mango caro, la piña cara.',
  tener: 'In Spanish you have hunger, thirst and years: tengo hambre, tengo veinte años.',
  plural: 'More than one thing changes every word around it: la papa está, las papas están.',
  derecho: 'Derecho: straight ahead. A la derecha: to the right. A la izquierda: to the left.',
  al: 'A + el joins into al. A + la stays as two words.',
  verbo: 'The ending says who: tengo (I), tienes (you), tiene (he, she, usted), tenemos (we), tienen (they).',
  mexico: '¡Aguas! means watch out. ¡Provecho! means enjoy your meal. ¿Mande? means pardon?'
};

// Meanings printed on the word tiles
const TILE = { soy:'I am',mucho:'much',gusto:'pleasure',estoy:'I am (now)',es:'is',disculpe:'excuse me',está:'is (now, where)',usted:'you (respect)',bien:'well',estás:'you are (now)',tú:'you (friend)',puedo:'I can',ayudar:'to help',puede:'he, she can',ayuda:'he, she helps',me:'to me',da:'you give',dos:'two',aguacates:'avocados',por:'for',favor:'favor',doy:'I give',dónde:'where',la:'the (f)',campana:'bell',el:'the (m)',casa:'house',de:'of, from',toño:'his name',perdón:'sorry',necesita:'you need (usted)',algo:'anything',necesitas:'you need (tú)',están:'are (now, where)',las:'the (f, many)',papas:'potatoes',los:'the (m, many)',lejos:'far',parada:'bus stop',necesito:'I need',ver:'to see',con:'with',no:'no, not',eres:'you are',malo:'bad',sí:'yes',vamos:"let's go, we go",a:'to',plaza:'town square',al:'to the (m)',van:'they go',aquí:'here',enfermo:'sick (m)',enferma:'sick (f)',cuánto:'how much',cuestan:'they cost',mangos:'mangos',cuesta:'it costs',hacen:'they do',tengo:'I have',hambre:'hunger',quiero:'I want',cebolla:'onion',hago:'I do',agua:'water',fría:'cold (f)',frío:'cold (m)',una:'a (f)',bolsa:'bag',grande:'big',un:'a (m)',queremos:'we want',cuenta:'check',quieren:'they want',tiene:'you have (usted)',cambio:'change',tienes:'you have (tú)',hace:'he, she does',estados:'states',unidos:'united',desde:'since, from',mi:'my',abuela:'grandmother',cansada:'tired (f)',cansado:'tired (m)',gustan:'they please',tacos:'tacos',gusta:'it pleases',yo:'I',hermano:'brother',veinte:'twenty',años:'years',llamo:'I call',ana:'name',llama:'he, she calls',mis:'my (many)',primos:'cousins',viven:'they live',en:'in',puebla:'a city',vive:'he, she lives',somos:'we are',amigos:'friends',estamos:'we are (now)',son:'they are',entiendo:'I understand',entiende:'he, she understands',mañana:'tomorrow',voy:'I go',comer:'to eat',como:'I eat',mercado:'market',hoy:'today',que:'that',trabajar:'to work',trabajo:'I work',siga:'keep going (usted)',derecho:'straight',derecha:'right side',sigo:'I keep going',ahorita:'right now',hay:'there is',camión:'bus',farmacia:'pharmacy',cerca:'near',mole:'mole',muy:'very',rico:'delicious',fuiste:'you went (tú)',va:'he, she goes',usar:'to use',uso:'I use',ella:'she',sabe:'he, she knows',sé:'I know',él:'he',corte:'haircut',corto:'short (m)',corta:'short (f)',encanta:'it enchants',encantan:'they enchant',licenciado:'sir, the rooster',abra:'open (usted)',abre:'open (tú)',pico:'beak',mesa:'table',para:'for',qué:'what',recomiendas:'you recommend (tú)',recomienda:'you recommend (usted)',cuento:'story',perdí:'I lost',pierdo:'I lose',celular:'cell phone',negro:'black (m)',negra:'black (f)',pequeño:'small',y:'and',llame:'call (usted)',policía:'police',pongo:'I put',pone:'he, she puts',flores:'flowers',podemos:'we can',buscarlo:'to look for him',nuestro:'our',pan:'bread',mejor:'better',más:'more',su:'your, his, her',copete:'quiff',trenzas:'braids',mohawk:'mohawk',pelo:'hair',rubio:'blond (m)',rubia:'blond (f)',rosa:'pink',azul:'blue',gorra:'cap',paliacate:'bandana',aretes:'earrings',perro:'dog',gato:'cat',guajolote:'turkey',ajolote:'axolotl',pueblo:'town',charolas:'trays',tres:'three',conchas:'sweet rolls',concha:'sweet roll',nada:'nothing',más:'more',muchas:'many',le:'to him, her, you',duele:'it hurts',duelen:'they hurt',cabeza:'head',pies:'feet',quisiera:'I would like',abrir:'to open',depositar:'to deposit',cien:'100',ciento:'100 and …',pesos:'pesos',pelota:'ball',cobija:'blanket',unos:'some (m)',unas:'some (f)',lentes:'glasses',pasto:'grass',pasta:'pasta',sombrero:'hat',bufanda:'scarf',silla:'chair',luces:'lights',toldo:'awning',quiere:'he, she wants',corbata:'tie',morada:'purple (f)',morado:'purple (m)' ,qué:'what' };

// Secret scenes. need: what opens each one    to: the scene moves to another place
const SECRETS = [
 { id:"corbata", es:"La corbata", en:"The case of the missing tie", bg:"calle", time:"day", words:["corbata", "morado"], need:"done", hint:"Finish the chapter.", clue:["La corbata es una casa.", "The tie is a home."], beats:[
  {"n": "Five in the morning. Someone is crowing under your window. He has brought a document."},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (Urgent.)", "m": "bare"},
  {"p": "The document says Quiquiriquí, twice, and there's a drawing. It's his good tie: purple, with yellow stripes. It's gone. He feels undressed. We're not to mention it."},
  {"teach": "Colors of the evidence", "t": [["una corbata roja", "a red tie"], ["una corbata morada", "a purple tie"], ["una corbata azul", "a blue tie"]], "note": "The color comes after the thing and matches it, so -a for a tie. Azul never changes."},
  {"build": "Read the evidence back to him: a purple tie.", "show": "Una corbata morada.", "ok": ["una corbata morada"], "x": ["un", "morado"], "why": "Corbata is feminine, so una and morada.", "topic": "genero"},
  {"to": "puesto"},
  {"n": "Don Beto answers before you finish the question."},
  {"c": "beto", "s": "¿Corbata? Tengo una corbata roja.", "e": "Tie? I have a … tie.", "m": "happy", "hide": 1},
  {"n": "It is holding up the awning."},
  {"to": "casa"},
  {"c": "tono", "s": "Tengo una corbata azul. Es para mi funeral.", "e": "I have a … tie. It's for my funeral.", "m": "sad", "hide": 1},
  {"to": "parada"},
  {"c": "lupita", "s": "Hay algo morado en la torre.", "e": "There is something … in the tower.", "m": "happy", "hide": 1},
  {"ask": "Three witnesses. Which lead do you follow?", "topic": "genero", "opts": [{"s": "The church tower", "r": [{"p": "Morado: purple. Up we go."}], "ok": 1}, {"s": "Don Beto's stall", "r": [{"p": "Roja is red. And if we take it, the awning comes down."}]}, {"s": "Toño's house", "r": [{"p": "Azul is blue. Also, leave it. He has plans for that tie."}]}], "plain": 1, "loop": 1},
  {"to": "torre"},
  {"n": "The tie is here, purple and yellow, folded into a perfect circle. In the middle of it are two eggs. The pigeon looks at you."},
  {"c": "paloma", "s": "Es mi casa.", "e": "This is my home.", "m": "calm"},
  {"ask": "The Licenciado is waiting below. What do you tell the pigeon?", "topic": "usted", "opts": [{"s": "Es su casa. Con permiso.", "e": "It's your home. Excuse me.", "ok": 1}, {"s": "Necesito la corbata.", "e": "I need the tie.", "r": [{"c": "paloma", "s": "Yo necesito una casa.", "e": "I need a home.", "m": "cross"}, {"n": "It has a point."}], "soft": 1}], "loop": 1},
  {"to": "calle"},
  {"c": "licenciado", "s": "¿…?", "e": "He does not crow. He only looks at you.", "m": "bare"},
  {"build": "Explain it to him: the tie is a house.", "show": "La corbata es una casa.", "ok": ["la corbata es una casa"], "x": ["está", "un"], "why": "What something is uses ser: es.", "topic": "serestar", "tip": "You are saying what the tie is now, not where it is."},
  {"n": "You tell him everything: the tower, the nest, the eggs. He is silent for a long time, for a rooster."},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. Very softly.", "m": "bare"},
  {"n": "That evening he climbs the tower and sits down beside the nest, facing the stairs. Nobody gets past without saying con permiso."},
  {"n": "In the morning, someone has left a red tie on the step. Down in the market, Don Beto's awning has collapsed."} ] },
 { id:"cocina", es:"La cocina", en:"Doña Chela feeds you", bg:"cocina", time:"night", words:["rico", "poquito"], need:"kind", hint:"Be kind and polite to everyone in one playthrough.", clue:["El boleto es de doña Chela.", "The ticket is Doña Chela's."], beats:[
  {"n": "After the fiesta, Doña Chela takes your elbow. This isn't an invitation. It's a direction."},
  {"c": "chela", "s": "Siéntate. ¿Quieres mole?", "e": "Sit down. Do you want mole?", "m": "happy"},
  {"n": "She has already served it."},
  {"teach": "How full is full", "t": [["sí, gracias", "yes, thank you"], ["un poquito", "just a little bit"], ["ya no puedo más", "I can't manage any more"]], "note": "Learn all three. None of them will save you."},
  {"ask": "She is holding the spoon over your plate.", "topic": "mexico", "opts": [{"s": "Un poquito.", "e": "Just a little bit.", "r": [{"n": "The spoon comes down like a building."}], "ok": 1}, {"s": "Sí, gracias.", "e": "Yes, thank you.", "r": [{"n": "Correct, and too slow. There are now two plates."}], "ok": 1}, {"s": "Ya no puedo más.", "e": "I can't manage any more.", "r": [{"n": "She nods with great sympathy, and serves you more."}], "ok": 1}]},
  {"c": "chela", "s": "¿Más?", "e": "More?", "m": "happy"},
  {"ask": "Think carefully.", "topic": "mexico", "opts": [{"s": "No, gracias.", "e": "No, thank you.", "r": [{"n": "She laughs until she has to hold the table. You're so funny. She serves you more."}], "ok": 1}, {"s": "Es mucho.", "e": "That's a lot.", "r": [{"c": "chela", "s": "Es poquito.", "e": "It's a tiny bit.", "m": "happy"}, {"n": "She says this about a plate with a horizon."}], "ok": 1}]},
  {"teach": "The only way out", "t": [["el mole es rico", "mole is a rich dish: what it is like"], ["el mole está rico", "this mole tastes delicious, right now"], ["muy", "very"]], "note": "For food in front of you, use está. It tells the cook that this one, today, is good."},
  {"build": "Tell her the mole is very good.", "show": "El mole está muy rico.", "ok": ["el mole está muy rico", "está muy rico el mole"], "x": ["es", "la"], "why": "How food tastes right now uses estar.", "topic": "serestar"},
  {"c": "chela", "s": "¡Ay, qué amable!", "e": "Oh, how kind!", "m": "happy"},
  {"n": "She sits down, for the first time all day. It worked. The kitchen is quiet except for the clock."},
  {"c": "chela", "s": "El boleto es mío.", "e": "The ticket is mine.", "m": "calm"},
  {"c": "chela", "s": "Oaxaca. Un músico. 1962.", "e": "Oaxaca. A musician. 1962.", "m": "sad"},
  {"teach": "Asking why, gently", "t": [["¿Por qué …?", "Why …?"], ["no fuiste", "you didn't go (tú)"]], "note": "She asked you to call her tú, so this is a question between friends."},
  {"build": "Ask her: why didn't you go?", "show": "¿Por qué no fuiste?", "ok": ["por qué no fuiste"], "x": ["va", "eres"], "why": "Fuiste is you went, with tú.", "topic": "usted"},
  {"c": "chela", "s": "El camión llegó tarde.", "e": "The bus came late.", "m": "sad"},
  {"n": "Far off, Relámpago's horn plays most of a song. She smiles at the window for a while."},
  {"p": "There's more to it. There's always more to it. Ask me in Oaxaca."} ] },
 { id:"paloma", es:"La torre", en:"The pigeon saw everything", bg:"torre", time:"day", words:["paloma", "nadie"], need:"curious", hint:"Look at everything. Tap every object in every scene.", clue:["Don Beto quiere a doña Chela.", "Don Beto loves Doña Chela."], beats:[
  {"n": "You have looked at everything in this town, and something has noticed. At the top of the church tower, the pigeon is waiting. It has cleared a space for you."},
  {"c": "paloma", "s": "Buenas tardes. Yo lo vi todo.", "e": "Good afternoon. I saw everything.", "m": "calm"},
  {"n": "It has perfect diction."},
  {"p": "It TALKS? I'm a painted wooden cat, and I find this unsettling."},
  {"ask": "It watched the whole mystery from up here. What do you say?", "topic": "usted", "opts": [{"s": "¿Por qué no dijo nada?", "e": "Why didn't you say anything?", "ok": 1}, {"s": "¿Quién es usted?", "e": "Who are you?", "r": [{"c": "paloma", "s": "Una paloma.", "e": "A pigeon.", "m": "calm"}], "soft": 1}, {"s": "¿Qué onda, paloma?", "e": "What's up, pigeon?", "r": [{"c": "paloma", "s": "¿Somos amigos?", "e": "Are we friends?", "m": "cross"}, {"p": "Everyone in this town, I swear. Usted."}]}], "loop": 1},
  {"c": "paloma", "s": "Nadie me preguntó.", "e": "Nobody asked me.", "m": "calm"},
  {"n": "You think about your entire day."},
  {"c": "paloma", "s": "BETO + ???. ¿Quién es?", "e": "BETO + ???. Who is it?", "m": "happy"},
  {"teach": "Love needs an a", "t": [["quiero un taco", "I want a taco"], ["quiero a Ana", "I love Ana"]], "note": "With a person, slip an a in between. Leave it out and it sounds like you're ordering."},
  {"c": "paloma", "s": "Don Beto quiere a doña Chela.", "e": "Don Beto … Doña Chela.", "m": "happy", "hide": 1},
  {"ask": "What did the pigeon just tell you?", "topic": "mexico", "opts": [{"s": "He loves her", "r": [{"p": "Quiere a, plus a person. Thirty years selling fruit beside her plaza, and he never said it. The man who knows everything."}], "ok": 1}, {"s": "He wants something from her", "r": [{"p": "Then there would be a something. Quiere a, plus a person, is love."}]}, {"s": "He is waiting for her", "r": [{"p": "That would be espera a. Look at the verb again. You saw it in the lesson."}]}], "plain": 1, "loop": 1},
  {"build": "Ask if she knows.", "show": "¿Ella sabe?", "ok": ["ella sabe", "sabe ella"], "x": ["sé", "él"], "why": "Sabe goes with he, she and usted.", "topic": "verbo", "tip": "Ella: she. Sabe: he or she knows. To ask, just raise your voice at the end."},
  {"c": "paloma", "s": "Nadie le preguntó.", "e": "Nobody asked her.", "m": "calm"},
  {"n": "The pigeon looks out over the roofs. The interview is over."} ] },
 { id:"juicio", es:"El juicio", en:"The town puts you on trial", bg:"noche", time:"night", words:["culpa", "plato"], need:"trial", hint:"Offend at least two people in one playthrough. We are not proud of this hint.", clue:["Tengo la culpa. Lo siento.", "It's my fault. I'm sorry."], beats:[
  {"n": "Eleven at night. The fiesta has gone quiet in a way you don't like. Everyone is sitting in rows. All the rows are facing you."},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (Court is in session.)", "m": "cross"},
  {"c": "lupita", "s": "Silencio, por favor. El Licenciado va a hablar.", "e": "Silence, please. The Licenciado is going to speak.", "m": "worry"},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo.", "m": "cross"},
  {"c": "lupita", "s": "Gracias, Licenciado.", "e": "Thank you, sir.", "m": "worry"},
  {"p": "You're charged with crimes against good manners. I've read the file. It's mostly feathers."},
  {"when": "rude", "c": "chela", "s": "Usted usó tú conmigo.", "e": "You used tú with me.", "m": "cross"},
  {"when": "accused", "c": "tono", "s": "¡Usted dijo que soy malo! ¡Yo!", "e": "You said that I am bad! Me!", "m": "sad"},
  {"when": "harsh", "c": "diego", "s": "Yo lloré un poco.", "e": "I cried a little.", "m": "sad"},
  {"when": "waited", "c": "beto", "s": "Y esperó veinte minutos. Muy raro.", "e": "And you waited twenty minutes. Very strange.", "m": "worry"},
  {"teach": "Saying it's your fault", "t": [["perdón", "sorry, or excuse me"], ["lo siento", "I'm sorry: word for word, I feel it"], ["tengo la culpa", "it's my fault: I have the blame"]], "note": "Blame is something you have in Spanish, like hunger."},
  {"ask": "How do you plead?", "topic": "tener", "opts": [{"s": "Tengo la culpa. Lo siento.", "e": "It's my fault. I'm sorry.", "ok": 1}, {"s": "Soy la culpa.", "e": "I am the blame.", "r": [{"p": "You've just claimed to be Guilt itself. Bold. In Spanish you have blame: tengo."}]}, {"s": "¿Qué campana?", "e": "What bell?", "r": [{"c": "diego", "s": "¡Buena idea!", "e": "Good idea!", "m": "happy"}, {"n": "Diego is led gently to another row."}], "soft": 1}], "loop": 1},
  {"teach": "Promising", "t": [["voy a …", "I'm going to …"], ["usar", "to use"], ["usted", "you, with respect"]], "note": "The same voy a that you'd use for any plan."},
  {"build": "Promise the court: I'm going to use usted.", "show": "Voy a usar usted.", "ok": ["voy a usar usted"], "x": ["va", "uso"], "why": "Voy a plus the whole verb is I am going to.", "topic": "verbo"},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (He has reached a verdict.)", "m": "calm"},
  {"c": "lupita", "s": "El Licenciado dice: lavar los platos. Todos.", "e": "The Licenciado says: wash the dishes. All of them.", "m": "happy"},
  {"n": "Nine hundred people ate tonight. You wash until two in the morning. Halfway through, Doña Chela picks up a towel and starts to dry. Neither of you says anything. It's the best part of the evening."},
  {"c": "chela", "s": "Mañana, desayuno a las ocho.", "e": "Tomorrow, breakfast at eight.", "m": "calm"},
  {"p": "That's how she says forgiven."} ] }
];

// Things to buy for the town. x: wrong tiles    c: who thanks you    after: the narrator, or Chispa when there is no c
const SHOP = [
  { id:"pelota", es:"una pelota", en:"a ball", to:"Diego", price:50, x:["un", "quiere"], bg:"plaza", c:["diego", "¡Gracias! Yo no la rompo.", "Thank you! I won't break it.", "happy"], after:"It is on the church roof within a minute." },
  { id:"cobija", es:"una cobija", en:"a blanket", to:"Toño", price:60, x:["un", "quiere"], bg:"casa", c:["tono", "Gracias. Ahora sufro calientito.", "Thank you. Now I suffer nice and warm.", "happy"], after:"He asks you to describe how brave he looks." },
  { id:"lentes", es:"unos lentes", en:"sunglasses", to:"Lupita", price:80, x:["un", "quiere"], bg:"parada", c:["lupita", "¡Qué padre! Ahora soy más rápida.", "So cool! Now I'm faster.", "happy"], after:"She is not faster." },
  { id:"pasto", es:"pasto", en:"grass", to:"the plaza", price:100, x:["pasta", "quiere"], bg:"plaza", c:["chela", "¡Qué bonito! No pisar.", "How pretty! Keep off.", "happy"], after:"The sign has been waiting thirty years for this." },
  { id:"sombrero", es:"un sombrero", en:"a hat", to:"El Licenciado", price:150, x:["una", "quiere"], bg:"calle", c:["licenciado", "Quiquiriquí.", "Cock-a-doodle-doo. (He is overcome.)", "calm"], after:"He wears it that same afternoon, to settle a dispute between two other chickens." },
  { id:"bufanda", es:"una bufanda", en:"a scarf", to:"Chispa", price:200, x:["un", "quiere"], bg:"plaza", c:null, after:"For me? I'm made of wood. I don't get cold. This is completely unnecessary. … I'm never taking it off." },
  { id:"silla", es:"una silla", en:"a chair", to:"Doña Chela", price:250, x:["un", "quiere"], bg:"cocina", c:["chela", "¿Para mí? Siéntate tú.", "For me? You sit down.", "happy"], after:"It takes eleven minutes and two witnesses, but in the end she sits." },
  { id:"luces", es:"unas luces", en:"lights", to:"Relámpago", price:300, x:["unos", "quiere"], bg:"parada", c:["lupita", "¡Relámpago brilla!", "Lightning shines!", "happy"], after:"You can see the bus coming from two towns away. You have plenty of time." },
  { id:"toldo", es:"un toldo", en:"an awning", to:"Don Beto", price:400, x:["una", "quiere"], bg:"puesto", c:["beto", "¿Para mí? No sé qué decir.", "For me? I don't know what to say.", "worry"], after:"That makes twice." }
];
const NUMS = { 40:'cuarenta', 50:'cincuenta', 60:'sesenta', 70:'setenta', 80:'ochenta', 90:'noventa', 100:'cien', 110:'ciento diez', 140:'ciento cuarenta', 150:'ciento cincuenta', 160:'ciento sesenta', 180:'ciento ochenta', 200:'doscientos', 220:'doscientos veinte', 230:'doscientos treinta', 250:'doscientos cincuenta', 270:'doscientos setenta', 280:'doscientos ochenta', 300:'trescientos', 320:'trescientos veinte', 380:'trescientos ochenta', 400:'cuatrocientos', 420:'cuatrocientos veinte' };

// A visit to the stall, built like any other scene. pay: money changes hands
function shopping(i) {
  const step = i.price < 200 ? 10 : 20, less = i.price - step, near = i.price + step;
  const amounts = (right, others) => [{ s:'$' + right, ok:1 }, ...others.map(n => ({ s:'$' + n, r:[{ p:`${NUMS[n][0].toUpperCase() + NUMS[n].slice(1)} is ${n}. Listen for ${NUMS[right]}: ${right}.` }] }))];
  const total = (n, more) => ({ c:'beto', s:more ? `Para usted, ${NUMS[n]}.` : `Son ${NUMS[n]} pesos.`, e:more ? 'For you, … .' : 'That will be … pesos.', m:'happy', hide:1 });
  const done = [{ to:i.bg }, ...(i.c ? [{ c:i.c[0], s:i.c[1], e:i.c[2], m:i.c[3] }, { n:i.after }] : [{ p:i.after }])];
  return { id:'compra', es:'El puesto', en:`${i.en} for ${i.to}`, bg:'puesto', time:'day', shop:i, words:[], beats:[
    { c:'beto', s:'¡Pásele! ¿Qué va a llevar?', e:'Come in! What will you have?', m:'happy' },
    { teach:'What to ask for', t:[['quiero', 'I want'], [i.es, i.en], ['por favor', 'please']], note:'Put them together, in that order.' },
    { build:`Ask for ${i.en}, please.`, show:`Quiero ${i.es}, por favor.`, ok:[`quiero ${i.es} por favor`, `por favor quiero ${i.es}`], x:i.x, why:'Quiero is I want. The little word in front has to match the thing.', topic:'genero' },
    { teach:'Listen for the price', t:[less, i.price, near].sort((a, b) => a - b).map(n => [NUMS[n], String(n)]), note:'He is about to say one of these.' },
    total(i.price),
    { ask:'How much is he asking?', plain:1, loop:1, topic:'mexico', opts:amounts(i.price, [less, near]) },
    { teach:'Paying, or not yet', t:[['aquí tiene', 'here you go'], ['¿Cuánto es lo menos?', "what's your best price? Word for word: how much is the least?"]], note:'Asking for a better price is part of a market. Ask once, with a smile.' },
    { ask:'He holds out his hand. What do you say?', topic:'mexico', opts:[
      { s:'Aquí tiene.', e:'Here you go.', ok:1, r:[{ pay:i.price }, ...done] },
      { s:'¿Cuánto es lo menos?', e:"What's your best price?", ok:1, r:[
        { n:'He clutches his heart. He looks at the sky. He has been waiting all day for someone to ask.' }, total(less, 1),
        { ask:'What is his new price?', plain:1, loop:1, topic:'mexico', opts:amounts(less, [i.price, near]) }, { pay:less }, ...done] }] }] };
}

// The town. Each lot is bought with pesos and opens with a conversation you would really have there. people: who moves in
const LOTS = [
 { id:"llaves", es:"Las llaves", en:"Buy the town", name:"The deed", price:1, people:0, bg:"plaza", words:["llave", "pueblo"], blurb:"The mayor is gone. The town is for sale.", time:"day", lot:1, beats:[
  {"n": "The mayor of San Jacinto left this morning. He left the keys in a potted plant, with a note that says sorry."},
  {"c": "chela", "s": "El pueblo está en venta.", "e": "The town is for sale.", "m": "worry"},
  {"n": "Half the shops are boarded up. The fountain has been under repair since before the fountain."},
  {"c": "chela", "s": "Cuesta un peso.", "e": "It costs one peso.", "m": "calm"},
  {"c": "beto", "s": "¿Es lo menos?", "e": "Is that the best price?", "m": "happy"},
  {"n": "Everyone looks at Don Beto."},
  {"teach": "Buying a town", "t": [["quiero el pueblo", "I want the town"], ["sí", "yes"]], "note": "The same quiero you use for tacos. The town is masculine: el pueblo."},
  {"build": "Tell them: yes, I want the town.", "show": "Sí, quiero el pueblo.", "ok": ["sí quiero el pueblo"], "x": ["la", "quiere"], "why": "Pueblo is masculine, so el.", "topic": "genero"},
  {"c": "lupita", "s": "¡Un día vamos a ser la capital!", "e": "One day we're going to be the capital!", "m": "happy"},
  {"n": "Everyone laughs. Then, one at a time, everyone stops laughing."},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (Seconded.)", "m": "calm"},
  {"p": "Mexico City has 9,216,407 people. We have 900, and I'm counting the rooster. So. Where do we start?"},
  {"pay": 1} ] },
 { id:"panaderia", es:"La panadería", en:"The bakery", name:"Bakery", price:120, people:600, bg:"panaderia", words:["pan", "charola"], blurb:"Order sweet bread and survive the tongs.", time:"day", lot:1, beats:[
  {"n": "The bakery closed in 1994. There is still bread in the window. It is also from 1994."},
  {"c": "meche", "s": "¡Por fin! Soy Meche. Hago el mejor pan de México.", "e": "Finally! I'm Meche. I make the best bread in Mexico.", "m": "happy"},
  {"n": "She says it in the direction of Doña Chela's house, and louder than she needs to."},
  {"p": "Nobody serves you in a Mexican bakery. You take a tray and tongs and choose for yourself. If you drop one, everybody will be very kind about it for years."},
  {"teach": "At the bakery", "t": [["las charolas", "the trays"], ["las pinzas", "the tongs"], ["¿Dónde están …?", "Where are …?"]], "note": "Several trays, so están."},
  {"build": "Ask where the trays are.", "show": "¿Dónde están las charolas?", "ok": ["dónde están las charolas", "las charolas dónde están"], "x": ["está", "los"], "why": "More than one, so están and las.", "topic": "plural"},
  {"c": "meche", "s": "Ahí, con las pinzas.", "e": "There, with the tongs.", "m": "happy"},
  {"n": "You lift a concha: a round sweet roll with a sugar shell. It is still warm. For a moment you have no problems."},
  {"c": "meche", "s": "¿Cuántas conchas va a llevar?", "e": "How many conchas will you take?", "m": "happy"},
  {"teach": "How many", "t": [["tres conchas", "three conchas"], ["nada más", "that's all: nothing more"]], "note": "Nada más is how you tell any shopkeeper you're done."},
  {"build": "Say: three conchas, that's all.", "show": "Tres conchas, nada más.", "ok": ["tres conchas nada más"], "x": ["concha", "muchas"], "why": "Nada más closes the order.", "topic": "plural"},
  {"n": "She puts four in the bag."},
  {"ask": "You counted. That is four. What do you say?", "topic": "mexico", "opts": [{"s": "¡Gracias por el pilón!", "e": "Thanks for the extra!", "r": [{"n": "Her face changes completely. You are one of them now."}], "ok": 1}, {"s": "Son cuatro. Quiero tres.", "e": "There are four. I want three.", "r": [{"c": "meche", "s": "Es el pilón, joven.", "e": "It's the pilón, young one.", "m": "worry"}, {"p": "El pilón: a little something extra, free, so you'll come back. You don't argue with it. You say thank you."}], "soft": 1}], "loop": 1},
  {"c": "meche", "s": "Dígale a Chela que mi pan es mejor.", "e": "Tell Chela that my bread is better.", "m": "cross"},
  {"n": "You will not be telling her that."},
  {"n": "By noon the smell has reached the next town. By evening, so has the news."},
  {"pay": 120} ] },
 { id:"salon", es:"El salón", en:"The salon", name:"Salon", price:200, people:1500, bg:"salon", words:["corte", "pelo"], blurb:"Get a haircut. Survive the gossip.", time:"day", lot:1, beats:[
  {"n": "The salon has been open for an hour and already knows more than Don Beto."},
  {"c": "yadira", "s": "¡Siéntate, mi amor! ¿Qué te hacemos?", "e": "Sit down, my love! What are we doing to you?", "m": "happy"},
  {"p": "Relax. Mi amor is not a proposal. Stylists, market ladies and other people's aunts call everybody that."},
  {"teach": "In the chair", "t": [["quiero un corte", "I want a haircut"], ["no muy corto", "not very short"]], "note": "Say the second part slowly and clearly."},
  {"build": "Tell her: I want a haircut, not very short.", "show": "Quiero un corte, no muy corto.", "ok": ["quiero un corte no muy corto"], "x": ["corta", "quiere"], "why": "Un corte is masculine, so corto.", "topic": "genero"},
  {"c": "yadira", "s": "Claro, claro. ¿Ya supiste el chisme?", "e": "Sure, sure. Did you hear the gossip?", "m": "happy"},
  {"n": "The scissors speed up."},
  {"c": "yadira", "s": "Toño está… bien.", "e": "Toño is… fine.", "m": "worry"},
  {"n": "Every dryer in the room switches off."},
  {"teach": "Listening properly", "t": [["¡No me digas!", "you don't say! Word for word: don't tell me!"], ["¿En serio?", "seriously?"]], "note": "In a salon, silence is an insult. ¡No me digas! means please, tell me everything."},
  {"ask": "She is waiting for a reaction. The scissors are near your ear.", "topic": "mexico", "opts": [{"s": "¡No me digas!", "e": "You don't say!", "r": [{"n": "Correct. She is delighted. The scissors slow down."}], "ok": 1}, {"s": "¿En serio?", "e": "Seriously?", "r": [{"n": "She tells it again from the beginning, with voices."}], "ok": 1}, {"s": "No me interesa.", "e": "I'm not interested.", "r": [{"n": "The scissors stop. So does the music. You will be leaving with slightly less hair than planned."}]}]},
  {"c": "yadira", "s": "¡List~! ¡Qué guap~!", "e": "Done! You look great!", "m": "happy"},
  {"n": "You look in the mirror. You look like someone who owns a town.", "you": "happy"},
  {"teach": "Loving things", "t": [["me encanta", "I love it: one thing"], ["me encantan", "I love them: several things"]], "note": "It works like gusta. Word for word, it enchants me."},
  {"build": "One haircut. Tell her you love it.", "show": "¡Me encanta!", "ok": ["me encanta"], "x": ["encantan", "yo"], "why": "One haircut, so encanta.", "topic": "plural"},
  {"p": "She can change your hair whenever you like now. It costs pesos and about forty minutes of other people's business."},
  {"pay": 200} ] },
 { id:"consultorio", es:"El consultorio", en:"The doctor's office", name:"Doctor", price:250, people:1500, bg:"consultorio", words:["cabeza", "medicina"], blurb:"Say what hurts. Toño goes first.", time:"day", lot:1, beats:[
  {"n": "The new doctor arrives from Puebla with one suitcase. There is already a line outside. The line is Toño."},
  {"c": "doctora", "s": "Buenos días. ¿Qué le duele?", "e": "Good morning. What hurts?", "m": "calm"},
  {"c": "tono", "s": "Todo.", "e": "Everything.", "m": "sad"},
  {"c": "doctora", "s": "¿Desde cuándo?", "e": "Since when?", "m": "calm"},
  {"c": "tono", "s": "Desde 1987.", "e": "Since 1987.", "m": "sad"},
  {"n": "She writes for a long time."},
  {"teach": "What hurts", "t": [["me duele la cabeza", "my head hurts"], ["le duele la cabeza", "his, her or your head hurts (usted)"], ["me duelen los pies", "my feet hurt"]], "note": "Word for word, the head hurts me. One thing duele, several things duelen, and the body part takes el or la, not my."},
  {"build": "Toño is too weak to go on. Tell her: his head hurts.", "show": "Le duele la cabeza.", "ok": ["le duele la cabeza", "la cabeza le duele"], "x": ["me", "duelen"], "why": "Le is to him. One head, so duele.", "topic": "plural"},
  {"c": "doctora", "s": "¿Toma medicina?", "e": "Does he take any medicine?", "m": "calm"},
  {"c": "tono", "s": "Catorce.", "e": "Fourteen.", "m": "happy"},
  {"ask": "You have seen those bottles.", "topic": "mexico", "opts": [{"s": "Trece son miel.", "e": "Thirteen are honey.", "r": [{"n": "Toño looks at you the way people look at a sinking boat."}], "ok": 1}, {"s": "Toma mucha medicina.", "e": "He takes a lot of medicine.", "r": [{"p": "True, and no help to anyone. She needs facts."}], "soft": 1}], "loop": 1},
  {"c": "doctora", "s": "Señor, usted está sano.", "e": "Sir, you are healthy.", "m": "calm"},
  {"n": "Toño goes white. It is the worst news he has ever had."},
  {"c": "tono", "s": "¿Cuánto tiempo me queda?", "e": "How much time do I have left?", "m": "sad"},
  {"c": "doctora", "s": "Cuarenta años.", "e": "Forty years.", "m": "calm"},
  {"c": "doctora", "s": "¿Y a usted? ¿Qué le duele?", "e": "And you? What hurts?", "m": "happy"},
  {"build": "You have been walking all week. Tell her your feet hurt.", "show": "Me duelen los pies.", "ok": ["me duelen los pies", "los pies me duelen"], "x": ["duele", "mis"], "why": "Two feet, so duelen. Los, not mis.", "topic": "plural"},
  {"c": "doctora", "s": "Usted construye un pueblo. Es normal.", "e": "You're building a town. It's normal.", "m": "happy"},
  {"n": "People start arriving from places with worse doctors, and no Toño to test them on."},
  {"pay": 250} ] },
 { id:"vet", es:"La veterinaria", en:"The vet", name:"Vet", price:300, people:3000, bg:"veterinaria", words:["perro", "gato"], blurb:"The rooster denies being a patient. Adopt a pet.", time:"day", lot:1, beats:[
  {"n": "The new vet is wonderful with animals, and allergic to all of them."},
  {"c": "paco", "s": "Buenas… ¡achú!… tardes.", "e": "Good… achoo!… afternoon.", "m": "worry"},
  {"teach": "When someone sneezes", "t": [["¡Salud!", "bless you! Word for word: health"]], "note": "It's also what you say when you raise a glass."},
  {"ask": "What do you say to him?", "topic": "mexico", "opts": [{"s": "¡Salud!", "e": "Bless you!", "ok": 1}, {"s": "¡Provecho!", "e": "Enjoy your meal!", "r": [{"n": "He checks his mustache for food."}]}, {"s": "¡Aguas!", "e": "Watch out!", "r": [{"n": "He drops to the floor. He is very well trained."}]}], "loop": 1},
  {"c": "paco", "s": "Gracias. ¿Quién es el paciente?", "e": "Thank you. Who is the patient?", "m": "happy"},
  {"n": "El Licenciado is standing on the examination table. He would like it known that he is here to inspect the building."},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (The lighting is poor.)", "m": "cross"},
  {"c": "paco", "s": "Tiene que abrir el pico.", "e": "He has to open his beak.", "m": "worry"},
  {"teach": "Telling someone to open up", "t": [["abra el pico", "open your beak (usted)"], ["abre el pico", "open your beak (tú)"]], "note": "One letter decides whether he does it."},
  {"build": "Ask him: Licenciado, open your beak, please.", "show": "Licenciado, abra el pico, por favor.", "ok": ["licenciado abra el pico por favor", "por favor licenciado abra el pico"], "x": ["abre", "la"], "why": "Abra is the usted command. You remember the tie.", "topic": "usted"},
  {"n": "He opens it one centimeter. It is understood that this is a favor."},
  {"c": "paco", "s": "Está sano. Un poco orgulloso.", "e": "He's healthy. A little proud.", "m": "happy"},
  {"c": "paco", "s": "¿Quiere adoptar un animal?", "e": "Do you want to adopt an animal?", "m": "happy"},
  {"teach": "Four candidates", "t": [["el perro", "the dog"], ["el gato", "the cat"], ["el guajolote", "the turkey"], ["el ajolote", "the axolotl"]], "note": "Guajolote and ajolote come from Nahuatl, like aguacate and elote. Elsewhere a turkey is a pavo."},
  {"ask": "They are all looking at you. The turkey is looking hardest.", "topic": "genero", "opts": [{"s": "Quiero adoptar un perro.", "e": "I want to adopt a dog.", "r": [{"me": {"pet": "perro"}}], "ok": 1}, {"s": "Quiero adoptar un gato.", "e": "I want to adopt a cat.", "r": [{"me": {"pet": "gato"}}], "ok": 1}, {"s": "Quiero adoptar un guajolote.", "e": "I want to adopt a turkey.", "r": [{"me": {"pet": "guajolote"}}], "ok": 1}, {"s": "Quiero adoptar un ajolote.", "e": "I want to adopt an axolotl.", "r": [{"me": {"pet": "ajolote"}}], "ok": 1}]},
  {"c": "paco", "s": "¿Cómo se llama?", "e": "What is its name?", "m": "happy"},
  {"ask": "Se llama … means its name is …", "topic": "mexico", "opts": [{"s": "Se llama Taco.", "e": "Its name is Taco.", "r": [{"me": {"petName": "Taco"}}], "ok": 1}, {"s": "Se llama Frijol.", "e": "Its name is Bean.", "r": [{"me": {"petName": "Frijol"}}], "ok": 1}, {"s": "Se llama Señor Pérez.", "e": "Its name is Mr. Pérez.", "r": [{"me": {"petName": "Señor Pérez"}}], "ok": 1}]},
  {"n": "You leave with a pet, a form in triplicate, and a rooster who insists on walking behind you, not with you.", "you": "happy"},
  {"c": "paco", "s": "¡Achú!", "e": "Achoo!", "m": "happy"},
  {"pay": 300} ] },
 { id:"restaurante", es:"La fonda", en:"The restaurant", name:"Restaurant", price:350, people:6000, bg:"fonda", words:["mesa", "sopa"], blurb:"Order lunch. Do not believe \"it isn't spicy\".", time:"day", lot:1, beats:[
  {"n": "Doña Chela agrees to open a restaurant on one condition: she decides what people eat."},
  {"c": "diego", "s": "Buenas tardes. ¿Mesa para cuántos?", "e": "Good afternoon. Table for how many?", "m": "happy"},
  {"n": "The waiter is ten years old and standing on a crate."},
  {"teach": "Getting a table", "t": [["una mesa", "a table"], ["para dos", "for two"]], "note": "You and Chispa. She doesn't eat. She judges."},
  {"build": "Ask for a table for two, please.", "show": "Una mesa para dos, por favor.", "ok": ["una mesa para dos por favor", "por favor una mesa para dos"], "x": ["un", "somos"], "why": "Mesa is feminine, so una.", "topic": "genero"},
  {"c": "diego", "s": "Hay sopa, arroz y mole.", "e": "There's soup, rice and mole.", "m": "happy"},
  {"teach": "Asking for advice", "t": [["¿Qué me recomiendas?", "what do you recommend? (tú)"], ["¿Qué me recomienda?", "what do you recommend? (usted)"]], "note": "Your waiter is ten."},
  {"build": "Ask him what he recommends.", "show": "¿Qué me recomiendas?", "ok": ["qué me recomiendas"], "x": ["recomienda", "yo"], "why": "He is a child, so tú: recomiendas.", "topic": "usted"},
  {"c": "diego", "s": "El mole. Mi abuela nos está viendo.", "e": "The mole. My grandmother is watching us.", "m": "worry"},
  {"teach": "The big question", "t": [["¿Pica?", "is it spicy?"], ["no pica", "it isn't spicy"]], "note": "Picar is to sting. Ask first. Then decide whether to believe the answer."},
  {"c": "diego", "s": "No pica.", "e": "It isn't spicy.", "m": "calm"},
  {"n": "Everyone in the room suddenly finds the floor interesting."},
  {"n": "You take a bite. You can hear colors.", "you": "sad"},
  {"ask": "Say something. Quickly.", "topic": "mexico", "opts": [{"s": "Una tortilla, por favor.", "e": "A tortilla, please.", "r": [{"n": "Yes. Tortilla, salt, lime. The room nods. You will live."}], "ok": 1}, {"s": "Agua, por favor.", "e": "Water, please.", "r": [{"n": "Water moves it around. Everyone learns this exactly once."}], "soft": 1}, {"s": "¡Qué rico!", "e": "How delicious!", "r": [{"n": "You are weeping. Doña Chela has never been so proud."}], "soft": 1}], "loop": 1},
  {"p": "Now notice something. Nobody has brought the check, and nobody will. Here it's rude to hurry a guest out. You stay, you talk, and when you're ready, you ask."},
  {"build": "Ask for the check, please.", "show": "La cuenta, por favor.", "ok": ["la cuenta por favor", "por favor la cuenta"], "x": ["el", "cuento"], "why": "La cuenta is the check here, and an account at the bank.", "topic": "genero", "tip": "La cuenta: the check."},
  {"c": "chela", "s": "La casa invita.", "e": "The house is treating you.", "m": "happy"},
  {"n": "It's on the house. By Sunday there is a line around the block, and every person in it has been told that it isn't spicy."},
  {"pay": 350} ] },
 { id:"banco", es:"El banco", en:"The bank", name:"Bank", price:400, people:4000, bg:"banco", words:["banco", "firma"], blurb:"Open an account. Meet the management.", time:"day", lot:1, beats:[
  {"n": "Every serious town has a bank. Yours is serious, up to a point."},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (He is the manager.)", "m": "calm"},
  {"c": "paloma", "s": "Buenos días. ¿En qué le puedo ayudar?", "e": "Good morning. How can I help you?", "m": "calm"},
  {"p": "The manager is a rooster. The teller is a pigeon. She has perfect diction and I would like us all to stay professional."},
  {"teach": "Very polite at the bank", "t": [["quisiera", "I would like: softer than quiero"], ["abrir", "to open"], ["una cuenta", "an account. In a restaurant, the check"]], "note": "Quisiera is for banks, offices and anyone in a tie."},
  {"build": "Tell her: I would like to open an account.", "show": "Quisiera abrir una cuenta.", "ok": ["quisiera abrir una cuenta"], "x": ["quiere", "un"], "why": "After quisiera, the second verb stays whole: abrir.", "topic": "verbo"},
  {"c": "paloma", "s": "¿Trae identificación?", "e": "Did you bring identification?", "m": "calm"},
  {"ask": "She holds out one wing.", "topic": "mexico", "opts": [{"s": "Sí, aquí tiene.", "e": "Yes, here you go.", "ok": 1}, {"s": "Sí, soy yo.", "e": "Yes, it's me.", "r": [{"c": "paloma", "s": "Eso dicen todos.", "e": "That's what they all say.", "m": "cross"}], "soft": 1}, {"s": "No traigo.", "e": "I don't have it on me.", "r": [{"c": "paloma", "s": "Qué sorpresa.", "e": "What a surprise.", "m": "cross"}, {"n": "It is in your hand."}], "soft": 1}], "loop": 1},
  {"c": "paloma", "s": "Firme aquí, aquí y aquí.", "e": "Sign here, here and here.", "m": "calm"},
  {"n": "You sign eleven times. The twelfth page is a drawing of a chicken. The manager watches you closely. You sign it."},
  {"c": "paloma", "s": "¿Cuánto va a depositar?", "e": "How much are you going to deposit?", "m": "calm"},
  {"teach": "Putting money in", "t": [["voy a depositar", "I'm going to deposit"], ["cien pesos", "a hundred pesos"]], "note": "Exactly 100 is cien. Ciento only appears with more after it: ciento diez."},
  {"build": "Tell her: I'm going to deposit a hundred pesos.", "show": "Voy a depositar cien pesos.", "ok": ["voy a depositar cien pesos"], "x": ["va", "ciento"], "why": "Voy a plus the whole verb. Exactly 100 is cien.", "topic": "verbo"},
  {"c": "licenciado", "s": "Quiquiriquí.", "e": "Cock-a-doodle-doo. (Approved.)", "m": "calm"},
  {"p": "Your savings are now in the care of two birds. This is how capitals begin."},
  {"n": "Word gets out that there is a bank where nobody has ever been shouted at. Four thousand people move in."},
  {"pay": 400} ] },
 { id:"policia", es:"La policía", en:"The police station", name:"Police station", price:500, people:5000, bg:"policia", words:["policia", "ayuda"], blurb:"Report a crime. Please. He is desperate.", time:"day", lot:1, beats:[
  {"n": "San Jacinto now has a police station, one officer, and no crime. The officer is taking it badly."},
  {"c": "ramirez", "s": "¿Un crimen? ¿Es un crimen?", "e": "A crime? Is it a crime?", "m": "happy"},
  {"teach": "Reporting something", "t": [["perdí", "I lost"], ["mi celular", "my cell phone"], ["me robaron", "I was robbed: they robbed me"]], "note": "Learn both. They lead to very different afternoons."},
  {"build": "Tell him: I lost my cell phone.", "show": "Perdí mi celular.", "ok": ["perdí mi celular"], "x": ["pierdo", "me"], "why": "Perdí is I lost, over and done.", "topic": "verbo"},
  {"c": "ramirez", "s": "¿Perdió? ¿No le robaron?", "e": "You lost it? You weren't robbed?", "m": "sad"},
  {"c": "ramirez", "s": "¿Cómo es?", "e": "What does it look like?", "m": "calm"},
  {"p": "¿Cómo es? asks for a description. ¿Cómo está? would ask how the phone is feeling."},
  {"teach": "Describing a thing", "t": [["es negro", "it's black"], ["es pequeño", "it's small"], ["y", "and"]], "note": "What something is like uses es."},
  {"build": "Describe it: it's black and small.", "show": "Es negro y pequeño.", "ok": ["es negro y pequeño", "es pequeño y negro"], "x": ["está", "negra"], "why": "Celular is masculine, and a description uses ser.", "topic": "serestar"},
  {"c": "ramirez", "s": "¿Dónde estaba usted a las tres?", "e": "Where were you at three?", "m": "cross"},
  {"n": "You remind him that you are the one reporting it."},
  {"ask": "He keeps his pen ready.", "topic": "serestar", "opts": [{"s": "En la fonda.", "e": "At the restaurant.", "r": [{"n": "He writes it down in capital letters and underlines it twice."}], "ok": 1}, {"s": "¿Soy sospechos~?", "e": "Am I a suspect?", "r": [{"c": "ramirez", "s": "¡Ojalá!", "e": "If only!", "m": "happy"}], "soft": 1}], "loop": 1},
  {"n": "Your pocket starts to ring."},
  {"c": "ramirez", "s": "Caso cerrado.", "e": "Case closed.", "m": "sad"},
  {"p": "Joking aside, learn this one. In Mexico the emergency number is 911, and these words matter."},
  {"teach": "For a real emergency", "t": [["¡Ayuda!", "help!"], ["llame a la policía", "call the police (usted)"], ["es una emergencia", "it's an emergency"]], "note": "Say them out loud now, so they're there if you ever need them."},
  {"build": "Practice it: call the police!", "show": "¡Llame a la policía!", "ok": ["llame a la policía"], "x": ["llama", "al"], "why": "Llame is the usted command. Policía is feminine: a la.", "topic": "al"},
  {"c": "ramirez", "s": "¡Estoy aquí! ¡Estoy aquí!", "e": "I'm here! I'm here!", "m": "happy"},
  {"n": "It is the best day of his career. Word spreads that San Jacinto is so safe, the police have to be cheered up."},
  {"pay": 500} ] },
 { id:"ofrenda", es:"Día de Muertos", en:"The night the dead come home", name:"Day of the Dead", price:300, people:8000, bg:"ofrenda", words:["vela", "flor"], blurb:"A festival. Bring flowers, food and a photograph.", time:"night", lot:1, need:["panaderia", "restaurante"], event:1, beats:[
  {"n": "Late October. Overnight, the market turns orange."},
  {"p": "Día de Muertos, the first and second of November. It isn't Halloween, and it isn't a sad day. The dead come home to visit, so you put out flowers to show them the way, and you cook."},
  {"c": "chela", "s": "Vamos a poner la ofrenda.", "e": "We're going to set up the ofrenda.", "m": "calm"},
  {"teach": "Building an ofrenda", "t": [["las flores", "the flowers: orange cempasúchil"], ["las velas", "the candles"], ["pongo", "I put"], ["aquí", "here"]], "note": "An ofrenda is a table for someone who is coming a long way."},
  {"build": "Help her. Say: I put the flowers here.", "show": "Pongo las flores aquí.", "ok": ["pongo las flores aquí", "aquí pongo las flores"], "x": ["pone", "los"], "why": "Pongo is I put. Flores is feminine: las.", "topic": "verbo"},
  {"c": "chela", "s": "Su comida favorita, también.", "e": "Their favorite food, too.", "m": "happy"},
  {"n": "Every family brings a photograph and a plate. Meche brings pan de muerto and, for once, makes no announcement about it."},
  {"c": "beto", "s": "Esta es la foto de Ricardo.", "e": "This is Ricardo's photo.", "m": "sad"},
  {"n": "It is a photograph of an avocado. Nobody laughs. Don Beto lights the candle himself."},
  {"c": "tono", "s": "Este es mi lugar.", "e": "This is my spot.", "m": "happy"},
  {"n": "Toño has reserved a space with his own portrait and a small sign: <b lang='es'>POR SI ACASO</b>. Just in case."},
  {"teach": "Missing someone", "t": [["extraño a …", "I miss …"], ["¿A quién extrañas?", "who do you miss? (tú)"]], "note": "The same little a as in quiero a. Spanish puts it before people we care about."},
  {"c": "chela", "s": "¿A quién extrañas?", "e": "Who do you miss?", "m": "calm"},
  {"ask": "She means it. Any answer is a good one.", "topic": "mexico", "opts": [{"s": "A alguien de mi familia.", "e": "Someone in my family.", "r": [{"n": "She moves two plates and makes room. Aquí, she says. Here."}], "ok": 1}, {"s": "A alguien especial.", "e": "Someone special.", "r": [{"n": "She doesn't ask who. She gives you a candle."}], "ok": 1}, {"s": "A nadie, por ahora.", "e": "Nobody, for now.", "r": [{"n": "Qué suerte, she says, and squeezes your hand. How lucky."}], "ok": 1}]},
  {"n": "When everyone has gone to look at the lights, she takes a small frame out of her apron. There is no picture in it."},
  {"c": "chela", "s": "No sé si está vivo.", "e": "I don't know if he is alive.", "m": "sad"},
  {"teach": "Offering", "t": [["podemos", "we can"], ["buscarlo", "look for him"]], "note": "The -lo on the end is him."},
  {"build": "Tell her: we can look for him.", "show": "Podemos buscarlo.", "ok": ["podemos buscarlo"], "x": ["puedo", "la"], "why": "Podemos is we can.", "topic": "verbo"},
  {"n": "She puts the empty frame on the table, among the others, and leaves the candle burning. Eight thousand people come to see the lights that night. Many of them never go home."},
  {"pay": 300} ] },
 { id:"rival", es:"Santa Rita", en:"The town next door is jealous", name:"Rival: Santa Rita", price:0, people:3000, bg:"calle", words:["iglesia", "mejor"], blurb:"Their mayor is visiting. He is being very polite about it.", time:"day", lot:1, minPop:10000, event:1, beats:[
  {"n": "A black car stops in front of the bakery. A man in a sash gets out and looks at your town the way people look at somebody else's soup."},
  {"c": "fermin", "s": "Soy el alcalde de Santa Rita.", "e": "I'm the mayor of Santa Rita.", "m": "calm"},
  {"c": "fermin", "s": "Qué pueblito tan… bonito.", "e": "What a… pretty little town.", "m": "happy"},
  {"p": "Pueblito. Did you hear that? The same -ito Doña Chela uses for love, he just used as a knife. This is a duel. Whoever stops being polite first loses."},
  {"teach": "Comparing", "t": [["más grande que", "bigger than"], ["mejor que", "better than"], ["su pan", "your bread (usted)"]], "note": "Más … que does it all, except mejor, which is already better."},
  {"c": "fermin", "s": "Mi iglesia es más grande que su iglesia.", "e": "My church is … than your church.", "m": "happy", "hide": 1},
  {"ask": "What did he just claim?", "topic": "mexico", "opts": [{"s": "His church is bigger", "r": [{"p": "Más grande que: bigger than. Smile. Always smile."}], "ok": 1}, {"s": "His church is older", "r": [{"p": "That would be más vieja que. Listen for grande."}]}, {"s": "His church is better", "r": [{"p": "He'd have said mejor. He didn't dare."}]}], "plain": 1, "loop": 1},
  {"n": "Behind you, Meche has come out of the bakery. She is holding a rolling pin, quite relaxed."},
  {"build": "Answer him: our bread is better than your bread.", "show": "Nuestro pan es mejor que su pan.", "ok": ["nuestro pan es mejor que su pan"], "x": ["más", "está"], "why": "Mejor already means better, so no más.", "topic": "serestar", "tip": "Nuestro: our. Mejor que: better than."},
  {"c": "meche", "s": "¡Por fin!", "e": "Finally!", "m": "happy"},
  {"c": "fermin", "s": "Mi pueblo es más tranquilo que su pueblo.", "e": "My town is quieter than your town.", "m": "cross"},
  {"ask": "Choose your most courteous weapon.", "topic": "mexico", "opts": [{"s": "Sí, no hay gente.", "e": "Yes, there's nobody there.", "r": [{"n": "Somewhere in the crowd, a person whistles."}], "ok": 1}, {"s": "Su pueblo es muy feo.", "e": "Your town is very ugly.", "r": [{"p": "Too direct. You just lost the duel and won the argument. Try again, with sugar."}]}], "loop": 1},
  {"c": "fermin", "s": "¿Y por qué tiene corbata el gallo?", "e": "And why is the rooster wearing a tie?", "m": "cross"},
  {"n": "All of San Jacinto stops breathing. A plate breaks. Nobody mentions it. NOBODY mentions it."},
  {"c": "licenciado", "s": "…", "e": "He looks at the mayor for eleven seconds.", "m": "cross"},
  {"c": "paloma", "s": "Qué falta de respeto.", "e": "What a lack of respect.", "m": "cross"},
  {"c": "fermin", "s": "Perdón, Licenciado.", "e": "I beg your pardon, sir.", "m": "sad"},
  {"n": "The duel is over. The mayor stands there for a while, turning his hat around in his hands."},
  {"c": "fermin", "s": "¿Hay casas en venta?", "e": "Are there houses for sale?", "m": "worry"},
  {"n": "Three thousand people move from Santa Rita to San Jacinto. One of them used to be the mayor. He's very happy here. He's in charge of the traffic light."},
  {"pay": 0} ] }
];
const START_POP = 900, STAYERS = 12, CAPITAL = 9216407; // Mexico City: INEGI, Encuesta Intercensal 2025
const MILESTONES = [[1500,'get on the map'],[3000,'get its own exit sign'],[6000,'make the next town nervous'],[10000,'be mentioned on the radio, by name'],[25000,'need a second traffic light'],[50000,'worry the state capital'],[CAPITAL,'be the largest city in Mexico']];

// Your own look. Basics are free; the rest is bought around town, in Spanish. In dialogue, ~ becomes o or a to match the player.
const SKINS = ['#f3d3b8', '#e0ac83', '#c98d62', '#a9714a', '#7f4f33', '#5b3623'], TOPS = ['#d4006f', '#00857a', '#1f6fb2', '#ffb81c', '#7b3fc4', '#f6f1e4'];
const HAIRS = { corto:'Short', rapado:'Buzz cut', largo:'Long', rizado:'Curly', chongo:'Bun', copete:'Quiff', trenzas:'Braids', mohawk:'Mohawk' };
const COLORS = { negro:'#1c1214', cafe:'#4a2a1c', castano:'#8a5230', gris:'#a9a3ad', rubio:'#e3b04b', rosa:'#f0569c', azul:'#1fa3b8' };
const PETS = { perro:'dog', gato:'cat', guajolote:'turkey', ajolote:'axolotl' };
const WEAR = { gorra:'Cap', lentes:'Round glasses', paliacate:'Bandana', aretes:'Earrings' };
// at: where you buy it    set: what changes on you
const MINE = [
  { id:'h_copete', at:'salon', es:'un copete', en:'a quiff', price:50, x:['una', 'quiere'], set:{ hair:'copete' } },
  { id:'h_trenzas', at:'salon', es:'unas trenzas', en:'braids', price:60, x:['unos', 'quiere'], set:{ hair:'trenzas' } },
  { id:'h_mohawk', at:'salon', es:'un mohawk', en:'a mohawk', price:80, x:['una', 'quiere'], set:{ hair:'mohawk' } },
  { id:'c_rubio', at:'salon', es:'el pelo rubio', en:'blonde hair', price:50, x:['rubia', 'quiere'], set:{ color:'rubio' } },
  { id:'c_rosa', at:'salon', es:'el pelo rosa', en:'pink hair', price:60, x:['la', 'quiere'], set:{ color:'rosa' } },
  { id:'c_azul', at:'salon', es:'el pelo azul', en:'blue hair', price:60, x:['la', 'quiere'], set:{ color:'azul' } },
  { id:'w_gorra', at:'puesto', es:'una gorra', en:'a cap', price:50, x:['un', 'quiere'], set:{ wear:'gorra' } },
  { id:'w_paliacate', at:'puesto', es:'un paliacate', en:'a bandana', price:50, x:['una', 'quiere'], set:{ wear:'paliacate' } },
  { id:'w_aretes', at:'puesto', es:'unos aretes', en:'earrings', price:60, x:['unas', 'quiere'], set:{ wear:'aretes' } },
  { id:'w_lentes', at:'puesto', es:'unos lentes', en:'glasses', price:60, x:['unas', 'quiere'], set:{ wear:'lentes' } },
  ...Object.entries({ perro:'a dog', gato:'a cat', guajolote:'a turkey', ajolote:'an axolotl' }).map(([k, en]) => ({ id:'p_' + k, at:'vet', es:'un ' + k, en, price:80, x:['una', 'quiere'], set:{ pet:k } }))
];
const PLACE = {
  salon: { es:'El salón', c:'yadira', hi:['¡Hola, mi amor! ¿Qué te hacemos hoy?', 'Hello, my love! What are we doing today?'], end:['¡Qué guap~!', 'You look great!'], after:'It takes forty minutes. You now know everything about the baker\'s cousin.' },
  puesto: { es:'El puesto', c:'beto', hi:['¡Pásele! ¿Qué va a llevar?', 'Come in! What will you have?'], end:['¡Qué elegante!', 'How elegant!'], after:'He holds up a mirror. He is looking at himself in it, but you can see a bit of you.' },
  vet: { es:'La veterinaria', c:'paco', hi:['¡Hola! ¿Quiere adoptar?', 'Hello! Do you want to adopt?'], end:['¡Achú!', 'Achoo!'], after:'You go home with company.' }
};
function errand(i) {
  const p = PLACE[i.at];
  return { id:'compra', es:p.es, en:i.en, bg:i.at === 'vet' ? 'veterinaria' : i.at, time:'day', shop:i, mine:1, words:[], beats:[
    { c:p.c, s:p.hi[0], e:p.hi[1], m:'happy' },
    { teach:'What to ask for', t:[['quiero', 'I want'], [i.es, i.en], ['por favor', 'please']], note:'Same pattern every time. That is the point: soon you will not have to think about it.' },
    { build:`Ask for ${i.en}, please.`, show:`Quiero ${i.es}, por favor.`, ok:[`quiero ${i.es} por favor`, `por favor quiero ${i.es}`], x:i.x, why:'Quiero is I want. The little word in front has to match the thing.', topic:'genero' },
    { c:p.c, s:`Son ${NUMS[i.price]} pesos.`, e:'That will be … pesos.', m:'happy', hide:1 },
    { teach:'The price', t:[i.price - 10, i.price, i.price + 10].map(n => [NUMS[n], String(n)]), note:'Which one did you hear?' },
    { ask:'How much do you pay?', plain:1, loop:1, topic:'mexico', opts:[i.price, i.price - 10, i.price + 10].map((n, k) => k ? { s:'$' + n, r:[{ p:`${NUMS[n][0].toUpperCase() + NUMS[n].slice(1)} is ${n}. Listen for ${NUMS[i.price]}: ${i.price}.` }] } : { s:'$' + n, ok:1 }) },
    { pay:i.price }, { n:p.after, you:'happy' }, { c:p.c, s:p.end[0], e:p.end[1], m:'happy' } ] };
}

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
const GLOSS = { buenas:'good',tardes:'afternoon',quién:'who',es:'is (ser: what something is)',usted:'you, respectful',mucho:'much, a lot',gusto:'pleasure',soy:'I am (ser)',doña:'respectful title before a first name',don:'respectful title before a first name',chela:'her name',ay:'oh!',la:'the (feminine)',las:'the (feminine, plural)',el:'the (masculine)',los:'the (masculine, plural)',campana:'bell',no:'no, not',está:'is (estar: how or where something is)',estás:'you are (estar, with tú)',somos:'we are (ser)',amigos:'friends',qué:'what',onda:'wave; ¿qué onda? is "what\'s up?"',joven:'young person',estoy:'I am (estar)',bien:'well, all right',fiesta:'party, town festival',a:'at, to',ocho:'eight',sin:'without',hay:'there is, there are',gracias:'thank you',beto:'his name',sabe:'knows',todo:'everything',en:'in, on, at',su:'his, her, your',puesto:'stall',pásele:'come on in',va:'go, goes; va a: going to',llevar:'to take, to buy',claro:'of course',que:'that',sí:'yes',son:'are; for prices, "it comes to"',veinte:'20',pesos:'pesos',doce:'12',sé:'I know',pero:'but',toño:'his name',malo:'depends on the verb: es malo or está malo. Which did he say?',ahorita:'now, soon or never',vengo:"I'm coming (back)",todavía:'still',aquí:'here',mmm:'hmm',cinco:'five',hola:'hi',diego:'his name',mi:'my',abuela:'grandmother',sigue:'keep going',derecho:'straight ahead',dos:'two',cuadras:'blocks',luego:'then',izquierda:'left',casa:'house',derecha:'right',enfermo:'sick',yo:'I',esta:'this',nota:'note',de:'of, from',para:'for',hermana:'sister',lupita:'her name',con:'with',papá:'dad (el papá)',puebla:'a big city, two hours away',papas:'potatoes',uy:'oof',están:'are (estar)',camión:'a big vehicle. Which one depends on the country',cerca:'near',corra:'run!',dónde:'where',tiene:'have, has',cambio:'change (money)',ahí:'there',súbale:'hop on',por:'for; ¿por qué? is "why?"',manches:'no manches: "no way!" (casual)',ayúdeme:'help me',rota:'broken (feminine)',estar:'to be',muy:'very',enojada:'angry (a woman)',vamos:'we go, let\'s go',plaza:'main square',y:'and',culpa:'fault',entonces:'then, so',perdón:'sorry',ven:'come (to a friend or child)',niño:'boy, child',o:'or',nuestra:'our',ya:'now, already',mejor:'better',háblame:'talk to me',tú:'you, friendly',oigan:'hey, everyone',algo:'something',mucha:'a lot',amor:'love',te:'you, to you',hacemos:'we do',supiste:'you found out (tú)',chisme:'gossip',guapo:'good-looking (a man)',guapa:'good-looking (a woman)',lista:'ready, or clever. The verb decides',achú:'achoo',paciente:'patient',abrir:'to open',pico:'beak',orgulloso:'proud',adoptar:'to adopt',animal:'animal',cómo:'how',cuántos:'how many',mesa:'table',sopa:'soup',arroz:'rice',nos:'us',viendo:'seeing; nos está viendo is watching us',pica:'it stings, it is spicy',invita:'invites, treats',crimen:'crime',perdió:'you lost (usted)',robaron:'they robbed',estaba:'you were, he or she was',tres:'three',ojalá:'if only, I hope so',caso:'case',cerrado:'closed',poner:'to put, to set up',ofrenda:'a table of gifts for the dead',comida:'food',favorita:'favorite',también:'also',foto:'photo',lugar:'place',quién:'who',extrañas:'you miss (tú)',si:'if',vivo:'alive',alcalde:'mayor',santa:'saint',rita:'a name',pueblito:'little town',tan:'so',iglesia:'church',grande:'big',tranquilo:'quiet, calm',falta:'lack',respeto:'respect',gallo:'rooster',casas:'houses',elegante:'elegant',hoy:'today',pueblo:'town, village',peso:'peso',venta:'sale; en venta is for sale',cuesta:'it costs',día:'day',días:'days; buenos días is good morning',buenos:'good',ser:'to be',capital:'capital',meche:'her name',hago:'I make',pan:'bread',méxico:'Mexico',pinzas:'tongs',cuántas:'how many',conchas:'round sweet rolls with a sugar shell',joven:'young person',pilón:'a little extra, free',dígale:'tell him or her',duele:'hurts',desde:'since',cuándo:'when',toma:'takes',medicina:'medicine',catorce:'14',señor:'sir',sano:'healthy',cuánto:'how much',tiempo:'time',queda:'is left',años:'years',construye:'you build, you are building',normal:'normal',ayudar:'to help',puede:'can',trae:'do you have with you',identificación:'ID',eso:'that',dicen:'they say',sorpresa:'surprise',firme:'sign (usted)',depositar:'to deposit',rompo:'I break',sufro:'I suffer',calientito:'nice and warm',más:'more',rápida:'fast',bonito:'pretty',pisar:'to step on',brilla:'shines',decir:'to say',menos:'less',ahora:'now',cuarenta:'40',cincuenta:'50',sesenta:'60',setenta:'70',ochenta:'80',noventa:'90',treinta:'30',cien:'100',ciento:'100, before another number',doscientos:'200',trescientos:'300',cuatrocientos:'400',mí:'me',diez:'10',siéntate:'sit down (tú)',favor:'favor; por favor is please',oaxaca:'a city in the south, famous for its mole',quieres:'you want (tú)',mole:'a rich sauce of chiles, spices and often chocolate',poquito:'tiny bit',amable:'kind',mío:'mine',músico:'musician',llegó:'arrived',silencio:'silence',hablar:'to speak',usó:'you used (usted)',conmigo:'with me',dijo:'you said (usted)',lloré:'I cried',poco:'a little',esperó:'you waited (usted)',minutos:'minutes',raro:'strange',buena:'good',idea:'idea',dice:'says',lavar:'to wash',platos:'plates',todos:'all of them',mañana:'tomorrow',desayuno:'breakfast',lo:'it',vi:'I saw',paloma:'pigeon',nadie:'nobody',preguntó:'asked',quiere:'wants. With a and a person, loves',le:'to him, to her',corbata:'tie',tengo:'I have',roja:'red',azul:'blue',funeral:'funeral',morado:'purple',torre:'tower',necesito:'I need',comió:'you ate (with usted)',comiste:'you ate (with tú)',pregunte:'ask!',este:'this',ricardo:'his name. The avocado',listo:'clever or ready. The verb decides',nada:'nothing',quiquiriquí:'cock-a-doodle-doo',licenciado:'a title for someone with a degree',permiso:'permission',fin:'end',puedo:'I can',más:'more, any more',adiós:'goodbye',mundo:'world',cruel:'cruel',llama:'(se llama) is called',relámpago:'lightning',media:'half',hora:'hour',se:'a small word for things that happen by themselves',me:'to me',cayó:'it fell. Who dropped it? Think about the small words',quería:'I wanted',una:'a (feminine)',bonita:'pretty, beautiful',cosas:'things',caen:'(se caen) fall',tarde:'late',padre:'here: cool, great',suena:'it sounds',ahora:'now',un:'a (masculine)',boleto:'ticket' };
if (typeof module !== 'undefined') module.exports = { SLIPS, CAST, SCENES, PROBES, GLOSS, RANKS, TIPS, TILE, PEOPLE, LOTS, MINE, errand, SKINS, TOPS, HAIRS, COLORS, PETS, WEAR, SECRETS, SHOP, NUMS, shopping };
