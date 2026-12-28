// All lessons live here. Edit this file to fix or add Spanish; the app needs no other change.
// Keep existing ids: saved progress is attached to them.

const UNITS = [
  { name: 'The market', es: 'El mercado', goal: 'Order food, ask prices, say what you need' },
  { name: 'People', es: 'La gente', goal: 'Say who you are, how you feel and who you know' },
  { name: 'The city', es: 'La ciudad', goal: 'Get around, make plans, ask for help' }
];

// u: unit, id, es: main answer, en: prompt, alt: other correct answers, ex/exEn: example, note
const WORDS = [
  { u:0, id:'aguacate', es:'el aguacate', en:'the avocado', pl:'aguacates', ex:'Quiero un aguacate maduro.', exEn:'I want a ripe avocado.' },
  { u:0, id:'jitomate', es:'el jitomate', en:'the red tomato', alt:['el tomate'], pl:'jitomates', ex:'Los jitomates están caros.', exEn:'The tomatoes are expensive.', note:'In central and southern Mexico, jitomate is the red tomato and tomate usually means the green tomatillo. In the north, tomate is the red one.' },
  { u:0, id:'cebolla', es:'la cebolla', en:'the onion', pl:'cebollas', ex:'Sin cebolla, por favor.', exEn:'No onion, please.' },
  { u:0, id:'limon', es:'el limón', en:'the lime', pl:'limones', ex:'Los tacos llevan limón.', exEn:'Tacos come with lime.', note:'In Mexico, limón is the small green lime. The plural limones loses the accent.' },
  { u:0, id:'elote', es:'el elote', en:'the corn on the cob', pl:'elotes', ex:'Me da un elote con chile.', exEn:'Give me a corn on the cob with chile.', note:'From Nahuatl. Dried corn kernels are maíz.' },
  { u:0, id:'naranja', es:'la naranja', en:'the orange', pl:'naranjas', ex:'La naranja está dulce.', exEn:'The orange is sweet.' },
  { u:0, id:'chile', es:'el chile', en:'the chili pepper', pl:'chiles', ex:'¿Pica mucho el chile?', exEn:'Is the chili very spicy?' },
  { u:0, id:'papa', es:'la papa', en:'the potato', pl:'papas', ex:'Quiero tacos de papa.', exEn:'I want potato tacos.', note:'Spain says patata. Mexico says papa. With an accent, papá is dad.' },
  { u:0, id:'mango', es:'el mango', en:'the mango', pl:'mangos', ex:'El mango está verde.', exEn:'The mango is unripe.' },
  { u:0, id:'pina', es:'la piña', en:'the pineapple', pl:'piñas', ex:'El taco al pastor lleva piña.', exEn:'A taco al pastor comes with pineapple.' },
  { u:0, id:'zanahoria', es:'la zanahoria', en:'the carrot', pl:'zanahorias', ex:'La zanahoria es barata.', exEn:'Carrots are cheap.' },
  { u:0, id:'sandia', es:'la sandía', en:'the watermelon', pl:'sandías', ex:'Quiero agua de sandía.', exEn:'I want watermelon agua fresca.' },
  { u:0, id:'cuesta', es:'¿Cuánto cuesta?', en:'How much does it cost?', alt:['a cómo está','a cuánto está','cuánto sale','qué precio tiene','cuánto vale','cuánto es'], ex:'¿Cuánto cuesta la piña?', exEn:'How much is the pineapple?' },
  { u:0, id:'puesto', es:'el puesto', en:'the market stall', ex:'El puesto está en la esquina.', exEn:'The stall is on the corner.' },
  { u:0, id:'bolsa', es:'la bolsa', en:'the bag', ex:'¿Tiene una bolsa?', exEn:'Do you have a bag?' },
  { u:0, id:'barato', es:'barato', en:'cheap', alt:['económico','barata','baratos','baratas'], ex:'El mango está barato hoy.', exEn:'Mangos are cheap today.' },
  { u:0, id:'caro', es:'caro', en:'expensive', alt:['cara','caros','caras'], ex:'¡Está muy caro!', exEn:"It's very expensive!" },
  { u:0, id:'agua', es:'el agua', en:'the water', ex:'El agua está fría.', exEn:'The water is cold.', note:'Agua is feminine, but words that start with a stressed a take el in the singular. Its adjectives stay feminine: el agua fría, las aguas frías.' },
  { u:0, id:'cambio', es:'el cambio', en:'the change (money you get back)', alt:['la morralla','el suelto','la feria'], ex:'¿Tiene cambio?', exEn:'Do you have change?', note:'La feria is Mexican slang for change or money.' },
  { u:0, id:'cuenta', es:'la cuenta', en:'the check (at a restaurant)', ex:'La cuenta, por favor.', exEn:'The check, please.' },
  { u:0, id:'provecho', es:'¡Provecho!', en:'Enjoy your meal!', alt:['buen provecho'], ex:'¡Provecho!', exEn:'Enjoy your meal!', note:'In Mexico people often say this to strangers when passing their table.' },
  { u:0, id:'campana', es:'la campana', en:'the bell', ex:'La campana está rota.', exEn:'The bell is broken.' },
  { u:0, id:'plaza', es:'la plaza', en:'the town square', alt:['el zócalo'], ex:'Vamos a la plaza.', exEn:"Let's go to the square.", note:'The main square of many Mexican cities is called el zócalo.' },

  { u:1, id:'rico', es:'rico', en:"delicious", ex:"¡Está muy rico!", exEn:"It's delicious!", note:"For food in front of you, say está rico. About a person, es rico means rich, as in money." },
  { u:1, id:'poquito', es:'un poquito', en:"a tiny bit", ex:"Hablo un poquito de español.", exEn:"I speak a tiny bit of Spanish.", note:"Poco with a softer ending. Mexicans use -ito and -ita to make almost anything smaller or kinder." },
  { u:1, id:'culpa', es:'la culpa', en:"the blame, the fault", ex:"Tengo la culpa.", exEn:"It's my fault.", note:"You have blame in Spanish: tener la culpa." },
  { u:1, id:'nadie', es:'nadie', en:"nobody", ex:"Nadie me preguntó.", exEn:"Nobody asked me." },
  { u:1, id:'plato', es:'el plato', en:"the plate", ex:"El plato está roto.", exEn:"The plate is broken." },
  { u:1, id:'nota', es:'la nota', en:'the note', alt:['el recado'], ex:'La nota es de Diego.', exEn:'The note is from Diego.' },
  { u:1, id:'roto', es:'roto', en:'broken', alt:['quebrado','quebrada','rota','rotos','rotas','descompuesto','descompuesta'], ex:'Mi celular está roto.', exEn:'My phone is broken.', note:'Cracked or snapped things are roto. A machine that stopped working is descompuesto.' },
  { u:1, id:'mama', es:'la mamá', en:'the mom', alt:['la madre','la mami'], ex:'Mi mamá trabaja mucho.', exEn:'My mom works a lot.', note:'Say mamá rather than madre in everyday talk. Madre turns up in a lot of Mexican swearing.' },
  { u:1, id:'papadad', es:'el papá', en:'the dad', alt:['el padre','el papi'], ex:'Mi papá es de Oaxaca.', exEn:'My dad is from Oaxaca.', note:'The accent matters: papá is dad, papa is potato.' },
  { u:1, id:'hermano', es:'el hermano', en:'the brother', ex:'Tengo un hermano.', exEn:'I have a brother.' },
  { u:1, id:'primo', es:'el primo', en:'the cousin (male)', ex:'Mi primo vive en Puebla.', exEn:'My cousin lives in Puebla.' },
  { u:1, id:'abuela', es:'la abuela', en:'the grandmother', alt:['la abuelita'], ex:'Mi abuela cocina muy rico.', exEn:'My grandmother cooks really well.', note:'Abuelita is just as common and more affectionate.' },
  { u:1, id:'novio', es:'el novio', en:'the boyfriend', ex:'Ana tiene novio.', exEn:'Ana has a boyfriend.' },
  { u:1, id:'gusto', es:'mucho gusto', en:'nice to meet you', alt:['un gusto','encantado','encantada'], ex:'Mucho gusto, soy Diego.', exEn:"Nice to meet you, I'm Diego." },
  { u:1, id:'mande', es:'¿Mande?', en:"Pardon? (polite, when you didn't hear)", alt:['perdón','cómo'], ex:'¿Mande? No escuché.', exEn:"Pardon? I didn't hear.", note:'Very Mexican, and many families teach it as the polite answer. Some people find it too submissive and prefer ¿Cómo? A bare ¿Qué? can sound curt.' },
  { u:1, id:'onda', es:'¿Qué onda?', en:"What's up? (casual, Mexican)", alt:['qué pasó','quiubo','qué hubo'], ex:'¿Qué onda, Diego?', exEn:"What's up, Diego?", note:'For friends, not for your boss or an older stranger.' },
  { u:1, id:'padre', es:'¡Qué padre!', en:'How cool!', alt:['qué chido está','qué cool','qué chido'], ex:'¡Qué padre está tu casa!', exEn:'Your house is so cool!', note:'¡Qué chido! means the same and is a bit more slangy.' },
  { u:1, id:'cansado', es:'cansado', en:'tired (a man)', ex:'Estoy cansado.', exEn:"I'm tired.", note:'A woman says cansada. Used with estar.' },
  { u:1, id:'contento', es:'contento', en:'happy, in a good mood (a man)', alt:['alegre','feliz'], ex:'Está muy contento hoy.', exEn:"He's very happy today.", note:'A woman is contenta. Used with estar.' },
  { u:1, id:'enfermo', es:'enfermo', en:'sick (a man)', alt:['malo','malito'], ex:'Mi hermano está enfermo.', exEn:'My brother is sick.' },
  { u:1, id:'chisme', es:'el chisme', en:'the gossip', ex:'¿Ya supiste el chisme?', exEn:'Did you hear the gossip?' },
  { u:1, id:'neta', es:'la neta', en:'the honest truth (Mexican slang)', ex:'La neta, no sé.', exEn:"Honestly, I don't know.", note:'¿Neta? on its own means "Seriously?"' },
  { u:1, id:'chamba', es:'la chamba', en:'the job, work (Mexican slang)', alt:['el jale'], ex:'Tengo mucha chamba.', exEn:"I've got a lot of work.", note:'The neutral word is el trabajo.' },
  { u:1, id:'cumple', es:'el cumpleaños', en:'the birthday', alt:['el cumple'], ex:'Hoy es mi cumpleaños.', exEn:"Today is my birthday.", note:'Singular, even though it ends in s.' },

  { u:2, id:'camion', es:'el camión', en:'the city bus', alt:['el autobús','el bus'], ex:'El camión pasa a las ocho.', exEn:'The bus comes at eight.', note:'In most of the Spanish-speaking world camión is a truck. In Mexico it is also the bus.' },
  { u:2, id:'pueblo', es:'el pueblo', en:"the town", ex:"El pueblo es bonito.", exEn:"The town is pretty.", note:"It can also mean the people." },
  { u:2, id:'llave', es:'la llave', en:"the key", ex:"No encuentro la llave.", exEn:"I can't find the key.", note:"In Mexico it is also the faucet." },
  { u:2, id:'pan', es:'el pan', en:"the bread", ex:"El pan está caliente.", exEn:"The bread is hot.", note:"Pan dulce is the sweet kind." },
  { u:2, id:'charola', es:'la charola', en:"the tray", ex:"¿Dónde están las charolas?", exEn:"Where are the trays?", note:"Many other countries say bandeja." },
  { u:2, id:'cabeza', es:'la cabeza', en:"the head", ex:"Me duele la cabeza.", exEn:"My head hurts." },
  { u:2, id:'medicina', es:'la medicina', en:"the medicine", ex:"Necesito medicina.", exEn:"I need medicine." },
  { u:2, id:'banco', es:'el banco', en:"the bank", ex:"El banco está cerca.", exEn:"The bank is near.", note:"It also means a stool or bench." },
  { u:2, id:'firma', es:'la firma', en:"the signature", ex:"Necesito su firma.", exEn:"I need your signature." },
  { u:2, id:'corte', es:'el corte', en:"the haircut", ex:"Quiero un corte.", exEn:"I want a haircut.", note:"Also a cut, or a power outage: un corte de luz." },
  { u:2, id:'pelo', es:'el pelo', en:"the hair", alt:["el cabello"], ex:"Tiene el pelo negro.", exEn:"She has black hair.", note:"El cabello is a little more formal." },
  { u:2, id:'perro', es:'el perro', en:"the dog", ex:"Mi perro se llama Taco.", exEn:"My dog is called Taco." },
  { u:2, id:'gato', es:'el gato', en:"the cat", ex:"El gato está en la mesa.", exEn:"The cat is on the table." },
  { u:2, id:'mesa', es:'la mesa', en:"the table", ex:"Una mesa para dos.", exEn:"A table for two." },
  { u:2, id:'sopa', es:'la sopa', en:"the soup", ex:"La sopa está caliente.", exEn:"The soup is hot." },
  { u:2, id:'policia', es:'la policía', en:"the police", ex:"Llame a la policía.", exEn:"Call the police.", note:"La policía is the force or a woman officer. El policía is a male officer." },
  { u:2, id:'ayuda', es:'¡Ayuda!', en:"Help!", alt:["auxilio"], ex:"¡Ayuda, por favor!", exEn:"Help, please!", note:"For emergencies in Mexico, call 911." },
  { u:2, id:'vela', es:'la vela', en:"the candle", ex:"Las velas están en la ofrenda.", exEn:"The candles are on the ofrenda." },
  { u:2, id:'flor', es:'la flor', en:"the flower", ex:"La flor es para mi mamá.", exEn:"The flower is for my mom." },
  { u:2, id:'iglesia', es:'la iglesia', en:"the church", ex:"La iglesia es muy grande.", exEn:"The church is very big." },
  { u:2, id:'mejor', es:'mejor', en:"better", ex:"Este pan es mejor.", exEn:"This bread is better.", note:"Never más mejor. Mejor already means more good." },
  { u:2, id:'ropa', es:'la ropa', en:"the clothes", ex:"La ropa está limpia.", exEn:"The clothes are clean.", note:"Singular in Spanish, like clothing: la ropa está." },
  { u:2, id:'chamarra', es:'la chamarra', en:"the jacket", ex:"Me gusta tu chamarra.", exEn:"I like your jacket.", note:"Mexican. Spain says chaqueta or cazadora." },
  { u:2, id:'talla', es:'la talla', en:"the size", ex:"¿Tiene una talla más chica?", exEn:"Do you have a smaller size?", note:"For clothes. For shoes it is el número." },
  { u:2, id:'farmacia', es:'la farmacia', en:"the pharmacy", ex:"La farmacia está abierta.", exEn:"The pharmacy is open." },
  { u:2, id:'receta', es:'la receta', en:"the prescription", ex:"¿Tiene receta?", exEn:"Do you have a prescription?", note:"In a kitchen it is a recipe." },
  { u:2, id:'tos', es:'la tos', en:"the cough", ex:"Tengo tos.", exEn:"I have a cough.", note:"A cough is something you have: tener." },
  { u:2, id:'escuela', es:'la escuela', en:"the school", ex:"La escuela está cerca.", exEn:"The school is near." },
  { u:2, id:'tarea', es:'la tarea', en:"the homework", ex:"Tengo mucha tarea.", exEn:"I have a lot of homework.", note:"Singular in Spanish, as in English." },
  { u:2, id:'despacio', es:'despacio', en:"slowly", ex:"Más despacio, por favor.", exEn:"More slowly, please." },
  { u:2, id:'autobus', es:'el autobús', en:"the bus (between cities)", ex:"El autobús sale a las tres.", exEn:"The bus leaves at three.", note:"People also say camión for these. The plural loses its accent: autobuses." },
  { u:2, id:'ventanilla', es:'la ventanilla', en:"the window seat", ex:"Ventanilla, por favor.", exEn:"Window seat, please.", note:"A window in a house is la ventana." },
  { u:2, id:'sencillo', es:'el boleto sencillo', en:"the one-way ticket", ex:"Un boleto sencillo a Puebla.", exEn:"A one-way ticket to Puebla.", note:"Round trip is redondo. Sencillo on its own means simple." },
  { u:2, id:'mascara', es:'la máscara', en:"the mask", ex:"El luchador tiene una máscara.", exEn:"The wrestler has a mask." },
  { u:2, id:'ganar', es:'ganar', en:"to win", ex:"Vamos a ganar.", exEn:"We're going to win.", note:"Also to earn money." },
  { u:2, id:'harina', es:'la harina', en:"the flour", ex:"Una tortilla de harina.", exEn:"A flour tortilla." },
  { u:2, id:'soda', es:'la soda', en:"the soft drink (in the north)", ex:"¿Quieres una soda?", exEn:"Do you want a soda?", note:"In central Mexico it is el refresco." },
  { u:2, id:'maiz', es:'el maíz', en:"the corn", ex:"La tortilla es de maíz.", exEn:"The tortilla is made of corn.", note:"Fresh corn on the cob is elote." },
  { u:2, id:'queso', es:'el queso', en:"the cheese", ex:"Con queso, por favor.", exEn:"With cheese, please." },
  { u:2, id:'siempre', es:'siempre', en:"always", ex:"Siempre llega tarde.", exEn:"He always arrives late.", note:"The opposite is nunca, never." },
  { u:2, id:'calor', es:'el calor', en:"the heat", ex:"Hoy hace mucho calor.", exEn:"It's very hot today.", note:"You have heat, tengo calor, and the day makes heat, hace calor." },
  { u:2, id:'hamaca', es:'la hamaca', en:"the hammock", ex:"Mi abuelo duerme en una hamaca.", exEn:"My grandfather sleeps in a hammock." },
  { u:2, id:'trafico', es:'el tráfico', en:"the traffic", ex:"Hay mucho tráfico.", exEn:"There is a lot of traffic." },
  { u:2, id:'departamento', es:'el departamento', en:"the apartment", ex:"Mi departamento es pequeño.", exEn:"My apartment is small.", note:"Often shortened to depa. Spain says piso, which in Mexico is the floor." },
  { u:2, id:'corbata', es:'la corbata', en:"the tie (necktie)", ex:"La corbata es roja.", exEn:"The tie is red." },
  { u:2, id:'morado', es:'morado', en:"purple", alt:["morada","morados","moradas"], ex:"Mi coche es morado.", exEn:"My car is purple.", note:"It changes to match: una corbata morada." },
  { u:2, id:'paloma', es:'la paloma', en:"the pigeon", ex:"Hay una paloma en la torre.", exEn:"There is a pigeon in the tower." },
  { u:2, id:'coche', es:'el coche', en:'the car', alt:['el carro','el auto'], ex:'Mi coche es viejo.', exEn:'My car is old.', note:'Coche is usual in Mexico City and the center, carro in much of the rest of the country. Both are understood everywhere.' },
  { u:2, id:'esquina', es:'la esquina', en:'the (street) corner', ex:'Está en la esquina.', exEn:"It's on the corner." },
  { u:2, id:'calle', es:'la calle', en:'the street', ex:'Vivo en esta calle.', exEn:'I live on this street.' },
  { u:2, id:'derecho', es:'derecho', en:'straight ahead', alt:['recto','todo recto','todo derecho'], ex:'Siga derecho dos cuadras.', exEn:'Go straight for two blocks.', note:'One letter apart: derecho is straight, a la derecha is to the right.' },
  { u:2, id:'derecha', es:'a la derecha', en:'to the right', alt:['derecha'], ex:'Dobla a la derecha.', exEn:'Turn right.' },
  { u:2, id:'izquierda', es:'a la izquierda', en:'to the left', alt:['izquierda'], ex:'Está a la izquierda.', exEn:"It's on the left." },
  { u:2, id:'ahorita', es:'ahorita', en:'right now / in a little while', alt:['al rato','al ratito','ahora mismo'], ex:'Ahorita vengo.', exEn:"I'll be right back.", note:'Elastic. It can mean this second, soon, or politely never. Tone tells you which.' },
  { u:2, id:'cerca', es:'cerca', en:'near', ex:'Está cerca de aquí.', exEn:"It's near here." },
  { u:2, id:'lejos', es:'lejos', en:'far', ex:'¿Está lejos?', exEn:'Is it far?' },
  { u:2, id:'manana', es:'mañana', en:'tomorrow', ex:'Mañana voy al centro.', exEn:"Tomorrow I'm going downtown.", note:'La mañana, with the article, is the morning.' },
  { u:2, id:'boleto', es:'el boleto', en:'the ticket', ex:'Quiero dos boletos.', exEn:'I want two tickets.', note:'Spain says billete. In Mexico a billete is a banknote.' },
  { u:2, id:'parada', es:'la parada', en:'the bus stop', alt:['la parada del camión'], ex:'La parada está lejos.', exEn:'The bus stop is far.' },
  { u:2, id:'permiso', es:'con permiso', en:'excuse me (squeezing past someone)', alt:['permiso','compermiso'], ex:'Con permiso, voy a pasar.', exEn:"Excuse me, I'm coming through." },
  { u:2, id:'disculpe', es:'disculpe', en:"excuse me (getting a stranger's attention)", alt:['disculpa','perdón','perdone','oiga'], ex:'Disculpe, ¿dónde está el metro?', exEn:'Excuse me, where is the subway?' },
  { u:2, id:'aguas', es:'¡Aguas!', en:'Watch out! (Mexican)', alt:['ojo','abusado','cuidado'], ex:'¡Aguas con el coche!', exEn:'Watch out for the car!', note:'¡Cuidado! works everywhere. ¡Aguas! is pure Mexico.' },
  { u:2, id:'alberca', es:'la alberca', en:'the swimming pool', alt:['la piscina'], ex:'El hotel tiene alberca.', exEn:'The hotel has a pool.', note:'Other countries say piscina.' },
  { u:2, id:'celular', es:'el celular', en:'the cell phone', alt:['el cel','el teléfono'], ex:'No encuentro mi celular.', exEn:"I can't find my cell phone." }
];

// f: yo, tú, él/ella/usted, nosotros, ellos/ustedes.  en: [I, you/we/they, he/she]
const VERBS = [
  { u:0, id:'querer', m:'to want', f:['quiero','quieres','quiere','queremos','quieren'], c:'unos tacos', en:['want','want','wants'], enC:'some tacos', why:'Querer turns e into ie in every form except nosotros.' },
  { u:0, id:'necesitar', m:'to need', f:['necesito','necesitas','necesita','necesitamos','necesitan'], c:'una bolsa', en:['need','need','needs'], enC:'a bag', why:'A regular -ar verb: -o, -as, -a, -amos, -an.' },
  { u:0, id:'comer', m:'to eat', f:['como','comes','come','comemos','comen'], c:'en el mercado', en:['eat','eat','eats'], enC:'at the market', why:'A regular -er verb: -o, -es, -e, -emos, -en.' },
  { u:0, id:'tener', m:'to have', f:['tengo','tienes','tiene','tenemos','tienen'], c:'hambre', en:['am','are','is'], enC:'hungry', why:'In Spanish you have hunger. Tener is irregular: tengo, then e becomes ie except with nosotros.' },
  { u:1, id:'ser', m:'to be (what something is)', f:['soy','eres','es','somos','son'], c:'de Guadalajara', en:['am','are','is'], enC:'from Guadalajara', why:'Origin and identity use ser, which has to be memorised: soy, eres, es, somos, son.' },
  { u:1, id:'estar', m:'to be (how or where something is)', f:['estoy','estás','está','estamos','están'], c:'en casa', en:['am','are','is'], enC:'at home', why:'Where something is, and how it is right now, use estar. Watch the accents on estás, está and están.' },
  { u:1, id:'hablar', m:'to speak', f:['hablo','hablas','habla','hablamos','hablan'], c:'español', en:['speak','speak','speaks'], enC:'Spanish', why:'A regular -ar verb: -o, -as, -a, -amos, -an.' },
  { u:1, id:'vivir', m:'to live', f:['vivo','vives','vive','vivimos','viven'], c:'en Puebla', en:['live','live','lives'], enC:'in Puebla', why:'A regular -ir verb. It matches -er verbs except nosotros, which takes -imos.' },
  { u:2, id:'ir', m:'to go', f:['voy','vas','va','vamos','van'], c:'al centro', en:['am going','are going','is going'], enC:'downtown', why:'Ir looks nothing like its forms: voy, vas, va, vamos, van.' },
  { u:2, id:'poder', m:'can, to be able to', f:['puedo','puedes','puede','podemos','pueden'], c:'venir mañana', en:['can','can','can'], enC:'come tomorrow', why:'Poder turns o into ue in every form except nosotros.' },
  { u:2, id:'hacer', m:'to do, to make', f:['hago','haces','hace','hacemos','hacen'], c:'la tarea', en:['do','do','does'], enC:'the homework', why:'Only yo is irregular: hago. The rest follow the -er pattern.' },
  { u:2, id:'trabajar', m:'to work', f:['trabajo','trabajas','trabaja','trabajamos','trabajan'], c:'mucho', en:['work','work','works'], enC:'a lot', why:'A regular -ar verb: -o, -as, -a, -amos, -an.' }
];

// Riders on the combi, by verb person. e: which English verb form to use (0 I, 1 plain, 2 he/she)
const RIDERS = [
  [{ es:'Yo', en:'I', e:0 }],
  [{ es:'Tú', en:'You', e:1 }],
  [{ es:'Lupita', en:'Lupita', e:2 }, { es:'Mi papá', en:'My dad', e:2 }, { es:'Usted', en:'You (polite)', e:1 }, { es:'Él', en:'He', e:2 }],
  [{ es:'Nosotros', en:'We', e:1 }, { es:'Diego y yo', en:'Diego and I', e:1 }],
  [{ es:'Ustedes', en:'You all', e:1 }, { es:'Mis primos', en:'My cousins', e:1 }, { es:'Ellas', en:'They (women)', e:1 }]
];
const PERSON_NOTE = ['', '', 'Usted takes the same form as él and ella.', 'Anyone plus yo makes nosotros.', 'Mexico uses ustedes for every group of people, never vosotros.'];

// ok: accepted word orders (first one supplies the tiles), show: with punctuation, x: decoy tiles
const LINES = [
  { u:0, id:'l1', scene:'At a produce stall', goal:'Politely ask for two avocados.', show:'¿Me da dos aguacates, por favor?', ok:['me da dos aguacates por favor','por favor me da dos aguacates','me da por favor dos aguacates','dos aguacates por favor'], x:['puedo','doy'], why:'To order, Mexicans ask "do you give me…?" Can I have…? does not translate word for word.' },
  { u:0, id:'l2', scene:'The mangos look good', goal:'Ask how much the mangos cost.', show:'¿Cuánto cuestan los mangos?', ok:['cuánto cuestan los mangos','los mangos cuánto cuestan'], x:['cuesta','hacen'], why:'Several mangos, so cuestan. Spanish has no "do" in questions.' },
  { u:0, id:'l3', scene:"It's 3 pm, no lunch yet", goal:"Say you're hungry.", show:'Tengo hambre.', ok:['tengo hambre'], x:['estoy','soy'], why:'You have hunger in Spanish. The same goes for thirst (sed), cold (frío) and age.' },
  { u:0, id:'l4', scene:'The taquero asks about toppings', goal:"Say you don't want onion.", show:'No quiero cebolla.', ok:['no quiero cebolla'], x:['hago','soy'], why:'Put no before the verb. Nothing stands in for "don\'t".' },
  { u:0, id:'l5', scene:'You take a sip', goal:'Say the water is cold right now.', show:'El agua está fría.', ok:['el agua está fría','está fría el agua'], x:['la','es','frío'], why:'Agua takes el but stays feminine, so fría. A condition right now uses estar.' },
  { u:0, id:'l6', scene:'You bought too much', goal:'Say you need a big bag.', show:'Necesito una bolsa grande.', ok:['necesito una bolsa grande'], x:['un','soy'], why:'Describing words usually follow the noun: a bag big.' },
  { u:0, id:'l7', scene:'Dinner is over', goal:'Say "we want the check, please."', show:'Queremos la cuenta, por favor.', ok:['queremos la cuenta por favor','por favor queremos la cuenta'], x:['quieren','el'], why:'The ending -emos already says "we", so nosotros is not needed.' },
  { u:0, id:'l8', scene:'You only have a 500-peso bill', goal:'Politely ask the vendor if she has change.', show:'¿Tiene cambio?', ok:['tiene cambio'], x:['tienes','hace'], why:'Tiene is the polite usted form. Tienes is for friends, family and children.' },

  { u:1, id:'l9', scene:'Someone asks where you are from', goal:"Say you're from the United States.", show:'Soy de Estados Unidos.', ok:['soy de estados unidos'], x:['estoy','desde'], why:'Origin always uses ser.' },
  { u:1, id:'l10', scene:'After a long party', goal:'Say your grandmother is tired.', show:'Mi abuela está cansada.', ok:['mi abuela está cansada','está cansada mi abuela'], x:['es','cansado'], why:'Tired is a state, so estar. Abuela is feminine, so cansada.' },
  { u:1, id:'l11', scene:'Talking about food', goal:'Say you like tacos.', show:'Me gustan los tacos.', ok:['me gustan los tacos','los tacos me gustan'], x:['gusta','yo','gusto'], why:'Literally "tacos please me". The tacos do the pleasing, so the verb is plural.' },
  { u:1, id:'l12', scene:'Family photos', goal:'Say your brother is twenty years old.', show:'Mi hermano tiene veinte años.', ok:['mi hermano tiene veinte años','tiene veinte años mi hermano'], x:['es','está'], why:'In Spanish you have years. Age uses tener.' },
  { u:1, id:'l13', scene:'Meeting the neighbors', goal:'Say your name is Ana.', show:'Me llamo Ana.', ok:['me llamo ana'], x:['mi','llama'], why:'Literally "I call myself Ana".' },
  { u:1, id:'l14', scene:'Where is everybody?', goal:'Say your cousins live in Puebla.', show:'Mis primos viven en Puebla.', ok:['mis primos viven en puebla','en puebla viven mis primos','viven en puebla mis primos'], x:['vive','mi'], why:'Plural all the way through: mis, primos, viven.' },
  { u:1, id:'l15', scene:'Introducing Diego', goal:'Say "we are friends."', show:'Somos amigos.', ok:['somos amigos'], x:['estamos','son'], why:'Relationships are identity, so ser.' },
  { u:1, id:'l16', scene:'They spoke too fast', goal:"Say you don't understand.", show:'No entiendo.', ok:['no entiendo'], x:['hago','entiende'], why:'No goes before the verb, and before little words like me and te: no me gusta.' },

  { u:2, id:'l17', scene:'Lost, with your bags', goal:'Ask where the bus stop is.', show:'¿Dónde está la parada?', ok:['dónde está la parada','la parada dónde está'], x:['es','el'], why:'Where something is located uses estar, even when it never moves.' },
  { u:2, id:'l18', scene:'Making plans', goal:"Say you're going to eat tomorrow.", show:'Mañana voy a comer.', ok:['mañana voy a comer','voy a comer mañana'], x:['como','de'], why:'The easy future: ir + a + the plain verb.' },
  { u:2, id:'l19', scene:'Getting on the combi together', goal:"Say you're all going to the market (we).", show:'Vamos al mercado.', ok:['vamos al mercado'], x:['a','el','van'], why:'A + el always joins into al.' },
  { u:2, id:'l20', scene:'A stranger looks friendly', goal:'Politely ask if they can help you.', show:'¿Me puede ayudar?', ok:['me puede ayudar'], x:['puedo','ayuda'], why:'Me goes before the first verb. Puede is the polite form.' },
  { u:2, id:'l21', scene:'Friends invite you out', goal:'Say you have to work today.', show:'Hoy tengo que trabajar.', ok:['hoy tengo que trabajar','tengo que trabajar hoy'], x:['a','trabajo'], why:'Have to is tener que plus the plain verb.' },
  { u:2, id:'l22', scene:'An older man asks you the way', goal:'Politely tell him to go straight.', show:'Siga derecho.', ok:['siga derecho'], x:['derecha','sigo'], why:'Siga is the polite command. Derecha would send him right.' },
  { u:2, id:'l23', scene:'Everyone is waiting at the stop', goal:"Say there's no bus right now.", show:'Ahorita no hay camión.', ok:['ahorita no hay camión','no hay camión ahorita'], x:['es','está'], why:'Hay means both there is and there are.' },
  { u:2, id:'l24', scene:'Giving directions', goal:'Say the pharmacy is near here.', show:'La farmacia está cerca de aquí.', ok:['la farmacia está cerca de aquí','cerca de aquí está la farmacia','está cerca de aquí la farmacia'], x:['es','el'], why:'Location uses estar, and near needs de: cerca de.' }
];

// bad: the wrong word as it appears (null when the message is fine), fix: first option is correct
const GOSSIP = [
  { u:0, id:'g1', who:'Lupita', t:'Quiero dos limón y un aguacate', bad:'limón', fix:['limones','limónes','limóns'], en:'I want two limes and an avocado', why:'After a consonant the plural is -es, and limones no longer needs its accent.' },
  { u:0, id:'g2', who:'Diego', t:'Quiero una mango muy dulce', bad:'una', fix:['un','unos','unas'], en:'I want a very sweet mango', why:'Mango is masculine: un mango.' },
  { u:0, id:'g3', who:'Tía Chela', t:'Estoy mucha hambre', bad:'Estoy', fix:['Tengo','Soy','Hago'], en:"I'm very hungry", why:'Hunger is something you have: tengo hambre.' },
  { u:0, id:'g4', who:'Lupita', t:'El señora del puesto vende elotes', bad:'El', fix:['La','Los','Un'], en:'The lady at the stall sells corn', why:'Señora is feminine: la señora.' },
  { u:0, id:'g5', who:'Diego', t:'Los jitomates están caros hoy', bad:null, en:'Tomatoes are expensive today', why:'All good. Los, jitomates and caros agree, and estar fits a price that is high today.' },
  { u:0, id:'g6', who:'Tía Chela', t:'Necesito un bolsa grande', bad:'un', fix:['una','unos','el'], en:'I need a big bag', why:'Bolsa is feminine: una bolsa.' },
  { u:0, id:'g7', who:'Lupita', t:'Las naranjas son muy barato', bad:'barato', fix:['baratas','baratos','barata'], en:'The oranges are very cheap', why:'Naranjas is feminine and plural, so the adjective is too: baratas.' },
  { u:0, id:'g8', who:'Diego', t:'Me da una cebolla por favor', bad:null, en:'Could you give me an onion, please', why:'All good. This is the everyday way to order.' },

  { u:1, id:'g9', who:'Diego', t:'Lupita es muy cansada hoy', bad:'es', fix:['está','son','tiene'], en:'Lupita is very tired today', why:'How someone feels today uses estar.' },
  { u:1, id:'g10', who:'Lupita', t:'Diego está de Guadalajara', bad:'está', fix:['es','son','tiene'], en:'Diego is from Guadalajara', why:'Where someone is from uses ser. Where they are right now uses estar.' },
  { u:1, id:'g11', who:'Tía Chela', t:'Mi hermana es veinte años', bad:'es', fix:['tiene','está','hace'], en:'My sister is twenty', why:'You have years in Spanish: tiene veinte años.' },
  { u:1, id:'g12', who:'Diego', t:'Me gusta los tacos de tu mamá', bad:'gusta', fix:['gustan','gusto','gustas'], en:"I like your mom's tacos", why:'Several tacos please you, so gustan.' },
  { u:1, id:'g13', who:'Lupita', t:'Mis primos vive en Puebla', bad:'vive', fix:['viven','vivimos','vives'], en:'My cousins live in Puebla', why:'Mis primos means they: viven.' },
  { u:1, id:'g14', who:'Tía Chela', t:'Ana ya tiene novio', bad:null, en:'Ana has a boyfriend now', why:'All good. Un is normally left out before novio here.' },
  { u:1, id:'g15', who:'Diego', t:'Soy muy contento hoy', bad:'Soy', fix:['Estoy','Tengo','Son'], en:"I'm very happy today", why:'Contento is a mood, so it goes with estar.' },
  { u:1, id:'g16', who:'Lupita', t:'Ustedes hablan muy rápido', bad:null, en:'You all talk really fast', why:'All good. Ustedes shares its form with ellos: hablan.' },

  { u:2, id:'g17', who:'Tía Chela', t:'Voy al farmacia', bad:'al', fix:['a la','a el','en al'], en:"I'm going to the pharmacy", why:'Al is only a + el. Farmacia is feminine: a la farmacia.' },
  { u:2, id:'g18', who:'Diego', t:'Voy comer tacos ahorita', bad:'Voy', fix:['Voy a','Vas a','Voy en'], en:"I'm going to eat tacos right now", why:'Going to do something always needs a: voy a comer.' },
  { u:2, id:'g19', who:'Lupita', t:'El camión es en la esquina', bad:'es', fix:['está','son','hay'], en:'The bus is at the corner', why:'Where a thing is uses estar.' },
  { u:2, id:'g20', who:'Diego', t:'Tengo trabajar hoy', bad:'Tengo', fix:['Tengo que','Tengo a','Tengo para'], en:'I have to work today', why:'Have to is tener que.' },
  { u:2, id:'g21', who:'Tía Chela', t:'Ahorita vengo, voy por tacos', bad:null, en:"I'll be right back, I'm getting tacos", why:'All good. Voy por means I am going to get something.' },
  { u:2, id:'g22', who:'Lupita', t:'Nosotros puedemos ir mañana', bad:'puedemos', fix:['podemos','pueden','puedo'], en:'We can go tomorrow', why:'The o to ue change skips nosotros: podemos.' },
  { u:2, id:'g23', who:'Diego', t:'Dobla a la derecho en la esquina', bad:'derecho', fix:['derecha','derechos','izquierdo'], en:'Turn right at the corner', why:'To the right is a la derecha. Derecho means straight ahead.' },
  { u:2, id:'g24', who:'Tía Chela', t:'No hay boletos para hoy', bad:null, en:'There are no tickets for today', why:'All good. Hay covers one or many.' }
];

const NOTES = [
  [
    ['Every noun is el or la', 'Learn the article with the word. Most -o words take el and most -a words take la. Adjectives match: el mango caro, las naranjas caras.'],
    ['Skip the word for I', 'The verb ending says who. Quiero is already "I want". Adding yo sounds like you are insisting.'],
    ['Order with ¿Me da…?', '¿Me da dos tacos? is what people actually say. ¿Puedo tener…? is English in Spanish clothing.']
  ],
  [
    ['Two verbs for "to be"', 'Ser: who or what something is, and where it comes from. Estar: how it is right now, and where it is located. Soy de Texas. Estoy en Texas.'],
    ['Things you have, not are', 'Tengo hambre (hungry), sed (thirsty), frío (cold), sueño (sleepy), veinte años (twenty).'],
    ['Tú or usted', 'Tú is for friends, children and most people your age, and it is very common in Mexico City. Use usted with older people and in formal situations. If unsure, usted is the safer start. Any group is ustedes.']
  ],
  [
    ['The easy future', 'Voy a + plain verb: voy a comer, vamos a salir. It covers most of what you need for plans.'],
    ['A + el = al', 'Vamos al mercado, but vamos a la farmacia. In the same way, de + el = del.'],
    ['Ahorita is elastic', 'It may mean now, soon or never. If the time matters, ask ¿A qué hora?']
  ]
];
if (typeof module !== 'undefined') module.exports = { UNITS, WORDS, VERBS, RIDERS, LINES, GOSSIP, NOTES };
