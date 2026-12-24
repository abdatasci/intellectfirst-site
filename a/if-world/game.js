/* IF World: Mission Drive. Source: tools/if-world. Includes three.js r188 and cannon-es 0.20.0 (MIT): see licenses.txt */
(()=>{var bi={version:1,characters:{milo:{name:"Milo Rojas",role:"Baggage helper",from:"Chile",voice:{lang:"en-GB",pitch:1.25,rate:.95,female:!1},look:{skin:"#c98f63",hair:"#2a1a12",hairStyle:"curly",top:"#f28c1b",vest:"#d8f03a",legs:"#24406e",hat:"cap",scale:.86}},ingrid:{name:"Ingrid Dahl",role:"Aircraft engineer",from:"Norway",voice:{lang:"en-GB",pitch:1.05,rate:1,female:!0},look:{skin:"#efc7a8",hair:"#d9b36a",hairStyle:"bun",top:"#274b77",vest:"#ff8a1f",legs:"#274b77"}},kofi:{name:"Kofi Mensah",role:"Caf\xE9 owner",from:"Ghana",voice:{lang:"en-GB",pitch:.85,rate:1,female:!1},look:{skin:"#5b3a26",hair:"#15100d",hairStyle:"short",top:"#ffffff",apron:"#7a2e1d",legs:"#23262b"}},mei:{name:"Mei Tan",role:"Drone pilot",from:"Singapore",voice:{lang:"en-GB",pitch:1.1,rate:1.02,female:!0},look:{skin:"#e8bd95",hair:"#14110f",hairStyle:"pony",top:"#1d7f86",vest:"#d8f03a",legs:"#30343b"}},aigerim:{name:"Aigerim Sadykova",role:"Airport control",from:"Kazakhstan",voice:{lang:"en-GB",pitch:1,rate:.98,female:!0},look:{skin:"#e2b48c",hair:"#1b1411",hairStyle:"long",top:"#0f2342",legs:"#0f2342",scarf:"#d7b05e"}},ngozi:{name:"Ngozi Okafor",role:"Head of the delegation",from:"Nigeria",voice:{lang:"en-GB",pitch:.95,rate:1,female:!0},look:{skin:"#4c2f20",hair:"#120d0b",hairStyle:"bun",top:"#6d1f3c",legs:"#1b1d22",case:!0}},lucia:{name:"Luc\xEDa Ferrer",role:"Hotel manager",from:"Spain",voice:{lang:"en-GB",pitch:1.08,rate:1.02,female:!0},look:{skin:"#e0ae86",hair:"#4a2a17",hairStyle:"long",top:"#22262d",legs:"#22262d",scarf:"#b8895a"}}},missions:[{id:"lost-luggage",track:"kids",title:"Lost Luggage",tagline:"Listen to Milo and find the bags!",minutes:"2\u20134",levels:["A1","A2"],env:"noon",outcomes:["I can understand colours and numbers when I listen.","I can follow: go to, turn left, turn right.","I can stop next to something."],vocab:[{w:"turn left",d:"go to this side: \u2190"},{w:"turn right",d:"go to this side: \u2192"},{w:"next to",d:"very near, at the side of something"},{w:"sign",d:"a board by the road with words or pictures"},{w:"bag",d:"you put your clothes in it when you travel"},{w:"plane",d:"it flies in the sky and carries people"},{w:"stop",d:"do not move"}],brief:{who:"milo",say:{A1:"Hi! I'm Milo. I work at the airport. Oh no! The bags are lost. Can you help me? Listen and drive!",A2:"Hi! I'm Milo and I work at the airport. The wind took our boxes and bags all over town! Listen carefully, and please help me find them."}},variants:[{id:"red-left",vars:{color:"red",p1:[-52,-4.6],o1:"blue",p2:[-52,0],o2:"yellow",p3:[-52,4.6],dir:"left",other:"right",turnGoal:"blueSign_north",turnWrong:"blueSign_south",n:2,num:"two",bag:"yellow",bagx:"green",s:-1,place:"plane",placeGoal:"nextToPlane",placeIcon:"plane",milo:[31,-46,-1.57]}},{id:"blue-right",vars:{color:"blue",p1:[-52,4.6],o1:"yellow",p2:[-52,-4.6],o2:"red",p3:[-52,0],dir:"right",other:"left",turnGoal:"blueSign_south",turnWrong:"blueSign_north",n:3,num:"three",bag:"green",bagx:"red",s:1,place:"fountain",placeGoal:"fountain",placeIcon:"fountain",milo:[-33.6,30,.6]}},{id:"yellow-left",vars:{color:"yellow",p1:[-52,0],o1:"red",p2:[-52,4.6],o2:"blue",p3:[-52,-4.6],dir:"left",other:"right",turnGoal:"blueSign_north",turnWrong:"blueSign_south",n:3,num:"three",bag:"red",bagx:"blue",s:-1,place:"bus",placeGoal:"nextToBus",placeIcon:"bus",milo:[28.5,-61,-1.2]}}],npcs:[{who:"milo",at:"{milo}"}],items:[{group:"boxes",kind:"box",color:"{color}",at:"{p1}"},{group:"boxes",kind:"box",color:"{o1}",at:"{p2}"},{group:"boxes",kind:"box",color:"{o2}",at:"{p3}"},{group:"bags",kind:"bag",color:"{bag}",at:[-3.4,24],flip:"{s}"},{group:"bags",kind:"bag",color:"{bagx}",at:[3.4,30],flip:"{s}"},{group:"bags",kind:"bag",color:"{bag}",at:[3.4,39],flip:"{s}"},{group:"bags",kind:"bag",color:"{bagx}",at:[-3.4,46],flip:"{s}"},{group:"bags",kind:"bag",color:"{bag}",at:[-3.4,55],flip:"{s}"}],steps:[{id:"sign",do:"pass",goal:"greenSign",who:"milo",skill:"Going to a place",focus:"green sign",say:{A1:"Go! Drive to the green sign.",A2:"Let's go! Drive straight on to the big green sign."},clue:{icon:"sign",text:"a green sign"},example:"Green is the colour of grass and leaves.",well:"Great! That's the green sign."},{id:"box",do:"collect",group:"boxes",want:{color:"{color}"},count:1,who:"milo",skill:"Colours",focus:"{color}",say:{A1:"Look! Three boxes. Get the {color} box.",A2:"Can you see the boxes on the road? We need the {color} one. Drive into it!"},clue:{icon:"box",text:"the {color} box"},wrongItem:"That box is {got}. We need the {color} box.",example:"Look at the colours and listen again: {color}.",well:"Yes! The {color} box. Thank you!"},{id:"turn",do:"pass",goal:"{turnGoal}",who:"milo",skill:"Left and right",focus:"turn {dir}",reset:!0,say:{A1:"Now go to the blue sign. Turn {dir}.",A2:"Now drive to the blue sign and turn {dir} there."},clue:{icon:"{dir}",text:"turn {dir}"},wrong:{"{turnWrong}":"Oops, that's {other}. We need to turn {dir}. Let's try again!",blueSign_east:"You went straight on. Turn {dir} at the blue sign. Let's try again!"},example:"Look at your hands. This way is {dir}.",well:"Super! You turned {dir}."},{id:"bags",do:"collect",group:"bags",want:{color:"{bag}"},count:"{n}",who:"milo",skill:"Numbers",focus:"{num} {bag} bags",say:{A1:"Find {num} {bag} bags.",A2:"There are some bags on this road. Pick up the {num} {bag} ones, please."},clue:{icon:"bag",text:"{num} {bag} bags"},wrongItem:"Not that one. That bag is {got}. Find the {bag} bags.",example:"Count with me: one, two, three!",well:"Fantastic! {num} {bag} bags!"},{id:"deliver",do:"stop",goal:"{placeGoal}",who:"milo",skill:"Next to",focus:"next to the {place}",say:{A1:"I am next to the {place}. Come and stop here!",A2:"Bring everything to me, please. I'm waiting next to the {place}. Stop there!"},clue:{icon:"{placeIcon}",text:"stop next to the {place}"},example:"Next to means very near, at the side.",well:"You did it! All the bags are here."}],finish:{who:"milo",say:{A1:"Thank you! You are a super driver. See you soon!",A2:"Thank you so much! Everybody has their bags now. You're a brilliant driver!"}}},{id:"drone-rescue",track:"teens",title:"Drone Rescue",tagline:"The rescue drone can't fly without its battery. Get it there before the mist closes in.",minutes:"4\u20136",levels:["B1","B2"],env:"afternoon",outcomes:["I can follow instructions with several steps in the right order.","I can understand if-sentences and act on them.","I can follow a description of a route with prepositions of place.","I can check information politely in a conversation."],vocab:[{w:"go past",d:"continue until something is behind you"},{w:"the first entrance on the left",d:"the first way in that you reach on your left side"},{w:"flat (battery)",d:"with no power left"},{w:"charge",d:"to fill a battery with electricity"},{w:"go straight across",d:"cross a road and continue in the same direction"},{w:"a row of containers",d:"containers standing in a line"},{w:"behind",d:"at the back of something"},{w:"straight away",d:"immediately"}],brief:{who:"aigerim",say:{B1:"Hello, driver. This is Aigerim in airport control. Two walkers are lost in the hills, and our rescue drone needs its battery. Please collect it from Ingrid and take it to the drone team. The weather is changing, so listen carefully the first time.",B2:"Driver, this is Aigerim in airport control. Two hikers have gone missing in the hills and our rescue drone is grounded until it gets its battery. Collect it from Ingrid and get it to the drone team before the mist rolls in. I'll give you directions as you go."}},variants:[{id:"red-light",vars:{light:"red",state:"flat",next:"cafe",nextName:"the caf\xE9",notNext:"tower",notName:"the control tower",cab:"orange",cabGoal:"orangeCabinet",cabWrong:"greenCabinet",cabOther:"green",ingrid:[-33.4,-53,.3],spot:"behind",spotGoal:"truckBehind",w1:"truckFront",w1t:"in front of",w2:"truckBeside",w2t:"beside",mei:[131,-72.4,0]}},{id:"green-light",vars:{light:"green",state:"full",next:"tower",nextName:"the control tower",notNext:"cafe",notName:"the caf\xE9",cab:"green",cabGoal:"greenCabinet",cabWrong:"orangeCabinet",cabOther:"orange",ingrid:[-56,-53,-.3],spot:"in front of",spotGoal:"truckFront",w1:"truckBehind",w1t:"behind",w2:"truckBeside",w2t:"beside",mei:[109,-72.4,0]}}],npcs:[{who:"ingrid",at:"{ingrid}"},{who:"kofi",at:[-13.5,15.4,3.14]},{who:"aigerim",at:[-52,-85.4,0]},{who:"mei",at:"{mei}"}],items:[],steps:[{id:"past",do:"pass",goal:"greenSign_east",who:"aigerim",skill:"Instructions in order",focus:"go past",reset:!0,say:{B1:"First, go past the green sign. Then take the first entrance on the left, and drive into the hangar.",B2:"Head past the green sign, take the first entrance on your left and drive right into the hangar."},clue:{icon:"sign",text:"past the green sign, first entrance on the left"},wrong:{greenSign_north:"You've turned left at the sign. I said go past it, so keep going straight on.",greenSign_south:"You've turned right at the sign. I said go past it, so keep going straight on."},example:"Go past the sign means: continue until the sign is behind you.",well:"Good. The sign's behind you. Now the first entrance on the left."},{id:"cabinet",do:"stop",goal:"{cabGoal}",who:"aigerim",skill:"In front of, inside",focus:"in front of the {cab} cabinet",say:{B1:"Go into the hangar and stop in front of the {cab} cabinet. Ingrid's waiting for you there.",B2:"Once you're inside, pull up in front of the {cab} cabinet. Ingrid will meet you there."},clue:{icon:"cabinet",text:"inside the hangar, {cab} cabinet"},wrong:{"{cabWrong}":"That's the {cabOther} cabinet. Ingrid's by the {cab} one, on the other side.",hangarFront:"You're outside the hangar. Go in through the big door."},example:"In front of the cabinet means: you can see its doors, and they're close to you.",well:"Perfect. That's the right cabinet."},{id:"ingrid",do:"talk",who:"ingrid",skill:"If-sentences",focus:"if the light's {light}",say:{B1:"Hi! Here's the battery case. Before you go, look at the light on it. If it's red, the battery's flat, so take it to the caf\xE9. Kofi's got a fast charger. If it's green, it's full, so go straight to the control tower. OK?",B2:"Good timing. I've strapped the battery case to the back of your car. Check the light on it before you set off. If it's red, the battery's flat, so you'll need to stop at the caf\xE9 and use Kofi's fast charger. If it's green, it's fully charged, so take it straight to the control tower. Is that clear?"},clue:{icon:"talk",text:"check what you understood"},example:"Listen for 'if'. It joins two ideas: if it's red, go to the caf\xE9.",options:[{t:"So I go to the caf\xE9 only if the light's red. Is that right?",ok:!0,reply:"Exactly. I've put the case on the back of your car. Look at the light, then decide."},{t:"So I go to the caf\xE9 first, and then to the tower. Is that right?",reply:"Not quite. It's one or the other. It depends on the light. Listen again."},{t:"So if it's green, I should charge it. Is that right?",reply:"No, green means it's already full. Listen again."}]},{id:"decide",do:"stop",goal:"{next}",who:"ingrid",skill:"If-sentences",focus:"if it's {light}, go to {nextName}",env:"overcast",say:{B1:"Look at the light on the case, and remember: red, go to the caf\xE9. Green, go to the control tower.",B2:"It's up to you now. Check the light on the case and take it to the right place."},clue:{icon:"light",text:"look at the light on the back of your car"},wrong:{"{notNext}":"Hold on. This is {notName}, but the light on the case is {light}. What did Ingrid say?"},example:"The light is {light}, so the battery is {state}. That means {nextName}.",well:"Good decision. The light's {light}, so {nextName} is right."},{id:"kofi",do:"talk",when:{next:"cafe"},who:"kofi",skill:"Polite requests",focus:"Could you charge this, please?",say:{B1:"Welcome to the Runway Caf\xE9! What can I get you?",B2:"Welcome to the Runway Caf\xE9! You look like you're in a hurry. What can I do for you?"},clue:{icon:"talk",text:"ask politely"},example:"Could you ..., please? is polite, and it says what you need.",options:[{t:"Give me the charger. Now!",reply:"Whoa! I can see you're in a hurry, but could you ask me nicely?"},{t:"Could you charge this battery, please? It's for the rescue drone.",ok:!0,reply:"Of course! It only takes a moment. There, it's full, and the light's green now."},{t:"I'd like a coffee and a table by the window, please.",reply:"Sure, but isn't that the rescue battery on your car? Maybe the coffee can wait."}]},{id:"tower",do:"talk",when:{next:"tower"},who:"aigerim",skill:"Giving information",focus:"It's fully charged.",say:{B1:"Hello again! You came straight here, so what can you tell me about the battery?",B2:"Hello in person this time! You've come straight here, so what's the situation with the battery?"},clue:{icon:"talk",text:"tell Aigerim about the battery"},example:"The light was green. Green means the battery is full.",options:[{t:"It's fully charged. The light was green, so I came straight here.",ok:!0,reply:"Excellent. Then the drone can fly as soon as you get there."},{t:"It's flat, so I need a charger.",reply:"Are you sure? If it was flat, the light would be red. Have another look."},{t:"I don't know. Ingrid didn't say anything.",reply:"I think she did! Remember: if the light's green, the battery's full."}]},{id:"route-cafe",do:"pass",when:{next:"cafe"},goal:"yellowSign_east",who:"kofi",skill:"Following a route",focus:"go straight across",reset:!0,env:"mist",say:{B1:"The drone team's in the cargo yard. Turn right when you leave here and go along Airport Road. When you get to the yellow sign, go straight across. Then turn left into the yard.",B2:"The drone team have set up in the cargo yard. Turn right out of here and follow Airport Road until you reach the yellow sign. Go straight across, and you'll see the entrance to the yard on your left."},clue:{icon:"straight",text:"straight across at the yellow sign"},wrong:{yellowSign_north:"You turned at the yellow sign. Kofi said go straight across it.",yellowSign_south:"You turned at the yellow sign. Kofi said go straight across it.",greenSign:"This is the green sign. You're going the wrong way. The yellow sign is at the other end of Airport Road."},example:"Straight across means: cross the other road and don't turn.",well:"Well done, straight across. The yard's on your left."},{id:"route-tower",do:"pass",when:{next:"tower"},goal:"yellowSign_east",who:"aigerim",skill:"Following a route",focus:"turn left at the yellow sign",reset:!0,env:"mist",say:{B1:"The drone team's in the cargo yard. Go along Terminal Road, past all four gates. Turn right at the end. When you get to the yellow sign, turn left.",B2:"The drone team are in the cargo yard. Follow Terminal Road past all four gates and turn right at the end. Carry on down to the yellow sign and take a left there."},clue:{icon:"left",text:"past the gates, right, then left at the yellow sign"},wrong:{yellowSign_west:"You turned right at the yellow sign. Aigerim said turn left.",yellowSign_south:"You went straight on at the yellow sign. Aigerim said turn left."},example:"Go past the gates, turn right at the end of the road, then turn left at the yellow sign.",well:"That's it. The yard is in front of you now."},{id:"between",do:"pass",goal:"containers",who:"mei",skill:"Between",focus:"between the two rows",say:{B1:"Hi, this is Mei from the drone team! Drive between the two rows of containers.",B2:"This is Mei with the drone team. I can hear you, but I can't see you in this mist. Drive between the two rows of containers."},clue:{icon:"between",text:"between the two rows of containers"},example:"Between means: one row on your left, and one row on your right.",well:"I can hear your engine. Keep coming!"},{id:"truck",do:"stop",goal:"{spotGoal}",who:"mei",skill:"Behind, in front of",focus:"{spot} the fuel truck",say:{B1:"Can you see the fuel truck? We're {spot} it. Stop there, please.",B2:"You should see a fuel truck ahead. We've set up {spot} it, so pull in there."},clue:{icon:"truck",text:"{spot} the fuel truck"},wrong:{"{w1}":"You're {w1t} the truck. We're {spot} it. Look for the driver's cab: that's the front.","{w2}":"You're {w2t} the truck. We're {spot} it. Nearly there!"},example:"The driver's cab is the front of the truck. The tank is at the back.",well:"There you are! Thanks. Let's get this drone in the air."}],finish:{who:"mei",env:"clearing",say:{B1:"Battery in, and she's flying! We've found the walkers, and they're safe. If you hadn't listened so carefully, we'd still be waiting. Thank you!",B2:"Battery's in and she's up! We've already spotted the hikers, and they're both fine. If you'd taken a wrong turn, the mist would have beaten us. Brilliant work."}}},{id:"delayed-delegation",track:"adults",title:"The Delayed Delegation",tagline:"A flight has slipped, a client is unhappy and the hotel is nearly full. Keep the day on track.",minutes:"5\u20138",levels:["B2","C1"],env:"golden",outcomes:["I can pick out changed details in an airport announcement.","I can respond to a frustrated client in an appropriate tone.","I can negotiate terms and offer something in return.","I can summarise an agreement accurately and briefly."],vocab:[{w:"owing to",d:"because of (formal)"},{w:"as previously announced",d:"as we told you before"},{w:"a goodwill gesture",d:"something you do to keep a good relationship, not because you must"},{w:"waive a fee",d:"decide not to charge for something"},{w:"in return for",d:"in exchange for"},{w:"at short notice",d:"with little time to prepare"},{w:"I appreciate that ...",d:"a polite way to show you understand somebody's position"},{w:"pull into",d:"drive into a place and stop"}],brief:{who:"aigerim",say:{B2:"Good afternoon. You're looking after the Okafor delegation today: three people, flying to Lisbon. There's been a change to their flight, so listen to the announcement and meet Ms Okafor at the right gate. She won't be in the best of moods.",C1:"Good afternoon. You're hosting the Okafor delegation, three people bound for Lisbon. Their flight's been disrupted, so catch the announcement and be at the right gate to meet Ms Okafor. A word of warning: she's had a trying day."}},variants:[{id:"gate-4",vars:{gate:"4",was:"2",gateGoal:"gate4",wasGoal:"gate2",time:"18:40",old:"15:25",ngozi:[80,-83.4,0],hotelGoal:"hotelBehind",hotelNo:"hotelFront",hotelB2:"The main entrance is closed for repairs, so please don't stop at the front. Drive round to the courtyard behind the hotel, and I'll meet you there.",hotelC1:"I'm afraid the forecourt's being resurfaced, so there's no stopping at the front. If you come round to the courtyard at the rear, I'll be waiting for you.",hotelWrong:"This is the front, and it's closed for repairs. Luc\xEDa is in the courtyard behind the hotel.",hotelTip:"The courtyard is on the opposite side of the building from Airport Road.",lucia:[-58,33.6,0],end:"between Gates 2 and 3",endGoal:"between23",endWhy:"Gate 4 was getting crowded",endNgozi:[47,-83.4,0],e1:"gate2",e2:"gate3"}},{id:"gate-1",vars:{gate:"1",was:"3",gateGoal:"gate1",wasGoal:"gate3",time:"19:15",old:"16:05",ngozi:[14,-83.4,0],hotelGoal:"hotelFront",hotelNo:"hotelBehind",hotelB2:"The courtyard behind the hotel is full of delivery vans, so please don't go round there today. Stop at the front, on Airport Road, and I'll come out to meet you.",hotelC1:"I'd normally send you round to the rear courtyard, but it's packed with delivery vans. Do pull up at the front instead, and I'll come out and find you.",hotelWrong:"This is the courtyard, and it's full of delivery vans today. Luc\xEDa is at the front, on Airport Road.",hotelTip:"The front of the hotel faces Airport Road.",lucia:[-58,12.6,3.14],end:"just past Gate 4, at the far end of the terminal",endGoal:"pastGate4",endWhy:"we wanted somewhere quieter",endNgozi:[95,-83.4,0],e1:"gate4",e2:"between34"}}],npcs:[{who:"ngozi",at:"{ngozi}",until:"return"},{who:"ngozi",at:"{endNgozi}",from:"return"},{who:"lucia",at:"{lucia}"}],items:[],steps:[{id:"announce",do:"stop",goal:"{gateGoal}",who:"aigerim",chime:!0,skill:"Announcements",focus:"Gate {gate}, not Gate {was}",say:{B2:"Attention, please. This is an announcement for passengers travelling to Lisbon on flight IF 318. Owing to the late arrival of the incoming aircraft, this flight will now leave at {time}, not at {old}. Please note that boarding will take place at Gate {gate}, and not at Gate {was} as previously announced.",C1:"Attention, please. Passengers on flight IF 318 to Lisbon are advised that, owing to the late arrival of the incoming aircraft, the {old} departure has been rescheduled to {time}. Passengers who were asked to proceed to Gate {was} should now make their way to Gate {gate}. We apologise for any inconvenience."},clue:{icon:"gate",text:"Which gate is it now? Follow the signs to the terminal."},wrong:{gate1:"This is Gate 1. That isn't where the flight leaves from now. Play the announcement again.",gate2:"This is Gate 2. That isn't where the flight leaves from now. Play the announcement again.",gate3:"This is Gate 3. That isn't where the flight leaves from now. Play the announcement again.",gate4:"This is Gate 4. That isn't where the flight leaves from now. Play the announcement again.","{wasGoal}":"This is Gate {was}, the original gate. The announcement gave a new one. Listen for what comes after 'not' or 'now'."},example:"Old information often comes first or after 'not'. The new gate is the one passengers should use now.",well:"Correct. Boarding has moved from Gate {was} to Gate {gate}."},{id:"ngozi",do:"talk",who:"ngozi",skill:"Tone with a client",focus:"I do apologise",say:{B2:"So you're our host. We've been standing here for forty minutes, nobody has told us anything, and I have a video call with my board at four. This really isn't what we were promised.",C1:"Ah, our host, finally. We've been left standing here for the best part of an hour without a word from anyone, and I'm due on a call with my board at four. I have to say, this falls some way short of what we were led to expect."},clue:{icon:"talk",text:"apologise, show you understand, offer something"},example:"A good answer does three things: it apologises, it shows you understand, and it offers a next step.",options:[{t:"Well, it isn't my fault. You'll have to talk to the airline.",reply:"I'm not interested in whose fault it is. I'm asking what you're going to do about it."},{t:"I do apologise, that must have been frustrating. Let me find you a quiet room for your call straight away.",ok:!0,reply:"Thank you. That's the first helpful thing anyone has said today. A quiet room for three would make all the difference."},{t:"Chill, it's only a few hours. Grab a coffee or something!",reply:"I beg your pardon? I don't think you appreciate how important this call is."}]},{id:"hotel",do:"stop",goal:"{hotelGoal}",who:"lucia",skill:"Instructions by phone",focus:"{hotelTip}",env:"rain",say:{B2:"Hello, Hotel Saryarka, Luc\xEDa speaking. Yes, we may be able to help with a meeting room. {hotelB2}",C1:"Hotel Saryarka, Luc\xEDa Ferrer speaking. A meeting room at such short notice? Let's see what we can do. {hotelC1}"},clue:{icon:"hotel",text:"Hotel Saryarka: front or courtyard?"},wrong:{"{hotelNo}":"{hotelWrong}"},example:"{hotelTip}",well:"That's right. Luc\xEDa is coming out to meet you."},{id:"price",do:"talk",who:"lucia",skill:"Negotiating",focus:"in return for",say:{B2:"I do have one room free until six. The problem is that we only rent it for the whole day, and that's four hundred euros.",C1:"As it happens, there's one room free until six. The difficulty is that we only let it by the day, and the day rate is four hundred euros."},clue:{icon:"talk",text:"you only need two hours: suggest a deal"},example:"A strong offer is conditional: 'If you could ..., we'd be happy to ...'",options:[{t:"Four hundred? That's ridiculous. I'll give you fifty.",reply:"I'm afraid I can't discuss it on that basis. Perhaps you'd like to think of something that works for both of us."},{t:"All right, four hundred is fine. Where do I pay?",reply:"If you're sure. But you only need it for two hours, don't you? You could at least ask me for a better rate."},{t:"I appreciate that. If you could let us have it for two hours, we'd be happy to order lunch for three in return.",ok:!0,reply:"Now that's a sensible idea. Lunch for three, and I'll charge you a hundred and twenty for two hours."}]},{id:"extra",do:"talk",who:"lucia",skill:"Negotiating",focus:"would you be willing to",say:{B2:"There's just one more thing. There's normally a thirty-euro fee for the video equipment.",C1:"There is one small thing I ought to mention. We'd normally add thirty euros for the use of the video equipment."},clue:{icon:"talk",text:"ask her to waive the fee, politely"},example:"'Would you be willing to ...?' is polite and gives the other person a choice. Give a reason too.",options:[{t:"Would you be willing to waive that, as a goodwill gesture? They've had a very difficult day.",ok:!0,reply:"Since you ask so nicely, yes. No charge for the equipment. The room's ready whenever they are."},{t:"You must remove that fee, or we'll go somewhere else.",reply:"That's your decision, of course. But everywhere else is full today. Shall we try that again?"},{t:"What does 'equipment' mean? I don't want it.",reply:"The screen and the camera. I thought Ms Okafor had a video call?"}]},{id:"summary",do:"talk",who:"ngozi",skill:"Summarising",focus:"a short, accurate summary",env:"clearing",say:{B2:"Hello, Ngozi Okafor. I'm just about to dial in. Give me the short version: what have you arranged?",C1:"Ngozi Okafor speaking. I've got about thirty seconds, so just the essentials, please. What have you managed to arrange?"},clue:{icon:"phone",text:"a phone call: choose the best summary"},example:"Include what she needs: where, how long and what it costs. Check that every fact is true.",options:[{t:"The hotel wanted four hundred at first, but I said we'd have lunch, and then there was a fee for the equipment, and Luc\xEDa was really very kind about it.",reply:"That's rather a lot of detail. I just need to know what we've got and what it costs."},{t:"You've got a private room at the Hotel Saryarka for two hours, with video equipment. It's a hundred and twenty euros, plus lunch for three.",ok:!0,reply:"Perfect. That's exactly what I needed to know. Would you come and pick us up?"},{t:"You've got a room at the Hotel Saryarka for the whole day, and it's free if you have lunch there.",reply:"Free, for the whole day? That doesn't sound right. Would you check the details?"}]},{id:"return",do:"stop",goal:"{endGoal}",who:"ngozi",skill:"Describing a location",focus:"{end}",env:"dusk",say:{B2:"By the way, we've moved, because {endWhy}. You'll find us {end}.",C1:"Oh, and we're not where you left us, as {endWhy}. Look out for us {end}."},clue:{icon:"gate",text:"{end}"},wrong:{"{e1}":"You're close, but she isn't here. She said: {end}.","{e2}":"You're close, but she isn't here. She said: {end}."},example:"She's waiting {end}. Use the big numbers on the terminal.",well:"There they are. All three of them, and Ms Okafor is smiling."}],finish:{who:"ngozi",say:{B2:"I must admit, I had my doubts this morning, but you've handled this extremely well. I'll make sure your manager hears about it.",C1:"I'll be honest, I had my doubts an hour ago, but you've handled this impeccably. I shall make a point of telling your manager so."}}}]};var Rf={x0:-150,x1:150,z0:-81,z1:81};var Fs=[{id:"airport",name:"Airport Road",x0:-146,z0:0,x1:146,z1:0},{id:"terminal",name:"Terminal Road",x0:-97,z0:-72,x1:104,z1:-72},{id:"market",name:"Market Street",x0:-97,z0:72,x1:97,z1:72},{id:"green",name:"Green Avenue",x0:-90,z0:-72,x1:-90,z1:72},{id:"blue",name:"Blue Avenue",x0:0,z0:-72,x1:0,z1:72},{id:"yellow",name:"Yellow Avenue",x0:90,z0:-72,x1:90,z1:72}],wi=[{id:"hangar-w",x:-68,z:-44,w:1,d:34,h:10},{id:"hangar-e",x:-22,z:-44,w:1,d:34,h:10},{id:"hangar-n",x:-45,z:-61,w:47,d:1,h:10},{id:"hangar-fw",x:-65.5,z:-27,w:5,d:1,h:10},{id:"hangar-fe",x:-24.5,z:-27,w:5,d:1,h:10},{id:"cabinet-orange",x:-27,z:-56,w:6,d:2,h:2.6},{id:"cabinet-green",x:-62,z:-56,w:6,d:2,h:2.6},{id:"propplane",x:-45,z:-52,w:3,d:11,h:3},{id:"terminal",x:45,z:-94,w:116,d:20,h:13},{id:"tower",x:-62,z:-95,w:16,d:16,h:6},{id:"depot",x:-126,z:-27,w:30,d:20,h:7},{id:"hotel",x:-62,z:23,w:28,d:18,h:22},{id:"cafe",x:-21,z:24,w:18,d:14,h:6},{id:"post",x:-65,z:55,w:22,d:12,h:8},{id:"market",x:-25,z:55,w:26,d:12,h:7},{id:"fountain",x:-39,z:23,w:5,d:5,h:1},{id:"jet-body",x:53,z:-38,w:32,d:3.4,h:6},{id:"jet-eng1",x:50,z:-31.5,w:4,d:2,h:3},{id:"jet-eng2",x:50,z:-44.5,w:4,d:2,h:3},{id:"jet-stairs",x:41,z:-33.5,w:2.4,d:5,h:3},{id:"fueltruck",x:120,z:-64,w:9.5,d:2.6,h:3.2},{id:"apronbus",x:20,z:-58,w:11,d:2.8,h:3.1},{id:"lugtug",x:66,z:-17,w:3,d:1.7,h:1.6},{id:"lugcart1",x:70.2,z:-17,w:3,d:1.8,h:2},{id:"lugcart2",x:74,z:-17,w:3,d:1.8,h:2},{id:"cont-a1",x:109,z:-44,w:2.6,d:12.2,h:5.2},{id:"cont-a2",x:109,z:-29,w:2.6,d:12.2,h:2.6},{id:"cont-b1",x:123,z:-44,w:2.6,d:12.2,h:2.6},{id:"cont-b2",x:123,z:-29,w:2.6,d:12.2,h:5.2},{id:"cont-c1",x:140,z:-34,w:2.6,d:12.2,h:7.8},{id:"cont-c2",x:136.6,z:-34,w:2.6,d:12.2,h:5.2},{id:"site-frame",x:124,z:36,w:24,d:20,h:12}],xr=[[-82,-8.4,-57,-8.4],[-33,-8.4,-8.6,-8.4],[-8.6,-8.4,-8.6,-63],[8.6,-8.4,36,-8.4],[56,-8.4,82,-8.4],[8.6,-8.4,8.6,-34],[8.6,-50,8.6,-63],[98.5,-8.4,108,-8.4],[124,-8.4,146,-8.4],[98.5,-8.4,98.5,-62],[98.5,8.4,146,8.4],[98.5,8.4,98.5,62]],Bs=[{x:24,z:-22,yaw:-Math.PI/2,w:6,l:9,h:1.9},{x:-76,z:-36,yaw:0,w:6,l:9,h:1.7},{x:60,z:72,yaw:Math.PI/2,w:5,l:10,h:2.2},{x:130,z:-18,yaw:0,w:6,l:9,h:1.7}],vr=[{id:"sign-green",x:-99.5,z:9.5,yaw:-Math.PI/2,color:"#0e7a44",lines:["Green Avenue","\u2191 Hangar \xB7 Airport","\u2192 Hotel \xB7 Post office"]},{id:"sign-blue",x:-9.8,z:9.8,yaw:-Math.PI/2,color:"#1257b8",lines:["Blue Avenue","\u2190 Terminal \xB7 Gates 1\u20134","\u2192 Caf\xE9 \xB7 Market"]},{id:"sign-yellow",x:80.2,z:9.8,yaw:-Math.PI/2,color:"#f2b705",ink:"#15181d",lines:["Yellow Avenue","\u2190 Terminal","\u2191 Cargo yard"]},{id:"sign-terminal",x:9.6,z:-64,yaw:0,color:"#12305e",lines:["Terminal Road","\u2192 Gates 1\u20134","\u2190 Control tower"]},{id:"sign-hotel",x:-80.4,z:40,yaw:-Math.PI/2,color:"#6b3a1e",lines:["Hotel Saryarka","Courtyard \u2192"]}],yr=[14,36,58,80],ve=(r,t,e,n)=>({x:r,z:t,w:e,d:n}),Kh=(r,t,e,n,i)=>[ve(r,t-n/2-i/2,e+2*i,i),ve(r,t+n/2+i/2,e+2*i,i),ve(r-e/2-i/2,t,i,n),ve(r+e/2+i/2,t,i,n)],jh=(r,t,e)=>({[r]:[ve(t,e,15,15)],[r+"_north"]:[ve(t,e-17,16,9)],[r+"_south"]:[ve(t,e+17,16,9)],[r+"_east"]:[ve(t+17,e,9,16)],[r+"_west"]:[ve(t-17,e,9,16)]}),Us={...jh("greenSign",-90,0),...jh("blueSign",0,0),...jh("yellowSign",90,0),terminalEast:[ve(90,-72,15,15)],terminalWest:[ve(-90,-72,15,15)],hangarFront:[ve(-45,-17.5,40,15)],orangeCabinet:[ve(-29,-48,11,12)],greenCabinet:[ve(-61,-48,11,12)],nextToPlane:Kh(53,-38,34,17,9),nextToBus:Kh(20,-58,12,3.4,5),cafe:[ve(-21,11.5,20,11)],fountain:Kh(-39,23,6,6,5.5).concat([ve(-39,10,14,6)]),tower:[ve(-62,-78,26,17)],gate1:[ve(14,-74,13,19)],gate2:[ve(36,-74,13,19)],gate3:[ve(58,-74,13,19)],gate4:[ve(80,-74,13,19)],between12:[ve(25,-74,8.6,19)],between23:[ve(47,-74,8.6,19)],between34:[ve(69,-74,8.6,19)],pastGate4:[ve(95,-74,14,19)],hotelFront:[ve(-62,10.5,26,7)],hotelBehind:[ve(-62,40.5,28,15)],postFront:[ve(-65,66,22,9)],marketFront:[ve(-25,66,26,9)],containers:[ve(116,-36,11,24)],truckBehind:[ve(131,-64,12,14)],truckFront:[ve(109,-64,12,14)],truckBeside:[ve(120,-56,10,9)],hilltop:[ve(49,37,14,14)]},$t={x0:9,x1:81,z0:9,z1:63};function un(r,t){if(r<=$t.x0||r>=$t.x1||t<=$t.z0||t>=$t.z1)return 0;let e=(d,f,m)=>(m=Math.min(1,Math.max(0,(m-d)/(f-d))),m*m*(3-2*m)),n=(r-49)/27,i=(t-37)/21,s=Math.sqrt(n*n+i*i),o=7.2*(1-e(.24,1,s)),a=1+.22*Math.sin(r*.42+1.7)*Math.cos(t*.5)*e(.2,.55,s),l=Math.min(e(0,5,r-$t.x0),e(0,5,$t.x1-r),e(0,5,t-$t.z0),e(0,5,$t.z1-t)),c=Math.exp(-Math.pow((t-37)/5,2))*e(9,14,r)*(1-e(42,48,r)),h=7.2*e(12,44,r),u=o*a;return Math.max(0,(u*(1-c)+h*c)*l)}var _r=[...[[-52,-11],[-38,-11],[-52,-14],[-38,-14],[12,-30],[12,-24],[30,-26],[30,-18],[104,-12],[126,-12],[-70,-30],[-82,-30],[52,66.5],[52,77.5]].map(r=>({k:"cone",x:r[0],z:r[1]})),...[[-31,-33],[-30,-35.4],[-32.5,-35],[-104,-12],[-106,-13.5],[103,-55],[104.5,-53],[133,-48],[76,-24]].map(r=>({k:"crate",x:r[0],z:r[1]})),...[[-60,-33],[-61.3,-34],[136,-53],[137.4,-52]].map(r=>({k:"barrel",x:r[0],z:r[1]}))],ls=[[-110,0,0],[15,-22,3.2],[-76,-29,3],[49,37,0],[68,72,3.4],[130,-9.5,3],[-39,34,0],[-90,45,0],[90,40,0],[-45,-36,0],[116,-36,0],[74,-52,0]],Os={x:-128,z:0,yaw:Math.PI/2};function el(r,t,e){let n=Us[r];if(!n)throw new Error("Unknown place: "+r);return n.some(i=>Math.abs(t-i.x)<=i.w/2&&Math.abs(e-i.z)<=i.d/2)}var hs=class r{constructor(t){t===void 0&&(t=[0,0,0,0,0,0,0,0,0]),this.elements=t}identity(){let t=this.elements;t[0]=1,t[1]=0,t[2]=0,t[3]=0,t[4]=1,t[5]=0,t[6]=0,t[7]=0,t[8]=1}setZero(){let t=this.elements;t[0]=0,t[1]=0,t[2]=0,t[3]=0,t[4]=0,t[5]=0,t[6]=0,t[7]=0,t[8]=0}setTrace(t){let e=this.elements;e[0]=t.x,e[4]=t.y,e[8]=t.z}getTrace(t){t===void 0&&(t=new E);let e=this.elements;return t.x=e[0],t.y=e[4],t.z=e[8],t}vmult(t,e){e===void 0&&(e=new E);let n=this.elements,i=t.x,s=t.y,o=t.z;return e.x=n[0]*i+n[1]*s+n[2]*o,e.y=n[3]*i+n[4]*s+n[5]*o,e.z=n[6]*i+n[7]*s+n[8]*o,e}smult(t){for(let e=0;e<this.elements.length;e++)this.elements[e]*=t}mmult(t,e){e===void 0&&(e=new r);let n=this.elements,i=t.elements,s=e.elements,o=n[0],a=n[1],l=n[2],c=n[3],h=n[4],u=n[5],d=n[6],f=n[7],m=n[8],v=i[0],g=i[1],x=i[2],y=i[3],w=i[4],b=i[5],A=i[6],M=i[7],p=i[8];return s[0]=o*v+a*y+l*A,s[1]=o*g+a*w+l*M,s[2]=o*x+a*b+l*p,s[3]=c*v+h*y+u*A,s[4]=c*g+h*w+u*M,s[5]=c*x+h*b+u*p,s[6]=d*v+f*y+m*A,s[7]=d*g+f*w+m*M,s[8]=d*x+f*b+m*p,e}scale(t,e){e===void 0&&(e=new r);let n=this.elements,i=e.elements;for(let s=0;s!==3;s++)i[3*s+0]=t.x*n[3*s+0],i[3*s+1]=t.y*n[3*s+1],i[3*s+2]=t.z*n[3*s+2];return e}solve(t,e){e===void 0&&(e=new E);let n=3,i=4,s=[],o,a;for(o=0;o<n*i;o++)s.push(0);for(o=0;o<3;o++)for(a=0;a<3;a++)s[o+i*a]=this.elements[o+3*a];s[3]=t.x,s[7]=t.y,s[11]=t.z;let l=3,c=l,h,u=4,d;do{if(o=c-l,s[o+i*o]===0){for(a=o+1;a<c;a++)if(s[o+i*a]!==0){h=u;do d=u-h,s[d+i*o]+=s[d+i*a];while(--h);break}}if(s[o+i*o]!==0)for(a=o+1;a<c;a++){let f=s[o+i*a]/s[o+i*o];h=u;do d=u-h,s[d+i*a]=d<=o?0:s[d+i*a]-s[d+i*o]*f;while(--h)}}while(--l);if(e.z=s[2*i+3]/s[2*i+2],e.y=(s[1*i+3]-s[1*i+2]*e.z)/s[1*i+1],e.x=(s[0*i+3]-s[0*i+2]*e.z-s[0*i+1]*e.y)/s[0*i+0],isNaN(e.x)||isNaN(e.y)||isNaN(e.z)||e.x===1/0||e.y===1/0||e.z===1/0)throw`Could not solve equation! Got x=[${e.toString()}], b=[${t.toString()}], A=[${this.toString()}]`;return e}e(t,e,n){if(n===void 0)return this.elements[e+3*t];this.elements[e+3*t]=n}copy(t){for(let e=0;e<t.elements.length;e++)this.elements[e]=t.elements[e];return this}toString(){let t="";for(let n=0;n<9;n++)t+=this.elements[n]+",";return t}reverse(t){t===void 0&&(t=new r);let e=3,n=6,i=tg,s,o;for(s=0;s<3;s++)for(o=0;o<3;o++)i[s+n*o]=this.elements[s+3*o];i[3]=1,i[9]=0,i[15]=0,i[4]=0,i[10]=1,i[16]=0,i[5]=0,i[11]=0,i[17]=1;let a=3,l=a,c,h=n,u;do{if(s=l-a,i[s+n*s]===0){for(o=s+1;o<l;o++)if(i[s+n*o]!==0){c=h;do u=h-c,i[u+n*s]+=i[u+n*o];while(--c);break}}if(i[s+n*s]!==0)for(o=s+1;o<l;o++){let d=i[s+n*o]/i[s+n*s];c=h;do u=h-c,i[u+n*o]=u<=s?0:i[u+n*o]-i[u+n*s]*d;while(--c)}}while(--a);s=2;do{o=s-1;do{let d=i[s+n*o]/i[s+n*s];c=n;do u=n-c,i[u+n*o]=i[u+n*o]-i[u+n*s]*d;while(--c)}while(o--)}while(--s);s=2;do{let d=1/i[s+n*s];c=n;do u=n-c,i[u+n*s]=i[u+n*s]*d;while(--c)}while(s--);s=2;do{o=2;do{if(u=i[e+o+n*s],isNaN(u)||u===1/0)throw`Could not reverse! A=[${this.toString()}]`;t.e(s,o,u)}while(o--)}while(s--);return t}setRotationFromQuaternion(t){let e=t.x,n=t.y,i=t.z,s=t.w,o=e+e,a=n+n,l=i+i,c=e*o,h=e*a,u=e*l,d=n*a,f=n*l,m=i*l,v=s*o,g=s*a,x=s*l,y=this.elements;return y[0]=1-(d+m),y[1]=h-x,y[2]=u+g,y[3]=h+x,y[4]=1-(c+m),y[5]=f-v,y[6]=u-g,y[7]=f+v,y[8]=1-(c+d),this}transpose(t){t===void 0&&(t=new r);let e=this.elements,n=t.elements,i;return n[0]=e[0],n[4]=e[4],n[8]=e[8],i=e[1],n[1]=e[3],n[3]=i,i=e[2],n[2]=e[6],n[6]=i,i=e[5],n[5]=e[7],n[7]=i,t}},tg=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],E=class r{constructor(t,e,n){t===void 0&&(t=0),e===void 0&&(e=0),n===void 0&&(n=0),this.x=t,this.y=e,this.z=n}cross(t,e){e===void 0&&(e=new r);let n=t.x,i=t.y,s=t.z,o=this.x,a=this.y,l=this.z;return e.x=a*s-l*i,e.y=l*n-o*s,e.z=o*i-a*n,e}set(t,e,n){return this.x=t,this.y=e,this.z=n,this}setZero(){this.x=this.y=this.z=0}vadd(t,e){if(e)e.x=t.x+this.x,e.y=t.y+this.y,e.z=t.z+this.z;else return new r(this.x+t.x,this.y+t.y,this.z+t.z)}vsub(t,e){if(e)e.x=this.x-t.x,e.y=this.y-t.y,e.z=this.z-t.z;else return new r(this.x-t.x,this.y-t.y,this.z-t.z)}crossmat(){return new hs([0,-this.z,this.y,this.z,0,-this.x,-this.y,this.x,0])}normalize(){let t=this.x,e=this.y,n=this.z,i=Math.sqrt(t*t+e*e+n*n);if(i>0){let s=1/i;this.x*=s,this.y*=s,this.z*=s}else this.x=0,this.y=0,this.z=0;return i}unit(t){t===void 0&&(t=new r);let e=this.x,n=this.y,i=this.z,s=Math.sqrt(e*e+n*n+i*i);return s>0?(s=1/s,t.x=e*s,t.y=n*s,t.z=i*s):(t.x=1,t.y=0,t.z=0),t}length(){let t=this.x,e=this.y,n=this.z;return Math.sqrt(t*t+e*e+n*n)}lengthSquared(){return this.dot(this)}distanceTo(t){let e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,a=t.z;return Math.sqrt((s-e)*(s-e)+(o-n)*(o-n)+(a-i)*(a-i))}distanceSquared(t){let e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,a=t.z;return(s-e)*(s-e)+(o-n)*(o-n)+(a-i)*(a-i)}scale(t,e){e===void 0&&(e=new r);let n=this.x,i=this.y,s=this.z;return e.x=t*n,e.y=t*i,e.z=t*s,e}vmul(t,e){return e===void 0&&(e=new r),e.x=t.x*this.x,e.y=t.y*this.y,e.z=t.z*this.z,e}addScaledVector(t,e,n){return n===void 0&&(n=new r),n.x=this.x+t*e.x,n.y=this.y+t*e.y,n.z=this.z+t*e.z,n}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}isZero(){return this.x===0&&this.y===0&&this.z===0}negate(t){return t===void 0&&(t=new r),t.x=-this.x,t.y=-this.y,t.z=-this.z,t}tangents(t,e){let n=this.length();if(n>0){let i=eg,s=1/n;i.set(this.x*s,this.y*s,this.z*s);let o=ng;Math.abs(i.x)<.9?(o.set(1,0,0),i.cross(o,t)):(o.set(0,1,0),i.cross(o,t)),i.cross(t,e)}else t.set(1,0,0),e.set(0,1,0)}toString(){return`${this.x},${this.y},${this.z}`}toArray(){return[this.x,this.y,this.z]}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}lerp(t,e,n){let i=this.x,s=this.y,o=this.z;n.x=i+(t.x-i)*e,n.y=s+(t.y-s)*e,n.z=o+(t.z-o)*e}almostEquals(t,e){return e===void 0&&(e=1e-6),!(Math.abs(this.x-t.x)>e||Math.abs(this.y-t.y)>e||Math.abs(this.z-t.z)>e)}almostZero(t){return t===void 0&&(t=1e-6),!(Math.abs(this.x)>t||Math.abs(this.y)>t||Math.abs(this.z)>t)}isAntiparallelTo(t,e){return this.negate(If),If.almostEquals(t,e)}clone(){return new r(this.x,this.y,this.z)}};E.ZERO=new E(0,0,0);E.UNIT_X=new E(1,0,0);E.UNIT_Y=new E(0,1,0);E.UNIT_Z=new E(0,0,1);var eg=new E,ng=new E,If=new E,Un=class r{constructor(t){t===void 0&&(t={}),this.lowerBound=new E,this.upperBound=new E,t.lowerBound&&this.lowerBound.copy(t.lowerBound),t.upperBound&&this.upperBound.copy(t.upperBound)}setFromPoints(t,e,n,i){let s=this.lowerBound,o=this.upperBound,a=n;s.copy(t[0]),a&&a.vmult(s,s),o.copy(s);for(let l=1;l<t.length;l++){let c=t[l];a&&(a.vmult(c,Pf),c=Pf),c.x>o.x&&(o.x=c.x),c.x<s.x&&(s.x=c.x),c.y>o.y&&(o.y=c.y),c.y<s.y&&(s.y=c.y),c.z>o.z&&(o.z=c.z),c.z<s.z&&(s.z=c.z)}return e&&(e.vadd(s,s),e.vadd(o,o)),i&&(s.x-=i,s.y-=i,s.z-=i,o.x+=i,o.y+=i,o.z+=i),this}copy(t){return this.lowerBound.copy(t.lowerBound),this.upperBound.copy(t.upperBound),this}clone(){return new r().copy(this)}extend(t){this.lowerBound.x=Math.min(this.lowerBound.x,t.lowerBound.x),this.upperBound.x=Math.max(this.upperBound.x,t.upperBound.x),this.lowerBound.y=Math.min(this.lowerBound.y,t.lowerBound.y),this.upperBound.y=Math.max(this.upperBound.y,t.upperBound.y),this.lowerBound.z=Math.min(this.lowerBound.z,t.lowerBound.z),this.upperBound.z=Math.max(this.upperBound.z,t.upperBound.z)}overlaps(t){let e=this.lowerBound,n=this.upperBound,i=t.lowerBound,s=t.upperBound,o=i.x<=n.x&&n.x<=s.x||e.x<=s.x&&s.x<=n.x,a=i.y<=n.y&&n.y<=s.y||e.y<=s.y&&s.y<=n.y,l=i.z<=n.z&&n.z<=s.z||e.z<=s.z&&s.z<=n.z;return o&&a&&l}volume(){let t=this.lowerBound,e=this.upperBound;return(e.x-t.x)*(e.y-t.y)*(e.z-t.z)}contains(t){let e=this.lowerBound,n=this.upperBound,i=t.lowerBound,s=t.upperBound;return e.x<=i.x&&n.x>=s.x&&e.y<=i.y&&n.y>=s.y&&e.z<=i.z&&n.z>=s.z}getCorners(t,e,n,i,s,o,a,l){let c=this.lowerBound,h=this.upperBound;t.copy(c),e.set(h.x,c.y,c.z),n.set(h.x,h.y,c.z),i.set(c.x,h.y,h.z),s.set(h.x,c.y,h.z),o.set(c.x,h.y,c.z),a.set(c.x,c.y,h.z),l.copy(h)}toLocalFrame(t,e){let n=Lf,i=n[0],s=n[1],o=n[2],a=n[3],l=n[4],c=n[5],h=n[6],u=n[7];this.getCorners(i,s,o,a,l,c,h,u);for(let d=0;d!==8;d++){let f=n[d];t.pointToLocal(f,f)}return e.setFromPoints(n)}toWorldFrame(t,e){let n=Lf,i=n[0],s=n[1],o=n[2],a=n[3],l=n[4],c=n[5],h=n[6],u=n[7];this.getCorners(i,s,o,a,l,c,h,u);for(let d=0;d!==8;d++){let f=n[d];t.pointToWorld(f,f)}return e.setFromPoints(n)}overlapsRay(t){let{direction:e,from:n}=t,i=1/e.x,s=1/e.y,o=1/e.z,a=(this.lowerBound.x-n.x)*i,l=(this.upperBound.x-n.x)*i,c=(this.lowerBound.y-n.y)*s,h=(this.upperBound.y-n.y)*s,u=(this.lowerBound.z-n.z)*o,d=(this.upperBound.z-n.z)*o,f=Math.max(Math.max(Math.min(a,l),Math.min(c,h)),Math.min(u,d)),m=Math.min(Math.min(Math.max(a,l),Math.max(c,h)),Math.max(u,d));return!(m<0||f>m)}},Pf=new E,Lf=[new E,new E,new E,new E,new E,new E,new E,new E],al=class{constructor(){this.matrix=[]}get(t,e){let{index:n}=t,{index:i}=e;if(i>n){let s=i;i=n,n=s}return this.matrix[(n*(n+1)>>1)+i-1]}set(t,e,n){let{index:i}=t,{index:s}=e;if(s>i){let o=s;s=i,i=o}this.matrix[(i*(i+1)>>1)+s-1]=n?1:0}reset(){for(let t=0,e=this.matrix.length;t!==e;t++)this.matrix[t]=0}setNumObjects(t){this.matrix.length=t*(t-1)>>1}},ll=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;return n[t]===void 0&&(n[t]=[]),n[t].includes(e)||n[t].push(e),this}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return!!(n[t]!==void 0&&n[t].includes(e))}hasAnyEventListener(t){return this._listeners===void 0?!1:this._listeners[t]!==void 0}removeEventListener(t,e){if(this._listeners===void 0)return this;let n=this._listeners;if(n[t]===void 0)return this;let i=n[t].indexOf(e);return i!==-1&&n[t].splice(i,1),this}dispatchEvent(t){if(this._listeners===void 0)return this;let n=this._listeners[t.type];if(n!==void 0){t.target=this;for(let i=0,s=n.length;i<s;i++)n[i].call(this,t)}return this}},sn=class r{constructor(t,e,n,i){t===void 0&&(t=0),e===void 0&&(e=0),n===void 0&&(n=0),i===void 0&&(i=1),this.x=t,this.y=e,this.z=n,this.w=i}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}toString(){return`${this.x},${this.y},${this.z},${this.w}`}toArray(){return[this.x,this.y,this.z,this.w]}setFromAxisAngle(t,e){let n=Math.sin(e*.5);return this.x=t.x*n,this.y=t.y*n,this.z=t.z*n,this.w=Math.cos(e*.5),this}toAxisAngle(t){t===void 0&&(t=new E),this.normalize();let e=2*Math.acos(this.w),n=Math.sqrt(1-this.w*this.w);return n<.001?(t.x=this.x,t.y=this.y,t.z=this.z):(t.x=this.x/n,t.y=this.y/n,t.z=this.z/n),[t,e]}setFromVectors(t,e){if(t.isAntiparallelTo(e)){let n=ig,i=sg;t.tangents(n,i),this.setFromAxisAngle(n,Math.PI)}else{let n=t.cross(e);this.x=n.x,this.y=n.y,this.z=n.z,this.w=Math.sqrt(t.length()**2*e.length()**2)+t.dot(e),this.normalize()}return this}mult(t,e){e===void 0&&(e=new r);let n=this.x,i=this.y,s=this.z,o=this.w,a=t.x,l=t.y,c=t.z,h=t.w;return e.x=n*h+o*a+i*c-s*l,e.y=i*h+o*l+s*a-n*c,e.z=s*h+o*c+n*l-i*a,e.w=o*h-n*a-i*l-s*c,e}inverse(t){t===void 0&&(t=new r);let e=this.x,n=this.y,i=this.z,s=this.w;this.conjugate(t);let o=1/(e*e+n*n+i*i+s*s);return t.x*=o,t.y*=o,t.z*=o,t.w*=o,t}conjugate(t){return t===void 0&&(t=new r),t.x=-this.x,t.y=-this.y,t.z=-this.z,t.w=this.w,t}normalize(){let t=Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w);return t===0?(this.x=0,this.y=0,this.z=0,this.w=0):(t=1/t,this.x*=t,this.y*=t,this.z*=t,this.w*=t),this}normalizeFast(){let t=(3-(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w))/2;return t===0?(this.x=0,this.y=0,this.z=0,this.w=0):(this.x*=t,this.y*=t,this.z*=t,this.w*=t),this}vmult(t,e){e===void 0&&(e=new E);let n=t.x,i=t.y,s=t.z,o=this.x,a=this.y,l=this.z,c=this.w,h=c*n+a*s-l*i,u=c*i+l*n-o*s,d=c*s+o*i-a*n,f=-o*n-a*i-l*s;return e.x=h*c+f*-o+u*-l-d*-a,e.y=u*c+f*-a+d*-o-h*-l,e.z=d*c+f*-l+h*-a-u*-o,e}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w,this}toEuler(t,e){e===void 0&&(e="YZX");let n,i,s,o=this.x,a=this.y,l=this.z,c=this.w;switch(e){case"YZX":let h=o*a+l*c;if(h>.499&&(n=2*Math.atan2(o,c),i=Math.PI/2,s=0),h<-.499&&(n=-2*Math.atan2(o,c),i=-Math.PI/2,s=0),n===void 0){let u=o*o,d=a*a,f=l*l;n=Math.atan2(2*a*c-2*o*l,1-2*d-2*f),i=Math.asin(2*h),s=Math.atan2(2*o*c-2*a*l,1-2*u-2*f)}break;default:throw new Error(`Euler order ${e} not supported yet.`)}t.y=n,t.z=i,t.x=s}setFromEuler(t,e,n,i){i===void 0&&(i="XYZ");let s=Math.cos(t/2),o=Math.cos(e/2),a=Math.cos(n/2),l=Math.sin(t/2),c=Math.sin(e/2),h=Math.sin(n/2);return i==="XYZ"?(this.x=l*o*a+s*c*h,this.y=s*c*a-l*o*h,this.z=s*o*h+l*c*a,this.w=s*o*a-l*c*h):i==="YXZ"?(this.x=l*o*a+s*c*h,this.y=s*c*a-l*o*h,this.z=s*o*h-l*c*a,this.w=s*o*a+l*c*h):i==="ZXY"?(this.x=l*o*a-s*c*h,this.y=s*c*a+l*o*h,this.z=s*o*h+l*c*a,this.w=s*o*a-l*c*h):i==="ZYX"?(this.x=l*o*a-s*c*h,this.y=s*c*a+l*o*h,this.z=s*o*h-l*c*a,this.w=s*o*a+l*c*h):i==="YZX"?(this.x=l*o*a+s*c*h,this.y=s*c*a+l*o*h,this.z=s*o*h-l*c*a,this.w=s*o*a-l*c*h):i==="XZY"&&(this.x=l*o*a-s*c*h,this.y=s*c*a-l*o*h,this.z=s*o*h+l*c*a,this.w=s*o*a+l*c*h),this}clone(){return new r(this.x,this.y,this.z,this.w)}slerp(t,e,n){n===void 0&&(n=new r);let i=this.x,s=this.y,o=this.z,a=this.w,l=t.x,c=t.y,h=t.z,u=t.w,d,f,m,v,g;return f=i*l+s*c+o*h+a*u,f<0&&(f=-f,l=-l,c=-c,h=-h,u=-u),1-f>1e-6?(d=Math.acos(f),m=Math.sin(d),v=Math.sin((1-e)*d)/m,g=Math.sin(e*d)/m):(v=1-e,g=e),n.x=v*i+g*l,n.y=v*s+g*c,n.z=v*o+g*h,n.w=v*a+g*u,n}integrate(t,e,n,i){i===void 0&&(i=new r);let s=t.x*n.x,o=t.y*n.y,a=t.z*n.z,l=this.x,c=this.y,h=this.z,u=this.w,d=e*.5;return i.x+=d*(s*u+o*h-a*c),i.y+=d*(o*u+a*l-s*h),i.z+=d*(a*u+s*c-o*l),i.w+=d*(-s*l-o*c-a*h),i}},ig=new E,sg=new E,rg={SPHERE:1,PLANE:2,BOX:4,COMPOUND:8,CONVEXPOLYHEDRON:16,HEIGHTFIELD:32,PARTICLE:64,CYLINDER:128,TRIMESH:256},It=class r{constructor(t){t===void 0&&(t={}),this.id=r.idCounter++,this.type=t.type||0,this.boundingSphereRadius=0,this.collisionResponse=t.collisionResponse?t.collisionResponse:!0,this.collisionFilterGroup=t.collisionFilterGroup!==void 0?t.collisionFilterGroup:1,this.collisionFilterMask=t.collisionFilterMask!==void 0?t.collisionFilterMask:-1,this.material=t.material?t.material:null,this.body=null}updateBoundingSphereRadius(){throw`computeBoundingSphereRadius() not implemented for shape type ${this.type}`}volume(){throw`volume() not implemented for shape type ${this.type}`}calculateLocalInertia(t,e){throw`calculateLocalInertia() not implemented for shape type ${this.type}`}calculateWorldAABB(t,e,n,i){throw`calculateWorldAABB() not implemented for shape type ${this.type}`}};It.idCounter=0;It.types=rg;var Se=class r{constructor(t){t===void 0&&(t={}),this.position=new E,this.quaternion=new sn,t.position&&this.position.copy(t.position),t.quaternion&&this.quaternion.copy(t.quaternion)}pointToLocal(t,e){return r.pointToLocalFrame(this.position,this.quaternion,t,e)}pointToWorld(t,e){return r.pointToWorldFrame(this.position,this.quaternion,t,e)}vectorToWorldFrame(t,e){return e===void 0&&(e=new E),this.quaternion.vmult(t,e),e}static pointToLocalFrame(t,e,n,i){return i===void 0&&(i=new E),n.vsub(t,i),e.conjugate(Nf),Nf.vmult(i,i),i}static pointToWorldFrame(t,e,n,i){return i===void 0&&(i=new E),e.vmult(n,i),i.vadd(t,i),i}static vectorToWorldFrame(t,e,n){return n===void 0&&(n=new E),t.vmult(e,n),n}static vectorToLocalFrame(t,e,n,i){return i===void 0&&(i=new E),e.w*=-1,e.vmult(n,i),e.w*=-1,i}},Nf=new sn,us=class r extends It{constructor(t){t===void 0&&(t={});let{vertices:e=[],faces:n=[],normals:i=[],axes:s,boundingSphereRadius:o}=t;super({type:It.types.CONVEXPOLYHEDRON}),this.vertices=e,this.faces=n,this.faceNormals=i,this.faceNormals.length===0&&this.computeNormals(),o?this.boundingSphereRadius=o:this.updateBoundingSphereRadius(),this.worldVertices=[],this.worldVerticesNeedsUpdate=!0,this.worldFaceNormals=[],this.worldFaceNormalsNeedsUpdate=!0,this.uniqueAxes=s?s.slice():null,this.uniqueEdges=[],this.computeEdges()}computeEdges(){let t=this.faces,e=this.vertices,n=this.uniqueEdges;n.length=0;let i=new E;for(let s=0;s!==t.length;s++){let o=t[s],a=o.length;for(let l=0;l!==a;l++){let c=(l+1)%a;e[o[l]].vsub(e[o[c]],i),i.normalize();let h=!1;for(let u=0;u!==n.length;u++)if(n[u].almostEquals(i)||n[u].almostEquals(i)){h=!0;break}h||n.push(i.clone())}}}computeNormals(){this.faceNormals.length=this.faces.length;for(let t=0;t<this.faces.length;t++){for(let i=0;i<this.faces[t].length;i++)if(!this.vertices[this.faces[t][i]])throw new Error(`Vertex ${this.faces[t][i]} not found!`);let e=this.faceNormals[t]||new E;this.getFaceNormal(t,e),e.negate(e),this.faceNormals[t]=e;let n=this.vertices[this.faces[t][0]];if(e.dot(n)<0){console.error(`.faceNormals[${t}] = Vec3(${e.toString()}) looks like it points into the shape? The vertices follow. Make sure they are ordered CCW around the normal, using the right hand rule.`);for(let i=0;i<this.faces[t].length;i++)console.warn(`.vertices[${this.faces[t][i]}] = Vec3(${this.vertices[this.faces[t][i]].toString()})`)}}}getFaceNormal(t,e){let n=this.faces[t],i=this.vertices[n[0]],s=this.vertices[n[1]],o=this.vertices[n[2]];r.computeNormal(i,s,o,e)}static computeNormal(t,e,n,i){let s=new E,o=new E;e.vsub(t,o),n.vsub(e,s),s.cross(o,i),i.isZero()||i.normalize()}clipAgainstHull(t,e,n,i,s,o,a,l,c){let h=new E,u=-1,d=-Number.MAX_VALUE;for(let m=0;m<n.faces.length;m++){h.copy(n.faceNormals[m]),s.vmult(h,h);let v=h.dot(o);v>d&&(d=v,u=m)}let f=[];for(let m=0;m<n.faces[u].length;m++){let v=n.vertices[n.faces[u][m]],g=new E;g.copy(v),s.vmult(g,g),i.vadd(g,g),f.push(g)}u>=0&&this.clipFaceAgainstHull(o,t,e,f,a,l,c)}findSeparatingAxis(t,e,n,i,s,o,a,l){let c=new E,h=new E,u=new E,d=new E,f=new E,m=new E,v=Number.MAX_VALUE,g=this;if(g.uniqueAxes)for(let x=0;x!==g.uniqueAxes.length;x++){n.vmult(g.uniqueAxes[x],c);let y=g.testSepAxis(c,t,e,n,i,s);if(y===!1)return!1;y<v&&(v=y,o.copy(c))}else{let x=a?a.length:g.faces.length;for(let y=0;y<x;y++){let w=a?a[y]:y;c.copy(g.faceNormals[w]),n.vmult(c,c);let b=g.testSepAxis(c,t,e,n,i,s);if(b===!1)return!1;b<v&&(v=b,o.copy(c))}}if(t.uniqueAxes)for(let x=0;x!==t.uniqueAxes.length;x++){s.vmult(t.uniqueAxes[x],h);let y=g.testSepAxis(h,t,e,n,i,s);if(y===!1)return!1;y<v&&(v=y,o.copy(h))}else{let x=l?l.length:t.faces.length;for(let y=0;y<x;y++){let w=l?l[y]:y;h.copy(t.faceNormals[w]),s.vmult(h,h);let b=g.testSepAxis(h,t,e,n,i,s);if(b===!1)return!1;b<v&&(v=b,o.copy(h))}}for(let x=0;x!==g.uniqueEdges.length;x++){n.vmult(g.uniqueEdges[x],d);for(let y=0;y!==t.uniqueEdges.length;y++)if(s.vmult(t.uniqueEdges[y],f),d.cross(f,m),!m.almostZero()){m.normalize();let w=g.testSepAxis(m,t,e,n,i,s);if(w===!1)return!1;w<v&&(v=w,o.copy(m))}}return i.vsub(e,u),u.dot(o)>0&&o.negate(o),!0}testSepAxis(t,e,n,i,s,o){let a=this;r.project(a,t,n,i,Jh),r.project(e,t,s,o,Qh);let l=Jh[0],c=Jh[1],h=Qh[0],u=Qh[1];if(l<u||h<c)return!1;let d=l-u,f=h-c;return d<f?d:f}calculateLocalInertia(t,e){let n=new E,i=new E;this.computeLocalAABB(i,n);let s=n.x-i.x,o=n.y-i.y,a=n.z-i.z;e.x=1/12*t*(2*o*2*o+2*a*2*a),e.y=1/12*t*(2*s*2*s+2*a*2*a),e.z=1/12*t*(2*o*2*o+2*s*2*s)}getPlaneConstantOfFace(t){let e=this.faces[t],n=this.faceNormals[t],i=this.vertices[e[0]];return-n.dot(i)}clipFaceAgainstHull(t,e,n,i,s,o,a){let l=new E,c=new E,h=new E,u=new E,d=new E,f=new E,m=new E,v=new E,g=this,x=[],y=i,w=x,b=-1,A=Number.MAX_VALUE;for(let S=0;S<g.faces.length;S++){l.copy(g.faceNormals[S]),n.vmult(l,l);let P=l.dot(t);P<A&&(A=P,b=S)}if(b<0)return;let M=g.faces[b];M.connectedFaces=[];for(let S=0;S<g.faces.length;S++)for(let P=0;P<g.faces[S].length;P++)M.indexOf(g.faces[S][P])!==-1&&S!==b&&M.connectedFaces.indexOf(S)===-1&&M.connectedFaces.push(S);let p=M.length;for(let S=0;S<p;S++){let P=g.vertices[M[S]],L=g.vertices[M[(S+1)%p]];P.vsub(L,c),h.copy(c),n.vmult(h,h),e.vadd(h,h),u.copy(this.faceNormals[b]),n.vmult(u,u),e.vadd(u,u),h.cross(u,d),d.negate(d),f.copy(P),n.vmult(f,f),e.vadd(f,f);let C=M.connectedFaces[S];m.copy(this.faceNormals[C]);let N=this.getPlaneConstantOfFace(C);v.copy(m),n.vmult(v,v);let D=N-v.dot(e);for(this.clipFaceAgainstPlane(y,w,v,D);y.length;)y.shift();for(;w.length;)y.push(w.shift())}m.copy(this.faceNormals[b]);let _=this.getPlaneConstantOfFace(b);v.copy(m),n.vmult(v,v);let T=_-v.dot(e);for(let S=0;S<y.length;S++){let P=v.dot(y[S])+T;if(P<=s&&(console.log(`clamped: depth=${P} to minDist=${s}`),P=s),P<=o){let L=y[S];if(P<=1e-6){let C={point:L,normal:v,depth:P};a.push(C)}}}}clipFaceAgainstPlane(t,e,n,i){let s,o,a=t.length;if(a<2)return e;let l=t[t.length-1],c=t[0];s=n.dot(l)+i;for(let h=0;h<a;h++){if(c=t[h],o=n.dot(c)+i,s<0)if(o<0){let u=new E;u.copy(c),e.push(u)}else{let u=new E;l.lerp(c,s/(s-o),u),e.push(u)}else if(o<0){let u=new E;l.lerp(c,s/(s-o),u),e.push(u),e.push(c)}l=c,s=o}return e}computeWorldVertices(t,e){for(;this.worldVertices.length<this.vertices.length;)this.worldVertices.push(new E);let n=this.vertices,i=this.worldVertices;for(let s=0;s!==this.vertices.length;s++)e.vmult(n[s],i[s]),t.vadd(i[s],i[s]);this.worldVerticesNeedsUpdate=!1}computeLocalAABB(t,e){let n=this.vertices;t.set(Number.MAX_VALUE,Number.MAX_VALUE,Number.MAX_VALUE),e.set(-Number.MAX_VALUE,-Number.MAX_VALUE,-Number.MAX_VALUE);for(let i=0;i<this.vertices.length;i++){let s=n[i];s.x<t.x?t.x=s.x:s.x>e.x&&(e.x=s.x),s.y<t.y?t.y=s.y:s.y>e.y&&(e.y=s.y),s.z<t.z?t.z=s.z:s.z>e.z&&(e.z=s.z)}}computeWorldFaceNormals(t){let e=this.faceNormals.length;for(;this.worldFaceNormals.length<e;)this.worldFaceNormals.push(new E);let n=this.faceNormals,i=this.worldFaceNormals;for(let s=0;s!==e;s++)t.vmult(n[s],i[s]);this.worldFaceNormalsNeedsUpdate=!1}updateBoundingSphereRadius(){let t=0,e=this.vertices;for(let n=0;n!==e.length;n++){let i=e[n].lengthSquared();i>t&&(t=i)}this.boundingSphereRadius=Math.sqrt(t)}calculateWorldAABB(t,e,n,i){let s=this.vertices,o,a,l,c,h,u,d=new E;for(let f=0;f<s.length;f++){d.copy(s[f]),e.vmult(d,d),t.vadd(d,d);let m=d;(o===void 0||m.x<o)&&(o=m.x),(c===void 0||m.x>c)&&(c=m.x),(a===void 0||m.y<a)&&(a=m.y),(h===void 0||m.y>h)&&(h=m.y),(l===void 0||m.z<l)&&(l=m.z),(u===void 0||m.z>u)&&(u=m.z)}n.set(o,a,l),i.set(c,h,u)}volume(){return 4*Math.PI*this.boundingSphereRadius/3}getAveragePointLocal(t){t===void 0&&(t=new E);let e=this.vertices;for(let n=0;n<e.length;n++)t.vadd(e[n],t);return t.scale(1/e.length,t),t}transformAllPoints(t,e){let n=this.vertices.length,i=this.vertices;if(e){for(let s=0;s<n;s++){let o=i[s];e.vmult(o,o)}for(let s=0;s<this.faceNormals.length;s++){let o=this.faceNormals[s];e.vmult(o,o)}}if(t)for(let s=0;s<n;s++){let o=i[s];o.vadd(t,o)}}pointIsInside(t){let e=this.vertices,n=this.faces,i=this.faceNormals,s=null,o=new E;this.getAveragePointLocal(o);for(let a=0;a<this.faces.length;a++){let l=i[a],c=e[n[a][0]],h=new E;t.vsub(c,h);let u=l.dot(h),d=new E;o.vsub(c,d);let f=l.dot(d);if(u<0&&f>0||u>0&&f<0)return!1}return s?1:-1}static project(t,e,n,i,s){let o=t.vertices.length,a=ag,l=0,c=0,h=lg,u=t.vertices;h.setZero(),Se.vectorToLocalFrame(n,i,e,a),Se.pointToLocalFrame(n,i,h,h);let d=h.dot(a);c=l=u[0].dot(a);for(let f=1;f<o;f++){let m=u[f].dot(a);m>l&&(l=m),m<c&&(c=m)}if(c-=d,l-=d,c>l){let f=c;c=l,l=f}s[0]=l,s[1]=c}},Jh=[],Qh=[],og=new E,ag=new E,lg=new E,ai=class r extends It{constructor(t){super({type:It.types.BOX}),this.halfExtents=t,this.convexPolyhedronRepresentation=null,this.updateConvexPolyhedronRepresentation(),this.updateBoundingSphereRadius()}updateConvexPolyhedronRepresentation(){let t=this.halfExtents.x,e=this.halfExtents.y,n=this.halfExtents.z,i=E,s=[new i(-t,-e,-n),new i(t,-e,-n),new i(t,e,-n),new i(-t,e,-n),new i(-t,-e,n),new i(t,-e,n),new i(t,e,n),new i(-t,e,n)],o=[[3,2,1,0],[4,5,6,7],[5,4,0,1],[2,3,7,6],[0,4,7,3],[1,2,6,5]],a=[new i(0,0,1),new i(0,1,0),new i(1,0,0)],l=new us({vertices:s,faces:o,axes:a});this.convexPolyhedronRepresentation=l,l.material=this.material}calculateLocalInertia(t,e){return e===void 0&&(e=new E),r.calculateInertia(this.halfExtents,t,e),e}static calculateInertia(t,e,n){let i=t;n.x=1/12*e*(2*i.y*2*i.y+2*i.z*2*i.z),n.y=1/12*e*(2*i.x*2*i.x+2*i.z*2*i.z),n.z=1/12*e*(2*i.y*2*i.y+2*i.x*2*i.x)}getSideNormals(t,e){let n=t,i=this.halfExtents;if(n[0].set(i.x,0,0),n[1].set(0,i.y,0),n[2].set(0,0,i.z),n[3].set(-i.x,0,0),n[4].set(0,-i.y,0),n[5].set(0,0,-i.z),e!==void 0)for(let s=0;s!==n.length;s++)e.vmult(n[s],n[s]);return n}volume(){return 8*this.halfExtents.x*this.halfExtents.y*this.halfExtents.z}updateBoundingSphereRadius(){this.boundingSphereRadius=this.halfExtents.length()}forEachWorldCorner(t,e,n){let i=this.halfExtents,s=[[i.x,i.y,i.z],[-i.x,i.y,i.z],[-i.x,-i.y,i.z],[-i.x,-i.y,-i.z],[i.x,-i.y,-i.z],[i.x,i.y,-i.z],[-i.x,i.y,-i.z],[i.x,-i.y,i.z]];for(let o=0;o<s.length;o++)cs.set(s[o][0],s[o][1],s[o][2]),e.vmult(cs,cs),t.vadd(cs,cs),n(cs.x,cs.y,cs.z)}calculateWorldAABB(t,e,n,i){let s=this.halfExtents;Mi[0].set(s.x,s.y,s.z),Mi[1].set(-s.x,s.y,s.z),Mi[2].set(-s.x,-s.y,s.z),Mi[3].set(-s.x,-s.y,-s.z),Mi[4].set(s.x,-s.y,-s.z),Mi[5].set(s.x,s.y,-s.z),Mi[6].set(-s.x,s.y,-s.z),Mi[7].set(s.x,-s.y,s.z);let o=Mi[0];e.vmult(o,o),t.vadd(o,o),i.copy(o),n.copy(o);for(let a=1;a<8;a++){let l=Mi[a];e.vmult(l,l),t.vadd(l,l);let c=l.x,h=l.y,u=l.z;c>i.x&&(i.x=c),h>i.y&&(i.y=h),u>i.z&&(i.z=u),c<n.x&&(n.x=c),h<n.y&&(n.y=h),u<n.z&&(n.z=u)}}},cs=new E,Mi=[new E,new E,new E,new E,new E,new E,new E,new E],pu={DYNAMIC:1,STATIC:2,KINEMATIC:4},mu={AWAKE:0,SLEEPY:1,SLEEPING:2},ne=class r extends ll{constructor(t){t===void 0&&(t={}),super(),this.id=r.idCounter++,this.index=-1,this.world=null,this.vlambda=new E,this.collisionFilterGroup=typeof t.collisionFilterGroup=="number"?t.collisionFilterGroup:1,this.collisionFilterMask=typeof t.collisionFilterMask=="number"?t.collisionFilterMask:-1,this.collisionResponse=typeof t.collisionResponse=="boolean"?t.collisionResponse:!0,this.position=new E,this.previousPosition=new E,this.interpolatedPosition=new E,this.initPosition=new E,t.position&&(this.position.copy(t.position),this.previousPosition.copy(t.position),this.interpolatedPosition.copy(t.position),this.initPosition.copy(t.position)),this.velocity=new E,t.velocity&&this.velocity.copy(t.velocity),this.initVelocity=new E,this.force=new E;let e=typeof t.mass=="number"?t.mass:0;this.mass=e,this.invMass=e>0?1/e:0,this.material=t.material||null,this.linearDamping=typeof t.linearDamping=="number"?t.linearDamping:.01,this.type=e<=0?r.STATIC:r.DYNAMIC,typeof t.type==typeof r.STATIC&&(this.type=t.type),this.allowSleep=typeof t.allowSleep<"u"?t.allowSleep:!0,this.sleepState=r.AWAKE,this.sleepSpeedLimit=typeof t.sleepSpeedLimit<"u"?t.sleepSpeedLimit:.1,this.sleepTimeLimit=typeof t.sleepTimeLimit<"u"?t.sleepTimeLimit:1,this.timeLastSleepy=0,this.wakeUpAfterNarrowphase=!1,this.torque=new E,this.quaternion=new sn,this.initQuaternion=new sn,this.previousQuaternion=new sn,this.interpolatedQuaternion=new sn,t.quaternion&&(this.quaternion.copy(t.quaternion),this.initQuaternion.copy(t.quaternion),this.previousQuaternion.copy(t.quaternion),this.interpolatedQuaternion.copy(t.quaternion)),this.angularVelocity=new E,t.angularVelocity&&this.angularVelocity.copy(t.angularVelocity),this.initAngularVelocity=new E,this.shapes=[],this.shapeOffsets=[],this.shapeOrientations=[],this.inertia=new E,this.invInertia=new E,this.invInertiaWorld=new hs,this.invMassSolve=0,this.invInertiaSolve=new E,this.invInertiaWorldSolve=new hs,this.fixedRotation=typeof t.fixedRotation<"u"?t.fixedRotation:!1,this.angularDamping=typeof t.angularDamping<"u"?t.angularDamping:.01,this.linearFactor=new E(1,1,1),t.linearFactor&&this.linearFactor.copy(t.linearFactor),this.angularFactor=new E(1,1,1),t.angularFactor&&this.angularFactor.copy(t.angularFactor),this.aabb=new Un,this.aabbNeedsUpdate=!0,this.boundingRadius=0,this.wlambda=new E,this.isTrigger=!!t.isTrigger,t.shape&&this.addShape(t.shape),this.updateMassProperties()}wakeUp(){let t=this.sleepState;this.sleepState=r.AWAKE,this.wakeUpAfterNarrowphase=!1,t===r.SLEEPING&&this.dispatchEvent(r.wakeupEvent)}sleep(){this.sleepState=r.SLEEPING,this.velocity.set(0,0,0),this.angularVelocity.set(0,0,0),this.wakeUpAfterNarrowphase=!1}sleepTick(t){if(this.allowSleep){let e=this.sleepState,n=this.velocity.lengthSquared()+this.angularVelocity.lengthSquared(),i=this.sleepSpeedLimit**2;e===r.AWAKE&&n<i?(this.sleepState=r.SLEEPY,this.timeLastSleepy=t,this.dispatchEvent(r.sleepyEvent)):e===r.SLEEPY&&n>i?this.wakeUp():e===r.SLEEPY&&t-this.timeLastSleepy>this.sleepTimeLimit&&(this.sleep(),this.dispatchEvent(r.sleepEvent))}}updateSolveMassProperties(){this.sleepState===r.SLEEPING||this.type===r.KINEMATIC?(this.invMassSolve=0,this.invInertiaSolve.setZero(),this.invInertiaWorldSolve.setZero()):(this.invMassSolve=this.invMass,this.invInertiaSolve.copy(this.invInertia),this.invInertiaWorldSolve.copy(this.invInertiaWorld))}pointToLocalFrame(t,e){return e===void 0&&(e=new E),t.vsub(this.position,e),this.quaternion.conjugate().vmult(e,e),e}vectorToLocalFrame(t,e){return e===void 0&&(e=new E),this.quaternion.conjugate().vmult(t,e),e}pointToWorldFrame(t,e){return e===void 0&&(e=new E),this.quaternion.vmult(t,e),e.vadd(this.position,e),e}vectorToWorldFrame(t,e){return e===void 0&&(e=new E),this.quaternion.vmult(t,e),e}addShape(t,e,n){let i=new E,s=new sn;return e&&i.copy(e),n&&s.copy(n),this.shapes.push(t),this.shapeOffsets.push(i),this.shapeOrientations.push(s),this.updateMassProperties(),this.updateBoundingRadius(),this.aabbNeedsUpdate=!0,t.body=this,this}removeShape(t){let e=this.shapes.indexOf(t);return e===-1?(console.warn("Shape does not belong to the body"),this):(this.shapes.splice(e,1),this.shapeOffsets.splice(e,1),this.shapeOrientations.splice(e,1),this.updateMassProperties(),this.updateBoundingRadius(),this.aabbNeedsUpdate=!0,t.body=null,this)}updateBoundingRadius(){let t=this.shapes,e=this.shapeOffsets,n=t.length,i=0;for(let s=0;s!==n;s++){let o=t[s];o.updateBoundingSphereRadius();let a=e[s].length(),l=o.boundingSphereRadius;a+l>i&&(i=a+l)}this.boundingRadius=i}updateAABB(){let t=this.shapes,e=this.shapeOffsets,n=this.shapeOrientations,i=t.length,s=cg,o=hg,a=this.quaternion,l=this.aabb,c=ug;for(let h=0;h!==i;h++){let u=t[h];a.vmult(e[h],s),s.vadd(this.position,s),a.mult(n[h],o),u.calculateWorldAABB(s,o,c.lowerBound,c.upperBound),h===0?l.copy(c):l.extend(c)}this.aabbNeedsUpdate=!1}updateInertiaWorld(t){let e=this.invInertia;if(!(e.x===e.y&&e.y===e.z&&!t)){let n=dg,i=fg;n.setRotationFromQuaternion(this.quaternion),n.transpose(i),n.scale(e,n),n.mmult(i,this.invInertiaWorld)}}applyForce(t,e){if(e===void 0&&(e=new E),this.type!==r.DYNAMIC)return;this.sleepState===r.SLEEPING&&this.wakeUp();let n=mg;e.cross(t,n),this.force.vadd(t,this.force),this.torque.vadd(n,this.torque)}applyLocalForce(t,e){if(e===void 0&&(e=new E),this.type!==r.DYNAMIC)return;let n=gg,i=xg;this.vectorToWorldFrame(t,n),this.vectorToWorldFrame(e,i),this.applyForce(n,i)}applyTorque(t){this.type===r.DYNAMIC&&(this.sleepState===r.SLEEPING&&this.wakeUp(),this.torque.vadd(t,this.torque))}applyImpulse(t,e){if(e===void 0&&(e=new E),this.type!==r.DYNAMIC)return;this.sleepState===r.SLEEPING&&this.wakeUp();let n=e,i=vg;i.copy(t),i.scale(this.invMass,i),this.velocity.vadd(i,this.velocity);let s=yg;n.cross(t,s),this.invInertiaWorld.vmult(s,s),this.angularVelocity.vadd(s,this.angularVelocity)}applyLocalImpulse(t,e){if(e===void 0&&(e=new E),this.type!==r.DYNAMIC)return;let n=_g,i=bg;this.vectorToWorldFrame(t,n),this.vectorToWorldFrame(e,i),this.applyImpulse(n,i)}updateMassProperties(){let t=wg;this.invMass=this.mass>0?1/this.mass:0;let e=this.inertia,n=this.fixedRotation;this.updateAABB(),t.set((this.aabb.upperBound.x-this.aabb.lowerBound.x)/2,(this.aabb.upperBound.y-this.aabb.lowerBound.y)/2,(this.aabb.upperBound.z-this.aabb.lowerBound.z)/2),ai.calculateInertia(t,this.mass,e),this.invInertia.set(e.x>0&&!n?1/e.x:0,e.y>0&&!n?1/e.y:0,e.z>0&&!n?1/e.z:0),this.updateInertiaWorld(!0)}getVelocityAtWorldPoint(t,e){let n=new E;return t.vsub(this.position,n),this.angularVelocity.cross(n,e),this.velocity.vadd(e,e),e}integrate(t,e,n){if(this.previousPosition.copy(this.position),this.previousQuaternion.copy(this.quaternion),!(this.type===r.DYNAMIC||this.type===r.KINEMATIC)||this.sleepState===r.SLEEPING)return;let i=this.velocity,s=this.angularVelocity,o=this.position,a=this.force,l=this.torque,c=this.quaternion,h=this.invMass,u=this.invInertiaWorld,d=this.linearFactor,f=h*t;i.x+=a.x*f*d.x,i.y+=a.y*f*d.y,i.z+=a.z*f*d.z;let m=u.elements,v=this.angularFactor,g=l.x*v.x,x=l.y*v.y,y=l.z*v.z;s.x+=t*(m[0]*g+m[1]*x+m[2]*y),s.y+=t*(m[3]*g+m[4]*x+m[5]*y),s.z+=t*(m[6]*g+m[7]*x+m[8]*y),o.x+=i.x*t,o.y+=i.y*t,o.z+=i.z*t,c.integrate(this.angularVelocity,t,this.angularFactor,c),e&&(n?c.normalizeFast():c.normalize()),this.aabbNeedsUpdate=!0,this.updateInertiaWorld()}};ne.idCounter=0;ne.COLLIDE_EVENT_NAME="collide";ne.DYNAMIC=pu.DYNAMIC;ne.STATIC=pu.STATIC;ne.KINEMATIC=pu.KINEMATIC;ne.AWAKE=mu.AWAKE;ne.SLEEPY=mu.SLEEPY;ne.SLEEPING=mu.SLEEPING;ne.wakeupEvent={type:"wakeup"};ne.sleepyEvent={type:"sleepy"};ne.sleepEvent={type:"sleep"};var cg=new E,hg=new sn,ug=new Un,dg=new hs,fg=new hs,pg=new hs,mg=new E,gg=new E,xg=new E,vg=new E,yg=new E,_g=new E,bg=new E,wg=new E,su=class{constructor(){this.world=null,this.useBoundingBoxes=!1,this.dirty=!0}collisionPairs(t,e,n){throw new Error("collisionPairs not implemented for this BroadPhase class!")}needBroadphaseCollision(t,e){return!((t.collisionFilterGroup&e.collisionFilterMask)===0||(e.collisionFilterGroup&t.collisionFilterMask)===0||((t.type&ne.STATIC)!==0||t.sleepState===ne.SLEEPING)&&((e.type&ne.STATIC)!==0||e.sleepState===ne.SLEEPING))}intersectionTest(t,e,n,i){this.useBoundingBoxes?this.doBoundingBoxBroadphase(t,e,n,i):this.doBoundingSphereBroadphase(t,e,n,i)}doBoundingSphereBroadphase(t,e,n,i){let s=Mg;e.position.vsub(t.position,s);let o=(t.boundingRadius+e.boundingRadius)**2;s.lengthSquared()<o&&(n.push(t),i.push(e))}doBoundingBoxBroadphase(t,e,n,i){t.aabbNeedsUpdate&&t.updateAABB(),e.aabbNeedsUpdate&&e.updateAABB(),t.aabb.overlaps(e.aabb)&&(n.push(t),i.push(e))}makePairsUnique(t,e){let n=Sg,i=Tg,s=Ag,o=t.length;for(let a=0;a!==o;a++)i[a]=t[a],s[a]=e[a];t.length=0,e.length=0;for(let a=0;a!==o;a++){let l=i[a].id,c=s[a].id,h=l<c?`${l},${c}`:`${c},${l}`;n[h]=a,n.keys.push(h)}for(let a=0;a!==n.keys.length;a++){let l=n.keys.pop(),c=n[l];t.push(i[c]),e.push(s[c]),delete n[l]}}setWorld(t){}static boundingSphereCheck(t,e){let n=new E;t.position.vsub(e.position,n);let i=t.shapes[0],s=e.shapes[0];return Math.pow(i.boundingSphereRadius+s.boundingSphereRadius,2)>n.lengthSquared()}aabbQuery(t,e,n){return console.warn(".aabbQuery is not implemented in this Broadphase subclass."),[]}},Mg=new E;new E;new sn;new E;var Sg={keys:[]},Tg=[],Ag=[];new E;var e2=new E;new E;var Mo=class extends su{constructor(){super()}collisionPairs(t,e,n){let i=t.bodies,s=i.length,o,a;for(let l=0;l!==s;l++)for(let c=0;c!==l;c++)o=i[l],a=i[c],this.needBroadphaseCollision(o,a)&&this.intersectionTest(o,a,e,n)}aabbQuery(t,e,n){n===void 0&&(n=[]);for(let i=0;i<t.bodies.length;i++){let s=t.bodies[i];s.aabbNeedsUpdate&&s.updateAABB(),s.aabb.overlaps(e)&&n.push(s)}return n}},Vs=class{constructor(){this.rayFromWorld=new E,this.rayToWorld=new E,this.hitNormalWorld=new E,this.hitPointWorld=new E,this.hasHit=!1,this.shape=null,this.body=null,this.hitFaceIndex=-1,this.distance=-1,this.shouldStop=!1}reset(){this.rayFromWorld.setZero(),this.rayToWorld.setZero(),this.hitNormalWorld.setZero(),this.hitPointWorld.setZero(),this.hasHit=!1,this.shape=null,this.body=null,this.hitFaceIndex=-1,this.distance=-1,this.shouldStop=!1}abort(){this.shouldStop=!0}set(t,e,n,i,s,o,a){this.rayFromWorld.copy(t),this.rayToWorld.copy(e),this.hitNormalWorld.copy(n),this.hitPointWorld.copy(i),this.shape=s,this.body=o,this.distance=a}},Kf,jf,Jf,Qf,tp,ep,np,gu={CLOSEST:1,ANY:2,ALL:4};Kf=It.types.SPHERE;jf=It.types.PLANE;Jf=It.types.BOX;Qf=It.types.CYLINDER;tp=It.types.CONVEXPOLYHEDRON;ep=It.types.HEIGHTFIELD;np=It.types.TRIMESH;var Zn=class r{get[Kf](){return this._intersectSphere}get[jf](){return this._intersectPlane}get[Jf](){return this._intersectBox}get[Qf](){return this._intersectConvex}get[tp](){return this._intersectConvex}get[ep](){return this._intersectHeightfield}get[np](){return this._intersectTrimesh}constructor(t,e){t===void 0&&(t=new E),e===void 0&&(e=new E),this.from=t.clone(),this.to=e.clone(),this.direction=new E,this.precision=1e-4,this.checkCollisionResponse=!0,this.skipBackfaces=!1,this.collisionFilterMask=-1,this.collisionFilterGroup=-1,this.mode=r.ANY,this.result=new Vs,this.hasHit=!1,this.callback=n=>{}}intersectWorld(t,e){return this.mode=e.mode||r.ANY,this.result=e.result||new Vs,this.skipBackfaces=!!e.skipBackfaces,this.collisionFilterMask=typeof e.collisionFilterMask<"u"?e.collisionFilterMask:-1,this.collisionFilterGroup=typeof e.collisionFilterGroup<"u"?e.collisionFilterGroup:-1,this.checkCollisionResponse=typeof e.checkCollisionResponse<"u"?e.checkCollisionResponse:!0,e.from&&this.from.copy(e.from),e.to&&this.to.copy(e.to),this.callback=e.callback||(()=>{}),this.hasHit=!1,this.result.reset(),this.updateDirection(),this.getAABB(Df),tu.length=0,t.broadphase.aabbQuery(t,Df,tu),this.intersectBodies(tu),this.hasHit}intersectBody(t,e){e&&(this.result=e,this.updateDirection());let n=this.checkCollisionResponse;if(n&&!t.collisionResponse||(this.collisionFilterGroup&t.collisionFilterMask)===0||(t.collisionFilterGroup&this.collisionFilterMask)===0)return;let i=Eg,s=Cg;for(let o=0,a=t.shapes.length;o<a;o++){let l=t.shapes[o];if(!(n&&!l.collisionResponse)&&(t.quaternion.mult(t.shapeOrientations[o],s),t.quaternion.vmult(t.shapeOffsets[o],i),i.vadd(t.position,i),this.intersectShape(l,s,i,t),this.result.shouldStop))break}}intersectBodies(t,e){e&&(this.result=e,this.updateDirection());for(let n=0,i=t.length;!this.result.shouldStop&&n<i;n++)this.intersectBody(t[n])}updateDirection(){this.to.vsub(this.from,this.direction),this.direction.normalize()}intersectShape(t,e,n,i){let s=this.from;if(Wg(s,this.direction,n)>t.boundingSphereRadius)return;let a=this[t.type];a&&a.call(this,t,e,n,i,t)}_intersectBox(t,e,n,i,s){return this._intersectConvex(t.convexPolyhedronRepresentation,e,n,i,s)}_intersectPlane(t,e,n,i,s){let o=this.from,a=this.to,l=this.direction,c=new E(0,0,1);e.vmult(c,c);let h=new E;o.vsub(n,h);let u=h.dot(c);a.vsub(n,h);let d=h.dot(c);if(u*d>0||o.distanceTo(a)<u)return;let f=c.dot(l);if(Math.abs(f)<this.precision)return;let m=new E,v=new E,g=new E;o.vsub(n,m);let x=-c.dot(m)/f;l.scale(x,v),o.vadd(v,g),this.reportIntersection(c,g,s,i,-1)}getAABB(t){let{lowerBound:e,upperBound:n}=t,i=this.to,s=this.from;e.x=Math.min(i.x,s.x),e.y=Math.min(i.y,s.y),e.z=Math.min(i.z,s.z),n.x=Math.max(i.x,s.x),n.y=Math.max(i.y,s.y),n.z=Math.max(i.z,s.z)}_intersectHeightfield(t,e,n,i,s){t.data,t.elementSize;let o=Rg;o.from.copy(this.from),o.to.copy(this.to),Se.pointToLocalFrame(n,e,o.from,o.from),Se.pointToLocalFrame(n,e,o.to,o.to),o.updateDirection();let a=Ig,l,c,h,u;l=c=0,h=u=t.data.length-1;let d=new Un;o.getAABB(d),t.getIndexOfPosition(d.lowerBound.x,d.lowerBound.y,a,!0),l=Math.max(l,a[0]),c=Math.max(c,a[1]),t.getIndexOfPosition(d.upperBound.x,d.upperBound.y,a,!0),h=Math.min(h,a[0]+1),u=Math.min(u,a[1]+1);for(let f=l;f<h;f++)for(let m=c;m<u;m++){if(this.result.shouldStop)return;if(t.getAabbAtIndex(f,m,d),!!d.overlapsRay(o)){if(t.getConvexTrianglePillar(f,m,!1),Se.pointToWorldFrame(n,e,t.pillarOffset,nl),this._intersectConvex(t.pillarConvex,e,nl,i,s,Ff),this.result.shouldStop)return;t.getConvexTrianglePillar(f,m,!0),Se.pointToWorldFrame(n,e,t.pillarOffset,nl),this._intersectConvex(t.pillarConvex,e,nl,i,s,Ff)}}}_intersectSphere(t,e,n,i,s){let o=this.from,a=this.to,l=t.radius,c=(a.x-o.x)**2+(a.y-o.y)**2+(a.z-o.z)**2,h=2*((a.x-o.x)*(o.x-n.x)+(a.y-o.y)*(o.y-n.y)+(a.z-o.z)*(o.z-n.z)),u=(o.x-n.x)**2+(o.y-n.y)**2+(o.z-n.z)**2-l**2,d=h**2-4*c*u,f=Pg,m=Lg;if(!(d<0))if(d===0)o.lerp(a,d,f),f.vsub(n,m),m.normalize(),this.reportIntersection(m,f,s,i,-1);else{let v=(-h-Math.sqrt(d))/(2*c),g=(-h+Math.sqrt(d))/(2*c);if(v>=0&&v<=1&&(o.lerp(a,v,f),f.vsub(n,m),m.normalize(),this.reportIntersection(m,f,s,i,-1)),this.result.shouldStop)return;g>=0&&g<=1&&(o.lerp(a,g,f),f.vsub(n,m),m.normalize(),this.reportIntersection(m,f,s,i,-1))}}_intersectConvex(t,e,n,i,s,o){let a=Ng,l=Bf,c=o&&o.faceList||null,h=t.faces,u=t.vertices,d=t.faceNormals,f=this.direction,m=this.from,v=this.to,g=m.distanceTo(v),x=c?c.length:h.length,y=this.result;for(let w=0;!y.shouldStop&&w<x;w++){let b=c?c[w]:w,A=h[b],M=d[b],p=e,_=n;l.copy(u[A[0]]),p.vmult(l,l),l.vadd(_,l),l.vsub(m,l),p.vmult(M,a);let T=f.dot(a);if(Math.abs(T)<this.precision)continue;let S=a.dot(l)/T;if(!(S<0)){f.scale(S,Pn),Pn.vadd(m,Pn),oi.copy(u[A[0]]),p.vmult(oi,oi),_.vadd(oi,oi);for(let P=1;!y.shouldStop&&P<A.length-1;P++){Si.copy(u[A[P]]),Ti.copy(u[A[P+1]]),p.vmult(Si,Si),p.vmult(Ti,Ti),_.vadd(Si,Si),_.vadd(Ti,Ti);let L=Pn.distanceTo(m);!(r.pointInTriangle(Pn,oi,Si,Ti)||r.pointInTriangle(Pn,Si,oi,Ti))||L>g||this.reportIntersection(a,Pn,s,i,b)}}}}_intersectTrimesh(t,e,n,i,s,o){let a=Bg,l=Gg,c=Hg,h=Bf,u=Ug,d=Og,f=zg,m=Vg,v=kg,g=t.indices;t.vertices;let x=this.from,y=this.to,w=this.direction;c.position.copy(n),c.quaternion.copy(e),Se.vectorToLocalFrame(n,e,w,u),Se.pointToLocalFrame(n,e,x,d),Se.pointToLocalFrame(n,e,y,f),f.x*=t.scale.x,f.y*=t.scale.y,f.z*=t.scale.z,d.x*=t.scale.x,d.y*=t.scale.y,d.z*=t.scale.z,f.vsub(d,u),u.normalize();let b=d.distanceSquared(f);t.tree.rayQuery(this,c,l);for(let A=0,M=l.length;!this.result.shouldStop&&A!==M;A++){let p=l[A];t.getNormal(p,a),t.getVertex(g[p*3],oi),oi.vsub(d,h);let _=u.dot(a),T=a.dot(h)/_;if(T<0)continue;u.scale(T,Pn),Pn.vadd(d,Pn),t.getVertex(g[p*3+1],Si),t.getVertex(g[p*3+2],Ti);let S=Pn.distanceSquared(d);!(r.pointInTriangle(Pn,Si,oi,Ti)||r.pointInTriangle(Pn,oi,Si,Ti))||S>b||(Se.vectorToWorldFrame(e,a,v),Se.pointToWorldFrame(n,e,Pn,m),this.reportIntersection(v,m,s,i,p))}l.length=0}reportIntersection(t,e,n,i,s){let o=this.from,a=this.to,l=o.distanceTo(e),c=this.result;if(!(this.skipBackfaces&&t.dot(this.direction)>0))switch(c.hitFaceIndex=typeof s<"u"?s:-1,this.mode){case r.ALL:this.hasHit=!0,c.set(o,a,t,e,n,i,l),c.hasHit=!0,this.callback(c);break;case r.CLOSEST:(l<c.distance||!c.hasHit)&&(this.hasHit=!0,c.hasHit=!0,c.set(o,a,t,e,n,i,l));break;case r.ANY:this.hasHit=!0,c.hasHit=!0,c.set(o,a,t,e,n,i,l),c.shouldStop=!0;break}}static pointInTriangle(t,e,n,i){i.vsub(e,ks),n.vsub(e,yo),t.vsub(e,eu);let s=ks.dot(ks),o=ks.dot(yo),a=ks.dot(eu),l=yo.dot(yo),c=yo.dot(eu),h,u;return(h=l*a-o*c)>=0&&(u=s*c-o*a)>=0&&h+u<s*l-o*o}};Zn.CLOSEST=gu.CLOSEST;Zn.ANY=gu.ANY;Zn.ALL=gu.ALL;var Df=new Un,tu=[],yo=new E,eu=new E,Eg=new E,Cg=new sn,Pn=new E,oi=new E,Si=new E,Ti=new E;new E;new Vs;var Ff={faceList:[0]},nl=new E,Rg=new Zn,Ig=[],Pg=new E,Lg=new E,Ng=new E,Dg=new E,Fg=new E,Bf=new E,Bg=new E,Ug=new E,Og=new E,zg=new E,kg=new E,Vg=new E;new Un;var Gg=[],Hg=new Se,ks=new E,il=new E;function Wg(r,t,e){e.vsub(r,ks);let n=ks.dot(t);return t.scale(n,il),il.vadd(r,il),e.distanceTo(il)}var Mr=class{static defaults(t,e){t===void 0&&(t={});for(let n in e)n in t||(t[n]=e[n]);return t}},ru=class r{constructor(t,e,n){n===void 0&&(n={}),n=Mr.defaults(n,{collideConnected:!0,wakeUpBodies:!0}),this.equations=[],this.bodyA=t,this.bodyB=e,this.id=r.idCounter++,this.collideConnected=n.collideConnected,n.wakeUpBodies&&(t&&t.wakeUp(),e&&e.wakeUp())}update(){throw new Error("method update() not implmemented in this Constraint subclass!")}enable(){let t=this.equations;for(let e=0;e<t.length;e++)t[e].enabled=!0}disable(){let t=this.equations;for(let e=0;e<t.length;e++)t[e].enabled=!1}};ru.idCounter=0;var cl=class{constructor(){this.spatial=new E,this.rotational=new E}multiplyElement(t){return t.spatial.dot(this.spatial)+t.rotational.dot(this.rotational)}multiplyVectors(t,e){return t.dot(this.spatial)+e.dot(this.rotational)}},So=class r{constructor(t,e,n,i){n===void 0&&(n=-1e6),i===void 0&&(i=1e6),this.id=r.idCounter++,this.minForce=n,this.maxForce=i,this.bi=t,this.bj=e,this.a=0,this.b=0,this.eps=0,this.jacobianElementA=new cl,this.jacobianElementB=new cl,this.enabled=!0,this.multiplier=0,this.setSpookParams(1e7,4,1/60)}setSpookParams(t,e,n){let i=e,s=t,o=n;this.a=4/(o*(1+4*i)),this.b=4*i/(1+4*i),this.eps=4/(o*o*s*(1+4*i))}computeB(t,e,n){let i=this.computeGW(),s=this.computeGq(),o=this.computeGiMf();return-s*t-i*e-o*n}computeGq(){let t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.position,o=i.position;return t.spatial.dot(s)+e.spatial.dot(o)}computeGW(){let t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.velocity,o=i.velocity,a=n.angularVelocity,l=i.angularVelocity;return t.multiplyVectors(s,a)+e.multiplyVectors(o,l)}computeGWlambda(){let t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.vlambda,o=i.vlambda,a=n.wlambda,l=i.wlambda;return t.multiplyVectors(s,a)+e.multiplyVectors(o,l)}computeGiMf(){let t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.force,o=n.torque,a=i.force,l=i.torque,c=n.invMassSolve,h=i.invMassSolve;return s.scale(c,Uf),a.scale(h,Of),n.invInertiaWorldSolve.vmult(o,zf),i.invInertiaWorldSolve.vmult(l,kf),t.multiplyVectors(Uf,zf)+e.multiplyVectors(Of,kf)}computeGiMGt(){let t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.invMassSolve,o=i.invMassSolve,a=n.invInertiaWorldSolve,l=i.invInertiaWorldSolve,c=s+o;return a.vmult(t.rotational,sl),c+=sl.dot(t.rotational),l.vmult(e.rotational,sl),c+=sl.dot(e.rotational),c}addToWlambda(t){let e=this.jacobianElementA,n=this.jacobianElementB,i=this.bi,s=this.bj,o=qg;i.vlambda.addScaledVector(i.invMassSolve*t,e.spatial,i.vlambda),s.vlambda.addScaledVector(s.invMassSolve*t,n.spatial,s.vlambda),i.invInertiaWorldSolve.vmult(e.rotational,o),i.wlambda.addScaledVector(t,o,i.wlambda),s.invInertiaWorldSolve.vmult(n.rotational,o),s.wlambda.addScaledVector(t,o,s.wlambda)}computeC(){return this.computeGiMGt()+this.eps}};So.idCounter=0;var Uf=new E,Of=new E,zf=new E,kf=new E,sl=new E,qg=new E,ou=class extends So{constructor(t,e,n){n===void 0&&(n=1e6),super(t,e,0,n),this.restitution=0,this.ri=new E,this.rj=new E,this.ni=new E}computeB(t){let e=this.a,n=this.b,i=this.bi,s=this.bj,o=this.ri,a=this.rj,l=Xg,c=Yg,h=i.velocity,u=i.angularVelocity;i.force,i.torque;let d=s.velocity,f=s.angularVelocity;s.force,s.torque;let m=$g,v=this.jacobianElementA,g=this.jacobianElementB,x=this.ni;o.cross(x,l),a.cross(x,c),x.negate(v.spatial),l.negate(v.rotational),g.spatial.copy(x),g.rotational.copy(c),m.copy(s.position),m.vadd(a,m),m.vsub(i.position,m),m.vsub(o,m);let y=x.dot(m),w=this.restitution+1,b=w*d.dot(x)-w*h.dot(x)+f.dot(c)-u.dot(l),A=this.computeGiMf();return-y*e-b*n-t*A}getImpactVelocityAlongNormal(){let t=Zg,e=Kg,n=jg,i=Jg,s=Qg;return this.bi.position.vadd(this.ri,n),this.bj.position.vadd(this.rj,i),this.bi.getVelocityAtWorldPoint(n,t),this.bj.getVelocityAtWorldPoint(i,e),t.vsub(e,s),this.ni.dot(s)}},Xg=new E,Yg=new E,$g=new E,Zg=new E,Kg=new E,jg=new E,Jg=new E,Qg=new E;var n2=new E,i2=new E;var s2=new E,r2=new E;new E;new E;var o2=new E,a2=new E;var l2=new E,c2=new E,hl=class extends So{constructor(t,e,n){super(t,e,-n,n),this.ri=new E,this.rj=new E,this.t=new E}computeB(t){this.a;let e=this.b;this.bi,this.bj;let n=this.ri,i=this.rj,s=tx,o=ex,a=this.t;n.cross(a,s),i.cross(a,o);let l=this.jacobianElementA,c=this.jacobianElementB;a.negate(l.spatial),s.negate(l.rotational),c.spatial.copy(a),c.rotational.copy(o);let h=this.computeGW(),u=this.computeGiMf();return-h*e-t*u}},tx=new E,ex=new E,ul=class r{constructor(t,e,n){n=Mr.defaults(n,{friction:.3,restitution:.3,contactEquationStiffness:1e7,contactEquationRelaxation:3,frictionEquationStiffness:1e7,frictionEquationRelaxation:3}),this.id=r.idCounter++,this.materials=[t,e],this.friction=n.friction,this.restitution=n.restitution,this.contactEquationStiffness=n.contactEquationStiffness,this.contactEquationRelaxation=n.contactEquationRelaxation,this.frictionEquationStiffness=n.frictionEquationStiffness,this.frictionEquationRelaxation=n.frictionEquationRelaxation}};ul.idCounter=0;var dl=class r{constructor(t){t===void 0&&(t={});let e="";typeof t=="string"&&(e=t,t={}),this.name=e,this.id=r.idCounter++,this.friction=typeof t.friction<"u"?t.friction:-1,this.restitution=typeof t.restitution<"u"?t.restitution:-1}};dl.idCounter=0;var h2=new E,u2=new E,d2=new E,f2=new E,p2=new E,m2=new E,g2=new E,x2=new E,v2=new E,y2=new E,_2=new E,au=class{constructor(t){t===void 0&&(t={}),t=Mr.defaults(t,{chassisConnectionPointLocal:new E,chassisConnectionPointWorld:new E,directionLocal:new E,directionWorld:new E,axleLocal:new E,axleWorld:new E,suspensionRestLength:1,suspensionMaxLength:2,radius:1,suspensionStiffness:100,dampingCompression:10,dampingRelaxation:10,frictionSlip:10.5,forwardAcceleration:1,sideAcceleration:1,steering:0,rotation:0,deltaRotation:0,rollInfluence:.01,maxSuspensionForce:Number.MAX_VALUE,isFrontWheel:!0,clippedInvContactDotSuspension:1,suspensionRelativeVelocity:0,suspensionForce:0,slipInfo:0,skidInfo:0,suspensionLength:0,maxSuspensionTravel:1,useCustomSlidingRotationalSpeed:!1,customSlidingRotationalSpeed:-.1}),this.maxSuspensionTravel=t.maxSuspensionTravel,this.customSlidingRotationalSpeed=t.customSlidingRotationalSpeed,this.useCustomSlidingRotationalSpeed=t.useCustomSlidingRotationalSpeed,this.sliding=!1,this.chassisConnectionPointLocal=t.chassisConnectionPointLocal.clone(),this.chassisConnectionPointWorld=t.chassisConnectionPointWorld.clone(),this.directionLocal=t.directionLocal.clone(),this.directionWorld=t.directionWorld.clone(),this.axleLocal=t.axleLocal.clone(),this.axleWorld=t.axleWorld.clone(),this.suspensionRestLength=t.suspensionRestLength,this.suspensionMaxLength=t.suspensionMaxLength,this.radius=t.radius,this.suspensionStiffness=t.suspensionStiffness,this.dampingCompression=t.dampingCompression,this.dampingRelaxation=t.dampingRelaxation,this.frictionSlip=t.frictionSlip,this.forwardAcceleration=t.forwardAcceleration,this.sideAcceleration=t.sideAcceleration,this.steering=0,this.rotation=0,this.deltaRotation=0,this.rollInfluence=t.rollInfluence,this.maxSuspensionForce=t.maxSuspensionForce,this.engineForce=0,this.brake=0,this.isFrontWheel=t.isFrontWheel,this.clippedInvContactDotSuspension=1,this.suspensionRelativeVelocity=0,this.suspensionForce=0,this.slipInfo=0,this.skidInfo=0,this.suspensionLength=0,this.sideImpulse=0,this.forwardImpulse=0,this.raycastResult=new Vs,this.worldTransform=new Se,this.isInContact=!1}updateWheel(t){let e=this.raycastResult;if(this.isInContact){let n=e.hitNormalWorld.dot(e.directionWorld);e.hitPointWorld.vsub(t.position,Gf),t.getVelocityAtWorldPoint(Gf,Vf);let i=e.hitNormalWorld.dot(Vf);if(n>=-.1)this.suspensionRelativeVelocity=0,this.clippedInvContactDotSuspension=1/.1;else{let s=-1/n;this.suspensionRelativeVelocity=i*s,this.clippedInvContactDotSuspension=s}}else e.suspensionLength=this.suspensionRestLength,this.suspensionRelativeVelocity=0,e.directionWorld.scale(-1,e.hitNormalWorld),this.clippedInvContactDotSuspension=1}},Vf=new E,Gf=new E,fl=class{constructor(t){this.chassisBody=t.chassisBody,this.wheelInfos=[],this.sliding=!1,this.world=null,this.indexRightAxis=typeof t.indexRightAxis<"u"?t.indexRightAxis:2,this.indexForwardAxis=typeof t.indexForwardAxis<"u"?t.indexForwardAxis:0,this.indexUpAxis=typeof t.indexUpAxis<"u"?t.indexUpAxis:1,this.constraints=[],this.preStepCallback=()=>{},this.currentVehicleSpeedKmHour=0,this.numWheelsOnGround=0}addWheel(t){t===void 0&&(t={});let e=new au(t),n=this.wheelInfos.length;return this.wheelInfos.push(e),n}setSteeringValue(t,e){let n=this.wheelInfos[e];n.steering=t}applyEngineForce(t,e){this.wheelInfos[e].engineForce=t}setBrake(t,e){this.wheelInfos[e].brake=t}addToWorld(t){t.addBody(this.chassisBody);let e=this;this.preStepCallback=()=>{e.updateVehicle(t.dt)},t.addEventListener("preStep",this.preStepCallback),this.world=t}getVehicleAxisWorld(t,e){e.set(t===0?1:0,t===1?1:0,t===2?1:0),this.chassisBody.vectorToWorldFrame(e,e)}updateVehicle(t){let e=this.wheelInfos,n=e.length,i=this.chassisBody;for(let u=0;u<n;u++)this.updateWheelTransform(u);this.currentVehicleSpeedKmHour=3.6*i.velocity.length();let s=new E;this.getVehicleAxisWorld(this.indexForwardAxis,s),s.dot(i.velocity)<0&&(this.currentVehicleSpeedKmHour*=-1);for(let u=0;u<n;u++)this.castRay(e[u]);this.updateSuspension(t);let o=new E,a=new E;for(let u=0;u<n;u++){let d=e[u],f=d.suspensionForce;f>d.maxSuspensionForce&&(f=d.maxSuspensionForce),d.raycastResult.hitNormalWorld.scale(f*t,o),d.raycastResult.hitPointWorld.vsub(i.position,a),i.applyImpulse(o,a)}this.updateFriction(t);let l=new E,c=new E,h=new E;for(let u=0;u<n;u++){let d=e[u];i.getVelocityAtWorldPoint(d.chassisConnectionPointWorld,h);let f=1;if(this.indexUpAxis===1&&(f=-1),d.isInContact){this.getVehicleAxisWorld(this.indexForwardAxis,c);let m=c.dot(d.raycastResult.hitNormalWorld);d.raycastResult.hitNormalWorld.scale(m,l),c.vsub(l,c);let v=c.dot(h);d.deltaRotation=f*v*t/d.radius}(d.sliding||!d.isInContact)&&d.engineForce!==0&&d.useCustomSlidingRotationalSpeed&&(d.deltaRotation=(d.engineForce>0?1:-1)*d.customSlidingRotationalSpeed*t),Math.abs(d.brake)>Math.abs(d.engineForce)&&(d.deltaRotation=0),d.rotation+=d.deltaRotation,d.deltaRotation*=.99}}updateSuspension(t){let n=this.chassisBody.mass,i=this.wheelInfos,s=i.length;for(let o=0;o<s;o++){let a=i[o];if(a.isInContact){let l,c=a.suspensionRestLength,h=a.suspensionLength,u=c-h;l=a.suspensionStiffness*u*a.clippedInvContactDotSuspension;let d=a.suspensionRelativeVelocity,f;d<0?f=a.dampingCompression:f=a.dampingRelaxation,l-=f*d,a.suspensionForce=l*n,a.suspensionForce<0&&(a.suspensionForce=0)}else a.suspensionForce=0}}removeFromWorld(t){this.constraints,t.removeBody(this.chassisBody),t.removeEventListener("preStep",this.preStepCallback),this.world=null}castRay(t){let e=rx,n=ox;this.updateWheelTransformWorld(t);let i=this.chassisBody,s=-1,o=t.suspensionRestLength+t.radius;t.directionWorld.scale(o,e);let a=t.chassisConnectionPointWorld;a.vadd(e,n);let l=t.raycastResult;l.reset();let c=i.collisionResponse;i.collisionResponse=!1,this.world.rayTest(a,n,l),i.collisionResponse=c;let h=l.body;if(t.raycastResult.groundObject=0,h){s=l.distance,t.raycastResult.hitNormalWorld=l.hitNormalWorld,t.isInContact=!0;let u=l.distance;t.suspensionLength=u-t.radius;let d=t.suspensionRestLength-t.maxSuspensionTravel,f=t.suspensionRestLength+t.maxSuspensionTravel;t.suspensionLength<d&&(t.suspensionLength=d),t.suspensionLength>f&&(t.suspensionLength=f,t.raycastResult.reset());let m=t.raycastResult.hitNormalWorld.dot(t.directionWorld),v=new E;i.getVelocityAtWorldPoint(t.raycastResult.hitPointWorld,v);let g=t.raycastResult.hitNormalWorld.dot(v);if(m>=-.1)t.suspensionRelativeVelocity=0,t.clippedInvContactDotSuspension=1/.1;else{let x=-1/m;t.suspensionRelativeVelocity=g*x,t.clippedInvContactDotSuspension=x}}else t.suspensionLength=t.suspensionRestLength+0*t.maxSuspensionTravel,t.suspensionRelativeVelocity=0,t.directionWorld.scale(-1,t.raycastResult.hitNormalWorld),t.clippedInvContactDotSuspension=1;return s}updateWheelTransformWorld(t){t.isInContact=!1;let e=this.chassisBody;e.pointToWorldFrame(t.chassisConnectionPointLocal,t.chassisConnectionPointWorld),e.vectorToWorldFrame(t.directionLocal,t.directionWorld),e.vectorToWorldFrame(t.axleLocal,t.axleWorld)}updateWheelTransform(t){let e=nx,n=ix,i=sx,s=this.wheelInfos[t];this.updateWheelTransformWorld(s),s.directionLocal.scale(-1,e),n.copy(s.axleLocal),e.cross(n,i),i.normalize(),n.normalize();let o=s.steering,a=new sn;a.setFromAxisAngle(e,o);let l=new sn;l.setFromAxisAngle(n,s.rotation);let c=s.worldTransform.quaternion;this.chassisBody.quaternion.mult(a,c),c.mult(l,c),c.normalize();let h=s.worldTransform.position;h.copy(s.directionWorld),h.scale(s.suspensionLength,h),h.vadd(s.chassisConnectionPointWorld,h)}getWheelTransformWorld(t){return this.wheelInfos[t].worldTransform}updateFriction(t){let e=lx,n=this.wheelInfos,i=n.length,s=this.chassisBody,o=hx,a=cx;this.numWheelsOnGround=0;for(let h=0;h<i;h++){let u=n[h];u.raycastResult.body&&this.numWheelsOnGround++,u.sideImpulse=0,u.forwardImpulse=0,o[h]||(o[h]=new E),a[h]||(a[h]=new E)}for(let h=0;h<i;h++){let u=n[h],d=u.raycastResult.body;if(d){let f=a[h];this.getWheelTransformWorld(h).vectorToWorldFrame(ax[this.indexRightAxis],f);let v=u.raycastResult.hitNormalWorld,g=f.dot(v);v.scale(g,e),f.vsub(e,f),f.normalize(),v.cross(f,o[h]),o[h].normalize(),u.sideImpulse=Mx(s,u.raycastResult.hitPointWorld,d,u.raycastResult.hitPointWorld,f),u.sideImpulse*=ux}}let l=1,c=.5;this.sliding=!1;for(let h=0;h<i;h++){let u=n[h],d=u.raycastResult.body,f=0;if(u.slipInfo=1,d){let v=u.brake?u.brake:0;f=mx(s,d,u.raycastResult.hitPointWorld,o[h],v),f+=u.engineForce*t;let g=v/f;u.slipInfo*=g}if(u.forwardImpulse=0,u.skidInfo=1,d){u.skidInfo=1;let m=u.suspensionForce*t*u.frictionSlip,g=m*m;u.forwardImpulse=f;let x=u.forwardImpulse*c/u.forwardAcceleration,y=u.sideImpulse*l/u.sideAcceleration,w=x*x+y*y;if(u.sliding=!1,w>g){this.sliding=!0,u.sliding=!0;let b=m/Math.sqrt(w);u.skidInfo*=b}}}if(this.sliding)for(let h=0;h<i;h++){let u=n[h];u.sideImpulse!==0&&u.skidInfo<1&&(u.forwardImpulse*=u.skidInfo,u.sideImpulse*=u.skidInfo)}for(let h=0;h<i;h++){let u=n[h],d=new E;if(u.raycastResult.hitPointWorld.vsub(s.position,d),u.forwardImpulse!==0){let f=new E;o[h].scale(u.forwardImpulse,f),s.applyImpulse(f,d)}if(u.sideImpulse!==0){let f=u.raycastResult.body,m=new E;u.raycastResult.hitPointWorld.vsub(f.position,m);let v=new E;a[h].scale(u.sideImpulse,v),s.vectorToLocalFrame(d,d),d["xyz"[this.indexUpAxis]]*=u.rollInfluence,s.vectorToWorldFrame(d,d),s.applyImpulse(v,d),v.scale(-1,v),f.applyImpulse(v,m)}}}};new E;new E;new E;var nx=new E,ix=new E,sx=new E;new Zn;new E;var rx=new E,ox=new E,ax=[new E(1,0,0),new E(0,1,0),new E(0,0,1)],lx=new E,cx=[],hx=[],ux=1,dx=new E,fx=new E,px=new E;function mx(r,t,e,n,i){let s=0,o=e,a=dx,l=fx,c=px;r.getVelocityAtWorldPoint(o,a),t.getVelocityAtWorldPoint(o,l),a.vsub(l,c);let h=n.dot(c),u=Hf(r,e,n),d=Hf(t,e,n),m=1/(u+d);return s=-h*m,i<s&&(s=i),s<-i&&(s=-i),s}var gx=new E,xx=new E,vx=new E,yx=new E;function Hf(r,t,e){let n=gx,i=xx,s=vx,o=yx;return t.vsub(r.position,n),n.cross(e,i),r.invInertiaWorld.vmult(i,o),o.cross(n,s),r.invMass+e.dot(s)}var _x=new E,bx=new E,wx=new E;function Mx(r,t,e,n,i){if(i.lengthSquared()>1.1)return 0;let o=_x,a=bx,l=wx;r.getVelocityAtWorldPoint(t,o),e.getVelocityAtWorldPoint(n,a),o.vsub(a,l);let c=i.dot(l),h=.2,u=1/(r.invMass+e.invMass);return-h*c*u}var b2=new E,w2=new E;var M2=new E,S2=new E,T2=new E,A2=new E,E2=new E,C2=new E,R2=new E,pl=class extends us{constructor(t,e,n,i){if(t===void 0&&(t=1),e===void 0&&(e=1),n===void 0&&(n=1),i===void 0&&(i=8),t<0)throw new Error("The cylinder radiusTop cannot be negative.");if(e<0)throw new Error("The cylinder radiusBottom cannot be negative.");let s=i,o=[],a=[],l=[],c=[],h=[],u=Math.cos,d=Math.sin;o.push(new E(-e*d(0),-n*.5,e*u(0))),c.push(0),o.push(new E(-t*d(0),n*.5,t*u(0))),h.push(1);for(let m=0;m<s;m++){let v=2*Math.PI/s*(m+1),g=2*Math.PI/s*(m+.5);m<s-1?(o.push(new E(-e*d(v),-n*.5,e*u(v))),c.push(2*m+2),o.push(new E(-t*d(v),n*.5,t*u(v))),h.push(2*m+3),l.push([2*m,2*m+1,2*m+3,2*m+2])):l.push([2*m,2*m+1,1,0]),(s%2===1||m<s/2)&&a.push(new E(-d(g),0,u(g)))}l.push(c),a.push(new E(0,1,0));let f=[];for(let m=0;m<h.length;m++)f.push(h[h.length-m-1]);l.push(f),super({vertices:o,faces:l,axes:a}),this.type=It.types.CYLINDER,this.radiusTop=t,this.radiusBottom=e,this.height=n,this.numSegments=i}};var I2=new E,ml=class extends It{constructor(t,e){e===void 0&&(e={}),e=Mr.defaults(e,{maxValue:null,minValue:null,elementSize:1}),super({type:It.types.HEIGHTFIELD}),this.data=t,this.maxValue=e.maxValue,this.minValue=e.minValue,this.elementSize=e.elementSize,e.minValue===null&&this.updateMinValue(),e.maxValue===null&&this.updateMaxValue(),this.cacheEnabled=!0,this.pillarConvex=new us,this.pillarOffset=new E,this.updateBoundingSphereRadius(),this._cachedPillars={}}update(){this._cachedPillars={}}updateMinValue(){let t=this.data,e=t[0][0];for(let n=0;n!==t.length;n++)for(let i=0;i!==t[n].length;i++){let s=t[n][i];s<e&&(e=s)}this.minValue=e}updateMaxValue(){let t=this.data,e=t[0][0];for(let n=0;n!==t.length;n++)for(let i=0;i!==t[n].length;i++){let s=t[n][i];s>e&&(e=s)}this.maxValue=e}setHeightValueAtIndex(t,e,n){let i=this.data;i[t][e]=n,this.clearCachedConvexTrianglePillar(t,e,!1),t>0&&(this.clearCachedConvexTrianglePillar(t-1,e,!0),this.clearCachedConvexTrianglePillar(t-1,e,!1)),e>0&&(this.clearCachedConvexTrianglePillar(t,e-1,!0),this.clearCachedConvexTrianglePillar(t,e-1,!1)),e>0&&t>0&&this.clearCachedConvexTrianglePillar(t-1,e-1,!0)}getRectMinMax(t,e,n,i,s){s===void 0&&(s=[]);let o=this.data,a=this.minValue;for(let l=t;l<=n;l++)for(let c=e;c<=i;c++){let h=o[l][c];h>a&&(a=h)}s[0]=this.minValue,s[1]=a}getIndexOfPosition(t,e,n,i){let s=this.elementSize,o=this.data,a=Math.floor(t/s),l=Math.floor(e/s);return n[0]=a,n[1]=l,i&&(a<0&&(a=0),l<0&&(l=0),a>=o.length-1&&(a=o.length-1),l>=o[0].length-1&&(l=o[0].length-1)),!(a<0||l<0||a>=o.length-1||l>=o[0].length-1)}getTriangleAt(t,e,n,i,s,o){let a=Wf;this.getIndexOfPosition(t,e,a,n);let l=a[0],c=a[1],h=this.data;n&&(l=Math.min(h.length-2,Math.max(0,l)),c=Math.min(h[0].length-2,Math.max(0,c)));let u=this.elementSize,d=(t/u-l)**2+(e/u-c)**2,f=(t/u-(l+1))**2+(e/u-(c+1))**2,m=d>f;return this.getTriangle(l,c,m,i,s,o),m}getNormalAt(t,e,n,i){let s=Ex,o=Cx,a=Rx,l=Ix,c=Px;this.getTriangleAt(t,e,n,s,o,a),o.vsub(s,l),a.vsub(s,c),l.cross(c,i),i.normalize()}getAabbAtIndex(t,e,n){let{lowerBound:i,upperBound:s}=n,o=this.data,a=this.elementSize;i.set(t*a,e*a,o[t][e]),s.set((t+1)*a,(e+1)*a,o[t+1][e+1])}getHeightAt(t,e,n){let i=this.data,s=Sx,o=Tx,a=Ax,l=Wf;this.getIndexOfPosition(t,e,l,n);let c=l[0],h=l[1];n&&(c=Math.min(i.length-2,Math.max(0,c)),h=Math.min(i[0].length-2,Math.max(0,h)));let u=this.getTriangleAt(t,e,n,s,o,a);Lx(t,e,s.x,s.y,o.x,o.y,a.x,a.y,qf);let d=qf;return u?i[c+1][h+1]*d.x+i[c][h+1]*d.y+i[c+1][h]*d.z:i[c][h]*d.x+i[c+1][h]*d.y+i[c][h+1]*d.z}getCacheConvexTrianglePillarKey(t,e,n){return`${t}_${e}_${n?1:0}`}getCachedConvexTrianglePillar(t,e,n){return this._cachedPillars[this.getCacheConvexTrianglePillarKey(t,e,n)]}setCachedConvexTrianglePillar(t,e,n,i,s){this._cachedPillars[this.getCacheConvexTrianglePillarKey(t,e,n)]={convex:i,offset:s}}clearCachedConvexTrianglePillar(t,e,n){delete this._cachedPillars[this.getCacheConvexTrianglePillarKey(t,e,n)]}getTriangle(t,e,n,i,s,o){let a=this.data,l=this.elementSize;n?(i.set((t+1)*l,(e+1)*l,a[t+1][e+1]),s.set(t*l,(e+1)*l,a[t][e+1]),o.set((t+1)*l,e*l,a[t+1][e])):(i.set(t*l,e*l,a[t][e]),s.set((t+1)*l,e*l,a[t+1][e]),o.set(t*l,(e+1)*l,a[t][e+1]))}getConvexTrianglePillar(t,e,n){let i=this.pillarConvex,s=this.pillarOffset;if(this.cacheEnabled){let u=this.getCachedConvexTrianglePillar(t,e,n);if(u){this.pillarConvex=u.convex,this.pillarOffset=u.offset;return}i=new us,s=new E,this.pillarConvex=i,this.pillarOffset=s}let o=this.data,a=this.elementSize,l=i.faces;i.vertices.length=6;for(let u=0;u<6;u++)i.vertices[u]||(i.vertices[u]=new E);l.length=5;for(let u=0;u<5;u++)l[u]||(l[u]=[]);let c=i.vertices,h=(Math.min(o[t][e],o[t+1][e],o[t][e+1],o[t+1][e+1])-this.minValue)/2+this.minValue;n?(s.set((t+.75)*a,(e+.75)*a,h),c[0].set(.25*a,.25*a,o[t+1][e+1]-h),c[1].set(-.75*a,.25*a,o[t][e+1]-h),c[2].set(.25*a,-.75*a,o[t+1][e]-h),c[3].set(.25*a,.25*a,-Math.abs(h)-1),c[4].set(-.75*a,.25*a,-Math.abs(h)-1),c[5].set(.25*a,-.75*a,-Math.abs(h)-1),l[0][0]=0,l[0][1]=1,l[0][2]=2,l[1][0]=5,l[1][1]=4,l[1][2]=3,l[2][0]=2,l[2][1]=5,l[2][2]=3,l[2][3]=0,l[3][0]=3,l[3][1]=4,l[3][2]=1,l[3][3]=0,l[4][0]=1,l[4][1]=4,l[4][2]=5,l[4][3]=2):(s.set((t+.25)*a,(e+.25)*a,h),c[0].set(-.25*a,-.25*a,o[t][e]-h),c[1].set(.75*a,-.25*a,o[t+1][e]-h),c[2].set(-.25*a,.75*a,o[t][e+1]-h),c[3].set(-.25*a,-.25*a,-Math.abs(h)-1),c[4].set(.75*a,-.25*a,-Math.abs(h)-1),c[5].set(-.25*a,.75*a,-Math.abs(h)-1),l[0][0]=0,l[0][1]=1,l[0][2]=2,l[1][0]=5,l[1][1]=4,l[1][2]=3,l[2][0]=0,l[2][1]=2,l[2][2]=5,l[2][3]=3,l[3][0]=1,l[3][1]=0,l[3][2]=3,l[3][3]=4,l[4][0]=4,l[4][1]=5,l[4][2]=2,l[4][3]=1),i.computeNormals(),i.computeEdges(),i.updateBoundingSphereRadius(),this.setCachedConvexTrianglePillar(t,e,n,i,s)}calculateLocalInertia(t,e){return e===void 0&&(e=new E),e.set(0,0,0),e}volume(){return Number.MAX_VALUE}calculateWorldAABB(t,e,n,i){n.set(-Number.MAX_VALUE,-Number.MAX_VALUE,-Number.MAX_VALUE),i.set(Number.MAX_VALUE,Number.MAX_VALUE,Number.MAX_VALUE)}updateBoundingSphereRadius(){let t=this.data,e=this.elementSize;this.boundingSphereRadius=new E(t.length*e,t[0].length*e,Math.max(Math.abs(this.maxValue),Math.abs(this.minValue))).length()}setHeightsFromImage(t,e){let{x:n,z:i,y:s}=e,o=document.createElement("canvas");o.width=t.width,o.height=t.height;let a=o.getContext("2d");a.drawImage(t,0,0);let l=a.getImageData(0,0,t.width,t.height),c=this.data;c.length=0,this.elementSize=Math.abs(n)/l.width;for(let h=0;h<l.height;h++){let u=[];for(let d=0;d<l.width;d++){let f=l.data[(h*l.height+d)*4],m=l.data[(h*l.height+d)*4+1],v=l.data[(h*l.height+d)*4+2],g=(f+m+v)/4/255*i;n<0?u.push(g):u.unshift(g)}s<0?c.unshift(u):c.push(u)}this.updateMaxValue(),this.updateMinValue(),this.update()}},Wf=[],qf=new E,Sx=new E,Tx=new E,Ax=new E,Ex=new E,Cx=new E,Rx=new E,Ix=new E,Px=new E;function Lx(r,t,e,n,i,s,o,a,l){l.x=((s-a)*(r-o)+(o-i)*(t-a))/((s-a)*(e-o)+(o-i)*(n-a)),l.y=((a-n)*(r-o)+(e-o)*(t-a))/((s-a)*(e-o)+(o-i)*(n-a)),l.z=1-l.x-l.y}var P2=new E,L2=new Un;var N2=new E,D2=new Un,F2=new E,B2=new E,U2=new E,O2=new E,z2=new E,k2=new E,V2=new E,G2=new Un,H2=new E,W2=new Se,q2=new Un,lu=class{constructor(){this.equations=[]}solve(t,e){return 0}addEquation(t){t.enabled&&!t.bi.isTrigger&&!t.bj.isTrigger&&this.equations.push(t)}removeEquation(t){let e=this.equations,n=e.indexOf(t);n!==-1&&e.splice(n,1)}removeAllEquations(){this.equations.length=0}},cu=class extends lu{constructor(){super(),this.iterations=10,this.tolerance=1e-7}solve(t,e){let n=0,i=this.iterations,s=this.tolerance*this.tolerance,o=this.equations,a=o.length,l=e.bodies,c=l.length,h=t,u,d,f,m,v,g;if(a!==0)for(let b=0;b!==c;b++)l[b].updateSolveMassProperties();let x=Dx,y=Fx,w=Nx;x.length=a,y.length=a,w.length=a;for(let b=0;b!==a;b++){let A=o[b];w[b]=0,y[b]=A.computeB(h),x[b]=1/A.computeC()}if(a!==0){for(let M=0;M!==c;M++){let p=l[M],_=p.vlambda,T=p.wlambda;_.set(0,0,0),T.set(0,0,0)}for(n=0;n!==i;n++){m=0;for(let M=0;M!==a;M++){let p=o[M];u=y[M],d=x[M],g=w[M],v=p.computeGWlambda(),f=d*(u-v-p.eps*g),g+f<p.minForce?f=p.minForce-g:g+f>p.maxForce&&(f=p.maxForce-g),w[M]+=f,m+=f>0?f:-f,p.addToWlambda(f)}if(m*m<s)break}for(let M=0;M!==c;M++){let p=l[M],_=p.velocity,T=p.angularVelocity;p.vlambda.vmul(p.linearFactor,p.vlambda),_.vadd(p.vlambda,_),p.wlambda.vmul(p.angularFactor,p.wlambda),T.vadd(p.wlambda,T)}let b=o.length,A=1/h;for(;b--;)o[b].multiplier=w[b]*A}return n}},Nx=[],Dx=[],Fx=[];var X2=ne.STATIC;var hu=class{constructor(){this.objects=[],this.type=Object}release(){let t=arguments.length;for(let e=0;e!==t;e++)this.objects.push(e<0||arguments.length<=e?void 0:arguments[e]);return this}get(){return this.objects.length===0?this.constructObject():this.objects.pop()}constructObject(){throw new Error("constructObject() not implemented in this Pool subclass yet!")}resize(t){let e=this.objects;for(;e.length>t;)e.pop();for(;e.length<t;)e.push(this.constructObject());return this}},uu=class extends hu{constructor(){super(...arguments),this.type=E}constructObject(){return new E}},Be={sphereSphere:It.types.SPHERE,spherePlane:It.types.SPHERE|It.types.PLANE,boxBox:It.types.BOX|It.types.BOX,sphereBox:It.types.SPHERE|It.types.BOX,planeBox:It.types.PLANE|It.types.BOX,convexConvex:It.types.CONVEXPOLYHEDRON,sphereConvex:It.types.SPHERE|It.types.CONVEXPOLYHEDRON,planeConvex:It.types.PLANE|It.types.CONVEXPOLYHEDRON,boxConvex:It.types.BOX|It.types.CONVEXPOLYHEDRON,sphereHeightfield:It.types.SPHERE|It.types.HEIGHTFIELD,boxHeightfield:It.types.BOX|It.types.HEIGHTFIELD,convexHeightfield:It.types.CONVEXPOLYHEDRON|It.types.HEIGHTFIELD,sphereParticle:It.types.PARTICLE|It.types.SPHERE,planeParticle:It.types.PLANE|It.types.PARTICLE,boxParticle:It.types.BOX|It.types.PARTICLE,convexParticle:It.types.PARTICLE|It.types.CONVEXPOLYHEDRON,cylinderCylinder:It.types.CYLINDER,sphereCylinder:It.types.SPHERE|It.types.CYLINDER,planeCylinder:It.types.PLANE|It.types.CYLINDER,boxCylinder:It.types.BOX|It.types.CYLINDER,convexCylinder:It.types.CONVEXPOLYHEDRON|It.types.CYLINDER,heightfieldCylinder:It.types.HEIGHTFIELD|It.types.CYLINDER,particleCylinder:It.types.PARTICLE|It.types.CYLINDER,sphereTrimesh:It.types.SPHERE|It.types.TRIMESH,planeTrimesh:It.types.PLANE|It.types.TRIMESH},du=class{get[Be.sphereSphere](){return this.sphereSphere}get[Be.spherePlane](){return this.spherePlane}get[Be.boxBox](){return this.boxBox}get[Be.sphereBox](){return this.sphereBox}get[Be.planeBox](){return this.planeBox}get[Be.convexConvex](){return this.convexConvex}get[Be.sphereConvex](){return this.sphereConvex}get[Be.planeConvex](){return this.planeConvex}get[Be.boxConvex](){return this.boxConvex}get[Be.sphereHeightfield](){return this.sphereHeightfield}get[Be.boxHeightfield](){return this.boxHeightfield}get[Be.convexHeightfield](){return this.convexHeightfield}get[Be.sphereParticle](){return this.sphereParticle}get[Be.planeParticle](){return this.planeParticle}get[Be.boxParticle](){return this.boxParticle}get[Be.convexParticle](){return this.convexParticle}get[Be.cylinderCylinder](){return this.convexConvex}get[Be.sphereCylinder](){return this.sphereConvex}get[Be.planeCylinder](){return this.planeConvex}get[Be.boxCylinder](){return this.boxConvex}get[Be.convexCylinder](){return this.convexConvex}get[Be.heightfieldCylinder](){return this.heightfieldCylinder}get[Be.particleCylinder](){return this.particleCylinder}get[Be.sphereTrimesh](){return this.sphereTrimesh}get[Be.planeTrimesh](){return this.planeTrimesh}constructor(t){this.contactPointPool=[],this.frictionEquationPool=[],this.result=[],this.frictionResult=[],this.v3pool=new uu,this.world=t,this.currentContactMaterial=t.defaultContactMaterial,this.enableFrictionReduction=!1}createContactEquation(t,e,n,i,s,o){let a;this.contactPointPool.length?(a=this.contactPointPool.pop(),a.bi=t,a.bj=e):a=new ou(t,e),a.enabled=t.collisionResponse&&e.collisionResponse&&n.collisionResponse&&i.collisionResponse;let l=this.currentContactMaterial;a.restitution=l.restitution,a.setSpookParams(l.contactEquationStiffness,l.contactEquationRelaxation,this.world.dt);let c=n.material||t.material,h=i.material||e.material;return c&&h&&c.restitution>=0&&h.restitution>=0&&(a.restitution=c.restitution*h.restitution),a.si=s||n,a.sj=o||i,a}createFrictionEquationsFromContact(t,e){let n=t.bi,i=t.bj,s=t.si,o=t.sj,a=this.world,l=this.currentContactMaterial,c=l.friction,h=s.material||n.material,u=o.material||i.material;if(h&&u&&h.friction>=0&&u.friction>=0&&(c=h.friction*u.friction),c>0){let d=c*(a.frictionGravity||a.gravity).length(),f=n.invMass+i.invMass;f>0&&(f=1/f);let m=this.frictionEquationPool,v=m.length?m.pop():new hl(n,i,d*f),g=m.length?m.pop():new hl(n,i,d*f);return v.bi=g.bi=n,v.bj=g.bj=i,v.minForce=g.minForce=-d*f,v.maxForce=g.maxForce=d*f,v.ri.copy(t.ri),v.rj.copy(t.rj),g.ri.copy(t.ri),g.rj.copy(t.rj),t.ni.tangents(v.t,g.t),v.setSpookParams(l.frictionEquationStiffness,l.frictionEquationRelaxation,a.dt),g.setSpookParams(l.frictionEquationStiffness,l.frictionEquationRelaxation,a.dt),v.enabled=g.enabled=t.enabled,e.push(v,g),!0}return!1}createFrictionFromAverage(t){let e=this.result[this.result.length-1];if(!this.createFrictionEquationsFromContact(e,this.frictionResult)||t===1)return;let n=this.frictionResult[this.frictionResult.length-2],i=this.frictionResult[this.frictionResult.length-1];zs.setZero(),br.setZero(),wr.setZero();let s=e.bi;e.bj;for(let a=0;a!==t;a++)e=this.result[this.result.length-1-a],e.bi!==s?(zs.vadd(e.ni,zs),br.vadd(e.ri,br),wr.vadd(e.rj,wr)):(zs.vsub(e.ni,zs),br.vadd(e.rj,br),wr.vadd(e.ri,wr));let o=1/t;br.scale(o,n.ri),wr.scale(o,n.rj),i.ri.copy(n.ri),i.rj.copy(n.rj),zs.normalize(),zs.tangents(n.t,i.t)}getContacts(t,e,n,i,s,o,a){this.contactPointPool=s,this.frictionEquationPool=a,this.result=i,this.frictionResult=o;let l=Ox,c=zx,h=Bx,u=Ux;for(let d=0,f=t.length;d!==f;d++){let m=t[d],v=e[d],g=null;m.material&&v.material&&(g=n.getContactMaterial(m.material,v.material)||null);let x=m.type&ne.KINEMATIC&&v.type&ne.STATIC||m.type&ne.STATIC&&v.type&ne.KINEMATIC||m.type&ne.KINEMATIC&&v.type&ne.KINEMATIC;for(let y=0;y<m.shapes.length;y++){m.quaternion.mult(m.shapeOrientations[y],l),m.quaternion.vmult(m.shapeOffsets[y],h),h.vadd(m.position,h);let w=m.shapes[y];for(let b=0;b<v.shapes.length;b++){v.quaternion.mult(v.shapeOrientations[b],c),v.quaternion.vmult(v.shapeOffsets[b],u),u.vadd(v.position,u);let A=v.shapes[b];if(!(w.collisionFilterMask&A.collisionFilterGroup&&A.collisionFilterMask&w.collisionFilterGroup)||h.distanceTo(u)>w.boundingSphereRadius+A.boundingSphereRadius)continue;let M=null;w.material&&A.material&&(M=n.getContactMaterial(w.material,A.material)||null),this.currentContactMaterial=M||g||n.defaultContactMaterial;let p=w.type|A.type,_=this[p];if(_){let T=!1;w.type<A.type?T=_.call(this,w,A,h,u,l,c,m,v,w,A,x):T=_.call(this,A,w,u,h,c,l,v,m,w,A,x),T&&x&&(n.shapeOverlapKeeper.set(w.id,A.id),n.bodyOverlapKeeper.set(m.id,v.id))}}}}}sphereSphere(t,e,n,i,s,o,a,l,c,h,u){if(u)return n.distanceSquared(i)<(t.radius+e.radius)**2;let d=this.createContactEquation(a,l,t,e,c,h);i.vsub(n,d.ni),d.ni.normalize(),d.ri.copy(d.ni),d.rj.copy(d.ni),d.ri.scale(t.radius,d.ri),d.rj.scale(-e.radius,d.rj),d.ri.vadd(n,d.ri),d.ri.vsub(a.position,d.ri),d.rj.vadd(i,d.rj),d.rj.vsub(l.position,d.rj),this.result.push(d),this.createFrictionEquationsFromContact(d,this.frictionResult)}spherePlane(t,e,n,i,s,o,a,l,c,h,u){let d=this.createContactEquation(a,l,t,e,c,h);if(d.ni.set(0,0,1),o.vmult(d.ni,d.ni),d.ni.negate(d.ni),d.ni.normalize(),d.ni.scale(t.radius,d.ri),n.vsub(i,rl),d.ni.scale(d.ni.dot(rl),Xf),rl.vsub(Xf,d.rj),-rl.dot(d.ni)<=t.radius){if(u)return!0;let f=d.ri,m=d.rj;f.vadd(n,f),f.vsub(a.position,f),m.vadd(i,m),m.vsub(l.position,m),this.result.push(d),this.createFrictionEquationsFromContact(d,this.frictionResult)}}boxBox(t,e,n,i,s,o,a,l,c,h,u){return t.convexPolyhedronRepresentation.material=t.material,e.convexPolyhedronRepresentation.material=e.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,e.convexPolyhedronRepresentation.collisionResponse=e.collisionResponse,this.convexConvex(t.convexPolyhedronRepresentation,e.convexPolyhedronRepresentation,n,i,s,o,a,l,t,e,u)}sphereBox(t,e,n,i,s,o,a,l,c,h,u){let d=this.v3pool,f=uv;n.vsub(i,ol),e.getSideNormals(f,o);let m=t.radius,v=!1,g=fv,x=pv,y=mv,w=null,b=0,A=0,M=0,p=null;for(let F=0,z=f.length;F!==z&&v===!1;F++){let W=lv;W.copy(f[F]);let V=W.length();W.normalize();let $=ol.dot(W);if($<V+m&&$>0){let st=cv,et=hv;st.copy(f[(F+1)%3]),et.copy(f[(F+2)%3]);let zt=st.length(),K=et.length();st.normalize(),et.normalize();let pt=ol.dot(st),Et=ol.dot(et);if(pt<zt&&pt>-zt&&Et<K&&Et>-K){let Ot=Math.abs($-V-m);if((p===null||Ot<p)&&(p=Ot,A=pt,M=Et,w=V,g.copy(W),x.copy(st),y.copy(et),b++,u))return!0}}}if(b){v=!0;let F=this.createContactEquation(a,l,t,e,c,h);g.scale(-m,F.ri),F.ni.copy(g),F.ni.negate(F.ni),g.scale(w,g),x.scale(A,x),g.vadd(x,g),y.scale(M,y),g.vadd(y,F.rj),F.ri.vadd(n,F.ri),F.ri.vsub(a.position,F.ri),F.rj.vadd(i,F.rj),F.rj.vsub(l.position,F.rj),this.result.push(F),this.createFrictionEquationsFromContact(F,this.frictionResult)}let _=d.get(),T=dv;for(let F=0;F!==2&&!v;F++)for(let z=0;z!==2&&!v;z++)for(let W=0;W!==2&&!v;W++)if(_.set(0,0,0),F?_.vadd(f[0],_):_.vsub(f[0],_),z?_.vadd(f[1],_):_.vsub(f[1],_),W?_.vadd(f[2],_):_.vsub(f[2],_),i.vadd(_,T),T.vsub(n,T),T.lengthSquared()<m*m){if(u)return!0;v=!0;let V=this.createContactEquation(a,l,t,e,c,h);V.ri.copy(T),V.ri.normalize(),V.ni.copy(V.ri),V.ri.scale(m,V.ri),V.rj.copy(_),V.ri.vadd(n,V.ri),V.ri.vsub(a.position,V.ri),V.rj.vadd(i,V.rj),V.rj.vsub(l.position,V.rj),this.result.push(V),this.createFrictionEquationsFromContact(V,this.frictionResult)}d.release(_),_=null;let S=d.get(),P=d.get(),L=d.get(),C=d.get(),N=d.get(),D=f.length;for(let F=0;F!==D&&!v;F++)for(let z=0;z!==D&&!v;z++)if(F%3!==z%3){f[z].cross(f[F],S),S.normalize(),f[F].vadd(f[z],P),L.copy(n),L.vsub(P,L),L.vsub(i,L);let W=L.dot(S);S.scale(W,C);let V=0;for(;V===F%3||V===z%3;)V++;N.copy(n),N.vsub(C,N),N.vsub(P,N),N.vsub(i,N);let $=Math.abs(W),st=N.length();if($<f[V].length()&&st<m){if(u)return!0;v=!0;let et=this.createContactEquation(a,l,t,e,c,h);P.vadd(C,et.rj),et.rj.copy(et.rj),N.negate(et.ni),et.ni.normalize(),et.ri.copy(et.rj),et.ri.vadd(i,et.ri),et.ri.vsub(n,et.ri),et.ri.normalize(),et.ri.scale(m,et.ri),et.ri.vadd(n,et.ri),et.ri.vsub(a.position,et.ri),et.rj.vadd(i,et.rj),et.rj.vsub(l.position,et.rj),this.result.push(et),this.createFrictionEquationsFromContact(et,this.frictionResult)}}d.release(S,P,L,C,N)}planeBox(t,e,n,i,s,o,a,l,c,h,u){return e.convexPolyhedronRepresentation.material=e.material,e.convexPolyhedronRepresentation.collisionResponse=e.collisionResponse,e.convexPolyhedronRepresentation.id=e.id,this.planeConvex(t,e.convexPolyhedronRepresentation,n,i,s,o,a,l,t,e,u)}convexConvex(t,e,n,i,s,o,a,l,c,h,u,d,f){let m=Iv;if(!(n.distanceTo(i)>t.boundingSphereRadius+e.boundingSphereRadius)&&t.findSeparatingAxis(e,n,s,i,o,m,d,f)){let v=[],g=Pv;t.clipAgainstHull(n,s,e,i,o,m,-100,100,v);let x=0;for(let y=0;y!==v.length;y++){if(u)return!0;let w=this.createContactEquation(a,l,t,e,c,h),b=w.ri,A=w.rj;m.negate(w.ni),v[y].normal.negate(g),g.scale(v[y].depth,g),v[y].point.vadd(g,b),A.copy(v[y].point),b.vsub(n,b),A.vsub(i,A),b.vadd(n,b),b.vsub(a.position,b),A.vadd(i,A),A.vsub(l.position,A),this.result.push(w),x++,this.enableFrictionReduction||this.createFrictionEquationsFromContact(w,this.frictionResult)}this.enableFrictionReduction&&x&&this.createFrictionFromAverage(x)}}sphereConvex(t,e,n,i,s,o,a,l,c,h,u){let d=this.v3pool;n.vsub(i,gv);let f=e.faceNormals,m=e.faces,v=e.vertices,g=t.radius,x=!1;for(let y=0;y!==v.length;y++){let w=v[y],b=_v;o.vmult(w,b),i.vadd(b,b);let A=yv;if(b.vsub(n,A),A.lengthSquared()<g*g){if(u)return!0;x=!0;let M=this.createContactEquation(a,l,t,e,c,h);M.ri.copy(A),M.ri.normalize(),M.ni.copy(M.ri),M.ri.scale(g,M.ri),b.vsub(i,M.rj),M.ri.vadd(n,M.ri),M.ri.vsub(a.position,M.ri),M.rj.vadd(i,M.rj),M.rj.vsub(l.position,M.rj),this.result.push(M),this.createFrictionEquationsFromContact(M,this.frictionResult);return}}for(let y=0,w=m.length;y!==w&&x===!1;y++){let b=f[y],A=m[y],M=bv;o.vmult(b,M);let p=wv;o.vmult(v[A[0]],p),p.vadd(i,p);let _=Mv;M.scale(-g,_),n.vadd(_,_);let T=Sv;_.vsub(p,T);let S=T.dot(M),P=Tv;if(n.vsub(p,P),S<0&&P.dot(M)>0){let L=[];for(let C=0,N=A.length;C!==N;C++){let D=d.get();o.vmult(v[A[C]],D),i.vadd(D,D),L.push(D)}if(av(L,M,n)){if(u)return!0;x=!0;let C=this.createContactEquation(a,l,t,e,c,h);M.scale(-g,C.ri),M.negate(C.ni);let N=d.get();M.scale(-S,N);let D=d.get();M.scale(-g,D),n.vsub(i,C.rj),C.rj.vadd(D,C.rj),C.rj.vadd(N,C.rj),C.rj.vadd(i,C.rj),C.rj.vsub(l.position,C.rj),C.ri.vadd(n,C.ri),C.ri.vsub(a.position,C.ri),d.release(N),d.release(D),this.result.push(C),this.createFrictionEquationsFromContact(C,this.frictionResult);for(let F=0,z=L.length;F!==z;F++)d.release(L[F]);return}else for(let C=0;C!==A.length;C++){let N=d.get(),D=d.get();o.vmult(v[A[(C+1)%A.length]],N),o.vmult(v[A[(C+2)%A.length]],D),i.vadd(N,N),i.vadd(D,D);let F=xv;D.vsub(N,F);let z=vv;F.unit(z);let W=d.get(),V=d.get();n.vsub(N,V);let $=V.dot(z);z.scale($,W),W.vadd(N,W);let st=d.get();if(W.vsub(n,st),$>0&&$*$<F.lengthSquared()&&st.lengthSquared()<g*g){if(u)return!0;let et=this.createContactEquation(a,l,t,e,c,h);W.vsub(i,et.rj),W.vsub(n,et.ni),et.ni.normalize(),et.ni.scale(g,et.ri),et.rj.vadd(i,et.rj),et.rj.vsub(l.position,et.rj),et.ri.vadd(n,et.ri),et.ri.vsub(a.position,et.ri),this.result.push(et),this.createFrictionEquationsFromContact(et,this.frictionResult);for(let zt=0,K=L.length;zt!==K;zt++)d.release(L[zt]);d.release(N),d.release(D),d.release(W),d.release(st),d.release(V);return}d.release(N),d.release(D),d.release(W),d.release(st),d.release(V)}for(let C=0,N=L.length;C!==N;C++)d.release(L[C])}}}planeConvex(t,e,n,i,s,o,a,l,c,h,u){let d=Av,f=Ev;f.set(0,0,1),s.vmult(f,f);let m=0,v=Cv;for(let g=0;g!==e.vertices.length;g++)if(d.copy(e.vertices[g]),o.vmult(d,d),i.vadd(d,d),d.vsub(n,v),f.dot(v)<=0){if(u)return!0;let y=this.createContactEquation(a,l,t,e,c,h),w=Rv;f.scale(f.dot(v),w),d.vsub(w,w),w.vsub(n,y.ri),y.ni.copy(f),d.vsub(i,y.rj),y.ri.vadd(n,y.ri),y.ri.vsub(a.position,y.ri),y.rj.vadd(i,y.rj),y.rj.vsub(l.position,y.rj),this.result.push(y),m++,this.enableFrictionReduction||this.createFrictionEquationsFromContact(y,this.frictionResult)}this.enableFrictionReduction&&m&&this.createFrictionFromAverage(m)}boxConvex(t,e,n,i,s,o,a,l,c,h,u){return t.convexPolyhedronRepresentation.material=t.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,this.convexConvex(t.convexPolyhedronRepresentation,e,n,i,s,o,a,l,t,e,u)}sphereHeightfield(t,e,n,i,s,o,a,l,c,h,u){let d=e.data,f=t.radius,m=e.elementSize,v=Hv,g=Gv;Se.pointToLocalFrame(i,o,n,g);let x=Math.floor((g.x-f)/m)-1,y=Math.ceil((g.x+f)/m)+1,w=Math.floor((g.y-f)/m)-1,b=Math.ceil((g.y+f)/m)+1;if(y<0||b<0||x>d.length||w>d[0].length)return;x<0&&(x=0),y<0&&(y=0),w<0&&(w=0),b<0&&(b=0),x>=d.length&&(x=d.length-1),y>=d.length&&(y=d.length-1),b>=d[0].length&&(b=d[0].length-1),w>=d[0].length&&(w=d[0].length-1);let A=[];e.getRectMinMax(x,w,y,b,A);let M=A[0],p=A[1];if(g.z-f>p||g.z+f<M)return;let _=this.result;for(let T=x;T<y;T++)for(let S=w;S<b;S++){let P=_.length,L=!1;if(e.getConvexTrianglePillar(T,S,!1),Se.pointToWorldFrame(i,o,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(L=this.sphereConvex(t,e.pillarConvex,n,v,s,o,a,l,t,e,u)),u&&L||(e.getConvexTrianglePillar(T,S,!0),Se.pointToWorldFrame(i,o,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(L=this.sphereConvex(t,e.pillarConvex,n,v,s,o,a,l,t,e,u)),u&&L))return!0;if(_.length-P>2)return}}boxHeightfield(t,e,n,i,s,o,a,l,c,h,u){return t.convexPolyhedronRepresentation.material=t.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,this.convexHeightfield(t.convexPolyhedronRepresentation,e,n,i,s,o,a,l,t,e,u)}convexHeightfield(t,e,n,i,s,o,a,l,c,h,u){let d=e.data,f=e.elementSize,m=t.boundingSphereRadius,v=kv,g=Vv,x=zv;Se.pointToLocalFrame(i,o,n,x);let y=Math.floor((x.x-m)/f)-1,w=Math.ceil((x.x+m)/f)+1,b=Math.floor((x.y-m)/f)-1,A=Math.ceil((x.y+m)/f)+1;if(w<0||A<0||y>d.length||b>d[0].length)return;y<0&&(y=0),w<0&&(w=0),b<0&&(b=0),A<0&&(A=0),y>=d.length&&(y=d.length-1),w>=d.length&&(w=d.length-1),A>=d[0].length&&(A=d[0].length-1),b>=d[0].length&&(b=d[0].length-1);let M=[];e.getRectMinMax(y,b,w,A,M);let p=M[0],_=M[1];if(!(x.z-m>_||x.z+m<p))for(let T=y;T<w;T++)for(let S=b;S<A;S++){let P=!1;if(e.getConvexTrianglePillar(T,S,!1),Se.pointToWorldFrame(i,o,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(P=this.convexConvex(t,e.pillarConvex,n,v,s,o,a,l,null,null,u,g,null)),u&&P||(e.getConvexTrianglePillar(T,S,!0),Se.pointToWorldFrame(i,o,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(P=this.convexConvex(t,e.pillarConvex,n,v,s,o,a,l,null,null,u,g,null)),u&&P))return!0}}sphereParticle(t,e,n,i,s,o,a,l,c,h,u){let d=Fv;if(d.set(0,0,1),i.vsub(n,d),d.lengthSquared()<=t.radius*t.radius){if(u)return!0;let m=this.createContactEquation(l,a,e,t,c,h);d.normalize(),m.rj.copy(d),m.rj.scale(t.radius,m.rj),m.ni.copy(d),m.ni.negate(m.ni),m.ri.set(0,0,0),this.result.push(m),this.createFrictionEquationsFromContact(m,this.frictionResult)}}planeParticle(t,e,n,i,s,o,a,l,c,h,u){let d=Lv;d.set(0,0,1),a.quaternion.vmult(d,d);let f=Nv;if(i.vsub(a.position,f),d.dot(f)<=0){if(u)return!0;let v=this.createContactEquation(l,a,e,t,c,h);v.ni.copy(d),v.ni.negate(v.ni),v.ri.set(0,0,0);let g=Dv;d.scale(d.dot(i),g),i.vsub(g,g),v.rj.copy(g),this.result.push(v),this.createFrictionEquationsFromContact(v,this.frictionResult)}}boxParticle(t,e,n,i,s,o,a,l,c,h,u){return t.convexPolyhedronRepresentation.material=t.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,this.convexParticle(t.convexPolyhedronRepresentation,e,n,i,s,o,a,l,t,e,u)}convexParticle(t,e,n,i,s,o,a,l,c,h,u){let d=-1,f=Uv,m=Ov,v=null,g=Bv;if(g.copy(i),g.vsub(n,g),s.conjugate(Yf),Yf.vmult(g,g),t.pointIsInside(g)){t.worldVerticesNeedsUpdate&&t.computeWorldVertices(n,s),t.worldFaceNormalsNeedsUpdate&&t.computeWorldFaceNormals(s);for(let x=0,y=t.faces.length;x!==y;x++){let w=[t.worldVertices[t.faces[x][0]]],b=t.worldFaceNormals[x];i.vsub(w[0],$f);let A=-b.dot($f);if(v===null||Math.abs(A)<Math.abs(v)){if(u)return!0;v=A,d=x,f.copy(b)}}if(d!==-1){let x=this.createContactEquation(l,a,e,t,c,h);f.scale(v,m),m.vadd(i,m),m.vsub(n,m),x.rj.copy(m),f.negate(x.ni),x.ri.set(0,0,0);let y=x.ri,w=x.rj;y.vadd(i,y),y.vsub(l.position,y),w.vadd(n,w),w.vsub(a.position,w),this.result.push(x),this.createFrictionEquationsFromContact(x,this.frictionResult)}else console.warn("Point found inside convex, but did not find penetrating face!")}}heightfieldCylinder(t,e,n,i,s,o,a,l,c,h,u){return this.convexHeightfield(e,t,i,n,o,s,l,a,c,h,u)}particleCylinder(t,e,n,i,s,o,a,l,c,h,u){return this.convexParticle(e,t,i,n,o,s,l,a,c,h,u)}sphereTrimesh(t,e,n,i,s,o,a,l,c,h,u){let d=Yx,f=$x,m=Zx,v=Kx,g=jx,x=Jx,y=nv,w=Xx,b=Wx,A=iv;Se.pointToLocalFrame(i,o,n,g);let M=t.radius;y.lowerBound.set(g.x-M,g.y-M,g.z-M),y.upperBound.set(g.x+M,g.y+M,g.z+M),e.getTrianglesInAABB(y,A);let p=qx,_=t.radius*t.radius;for(let C=0;C<A.length;C++)for(let N=0;N<3;N++)if(e.getVertex(e.indices[A[C]*3+N],p),p.vsub(g,b),b.lengthSquared()<=_){if(w.copy(p),Se.pointToWorldFrame(i,o,w,p),p.vsub(n,b),u)return!0;let D=this.createContactEquation(a,l,t,e,c,h);D.ni.copy(b),D.ni.normalize(),D.ri.copy(D.ni),D.ri.scale(t.radius,D.ri),D.ri.vadd(n,D.ri),D.ri.vsub(a.position,D.ri),D.rj.copy(p),D.rj.vsub(l.position,D.rj),this.result.push(D),this.createFrictionEquationsFromContact(D,this.frictionResult)}for(let C=0;C<A.length;C++)for(let N=0;N<3;N++){e.getVertex(e.indices[A[C]*3+N],d),e.getVertex(e.indices[A[C]*3+(N+1)%3],f),f.vsub(d,m),g.vsub(f,x);let D=x.dot(m);g.vsub(d,x);let F=x.dot(m);if(F>0&&D<0&&(g.vsub(d,x),v.copy(m),v.normalize(),F=x.dot(v),v.scale(F,x),x.vadd(d,x),x.distanceTo(g)<t.radius)){if(u)return!0;let W=this.createContactEquation(a,l,t,e,c,h);x.vsub(g,W.ni),W.ni.normalize(),W.ni.scale(t.radius,W.ri),W.ri.vadd(n,W.ri),W.ri.vsub(a.position,W.ri),Se.pointToWorldFrame(i,o,x,x),x.vsub(l.position,W.rj),Se.vectorToWorldFrame(o,W.ni,W.ni),Se.vectorToWorldFrame(o,W.ri,W.ri),this.result.push(W),this.createFrictionEquationsFromContact(W,this.frictionResult)}}let T=Qx,S=tv,P=ev,L=Hx;for(let C=0,N=A.length;C!==N;C++){e.getTriangleVertices(A[C],T,S,P),e.getNormal(A[C],L),g.vsub(T,x);let D=x.dot(L);if(L.scale(D,x),g.vsub(x,x),D=x.distanceTo(g),Zn.pointInTriangle(x,T,S,P)&&D<t.radius){if(u)return!0;let F=this.createContactEquation(a,l,t,e,c,h);x.vsub(g,F.ni),F.ni.normalize(),F.ni.scale(t.radius,F.ri),F.ri.vadd(n,F.ri),F.ri.vsub(a.position,F.ri),Se.pointToWorldFrame(i,o,x,x),x.vsub(l.position,F.rj),Se.vectorToWorldFrame(o,F.ni,F.ni),Se.vectorToWorldFrame(o,F.ri,F.ri),this.result.push(F),this.createFrictionEquationsFromContact(F,this.frictionResult)}}A.length=0}planeTrimesh(t,e,n,i,s,o,a,l,c,h,u){let d=new E,f=kx;f.set(0,0,1),s.vmult(f,f);for(let m=0;m<e.vertices.length/3;m++){e.getVertex(m,d);let v=new E;v.copy(d),Se.pointToWorldFrame(i,o,v,d);let g=Vx;if(d.vsub(n,g),f.dot(g)<=0){if(u)return!0;let y=this.createContactEquation(a,l,t,e,c,h);y.ni.copy(f);let w=Gx;f.scale(g.dot(f),w),d.vsub(w,w),y.ri.copy(w),y.ri.vsub(a.position,y.ri),y.rj.copy(d),y.rj.vsub(l.position,y.rj),this.result.push(y),this.createFrictionEquationsFromContact(y,this.frictionResult)}}}},zs=new E,br=new E,wr=new E,Bx=new E,Ux=new E,Ox=new sn,zx=new sn,kx=new E,Vx=new E,Gx=new E,Hx=new E,Wx=new E;new E;var qx=new E,Xx=new E,Yx=new E,$x=new E,Zx=new E,Kx=new E,jx=new E,Jx=new E,Qx=new E,tv=new E,ev=new E,nv=new Un,iv=[],rl=new E,Xf=new E,sv=new E,rv=new E,ov=new E;function av(r,t,e){let n=null,i=r.length;for(let s=0;s!==i;s++){let o=r[s],a=sv;r[(s+1)%i].vsub(o,a);let l=rv;a.cross(t,l);let c=ov;e.vsub(o,c);let h=l.dot(c);if(n===null||h>0&&n===!0||h<=0&&n===!1){n===null&&(n=h>0);continue}else return!1}return!0}var ol=new E,lv=new E,cv=new E,hv=new E,uv=[new E,new E,new E,new E,new E,new E],dv=new E,fv=new E,pv=new E,mv=new E,gv=new E,xv=new E,vv=new E,yv=new E,_v=new E,bv=new E,wv=new E,Mv=new E,Sv=new E,Tv=new E;new E;new E;var Av=new E,Ev=new E,Cv=new E,Rv=new E,Iv=new E,Pv=new E,Lv=new E,Nv=new E,Dv=new E,Fv=new E,Yf=new sn,Bv=new E;new E;var Uv=new E,$f=new E,Ov=new E,zv=new E,kv=new E,Vv=[0],Gv=new E,Hv=new E,gl=class{constructor(){this.current=[],this.previous=[]}getKey(t,e){if(e<t){let n=e;e=t,t=n}return t<<16|e}set(t,e){let n=this.getKey(t,e),i=this.current,s=0;for(;n>i[s];)s++;if(n!==i[s]){for(let o=i.length-1;o>=s;o--)i[o+1]=i[o];i[s]=n}}tick(){let t=this.current;this.current=this.previous,this.previous=t,this.current.length=0}getDiff(t,e){let n=this.current,i=this.previous,s=n.length,o=i.length,a=0;for(let l=0;l<s;l++){let c=!1,h=n[l];for(;h>i[a];)a++;c=h===i[a],c||Zf(t,h)}a=0;for(let l=0;l<o;l++){let c=!1,h=i[l];for(;h>n[a];)a++;c=n[a]===h,c||Zf(e,h)}}};function Zf(r,t){r.push((t&4294901760)>>16,t&65535)}var nu=(r,t)=>r<t?`${r}-${t}`:`${t}-${r}`,fu=class{constructor(){this.data={keys:[]}}get(t,e){let n=nu(t,e);return this.data[n]}set(t,e,n){let i=nu(t,e);this.get(t,e)||this.data.keys.push(i),this.data[i]=n}delete(t,e){let n=nu(t,e),i=this.data.keys.indexOf(n);i!==-1&&this.data.keys.splice(i,1),delete this.data[n]}reset(){let t=this.data,e=t.keys;for(;e.length>0;){let n=e.pop();delete t[n]}}},xl=class extends ll{constructor(t){t===void 0&&(t={}),super(),this.dt=-1,this.allowSleep=!!t.allowSleep,this.contacts=[],this.frictionEquations=[],this.quatNormalizeSkip=t.quatNormalizeSkip!==void 0?t.quatNormalizeSkip:0,this.quatNormalizeFast=t.quatNormalizeFast!==void 0?t.quatNormalizeFast:!1,this.time=0,this.stepnumber=0,this.default_dt=1/60,this.nextId=0,this.gravity=new E,t.gravity&&this.gravity.copy(t.gravity),t.frictionGravity&&(this.frictionGravity=new E,this.frictionGravity.copy(t.frictionGravity)),this.broadphase=t.broadphase!==void 0?t.broadphase:new Mo,this.bodies=[],this.hasActiveBodies=!1,this.solver=t.solver!==void 0?t.solver:new cu,this.constraints=[],this.narrowphase=new du(this),this.collisionMatrix=new al,this.collisionMatrixPrevious=new al,this.bodyOverlapKeeper=new gl,this.shapeOverlapKeeper=new gl,this.contactmaterials=[],this.contactMaterialTable=new fu,this.defaultMaterial=new dl("default"),this.defaultContactMaterial=new ul(this.defaultMaterial,this.defaultMaterial,{friction:.3,restitution:0}),this.doProfiling=!1,this.profile={solve:0,makeContactConstraints:0,broadphase:0,integrate:0,narrowphase:0},this.accumulator=0,this.subsystems=[],this.addBodyEvent={type:"addBody",body:null},this.removeBodyEvent={type:"removeBody",body:null},this.idToBodyMap={},this.broadphase.setWorld(this)}getContactMaterial(t,e){return this.contactMaterialTable.get(t.id,e.id)}collisionMatrixTick(){let t=this.collisionMatrixPrevious;this.collisionMatrixPrevious=this.collisionMatrix,this.collisionMatrix=t,this.collisionMatrix.reset(),this.bodyOverlapKeeper.tick(),this.shapeOverlapKeeper.tick()}addConstraint(t){this.constraints.push(t)}removeConstraint(t){let e=this.constraints.indexOf(t);e!==-1&&this.constraints.splice(e,1)}rayTest(t,e,n){n instanceof Vs?this.raycastClosest(t,e,{skipBackfaces:!0},n):this.raycastAll(t,e,{skipBackfaces:!0},n)}raycastAll(t,e,n,i){return n===void 0&&(n={}),n.mode=Zn.ALL,n.from=t,n.to=e,n.callback=i,iu.intersectWorld(this,n)}raycastAny(t,e,n,i){return n===void 0&&(n={}),n.mode=Zn.ANY,n.from=t,n.to=e,n.result=i,iu.intersectWorld(this,n)}raycastClosest(t,e,n,i){return n===void 0&&(n={}),n.mode=Zn.CLOSEST,n.from=t,n.to=e,n.result=i,iu.intersectWorld(this,n)}addBody(t){this.bodies.includes(t)||(t.index=this.bodies.length,this.bodies.push(t),t.world=this,t.initPosition.copy(t.position),t.initVelocity.copy(t.velocity),t.timeLastSleepy=this.time,t instanceof ne&&(t.initAngularVelocity.copy(t.angularVelocity),t.initQuaternion.copy(t.quaternion)),this.collisionMatrix.setNumObjects(this.bodies.length),this.addBodyEvent.body=t,this.idToBodyMap[t.id]=t,this.dispatchEvent(this.addBodyEvent))}removeBody(t){t.world=null;let e=this.bodies.length-1,n=this.bodies,i=n.indexOf(t);if(i!==-1){n.splice(i,1);for(let s=0;s!==n.length;s++)n[s].index=s;this.collisionMatrix.setNumObjects(e),this.removeBodyEvent.body=t,delete this.idToBodyMap[t.id],this.dispatchEvent(this.removeBodyEvent)}}getBodyById(t){return this.idToBodyMap[t]}getShapeById(t){let e=this.bodies;for(let n=0;n<e.length;n++){let i=e[n].shapes;for(let s=0;s<i.length;s++){let o=i[s];if(o.id===t)return o}}return null}addContactMaterial(t){this.contactmaterials.push(t),this.contactMaterialTable.set(t.materials[0].id,t.materials[1].id,t)}removeContactMaterial(t){let e=this.contactmaterials.indexOf(t);e!==-1&&(this.contactmaterials.splice(e,1),this.contactMaterialTable.delete(t.materials[0].id,t.materials[1].id))}fixedStep(t,e){t===void 0&&(t=1/60),e===void 0&&(e=10);let n=nn.now()/1e3;if(!this.lastCallTime)this.step(t,void 0,e);else{let i=n-this.lastCallTime;this.step(t,i,e)}this.lastCallTime=n}step(t,e,n){if(n===void 0&&(n=10),e===void 0)this.internalStep(t),this.time+=t;else{this.accumulator+=e;let i=nn.now(),s=0;for(;this.accumulator>=t&&s<n&&(this.internalStep(t),this.accumulator-=t,s++,!(nn.now()-i>t*1e3)););this.accumulator=this.accumulator%t;let o=this.accumulator/t;for(let a=0;a!==this.bodies.length;a++){let l=this.bodies[a];l.previousPosition.lerp(l.position,o,l.interpolatedPosition),l.previousQuaternion.slerp(l.quaternion,o,l.interpolatedQuaternion),l.previousQuaternion.normalize()}this.time+=e}}internalStep(t){this.dt=t;let e=this.contacts,n=$v,i=Zv,s=this.bodies.length,o=this.bodies,a=this.solver,l=this.gravity,c=this.doProfiling,h=this.profile,u=ne.DYNAMIC,d=-1/0,f=this.constraints,m=Yv;l.length();let v=l.x,g=l.y,x=l.z,y=0;for(c&&(d=nn.now()),y=0;y!==s;y++){let C=o[y];if(C.type===u){let N=C.force,D=C.mass;N.x+=D*v,N.y+=D*g,N.z+=D*x}}for(let C=0,N=this.subsystems.length;C!==N;C++)this.subsystems[C].update();c&&(d=nn.now()),n.length=0,i.length=0,this.broadphase.collisionPairs(this,n,i),c&&(h.broadphase=nn.now()-d);let w=f.length;for(y=0;y!==w;y++){let C=f[y];if(!C.collideConnected)for(let N=n.length-1;N>=0;N-=1)(C.bodyA===n[N]&&C.bodyB===i[N]||C.bodyB===n[N]&&C.bodyA===i[N])&&(n.splice(N,1),i.splice(N,1))}this.collisionMatrixTick(),c&&(d=nn.now());let b=Xv,A=e.length;for(y=0;y!==A;y++)b.push(e[y]);e.length=0;let M=this.frictionEquations.length;for(y=0;y!==M;y++)m.push(this.frictionEquations[y]);for(this.frictionEquations.length=0,this.narrowphase.getContacts(n,i,this,e,b,this.frictionEquations,m),c&&(h.narrowphase=nn.now()-d),c&&(d=nn.now()),y=0;y<this.frictionEquations.length;y++)a.addEquation(this.frictionEquations[y]);let p=e.length;for(let C=0;C!==p;C++){let N=e[C],D=N.bi,F=N.bj,z=N.si,W=N.sj,V;if(D.material&&F.material?V=this.getContactMaterial(D.material,F.material)||this.defaultContactMaterial:V=this.defaultContactMaterial,V.friction,D.material&&F.material&&(D.material.friction>=0&&F.material.friction>=0&&D.material.friction*F.material.friction,D.material.restitution>=0&&F.material.restitution>=0&&(N.restitution=D.material.restitution*F.material.restitution)),a.addEquation(N),D.allowSleep&&D.type===ne.DYNAMIC&&D.sleepState===ne.SLEEPING&&F.sleepState===ne.AWAKE&&F.type!==ne.STATIC){let $=F.velocity.lengthSquared()+F.angularVelocity.lengthSquared(),st=F.sleepSpeedLimit**2;$>=st*2&&(D.wakeUpAfterNarrowphase=!0)}if(F.allowSleep&&F.type===ne.DYNAMIC&&F.sleepState===ne.SLEEPING&&D.sleepState===ne.AWAKE&&D.type!==ne.STATIC){let $=D.velocity.lengthSquared()+D.angularVelocity.lengthSquared(),st=D.sleepSpeedLimit**2;$>=st*2&&(F.wakeUpAfterNarrowphase=!0)}this.collisionMatrix.set(D,F,!0),this.collisionMatrixPrevious.get(D,F)||(_o.body=F,_o.contact=N,D.dispatchEvent(_o),_o.body=D,F.dispatchEvent(_o)),this.bodyOverlapKeeper.set(D.id,F.id),this.shapeOverlapKeeper.set(z.id,W.id)}for(this.emitContactEvents(),c&&(h.makeContactConstraints=nn.now()-d,d=nn.now()),y=0;y!==s;y++){let C=o[y];C.wakeUpAfterNarrowphase&&(C.wakeUp(),C.wakeUpAfterNarrowphase=!1)}for(w=f.length,y=0;y!==w;y++){let C=f[y];C.update();for(let N=0,D=C.equations.length;N!==D;N++){let F=C.equations[N];a.addEquation(F)}}a.solve(t,this),c&&(h.solve=nn.now()-d),a.removeAllEquations();let _=Math.pow;for(y=0;y!==s;y++){let C=o[y];if(C.type&u){let N=_(1-C.linearDamping,t),D=C.velocity;D.scale(N,D);let F=C.angularVelocity;if(F){let z=_(1-C.angularDamping,t);F.scale(z,F)}}}this.dispatchEvent(qv),c&&(d=nn.now());let S=this.stepnumber%(this.quatNormalizeSkip+1)===0,P=this.quatNormalizeFast;for(y=0;y!==s;y++)o[y].integrate(t,S,P);this.clearForces(),this.broadphase.dirty=!0,c&&(h.integrate=nn.now()-d),this.stepnumber+=1,this.dispatchEvent(Wv);let L=!0;if(this.allowSleep)for(L=!1,y=0;y!==s;y++){let C=o[y];C.sleepTick(this.time),C.sleepState!==ne.SLEEPING&&(L=!0)}this.hasActiveBodies=L}emitContactEvents(){let t=this.hasAnyEventListener("beginContact"),e=this.hasAnyEventListener("endContact");if((t||e)&&this.bodyOverlapKeeper.getDiff(zi,ki),t){for(let s=0,o=zi.length;s<o;s+=2)bo.bodyA=this.getBodyById(zi[s]),bo.bodyB=this.getBodyById(zi[s+1]),this.dispatchEvent(bo);bo.bodyA=bo.bodyB=null}if(e){for(let s=0,o=ki.length;s<o;s+=2)wo.bodyA=this.getBodyById(ki[s]),wo.bodyB=this.getBodyById(ki[s+1]),this.dispatchEvent(wo);wo.bodyA=wo.bodyB=null}zi.length=ki.length=0;let n=this.hasAnyEventListener("beginShapeContact"),i=this.hasAnyEventListener("endShapeContact");if((n||i)&&this.shapeOverlapKeeper.getDiff(zi,ki),n){for(let s=0,o=zi.length;s<o;s+=2){let a=this.getShapeById(zi[s]),l=this.getShapeById(zi[s+1]);Vi.shapeA=a,Vi.shapeB=l,a&&(Vi.bodyA=a.body),l&&(Vi.bodyB=l.body),this.dispatchEvent(Vi)}Vi.bodyA=Vi.bodyB=Vi.shapeA=Vi.shapeB=null}if(i){for(let s=0,o=ki.length;s<o;s+=2){let a=this.getShapeById(ki[s]),l=this.getShapeById(ki[s+1]);Gi.shapeA=a,Gi.shapeB=l,a&&(Gi.bodyA=a.body),l&&(Gi.bodyB=l.body),this.dispatchEvent(Gi)}Gi.bodyA=Gi.bodyB=Gi.shapeA=Gi.shapeB=null}}clearForces(){let t=this.bodies,e=t.length;for(let n=0;n!==e;n++){let i=t[n];i.force,i.torque,i.force.set(0,0,0),i.torque.set(0,0,0)}}};new Un;var iu=new Zn,nn=globalThis.performance||{};if(!nn.now){let r=Date.now();nn.timing&&nn.timing.navigationStart&&(r=nn.timing.navigationStart),nn.now=()=>Date.now()-r}new E;var Wv={type:"postStep"},qv={type:"preStep"},_o={type:ne.COLLIDE_EVENT_NAME,body:null,contact:null},Xv=[],Yv=[],$v=[],Zv=[],zi=[],ki=[],bo={type:"beginContact",bodyA:null,bodyB:null},wo={type:"endContact",bodyA:null,bodyB:null},Vi={type:"beginShapeContact",bodyA:null,bodyB:null,shapeA:null,shapeB:null},Gi={type:"endShapeContact",bodyA:null,bodyB:null,shapeA:null,shapeB:null};var Hi=1/60,jv={cone:{h:.7,m:4},crate:{h:1,m:24},barrel:{h:1,m:18}},vl=class{constructor(t={}){let e=this.world=new xl({gravity:new E(0,-13,0)});e.broadphase=new Mo,e.allowSleep=!0,e.defaultContactMaterial.friction=.25,e.defaultContactMaterial.restitution=.12,this.solidGroup(),this.loose=[],t.loose!==!1&&_r.forEach(n=>this.addLoose(n)),this.car=this.makeCar(),this.input={throttle:0,brake:0,steer:0},this.steer=0,this.time=0,this.acc=0,this.flip=0,this.air=0,this.events=[],this.body.addEventListener("collide",n=>{let i=Math.abs(n.contact.getImpactVelocityAlongNormal());i>2.5&&this.events.push({t:"hit",v:i})})}static(t,e,n,i,s){let o=new ne({mass:0,shape:t,position:new E(e,n,i)});return s&&o.quaternion.copy(s),this.world.addBody(o),o}solidGroup(){let t=f=>new sn().setFromAxisAngle(new E(0,1,0),f);this.static(new ai(new E(400,5,400)),0,-5,0);for(let f of wi)this.static(new ai(new E(f.w/2,f.h/2,f.d/2)),f.x,(f.y||0)+f.h/2,f.z,t(f.yaw||0));for(let[f,m,v,g]of xr)this.static(new ai(new E(Math.abs(v-f)/2+.3,.45,Math.abs(g-m)/2+.3)),(f+v)/2,.45,(m+g)/2);for(let f of Bs){let m=f.w/2,v=f.l/2,g=f.h,x=[[-m,0,-v],[m,0,-v],[m,0,v],[-m,0,v],[-m,g,v],[m,g,v]].map(y=>new E(...y));this.static(new us({vertices:x,faces:[[0,1,2,3],[3,2,5,4],[1,0,4,5],[0,3,4],[1,5,2]]}),f.x,0,f.z,t(f.yaw))}let e=2,n=Math.round(($t.x1-$t.x0)/e),i=Math.round(($t.z1-$t.z0)/e),s=[];for(let f=0;f<=n;f++){let m=[];for(let v=0;v<=i;v++)m.push(un($t.x0+f*e,$t.z1-v*e)-.02);s.push(m)}let o=new ne({mass:0,shape:new ml(s,{elementSize:e})});o.position.set($t.x0,0,$t.z1),o.quaternion.setFromEuler(-Math.PI/2,0,0),this.world.addBody(o);let{x0:a,x1:l,z0:c,z1:h}=Rf,u=l-a,d=h-c;[[a-1,0,1,d],[l+1,0,1,d],[0,c-1,u,1],[0,h+1,u,1]].forEach(f=>this.static(new ai(new E(f[2]/2+1,12,f[3]/2+1)),f[0],12,f[1]))}addLoose(t){let e=jv[t.k],n=t.k==="crate"?new ai(new E(.5,.5,.5)):new pl(t.k==="cone"?.08:.32,t.k==="cone"?.24:.32,e.h,8),i=new ne({mass:e.m,shape:n,position:new E(t.x,e.h/2+.01,t.z),angularDamping:.35,linearDamping:.12,sleepSpeedLimit:.3,sleepTimeLimit:.4});i.home={x:t.x,y:e.h/2+.01,z:t.z},i.kind=t.k,i.allowSleep=!0,this.world.addBody(i),i.sleep(),this.loose.push(i)}makeCar(){let t=this.body=new ne({mass:1100,angularDamping:.32,linearDamping:.02,allowSleep:!1});t.addShape(new ai(new E(.92,.29,1.96)),new E(0,.51,0)),t.addShape(new ai(new E(.74,.32,1.1)),new E(0,1.05,-.35));let e=new fl({chassisBody:t,indexRightAxis:0,indexUpAxis:1,indexForwardAxis:2}),n={radius:.43,directionLocal:new E(0,-1,0),axleLocal:new E(-1,0,0),suspensionStiffness:42,suspensionRestLength:.42,maxSuspensionTravel:.36,dampingRelaxation:3.2,dampingCompression:4.2,maxSuspensionForce:6e4,frictionSlip:2.6,rollInfluence:.12,useCustomSlidingRotationalSpeed:!0,customSlidingRotationalSpeed:-30};for(let[i,s]of[[.83,1.3],[-.83,1.3],[.83,-1.28],[-.83,-1.28]])e.addWheel({...n,chassisConnectionPointLocal:new E(i,.3,s)});return e.addToWorld(this.world),e}place(t,e,n){let i=this.body;i.position.set(t,un(t,e)+.85,e),i.quaternion.setFromAxisAngle(new E(0,1,0),n),i.velocity.setZero(),i.angularVelocity.setZero(),i.interpolatedPosition.copy(i.position),i.interpolatedQuaternion.copy(i.quaternion),this.steer=0,this.flip=0,this.air=0}resetLoose(){for(let t of this.loose)t.position.set(t.home.x,t.home.y,t.home.z),t.quaternion.set(0,0,0,1),t.velocity.setZero(),t.angularVelocity.setZero(),t.sleep()}get forward(){return this.body.quaternion.vmult(new E(0,0,1))}get up(){return this.body.quaternion.vmult(new E(0,1,0))}state(){let t=this.body,e=this.forward,n=this.up;return{x:t.position.x,y:t.position.y,z:t.position.z,yaw:Math.atan2(e.x,e.z),speed:t.velocity.x*e.x+t.velocity.y*e.y+t.velocity.z*e.z,upright:n.y>.5,grounded:this.grounded}}get grounded(){return this.car.wheelInfos.reduce((t,e)=>t+(e.isInContact?1:0),0)}tick(){let{throttle:t,brake:e,steer:n}=this.input,i=this.body,s=this.car,o=this.state(),a=o.speed,l=23,c=.56/(1+Math.max(0,Math.abs(a)-4)*.105);this.steer+=(n*c-this.steer)*.16,s.setSteeringValue(this.steer,0),s.setSteeringValue(this.steer,1);let h=0,u=0;t>0&&(a<-.6?u=60:h=t*6400*Math.max(0,1-Math.pow(Math.max(0,a)/l,2))),e>0&&(a>.8?u=85*e:h=-4200*e*Math.max(0,1-Math.pow(Math.abs(Math.min(0,a))/8,2))),!t&&!e&&(u=Math.abs(a)<1.2?30:5);for(let f=0;f<4;f++)s.applyEngineForce(f<2?-h*.4:-h*.6,f),s.setBrake(u,f);let d=this.grounded;if(d===0){if(this.air===0&&a>8&&Bs.some(f=>Math.hypot(o.x-f.x,o.z-f.z)<f.l*.75+1.5)&&(i.velocity.y+=2.6),this.air+=Hi,o.upright||i.position.y>un(o.x,o.z)+1.6){let f=this.up,m=5.2;i.torque.x+=-f.z*-m*220,i.torque.z+=-f.x*m*220,i.torque.y+=n*900}}else this.air>.45&&this.events.push({t:"land",air:this.air}),this.air=0,d>=3&&i.applyLocalForce(new E(0,-Math.abs(a)*95,0),new E(0,0,0));if(!o.upright&&i.velocity.length()<2.2){if(this.flip+=Hi,this.flip>1.1){let f=o.yaw;this.place(o.x,o.z,f),this.events.push({t:"righted"})}}else this.flip=0;this.world.step(Hi),this.time+=Hi,i.position.y<-3&&this.events.push({t:"lost"})}advance(t){this.acc=Math.min(this.acc+t,.12);let e=0;for(;this.acc>=Hi;)this.tick(),this.acc-=Hi,e++;return e}};var xu=(r,t)=>r.replace(/\{(\w+)\}/g,(e,n)=>n in t?t[n]:e);function vu(r,t){if(typeof r=="string"){let e=/^\{(\w+)\}$/.exec(r);if(e&&e[1]in t)return t[e[1]];let n=xu(r,t);return xu(n,t)}if(Array.isArray(r))return r.map(e=>vu(e,t));if(r&&typeof r=="object"){let e={};for(let n in r)e[xu(n,t)]=vu(r[n],t);return e}return r}function yu(r,t){let e=r.variants.find(i=>i.id===t)||r.variants[0],n=vu({...r,variants:void 0},e.vars);return n.variant=e.id,n.vars=e.vars,n.steps=n.steps.filter(i=>!i.when||Object.keys(i.when).every(s=>e.vars[s]===i.when[s])),n.items=(n.items||[]).map((i,s)=>({id:s,group:i.group,kind:i.kind,color:i.color,x:i.at[0],z:i.at[1]*(i.flip||1),taken:!1})),n}var To=r=>r.replace(/(^|[.!?] )([a-z])/g,(t,e,n)=>e+n.toUpperCase());function ip(r,t){let e=r.m;t("brief",e.brief.who,r.text(e.brief)),t("finish",e.finish.who,r.text(e.finish));for(let n of e.steps){t(n.id,n.who,r.text(n)),n.do!=="talk"&&t(n.id+"-well",n.who,n.well||"Well done.");for(let i in n.wrong||{})i!==n.goal&&t(n.id+"-wrong",n.who,n.wrong[i]);if(n.wrongItem)for(let i of new Set(e.items.filter(s=>s.group===n.group&&s.color!==n.want.color).map(s=>s.color)))t(n.id+"-wrong",n.who,n.wrongItem.replace("{got}",i));for(let i of n.options||[])t(n.id+"-reply",n.who,i.reply),t(n.id+"-choice","player",i.t)}}var yl=class{constructor(t,e,n,i){this.m=yu(t,n),this.level=this.m.levels.includes(e)?e:this.m.levels[0],this.on=i||(()=>{}),this.i=-1,this.xp=0,this.stars=0,this.log=[],this.inside=new Set,this.over=!1,this.still=0,this.elapsed=0}get step(){return this.m.steps[this.i]}text(t){return To((t.say||t)[this.level]||Object.values(t.say||t)[0])}start(t){this.next(t)}next(t){if(this.i++,this.wrongs=0,this.hints=0,this.count=0,this.still=0,this.revealed=!1,this.i>=this.m.steps.length){this.over=!0,this.xp+=40,this.on("done",this.result());return}this.checkpoint={x:t.x,z:t.z,yaw:t.yaw};let e=this.step;this.inside=new Set(Object.keys(e.wrong||{}).filter(n=>Us[n]&&el(n,t.x,t.z))),this.on("step",{step:e,n:this.i+1,of:this.m.steps.length,text:this.text(e)})}finishStep(t,e){let n=this.step,i=this.wrongs===0&&this.hints<2,s=20+(i?10:0);this.xp+=s,this.log.push({id:n.id,skill:n.skill,focus:n.focus,first:i,wrongs:this.wrongs,text:this.text(n),who:n.who}),this.on("well",{step:n,first:i,gain:s,text:To(e||n.well||"Well done.")}),this.next(t)}mistake(t,e){this.wrongs++,this.revealed=this.wrongs>0,this.on("wrong",{step:this.step,text:To(t),why:e,wrongs:this.wrongs,example:this.step.example,reset:!!this.step.reset,beacon:this.wrongs>=2})}hint(){return this.hints++,this.revealed=!0,{clue:this.step.clue,example:this.step.example,beacon:this.hints>=2}}get beacon(){return!this.over&&(this.wrongs>=2||this.hints>=2)}target(){let t=this.step;if(!t)return null;if(t.goal)return Us[t.goal].length>1&&t.goal!=="nextToPlane"?Us[t.goal][Us[t.goal].length-1]:Us[t.goal][t.goal==="nextToPlane"?2:0];if(t.do==="collect"){let e=this.m.items.find(n=>n.group===t.group&&!n.taken&&n.color===t.want.color);return e?{x:e.x,z:e.z,w:3,d:3}:null}return null}update(t,e){if(this.over||this.i<0)return;this.elapsed+=t;let n=this.step;if(n.do==="talk")return;let i=Math.abs(e.speed)<1.3&&e.grounded>=3;if(this.still=i?this.still+t:0,n.do==="collect"){for(let o of this.m.items){if(o.group!==n.group||o.taken)continue;let a=Math.hypot(o.x-e.x,o.z-e.z)<2.1,l="item"+o.id;if(!a){this.inside.delete(l);continue}if(!this.inside.has(l))if(this.inside.add(l),o.color===n.want.color){if(o.taken=!0,this.count++,this.on("take",{item:o,count:this.count,of:n.count}),this.count>=n.count)return this.finishStep(e)}else this.on("bump",{item:o}),this.mistake(n.wrongItem.replace("{got}",o.color),o.color)}return}let s=el(n.goal,e.x,e.z);if(s&&(n.do==="pass"||this.still>.5))return this.finishStep(e);if(!s)for(let o in n.wrong||{}){if(o===n.goal)continue;if(!el(o,e.x,e.z)){this.inside.delete(o);continue}if(!(this.inside.has(o)||n.do==="stop"&&this.still<.7)){this.inside.add(o),this.mistake(n.wrong[o],o);return}}}choose(t,e){let n=this.step,i=n.options[t];return i?i.ok?(this.finishStep(e,i.reply),!0):(this.mistake(i.reply,"choice"),!1):null}star(){this.stars++,this.xp+=3}result(){let t=this.log.filter(e=>e.first).length;return{mission:this.m.id,variant:this.m.variant,level:this.level,xp:this.xp,stars:this.stars,steps:this.log.length,first:t,time:Math.round(this.elapsed),log:this.log}}};var $p=0,od=1,Zp=2;var nr=1,Kp=2,ro=3,Ms=0,xn=1,fn=2,Qi=0,Ss=1,qn=2,ad=3,ld=4,jp=5;var ir=100,Jp=101,Qp=102,t0=103,e0=104,n0=200,i0=201,s0=202,r0=203,cd=204,hd=205,o0=206,a0=207,l0=208,c0=209,h0=210,u0=211,d0=212,f0=213,p0=214,ic=0,sc=1,rc=2,Hr=3,oc=4,ac=5,lc=6,cc=7,ud=0,m0=1,g0=2,Ni=0,wa=1,Ma=2,Sa=3,sr=4,Ta=5,Aa=6,Ea=7;var dd=300,ts=301,Ts=302,Ca=303,Ra=304,Ki=1e3,jn=1001,hc=1002,Ge=1003,kc=1004;var fd=1005;var gn=1006,x0=1007;var es=1008;var Nn=1009,pd=1010,md=1011,oo=1012,Vc=1013,pi=1014,Xn=1015,Ke=1016,Gc=1017,Hc=1018,rr=1020,gd=35902,xd=35899,vd=1021,yd=1022,mi=1023,Ci=1026,Di=1027,ao=1028,Wc=1029,As=1030,qc=1031;var Xc=1033,Ia=33776,Pa=33777,La=33778,Na=33779,Yc=35840,$c=35841,Zc=35842,Kc=35843,jc=36196,Jc=37492,Qc=37496,th=37488,eh=37489,Da=37490,nh=37491,ih=37808,sh=37809,rh=37810,oh=37811,ah=37812,lh=37813,ch=37814,hh=37815,uh=37816,dh=37817,fh=37818,ph=37819,mh=37820,gh=37821,xh=36492,vh=36494,yh=36495,_h=36283,bh=36284,Fa=36285,wh=36286;var Vo=2300,uc=2301,ec=2302,Yu=2303,$u=2400,Zu=2401,Ku=2402;var v0=3200;var Mh=0,y0=1,ns="",Sn="srgb",Go="srgb-linear",Ho="linear",we="srgb";var nc=7680;var _0=519,b0=512,w0=513,M0=514,_d=515,S0=516,T0=517,bd=518,wd=519,Md=35044,Sd=35048;var Td="300 es",Jn=2e3,Wr=2001;function Jv(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}var Qv={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Qv.Float16Array=Float16Array);function ty(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function Wo(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function A0(){let r=Wo("canvas");return r.style.display="block",r}var sp={},qr=null;function qo(...r){let t="THREE."+r.shift();qr?qr("log",t,...r):console.log(t,...r)}function E0(r){let t=r[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=r[1];e&&e.isStackTrace?r[0]+=" "+e.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function Gt(...r){r=E0(r);let t="THREE."+r.shift();if(qr)qr("warn",t,...r);else{let e=r[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...r)}}function qt(...r){r=E0(r);let t="THREE."+r.shift();if(qr)qr("error",t,...r);else{let e=r[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...r)}}function Ln(...r){let t=r.join(" ");t in sp||(sp[t]=!0,Gt(...r))}function C0(r,t,e){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(t,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}var R0={[ic]:ic,[rc]:lc,[oc]:oc,[Hr]:ac,[sc]:sc,[lc]:rc,[cc]:cc,[ac]:Hr},Ri=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,t);t.target=null}}},wn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],rp=1234567,Uo=Math.PI/180,$s=180/Math.PI;function is(){let r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(wn[r&255]+wn[r>>8&255]+wn[r>>16&255]+wn[r>>24&255]+"-"+wn[t&255]+wn[t>>8&255]+"-"+wn[t>>16&15|64]+wn[t>>24&255]+"-"+wn[e&63|128]+wn[e>>8&255]+"-"+wn[e>>16&255]+wn[e>>24&255]+wn[n&255]+wn[n>>8&255]+wn[n>>16&255]+wn[n>>24&255]).toLowerCase()}function ie(r,t,e){return Math.max(t,Math.min(e,r))}function Ad(r,t){return(r%t+t)%t}function ey(r,t,e,n,i){return n+(r-t)*(i-n)/(e-t)}function ny(r,t,e){return r!==t?(e-r)/(t-r):0}function Oo(r,t,e){return(1-e)*r+e*t}function iy(r,t,e,n){return Oo(r,t,1-Math.exp(-e*n))}function sy(r,t=1){return t-Math.abs(Ad(r,t*2)-t)}function ry(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*(3-2*r))}function oy(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*r*(r*(r*6-15)+10))}function ay(r,t){return r+Math.floor(Math.random()*(t-r+1))}function ly(r,t){return r+Math.random()*(t-r)}function cy(r){return r*(.5-Math.random())}function hy(r){r!==void 0&&(rp=r);let t=rp+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function uy(r){return r*Uo}function dy(r){return r*$s}function fy(r){return r>0&&Number.isInteger(r)&&2**Math.round(Math.log2(r))===r}function py(r){return Math.pow(2,Math.ceil(Math.log2(r)))}function Ba(r){return Math.pow(2,Math.floor(Math.log2(r)))}function my(r,t,e,n,i){let s=Math.cos,o=Math.sin,a=s(e/2),l=o(e/2),c=s((t+n)/2),h=o((t+n)/2),u=s((t-n)/2),d=o((t-n)/2),f=s((n-t)/2),m=o((n-t)/2);switch(i){case"XYX":r.set(a*h,l*u,l*d,a*c);break;case"YZY":r.set(l*d,a*h,l*u,a*c);break;case"ZXZ":r.set(l*u,l*d,a*h,a*c);break;case"XZX":r.set(a*h,l*m,l*f,a*c);break;case"YXY":r.set(l*f,a*h,l*m,a*c);break;case"ZYZ":r.set(l*m,l*f,a*h,a*c);break;default:Gt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Sh(r){switch(r.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ed(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Sh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(r/e,-1)}function Cd(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Sh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(r*e)}var Th={DEG2RAD:Uo,RAD2DEG:$s,generateUUID:is,clamp:ie,euclideanModulo:Ad,mapLinear:ey,inverseLerp:ny,lerp:Oo,damp:iy,pingpong:sy,smoothstep:ry,smootherstep:oy,randInt:ay,randFloat:ly,randFloatSpread:cy,seededRandom:hy,degToRad:uy,radToDeg:dy,isPowerOfTwo:fy,ceilPowerOfTwo:py,floorPowerOfTwo:Ba,setQuaternionFromProperEuler:my,normalize:Cd,denormalize:Ed},Dd=class Dd{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ie(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ie(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*i+t.x,this.y=s*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Dd.prototype.isVector2=!0;var nt=Dd,kn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=s[o+0],f=s[o+1],m=s[o+2],v=s[o+3];if(u!==v||l!==d||c!==f||h!==m){let g=l*d+c*f+h*m+u*v;g<0&&(d=-d,f=-f,m=-m,v=-v,g=-g);let x=1-a;if(g<.9995){let y=Math.acos(g),w=Math.sin(y);x=Math.sin(x*y)/w,a=Math.sin(a*y)/w,l=l*x+d*a,c=c*x+f*a,h=h*x+m*a,u=u*x+v*a}else{l=l*x+d*a,c=c*x+f*a,h=h*x+m*a,u=u*x+v*a;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[o],d=s[o+1],f=s[o+2],m=s[o+3];return t[e]=a*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-a*f,t[e+2]=c*m+h*f+a*d-l*u,t[e+3]=h*m-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(s/2),d=l(n/2),f=l(i/2),m=l(s/2);switch(o){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:Gt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(o-i)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(s+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(s-c)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-i)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ie(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+i*c-s*l,this._y=i*h+o*l+s*a-n*c,this._z=s*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-s*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,s=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,i=-i,s=-s,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Fd=class Fd{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(op.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(op.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*i-a*n),h=2*(a*e-s*i),u=2*(s*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-s*u,this.z=i+l*u+s*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ie(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=i*l-s*a,this.y=s*o-n*l,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return _u.copy(this).projectOnVector(t),this.sub(_u)}reflect(t){return this.sub(_u.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ie(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Fd.prototype.isVector3=!0;var k=Fd,_u=new k,op=new kn,Bd=class Bd{constructor(t,e,n,i,s,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,l,c)}set(t,e,n,i,s,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=s,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],v=i[0],g=i[3],x=i[6],y=i[1],w=i[4],b=i[7],A=i[2],M=i[5],p=i[8];return s[0]=o*v+a*y+l*A,s[3]=o*g+a*w+l*M,s[6]=o*x+a*b+l*p,s[1]=c*v+h*y+u*A,s[4]=c*g+h*w+u*M,s[7]=c*x+h*b+u*p,s[2]=d*v+f*y+m*A,s[5]=d*g+f*w+m*M,s[8]=d*x+f*b+m*p,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*s*h+n*a*l+i*s*c-i*o*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*s,f=c*s-o*l,m=e*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return t[0]=u*v,t[1]=(i*c-h*n)*v,t[2]=(a*n-i*o)*v,t[3]=d*v,t[4]=(h*e-i*l)*v,t[5]=(i*s-a*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(o*e-n*s)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-i*c,i*l,-i*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Ln("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(bu.makeScale(t,e)),this}rotate(t){return Ln("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(bu.makeRotation(-t)),this}translate(t,e){return Ln("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(bu.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Bd.prototype.isMatrix3=!0;var Kt=Bd,bu=new Kt,ap=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),lp=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gy(){let r={enabled:!0,workingColorSpace:Go,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===we&&(i.r=Zi(i.r),i.g=Zi(i.g),i.b=Zi(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===we&&(i.r=Gr(i.r),i.g=Gr(i.g),i.b=Gr(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ns?Ho:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[Go]:{primaries:t,whitePoint:n,transfer:Ho,toXYZ:ap,fromXYZ:lp,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Sn},outputColorSpaceConfig:{drawingBufferColorSpace:Sn}},[Sn]:{primaries:t,whitePoint:n,transfer:we,toXYZ:ap,fromXYZ:lp,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Sn}}}),r}var he=gy();function Zi(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Gr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var Sr,dc=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Sr===void 0&&(Sr=Wo("canvas")),Sr.width=t.width,Sr.height=t.height;let i=Sr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Sr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Wo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=Zi(s[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Zi(e[n]/255)*255):e[n]=Zi(e[n]);return{data:e,width:t.width,height:t.height}}else return Gt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},xy=0,Xr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xy++}),this.uuid=is(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(wu(i[o].image)):s.push(wu(i[o]))}else s=wu(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function wu(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?dc.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(Gt("Texture: Unable to serialize Texture."),{})}var vy=0,Mu=new k,Rn=class r extends Ri{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,n=jn,i=jn,s=gn,o=es,a=mi,l=Nn,c=r.DEFAULT_ANISOTROPY,h=ns){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vy++}),this.uuid=is(),this.name="",this.source=new Xr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new nt(0,0),this.repeat=new nt(1,1),this.center=new nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Mu).x}get height(){return this.source.getSize(Mu).y}get depth(){return this.source.getSize(Mu).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Gt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Gt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==dd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ki:t.x=t.x-Math.floor(t.x);break;case jn:t.x=t.x<0?0:1;break;case hc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ki:t.y=t.y-Math.floor(t.y);break;case jn:t.y=t.y<0?0:1;break;case hc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Rn.DEFAULT_IMAGE=null;Rn.DEFAULT_MAPPING=dd;Rn.DEFAULT_ANISOTROPY=1;var Ud=class Ud{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ie(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],v=l[2],g=l[6],x=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+x-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(c+1)/2,b=(f+1)/2,A=(x+1)/2,M=(h+d)/4,p=(u+v)/4,_=(m+g)/4;return w>b&&w>A?w<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(w),i=M/n,s=p/n):b>A?b<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(b),n=M/i,s=_/i):A<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(A),n=p/s,i=_/s),this.set(n,i,s,e),this}let y=Math.sqrt((g-m)*(g-m)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(u-v)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+x-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this.w=ie(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this.w=ie(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ie(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ud.prototype.isVector4=!0;var Ee=Ud,fc=class extends Ri{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e),this.textures=[];let i=n.count;for(let s=0;s<i;s++)this.textures[s]=new Rn({width:t,height:e,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:gn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++){let a=this.textures[s],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Xr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},He=class extends fc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Xo=class extends Rn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ge,this.minFilter=Ge,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var pc=class extends Rn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ge,this.minFilter=Ge,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var zc=class zc{constructor(t,e,n,i,s,o,a,l,c,h,u,d,f,m,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,l,c,h,u,d,f,m,v,g)}set(t,e,n,i,s,o,a,l,c,h,u,d,f,m,v,g){let x=this.elements;return x[0]=t,x[4]=e,x[8]=n,x[12]=i,x[1]=s,x[5]=o,x[9]=a,x[13]=l,x[2]=c,x[6]=h,x[10]=u,x[14]=d,x[3]=f,x[7]=m,x[11]=v,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new zc().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Tr.setFromMatrixColumn(t,0).length(),s=1/Tr.setFromMatrixColumn(t,1).length(),o=1/Tr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let d=o*h,f=o*u,m=a*h,v=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-v*c,e[9]=-a*l,e[2]=v-d*c,e[6]=m+f*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,m=c*h,v=c*u;e[0]=d+v*a,e[4]=m*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-m,e[6]=v+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,m=c*h,v=c*u;e[0]=d-v*a,e[4]=-o*u,e[8]=m+f*a,e[1]=f+m*a,e[5]=o*h,e[9]=v-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,f=o*u,m=a*h,v=a*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+v,e[1]=l*u,e[5]=v*c+d,e[9]=f*c-m,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,f=o*c,m=a*l,v=a*c;e[0]=l*h,e[4]=v-d*u,e[8]=m*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-v*u}else if(t.order==="XZY"){let d=o*l,f=o*c,m=a*l,v=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+v,e[5]=o*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=a*h,e[10]=v*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yy,t,_y)}lookAt(t,e,n){let i=this.elements;return On.subVectors(t,e),On.lengthSq()===0&&(On.z=1),On.normalize(),ds.crossVectors(n,On),ds.lengthSq()===0&&(Math.abs(n.z)===1?On.x+=1e-4:On.z+=1e-4,On.normalize(),ds.crossVectors(n,On)),ds.normalize(),_l.crossVectors(On,ds),i[0]=ds.x,i[4]=_l.x,i[8]=On.x,i[1]=ds.y,i[5]=_l.y,i[9]=On.y,i[2]=ds.z,i[6]=_l.z,i[10]=On.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],v=n[6],g=n[10],x=n[14],y=n[3],w=n[7],b=n[11],A=n[15],M=i[0],p=i[4],_=i[8],T=i[12],S=i[1],P=i[5],L=i[9],C=i[13],N=i[2],D=i[6],F=i[10],z=i[14],W=i[3],V=i[7],$=i[11],st=i[15];return s[0]=o*M+a*S+l*N+c*W,s[4]=o*p+a*P+l*D+c*V,s[8]=o*_+a*L+l*F+c*$,s[12]=o*T+a*C+l*z+c*st,s[1]=h*M+u*S+d*N+f*W,s[5]=h*p+u*P+d*D+f*V,s[9]=h*_+u*L+d*F+f*$,s[13]=h*T+u*C+d*z+f*st,s[2]=m*M+v*S+g*N+x*W,s[6]=m*p+v*P+g*D+x*V,s[10]=m*_+v*L+g*F+x*$,s[14]=m*T+v*C+g*z+x*st,s[3]=y*M+w*S+b*N+A*W,s[7]=y*p+w*P+b*D+A*V,s[11]=y*_+w*L+b*F+A*$,s[15]=y*T+w*C+b*z+A*st,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],v=t[7],g=t[11],x=t[15],y=l*f-c*d,w=a*f-c*u,b=a*d-l*u,A=o*f-c*h,M=o*d-l*h,p=o*u-a*h;return e*(v*y-g*w+x*b)-n*(m*y-g*A+x*M)+i*(m*w-v*A+x*p)-s*(m*b-v*M+g*p)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(s*h-a*l)+i*(s*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],v=t[13],g=t[14],x=t[15],y=e*a-n*o,w=e*l-i*o,b=e*c-s*o,A=n*l-i*a,M=n*c-s*a,p=i*c-s*l,_=h*v-u*m,T=h*g-d*m,S=h*x-f*m,P=u*g-d*v,L=u*x-f*v,C=d*x-f*g,N=y*C-w*L+b*P+A*S-M*T+p*_;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/N;return t[0]=(a*C-l*L+c*P)*D,t[1]=(i*L-n*C-s*P)*D,t[2]=(v*p-g*M+x*A)*D,t[3]=(d*M-u*p-f*A)*D,t[4]=(l*S-o*C-c*T)*D,t[5]=(e*C-i*S+s*T)*D,t[6]=(g*b-m*p-x*w)*D,t[7]=(h*p-d*b+f*w)*D,t[8]=(o*L-a*S+c*_)*D,t[9]=(n*S-e*L-s*_)*D,t[10]=(m*M-v*b+x*y)*D,t[11]=(u*b-h*M-f*y)*D,t[12]=(a*T-o*P-l*_)*D,t[13]=(e*P-n*T+i*_)*D,t[14]=(v*w-m*A-g*y)*D,t[15]=(h*A-u*w+d*y)*D,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,o=t.x,a=t.y,l=t.z,c=s*o,h=s*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,o){return this.set(1,n,s,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,h=o+o,u=a+a,d=s*c,f=s*h,m=s*u,v=o*h,g=o*u,x=a*u,y=l*c,w=l*h,b=l*u,A=n.x,M=n.y,p=n.z;return i[0]=(1-(v+x))*A,i[1]=(f+b)*A,i[2]=(m-w)*A,i[3]=0,i[4]=(f-b)*M,i[5]=(1-(d+x))*M,i[6]=(g+y)*M,i[7]=0,i[8]=(m+w)*p,i[9]=(g-y)*p,i[10]=(1-(d+v))*p,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let o=Tr.set(i[0],i[1],i[2]).length(),a=Tr.set(i[4],i[5],i[6]).length(),l=Tr.set(i[8],i[9],i[10]).length();s<0&&(o=-o),li.copy(this);let c=1/o,h=1/a,u=1/l;return li.elements[0]*=c,li.elements[1]*=c,li.elements[2]*=c,li.elements[4]*=h,li.elements[5]*=h,li.elements[6]*=h,li.elements[8]*=u,li.elements[9]*=u,li.elements[10]*=u,e.setFromRotationMatrix(li),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,i,s,o,a=Jn,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),m,v;if(l)m=s/(o-s),v=o*s/(o-s);else if(a===Jn)m=-(o+s)/(o-s),v=-2*o*s/(o-s);else if(a===Wr)m=-o/(o-s),v=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,o,a=Jn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),m,v;if(l)m=1/(o-s),v=o/(o-s);else if(a===Jn)m=-2/(o-s),v=-(o+s)/(o-s);else if(a===Wr)m=-1/(o-s),v=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};zc.prototype.isMatrix4=!0;var ue=zc,Tr=new k,li=new ue,yy=new k(0,0,0),_y=new k(1,1,1),ds=new k,_l=new k,On=new k,cp=new ue,hp=new kn,Qn=class r{constructor(t=0,e=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(ie(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ie(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(ie(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-ie(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ie(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-ie(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Gt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return cp.makeRotationFromQuaternion(t),this.setFromRotationMatrix(cp,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return hp.setFromEuler(this),this.setFromQuaternion(hp,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qn.DEFAULT_ORDER="XYZ";var Yo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},by=0,up=new k,Ar=new kn,Wi=new ue,bl=new k,Ao=new k,wy=new k,My=new kn,dp=new k(1,0,0),fp=new k(0,1,0),pp=new k(0,0,1),mp={type:"added"},Sy={type:"removed"},Er={type:"childadded",child:null},Su={type:"childremoved",child:null},Tu=!0,Au=!0,rn=class r extends Ri{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:by++}),this.uuid=is(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new k,e=new Qn,n=new kn,i=new k(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ue},normalMatrix:{value:new Kt}}),this.matrix=new ue,this.matrixWorld=new ue,this.matrixAutoUpdate=Tu,this.matrixWorldAutoUpdate=Au,this.matrixWorldNeedsUpdate=!1,this.layers=new Yo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ar.setFromAxisAngle(t,e),this.quaternion.multiply(Ar),this}rotateOnWorldAxis(t,e){return Ar.setFromAxisAngle(t,e),this.quaternion.premultiply(Ar),this}rotateX(t){return this.rotateOnAxis(dp,t)}rotateY(t){return this.rotateOnAxis(fp,t)}rotateZ(t){return this.rotateOnAxis(pp,t)}translateOnAxis(t,e){return up.copy(t).applyQuaternion(this.quaternion),this.position.add(up.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(dp,t)}translateY(t){return this.translateOnAxis(fp,t)}translateZ(t){return this.translateOnAxis(pp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Wi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?bl.copy(t):bl.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Ao.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wi.lookAt(Ao,bl,this.up):Wi.lookAt(bl,Ao,this.up),this.quaternion.setFromRotationMatrix(Wi),i&&(Wi.extractRotation(i.matrixWorld),Ar.setFromRotationMatrix(Wi),this.quaternion.premultiply(Ar.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(qt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(mp),Er.child=t,this.dispatchEvent(Er),Er.child=null):qt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Sy),Su.child=t,this.dispatchEvent(Su),Su.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Wi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Wi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Wi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(mp),Er.child=t,this.dispatchEvent(Er),Er.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ao,t,wy),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ao,My,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*i,s[13]+=n-s[1]*e-s[5]*n-s[9]*i,s[14]+=i-s[2]*e-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let s=this.children;for(let o=0,a=s.length;o<a;o++)s[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(s(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ln('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Tu}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Ln('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Tu=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ln('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Au}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Ln('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Au=t}};rn.DEFAULT_UP=new k(0,1,0);var Tn=class extends rn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ty={type:"move"},Yr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Tn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Tn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Tn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,n),x=this._getHandJoint(c,v);g!==null&&(x.matrix.fromArray(g.transform.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=g.radius),x.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Ty)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Tn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},I0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ci={h:0,s:0,l:0},Gs={h:0,s:0,l:0};function Eu(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var St=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Sn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,he.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=he.workingColorSpace){return this.r=t,this.g=e,this.b=n,he.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=he.workingColorSpace){if(t=Ad(t,1),e=ie(e,0,1),n=ie(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=Eu(o,s,t+1/3),this.g=Eu(o,s,t),this.b=Eu(o,s,t-1/3)}return he.colorSpaceToWorking(this,i),this}setStyle(t,e=Sn){function n(s){s!==void 0&&parseFloat(s)<1&&Gt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:Gt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);Gt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Sn){let n=I0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Gt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Zi(t.r),this.g=Zi(t.g),this.b=Zi(t.b),this}copyLinearToSRGB(t){return this.r=Gr(t.r),this.g=Gr(t.g),this.b=Gr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Sn){return he.workingToColorSpace(Mn.copy(this),t),Math.round(ie(Mn.r*255,0,255))*65536+Math.round(ie(Mn.g*255,0,255))*256+Math.round(ie(Mn.b*255,0,255))}getHexString(t=Sn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=he.workingColorSpace){he.workingToColorSpace(Mn.copy(this),e);let n=Mn.r,i=Mn.g,s=Mn.b,o=Math.max(n,i,s),a=Math.min(n,i,s),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=he.workingColorSpace){return he.workingToColorSpace(Mn.copy(this),e),t.r=Mn.r,t.g=Mn.g,t.b=Mn.b,t}getStyle(t=Sn){he.workingToColorSpace(Mn.copy(this),t);let e=Mn.r,n=Mn.g,i=Mn.b;return t!==Sn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ci),this.setHSL(ci.h+t,ci.s+e,ci.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ci),t.getHSL(Gs),ci.s===0&&(ci.h=Gs.h),Gs.s===0&&(Gs.h=ci.h);let n=Oo(ci.h,Gs.h,e),i=Oo(ci.s,Gs.s,e),s=Oo(ci.l,Gs.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Mn=new St;St.NAMES=I0;var $o=class r{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new St(t),this.density=e}clone(){return new r(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Zs=class extends rn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},hi=new k,qi=new k,Cu=new k,Xi=new k,Cr=new k,Rr=new k,gp=new k,Ru=new k,Iu=new k,Pu=new k,Lu=new Ee,Nu=new Ee,Du=new Ee,$r=class r{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),hi.subVectors(t,e),i.cross(hi);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){hi.subVectors(i,e),qi.subVectors(n,e),Cu.subVectors(t,e);let o=hi.dot(hi),a=hi.dot(qi),l=hi.dot(Cu),c=qi.dot(qi),h=qi.dot(Cu),u=o*c-a*a;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,m=(o*h-a*l)*d;return s.set(1-f-m,m,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Xi)===null?!1:Xi.x>=0&&Xi.y>=0&&Xi.x+Xi.y<=1}static getInterpolation(t,e,n,i,s,o,a,l){return this.getBarycoord(t,e,n,i,Xi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Xi.x),l.addScaledVector(o,Xi.y),l.addScaledVector(a,Xi.z),l)}static getInterpolatedAttribute(t,e,n,i,s,o){return Lu.setScalar(0),Nu.setScalar(0),Du.setScalar(0),Lu.fromBufferAttribute(t,e),Nu.fromBufferAttribute(t,n),Du.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(Lu,s.x),o.addScaledVector(Nu,s.y),o.addScaledVector(Du,s.z),o}static isFrontFacing(t,e,n,i){return hi.subVectors(n,e),qi.subVectors(t,e),hi.cross(qi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return hi.subVectors(this.c,this.b),qi.subVectors(this.a,this.b),hi.cross(qi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return r.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return r.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return r.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return r.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return r.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,o,a;Cr.subVectors(i,n),Rr.subVectors(s,n),Ru.subVectors(t,n);let l=Cr.dot(Ru),c=Rr.dot(Ru);if(l<=0&&c<=0)return e.copy(n);Iu.subVectors(t,i);let h=Cr.dot(Iu),u=Rr.dot(Iu);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(Cr,o);Pu.subVectors(t,s);let f=Cr.dot(Pu),m=Rr.dot(Pu);if(m>=0&&f<=m)return e.copy(s);let v=f*c-l*m;if(v<=0&&c>=0&&m<=0)return a=c/(c-m),e.copy(n).addScaledVector(Rr,a);let g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return gp.subVectors(s,i),a=(u-h)/(u-h+(f-m)),e.copy(i).addScaledVector(gp,a);let x=1/(g+v+d);return o=v*x,a=d*x,e.copy(n).addScaledVector(Cr,o).addScaledVector(Rr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ii=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ui.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ui.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ui.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,ui):ui.fromBufferAttribute(s,o),ui.applyMatrix4(t.matrixWorld),this.expandByPoint(ui);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),wl.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),wl.copy(n.boundingBox)),wl.applyMatrix4(t.matrixWorld),this.union(wl)}let i=t.children;for(let s=0,o=i.length;s<o;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,ui),ui.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Eo),Ml.subVectors(this.max,Eo),Ir.subVectors(t.a,Eo),Pr.subVectors(t.b,Eo),Lr.subVectors(t.c,Eo),!Fu(Ay,Ir,Pr,Lr,Ml)))return!1;fs.subVectors(Pr,Ir),ps.subVectors(Lr,Pr),Hs.subVectors(Ir,Lr);let e=[0,-fs.z,fs.y,0,-ps.z,ps.y,0,-Hs.z,Hs.y,fs.z,0,-fs.x,ps.z,0,-ps.x,Hs.z,0,-Hs.x,-fs.y,fs.x,0,-ps.y,ps.x,0,-Hs.y,Hs.x,0];return Fu(e,Ir,Pr,Lr,Ml)?(Sl.crossVectors(fs,ps),e=[Sl.x,Sl.y,Sl.z],Fu(e,Ir,Pr,Lr,Ml)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ui).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ui).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Yi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Yi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Yi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Yi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Yi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Yi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Yi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Yi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Yi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Yi=[new k,new k,new k,new k,new k,new k,new k,new k],ui=new k,wl=new Ii,Ir=new k,Pr=new k,Lr=new k,fs=new k,ps=new k,Hs=new k,Eo=new k,Ml=new k,Sl=new k,Ws=new k,Ay=[1,0,0,0,1,0,0,0,1];function Fu(r,t,e,n,i){for(let s=0,o=r.length-3;s<=o;s+=3){Ws.fromArray(r,s);let a=i.x*Math.abs(Ws.x)+i.y*Math.abs(Ws.y)+i.z*Math.abs(Ws.z),l=t.dot(Ws),c=e.dot(Ws),h=n.dot(Ws);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Qe=new k,Tl=new nt,Ey=0,Ae=class extends Ri{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ey++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Md,this.updateRanges=[],this.gpuType=Xn,this.version=0,this._normalizationScale=t!==void 0?Sh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Tl.fromBufferAttribute(this,e),Tl.applyMatrix3(t),this.setXY(e,Tl.x,Tl.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyMatrix3(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyMatrix4(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyNormalMatrix(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.transformDirection(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ed(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Cd(t,this.array)}};var Zo=class extends Ae{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ko=class extends Ae{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Jt=class extends Ae{constructor(t,e,n){super(new Float32Array(t),e,n)}},Cy=new Ii,Co=new k,Bu=new k,Pi=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Cy.setFromPoints(t).getCenter(n);let i=0;for(let s=0,o=t.length;s<o;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Co.subVectors(t,this.center);let e=Co.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Co,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Bu.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Co.copy(t.center).add(Bu)),this.expandByPoint(Co.copy(t.center).sub(Bu))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Ry=0,Kn=new ue,Uu=new rn,Nr=new k,zn=new Ii,Ro=new Ii,Ai=new k,Al=new k,El=new k,_e=class r extends Ri{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ry++}),this.uuid=is(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Jv(t)?Ko:Zo)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Kt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Kn.makeRotationFromQuaternion(t),this.applyMatrix4(Kn),this}rotateX(t){return Kn.makeRotationX(t),this.applyMatrix4(Kn),this}rotateY(t){return Kn.makeRotationY(t),this.applyMatrix4(Kn),this}rotateZ(t){return Kn.makeRotationZ(t),this.applyMatrix4(Kn),this}translate(t,e,n){return Kn.makeTranslation(t,e,n),this.applyMatrix4(Kn),this}scale(t,e,n){return Kn.makeScale(t,e,n),this.applyMatrix4(Kn),this}lookAt(t){return Uu.lookAt(t),Uu.updateMatrix(),this.applyMatrix4(Uu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Nr).negate(),this.translate(Nr.x,Nr.y,Nr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Jt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&Gt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ii);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){qt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];zn.setFromBufferAttribute(s),this.morphTargetsRelative?(Al.addVectors(this.boundingBox.min,zn.min),El.addVectors(this.boundingBox.max,zn.max),this.boundingBox.expandByPoint(Al),this.boundingBox.expandByPoint(El)):(this.boundingBox.expandByPoint(zn.min),this.boundingBox.expandByPoint(zn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&qt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){qt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(zn.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){let a=e[s];Ro.setFromBufferAttribute(a),this.morphTargetsRelative?(Al.addVectors(zn.min,Ro.min),El.addVectors(zn.max,Ro.max),zn.expandByPoint(Al),zn.expandByPoint(El)):(zn.expandByPoint(Ro.min),zn.expandByPoint(Ro.max))}zn.getCenter(n);let i=0;for(let s=0,o=t.count;s<o;s++)Ai.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(Ai));if(e)for(let s=0,o=e.length;s<o;s++){let a=e[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ai.fromBufferAttribute(a,c),l&&(Nr.fromBufferAttribute(t,c),Ai.add(Nr)),i=Math.max(i,n.distanceToSquared(Ai))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&qt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){qt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ae(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let T=0;T<n.count;T++)a[T]=new k,l[T]=new k;let h=new k,u=new k,d=new k,f=new nt,m=new nt,v=new nt,g=new k,x=new k;function y(T,S,P){c[T]=c[S]=c[P]=1,h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,S),d.fromBufferAttribute(n,P),f.fromBufferAttribute(s,T),m.fromBufferAttribute(s,S),v.fromBufferAttribute(s,P),u.sub(h),d.sub(h),m.sub(f),v.sub(f);let L=1/(m.x*v.y-v.x*m.y);isFinite(L)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(d,-m.y).multiplyScalar(L),x.copy(d).multiplyScalar(m.x).addScaledVector(u,-v.x).multiplyScalar(L),a[T].add(g),a[S].add(g),a[P].add(g),l[T].add(x),l[S].add(x),l[P].add(x))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let T=0,S=w.length;T<S;++T){let P=w[T],L=P.start,C=P.count;for(let N=L,D=Math.min(t.count,L+C);N<D;N+=3)y(t.getX(N+0),t.getX(N+1),t.getX(N+2))}let b=new k,A=new k,M=new k,p=new k;function _(T){M.fromBufferAttribute(i,T),p.copy(M);let S=a[T];b.copy(S),b.sub(M.multiplyScalar(M.dot(S))).normalize(),b.lengthSq()===0&&(Math.abs(p.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(p,b).normalize()),A.crossVectors(p,S);let L=A.dot(l[T])<0?-1:1;o.setXYZW(T,b.x,b.y,b.z,L)}for(let T=0,S=n.count;T<S;++T)c[T]&&_(T);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ae(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new k,s=new k,o=new k,a=new k,l=new k,c=new k,h=new k,u=new k;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),v=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,m),s.fromBufferAttribute(e,v),o.fromBufferAttribute(e,g),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),a.add(h),l.add(h),c.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),s.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ai.fromBufferAttribute(t,e),Ai.normalize(),t.setXYZ(e,Ai.x,Ai.y,Ai.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let v=0,g=l.length;v<g;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*h;for(let x=0;x<h;x++)d[m++]=c[f++]}return new Ae(d,h,u)}if(this.index===null)return Gt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new r,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=t(l,n);e.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},mc=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Md,this.updateRanges=[],this.version=0,this.uuid=is()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,s=this.stride;i<s;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=xp(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=xp(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function xp(r){return r.buffer._uuid===void 0&&(r.buffer._uuid=is()),r.byteOffset===0&&r.byteLength===r.buffer.byteLength?r.buffer._uuid:r.buffer._uuid+":"+r.byteOffset+":"+r.byteLength}var Cn=new k,jo=class r{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?Sh(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Cn.fromBufferAttribute(this,e),Cn.applyMatrix4(t),this.setXYZ(e,Cn.x,Cn.y,Cn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Cn.fromBufferAttribute(this,e),Cn.applyNormalMatrix(t),this.setXYZ(e,Cn.x,Cn.y,Cn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Cn.fromBufferAttribute(this,e),Cn.transformDirection(t),this.setXYZ(e,Cn.x,Cn.y,Cn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=s,this}clone(t){if(t===void 0){qo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return new Ae(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new r(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){qo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ed(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Cd(t,this.data.array)}},Ou=new k,Iy=new k,Py=new Kt,di=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Ou.subVectors(n,e).cross(Iy.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Ou),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(i,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Py.getNormalMatrix(t),i=this.coplanarPoint(Ou).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Ly=0,fi=class extends Ri{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ly++}),this.uuid=is(),this.name="",this.type="Material",this.blending=Ss,this.side=Ms,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cd,this.blendDst=hd,this.blendEquation=ir,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new St(0,0,0),this.blendAlpha=0,this.depthFunc=Hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=_0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nc,this.stencilZFail=nc,this.stencilZPass=nc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Gt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Gt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(e){let s=i(t.textures),o=i(t.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new St().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new di().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new nt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new nt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Zr=class extends fi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new St(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Dr,Io=new k,Fr=new k,Br=new k,Ur=new nt,Po=new nt,P0=new ue,Cl=new k,Lo=new k,Rl=new k,vp=new nt,zu=new nt,yp=new nt,Jo=class extends rn{constructor(t=new Zr){if(super(),this.isSprite=!0,this.type="Sprite",Dr===void 0){Dr=new _e;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new mc(e,5);Dr.setIndex([0,1,2,0,2,3]),Dr.setAttribute("position",new jo(n,3,0,!1)),Dr.setAttribute("uv",new jo(n,2,3,!1))}this.geometry=Dr,this.material=t,this.center=new nt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&qt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Fr.setFromMatrixScale(this.matrixWorld),P0.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Br.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Fr.multiplyScalar(-Br.z);let n=this.material.rotation,i,s;n!==0&&(s=Math.cos(n),i=Math.sin(n));let o=this.center;Il(Cl.set(-.5,-.5,0),Br,o,Fr,i,s),Il(Lo.set(.5,-.5,0),Br,o,Fr,i,s),Il(Rl.set(.5,.5,0),Br,o,Fr,i,s),vp.set(0,0),zu.set(1,0),yp.set(1,1);let a=t.ray.intersectTriangle(Cl,Lo,Rl,!1,Io);if(a===null&&(Il(Lo.set(-.5,.5,0),Br,o,Fr,i,s),zu.set(0,1),a=t.ray.intersectTriangle(Cl,Rl,Lo,!1,Io),a===null))return;let l=t.ray.origin.distanceTo(Io);l<t.near||l>t.far||e.push({distance:l,point:Io.clone(),uv:$r.getInterpolation(Io,Cl,Lo,Rl,vp,zu,yp,new nt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function Il(r,t,e,n,i,s){Ur.subVectors(r,e).addScalar(.5).multiply(n),i!==void 0?(Po.x=s*Ur.x-i*Ur.y,Po.y=i*Ur.x+s*Ur.y):Po.copy(Ur),r.copy(t),r.x+=Po.x,r.y+=Po.y,r.applyMatrix4(P0)}var $i=new k,ku=new k,Pl=new k,Ll=new k,Kr=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,$i)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=$i.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):($i.copy(this.origin).addScaledVector(this.direction,e),$i.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){ku.copy(t).add(e).multiplyScalar(.5),Pl.copy(e).sub(t).normalize(),Ll.copy(this.origin).sub(ku);let s=t.distanceTo(e)*.5,o=-this.direction.dot(Pl),a=Ll.dot(this.direction),l=-Ll.dot(Pl),c=Ll.lengthSq(),h=Math.abs(1-o*o),u,d,f,m;if(h>0)if(u=o*l-a,d=o*a-l,m=s*h,u>=0)if(d>=-m)if(d<=m){let v=1/h;u*=v,d*=v,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-o*s+a)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(o*s+a)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=o>0?-s:s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(ku).addScaledVector(Pl,d),f}intersectSphere(t,e){if(t.radius<0)return null;$i.subVectors(t.center,this.origin);let n=$i.dot(this.direction),i=$i.dot($i)-n*n,s=t.radius*t.radius;if(i>s)return null;let o=Math.sqrt(s-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(s=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(s=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,$i)!==null}intersectTriangle(t,e,n,i,s){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-o.x,d=t.y-o.y,f=t.z-o.z,m=e.x-o.x,v=e.y-o.y,g=e.z-o.z,x=n.x-o.x,y=n.y-o.y,w=n.z-o.z,b=Math.abs(l),A=Math.abs(c),M=Math.abs(h),p,_,T,S,P,L,C,N,D,F,z,W;if(b>=A&&b>=M?(T=l,L=u,D=m,W=x,l>=0?(p=c,_=h,S=d,P=f,C=v,N=g,F=y,z=w):(p=h,_=c,S=f,P=d,C=g,N=v,F=w,z=y)):A>=M?(T=c,L=d,D=v,W=y,c>=0?(p=h,_=l,S=f,P=u,C=g,N=m,F=w,z=x):(p=l,_=h,S=u,P=f,C=m,N=g,F=x,z=w)):(T=h,L=f,D=g,W=w,h>=0?(p=l,_=c,S=u,P=d,C=m,N=v,F=x,z=y):(p=c,_=l,S=d,P=u,C=v,N=m,F=y,z=x)),T===0)return null;let V=p/T,$=_/T,st=1/T,et=S-V*L,zt=P-$*L,K=C-V*D,pt=N-$*D,Et=F-V*W,Ot=z-$*W,_t=Et*pt-Ot*K,Vt=et*Ot-zt*Et,De=K*zt-pt*et;if(i){if(_t<0||Vt<0||De<0)return null}else if((_t<0||Vt<0||De<0)&&(_t>0||Vt>0||De>0))return null;let Ht=_t+Vt+De;if(Ht===0)return null;let oe=st*(_t*L+Vt*D+De*W);return(Ht>0?oe<0:oe>0)?null:this.at(oe/Ht,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},dn=class extends fi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=ud,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},_p=new ue,qs=new Kr,Nl=new Pi,bp=new k,Dl=new k,Fl=new k,Bl=new k,wp=new k,Mp=new k,Sp=new k,Ul=new nt,Ol=new nt,zl=new nt,Vu=new Ee,kl=new Ee,Tp=new k,Vl=new k,de=class extends rn{constructor(t=new _e,e=new dn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,s=i.attributes[t],o=i.morphAttributes[t],a=i.morphTargetsRelative;n.fromBufferAttribute(s,e);let l=this.morphTargetInfluences;if(o&&l){kl.setScalar(0);for(let c=0,h=o.length;c<h;c++){let u=l[c];u!==0&&(Vu.fromBufferAttribute(o[c],e),a?kl.addScaledVector(Vu,u):kl.addScaledVector(Vu.sub(n),u))}n.add(kl)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Nl.copy(n.boundingSphere),Nl.applyMatrix4(s),qs.copy(t.ray).recast(t.near),!(Nl.containsPoint(qs.origin)===!1&&(qs.intersectSphere(Nl,bp)===null||qs.origin.distanceToSquared(bp)>(t.far-t.near)**2))&&(_p.copy(s).invert(),qs.copy(t.ray).applyMatrix4(_p),!(n.boundingBox!==null&&qs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qs)))}_computeIntersections(t,e,n){let i,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,v=d.length;m<v;m++){let g=d[m],x=o[g.materialIndex],y=Math.max(g.start,f.start),w=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let b=y,A=w;b<A;b+=3){let M=a.getX(b),p=a.getX(b+1),_=a.getX(b+2);i=Gl(this,x,t,n,c,h,u,M,p,_),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let g=m,x=v;g<x;g+=3){let y=a.getX(g),w=a.getX(g+1),b=a.getX(g+2);i=Gl(this,o,t,n,c,h,u,y,w,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,v=d.length;m<v;m++){let g=d[m],x=o[g.materialIndex],y=Math.max(g.start,f.start),w=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let b=y,A=w;b<A;b+=3){let M=b,p=b+1,_=b+2;i=Gl(this,x,t,n,c,h,u,M,p,_),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=m,x=v;g<x;g+=3){let y=g,w=g+1,b=g+2;i=Gl(this,o,t,n,c,h,u,y,w,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Ny(r,t,e,n,i,s,o,a){let l;if(t.side===xn?l=n.intersectTriangle(o,s,i,!0,a):l=n.intersectTriangle(i,s,o,t.side===Ms,a),l===null)return null;Vl.copy(a),Vl.applyMatrix4(r.matrixWorld);let c=e.ray.origin.distanceTo(Vl);return c<e.near||c>e.far?null:{distance:c,point:Vl.clone(),object:r}}function Gl(r,t,e,n,i,s,o,a,l,c){r.getVertexAttribute("position",a,Dl),r.getVertexAttribute("position",l,Fl),r.getVertexAttribute("position",c,Bl);let h=Ny(r,t,e,n,Dl,Fl,Bl,Tp);if(h){let u=new k;$r.getBarycoord(Tp,Dl,Fl,Bl,u),i&&(r.getVertexAttribute("uv",a,Ul),r.getVertexAttribute("uv",l,Ol),r.getVertexAttribute("uv",c,zl),h.uv=new nt().addScaledVector(Ul,u.x).addScaledVector(Ol,u.y).addScaledVector(zl,u.z)),s&&(r.getVertexAttribute("uv1",a,Ul),r.getVertexAttribute("uv1",l,Ol),r.getVertexAttribute("uv1",c,zl),h.uv1=new nt().addScaledVector(Ul,u.x).addScaledVector(Ol,u.y).addScaledVector(zl,u.z)),o&&(r.getVertexAttribute("normal",a,wp),r.getVertexAttribute("normal",l,Mp),r.getVertexAttribute("normal",c,Sp),h.normal=new k().addScaledVector(wp,u.x).addScaledVector(Mp,u.y).addScaledVector(Sp,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new k,materialIndex:0};$r.getNormal(Dl,Fl,Bl,d.normal),h.face=d,h.barycoord=u}return h}var Qo=class extends Rn{constructor(t=null,e=1,n=1,i,s,o,a,l,c=Ge,h=Ge,u,d){super(null,o,a,l,c,h,i,s,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ta=class extends Ae{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Or=new ue,Ap=new ue,Hl=[],Ep=new Ii,Dy=new ue,No=new de,Do=new Pi,gs=class extends de{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ta(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Dy)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ii),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Or),Ep.copy(t.boundingBox).applyMatrix4(Or),this.boundingBox.union(Ep)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Or),Do.copy(t.boundingSphere).applyMatrix4(Or),this.boundingSphere.union(Do)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,o=t*s+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(No.geometry=this.geometry,No.material=this.material,No.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Do.copy(this.boundingSphere),Do.applyMatrix4(n),t.ray.intersectsSphere(Do)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Or),Ap.multiplyMatrices(n,Or),No.matrixWorld=Ap,No.raycast(t,Hl);for(let o=0,a=Hl.length;o<a;o++){let l=Hl[o];l.instanceId=s,l.object=this,e.push(l)}Hl.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new ta(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Qo(new Float32Array(i*this.count),i,this.count,ao,Xn));let s=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=i*t;return s[l]=a,s.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Xs=new Pi,Fy=new nt(.5,.5),Wl=new k,xs=class{constructor(t=new di,e=new di,n=new di,i=new di,s=new di,o=new di){this.planes=[t,e,n,i,s,o]}set(t,e,n,i,s,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Jn,n=!1){let i=this.planes,s=t.elements,o=s[0],a=s[1],l=s[2],c=s[3],h=s[4],u=s[5],d=s[6],f=s[7],m=s[8],v=s[9],g=s[10],x=s[11],y=s[12],w=s[13],b=s[14],A=s[15];if(i[0].setComponents(c-o,f-h,x-m,A-y).normalize(),i[1].setComponents(c+o,f+h,x+m,A+y).normalize(),i[2].setComponents(c+a,f+u,x+v,A+w).normalize(),i[3].setComponents(c-a,f-u,x-v,A-w).normalize(),n)i[4].setComponents(l,d,g,b).normalize(),i[5].setComponents(c-l,f-d,x-g,A-b).normalize();else if(i[4].setComponents(c-l,f-d,x-g,A-b).normalize(),e===Jn)i[5].setComponents(c+l,f+d,x+g,A+b).normalize();else if(e===Wr)i[5].setComponents(l,d,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Xs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Xs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Xs)}intersectsSprite(t){Xs.center.set(0,0,0);let e=Fy.distanceTo(t.center);return Xs.radius=.7071067811865476+e,Xs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Xs)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Wl.x=i.normal.x>0?t.max.x:t.min.x,Wl.y=i.normal.y>0?t.max.y:t.min.y,Wl.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Wl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Cp=new ue,gc=class r{constructor(){this.coordinateSystem=Jn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let s=e[i];Cp.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[i]===void 0&&(n[i]=new xs),n[i].setFromProjectionMatrix(Cp,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new xs),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new r().copy(this)}};var jr=class extends fi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new St(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},xc=new k,vc=new k,Rp=new ue,Fo=new Kr,ql=new Pi,Gu=new k,Ip=new k,yc=class extends rn{constructor(t=new _e,e=new jr){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)xc.fromBufferAttribute(e,i-1),vc.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=xc.distanceTo(vc);t.setAttribute("lineDistance",new Jt(n,1))}else Gt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ql.copy(n.boundingSphere),ql.applyMatrix4(i),ql.radius+=s,t.ray.intersectsSphere(ql)===!1)return;Rp.copy(i).invert(),Fo.copy(t.ray).applyMatrix4(Rp);let a=s/i.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let v=f,g=m-1;v<g;v+=c){let x=h.getX(v),y=h.getX(v+1),w=Xl(this,t,Fo,l,x,y,v);w&&e.push(w)}if(this.isLineLoop){let v=h.getX(m-1),g=h.getX(f),x=Xl(this,t,Fo,l,v,g,m-1);x&&e.push(x)}}else{let f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let v=f,g=m-1;v<g;v+=c){let x=Xl(this,t,Fo,l,v,v+1,v);x&&e.push(x)}if(this.isLineLoop){let v=Xl(this,t,Fo,l,m-1,f,m-1);v&&e.push(v)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function Xl(r,t,e,n,i,s,o){let a=r.geometry.attributes.position;if(xc.fromBufferAttribute(a,i),vc.fromBufferAttribute(a,s),e.distanceSqToSegment(xc,vc,Gu,Ip)>n)return;Gu.applyMatrix4(r.matrixWorld);let c=t.ray.origin.distanceTo(Gu);if(!(c<t.near||c>t.far))return{distance:c,point:Ip.clone().applyMatrix4(r.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:r}}var Pp=new k,Lp=new k,ea=class extends yc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)Pp.fromBufferAttribute(e,i),Lp.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Pp.distanceTo(Lp);t.setAttribute("lineDistance",new Jt(n,1))}else Gt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var vs=class extends fi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new St(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Np=new ue,ju=new Kr,Yl=new Pi,$l=new k,Ks=class extends rn{constructor(t=new _e,e=new vs){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Yl.copy(n.boundingSphere),Yl.applyMatrix4(i),Yl.radius+=s,t.ray.intersectsSphere(Yl)===!1)return;Np.copy(i).invert(),ju.copy(t.ray).applyMatrix4(Np);let a=s/i.getMaxScaleOnAxis(),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let m=d,v=f;m<v;m++){let g=c.getX(m);$l.fromBufferAttribute(u,g),Dp($l,g,l,i,t,e,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let m=d,v=f;m<v;m++)$l.fromBufferAttribute(u,m),Dp($l,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function Dp(r,t,e,n,i,s,o){let a=ju.distanceSqToPoint(r);if(a<e){let l=new k;ju.closestPointToPoint(r,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;s.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var na=class extends Rn{constructor(t=[],e=ts,n,i,s,o,a,l,c,h){super(t,e,n,i,s,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},js=class extends Rn{constructor(t,e,n,i,s,o,a,l,c){super(t,e,n,i,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ji=class extends Rn{constructor(t,e,n=pi,i,s,o,a=Ge,l=Ge,c,h=Ci,u=1){if(h!==Ci&&h!==Di)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,s,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Xr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ia=class extends ji{constructor(t,e=pi,n=ts,i,s,o=Ge,a=Ge,l,c=Ci){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,s,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},sa=class extends Rn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Vn=class r extends _e{constructor(t=1,e=1,n=1,i=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:o};let a=this;i=Math.floor(i),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,e,t,o,s,0),m("z","y","x",1,-1,n,e,-t,o,s,1),m("x","z","y",1,1,t,n,e,i,o,2),m("x","z","y",1,-1,t,n,-e,i,o,3),m("x","y","z",1,-1,t,e,n,i,s,4),m("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(u,2));function m(v,g,x,y,w,b,A,M,p,_,T){let S=b/p,P=A/_,L=b/2,C=A/2,N=M/2,D=p+1,F=_+1,z=0,W=0,V=new k;for(let $=0;$<F;$++){let st=$*P-C;for(let et=0;et<D;et++){let zt=et*S-L;V[v]=zt*y,V[g]=st*w,V[x]=N,c.push(V.x,V.y,V.z),V[v]=0,V[g]=0,V[x]=M>0?1:-1,h.push(V.x,V.y,V.z),u.push(et/p),u.push(1-$/_),z+=1}}for(let $=0;$<_;$++)for(let st=0;st<p;st++){let et=d+st+D*$,zt=d+st+D*($+1),K=d+(st+1)+D*($+1),pt=d+(st+1)+D*$;l.push(et,zt,pt),l.push(zt,K,pt),W+=6}a.addGroup(f,W,T),f+=W,d+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ra=class r extends _e{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let s=[],o=[],a=[],l=[],c=new k,h=new nt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new Jt(o,3)),this.setAttribute("normal",new Jt(a,3)),this.setAttribute("uv",new Jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ys=class r extends _e{constructor(t=1,e=1,n=1,i=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};let c=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],d=[],f=[],m=0,v=[],g=n/2,x=0;y(),o===!1&&(t>0&&w(!0),e>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new Jt(u,3)),this.setAttribute("normal",new Jt(d,3)),this.setAttribute("uv",new Jt(f,2));function y(){let b=new k,A=new k,M=0,p=(e-t)/n;for(let _=0;_<=s;_++){let T=[],S=_/s,P=S*(e-t)+t;for(let L=0;L<=i;L++){let C=L/i,N=C*l+a,D=Math.sin(N),F=Math.cos(N);A.x=P*D,A.y=-S*n+g,A.z=P*F,u.push(A.x,A.y,A.z),b.set(D,p,F).normalize(),d.push(b.x,b.y,b.z),f.push(C,1-S),T.push(m++)}v.push(T)}for(let _=0;_<i;_++)for(let T=0;T<s;T++){let S=v[T][_],P=v[T+1][_],L=v[T+1][_+1],C=v[T][_+1];(t>0||T!==0)&&(h.push(S,P,C),M+=3),(e>0||T!==s-1)&&(h.push(P,L,C),M+=3)}c.addGroup(x,M,0),x+=M}function w(b){let A=m,M=new nt,p=new k,_=0,T=b===!0?t:e,S=b===!0?1:-1;for(let L=1;L<=i;L++)u.push(0,g*S,0),d.push(0,S,0),f.push(.5,.5),m++;let P=m;for(let L=0;L<=i;L++){let N=L/i*l+a,D=Math.cos(N),F=Math.sin(N);p.x=T*F,p.y=g*S,p.z=T*D,u.push(p.x,p.y,p.z),d.push(0,S,0),M.x=D*.5+.5,M.y=F*.5*S+.5,f.push(M.x,M.y),m++}for(let L=0;L<i;L++){let C=A+L,N=P+L;b===!0?h.push(N,N+1,C):h.push(N+1,N,C),_+=3}c.addGroup(x,_,b===!0?1:2),x+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Jr=class r extends ys{constructor(t=1,e=1,n=32,i=1,s=!1,o=0,a=Math.PI*2){super(0,t,e,n,i,s,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:o,thetaLength:a}}static fromJSON(t){return new r(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},_c=class r extends _e{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let s=[],o=[];a(i),c(n),h(),this.setAttribute("position",new Jt(s,3)),this.setAttribute("normal",new Jt(s.slice(),3)),this.setAttribute("uv",new Jt(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let w=new k,b=new k,A=new k;for(let M=0;M<e.length;M+=3)f(e[M+0],w),f(e[M+1],b),f(e[M+2],A),l(w,b,A,y)}function l(y,w,b,A){let M=A+1,p=[];for(let _=0;_<=M;_++){p[_]=[];let T=y.clone().lerp(b,_/M),S=w.clone().lerp(b,_/M),P=M-_;for(let L=0;L<=P;L++)L===0&&_===M?p[_][L]=T:p[_][L]=T.clone().lerp(S,L/P)}for(let _=0;_<M;_++)for(let T=0;T<2*(M-_)-1;T++){let S=Math.floor(T/2);T%2===0?(d(p[_][S+1]),d(p[_+1][S]),d(p[_][S])):(d(p[_][S+1]),d(p[_+1][S+1]),d(p[_+1][S]))}}function c(y){let w=new k;for(let b=0;b<s.length;b+=3)w.x=s[b+0],w.y=s[b+1],w.z=s[b+2],w.normalize().multiplyScalar(y),s[b+0]=w.x,s[b+1]=w.y,s[b+2]=w.z}function h(){let y=new k;for(let w=0;w<s.length;w+=3){y.x=s[w+0],y.y=s[w+1],y.z=s[w+2];let b=g(y)/2/Math.PI+.5,A=x(y)/Math.PI+.5;o.push(b,1-A)}m(),u()}function u(){for(let y=0;y<o.length;y+=6){let w=o[y+0],b=o[y+2],A=o[y+4],M=Math.max(w,b,A),p=Math.min(w,b,A);M>.9&&p<.1&&(w<.2&&(o[y+0]+=1),b<.2&&(o[y+2]+=1),A<.2&&(o[y+4]+=1))}}function d(y){s.push(y.x,y.y,y.z)}function f(y,w){let b=y*3;w.x=t[b+0],w.y=t[b+1],w.z=t[b+2]}function m(){let y=new k,w=new k,b=new k,A=new k,M=new nt,p=new nt,_=new nt;for(let T=0,S=0;T<s.length;T+=9,S+=6){y.set(s[T+0],s[T+1],s[T+2]),w.set(s[T+3],s[T+4],s[T+5]),b.set(s[T+6],s[T+7],s[T+8]),M.set(o[S+0],o[S+1]),p.set(o[S+2],o[S+3]),_.set(o[S+4],o[S+5]),A.copy(y).add(w).add(b).divideScalar(3);let P=g(A);v(M,S+0,y,P),v(p,S+2,w,P),v(_,S+4,b,P)}}function v(y,w,b,A){A<0&&y.x===1&&(o[w]=y.x-1),b.x===0&&b.z===0&&(o[w]=A/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function x(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.vertices,t.indices,t.radius,t.detail)}};var Gn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Gt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),s=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,s=n.length,o;e?o=e:o=t*n[s-1];let a=0,l=s-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(s-1);let h=n[i],d=n[i+1]-h,f=(o-h)/d;return(i+f)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);let o=this.getPoint(i),a=this.getPoint(s),l=e||(o.isVector2?new nt:new k);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new k,i=[],s=[],o=[],a=new k,l=new ue;for(let f=0;f<=t;f++){let m=f/t;i[f]=this.getTangentAt(m,new k)}s[0]=new k,o[0]=new k;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),o[0].crossVectors(i[0],s[0]);for(let f=1;f<=t;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(ie(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(a,m))}o[f].crossVectors(i[f],s[f])}if(e===!0){let f=Math.acos(ie(s[0].dot(s[t]),-1,1));f/=t,i[0].dot(a.crossVectors(s[0],s[t]))>0&&(f=-f);for(let m=1;m<=t;m++)s[m].applyMatrix4(l.makeRotationAxis(i[m],f*m)),o[m].crossVectors(i[m],s[m])}return{tangents:i,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Qr=class extends Gn{constructor(t=0,e=0,n=1,i=1,s=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new nt){let n=e,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(o?s=0:s=i),this.aClockwise===!0&&!o&&(s===i?s=-i:s=s-i);let a=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},bc=class extends Qr{constructor(t,e,n,i,s,o){super(t,e,n,n,i,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Rd(){let r=0,t=0,e=0,n=0;function i(s,o,a,l){r=s,t=a,e=-3*s+3*o-2*a-l,n=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){i(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,h,u){let d=(o-s)/c-(a-s)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,i(o,a,d,f)},calc:function(s){let o=s*s,a=o*s;return r+t*s+e*o+n*a}}}var Fp=new k,Bp=new k,Hu=new Rd,Wu=new Rd,qu=new Rd,Js=class extends Gn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new k){let n=e,i=this.points,s=i.length,o=(s-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%s]:(Bp.subVectors(i[0],i[1]).add(i[0]),c=Bp);let u=i[a%s],d=i[(a+1)%s];if(this.closed||a+2<s?h=i[(a+2)%s]:(Fp.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=Fp),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),Hu.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,v,g),Wu.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,v,g),qu.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,v,g)}else this.curveType==="catmullrom"&&(Hu.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Wu.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),qu.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Hu.calc(l),Wu.calc(l),qu.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new k().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Up(r,t,e,n,i){let s=(n-t)*.5,o=(i-e)*.5,a=r*r,l=r*a;return(2*e-2*n+s+o)*l+(-3*e+3*n-2*s-o)*a+s*r+e}function By(r,t){let e=1-r;return e*e*t}function Uy(r,t){return 2*(1-r)*r*t}function Oy(r,t){return r*r*t}function zo(r,t,e,n){return By(r,t)+Uy(r,e)+Oy(r,n)}function zy(r,t){let e=1-r;return e*e*e*t}function ky(r,t){let e=1-r;return 3*e*e*r*t}function Vy(r,t){return 3*(1-r)*r*r*t}function Gy(r,t){return r*r*r*t}function ko(r,t,e,n,i){return zy(r,t)+ky(r,e)+Vy(r,n)+Gy(r,i)}var oa=class extends Gn{constructor(t=new nt,e=new nt,n=new nt,i=new nt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new nt){let n=e,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(ko(t,i.x,s.x,o.x,a.x),ko(t,i.y,s.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},wc=class extends Gn{constructor(t=new k,e=new k,n=new k,i=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new k){let n=e,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(ko(t,i.x,s.x,o.x,a.x),ko(t,i.y,s.y,o.y,a.y),ko(t,i.z,s.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},aa=class extends Gn{constructor(t=new nt,e=new nt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new nt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new nt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Mc=class extends Gn{constructor(t=new k,e=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new k){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new k){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},la=class extends Gn{constructor(t=new nt,e=new nt,n=new nt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new nt){let n=e,i=this.v0,s=this.v1,o=this.v2;return n.set(zo(t,i.x,s.x,o.x),zo(t,i.y,s.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Sc=class extends Gn{constructor(t=new k,e=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new k){let n=e,i=this.v0,s=this.v1,o=this.v2;return n.set(zo(t,i.x,s.x,o.x),zo(t,i.y,s.y,o.y),zo(t,i.z,s.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ca=class extends Gn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new nt){let n=e,i=this.points,s=(i.length-1)*t,o=Math.floor(s),a=s-o,l=i[o===0?o:o-1],c=i[o],h=i[o>i.length-2?i.length-1:o+1],u=i[o>i.length-3?i.length-1:o+2];return n.set(Up(a,l.x,c.x,h.x,u.x),Up(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new nt().fromArray(i))}return this}},Ju=Object.freeze({__proto__:null,ArcCurve:bc,CatmullRomCurve3:Js,CubicBezierCurve:oa,CubicBezierCurve3:wc,EllipseCurve:Qr,LineCurve:aa,LineCurve3:Mc,QuadraticBezierCurve:la,QuadraticBezierCurve3:Sc,SplineCurve:ca}),Tc=class extends Gn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ju[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let o=i[s]-n,a=this.curves[s],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,s=this.curves;i<s.length;i++){let o=s[i],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new Ju[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},ha=class extends Tc{constructor(t){super(),this.type="Path",this.currentPoint=new nt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new aa(this.currentPoint.clone(),new nt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let s=new la(this.currentPoint.clone(),new nt(t,e),new nt(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,s,o){let a=new oa(this.currentPoint.clone(),new nt(t,e),new nt(n,i),new nt(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ca(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,s,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,i,s,o),this}absarc(t,e,n,i,s,o){return this.absellipse(t,e,n,n,i,s,o),this}ellipse(t,e,n,i,s,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,s,o,a,l),this}absellipse(t,e,n,i,s,o,a,l){let c=new Qr(t,e,n,i,s,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Hn=class extends ha{constructor(t){super(t),this.uuid=is(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new ha().fromJSON(i))}return this}};function Hy(r,t,e=2){let n=t&&t.length,i=n?t[0]*e:r.length,s=L0(r,0,i,e,!0),o=[];if(!s||s.next===s.prev)return o;let a,l,c;if(n&&(s=$y(r,t,s,e)),r.length>80*e){a=r[0],l=r[1];let h=a,u=l;for(let d=e;d<i;d+=e){let f=r[d],m=r[d+1];f<a&&(a=f),m<l&&(l=m),f>h&&(h=f),m>u&&(u=m)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return ua(s,o,e,a,l,c,0),o}function L0(r,t,e,n,i){let s;if(i===r_(r,t,e,n)>0)for(let o=t;o<e;o+=n)s=Op(o/n|0,r[o],r[o+1],s);else for(let o=e-n;o>=t;o-=n)s=Op(o/n|0,r[o],r[o+1],s);return s&&to(s,s.next)&&(fa(s),s=s.next),s}function Qs(r,t){if(!r)return r;t||(t=r);let e=r,n;do if(n=!1,!e.steiner&&(to(e,e.next)||Ve(e.prev,e,e.next)===0)){if(fa(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ua(r,t,e,n,i,s,o){if(!r)return;!o&&s&&Qy(r,n,i,s);let a=r;for(;r.prev!==r.next;){let l=r.prev,c=r.next;if(s?qy(r,n,i,s):Wy(r)){t.push(l.i,r.i,c.i),fa(r),r=c.next,a=c.next;continue}if(r=c,r===a){o?o===1?(r=Xy(Qs(r),t),ua(r,t,e,n,i,s,2)):o===2&&Yy(r,t,e,n,i,s):ua(Qs(r),t,e,n,i,s,1);break}}}function Wy(r){let t=r.prev,e=r,n=r.next;if(Ve(t,e,n)>=0)return!1;let i=t.x,s=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=Math.min(i,s,o),u=Math.min(a,l,c),d=Math.max(i,s,o),f=Math.max(a,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Bo(i,a,s,l,o,c,m.x,m.y)&&Ve(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function qy(r,t,e,n){let i=r.prev,s=r,o=r.next;if(Ve(i,s,o)>=0)return!1;let a=i.x,l=s.x,c=o.x,h=i.y,u=s.y,d=o.y,f=Math.min(a,l,c),m=Math.min(h,u,d),v=Math.max(a,l,c),g=Math.max(h,u,d),x=Qu(f,m,t,e,n),y=Qu(v,g,t,e,n),w=r.prevZ,b=r.nextZ;for(;w&&w.z>=x&&b&&b.z<=y;){if(w.x>=f&&w.x<=v&&w.y>=m&&w.y<=g&&w!==i&&w!==o&&Bo(a,h,l,u,c,d,w.x,w.y)&&Ve(w.prev,w,w.next)>=0||(w=w.prevZ,b.x>=f&&b.x<=v&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Bo(a,h,l,u,c,d,b.x,b.y)&&Ve(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;w&&w.z>=x;){if(w.x>=f&&w.x<=v&&w.y>=m&&w.y<=g&&w!==i&&w!==o&&Bo(a,h,l,u,c,d,w.x,w.y)&&Ve(w.prev,w,w.next)>=0)return!1;w=w.prevZ}for(;b&&b.z<=y;){if(b.x>=f&&b.x<=v&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Bo(a,h,l,u,c,d,b.x,b.y)&&Ve(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Xy(r,t){let e=r;do{let n=e.prev,i=e.next.next;!to(n,i)&&D0(n,e,e.next,i)&&da(n,i)&&da(i,n)&&(t.push(n.i,e.i,i.i),fa(e),fa(e.next),e=r=i),e=e.next}while(e!==r);return Qs(e)}function Yy(r,t,e,n,i,s){let o=r;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&n_(o,a)){let l=F0(o,a);o=Qs(o,o.next),l=Qs(l,l.next),ua(o,t,e,n,i,s,0),ua(l,t,e,n,i,s,0);return}a=a.next}o=o.next}while(o!==r)}function $y(r,t,e,n){let i=[];for(let s=0,o=t.length;s<o;s++){let a=t[s]*n,l=s<o-1?t[s+1]*n:r.length,c=L0(r,a,l,n,!1);c===c.next&&(c.steiner=!0),i.push(e_(c))}i.sort(Zy);for(let s=0;s<i.length;s++)e=Ky(i[s],e);return e}function Zy(r,t){let e=r.x-t.x;if(e===0&&(e=r.y-t.y,e===0)){let n=(r.next.y-r.y)/(r.next.x-r.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Ky(r,t){let e=jy(r,t);if(!e)return t;let n=F0(e,r);return Qs(n,n.next),Qs(e,e.next)}function jy(r,t){let e=t,n=r.x,i=r.y,s=-1/0,o;if(to(r,e))return e;do{if(to(r,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>s&&(s=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;e=o;do{if(n>=e.x&&e.x>=l&&n!==e.x&&N0(i<c?n:s,i,l,c,i<c?s:n,i,e.x,e.y)){let u=Math.abs(i-e.y)/(n-e.x);da(e,r)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&Jy(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function Jy(r,t){return Ve(r.prev,r,t.prev)<0&&Ve(t.next,r,r.next)<0}function Qy(r,t,e,n){let i=r;do i.z===0&&(i.z=Qu(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==r);i.prevZ.nextZ=null,i.prevZ=null,t_(i)}function t_(r){let t,e=1;do{let n=r,i;r=null;let s=null;for(t=0;n;){t++;let o=n,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,l--),s?s.nextZ=i:r=i,i.prevZ=s,s=i;n=o}s.nextZ=null,e*=2}while(t>1);return r}function Qu(r,t,e,n,i){return r=(r-e)*i|0,t=(t-n)*i|0,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,r=(r|r<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,r|t<<1}function e_(r){let t=r,e=r;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==r);return e}function N0(r,t,e,n,i,s,o,a){return(i-o)*(t-a)>=(r-o)*(s-a)&&(r-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(s-a)>=(i-o)*(n-a)}function Bo(r,t,e,n,i,s,o,a){return!(r===o&&t===a)&&N0(r,t,e,n,i,s,o,a)}function n_(r,t){return r.next.i!==t.i&&r.prev.i!==t.i&&!i_(r,t)&&(da(r,t)&&da(t,r)&&s_(r,t)&&(Ve(r.prev,r,t.prev)||Ve(r,t.prev,t))||to(r,t)&&Ve(r.prev,r,r.next)>0&&Ve(t.prev,t,t.next)>0)}function Ve(r,t,e){return(t.y-r.y)*(e.x-t.x)-(t.x-r.x)*(e.y-t.y)}function to(r,t){return r.x===t.x&&r.y===t.y}function D0(r,t,e,n){let i=Kl(Ve(r,t,e)),s=Kl(Ve(r,t,n)),o=Kl(Ve(e,n,r)),a=Kl(Ve(e,n,t));return!!(i!==s&&o!==a||i===0&&Zl(r,e,t)||s===0&&Zl(r,n,t)||o===0&&Zl(e,r,n)||a===0&&Zl(e,t,n))}function Zl(r,t,e){return t.x<=Math.max(r.x,e.x)&&t.x>=Math.min(r.x,e.x)&&t.y<=Math.max(r.y,e.y)&&t.y>=Math.min(r.y,e.y)}function Kl(r){return r>0?1:r<0?-1:0}function i_(r,t){let e=r;do{if(e.i!==r.i&&e.next.i!==r.i&&e.i!==t.i&&e.next.i!==t.i&&D0(e,e.next,r,t))return!0;e=e.next}while(e!==r);return!1}function da(r,t){return Ve(r.prev,r,r.next)<0?Ve(r,t,r.next)>=0&&Ve(r,r.prev,t)>=0:Ve(r,t,r.prev)<0||Ve(r,r.next,t)<0}function s_(r,t){let e=r,n=!1,i=(r.x+t.x)/2,s=(r.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&i<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==r);return n}function F0(r,t){let e=td(r.i,r.x,r.y),n=td(t.i,t.x,t.y),i=r.next,s=t.prev;return r.next=t,t.prev=r,e.next=i,i.prev=e,n.next=e,e.prev=n,s.next=n,n.prev=s,n}function Op(r,t,e,n){let i=td(r,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function fa(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function td(r,t,e){return{i:r,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function r_(r,t,e,n){let i=0;for(let s=t,o=e-n;s<e;s+=n)i+=(r[o]-r[s])*(r[s+1]+r[o+1]),o=s;return i}var ed=class{static triangulate(t,e,n=2){return Hy(t,e,n)}},Ys=class r{static area(t){let e=t.length,n=0;for(let i=e-1,s=0;s<e;i=s++)n+=t[i].x*t[s].y-t[s].x*t[i].y;return n*.5}static isClockWise(t){return r.area(t)<0}static triangulateShape(t,e){let n=[],i=[],s=[];zp(t),kp(n,t);let o=t.length;e.forEach(zp);for(let l=0;l<e.length;l++)i.push(o),o+=e[l].length,kp(n,e[l]);let a=ed.triangulate(n,i);for(let l=0;l<a.length;l+=3)s.push(a.slice(l,l+3));return s}};function zp(r){let t=r.length;t>2&&r[t-1].equals(r[0])&&r.pop()}function kp(r,t){for(let e=0;e<t.length;e++)r.push(t[e].x),r.push(t[e].y)}var ti=class r extends _e{constructor(t=new Hn([new nt(.5,.5),new nt(-.5,.5),new nt(-.5,-.5),new nt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],s=[];for(let a=0,l=t.length;a<l;a++){let c=t[a];o(c)}this.setAttribute("position",new Jt(i,3)),this.setAttribute("uv",new Jt(s,2)),this.computeVertexNormals();function o(a){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,x=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:o_,w,b=!1,A,M,p,_;if(x){w=x.getSpacedPoints(h),b=!0,d=!1;let it=x.isCatmullRomCurve3?x.closed:!1;A=x.computeFrenetFrames(h,it),M=new k,p=new k,_=new k}d||(g=0,f=0,m=0,v=0);let T=a.extractPoints(c),S=T.shape,P=T.holes;!Ys.isClockWise(S)&&(S=S.reverse());for(let it=0,dt=P.length;it<dt;it++){let ct=P[it];Ys.isClockWise(ct)&&(P[it]=ct.reverse())}function C(it){let ct=10000000000000001e-36,Ct=it[0];for(let vt=1;vt<=it.length;vt++){let Qt=vt%it.length,Ut=it[Qt],ae=Ut.x-Ct.x,fe=Ut.y-Ct.y,be=ae*ae+fe*fe,H=Math.max(Math.abs(Ut.x),Math.abs(Ut.y),Math.abs(Ct.x),Math.abs(Ct.y)),je=ct*H*H;if(be<=je){it.splice(Qt,1),vt--;continue}Ct=Ut}}C(S),P.forEach(C);let N=P.length,D=S;for(let it=0;it<N;it++){let dt=P[it];S=S.concat(dt)}function F(it,dt,ct){return dt||qt("ExtrudeGeometry: vec does not exist"),it.clone().addScaledVector(dt,ct)}let z=S.length;function W(it,dt,ct){let Ct,vt,Qt,Ut=it.x-dt.x,ae=it.y-dt.y,fe=ct.x-it.x,be=ct.y-it.y,H=Ut*Ut+ae*ae,je=Ut*be-ae*fe;if(Math.abs(je)>Number.EPSILON){let le=Math.sqrt(H),Re=Math.sqrt(fe*fe+be*be),ht=dt.x-ae/le,qe=dt.y+Ut/le,Wt=ct.x-be/Re,Zt=ct.y+fe/Re,B=((Wt-ht)*be-(Zt-qe)*fe)/(Ut*be-ae*fe);Ct=ht+Ut*B-it.x,vt=qe+ae*B-it.y;let R=Ct*Ct+vt*vt;if(R<=2)return new nt(Ct,vt);Qt=Math.sqrt(R/2)}else{let le=!1;Ut>Number.EPSILON?fe>Number.EPSILON&&(le=!0):Ut<-Number.EPSILON?fe<-Number.EPSILON&&(le=!0):Math.sign(ae)===Math.sign(be)&&(le=!0),le?(Ct=-ae,vt=Ut,Qt=Math.sqrt(H)):(Ct=Ut,vt=ae,Qt=Math.sqrt(H/2))}return new nt(Ct/Qt,vt/Qt)}let V=[];for(let it=0,dt=D.length,ct=dt-1,Ct=it+1;it<dt;it++,ct++,Ct++)ct===dt&&(ct=0),Ct===dt&&(Ct=0),V[it]=W(D[it],D[ct],D[Ct]);let $=[],st,et=V.concat();for(let it=0,dt=N;it<dt;it++){let ct=P[it];st=[];for(let Ct=0,vt=ct.length,Qt=vt-1,Ut=Ct+1;Ct<vt;Ct++,Qt++,Ut++)Qt===vt&&(Qt=0),Ut===vt&&(Ut=0),st[Ct]=W(ct[Ct],ct[Qt],ct[Ut]);$.push(st),et=et.concat(st)}let zt;if(g===0)zt=Ys.triangulateShape(D,P);else{let it=[],dt=[];for(let ct=0;ct<g;ct++){let Ct=ct/g,vt=f*Math.cos(Ct*Math.PI/2),Qt=m*Math.sin(Ct*Math.PI/2)+v;for(let Ut=0,ae=D.length;Ut<ae;Ut++){let fe=F(D[Ut],V[Ut],Qt);Vt(fe.x,fe.y,-vt),Ct===0&&it.push(fe)}for(let Ut=0,ae=N;Ut<ae;Ut++){let fe=P[Ut];st=$[Ut];let be=[];for(let H=0,je=fe.length;H<je;H++){let le=F(fe[H],st[H],Qt);Vt(le.x,le.y,-vt),Ct===0&&be.push(le)}Ct===0&&dt.push(be)}}zt=Ys.triangulateShape(it,dt)}let K=zt.length,pt=m+v;for(let it=0;it<z;it++){let dt=d?F(S[it],et[it],pt):S[it];b?(p.copy(A.normals[0]).multiplyScalar(dt.x),M.copy(A.binormals[0]).multiplyScalar(dt.y),_.copy(w[0]).add(p).add(M),Vt(_.x,_.y,_.z)):Vt(dt.x,dt.y,0)}for(let it=1;it<=h;it++)for(let dt=0;dt<z;dt++){let ct=d?F(S[dt],et[dt],pt):S[dt];b?(p.copy(A.normals[it]).multiplyScalar(ct.x),M.copy(A.binormals[it]).multiplyScalar(ct.y),_.copy(w[it]).add(p).add(M),Vt(_.x,_.y,_.z)):Vt(ct.x,ct.y,u/h*it)}for(let it=g-1;it>=0;it--){let dt=it/g,ct=f*Math.cos(dt*Math.PI/2),Ct=m*Math.sin(dt*Math.PI/2)+v;for(let vt=0,Qt=D.length;vt<Qt;vt++){let Ut=F(D[vt],V[vt],Ct);Vt(Ut.x,Ut.y,u+ct)}for(let vt=0,Qt=P.length;vt<Qt;vt++){let Ut=P[vt];st=$[vt];for(let ae=0,fe=Ut.length;ae<fe;ae++){let be=F(Ut[ae],st[ae],Ct);b?Vt(be.x,be.y+w[h-1].y,w[h-1].x+ct):Vt(be.x,be.y,u+ct)}}}Et(),Ot();function Et(){let it=i.length/3;if(d){let dt=0,ct=z*dt;for(let Ct=0;Ct<K;Ct++){let vt=zt[Ct];De(vt[2]+ct,vt[1]+ct,vt[0]+ct)}dt=h+g*2,ct=z*dt;for(let Ct=0;Ct<K;Ct++){let vt=zt[Ct];De(vt[0]+ct,vt[1]+ct,vt[2]+ct)}}else{for(let dt=0;dt<K;dt++){let ct=zt[dt];De(ct[2],ct[1],ct[0])}for(let dt=0;dt<K;dt++){let ct=zt[dt];De(ct[0]+z*h,ct[1]+z*h,ct[2]+z*h)}}n.addGroup(it,i.length/3-it,0)}function Ot(){let it=i.length/3,dt=0;_t(D,dt),dt+=D.length;for(let ct=0,Ct=P.length;ct<Ct;ct++){let vt=P[ct];_t(vt,dt),dt+=vt.length}n.addGroup(it,i.length/3-it,1)}function _t(it,dt){let ct=it.length;for(;--ct>=0;){let Ct=ct,vt=ct-1;vt<0&&(vt=it.length-1);for(let Qt=0,Ut=h+g*2;Qt<Ut;Qt++){let ae=z*Qt,fe=z*(Qt+1),be=dt+Ct+ae,H=dt+vt+ae,je=dt+vt+fe,le=dt+Ct+fe;Ht(be,H,je,le)}}}function Vt(it,dt,ct){l.push(it),l.push(dt),l.push(ct)}function De(it,dt,ct){oe(it),oe(dt),oe(ct);let Ct=i.length/3,vt=y.generateTopUV(n,i,Ct-3,Ct-2,Ct-1);xe(vt[0]),xe(vt[1]),xe(vt[2])}function Ht(it,dt,ct,Ct){oe(it),oe(dt),oe(Ct),oe(dt),oe(ct),oe(Ct);let vt=i.length/3,Qt=y.generateSideWallUV(n,i,vt-6,vt-3,vt-2,vt-1);xe(Qt[0]),xe(Qt[1]),xe(Qt[3]),xe(Qt[1]),xe(Qt[2]),xe(Qt[3])}function oe(it){i.push(l[it*3+0]),i.push(l[it*3+1]),i.push(l[it*3+2])}function xe(it){s.push(it.x),s.push(it.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return a_(e,n,t)}static fromJSON(t,e){let n=[];for(let s=0,o=t.shapes.length;s<o;s++){let a=e[t.shapes[s]];n.push(a)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Ju[i.type]().fromJSON(i)),new r(n,t.options)}},o_={generateTopUV:function(r,t,e,n,i){let s=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new nt(s,o),new nt(a,l),new nt(c,h)]},generateSideWallUV:function(r,t,e,n,i,s){let o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[i*3],f=t[i*3+1],m=t[i*3+2],v=t[s*3],g=t[s*3+1],x=t[s*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new nt(o,1-l),new nt(c,1-u),new nt(d,1-m),new nt(v,1-x)]:[new nt(a,1-l),new nt(h,1-u),new nt(f,1-m),new nt(g,1-x)]}};function a_(r,t,e){if(e.shapes=[],Array.isArray(r))for(let n=0,i=r.length;n<i;n++){let s=r[n];e.shapes.push(s.uuid)}else e.shapes.push(r.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var eo=class r extends _c{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},pa=class r extends _e{constructor(t=[new nt(0,-.5),new nt(.5,0),new nt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ie(i,0,Math.PI*2);let s=[],o=[],a=[],l=[],c=[],h=1/e,u=new k,d=new nt,f=new k,m=new k,v=new k,g=0,x=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,x=t[y+1].y-t[y].y,f.x=x*1,f.y=-g,f.z=x*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:v.normalize(),l.push(v.x,v.y,v.z);break;default:g=t[y+1].x-t[y].x,x=t[y+1].y-t[y].y,f.x=x*1,f.y=-g,f.z=x*0,m.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(m)}for(let y=0;y<=e;y++){let w=n+y*h*i,b=Math.sin(w),A=Math.cos(w);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*b,u.y=t[M].y,u.z=t[M].x*A,o.push(u.x,u.y,u.z),d.x=y/e,d.y=M/(t.length-1),a.push(d.x,d.y);let p=l[3*M+0]*b,_=l[3*M+1],T=l[3*M+0]*A;c.push(p,_,T)}}for(let y=0;y<e;y++)for(let w=0;w<t.length-1;w++){let b=w+y*t.length,A=b,M=b+t.length,p=b+t.length+1,_=b+1;s.push(A,M,_),s.push(p,_,M)}this.setIndex(s),this.setAttribute("position",new Jt(o,3)),this.setAttribute("uv",new Jt(a,2)),this.setAttribute("normal",new Jt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.points,t.segments,t.phiStart,t.phiLength)}};var Oe=class r extends _e{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let s=t/2,o=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=t/a,d=e/l,f=[],m=[],v=[],g=[];for(let x=0;x<h;x++){let y=x*d-o;for(let w=0;w<c;w++){let b=w*u-s;m.push(b,-y,0),v.push(0,0,1),g.push(w/a),g.push(1-x/l)}}for(let x=0;x<l;x++)for(let y=0;y<a;y++){let w=y+c*x,b=y+c*(x+1),A=y+1+c*(x+1),M=y+1+c*x;f.push(w,b,M),f.push(b,A,M)}this.setIndex(f),this.setAttribute("position",new Jt(m,3)),this.setAttribute("normal",new Jt(v,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.widthSegments,t.heightSegments)}};var ma=class r extends _e{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new k,d=new k,f=[],m=[],v=[],g=[];for(let x=0;x<=n;x++){let y=[],w=x/n,b=o+w*a,A=t*Math.cos(b),M=Math.sqrt(t*t-A*A),p=0;x===0&&o===0?p=.5/e:x===n&&l===Math.PI&&(p=-.5/e);for(let _=0;_<=e;_++){let T=_/e,S=i+T*s;u.x=-M*Math.cos(S),u.y=A,u.z=M*Math.sin(S),m.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),g.push(T+p,1-w),y.push(c++)}h.push(y)}for(let x=0;x<n;x++)for(let y=0;y<e;y++){let w=h[x][y+1],b=h[x][y],A=h[x+1][y],M=h[x+1][y+1];(x!==0||o>0)&&f.push(w,b,M),(x!==n-1||l<Math.PI)&&f.push(b,A,M)}this.setIndex(f),this.setAttribute("position",new Jt(m,3)),this.setAttribute("normal",new Jt(v,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Li=class r extends _e{constructor(t=1,e=.4,n=12,i=48,s=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:s,thetaStart:o,thetaLength:a},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],d=new k,f=new k,m=new k;for(let v=0;v<=n;v++){let g=o+v/n*a;for(let x=0;x<=i;x++){let y=x/i*s;f.x=(t+e*Math.cos(g))*Math.cos(y),f.y=(t+e*Math.cos(g))*Math.sin(y),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),m.subVectors(f,d).normalize(),h.push(m.x,m.y,m.z),u.push(x/i),u.push(v/n)}}for(let v=1;v<=n;v++)for(let g=1;g<=i;g++){let x=(i+1)*v+g-1,y=(i+1)*(v-1)+g-1,w=(i+1)*(v-1)+g,b=(i+1)*v+g;l.push(x,y,b),l.push(y,w,b)}this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function or(r){let t={};for(let e in r){t[e]={};for(let n in r[e]){let i=r[e][n];if(Vp(i))i.isRenderTargetTexture?(Gt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(Vp(i[0])){let s=[];for(let o=0,a=i.length;o<a;o++)s[o]=i[o].clone();t[e][n]=s}else t[e][n]=i.slice();else t[e][n]=i}}return t}function An(r){let t={};for(let e=0;e<r.length;e++){let n=or(r[e]);for(let i in n)t[i]=n[i]}return t}function Vp(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function l_(r){let t=[];for(let e=0;e<r.length;e++)t.push(r[e].clone());return t}function Id(r){let t=r.getRenderTarget();return t===null?r.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:he.workingColorSpace}var gi={clone:or,merge:An},c_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,h_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,We=class extends fi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=c_,this.fragmentShader=h_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=or(t.uniforms),this.uniformsGroups=l_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new St().setHex(i.value);break;case"v2":this.uniforms[n].value=new nt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new k().fromArray(i.value);break;case"v4":this.uniforms[n].value=new Ee().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Kt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new ue().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},no=class extends We{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Le=class extends fi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new St(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Mh,this.normalScale=new nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},tr=class extends Le{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new nt(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new St(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new St(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new St(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return ie(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return Ln('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){Ln('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var Ac=class extends fi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=v0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ec=class extends fi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function zr(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function jl(r){return r!==void 0&&r.inTangents!==void 0&&r.outTangents!==void 0}var _s=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=s)){let a=e[1];t<a&&(n=2,s=a);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=e[--n-1],t>=s)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let o=0;o!==i;++o)e[o]=n[s+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Cc=class extends _s{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$u,endingEnd:$u}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,o=t+1,a=i[s],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Zu:s=t,a=2*e-n;break;case Ku:s=i.length-2,a=e+i[s]-i[s+1];break;default:s=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Zu:o=t,l=2*n-e;break;case Ku:o=1,l=n+i[1]-i[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-e)/(i-e),v=m*m,g=v*m,x=-d*g+2*d*v-d*m,y=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*m+1,w=(-1-f)*g+(1.5+f)*v+.5*m,b=f*g-f*v;for(let A=0;A!==a;++A)s[A]=x*o[h+A]+y*o[c+A]+w*o[l+A]+b*o[u+A];return s}},Rc=class extends _s{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==a;++d)s[d]=o[c+d]*u+o[l+d]*h;return s}},Ic=class extends _s{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Pc=class extends _s{interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(n-e)/(i-e),v=1-m;for(let g=0;g!==a;++g)s[g]=o[c+g]*v+o[l+g]*m;return s}let d=a*2,f=t-1;for(let m=0;m!==a;++m){let v=o[c+m],g=o[l+m],x=f*d+m*2,y=u[x],w=u[x+1],b=t*d+m*2,A=h[b],M=h[b+1],p=d_(n,e,y,A,i);s[m]=B0(p,v,w,M,g)}return s}};function B0(r,t,e,n,i){let s=1-r;return s*s*s*t+3*s*s*r*e+3*s*r*r*n+r*r*r*i}function u_(r,t,e,n,i){let s=1-r;return 3*s*s*(e-t)+6*s*r*(n-e)+3*r*r*(i-n)}function d_(r,t,e,n,i){let s=(r-t)/(i-t);for(let o=0;o<8;o++){let a=B0(s,t,e,n,i)-r;if(Math.abs(a)<1e-10)break;let l=u_(s,t,e,n,i);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-a/l))}return s}var Wn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=zr(e,this.TimeBufferType),this.values=zr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:zr(t.times,Array),values:zr(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),jl(t.settings)&&(n.settings={inTangents:zr(t.settings.inTangents,Array),outTangents:zr(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ic(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Rc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Cc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Pc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Vo:e=this.InterpolantFactoryMethodDiscrete;break;case uc:e=this.InterpolantFactoryMethodLinear;break;case ec:e=this.InterpolantFactoryMethodSmooth;break;case Yu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Gt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vo;case this.InterpolantFactoryMethodLinear:return uc;case this.InterpolantFactoryMethodSmooth:return ec;case this.InterpolantFactoryMethodBezier:return Yu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;jl(this.settings)&&(Gp(this.settings.inTangents,t),Gp(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;jl(this.settings)&&(Hp(this.settings.inTangents,t),Hp(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,s=0,o=i-1;for(;s!==i&&n[s]<t;)++s;for(;o!==-1&&n[o]>e;)--o;if(++o,s!==0||o!==i){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(qt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(qt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==s;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){qt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){qt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(i!==void 0&&ty(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){qt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===ec,s=t.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(i)l=!0;else{let u=a*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let v=e[u+m];if(v!==e[d+m]||v!==e[f+m]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++o}}if(s>0){t[o]=t[s];for(let a=s*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,jl(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Gp(r,t){for(let e=0,n=r.length;e!==n;e+=2)r[e]+=t}function Hp(r,t){for(let e=0,n=r.length;e!==n;e+=2)r[e]*=t}Wn.prototype.ValueTypeName="";Wn.prototype.TimeBufferType=Float32Array;Wn.prototype.ValueBufferType=Float32Array;Wn.prototype.DefaultInterpolation=uc;var bs=class extends Wn{constructor(t,e,n){super(t,e,n)}};bs.prototype.ValueTypeName="bool";bs.prototype.ValueBufferType=Array;bs.prototype.DefaultInterpolation=Vo;bs.prototype.InterpolantFactoryMethodLinear=void 0;bs.prototype.InterpolantFactoryMethodSmooth=void 0;var Lc=class extends Wn{constructor(t,e,n,i){super(t,e,n,i)}};Lc.prototype.ValueTypeName="color";var Nc=class extends Wn{constructor(t,e,n,i){super(t,e,n,i)}};Nc.prototype.ValueTypeName="number";var Dc=class extends _s{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(i-e),c=t*a;for(let h=c+a;c!==h;c+=4)kn.slerpFlat(s,0,o,c-a,o,c,l);return s}},ga=class extends Wn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Dc(this.times,this.values,this.getValueSize(),t)}};ga.prototype.ValueTypeName="quaternion";ga.prototype.InterpolantFactoryMethodSmooth=void 0;var ws=class extends Wn{constructor(t,e,n){super(t,e,n)}};ws.prototype.ValueTypeName="string";ws.prototype.ValueBufferType=Array;ws.prototype.DefaultInterpolation=Vo;ws.prototype.InterpolantFactoryMethodLinear=void 0;ws.prototype.InterpolantFactoryMethodSmooth=void 0;var Fc=class extends Wn{constructor(t,e,n,i){super(t,e,n,i)}};Fc.prototype.ValueTypeName="vector";var Bc=class{constructor(t,e,n){let i=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,s===!1&&i.onStart!==void 0&&i.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},U0=new Bc,Uc=class{constructor(t){this.manager=t!==void 0?t:U0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Uc.DEFAULT_MATERIAL_NAME="__DEFAULT";var io=class extends rn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new St(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},xa=class extends io{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(rn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new St(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Xu=new ue,Wp=new k,qp=new k,va=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new nt(512,512),this.mapType=Nn,this.map=null,this.mapPass=null,this.matrix=new ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xs,this._frameExtents=new nt(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Wp.setFromMatrixPosition(t.matrixWorld),e.position.copy(Wp),qp.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(qp),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Xu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Xu,t.coordinateSystem,t.reversedDepth);let s=this._frameExtents,o=i?i.z/s.x:1,a=i?i.w/s.y:1,l=i?i.x/s.x:0,c=i?i.y/s.y:0;t.coordinateSystem===Wr||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(Xu)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Jl=new k,Ql=new kn,Ei=new k,ya=class extends rn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ue,this.projectionMatrix=new ue,this.projectionMatrixInverse=new ue,this.coordinateSystem=Jn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Jl,Ql,Ei),Ei.x===1&&Ei.y===1&&Ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Jl,Ql,Ei.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Jl,Ql,Ei),Ei.x===1&&Ei.y===1&&Ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Jl,Ql,Ei.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},ms=new k,Xp=new nt,Yp=new nt,mn=class extends ya{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=$s*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Uo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $s*2*Math.atan(Math.tan(Uo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ms.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ms.x,ms.y).multiplyScalar(-t/ms.z),ms.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ms.x,ms.y).multiplyScalar(-t/ms.z)}getViewSize(t,e){return this.getViewBounds(t,Xp,Yp),e.subVectors(Yp,Xp)}setViewOffset(t,e,n,i,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Uo*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*i/l,e-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},nd=class extends va{constructor(){super(new mn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=$s*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(n!==e.fov||i!==e.aspect||s!==e.far)&&(e.fov=n,e.aspect=i,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},_a=class extends io{constructor(t,e,n=0,i=Math.PI/3,s=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(rn.DEFAULT_UP),this.updateMatrix(),this.target=new rn,this.distance=n,this.angle=i,this.penumbra=s,this.decay=o,this.map=null,this.shadow=new nd}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}};var Ji=class extends ya{constructor(t=-1,e=1,n=1,i=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-t,o=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},id=class extends va{constructor(){super(new Ji(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},er=class extends io{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(rn.DEFAULT_UP),this.updateMatrix(),this.target=new rn,this.shadow=new id}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var kr=-90,Vr=1,so=class extends rn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new mn(kr,Vr,t,e);i.layers=this.layers,this.add(i);let s=new mn(kr,Vr,t,e);s.layers=this.layers,this.add(s);let o=new mn(kr,Vr,t,e);o.layers=this.layers,this.add(o);let a=new mn(kr,Vr,t,e);a.layers=this.layers,this.add(a);let l=new mn(kr,Vr,t,e);l.layers=this.layers,this.add(l);let c=new mn(kr,Vr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,s,o,a,l]=e;for(let c of e)this.remove(c);if(t===Jn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Oc=class extends mn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},ba=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=f_.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function f_(){this._document.hidden===!1&&this.reset()}var Pd="\\[\\]\\.:\\/",p_=new RegExp("["+Pd+"]","g"),Ld="[^"+Pd+"]",m_="[^"+Pd.replace("\\.","")+"]",g_=/((?:WC+[\/:])*)/.source.replace("WC",Ld),x_=/(WCOD+)?/.source.replace("WCOD",m_),v_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ld),y_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ld),__=new RegExp("^"+g_+x_+v_+y_+"$"),b_=["material","materials","bones","map"],tc=["__proto__","constructor","prototype"],sd=class{constructor(t,e,n){let i=n||Ue.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ue=class r{constructor(t,e,n){this.path=e,this.parsedPath=n||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,n):new r(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(p_,"")}static parseTrackName(t){let e=__.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);b_.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Gt("PropertyBinding: No target node found for track: "+this.path+".");return}if(tc.includes(n)||tc.includes(e.objectIndex)||tc.includes(i)||tc.includes(s)){qt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){qt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){qt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){qt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){qt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){qt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){qt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){qt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[i];if(o===void 0){let c=e.nodeName;qt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){qt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){qt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}if(o[s]===void 0){qt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ue.Composite=sd;Ue.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ue.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ue.prototype.GetterByBindingType=[Ue.prototype._getValue_direct,Ue.prototype._getValue_array,Ue.prototype._getValue_arrayElement,Ue.prototype._getValue_toArray];Ue.prototype.SetterByBindingTypeAndVersioning=[[Ue.prototype._setValue_direct,Ue.prototype._setValue_direct_setNeedsUpdate,Ue.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_array,Ue.prototype._setValue_array_setNeedsUpdate,Ue.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_arrayElement,Ue.prototype._setValue_arrayElement_setNeedsUpdate,Ue.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_fromArray,Ue.prototype._setValue_fromArray_setNeedsUpdate,Ue.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var j2=new Float32Array(1);var Od=class Od{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let s=this.elements;return s[0]=t,s[2]=e,s[1]=n,s[3]=i,this}};Od.prototype.isMatrix2=!0;var rd=Od;function Nd(r,t,e,n){let i=w_(n);switch(e){case vd:return r*t;case ao:return r*t/i.components*i.byteLength;case Wc:return r*t/i.components*i.byteLength;case As:return r*t*2/i.components*i.byteLength;case qc:return r*t*2/i.components*i.byteLength;case yd:return r*t*3/i.components*i.byteLength;case mi:return r*t*4/i.components*i.byteLength;case Xc:return r*t*4/i.components*i.byteLength;case Ia:case Pa:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case La:case Na:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case $c:case Kc:return Math.max(r,16)*Math.max(t,8)/4;case Yc:case Zc:return Math.max(r,8)*Math.max(t,8)/2;case jc:case Jc:case th:case eh:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case Qc:case Da:case nh:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case ih:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case sh:return Math.floor((r+4)/5)*Math.floor((t+3)/4)*16;case rh:return Math.floor((r+4)/5)*Math.floor((t+4)/5)*16;case oh:return Math.floor((r+5)/6)*Math.floor((t+4)/5)*16;case ah:return Math.floor((r+5)/6)*Math.floor((t+5)/6)*16;case lh:return Math.floor((r+7)/8)*Math.floor((t+4)/5)*16;case ch:return Math.floor((r+7)/8)*Math.floor((t+5)/6)*16;case hh:return Math.floor((r+7)/8)*Math.floor((t+7)/8)*16;case uh:return Math.floor((r+9)/10)*Math.floor((t+4)/5)*16;case dh:return Math.floor((r+9)/10)*Math.floor((t+5)/6)*16;case fh:return Math.floor((r+9)/10)*Math.floor((t+7)/8)*16;case ph:return Math.floor((r+9)/10)*Math.floor((t+9)/10)*16;case mh:return Math.floor((r+11)/12)*Math.floor((t+9)/10)*16;case gh:return Math.floor((r+11)/12)*Math.floor((t+11)/12)*16;case xh:case vh:case yh:return Math.ceil(r/4)*Math.ceil(t/4)*16;case _h:case bh:return Math.ceil(r/4)*Math.ceil(t/4)*8;case Fa:case wh:return Math.ceil(r/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function w_(r){switch(r){case Nn:case pd:return{byteLength:1,components:1};case oo:case md:case Ke:return{byteLength:2,components:1};case Gc:case Hc:return{byteLength:2,components:4};case pi:case Vc:case Xn:return{byteLength:4,components:1};case gd:case xd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Gt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function rm(){let r=null,t=!1,e=null,n=null;function i(s,o){n=r.requestAnimationFrame(i),e(s,o)}return{start:function(){t!==!0&&e!==null&&r!==null&&(n=r.requestAnimationFrame(i),t=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){r=s}}}function S_(r){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=r.createBuffer();r.bindBuffer(c,f),r.bufferData(c,h,u),l.onUploadCallback();let m;if(h instanceof Float32Array)m=r.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=r.HALF_FLOAT;else if(h instanceof Uint16Array)m=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=r.SHORT;else if(h instanceof Uint32Array)m=r.UNSIGNED_INT;else if(h instanceof Int32Array)m=r.INT;else if(h instanceof Int8Array)m=r.BYTE;else if(h instanceof Uint8Array)m=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(r.bindBuffer(h,l),d.length===0)r.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let m=1;m<d.length;m++){let v=d[f],g=d[m];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++f,d[f]=g)}d.length=f+1;for(let m=0,v=d.length;m<v;m++){let g=d[m];r.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(r.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:s,remove:o,update:a}}var T_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,A_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,E_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,C_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,R_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,I_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,P_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,L_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,N_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,D_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,F_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,B_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,U_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,O_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,z_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,k_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,V_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,G_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,H_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,W_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,q_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,X_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Y_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,$_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Z_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,K_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,j_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,J_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Q_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,t1="gl_FragColor = linearToOutputTexel( gl_FragColor );",e1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,n1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,i1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,s1=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,r1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,o1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,a1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,l1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,c1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,h1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,u1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,d1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,f1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,p1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,m1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,g1=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,x1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,v1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,y1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,b1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,w1=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,M1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,S1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,T1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,A1=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,E1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,C1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,R1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,I1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,P1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,L1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,N1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,D1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,F1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,B1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,U1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,O1=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,z1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,V1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,G1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,H1=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,W1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,q1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,X1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Y1=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Z1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,K1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,j1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,J1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Q1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,tb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,eb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,nb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ib=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,rb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ob=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ab=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,lb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,cb=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,hb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ub=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,db=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fb=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,pb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,mb=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,gb=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xb=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vb=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,yb=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,_b=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,wb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Mb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Sb=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Tb=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ab=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Eb=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ib=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Pb=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Lb=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Nb=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Db=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ub=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ob=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,zb=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kb=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vb=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gb=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Hb=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qb=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Xb=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yb=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$b=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zb=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kb=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jb=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jb=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Qb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tw=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ew=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,nw=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,iw=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,re={alphahash_fragment:T_,alphahash_pars_fragment:A_,alphamap_fragment:E_,alphamap_pars_fragment:C_,alphatest_fragment:R_,alphatest_pars_fragment:I_,aomap_fragment:P_,aomap_pars_fragment:L_,batching_pars_vertex:N_,batching_vertex:D_,begin_vertex:F_,beginnormal_vertex:B_,bsdfs:U_,iridescence_fragment:O_,bumpmap_pars_fragment:z_,clipping_planes_fragment:k_,clipping_planes_pars_fragment:V_,clipping_planes_pars_vertex:G_,clipping_planes_vertex:H_,color_fragment:W_,color_pars_fragment:q_,color_pars_vertex:X_,color_vertex:Y_,common:$_,defaultnormal_vertex:Z_,displacementmap_pars_vertex:K_,displacementmap_vertex:j_,emissivemap_fragment:J_,emissivemap_pars_fragment:Q_,colorspace_fragment:t1,colorspace_pars_fragment:e1,envmap_fragment:n1,envmap_common_pars_fragment:i1,envmap_pars_fragment:s1,envmap_pars_vertex:r1,envmap_physical_pars_fragment:g1,envmap_vertex:o1,fog_vertex:a1,fog_pars_vertex:l1,fog_fragment:c1,fog_pars_fragment:h1,gradientmap_pars_fragment:u1,lightmap_pars_fragment:d1,lights_lambert_fragment:f1,lights_lambert_pars_fragment:p1,lights_pars_begin:m1,lights_toon_fragment:x1,lights_toon_pars_fragment:v1,lights_phong_fragment:y1,lights_phong_pars_fragment:_1,lights_physical_fragment:b1,lights_physical_pars_fragment:w1,lights_fragment_begin:M1,lights_fragment_maps:S1,lights_fragment_end:T1,lightprobes_pars_fragment:A1,logdepthbuf_fragment:E1,logdepthbuf_pars_fragment:C1,logdepthbuf_pars_vertex:R1,logdepthbuf_vertex:I1,map_fragment:P1,map_pars_fragment:L1,map_particle_fragment:N1,map_particle_pars_fragment:D1,metalnessmap_fragment:F1,metalnessmap_pars_fragment:B1,morphinstance_vertex:U1,morphcolor_vertex:O1,morphnormal_vertex:z1,morphtarget_pars_vertex:k1,morphtarget_vertex:V1,normal_fragment_begin:G1,normal_fragment_maps:H1,normal_pars_fragment:W1,normal_pars_vertex:q1,normal_vertex:X1,normalmap_pars_fragment:Y1,clearcoat_normal_fragment_begin:$1,clearcoat_normal_fragment_maps:Z1,clearcoat_pars_fragment:K1,iridescence_pars_fragment:j1,opaque_fragment:J1,packing:Q1,premultiplied_alpha_fragment:tb,project_vertex:eb,dithering_fragment:nb,dithering_pars_fragment:ib,roughnessmap_fragment:sb,roughnessmap_pars_fragment:rb,shadowmap_pars_fragment:ob,shadowmap_pars_vertex:ab,shadowmap_vertex:lb,shadowmask_pars_fragment:cb,skinbase_vertex:hb,skinning_pars_vertex:ub,skinning_vertex:db,skinnormal_vertex:fb,specularmap_fragment:pb,specularmap_pars_fragment:mb,tonemapping_fragment:gb,tonemapping_pars_fragment:xb,transmission_fragment:vb,transmission_pars_fragment:yb,uv_pars_fragment:_b,uv_pars_vertex:bb,uv_vertex:wb,worldpos_vertex:Mb,background_vert:Sb,background_frag:Tb,backgroundCube_vert:Ab,backgroundCube_frag:Eb,cube_vert:Cb,cube_frag:Rb,depth_vert:Ib,depth_frag:Pb,distance_vert:Lb,distance_frag:Nb,equirect_vert:Db,equirect_frag:Fb,linedashed_vert:Bb,linedashed_frag:Ub,meshbasic_vert:Ob,meshbasic_frag:zb,meshlambert_vert:kb,meshlambert_frag:Vb,meshmatcap_vert:Gb,meshmatcap_frag:Hb,meshnormal_vert:Wb,meshnormal_frag:qb,meshphong_vert:Xb,meshphong_frag:Yb,meshphysical_vert:$b,meshphysical_frag:Zb,meshtoon_vert:Kb,meshtoon_frag:jb,points_vert:Jb,points_frag:Qb,shadow_vert:tw,shadow_frag:ew,sprite_vert:nw,sprite_frag:iw},za=class extends He{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new na(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Vn(5,5,5),s=new We({name:"CubemapFromEquirect",uniforms:or(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:xn,blending:Qi});s.uniforms.tEquirect.value=e;let o=new de(i,s),a=e.minFilter;return e.minFilter===es&&(e.minFilter=gn),new so(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let s=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(s)}},Ch=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new so(1,10,null),this._boxMesh=new de(new Vn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===ts||t.mapping===Ts?(this._cubemapMaterial===null&&(this._cubemapMaterial=z0(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=O0(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,s=this._cubeCamera;i.material=n,s.renderTarget=t,s.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),s.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=z0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=O0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Rh(r,t,e){return new za(r,{minFilter:es,generateMipmaps:t,type:Ke,colorSpace:Go,depthBuffer:e})}function ho(r,t,e){return new We({name:r,uniforms:t,vertexShader:re.cube_vert,fragmentShader:e,side:xn,blending:Qi,depthTest:!1,depthWrite:!1})}function O0(r){return ho(r+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function z0(r){return ho(r+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var sw=256,k0=256,rw=512,Vd=class{constructor(t){this._cubeMapGenerator=new Ch(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,s=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,o=Math.min(Math.max(Ba(6/s),16),sw),a=Math.min(2*o,k0),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(s*s-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=Rh(o,!1,!1),n.texture.minFilter=gn);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=ow());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===ts||t.mapping===Ts?e[0].width||e[0].image.width:e.width/8,s=Math.min(Math.max(Ba(i),k0),rw);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Rh(s,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function ow(){return ho("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Tt={common:{diffuse:{value:new St(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new St(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new St(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new St(16777215)},opacity:{value:1},center:{value:new nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},Bi={basic:{uniforms:An([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.fog]),vertexShader:re.meshbasic_vert,fragmentShader:re.meshbasic_frag},lambert:{uniforms:An([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new St(0)},envMapIntensity:{value:1}}]),vertexShader:re.meshlambert_vert,fragmentShader:re.meshlambert_frag},phong:{uniforms:An([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new St(0)},specular:{value:new St(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:re.meshphong_vert,fragmentShader:re.meshphong_frag},standard:{uniforms:An([Tt.common,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.roughnessmap,Tt.metalnessmap,Tt.fog,Tt.lights,{emissive:{value:new St(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:re.meshphysical_vert,fragmentShader:re.meshphysical_frag},toon:{uniforms:An([Tt.common,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.gradientmap,Tt.fog,Tt.lights,{emissive:{value:new St(0)}}]),vertexShader:re.meshtoon_vert,fragmentShader:re.meshtoon_frag},matcap:{uniforms:An([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,{matcap:{value:null}}]),vertexShader:re.meshmatcap_vert,fragmentShader:re.meshmatcap_frag},points:{uniforms:An([Tt.points,Tt.fog]),vertexShader:re.points_vert,fragmentShader:re.points_frag},dashed:{uniforms:An([Tt.common,Tt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:re.linedashed_vert,fragmentShader:re.linedashed_frag},depth:{uniforms:An([Tt.common,Tt.displacementmap]),vertexShader:re.depth_vert,fragmentShader:re.depth_frag},normal:{uniforms:An([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,{opacity:{value:1}}]),vertexShader:re.meshnormal_vert,fragmentShader:re.meshnormal_frag},sprite:{uniforms:An([Tt.sprite,Tt.fog]),vertexShader:re.sprite_vert,fragmentShader:re.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:re.background_vert,fragmentShader:re.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:re.backgroundCube_vert,fragmentShader:re.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:re.cube_vert,fragmentShader:re.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:re.equirect_vert,fragmentShader:re.equirect_frag},distance:{uniforms:An([Tt.common,Tt.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:re.distance_vert,fragmentShader:re.distance_frag},shadow:{uniforms:An([Tt.lights,Tt.fog,{color:{value:new St(0)},opacity:{value:1}}]),vertexShader:re.shadow_vert,fragmentShader:re.shadow_frag}};Bi.physical={uniforms:An([Bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Kt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new St(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new St(0)},specularColor:{value:new St(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:re.meshphysical_vert,fragmentShader:re.meshphysical_frag};var Ah={r:0,b:0,g:0},aw=new ue,om=new Kt;om.set(-1,0,0,0,1,0,0,0,1);function lw(r,t,e,n,i,s){let o=new St(0),a=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,m=null;function v(A){let M=A.isScene===!0?A.background:null;if(M&&M.isTexture){let p=M.mapping;(p===ts||p===Ts||p===Ca||p===Ra)&&A.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=g(A):M=t.get(M)}return M}function g(A){let M=A.background,p=f.get(A);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},f.set(A,p));let _=A.backgroundBlurriness;if(p.texture!==M||p.version!==M.pmremVersion||p.blurriness!==_){let T=M.image;if(!(T&&(M.isCubeTexture===!0?T.length===6&&T.includes(void 0)===!1:T.height>0)))return null;m===null&&(m=new Vd(r)),p.renderTarget=m.fromTexture(M,_,p.renderTarget),p.texture!==M&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),M.addEventListener("dispose",p.onTextureDispose),p.texture=M),p.version=M.pmremVersion,p.blurriness=_}return p.renderTarget.texture}function x(A){let M=!1,p=v(A);p===null?w(o,a):p&&p.isColor&&(w(p,1),M=!0);let _=r.xr.getEnvironmentBlendMode();_==="additive"?e.buffers.color.setClear(0,0,0,1,s):_==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(r.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function y(A,M){let p=v(M);p&&p.isCubeTexture?(c===void 0&&(c=new de(new Vn(1,1,1),new We({name:"BackgroundCubeMaterial",uniforms:or(Bi.backgroundCube.uniforms),vertexShader:Bi.backgroundCube.vertexShader,fragmentShader:Bi.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(_,T,S){this.matrixWorld.copyPosition(S.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=p,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(aw.makeRotationFromEuler(M.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(om),c.material.toneMapped=he.getTransfer(p.colorSpace)!==we,(h!==p||u!==p.version||d!==r.toneMapping)&&(c.material.needsUpdate=!0,h=p,u=p.version,d=r.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):p&&p.isTexture&&(l===void 0&&(l=new de(new Oe(2,2),new We({name:"BackgroundMaterial",uniforms:or(Bi.background.uniforms),vertexShader:Bi.background.vertexShader,fragmentShader:Bi.background.fragmentShader,side:Ms,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=p,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=he.getTransfer(p.colorSpace)!==we,p.matrixAutoUpdate===!0&&p.updateMatrix(),l.material.uniforms.uvTransform.value.copy(p.matrix),(h!==p||u!==p.version||d!==r.toneMapping)&&(l.material.needsUpdate=!0,h=p,u=p.version,d=r.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function w(A,M){A.getRGB(Ah,Id(r)),e.buffers.color.setClear(Ah.r,Ah.g,Ah.b,M,s)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return o},setClearColor:function(A,M=1){o.set(A),a=M,w(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(A){a=A,w(o,a)},render:x,addToRenderList:y,dispose:b}}function cw(r,t){let e=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=d(null),s=i,o=!1;function a(P,L,C,N,D){let F=!1,z=u(P,N,C,L);s!==z&&(s=z,c(s.object)),F=f(P,N,C,D),F&&m(P,N,C,D),D!==null&&t.update(D,r.ELEMENT_ARRAY_BUFFER),(F||o)&&(o=!1,b(P,L,C,N),D!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return r.createVertexArray()}function c(P){return r.bindVertexArray(P)}function h(P){return r.deleteVertexArray(P)}function u(P,L,C,N){let D=N.wireframe===!0,F=n[L.id];F===void 0&&(F={},n[L.id]=F);let z=P.isInstancedMesh===!0?P.id:0,W=F[z];W===void 0&&(W={},F[z]=W);let V=W[C.id];V===void 0&&(V={},W[C.id]=V);let $=V[D];return $===void 0&&($=d(l()),V[D]=$),$}function d(P){let L=[],C=[],N=[];for(let D=0;D<e;D++)L[D]=0,C[D]=0,N[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:C,attributeDivisors:N,object:P,attributes:{},index:null}}function f(P,L,C,N){let D=s.attributes,F=L.attributes,z=0,W=C.getAttributes();for(let V in W)if(W[V].location>=0){let st=D[V],et=F[V];if(et===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(et=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(et=P.instanceColor)),st===void 0||st.attribute!==et||et&&st.data!==et.data)return!0;z++}return s.attributesNum!==z||s.index!==N}function m(P,L,C,N){let D={},F=L.attributes,z=0,W=C.getAttributes();for(let V in W)if(W[V].location>=0){let st=F[V];st===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(st=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(st=P.instanceColor));let et={};et.attribute=st,st&&st.data&&(et.data=st.data),D[V]=et,z++}s.attributes=D,s.attributesNum=z,s.index=N}function v(){let P=s.newAttributes;for(let L=0,C=P.length;L<C;L++)P[L]=0}function g(P){x(P,0)}function x(P,L){let C=s.newAttributes,N=s.enabledAttributes,D=s.attributeDivisors;C[P]=1,N[P]===0&&(r.enableVertexAttribArray(P),N[P]=1),D[P]!==L&&(r.vertexAttribDivisor(P,L),D[P]=L)}function y(){let P=s.newAttributes,L=s.enabledAttributes;for(let C=0,N=L.length;C<N;C++)L[C]!==P[C]&&(r.disableVertexAttribArray(C),L[C]=0)}function w(P,L,C,N,D,F,z){z===!0?r.vertexAttribIPointer(P,L,C,D,F):r.vertexAttribPointer(P,L,C,N,D,F)}function b(P,L,C,N){v();let D=N.attributes,F=C.getAttributes(),z=L.defaultAttributeValues;for(let W in F){let V=F[W];if(V.location>=0){let $=D[W];if($===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&($=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&($=P.instanceColor)),$!==void 0){let st=$.normalized,et=$.itemSize,zt=t.get($);if(zt===void 0)continue;let K=zt.buffer,pt=zt.type,Et=zt.bytesPerElement,Ot=pt===r.INT||pt===r.UNSIGNED_INT||$.gpuType===Vc;if($.isInterleavedBufferAttribute){let _t=$.data,Vt=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,De=$.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Ht=0;Ht<V.locationSize;Ht++)x(V.location+Ht,_t.meshPerAttribute);P.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Ht=0;Ht<V.locationSize;Ht++)g(V.location+Ht);r.bindBuffer(r.ARRAY_BUFFER,K);for(let Ht=0;Ht<V.locationSize;Ht++)w(V.location+Ht,et/V.locationSize,pt,st,Vt*Et,(De+et/V.locationSize*Ht)*Et,Ot)}else{if($.isInstancedBufferAttribute){for(let _t=0;_t<V.locationSize;_t++)x(V.location+_t,$.meshPerAttribute);P.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let _t=0;_t<V.locationSize;_t++)g(V.location+_t);r.bindBuffer(r.ARRAY_BUFFER,K);for(let _t=0;_t<V.locationSize;_t++)w(V.location+_t,et/V.locationSize,pt,st,et*Et,et/V.locationSize*_t*Et,Ot)}}else if(z!==void 0){let st=z[W];if(st!==void 0)switch(st.length){case 2:r.vertexAttrib2fv(V.location,st);break;case 3:r.vertexAttrib3fv(V.location,st);break;case 4:r.vertexAttrib4fv(V.location,st);break;default:r.vertexAttrib1fv(V.location,st)}}}}y()}function A(){T();for(let P in n){let L=n[P];for(let C in L){let N=L[C];for(let D in N){let F=N[D];for(let z in F)h(F[z].object),delete F[z];delete N[D]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let L=n[P.id];for(let C in L){let N=L[C];for(let D in N){let F=N[D];for(let z in F)h(F[z].object),delete F[z];delete N[D]}}delete n[P.id]}function p(P){for(let L in n){let C=n[L];for(let N in C){let D=C[N];if(D[P.id]===void 0)continue;let F=D[P.id];for(let z in F)h(F[z].object),delete F[z];delete D[P.id]}}}function _(P){for(let L in n){let C=n[L],N=P.isInstancedMesh===!0?P.id:0,D=C[N];if(D!==void 0){for(let F in D){let z=D[F];for(let W in z)h(z[W].object),delete z[W];delete D[F]}delete C[N],Object.keys(C).length===0&&delete n[L]}}}function T(){S(),o=!0,s!==i&&(s=i,c(s.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:T,resetDefaultState:S,dispose:A,releaseStatesOfGeometry:M,releaseStatesOfObject:_,releaseStatesOfProgram:p,initAttributes:v,enableAttribute:g,disableUnusedAttributes:y}}function hw(r,t,e){let n;function i(l){n=l}function s(l,c){r.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(r.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=s,this.renderInstances=o,this.renderMultiDraw=a}function uw(r,t,e,n){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let p=t.get("EXT_texture_filter_anisotropic");i=r.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(p){return!(p!==mi&&n.convert(p)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(p){let _=p===Ke&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(p!==Nn&&p!==Xn&&!_&&n.convert(p)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Gt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Gt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Gt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),m=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=r.getParameter(r.MAX_TEXTURE_SIZE),g=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),x=r.getParameter(r.MAX_VERTEX_ATTRIBS),y=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),w=r.getParameter(r.MAX_VARYING_VECTORS),b=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),A=r.getParameter(r.MAX_SAMPLES),M=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:x,maxVertexUniforms:y,maxVaryings:w,maxFragmentUniforms:b,maxSamples:A,samples:M}}function dw(r){let t=this,e=null,n=0,i=!1,s=!1,o=new di,a=new Kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,x=r.get(u);if(!i||m===null||m.length===0||s&&!g)s?h(null):c();else{let y=s?0:n,w=y*4,b=x.clippingState||null;l.value=b,b=h(m,d,w,f);for(let A=0;A!==w;++A)b[A]=e[A];x.clippingState=b,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,m){let v=u!==null?u.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let x=f+v*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<x)&&(g=new Float32Array(x));for(let w=0,b=f;w!==v;++w,b+=4)o.copy(u[w]).applyMatrix4(y,a),o.normal.toArray(g,b),g[b+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}var V0=256,fw=3,pw=20,am=256,lm=16,mw=3,gw=new k,xw=new St,co=class r{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ch(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,s={}){let{size:o=256,position:a=gw}=s,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(xw));let g=new so(n,i,h);return g.position.copy(a),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=m,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(V0,Ba(t))}_fromTexture(t,e){t.mapping===ts||t.mapping===Ts?this._setSize(t.image.length===0?V0:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Rh(t,!1,!1),n=Math.log2(t)-fw;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Rh(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=vw(),this._integrationMaterial=yw());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/lm);for(let o=0;o<=n;o++){let a=r.lodToRoughness(o,n);if(o>n-mw)s.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(am*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=_w());let n=this._blurMaterial,i=n.uniforms,s=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=s.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(s,0,n)}};function vw(){return ho("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${am}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function yw(){return ho("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:lm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function _w(){return ho("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${pw}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function bw(r){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?o(d):s(d)}function s(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ca||f===Ra)if(t.has(d)){let m=t.get(d).texture;return a(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let v=new za(m.height);return v.fromEquirectangularTexture(r,d),t.set(d,v),d.addEventListener("dispose",c),a(v.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,m=f===Ca||f===Ra,v=f===ts||f===Ts;if(m||v){let g=e.get(d),x=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==x)return n===null&&(n=new co(r)),g=m?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let y=d.image;return m&&y&&y.height>0||v&&y&&l(y)?(n===null&&(n=new co(r)),g=m?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function a(d,f){return f===Ca?d.mapping=ts:f===Ra&&(d.mapping=Ts),d}function l(d){let f=0,m=6;for(let v=0;v<m;v++)d[v]!==void 0&&f++;return f===m}function c(d){let f=d.target;f.removeEventListener("dispose",c);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function ww(r){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=r.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Ln("WebGLRenderer: "+n+" extension not supported."),i}}}function Mw(r,t,e,n){let i={},s=new WeakMap,o=new FinalizationRegistry(m=>delete i[m]);function a(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",a),delete i[m.id],o.unregister(m);let v=s.get(m);v&&(t.remove(v),s.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,v){return i[v.id]!==void 0||(v.addEventListener("dispose",a),i[v.id]=new WeakRef(v),o.register(v,v.id,v),e.memory.geometries++),v}function h(m){let v=m.attributes;for(let g in v)t.update(v[g],r.ARRAY_BUFFER)}function u(m){let v=m.index,g=m.attributes.position,x=0;if(g===void 0)return;let y=v!==null?v.count:g.count-1,w=g.count>=65535?Ko:Zo,b=new w(Math.ceil(y/3)*6,1),A=b.array;if(v!==null){let p=v.array;x=v.version;for(let _=0,T=0;_<y;_+=3){let S=p[_+0],P=p[_+1],L=p[_+2];A[T++]=S,A[T++]=P,A[T++]=P,A[T++]=L,A[T++]=L,A[T++]=S}}else{x=g.version;for(let p=0,_=0;p<y;p+=3){let T=p+0,S=p+1,P=p+2;A[_++]=T,A[_++]=S,A[_++]=S,A[_++]=P,A[_++]=P,A[_++]=T}}b.version=x;let M=s.get(m);M&&t.remove(M),s.set(m,b)}function d(m){let v=s.get(m);if(v){let g=m.index;g!==null&&v.version<g.version&&u(m)}else u(m);return s.get(m)}function f(){for(let m in i){let v=i[m].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Sw(r,t,e){let n;function i(u){n=u}let s,o;function a(u){s=u.type,o=u.bytesPerElement}function l(u,d){r.drawElements(n,d,s,u*o),e.update(d,n,1)}function c(u,d,f){f!==0&&(r.drawElementsInstanced(n,d,s,u*o,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,u,0,f);let v=0;for(let g=0;g<f;g++)v+=d[g];e.update(v,n,1)}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Tw(r){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(e.calls++,o){case r.TRIANGLES:e.triangles+=a*(s/3);break;case r.LINES:e.lines+=a*(s/2);break;case r.LINE_STRIP:e.lines+=a*(s-1);break;case r.LINE_LOOP:e.lines+=a*s;break;case r.POINTS:e.points+=a*s;break;default:qt("WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Aw(r,t,e){let n=new WeakMap,i=new Ee;function s(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let T=function(){p.dispose(),n.delete(a),a.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],w=0;f===!0&&(w=1),m===!0&&(w=2),v===!0&&(w=3);let b=a.attributes.position.count*w,A=1;b>t.maxTextureSize&&(A=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let M=new Float32Array(b*A*4*u),p=new Xo(M,b,A,u);p.type=Xn,p.needsUpdate=!0;let _=w*4;for(let S=0;S<u;S++){let P=g[S],L=x[S],C=y[S],N=b*A*4*S;for(let D=0;D<P.count;D++){let F=D*_;f===!0&&(i.fromBufferAttribute(P,D),M[N+F+0]=i.x,M[N+F+1]=i.y,M[N+F+2]=i.z,M[N+F+3]=0),m===!0&&(i.fromBufferAttribute(L,D),M[N+F+4]=i.x,M[N+F+5]=i.y,M[N+F+6]=i.z,M[N+F+7]=0),v===!0&&(i.fromBufferAttribute(C,D),M[N+F+8]=i.x,M[N+F+9]=i.y,M[N+F+10]=i.z,M[N+F+11]=C.itemSize===4?i.w:1)}}d={count:u,texture:p,size:new nt(b,A)},n.set(a,d),a.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(r,"morphTexture",o.morphTexture,e);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(r,"morphTargetBaseInfluence",m),l.getUniforms().setValue(r,"morphTargetInfluences",c)}l.getUniforms().setValue(r,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:s}}function Ew(r,t,e,n,i){let s=new WeakMap;function o(c){let h=i.render.frame,u=c.geometry,d=t.get(c,u);if(s.get(d)!==h&&(t.update(d),s.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(e.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,r.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return d}function a(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var Cw={[wa]:"LINEAR_TONE_MAPPING",[Ma]:"REINHARD_TONE_MAPPING",[Sa]:"CINEON_TONE_MAPPING",[sr]:"ACES_FILMIC_TONE_MAPPING",[Aa]:"AGX_TONE_MAPPING",[Ea]:"NEUTRAL_TONE_MAPPING",[Ta]:"CUSTOM_TONE_MAPPING"};function Rw(r,t,e,n,i,s){let o=new He(t,e,{type:r,depthBuffer:i,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new _e;h.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Jt([0,2,0,0,2,0],2));let u=new no({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new de(h,u),f=new Ji(-1,1,1,-1,0,1),m=null,v=null,g=!1,x,y=null,w=[],b=!1,A=performance.now();this.setSize=function(M,p){o.setSize(M,p),a!==null&&a.setSize(M,p),l!==null&&l.setSize(M,p);for(let _=0;_<w.length;_++){let T=w[_];T.setSize&&T.setSize(M,p)}},this.setEffects=function(M){w=M,b=w.length>0&&w[0].isRenderPass===!0;let p=o.width,_=o.height;w.length>0&&a===null&&(a=new He(p,_,{type:Ke,depthBuffer:!1,stencilBuffer:!1}),l=new He(p,_,{type:Ke,depthBuffer:!1,stencilBuffer:!1}));let T=i===!0&&w.some(S=>S.needsDepthTexture===!0);T!==(o.depthTexture!==null)&&(T===!0&&c===null&&(c=new ji(p,_),s===!0&&(c.format=Di,c.type=rr)),o.dispose(),o.depthTexture=T?c:null,o.resolveDepthBuffer=T,o.storeMultisampledDepthBuffer=T);for(let S=0;S<w.length;S++){let P=w[S];P.setSize&&P.setSize(p,_),T&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(M,p){if(g||M.toneMapping===Ni&&w.length===0)return!1;if(y=p,p!==null){let _=p.width,T=p.height;(o.width!==_||o.height!==T)&&this.setSize(_,T)}return b===!1&&M.setRenderTarget(o),x=M.toneMapping,M.toneMapping=Ni,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=x,g=!0;let p=performance.now(),_=(p-A)/1e3;A=p;let T=o,S=a;for(let P=0;P<w.length;P++){let L=w[P];L.enabled!==!1&&(L.render(M,S,T,_),L.needsSwap!==!1&&(T=S,S=S===a?l:a))}if(m!==M.outputColorSpace||v!==M.toneMapping){m=M.outputColorSpace,v=M.toneMapping,u.defines={},he.getTransfer(m)===we&&(u.defines.SRGB_TRANSFER="");let P=Cw[v];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=T.texture,M.setRenderTarget(y),M.render(d,f),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var cm=new Rn,hm=new ji(1,1),um=new ia(1),dm=new Xo,fm=new pc,pm=new na,G0=[],H0=[],W0=new Float32Array(16),q0=new Float32Array(9),X0=new Float32Array(4);function uo(r,t,e){let n=r[0];if(n<=0||n>0)return r;let i=t*e,s=G0[i];if(s===void 0&&(s=new Float32Array(i),G0[i]=s),t!==0){n.toArray(s,0);for(let o=1,a=0;o!==t;++o)a+=e,r[o].toArray(s,a)}return s}function on(r,t){if(r.length!==t.length)return!1;for(let e=0,n=r.length;e<n;e++)if(r[e]!==t[e])return!1;return!0}function an(r,t){for(let e=0,n=t.length;e<n;e++)r[e]=t[e]}function Ph(r,t){let e=H0[t];e===void 0&&(e=new Int32Array(t),H0[t]=e);for(let n=0;n!==t;++n)e[n]=r.allocateTextureUnit();return e}function Iw(r,t){let e=this.cache;e[0]!==t&&(r.uniform1f(this.addr,t),e[0]=t)}function Pw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(on(e,t))return;r.uniform2fv(this.addr,t),an(e,t)}}function Lw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(r.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(on(e,t))return;r.uniform3fv(this.addr,t),an(e,t)}}function Nw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(on(e,t))return;r.uniform4fv(this.addr,t),an(e,t)}}function Dw(r,t){let e=this.cache,n=t.elements;if(n===void 0){if(on(e,t))return;r.uniformMatrix2fv(this.addr,!1,t),an(e,t)}else{if(on(e,n))return;X0.set(n),r.uniformMatrix2fv(this.addr,!1,X0),an(e,n)}}function Fw(r,t){let e=this.cache,n=t.elements;if(n===void 0){if(on(e,t))return;r.uniformMatrix3fv(this.addr,!1,t),an(e,t)}else{if(on(e,n))return;q0.set(n),r.uniformMatrix3fv(this.addr,!1,q0),an(e,n)}}function Bw(r,t){let e=this.cache,n=t.elements;if(n===void 0){if(on(e,t))return;r.uniformMatrix4fv(this.addr,!1,t),an(e,t)}else{if(on(e,n))return;W0.set(n),r.uniformMatrix4fv(this.addr,!1,W0),an(e,n)}}function Uw(r,t){let e=this.cache;t=Number(t),e[0]!==t&&(r.uniform1i(this.addr,t),e[0]=t)}function Ow(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(on(e,t))return;r.uniform2iv(this.addr,t),an(e,t)}}function zw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(on(e,t))return;r.uniform3iv(this.addr,t),an(e,t)}}function kw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(on(e,t))return;r.uniform4iv(this.addr,t),an(e,t)}}function Vw(r,t){let e=this.cache;e[0]!==t&&(r.uniform1ui(this.addr,t),e[0]=t)}function Gw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(on(e,t))return;r.uniform2uiv(this.addr,t),an(e,t)}}function Hw(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(on(e,t))return;r.uniform3uiv(this.addr,t),an(e,t)}}function Ww(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(on(e,t))return;r.uniform4uiv(this.addr,t),an(e,t)}}function Lh(r){return r.version===0&&(r.compareFunction=wd,r.needsUpdate=!0),r}function qw(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_2D_SHADOW?s=Lh(hm):s=cm,e.setTexture2D(t||s,i)}function Xw(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||fm,i)}function Yw(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_CUBE_SHADOW?s=Lh(um):s=pm,e.setTextureCube(t||s,i)}function $w(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||dm,i)}function Zw(r){switch(r){case 5126:return Iw;case 35664:return Pw;case 35665:return Lw;case 35666:return Nw;case 35674:return Dw;case 35675:return Fw;case 35676:return Bw;case 5124:case 35670:return Uw;case 35667:case 35671:return Ow;case 35668:case 35672:return zw;case 35669:case 35673:return kw;case 5125:return Vw;case 36294:return Gw;case 36295:return Hw;case 36296:return Ww;case 35678:case 36198:case 36298:case 36306:case 35682:return qw;case 35679:case 36299:case 36307:return Xw;case 35680:case 36300:case 36308:case 36293:return Yw;case 36289:case 36303:case 36311:case 36292:return $w}}function Kw(r,t){r.uniform1fv(this.addr,t)}function jw(r,t){let e=uo(t,this.size,2);r.uniform2fv(this.addr,e)}function Jw(r,t){let e=uo(t,this.size,3);r.uniform3fv(this.addr,e)}function Qw(r,t){let e=uo(t,this.size,4);r.uniform4fv(this.addr,e)}function tM(r,t){let e=uo(t,this.size,4);r.uniformMatrix2fv(this.addr,!1,e)}function eM(r,t){let e=uo(t,this.size,9);r.uniformMatrix3fv(this.addr,!1,e)}function nM(r,t){let e=uo(t,this.size,16);r.uniformMatrix4fv(this.addr,!1,e)}function iM(r,t){r.uniform1iv(this.addr,t)}function sM(r,t){r.uniform2iv(this.addr,t)}function rM(r,t){r.uniform3iv(this.addr,t)}function oM(r,t){r.uniform4iv(this.addr,t)}function aM(r,t){r.uniform1uiv(this.addr,t)}function lM(r,t){r.uniform2uiv(this.addr,t)}function cM(r,t){r.uniform3uiv(this.addr,t)}function hM(r,t){r.uniform4uiv(this.addr,t)}function uM(r,t,e){let n=this.cache,i=t.length,s=Ph(e,i);on(n,s)||(r.uniform1iv(this.addr,s),an(n,s));let o;this.type===r.SAMPLER_2D_SHADOW?o=Lh(hm):o=cm;for(let a=0;a!==i;++a)e.setTexture2D(t[a]||o,s[a])}function dM(r,t,e){let n=this.cache,i=t.length,s=Ph(e,i);on(n,s)||(r.uniform1iv(this.addr,s),an(n,s));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||fm,s[o])}function fM(r,t,e){let n=this.cache,i=t.length,s=Ph(e,i);on(n,s)||(r.uniform1iv(this.addr,s),an(n,s));let o;this.type===r.SAMPLER_CUBE_SHADOW?o=Lh(um):o=pm;for(let a=0;a!==i;++a)e.setTextureCube(t[a]||o,s[a])}function pM(r,t,e){let n=this.cache,i=t.length,s=Ph(e,i);on(n,s)||(r.uniform1iv(this.addr,s),an(n,s));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||dm,s[o])}function mM(r){switch(r){case 5126:return Kw;case 35664:return jw;case 35665:return Jw;case 35666:return Qw;case 35674:return tM;case 35675:return eM;case 35676:return nM;case 5124:case 35670:return iM;case 35667:case 35671:return sM;case 35668:case 35672:return rM;case 35669:case 35673:return oM;case 5125:return aM;case 36294:return lM;case 36295:return cM;case 36296:return hM;case 35678:case 36198:case 36298:case 36306:case 35682:return uM;case 35679:case 36299:case 36307:return dM;case 35680:case 36300:case 36308:case 36293:return fM;case 36289:case 36303:case 36311:case 36292:return pM}}var Gd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Zw(e.type)}},Hd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=mM(e.type)}},Wd=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let s=0,o=i.length;s!==o;++s){let a=i[s];a.setValue(t,e[a.id],n)}}},zd=/(\w+)(\])?(\[|\.)?/g;function Y0(r,t){r.seq.push(t),r.map[t.id]=t}function gM(r,t,e){let n=r.name,i=n.length;for(zd.lastIndex=0;;){let s=zd.exec(n),o=zd.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){Y0(e,c===void 0?new Gd(a,r,t):new Hd(a,r,t));break}else{let u=e.map[a];u===void 0&&(u=new Wd(a),Y0(e,u)),e=u}}}var lo=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);gM(a,l,this)}let i=[],s=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(o):s.push(o);i.length>0&&(this.seq=i.concat(s))}setValue(t,e,n,i){let s=this.map[e];s!==void 0&&s.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,o=e.length;s!==o;++s){let a=e[s],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,s=t.length;i!==s;++i){let o=t[i];o.id in e&&n.push(o)}return n}};function $0(r,t,e){let n=r.createShader(t);return r.shaderSource(n,e),r.compileShader(n),n}var xM=37297,vM=0;function yM(r,t){let e=r.split(`
`),n=[],i=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let o=i;o<s;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Z0=new Kt;function _M(r){he._getMatrix(Z0,he.workingColorSpace,r);let t=`mat3( ${Z0.elements.map(e=>e.toFixed(4))} )`;switch(he.getTransfer(r)){case Ho:return[t,"LinearTransferOETF"];case we:return[t,"sRGBTransferOETF"];default:return Gt("WebGLProgram: Unsupported color space: ",r),[t,"LinearTransferOETF"]}}function K0(r,t,e){let n=r.getShaderParameter(t,r.COMPILE_STATUS),s=(r.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";let o=/ERROR: 0:(\d+)/.exec(s);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+yM(r.getShaderSource(t),a)}else return s}function bM(r,t){let e=_M(t);return[`vec4 ${r}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var wM={[wa]:"Linear",[Ma]:"Reinhard",[Sa]:"Cineon",[sr]:"ACESFilmic",[Aa]:"AgX",[Ea]:"Neutral",[Ta]:"Custom"};function MM(r,t){let e=wM[t];return e===void 0?(Gt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Eh=new k;function SM(){he.getLuminanceCoefficients(Eh);let r=Eh.x.toFixed(4),t=Eh.y.toFixed(4),e=Eh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function TM(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Oa).join(`
`)}function AM(r){let t=[];for(let e in r){let n=r[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function EM(r,t){let e={},n=r.getProgramParameter(t,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let s=r.getActiveAttrib(t,i),o=s.name,a=1;s.type===r.FLOAT_MAT2&&(a=2),s.type===r.FLOAT_MAT3&&(a=3),s.type===r.FLOAT_MAT4&&(a=4),e[o]={type:s.type,location:r.getAttribLocation(t,o),locationSize:a}}return e}function Oa(r){return r!==""}function j0(r,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function J0(r,t){return r.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var CM=/^[ \t]*#include +<([\w\d./]+)>/gm;function qd(r){return r.replace(CM,RM)}function RM(r,t){let e=re[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return qd(e)}var IM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Q0(r){return r.replace(IM,PM)}function PM(r,t,e,n){let i="";for(let s=parseInt(t);s<parseInt(e);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function tm(r){let t=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?t+=`
#define HIGH_PRECISION`:r.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var LM={[nr]:"SHADOWMAP_TYPE_PCF",[ro]:"SHADOWMAP_TYPE_VSM"};function NM(r){return LM[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var DM={[Ts]:"ENVMAP_MODE_REFRACTION"};function FM(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":DM[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}var BM={[ud]:"ENVMAP_BLENDING_MULTIPLY",[m0]:"ENVMAP_BLENDING_MIX",[g0]:"ENVMAP_BLENDING_ADD"};function UM(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":BM[r.combine]||"ENVMAP_BLENDING_NONE"}function OM(r,t,e,n){let i=r.getContext(),s=e.defines,o=e.vertexShader,a=e.fragmentShader,l=NM(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=FM(e),u=UM(e),d=TM(e),f=AM(s),m=i.createProgram(),v,g,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Oa).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Oa).join(`
`),g.length>0&&(g+=`
`)):(v=[tm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Oa).join(`
`),g=[tm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ni?"#define TONE_MAPPING":"",e.toneMapping!==Ni?re.tonemapping_pars_fragment:"",e.toneMapping!==Ni?MM("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",re.colorspace_pars_fragment,bM("linearToOutputTexel",e.outputColorSpace),SM(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Oa).join(`
`)),o=qd(o),o=j0(o,e),o=J0(o,e),a=qd(a),a=j0(a,e),a=J0(a,e),o=Q0(o),a=Q0(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",e.glslVersion===Td?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Td?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=x+v+o,w=x+g+a,b=$0(i,i.VERTEX_SHADER,y),A=$0(i,i.FRAGMENT_SHADER,w);i.attachShader(m,b),i.attachShader(m,A),e.index0AttributeName!==void 0?i.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function M(S){if(r.debug.checkShaderErrors){let P=i.getProgramInfoLog(m)||"",L=i.getShaderInfoLog(b)||"",C=i.getShaderInfoLog(A)||"",N=P.trim(),D=L.trim(),F=C.trim(),z=!0,W=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(z=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,m,b,A);else{let V=K0(i,b,"vertex"),$=K0(i,A,"fragment");qt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+N+`
`+V+`
`+$)}else N!==""?Gt("WebGLProgram: Program Info Log:",N):(D===""||F==="")&&(W=!1);W&&(S.diagnostics={runnable:z,programLog:N,vertexShader:{log:D,prefix:v},fragmentShader:{log:F,prefix:g}})}i.deleteShader(b),i.deleteShader(A),p=new lo(i,m),_=EM(i,m)}let p;this.getUniforms=function(){return p===void 0&&M(this),p};let _;this.getAttributes=function(){return _===void 0&&M(this),_};let T=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,xM)),T},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=vM++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=A,this}var zM=0,Xd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Yd(t),e.set(t,n)),n}},Yd=class{constructor(t){this.id=zM++,this.code=t,this.usedTimes=0}};function kM(r){return r===As||r===Da||r===Fa}function VM(r,t,e,n,i,s){let o=new Yo,a=new Xd,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(p){return l.add(p),p===0?"uv":`uv${p}`}function m(p,_,T,S,P,L){let C=S.fog,N=P.geometry,D=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?S.environment:null,F=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,z=t.get(p.envMap||D,F),W=d[p.type],V=n.precision;p.precision!==null&&(V=n.getMaxPrecision(p.precision),V!==p.precision&&Gt("WebGLProgram.getParameters:",p.precision,"not supported, using",V,"instead."));let $=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,st=$!==void 0?$.length:0,et=0;N.morphAttributes.position!==void 0&&(et=1),N.morphAttributes.normal!==void 0&&(et=2),N.morphAttributes.color!==void 0&&(et=3);let zt,K,pt,Et;if(W){let Mt=Bi[W];zt=Mt.vertexShader,K=Mt.fragmentShader}else{zt=p.vertexShader,K=p.fragmentShader;let Mt=a.getVertexShaderStage(p),se=a.getFragmentShaderStage(p);a.update(p,Mt,se),pt=Mt.id,Et=se.id}let Ot=r.getRenderTarget(),_t=r.state.buffers.depth.getReversed(),Vt=P.isInstancedMesh===!0,De=P.isBatchedMesh===!0,Ht=!!p.map,oe=!!p.matcap,xe=!!z,it=xe&&z.isPMREMTexture===!0,dt=!!p.aoMap,ct=!!p.lightMap,Ct=!!p.bumpMap&&p.wireframe===!1,vt=!!p.normalMap,Qt=!!p.displacementMap,Ut=!!p.emissiveMap,ae=!!p.metalnessMap,fe=!!p.roughnessMap,be=p.anisotropy>0,H=p.clearcoat>0,je=p.diffuseRoughness>0,le=p.dispersion>0,Re=p.retroreflectivity>0,ht=p.iridescence>0,qe=p.sheen>0,Wt=p.transmission>0,Zt=be&&!!p.anisotropyMap,B=H&&!!p.clearcoatMap,R=H&&!!p.clearcoatNormalMap,q=H&&!!p.clearcoatRoughnessMap,rt=je&&!!p.diffuseRoughnessMap,tt=ht&&!!p.iridescenceMap,ut=ht&&!!p.iridescenceThicknessMap,mt=qe&&!!p.sheenColorMap,J=qe&&!!p.sheenRoughnessMap,Q=!!p.specularMap,ft=!!p.specularColorMap,Pt=!!p.specularIntensityMap,O=Wt&&!!p.transmissionMap,j=Wt&&!!p.thicknessMap,ot=!!p.gradientMap,lt=!!p.alphaMap,yt=p.alphaTest>0,wt=!!p.alphaHash,Xt=!!p.extensions,at=Ni;p.toneMapped&&(Ot===null||Ot.isXRRenderTarget===!0)&&(at=r.toneMapping);let ee=it?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Bt={shaderID:W,shaderType:p.type,shaderName:p.name,vertexShader:zt,fragmentShader:K,defines:p.defines,customVertexShaderID:pt,customFragmentShaderID:Et,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:V,batching:De,batchingColor:De&&P._colorsTexture!==null,instancing:Vt,instancingColor:Vt&&P.instanceColor!==null,instancingMorph:Vt&&P.morphTexture!==null,outputColorSpace:Ot===null?r.outputColorSpace:Ot.isXRRenderTarget===!0?Ot.texture.colorSpace:he.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Ht,matcap:oe,envMap:xe,envMapMode:xe&&z.mapping,envMapPMREM:it,envMapMaxLod:it?ee.length-1:null,envMapSize:it?ee[0].width:null,aoMap:dt,lightMap:ct,bumpMap:Ct,normalMap:vt,displacementMap:Qt,emissiveMap:Ut,normalMapObjectSpace:vt&&p.normalMapType===y0,normalMapTangentSpace:vt&&p.normalMapType===Mh,packedNormalMap:vt&&p.normalMapType===Mh&&kM(p.normalMap.format),metalnessMap:ae,roughnessMap:fe,anisotropy:be,anisotropyMap:Zt,clearcoat:H,clearcoatMap:B,clearcoatNormalMap:R,clearcoatRoughnessMap:q,diffuseRoughness:je,diffuseRoughnessMap:rt,dispersion:le,retroreflection:Re,iridescence:ht,iridescenceMap:tt,iridescenceThicknessMap:ut,sheen:qe,sheenColorMap:mt,sheenRoughnessMap:J,specularMap:Q,specularColorMap:ft,specularIntensityMap:Pt,transmission:Wt,transmissionMap:O,thicknessMap:j,gradientMap:ot,opaque:p.transparent===!1&&p.blending===Ss&&p.alphaToCoverage===!1,alphaMap:lt,alphaTest:yt,alphaHash:wt,combine:p.combine,mapUv:Ht&&f(p.map.channel),aoMapUv:dt&&f(p.aoMap.channel),lightMapUv:ct&&f(p.lightMap.channel),bumpMapUv:Ct&&f(p.bumpMap.channel),normalMapUv:vt&&f(p.normalMap.channel),displacementMapUv:Qt&&f(p.displacementMap.channel),emissiveMapUv:Ut&&f(p.emissiveMap.channel),metalnessMapUv:ae&&f(p.metalnessMap.channel),roughnessMapUv:fe&&f(p.roughnessMap.channel),anisotropyMapUv:Zt&&f(p.anisotropyMap.channel),clearcoatMapUv:B&&f(p.clearcoatMap.channel),clearcoatNormalMapUv:R&&f(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&f(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:rt&&f(p.diffuseRoughnessMap.channel),iridescenceMapUv:tt&&f(p.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&f(p.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&f(p.sheenColorMap.channel),sheenRoughnessMapUv:J&&f(p.sheenRoughnessMap.channel),specularMapUv:Q&&f(p.specularMap.channel),specularColorMapUv:ft&&f(p.specularColorMap.channel),specularIntensityMapUv:Pt&&f(p.specularIntensityMap.channel),transmissionMapUv:O&&f(p.transmissionMap.channel),thicknessMapUv:j&&f(p.thicknessMap.channel),alphaMapUv:lt&&f(p.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(vt||be),vertexNormals:!!N.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!N.attributes.uv&&(Ht||lt),fog:!!C,useFog:p.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||N.attributes.normal===void 0&&vt===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_t,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:st,morphTextureStride:et,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(Mt=>Mt.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:p.dithering,shadowMapEnabled:r.shadowMap.enabled&&T.length>0,shadowMapType:r.shadowMap.type,toneMapping:at,decodeVideoTexture:Ht&&p.map.isVideoTexture===!0&&he.getTransfer(p.map.colorSpace)===we,decodeVideoTextureEmissive:Ut&&p.emissiveMap.isVideoTexture===!0&&he.getTransfer(p.emissiveMap.colorSpace)===we,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===fn,flipSided:p.side===xn,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Xt&&p.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xt&&p.extensions.multiDraw===!0||De)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Bt.vertexUv1s=l.has(1),Bt.vertexUv2s=l.has(2),Bt.vertexUv3s=l.has(3),l.clear(),Bt}function v(p){let _=[];if(p.shaderID?_.push(p.shaderID):(_.push(p.customVertexShaderID),_.push(p.customFragmentShaderID)),p.defines!==void 0)for(let T in p.defines)_.push(T),_.push(p.defines[T]);return p.isRawShaderMaterial===!1&&(g(_,p),x(_,p)),_.push(p.customProgramCacheKey),_.join()}function g(p,_){p.push(_.precision),p.push(_.outputColorSpace),p.push(_.envMapMode),p.push(_.envMapPMREM),p.push(_.envMapMaxLod),p.push(_.envMapSize),p.push(_.mapUv),p.push(_.alphaMapUv),p.push(_.lightMapUv),p.push(_.aoMapUv),p.push(_.bumpMapUv),p.push(_.normalMapUv),p.push(_.displacementMapUv),p.push(_.emissiveMapUv),p.push(_.metalnessMapUv),p.push(_.roughnessMapUv),p.push(_.anisotropyMapUv),p.push(_.clearcoatMapUv),p.push(_.clearcoatNormalMapUv),p.push(_.clearcoatRoughnessMapUv),p.push(_.diffuseRoughnessMapUv),p.push(_.iridescenceMapUv),p.push(_.iridescenceThicknessMapUv),p.push(_.sheenColorMapUv),p.push(_.sheenRoughnessMapUv),p.push(_.specularMapUv),p.push(_.specularColorMapUv),p.push(_.specularIntensityMapUv),p.push(_.transmissionMapUv),p.push(_.thicknessMapUv),p.push(_.combine),p.push(_.fogExp2),p.push(_.sizeAttenuation),p.push(_.morphTargetsCount),p.push(_.numSunLights),p.push(_.numDirLights),p.push(_.numPointLights),p.push(_.numSpotLights),p.push(_.numSpotLightMaps),p.push(_.numHemiLights),p.push(_.numRectAreaLights),p.push(_.numSunLightShadows),p.push(_.numDirLightShadows),p.push(_.numPointLightShadows),p.push(_.numSpotLightShadows),p.push(_.numSpotLightShadowsWithMaps),p.push(_.numLightProbeGrids),p.push(_.shadowMapType),p.push(_.toneMapping),p.push(_.numClippingPlanes),p.push(_.numClipIntersection),p.push(_.depthPacking)}function x(p,_){o.disableAll(),_.instancing&&o.enable(0),_.instancingColor&&o.enable(1),_.instancingMorph&&o.enable(2),_.matcap&&o.enable(3),_.envMap&&o.enable(4),_.normalMapObjectSpace&&o.enable(5),_.normalMapTangentSpace&&o.enable(6),_.clearcoat&&o.enable(7),_.iridescence&&o.enable(8),_.alphaTest&&o.enable(9),_.vertexColors&&o.enable(10),_.vertexAlphas&&o.enable(11),_.vertexUv1s&&o.enable(12),_.vertexUv2s&&o.enable(13),_.vertexUv3s&&o.enable(14),_.vertexTangents&&o.enable(15),_.anisotropy&&o.enable(16),_.alphaHash&&o.enable(17),_.batching&&o.enable(18),_.dispersion&&o.enable(19),_.retroreflection&&o.enable(24),_.diffuseRoughness&&o.enable(25),_.batchingColor&&o.enable(20),_.gradientMap&&o.enable(21),_.packedNormalMap&&o.enable(22),_.vertexNormals&&o.enable(23),p.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reversedDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),_.numLightProbeGrids>0&&o.enable(22),_.hasPositionAttribute&&o.enable(23),p.push(o.mask)}function y(p){let _=d[p.type],T;if(_){let S=Bi[_];T=gi.clone(S.uniforms)}else T=p.uniforms;return T}function w(p,_){let T=h.get(_);return T!==void 0?++T.usedTimes:(T=new OM(r,_,p,i),c.push(T),h.set(_,T)),T}function b(p){if(--p.usedTimes===0){let _=c.indexOf(p);c[_]=c[c.length-1],c.pop(),h.delete(p.cacheKey),p.destroy()}}function A(p){a.remove(p)}function M(){a.dispose()}return{getParameters:m,getProgramCacheKey:v,getUniforms:y,acquireProgram:w,releaseProgram:b,releaseShaderCache:A,programs:c,dispose:M}}function GM(){let r=new WeakMap;function t(o){return r.has(o)}function e(o){let a=r.get(o);return a===void 0&&(a={},r.set(o,a)),a}function n(o){r.delete(o)}function i(o,a,l){r.get(o)[a]=l}function s(){r=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:s}}function HM(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.material.id!==t.material.id?r.material.id-t.material.id:r.materialVariant!==t.materialVariant?r.materialVariant-t.materialVariant:r.z!==t.z?r.z-t.z:r.id-t.id}function em(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.z!==t.z?t.z-r.z:r.id-t.id}function nm(){let r=[],t=0,e=[],n=[],i=[];function s(){t=0,e.length=0,n.length=0,i.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,m,v,g,x){let y=r[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:m,materialVariant:o(d),groupOrder:v,renderOrder:d.renderOrder,z:g,group:x},r[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=m,y.materialVariant=o(d),y.groupOrder=v,y.renderOrder=d.renderOrder,y.z=g,y.group=x),t++,y}function l(d,f,m,v,g,x,y){y.reversedDepth===!0&&(g=-g);let w=a(d,f,m,v,g,x);m.transmission>0?n.push(w):m.transparent===!0?i.push(w):e.push(w)}function c(d,f,m,v,g,x){let y=a(d,f,m,v,g,x);m.transmission>0?n.unshift(y):m.transparent===!0?i.unshift(y):e.unshift(y)}function h(d,f){e.length>1&&e.sort(d||HM),n.length>1&&n.sort(f||em),i.length>1&&i.sort(f||em)}function u(){for(let d=t,f=r.length;d<f;d++){let m=r[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:s,push:l,unshift:c,finish:u,sort:h}}function WM(){let r=new WeakMap;function t(n,i){let s=r.get(n),o;return s===void 0?(o=new nm,r.set(n,[o])):i>=s.length?(o=new nm,s.push(o)):o=s[i],o}function e(){r=new WeakMap}return{get:t,dispose:e}}function qM(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new St};break;case"SpotLight":e={position:new k,direction:new k,color:new St,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new St,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new St,groundColor:new St};break;case"RectAreaLight":e={color:new St,position:new k,halfWidth:new k,halfHeight:new k};break}return r[t.id]=e,e}}}function XM(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[t.id]=e,e}}}var YM=0;function $M(r,t){return(t.castShadow?2:0)-(r.castShadow?2:0)+(t.map?1:0)-(r.map?1:0)}function ZM(r){let t=new qM,e=XM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new k,s=new ue,o=new ue;function a(c){let h=0,u=0,d=0,f=0,m=0,v=0,g=0,x=0,y=0,w=0,b=0,A=0,M=0,p=0,_=0,T=0;c.sort($M);for(let P=0,L=c.length;P<L;P++){let C=c[P],N=C.color,D=C.intensity,F=C.distance,z=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===As?z=C.shadow.map.texture:z=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=N.r*D,u+=N.g*D,d+=N.b*D;else if(C.isSunLight){let W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let V=C.shadow,$=e.get(C);$.shadowIntensity=V.intensity,$.shadowBias=V.bias,$.shadowNormalBias=V.normalBias,$.shadowRadius=V.radius,$.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[m]=$,n.sunShadowMap[m]=z;let st=V.getViewportCount();for(let et=0;et<st;et++)n.sunShadowMatrix[v+et]=V.getMatrix(et),n.sunShadowCascade[v+et]=V._cascadeData[et];v+=st,m++}n.sun[f]=W,f++}else if(C.isDirectionalLight){let W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let V=C.shadow,$=e.get(C);$.shadowIntensity=V.intensity,$.shadowBias=V.bias,$.shadowNormalBias=V.normalBias,$.shadowRadius=V.radius,$.shadowMapSize=V.mapSize,n.directionalShadow[g]=$,n.directionalShadowMap[g]=z,n.directionalShadowMatrix[g]=C.shadow.matrix,A++}n.directional[g]=W,g++}else if(C.isSpotLight){let W=t.get(C);W.position.setFromMatrixPosition(C.matrixWorld),W.color.copy(N).multiplyScalar(D),W.distance=F,W.coneCos=Math.cos(C.angle),W.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),W.decay=C.decay,n.spot[y]=W;let V=C.shadow;if(C.map&&(n.spotLightMap[_]=C.map,_++,V.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[y]=V.matrix,C.castShadow){let $=e.get(C);$.shadowIntensity=V.intensity,$.shadowBias=V.bias,$.shadowNormalBias=V.normalBias,$.shadowRadius=V.radius,$.shadowMapSize=V.mapSize,n.spotShadow[y]=$,n.spotShadowMap[y]=z,p++}y++}else if(C.isRectAreaLight){let W=t.get(C);W.color.copy(N).multiplyScalar(D),W.halfWidth.set(C.width*.5,0,0),W.halfHeight.set(0,C.height*.5,0),n.rectArea[w]=W,w++}else if(C.isPointLight){let W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),W.distance=C.distance,W.decay=C.decay,C.castShadow){let V=C.shadow,$=e.get(C);$.shadowIntensity=V.intensity,$.shadowBias=V.bias,$.shadowNormalBias=V.normalBias,$.shadowRadius=V.radius,$.shadowMapSize=V.mapSize,$.shadowCameraNear=V.camera.near,$.shadowCameraFar=V.camera.far,n.pointShadow[x]=$,n.pointShadowMap[x]=z,n.pointShadowMatrix[x]=C.shadow.matrix,M++}n.point[x]=W,x++}else if(C.isHemisphereLight){let W=t.get(C);W.skyColor.copy(C.color).multiplyScalar(D),W.groundColor.copy(C.groundColor).multiplyScalar(D),n.hemi[b]=W,b++}}w>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Tt.LTC_FLOAT_1,n.rectAreaLTC2=Tt.LTC_FLOAT_2):(n.rectAreaLTC1=Tt.LTC_HALF_1,n.rectAreaLTC2=Tt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let S=n.hash;(S.sunLength!==f||S.directionalLength!==g||S.pointLength!==x||S.spotLength!==y||S.rectAreaLength!==w||S.hemiLength!==b||S.numSunShadows!==m||S.numDirectionalShadows!==A||S.numPointShadows!==M||S.numSpotShadows!==p||S.numSpotMaps!==_)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=w,n.point.length=x,n.hemi.length=b,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+_-T,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=T,S.sunLength=f,S.directionalLength=g,S.pointLength=x,S.spotLength=y,S.rectAreaLength=w,S.hemiLength=b,S.numSunShadows=m,S.numDirectionalShadows=A,S.numPointShadows=M,S.numSpotShadows=p,S.numSpotMaps=_,n.version=YM++)}function l(c,h){let u=0,d=0,f=0,m=0,v=0,g=0,x=h.matrixWorldInverse;for(let y=0,w=c.length;y<w;y++){let b=c[y];if(b.isSunLight){let A=n.sun[u];A.direction.setFromMatrixPosition(b.matrixWorld),A.direction.transformDirection(x),u++}else if(b.isDirectionalLight){let A=n.directional[d];A.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(x),d++}else if(b.isSpotLight){let A=n.spot[m];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(x),A.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(x),m++}else if(b.isRectAreaLight){let A=n.rectArea[v];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(x),o.identity(),s.copy(b.matrixWorld),s.premultiply(x),o.extractRotation(s),A.halfWidth.set(b.width*.5,0,0),A.halfHeight.set(0,b.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),v++}else if(b.isPointLight){let A=n.point[f];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(x),f++}else if(b.isHemisphereLight){let A=n.hemi[g];A.direction.setFromMatrixPosition(b.matrixWorld),A.direction.transformDirection(x),g++}}}return{setup:a,setupView:l,state:n}}function im(r){let t=new ZM(r),e=[],n=[],i=[];function s(u){h.camera=u,e.length=0,n.length=0,i.length=0}function o(u){u.isLightProbeGrid?i.push(u):e.push(u)}function a(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function KM(r){let t=new WeakMap;function e(i,s=0){let o=t.get(i),a;return o===void 0?(a=new im(r),t.set(i,[a])):s>=o.length?(a=new im(r),o.push(a)):a=o[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var jM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,JM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,QM=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],tS=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],sm=new ue,Ua=new k,kd=new k;function eS(r,t,e){let n=new xs,i=new nt,s=new nt,o=new Ee,a=new Ac,l=new Ec,c={},h=e.maxTextureSize,u={[Ms]:xn,[xn]:Ms,[fn]:fn},d=new We({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new nt},radius:{value:4}},vertexShader:jM,fragmentShader:JM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new _e;m.setAttribute("position",new Ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new de(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=nr;let x=this.type;this.render=function(M,p,_){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;this.type===Kp&&(Gt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=nr);let T=r.getRenderTarget(),S=r.getActiveCubeFace(),P=r.getActiveMipmapLevel(),L=r.state;L.setBlending(Qi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let C=x!==this.type;C&&p.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(D=>D.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,D=M.length;N<D;N++){let F=M[N],z=F.shadow;if(z===void 0){Gt("WebGLShadowMap:",F,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);let W=z.getFrameExtents();i.multiply(W),s.copy(z.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/W.x),i.x=s.x*W.x,z.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/W.y),i.y=s.y*W.y,z.mapSize.y=s.y));let V=r.state.buffers.depth.getReversed();if(z.camera._reversedDepth=V,z.map===null||C===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===ro){if(F.isPointLight){Gt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new He(i.x,i.y,{format:As,type:Ke,minFilter:gn,magFilter:gn,generateMipmaps:!1}),z.map.texture.name=F.name+".shadowMap",z.map.depthTexture=new ji(i.x,i.y,Xn),z.map.depthTexture.name=F.name+".shadowMapDepth",z.map.depthTexture.format=Ci,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Ge,z.map.depthTexture.magFilter=Ge}else F.isPointLight?(z.map=new za(i.x),z.map.depthTexture=new ia(i.x,pi)):(z.map=new He(i.x,i.y),z.map.depthTexture=new ji(i.x,i.y,pi)),z.map.depthTexture.name=F.name+".shadowMap",z.map.depthTexture.format=Ci,this.type===nr?(z.map.depthTexture.compareFunction=V?bd:_d,z.map.depthTexture.minFilter=gn,z.map.depthTexture.magFilter=gn):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Ge,z.map.depthTexture.magFilter=Ge);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==i.x||z.map.height!==i.y)&&z.map.setSize(i.x,i.y);let $=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();F.isPointLight!==!0&&z.updateMatrices(F,_);let st=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:_.layers;for(let et=0;et<$;et++){let zt=z.getCamera(et);if(F.isPointLight){let K=z.camera,pt=z.matrix,Et=F.distance||K.far;Et!==K.far&&(K.far=Et,K.updateProjectionMatrix()),Ua.setFromMatrixPosition(F.matrixWorld),K.position.copy(Ua),kd.copy(K.position),kd.add(QM[et]),K.up.copy(tS[et]),K.lookAt(kd),K.updateMatrixWorld(),pt.makeTranslation(-Ua.x,-Ua.y,-Ua.z),sm.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),z._frustum.setFromProjectionMatrix(sm,K.coordinateSystem,K.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)r.setRenderTarget(z.map,et),r.clear();else{et===0&&(r.setRenderTarget(z.map),r.clear());let K=z.getViewport(et);o.set(s.x*K.x,s.y*K.y,s.x*K.z,s.y*K.w),L.viewport(o)}n=z.getFrustum(et),b(p,_,zt,F,st,this.type)}z.isPointLightShadow!==!0&&this.type===ro&&y(z,_),z.needsUpdate=!1}x=this.type,g.needsUpdate=!1,r.setRenderTarget(T,S,P)};function y(M,p){let _=t.update(v);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new He(i.x,i.y,{format:As,type:Ke}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,r.setRenderTarget(M.mapPass),r.clear(),r.renderBufferDirect(p,null,_,d,v,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,r.setRenderTarget(M.map),r.clear(),r.renderBufferDirect(p,null,_,f,v,null)}function w(M,p,_,T){let S=null,P=_.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)S=P;else if(S=_.isPointLight===!0?l:a,r.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let L=S.uuid,C=p.uuid,N=c[L];N===void 0&&(N={},c[L]=N);let D=N[C];D===void 0&&(D=S.clone(),N[C]=D,p.addEventListener("dispose",A)),S=D}if(S.visible=p.visible,S.wireframe=p.wireframe,T===ro?S.side=p.shadowSide!==null?p.shadowSide:p.side:S.side=p.shadowSide!==null?p.shadowSide:u[p.side],S.alphaMap=p.alphaMap,S.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,S.map=p.map,S.clipShadows=p.clipShadows,S.clippingPlanes=p.clippingPlanes,S.clipIntersection=p.clipIntersection,S.displacementMap=p.displacementMap,S.displacementScale=p.displacementScale,S.displacementBias=p.displacementBias,S.wireframeLinewidth=p.wireframeLinewidth,S.linewidth=p.linewidth,_.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let L=r.properties.get(S);L.light=_}return S}function b(M,p,_,T,S,P){if(M.visible===!1)return;if(M.layers.test(S)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===ro)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,M.matrixWorld);let N=t.update(M),D=M.material;if(Array.isArray(D)){let F=N.groups;for(let z=0,W=F.length;z<W;z++){let V=F[z],$=D[V.materialIndex];if($&&$.visible){let st=w(M,$,T,P);M.onBeforeShadow(r,M,p,_,N,st,V),r.renderBufferDirect(_,null,N,st,M,V),M.onAfterShadow(r,M,p,_,N,st,V)}}}else if(D.visible){let F=w(M,D,T,P);M.onBeforeShadow(r,M,p,_,N,F,null),r.renderBufferDirect(_,null,N,F,M,null),M.onAfterShadow(r,M,p,_,N,F,null)}}let C=M.children;for(let N=0,D=C.length;N<D;N++)b(C[N],p,_,T,S,P)}function A(M){M.target.removeEventListener("dispose",A);for(let _ in c){let T=c[_],S=M.target.uuid;S in T&&(T[S].dispose(),delete T[S])}}}function nS(r,t){function e(){let O=!1,j=new Ee,ot=null,lt=new Ee(0,0,0,0);return{setMask:function(yt){ot!==yt&&!O&&(r.colorMask(yt,yt,yt,yt),ot=yt)},setLocked:function(yt){O=yt},setClear:function(yt,wt,Xt,at,ee){ee===!0&&(yt*=at,wt*=at,Xt*=at),j.set(yt,wt,Xt,at),lt.equals(j)===!1&&(r.clearColor(yt,wt,Xt,at),lt.copy(j))},reset:function(){O=!1,ot=null,lt.set(-1,0,0,0)}}}function n(){let O=!1,j=!1,ot=null,lt=null,yt=null;return{setReversed:function(wt){if(j!==wt){let Xt=t.get("EXT_clip_control");wt?Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.ZERO_TO_ONE_EXT):Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.NEGATIVE_ONE_TO_ONE_EXT),j=wt;let at=yt;yt=null,this.setClear(at)}},getReversed:function(){return j},setTest:function(wt){wt?_t(r.DEPTH_TEST):Vt(r.DEPTH_TEST)},setMask:function(wt){ot!==wt&&!O&&(r.depthMask(wt),ot=wt)},setFunc:function(wt){if(j&&(wt=R0[wt]),lt!==wt){switch(wt){case ic:r.depthFunc(r.NEVER);break;case sc:r.depthFunc(r.ALWAYS);break;case rc:r.depthFunc(r.LESS);break;case Hr:r.depthFunc(r.LEQUAL);break;case oc:r.depthFunc(r.EQUAL);break;case ac:r.depthFunc(r.GEQUAL);break;case lc:r.depthFunc(r.GREATER);break;case cc:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}lt=wt}},setLocked:function(wt){O=wt},setClear:function(wt){yt!==wt&&(yt=wt,j&&(wt=1-wt),r.clearDepth(wt))},reset:function(){O=!1,ot=null,lt=null,yt=null,j=!1}}}function i(){let O=!1,j=null,ot=null,lt=null,yt=null,wt=null,Xt=null,at=null,ee=null;return{setTest:function(Bt){O||(Bt?_t(r.STENCIL_TEST):Vt(r.STENCIL_TEST))},setMask:function(Bt){j!==Bt&&!O&&(r.stencilMask(Bt),j=Bt)},setFunc:function(Bt,Mt,se){(ot!==Bt||lt!==Mt||yt!==se)&&(r.stencilFunc(Bt,Mt,se),ot=Bt,lt=Mt,yt=se)},setOp:function(Bt,Mt,se){(wt!==Bt||Xt!==Mt||at!==se)&&(r.stencilOp(Bt,Mt,se),wt=Bt,Xt=Mt,at=se)},setLocked:function(Bt){O=Bt},setClear:function(Bt){ee!==Bt&&(r.clearStencil(Bt),ee=Bt)},reset:function(){O=!1,j=null,ot=null,lt=null,yt=null,wt=null,Xt=null,at=null,ee=null}}}let s=new e,o=new n,a=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],v=null,g=!1,x=null,y=null,w=null,b=null,A=null,M=null,p=null,_=new St(0,0,0),T=0,S=!1,P=null,L=null,C=null,N=null,D=null,F=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,W=0,V=r.getParameter(r.VERSION);V.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(V)[1]),z=W>=1):V.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),z=W>=2);let $=null,st={},et=r.getParameter(r.SCISSOR_BOX),zt=r.getParameter(r.VIEWPORT),K=new Ee().fromArray(et),pt=new Ee().fromArray(zt);function Et(O,j,ot,lt){let yt=new Uint8Array(4),wt=r.createTexture();r.bindTexture(O,wt),r.texParameteri(O,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(O,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Xt=0;Xt<ot;Xt++)O===r.TEXTURE_3D||O===r.TEXTURE_2D_ARRAY?r.texImage3D(j,0,r.RGBA,1,1,lt,0,r.RGBA,r.UNSIGNED_BYTE,yt):r.texImage2D(j+Xt,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,yt);return wt}let Ot={};Ot[r.TEXTURE_2D]=Et(r.TEXTURE_2D,r.TEXTURE_2D,1),Ot[r.TEXTURE_CUBE_MAP]=Et(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ot[r.TEXTURE_2D_ARRAY]=Et(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),Ot[r.TEXTURE_3D]=Et(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),_t(r.DEPTH_TEST),o.setFunc(Hr),vt(!1),Qt(od),_t(r.CULL_FACE),ct(Qi);function _t(O){h[O]!==!0&&(r.enable(O),h[O]=!0)}function Vt(O){h[O]!==!1&&(r.disable(O),h[O]=!1)}function De(O,j){return O===r.FRAMEBUFFER?d[r.DRAW_FRAMEBUFFER]===j&&d[r.READ_FRAMEBUFFER]===j?!1:(r.bindFramebuffer(r.FRAMEBUFFER,j),d[r.DRAW_FRAMEBUFFER]=j,d[r.READ_FRAMEBUFFER]=j,!0):d[O]===j?!1:(r.bindFramebuffer(O,j),d[O]=j,!0)}function Ht(O){return O===r.FRAMEBUFFER&&(O=r.DRAW_FRAMEBUFFER),d[O]||null}function oe(O,j){let ot=m,lt=!1;if(O){ot=f.get(j),ot===void 0&&(ot=[],f.set(j,ot));let yt=O.textures;if(ot.length!==yt.length||ot[0]!==r.COLOR_ATTACHMENT0){for(let wt=0,Xt=yt.length;wt<Xt;wt++)ot[wt]=r.COLOR_ATTACHMENT0+wt;ot.length=yt.length,lt=!0}}else ot[0]!==r.BACK&&(ot[0]=r.BACK,lt=!0);lt&&r.drawBuffers(ot)}function xe(O){return v!==O?(r.useProgram(O),v=O,!0):!1}let it={[ir]:r.FUNC_ADD,[Jp]:r.FUNC_SUBTRACT,[Qp]:r.FUNC_REVERSE_SUBTRACT};it[t0]=r.MIN,it[e0]=r.MAX;let dt={[n0]:r.ZERO,[i0]:r.ONE,[s0]:r.SRC_COLOR,[cd]:r.SRC_ALPHA,[h0]:r.SRC_ALPHA_SATURATE,[l0]:r.DST_COLOR,[o0]:r.DST_ALPHA,[r0]:r.ONE_MINUS_SRC_COLOR,[hd]:r.ONE_MINUS_SRC_ALPHA,[c0]:r.ONE_MINUS_DST_COLOR,[a0]:r.ONE_MINUS_DST_ALPHA,[u0]:r.CONSTANT_COLOR,[d0]:r.ONE_MINUS_CONSTANT_COLOR,[f0]:r.CONSTANT_ALPHA,[p0]:r.ONE_MINUS_CONSTANT_ALPHA};function ct(O,j,ot,lt,yt,wt,Xt,at,ee,Bt){if(O===Qi){g===!0&&(Vt(r.BLEND),g=!1);return}if(g===!1&&(_t(r.BLEND),g=!0),O!==jp){if(O!==x||Bt!==S){if((y!==ir||A!==ir)&&(r.blendEquation(r.FUNC_ADD),y=ir,A=ir),Bt)switch(O){case Ss:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case qn:r.blendFunc(r.ONE,r.ONE);break;case ad:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case ld:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:qt("WebGLState: Invalid blending: ",O);break}else switch(O){case Ss:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case qn:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case ad:qt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ld:qt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:qt("WebGLState: Invalid blending: ",O);break}w=null,b=null,M=null,p=null,_.set(0,0,0),T=0,x=O,S=Bt}return}yt=yt||j,wt=wt||ot,Xt=Xt||lt,(j!==y||yt!==A)&&(r.blendEquationSeparate(it[j],it[yt]),y=j,A=yt),(ot!==w||lt!==b||wt!==M||Xt!==p)&&(r.blendFuncSeparate(dt[ot],dt[lt],dt[wt],dt[Xt]),w=ot,b=lt,M=wt,p=Xt),(at.equals(_)===!1||ee!==T)&&(r.blendColor(at.r,at.g,at.b,ee),_.copy(at),T=ee),x=O,S=!1}function Ct(O,j){O.side===fn?Vt(r.CULL_FACE):_t(r.CULL_FACE);let ot=O.side===xn;j&&(ot=!ot),vt(ot),O.blending===Ss&&O.transparent===!1?ct(Qi):ct(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),s.setMask(O.colorWrite);let lt=O.stencilWrite;a.setTest(lt),lt&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),ae(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?_t(r.SAMPLE_ALPHA_TO_COVERAGE):Vt(r.SAMPLE_ALPHA_TO_COVERAGE)}function vt(O){P!==O&&(O?r.frontFace(r.CW):r.frontFace(r.CCW),P=O)}function Qt(O){O!==$p?(_t(r.CULL_FACE),O!==L&&(O===od?r.cullFace(r.BACK):O===Zp?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Vt(r.CULL_FACE),L=O}function Ut(O){O!==C&&(z&&r.lineWidth(O),C=O)}function ae(O,j,ot){O?(_t(r.POLYGON_OFFSET_FILL),(N!==j||D!==ot)&&(N=j,D=ot,o.getReversed()&&(j=-j,ot=-ot),r.polygonOffset(j,ot))):Vt(r.POLYGON_OFFSET_FILL)}function fe(O){O?_t(r.SCISSOR_TEST):Vt(r.SCISSOR_TEST)}function be(O){O===void 0&&(O=r.TEXTURE0+F-1),$!==O&&(r.activeTexture(O),$=O)}function H(O,j,ot){ot===void 0&&($===null?ot=r.TEXTURE0+F-1:ot=$);let lt=st[ot];lt===void 0&&(lt={type:void 0,texture:void 0},st[ot]=lt),(lt.type!==O||lt.texture!==j)&&($!==ot&&(r.activeTexture(ot),$=ot),r.bindTexture(O,j||Ot[O]),lt.type=O,lt.texture=j)}function je(){let O=st[$];O!==void 0&&O.type!==void 0&&(r.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function le(){try{r.compressedTexImage2D(...arguments)}catch(O){qt("WebGLState:",O)}}function Re(){try{r.compressedTexImage3D(...arguments)}catch(O){qt("WebGLState:",O)}}function ht(){try{r.texSubImage2D(...arguments)}catch(O){qt("WebGLState:",O)}}function qe(){try{r.texSubImage3D(...arguments)}catch(O){qt("WebGLState:",O)}}function Wt(){try{r.compressedTexSubImage2D(...arguments)}catch(O){qt("WebGLState:",O)}}function Zt(){try{r.compressedTexSubImage3D(...arguments)}catch(O){qt("WebGLState:",O)}}function B(){try{r.texStorage2D(...arguments)}catch(O){qt("WebGLState:",O)}}function R(){try{r.texStorage3D(...arguments)}catch(O){qt("WebGLState:",O)}}function q(){try{r.texImage2D(...arguments)}catch(O){qt("WebGLState:",O)}}function rt(){try{r.texImage3D(...arguments)}catch(O){qt("WebGLState:",O)}}function tt(O){return u[O]!==void 0?u[O]:r.getParameter(O)}function ut(O,j){u[O]!==j&&(r.pixelStorei(O,j),u[O]=j)}function mt(O){K.equals(O)===!1&&(r.scissor(O.x,O.y,O.z,O.w),K.copy(O))}function J(O){pt.equals(O)===!1&&(r.viewport(O.x,O.y,O.z,O.w),pt.copy(O))}function Q(O,j){let ot=c.get(j);ot===void 0&&(ot=new WeakMap,c.set(j,ot));let lt=ot.get(O);lt===void 0&&(lt=r.getUniformBlockIndex(j,O.name),r.uniformBlockBinding(j,lt,lt),ot.set(O,lt))}function ft(O,j,ot){let yt=c.get(j).get(O);l[yt]!==ot&&(r.bindBufferBase(r.UNIFORM_BUFFER,yt,ot),l[yt]=ot)}function Pt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),o.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),h={},u={},$=null,st={},d={},l={},f=new WeakMap,m=[],v=null,g=!1,x=null,y=null,w=null,b=null,A=null,M=null,p=null,_=new St(0,0,0),T=0,S=!1,P=null,L=null,C=null,N=null,D=null,K.set(0,0,r.canvas.width,r.canvas.height),pt.set(0,0,r.canvas.width,r.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:_t,disable:Vt,bindFramebuffer:De,getBoundFramebuffer:Ht,drawBuffers:oe,useProgram:xe,setBlending:ct,setMaterial:Ct,setFlipSided:vt,setCullFace:Qt,setLineWidth:Ut,setPolygonOffset:ae,setScissorTest:fe,activeTexture:be,bindTexture:H,unbindTexture:je,compressedTexImage2D:le,compressedTexImage3D:Re,texImage2D:q,texImage3D:rt,pixelStorei:ut,getParameter:tt,updateUBOMapping:Q,uniformBlockBinding:ft,texStorage2D:B,texStorage3D:R,texSubImage2D:ht,texSubImage3D:qe,compressedTexSubImage2D:Wt,compressedTexSubImage3D:Zt,scissor:mt,viewport:J,reset:Pt}}function iS(r,t,e,n,i,s,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new nt,h=new WeakMap,u=new Set,d,f=new WeakMap,m=new Set,v=new FinalizationRegistry(B=>m.delete(B)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(B,R){return g?new OffscreenCanvas(B,R):Wo("canvas")}function y(B,R,q){let rt=1,tt=Zt(B);if((tt.width>q||tt.height>q)&&(rt=q/Math.max(tt.width,tt.height)),rt<1)if(typeof HTMLImageElement<"u"&&B instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&B instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&B instanceof ImageBitmap||typeof VideoFrame<"u"&&B instanceof VideoFrame){let ut=Math.floor(rt*tt.width),mt=Math.floor(rt*tt.height);d===void 0&&(d=x(ut,mt));let J=R?x(ut,mt):d;return J.width=ut,J.height=mt,J.getContext("2d").drawImage(B,0,0,ut,mt),Gt("WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+ut+"x"+mt+")."),J}else return"data"in B&&Gt("WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),B;return B}function w(B){return B.type===Xn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:B.generateMipmaps}function b(B){r.generateMipmap(B)}function A(B){return B.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:B.isWebGL3DRenderTarget?r.TEXTURE_3D:B.isWebGLArrayRenderTarget||B.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function M(B,R,q,rt,tt,ut=!1){if(B!==null){if(r[B]!==void 0)return r[B];Gt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+B+"'")}let mt;rt&&(mt=t.get("EXT_texture_norm16"),mt||Gt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=R;if(R===r.RED&&(q===r.FLOAT&&(J=r.R32F),q===r.HALF_FLOAT&&(J=r.R16F),q===r.UNSIGNED_BYTE&&(J=r.R8),q===r.UNSIGNED_SHORT&&mt&&(J=mt.R16_EXT),q===r.SHORT&&mt&&(J=mt.R16_SNORM_EXT)),R===r.RED_INTEGER&&(q===r.UNSIGNED_BYTE&&(J=r.R8UI),q===r.UNSIGNED_SHORT&&(J=r.R16UI),q===r.UNSIGNED_INT&&(J=r.R32UI),q===r.BYTE&&(J=r.R8I),q===r.SHORT&&(J=r.R16I),q===r.INT&&(J=r.R32I)),R===r.RG&&(q===r.FLOAT&&(J=r.RG32F),q===r.HALF_FLOAT&&(J=r.RG16F),q===r.UNSIGNED_BYTE&&(J=r.RG8),q===r.UNSIGNED_SHORT&&mt&&(J=mt.RG16_EXT),q===r.SHORT&&mt&&(J=mt.RG16_SNORM_EXT)),R===r.RG_INTEGER&&(q===r.UNSIGNED_BYTE&&(J=r.RG8UI),q===r.UNSIGNED_SHORT&&(J=r.RG16UI),q===r.UNSIGNED_INT&&(J=r.RG32UI),q===r.BYTE&&(J=r.RG8I),q===r.SHORT&&(J=r.RG16I),q===r.INT&&(J=r.RG32I)),R===r.RGB_INTEGER&&(q===r.UNSIGNED_BYTE&&(J=r.RGB8UI),q===r.UNSIGNED_SHORT&&(J=r.RGB16UI),q===r.UNSIGNED_INT&&(J=r.RGB32UI),q===r.BYTE&&(J=r.RGB8I),q===r.SHORT&&(J=r.RGB16I),q===r.INT&&(J=r.RGB32I)),R===r.RGBA_INTEGER&&(q===r.UNSIGNED_BYTE&&(J=r.RGBA8UI),q===r.UNSIGNED_SHORT&&(J=r.RGBA16UI),q===r.UNSIGNED_INT&&(J=r.RGBA32UI),q===r.BYTE&&(J=r.RGBA8I),q===r.SHORT&&(J=r.RGBA16I),q===r.INT&&(J=r.RGBA32I)),R===r.RGB&&(q===r.UNSIGNED_SHORT&&mt&&(J=mt.RGB16_EXT),q===r.SHORT&&mt&&(J=mt.RGB16_SNORM_EXT),q===r.UNSIGNED_INT_5_9_9_9_REV&&(J=r.RGB9_E5),q===r.UNSIGNED_INT_10F_11F_11F_REV&&(J=r.R11F_G11F_B10F)),R===r.RGBA){let Q=ut?Ho:he.getTransfer(tt);q===r.FLOAT&&(J=r.RGBA32F),q===r.HALF_FLOAT&&(J=r.RGBA16F),q===r.UNSIGNED_BYTE&&(J=Q===we?r.SRGB8_ALPHA8:r.RGBA8),q===r.UNSIGNED_SHORT&&mt&&(J=mt.RGBA16_EXT),q===r.SHORT&&mt&&(J=mt.RGBA16_SNORM_EXT),q===r.UNSIGNED_SHORT_4_4_4_4&&(J=r.RGBA4),q===r.UNSIGNED_SHORT_5_5_5_1&&(J=r.RGB5_A1)}return(J===r.R16F||J===r.R32F||J===r.RG16F||J===r.RG32F||J===r.RGBA16F||J===r.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function p(B,R){let q;return B?R===null||R===pi||R===rr?q=r.DEPTH24_STENCIL8:R===Xn?q=r.DEPTH32F_STENCIL8:R===oo&&(q=r.DEPTH24_STENCIL8,Gt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):R===null||R===pi||R===rr?q=r.DEPTH_COMPONENT24:R===Xn?q=r.DEPTH_COMPONENT32F:R===oo&&(q=r.DEPTH_COMPONENT16),q}function _(B,R){return w(B)===!0||B.isFramebufferTexture&&B.minFilter!==Ge&&B.minFilter!==gn?Math.log2(Math.max(R.width,R.height))+1:B.mipmaps.length>0?B.mipmaps.length:B.isCompressedTexture&&Array.isArray(B.image)?R.mipmaps.length:1}function T(B){let R=new WeakRef(B);n.get(B).__ref=R,m.add(R),v.register(B,R,R)}function S(B){let R=n.get(B).__ref;R!==void 0&&(m.delete(R),v.unregister(R))}function P(B){C(B.target)}function L(B){N(B.target)}function C(B){B.removeEventListener("dispose",P),S(B),F(B),B.isVideoTexture&&h.delete(B),B.isHTMLTexture&&u.delete(B)}function N(B){B.removeEventListener("dispose",L),S(B),W(B)}function D(){for(let B of m){let R=B.deref();R!==void 0&&(R.isRenderTarget===!0?N(R):C(R))}m.clear(),u.clear()}function F(B){let R=n.get(B);if(R.__webglInit===void 0)return;let q=B.source,rt=f.get(q);if(rt){let tt=rt[R.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&z(B),Object.keys(rt).length===0&&f.delete(q)}n.remove(B)}function z(B){let R=n.get(B);r.deleteTexture(R.__webglTexture);let q=B.source,rt=f.get(q);delete rt[R.__cacheKey],o.memory.textures--}function W(B){let R=n.get(B);R.__depthDisposeCallback&&R.__depthDisposeCallback();let q=B.depthTexture;if(q&&q.renderTarget===B&&C(q),B.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(R.__webglFramebuffer[tt]))for(let ut=0;ut<R.__webglFramebuffer[tt].length;ut++)r.deleteFramebuffer(R.__webglFramebuffer[tt][ut]);else r.deleteFramebuffer(R.__webglFramebuffer[tt]);R.__webglDepthbuffer&&r.deleteRenderbuffer(R.__webglDepthbuffer[tt])}else{if(Array.isArray(R.__webglFramebuffer))for(let tt=0;tt<R.__webglFramebuffer.length;tt++)r.deleteFramebuffer(R.__webglFramebuffer[tt]);else r.deleteFramebuffer(R.__webglFramebuffer);if(R.__webglDepthbuffer&&r.deleteRenderbuffer(R.__webglDepthbuffer),R.__webglMultisampledFramebuffer&&r.deleteFramebuffer(R.__webglMultisampledFramebuffer),R.__webglColorRenderbuffer)for(let tt=0;tt<R.__webglColorRenderbuffer.length;tt++)R.__webglColorRenderbuffer[tt]&&r.deleteRenderbuffer(R.__webglColorRenderbuffer[tt]);R.__webglDepthRenderbuffer&&r.deleteRenderbuffer(R.__webglDepthRenderbuffer)}let rt=B.textures;for(let tt=0,ut=rt.length;tt<ut;tt++){let mt=n.get(rt[tt]);mt.__webglTexture&&(r.deleteTexture(mt.__webglTexture),o.memory.textures--),n.remove(rt[tt])}n.remove(B)}let V=0;function $(){V=0}function st(){return V}function et(B){V=B}function zt(){let B=V;return B>=i.maxTextures&&Gt("WebGLTextures: Trying to use "+(B+1)+" texture units while this GPU supports only "+i.maxTextures),V+=1,B}function K(B){let R=[];return R.push(B.wrapS),R.push(B.wrapT),R.push(B.wrapR||0),R.push(B.magFilter),R.push(B.minFilter),R.push(B.anisotropy),R.push(B.internalFormat),R.push(B.format),R.push(B.type),R.push(B.generateMipmaps),R.push(B.mipmapsAutoUpdate),R.push(B.premultiplyAlpha),R.push(B.flipY),R.push(B.unpackAlignment),R.push(B.colorSpace),R.join()}function pt(B,R){let q=n.get(B);if(B.isVideoTexture&&qe(B),B.isRenderTargetTexture===!1&&B.isExternalTexture!==!0&&B.version>0&&q.__version!==B.version){let rt=B.image;if(rt===null)Gt("WebGLRenderer: Texture marked for update but no image data found.");else if(rt.complete===!1)Gt("WebGLRenderer: Texture marked for update but image is incomplete");else{ct(q,B,R);return}}else B.isExternalTexture&&(q.__webglTexture=B.sourceTexture?B.sourceTexture:null);e.bindTexture(r.TEXTURE_2D,q.__webglTexture,r.TEXTURE0+R)}function Et(B,R){let q=n.get(B);if(B.isRenderTargetTexture===!1&&B.version>0&&q.__version!==B.version){ct(q,B,R);return}else B.isExternalTexture&&(q.__webglTexture=B.sourceTexture?B.sourceTexture:null);e.bindTexture(r.TEXTURE_2D_ARRAY,q.__webglTexture,r.TEXTURE0+R)}function Ot(B,R){let q=n.get(B);if(B.isRenderTargetTexture===!1&&B.version>0&&q.__version!==B.version){ct(q,B,R);return}e.bindTexture(r.TEXTURE_3D,q.__webglTexture,r.TEXTURE0+R)}function _t(B,R){let q=n.get(B);if(B.version>0&&q.__version!==B.version){Ct(q,B,R);return}e.bindTexture(r.TEXTURE_CUBE_MAP,q.__webglTexture,r.TEXTURE0+R)}let Vt={[Ki]:r.REPEAT,[jn]:r.CLAMP_TO_EDGE,[hc]:r.MIRRORED_REPEAT},De={[Ge]:r.NEAREST,[kc]:r.NEAREST_MIPMAP_NEAREST,[fd]:r.NEAREST_MIPMAP_LINEAR,[gn]:r.LINEAR,[x0]:r.LINEAR_MIPMAP_NEAREST,[es]:r.LINEAR_MIPMAP_LINEAR},Ht={[b0]:r.NEVER,[wd]:r.ALWAYS,[w0]:r.LESS,[_d]:r.LEQUAL,[M0]:r.EQUAL,[bd]:r.GEQUAL,[S0]:r.GREATER,[T0]:r.NOTEQUAL};function oe(B,R){let q=R.magFilter,rt=R.minFilter;if(R.type===Xn&&R.format!==Ci&&R.format!==Di&&t.has("OES_texture_float_linear")===!1&&((q!==Ge||rt!==Ge&&rt!==kc)&&Ln("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=Ge,rt=rt!==Ge&&rt!==gn&&R.mipmaps.length>0?kc:Ge),r.texParameteri(B,r.TEXTURE_WRAP_S,Vt[R.wrapS]),r.texParameteri(B,r.TEXTURE_WRAP_T,Vt[R.wrapT]),(B===r.TEXTURE_3D||B===r.TEXTURE_2D_ARRAY)&&r.texParameteri(B,r.TEXTURE_WRAP_R,Vt[R.wrapR]),r.texParameteri(B,r.TEXTURE_MAG_FILTER,De[q]),r.texParameteri(B,r.TEXTURE_MIN_FILTER,De[rt]),R.compareFunction&&(r.texParameteri(B,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(B,r.TEXTURE_COMPARE_FUNC,Ht[R.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(R.magFilter===Ge||R.minFilter!==fd&&R.minFilter!==es||R.type===Xn&&t.has("OES_texture_float_linear")===!1)return;if(R.anisotropy>1||n.get(R).__currentAnisotropy){let tt=t.get("EXT_texture_filter_anisotropic");r.texParameterf(B,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,i.getMaxAnisotropy())),n.get(R).__currentAnisotropy=R.anisotropy}}}function xe(B,R){let q=!1;B.__webglInit===void 0&&(B.__webglInit=!0,R.addEventListener("dispose",P),T(R));let rt=R.source,tt=f.get(rt);tt===void 0&&(tt={},f.set(rt,tt));let ut=K(R);if(ut!==B.__cacheKey){tt[ut]===void 0&&(tt[ut]={texture:r.createTexture(),usedTimes:0},o.memory.textures++,q=!0),tt[ut].usedTimes++;let mt=tt[B.__cacheKey];mt!==void 0&&(tt[B.__cacheKey].usedTimes--,mt.usedTimes===0&&z(R)),B.__cacheKey=ut,B.__webglTexture=tt[ut].texture}return q}function it(B,R,q){return Math.floor(Math.floor(B/q)/R)}function dt(B,R,q,rt){let ut=B.updateRanges;if(ut.length===0)e.texSubImage2D(r.TEXTURE_2D,0,0,0,R.width,R.height,q,rt,R.data);else{ut.sort((Pt,O)=>Pt.start-O.start);let mt=0;for(let Pt=1;Pt<ut.length;Pt++){let O=ut[mt],j=ut[Pt],ot=O.start+O.count,lt=it(j.start,R.width,4),yt=it(O.start,R.width,4);j.start<=ot+1&&lt===yt&&it(j.start+j.count-1,R.width,4)===lt?O.count=Math.max(O.count,j.start+j.count-O.start):(++mt,ut[mt]=j)}ut.length=mt+1;let J=e.getParameter(r.UNPACK_ROW_LENGTH),Q=e.getParameter(r.UNPACK_SKIP_PIXELS),ft=e.getParameter(r.UNPACK_SKIP_ROWS);e.pixelStorei(r.UNPACK_ROW_LENGTH,R.width);for(let Pt=0,O=ut.length;Pt<O;Pt++){let j=ut[Pt],ot=Math.floor(j.start/4),lt=Math.ceil(j.count/4),yt=ot%R.width,wt=Math.floor(ot/R.width),Xt=lt,at=1;e.pixelStorei(r.UNPACK_SKIP_PIXELS,yt),e.pixelStorei(r.UNPACK_SKIP_ROWS,wt),e.texSubImage2D(r.TEXTURE_2D,0,yt,wt,Xt,at,q,rt,R.data)}B.clearUpdateRanges(),e.pixelStorei(r.UNPACK_ROW_LENGTH,J),e.pixelStorei(r.UNPACK_SKIP_PIXELS,Q),e.pixelStorei(r.UNPACK_SKIP_ROWS,ft)}}function ct(B,R,q){let rt=r.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(rt=r.TEXTURE_2D_ARRAY),R.isData3DTexture&&(rt=r.TEXTURE_3D);let tt=xe(B,R),ut=R.source;e.bindTexture(rt,B.__webglTexture,r.TEXTURE0+q);let mt=n.get(ut);if(ut.version!==mt.__version||tt===!0){if(e.activeTexture(r.TEXTURE0+q),(typeof ImageBitmap<"u"&&R.image instanceof ImageBitmap)===!1){let at=he.getPrimaries(he.workingColorSpace),ee=R.colorSpace===ns?null:he.getPrimaries(R.colorSpace),Bt=R.colorSpace===ns||at===ee?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,R.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Bt)}e.pixelStorei(r.UNPACK_ALIGNMENT,R.unpackAlignment);let Q=y(R.image,!1,i.maxTextureSize);Q=Wt(R,Q);let ft=s.convert(R.format,R.colorSpace),Pt=s.convert(R.type),O=M(R.internalFormat,ft,Pt,R.normalized,R.colorSpace,R.isVideoTexture);oe(rt,R);let j,ot=R.mipmaps,lt=R.isVideoTexture!==!0,yt=mt.__version===void 0||tt===!0,wt=ut.dataReady,Xt=_(R,Q);if(R.isDepthTexture)O=p(R.format===Di,R.type),yt&&(lt?e.texStorage2D(r.TEXTURE_2D,1,O,Q.width,Q.height):e.texImage2D(r.TEXTURE_2D,0,O,Q.width,Q.height,0,ft,Pt,null));else if(R.isDataTexture)if(ot.length>0){lt&&yt&&e.texStorage2D(r.TEXTURE_2D,Xt,O,ot[0].width,ot[0].height);for(let at=0,ee=ot.length;at<ee;at++)j=ot[at],lt?wt&&e.texSubImage2D(r.TEXTURE_2D,at,0,0,j.width,j.height,ft,Pt,j.data):e.texImage2D(r.TEXTURE_2D,at,O,j.width,j.height,0,ft,Pt,j.data);R.generateMipmaps=!1}else lt?(yt&&e.texStorage2D(r.TEXTURE_2D,Xt,O,Q.width,Q.height),wt&&dt(R,Q,ft,Pt)):e.texImage2D(r.TEXTURE_2D,0,O,Q.width,Q.height,0,ft,Pt,Q.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){lt&&yt&&e.texStorage3D(r.TEXTURE_2D_ARRAY,Xt,O,ot[0].width,ot[0].height,Q.depth);for(let at=0,ee=ot.length;at<ee;at++)if(j=ot[at],R.format!==mi)if(ft!==null)if(lt){if(wt)if(R.layerUpdates.size>0){let Bt=Nd(j.width,j.height,R.format,R.type);for(let Mt of R.layerUpdates){let se=j.data.subarray(Mt*Bt/j.data.BYTES_PER_ELEMENT,(Mt+1)*Bt/j.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,at,0,0,Mt,j.width,j.height,1,ft,se)}}else e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,at,0,0,0,j.width,j.height,Q.depth,ft,j.data)}else e.compressedTexImage3D(r.TEXTURE_2D_ARRAY,at,O,j.width,j.height,Q.depth,0,j.data,0,0);else Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else lt?wt&&e.texSubImage3D(r.TEXTURE_2D_ARRAY,at,0,0,0,j.width,j.height,Q.depth,ft,Pt,j.data):e.texImage3D(r.TEXTURE_2D_ARRAY,at,O,j.width,j.height,Q.depth,0,ft,Pt,j.data);R.layerUpdates.size>0&&R.clearLayerUpdates()}else{lt&&yt&&e.texStorage2D(r.TEXTURE_2D,Xt,O,ot[0].width,ot[0].height);for(let at=0,ee=ot.length;at<ee;at++)j=ot[at],R.format!==mi?ft!==null?lt?wt&&e.compressedTexSubImage2D(r.TEXTURE_2D,at,0,0,j.width,j.height,ft,j.data):e.compressedTexImage2D(r.TEXTURE_2D,at,O,j.width,j.height,0,j.data):Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):lt?wt&&e.texSubImage2D(r.TEXTURE_2D,at,0,0,j.width,j.height,ft,Pt,j.data):e.texImage2D(r.TEXTURE_2D,at,O,j.width,j.height,0,ft,Pt,j.data)}else if(R.isDataArrayTexture)if(lt){if(yt&&e.texStorage3D(r.TEXTURE_2D_ARRAY,Xt,O,Q.width,Q.height,Q.depth),wt)if(R.layerUpdates.size>0){let at=Nd(Q.width,Q.height,R.format,R.type);for(let ee of R.layerUpdates){let Bt=Q.data.subarray(ee*at/Q.data.BYTES_PER_ELEMENT,(ee+1)*at/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,ee,Q.width,Q.height,1,ft,Pt,Bt)}R.clearLayerUpdates()}else e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ft,Pt,Q.data)}else e.texImage3D(r.TEXTURE_2D_ARRAY,0,O,Q.width,Q.height,Q.depth,0,ft,Pt,Q.data);else if(R.isData3DTexture)lt?(yt&&e.texStorage3D(r.TEXTURE_3D,Xt,O,Q.width,Q.height,Q.depth),wt&&e.texSubImage3D(r.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ft,Pt,Q.data)):e.texImage3D(r.TEXTURE_3D,0,O,Q.width,Q.height,Q.depth,0,ft,Pt,Q.data);else if(R.isFramebufferTexture){if(yt)if(lt)e.texStorage2D(r.TEXTURE_2D,Xt,O,Q.width,Q.height);else{let at=Q.width,ee=Q.height;for(let Bt=0;Bt<Xt;Bt++)e.texImage2D(r.TEXTURE_2D,Bt,O,at,ee,0,ft,Pt,null),at>>=1,ee>>=1}}else if(R.isHTMLTexture){if(typeof r.texElementSubImage2D=="function"){let at=r.canvas;if(at.getAttribute("content")!=="drawable"&&at.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==at){at.appendChild(Q),u.add(R),at.onpaint=se=>{let Je=se.changedElements;for(let si of u)Je.includes(si.image)&&(si.needsUpdate=!0)},at.requestPaint();return}let ee;try{ee=at.getElementImageDefaultSize(Q)}catch(se){if(se.name!=="InvalidStateError")throw se;at.requestPaint();return}let Bt=Math.ceil(ee.width),Mt=Math.ceil(ee.height);if(Bt===0||Mt===0)return;(yt||B.__width!==Bt||B.__height!==Mt)&&(e.texImage2D(r.TEXTURE_2D,0,r.RGBA8,Bt,Mt,0,r.RGBA,r.UNSIGNED_BYTE,null),B.__width=Bt,B.__height=Mt),r.texElementSubImage2D(r.TEXTURE_2D,0,0,0,Q,{width:Bt,height:Mt}),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(ot.length>0){if(lt&&yt){let at=Zt(ot[0]);e.texStorage2D(r.TEXTURE_2D,Xt,O,at.width,at.height)}for(let at=0,ee=ot.length;at<ee;at++)j=ot[at],lt?wt&&e.texSubImage2D(r.TEXTURE_2D,at,0,0,ft,Pt,j):e.texImage2D(r.TEXTURE_2D,at,O,ft,Pt,j);R.generateMipmaps=!1}else if(lt){if(yt){let at=Zt(Q);e.texStorage2D(r.TEXTURE_2D,Xt,O,at.width,at.height)}wt&&e.texSubImage2D(r.TEXTURE_2D,0,0,0,ft,Pt,Q)}else e.texImage2D(r.TEXTURE_2D,0,O,ft,Pt,Q);w(R)&&R.mipmapsAutoUpdate===!0&&b(rt),mt.__version=ut.version,R.onUpdate&&R.onUpdate(R)}B.__version=R.version}function Ct(B,R,q){if(R.image.length!==6)return;let rt=xe(B,R),tt=R.source;e.bindTexture(r.TEXTURE_CUBE_MAP,B.__webglTexture,r.TEXTURE0+q);let ut=n.get(tt);if(tt.version!==ut.__version||rt===!0){e.activeTexture(r.TEXTURE0+q);let mt=he.getPrimaries(he.workingColorSpace),J=R.colorSpace===ns?null:he.getPrimaries(R.colorSpace),Q=R.colorSpace===ns||mt===J?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,R.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),e.pixelStorei(r.UNPACK_ALIGNMENT,R.unpackAlignment),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let ft=R.isCompressedTexture||R.image[0].isCompressedTexture,Pt=R.image[0]&&R.image[0].isDataTexture,O=[];for(let Mt=0;Mt<6;Mt++)!ft&&!Pt?O[Mt]=y(R.image[Mt],!0,i.maxCubemapSize):O[Mt]=Pt?R.image[Mt].image:R.image[Mt],O[Mt]=Wt(R,O[Mt]);let j=O[0],ot=s.convert(R.format,R.colorSpace),lt=s.convert(R.type),yt=M(R.internalFormat,ot,lt,R.normalized,R.colorSpace),wt=R.isVideoTexture!==!0,Xt=ut.__version===void 0||rt===!0,at=tt.dataReady,ee=_(R,j);oe(r.TEXTURE_CUBE_MAP,R);let Bt;if(R.isDepthTexture){if(yt=p(R.format===Di,R.type),Xt)if(wt)e.texStorage2D(r.TEXTURE_CUBE_MAP,1,yt,j.width,j.height);else for(let Mt=0;Mt<6;Mt++)e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,yt,j.width,j.height,0,ot,lt,null)}else if(ft){wt&&Xt&&e.texStorage2D(r.TEXTURE_CUBE_MAP,ee,yt,j.width,j.height);for(let Mt=0;Mt<6;Mt++){Bt=O[Mt].mipmaps;for(let se=0;se<Bt.length;se++){let Je=Bt[se];R.format!==mi?ot!==null?wt?at&&e.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se,0,0,Je.width,Je.height,ot,Je.data):e.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se,yt,Je.width,Je.height,0,Je.data):Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):wt?at&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se,0,0,Je.width,Je.height,ot,lt,Je.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se,yt,Je.width,Je.height,0,ot,lt,Je.data)}}}else{if(Bt=R.mipmaps,wt&&Xt){Bt.length>0&&ee++;let Mt=Zt(O[0]);e.texStorage2D(r.TEXTURE_CUBE_MAP,ee,yt,Mt.width,Mt.height)}for(let Mt=0;Mt<6;Mt++)if(Pt){wt?at&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,O[Mt].width,O[Mt].height,ot,lt,O[Mt].data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,yt,O[Mt].width,O[Mt].height,0,ot,lt,O[Mt].data);for(let se=0;se<Bt.length;se++){let si=Bt[se].image[Mt].image;wt?at&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se+1,0,0,si.width,si.height,ot,lt,si.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se+1,yt,si.width,si.height,0,ot,lt,si.data)}}else{wt?at&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,ot,lt,O[Mt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,yt,ot,lt,O[Mt]);for(let se=0;se<Bt.length;se++){let Je=Bt[se];wt?at&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se+1,0,0,ot,lt,Je.image[Mt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,se+1,yt,ot,lt,Je.image[Mt])}}}w(R)&&R.mipmapsAutoUpdate===!0&&b(r.TEXTURE_CUBE_MAP),ut.__version=tt.version,R.onUpdate&&R.onUpdate(R)}B.__version=R.version}function vt(B,R,q,rt,tt,ut){let mt=s.convert(q.format,q.colorSpace),J=s.convert(q.type),Q=M(q.internalFormat,mt,J,q.normalized,q.colorSpace),ft=n.get(R),Pt=n.get(q);if(Pt.__renderTarget=R,!ft.__hasExternalTextures){let O=Math.max(1,R.width>>ut),j=Math.max(1,R.height>>ut);tt===r.TEXTURE_3D||tt===r.TEXTURE_2D_ARRAY?e.texImage3D(tt,ut,Q,O,j,R.depth,0,mt,J,null):e.texImage2D(tt,ut,Q,O,j,0,mt,J,null)}e.bindFramebuffer(r.FRAMEBUFFER,B),ht(R)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,rt,tt,Pt.__webglTexture,0,Re(R)):(tt===r.TEXTURE_2D||tt>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,rt,tt,Pt.__webglTexture,ut),e.bindFramebuffer(r.FRAMEBUFFER,null)}function Qt(B,R,q){if(r.bindRenderbuffer(r.RENDERBUFFER,B),R.depthBuffer){let rt=R.depthTexture,tt=rt&&rt.isDepthTexture?rt.type:null,ut=p(R.stencilBuffer,tt),mt=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;ht(R)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Re(R),ut,R.width,R.height):q?r.renderbufferStorageMultisample(r.RENDERBUFFER,Re(R),ut,R.width,R.height):r.renderbufferStorage(r.RENDERBUFFER,ut,R.width,R.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,mt,r.RENDERBUFFER,B)}else{let rt=R.textures;for(let tt=0;tt<rt.length;tt++){let ut=rt[tt],mt=s.convert(ut.format,ut.colorSpace),J=s.convert(ut.type),Q=M(ut.internalFormat,mt,J,ut.normalized,ut.colorSpace);ht(R)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Re(R),Q,R.width,R.height):q?r.renderbufferStorageMultisample(r.RENDERBUFFER,Re(R),Q,R.width,R.height):r.renderbufferStorage(r.RENDERBUFFER,Q,R.width,R.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function Ut(B,R,q){let rt=R.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(r.FRAMEBUFFER,B),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let tt=n.get(R.depthTexture);tt.__renderTarget=R;let ut=rt?R.depthTexture.image[0]:R.depthTexture.image;(!tt.__webglTexture||ut.width!==R.width||ut.height!==R.height)&&(ut.width=R.width,ut.height=R.height,R.depthTexture.needsUpdate=!0),rt?_t(R.depthTexture,0):pt(R.depthTexture,0);let mt=tt.__webglTexture,J=Re(R),Q=rt?r.TEXTURE_CUBE_MAP_POSITIVE_X+q:r.TEXTURE_2D,ft=R.depthTexture.format===Di?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(R.depthTexture.format===Ci)ht(R)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,ft,Q,mt,0,J):r.framebufferTexture2D(r.FRAMEBUFFER,ft,Q,mt,0);else if(R.depthTexture.format===Di)ht(R)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,ft,Q,mt,0,J):r.framebufferTexture2D(r.FRAMEBUFFER,ft,Q,mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ae(B){let R=n.get(B),q=B.isWebGLCubeRenderTarget===!0;if(R.__boundDepthTexture!==B.depthTexture){let rt=B.depthTexture;if(R.__depthDisposeCallback&&R.__depthDisposeCallback(),rt){let tt=()=>{delete R.__boundDepthTexture,delete R.__depthDisposeCallback,rt.removeEventListener("dispose",tt)};rt.addEventListener("dispose",tt),R.__depthDisposeCallback=tt}R.__boundDepthTexture=rt}if(B.depthTexture&&!R.__autoAllocateDepthBuffer)if(q)for(let rt=0;rt<6;rt++)Ut(R.__webglFramebuffer[rt],B,rt);else B.texture.mipmaps.length>0?Ut(R.__webglFramebuffer[0],B,0):Ut(R.__webglFramebuffer,B,0);else if(q){R.__webglDepthbuffer=[];for(let rt=0;rt<6;rt++)if(e.bindFramebuffer(r.FRAMEBUFFER,R.__webglFramebuffer[rt]),R.__webglDepthbuffer[rt]===void 0)R.__webglDepthbuffer[rt]=r.createRenderbuffer(),Qt(R.__webglDepthbuffer[rt],B,!1);else{let tt=B.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ut=R.__webglDepthbuffer[rt];r.bindRenderbuffer(r.RENDERBUFFER,ut),r.framebufferRenderbuffer(r.FRAMEBUFFER,tt,r.RENDERBUFFER,ut)}}else if(B.texture.mipmaps.length>0?e.bindFramebuffer(r.FRAMEBUFFER,R.__webglFramebuffer[0]):e.bindFramebuffer(r.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer===void 0)R.__webglDepthbuffer=r.createRenderbuffer(),Qt(R.__webglDepthbuffer,B,!1);else{let tt=B.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ut=R.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,ut),r.framebufferRenderbuffer(r.FRAMEBUFFER,tt,r.RENDERBUFFER,ut)}e.bindFramebuffer(r.FRAMEBUFFER,null)}function fe(B,R,q){let rt=n.get(B);R!==void 0&&vt(rt.__webglFramebuffer,B,B.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),q!==void 0&&ae(B)}function be(B){let R=B.texture,q=n.get(B),rt=n.get(R);B.addEventListener("dispose",L),T(B);let tt=B.textures,ut=B.isWebGLCubeRenderTarget===!0,mt=tt.length>1;if(mt||(rt.__webglTexture===void 0&&(rt.__webglTexture=r.createTexture()),rt.__version=R.version,o.memory.textures++),ut){q.__webglFramebuffer=[];for(let J=0;J<6;J++)if(R.mipmaps.length>0){q.__webglFramebuffer[J]=[];for(let Q=0;Q<R.mipmaps.length;Q++)q.__webglFramebuffer[J][Q]=r.createFramebuffer()}else q.__webglFramebuffer[J]=r.createFramebuffer()}else{if(R.mipmaps.length>0){q.__webglFramebuffer=[];for(let J=0;J<R.mipmaps.length;J++)q.__webglFramebuffer[J]=r.createFramebuffer()}else q.__webglFramebuffer=r.createFramebuffer();if(mt)for(let J=0,Q=tt.length;J<Q;J++){let ft=n.get(tt[J]);ft.__webglTexture===void 0&&(ft.__webglTexture=r.createTexture(),o.memory.textures++)}if(B.samples>0&&ht(B)===!1){q.__webglMultisampledFramebuffer=r.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(r.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let J=0;J<tt.length;J++){let Q=tt[J];q.__webglColorRenderbuffer[J]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,q.__webglColorRenderbuffer[J]);let ft=s.convert(Q.format,Q.colorSpace),Pt=s.convert(Q.type),O=M(Q.internalFormat,ft,Pt,Q.normalized,Q.colorSpace,B.isXRRenderTarget===!0),j=Re(B);r.renderbufferStorageMultisample(r.RENDERBUFFER,j,O,B.width,B.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+J,r.RENDERBUFFER,q.__webglColorRenderbuffer[J])}r.bindRenderbuffer(r.RENDERBUFFER,null),B.depthBuffer&&(q.__webglDepthRenderbuffer=r.createRenderbuffer(),Qt(q.__webglDepthRenderbuffer,B,!0)),e.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ut){e.bindTexture(r.TEXTURE_CUBE_MAP,rt.__webglTexture),oe(r.TEXTURE_CUBE_MAP,R);for(let J=0;J<6;J++)if(R.mipmaps.length>0)for(let Q=0;Q<R.mipmaps.length;Q++)vt(q.__webglFramebuffer[J][Q],B,R,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+J,Q);else vt(q.__webglFramebuffer[J],B,R,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);w(R)?b(r.TEXTURE_CUBE_MAP):R.mipmaps.length>0&&r.texParameteri(r.TEXTURE_CUBE_MAP,r.TEXTURE_MAX_LEVEL,R.mipmaps.length-1),e.unbindTexture()}else if(mt){for(let J=0,Q=tt.length;J<Q;J++){let ft=tt[J],Pt=n.get(ft),O=r.TEXTURE_2D;(B.isWebGL3DRenderTarget||B.isWebGLArrayRenderTarget)&&(O=B.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(O,Pt.__webglTexture),oe(O,ft),vt(q.__webglFramebuffer,B,ft,r.COLOR_ATTACHMENT0+J,O,0),w(ft)&&b(O)}e.unbindTexture()}else{let J=r.TEXTURE_2D;if((B.isWebGL3DRenderTarget||B.isWebGLArrayRenderTarget)&&(J=B.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(J,rt.__webglTexture),oe(J,R),R.mipmaps.length>0)for(let Q=0;Q<R.mipmaps.length;Q++)vt(q.__webglFramebuffer[Q],B,R,r.COLOR_ATTACHMENT0,J,Q);else vt(q.__webglFramebuffer,B,R,r.COLOR_ATTACHMENT0,J,0);w(R)?b(J):R.mipmaps.length>0&&r.texParameteri(J,r.TEXTURE_MAX_LEVEL,R.mipmaps.length-1),e.unbindTexture()}B.depthBuffer&&ae(B)}function H(B){let R=B.textures;for(let q=0,rt=R.length;q<rt;q++){let tt=R[q];if(w(tt)&&tt.mipmapsAutoUpdate===!0){let ut=A(B),mt=n.get(tt).__webglTexture;e.bindTexture(ut,mt),b(ut),e.unbindTexture()}}}let je=[];function le(B){if(B.samples>0){if(ht(B)===!1){let R=B.textures,q=B.width,rt=B.height,tt=r.COLOR_BUFFER_BIT,ut=B.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,mt=n.get(B),J=R.length>1;if(J)for(let ft=0;ft<R.length;ft++)e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+ft,r.RENDERBUFFER,null),e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+ft,r.TEXTURE_2D,null,0);e.bindFramebuffer(r.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),B.texture.mipmaps.length>0?e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let ft=0;ft<R.length;ft++){if(B.resolveDepthBuffer&&(B.depthBuffer&&(tt|=r.DEPTH_BUFFER_BIT),B.stencilBuffer&&B.resolveStencilBuffer&&(tt|=r.STENCIL_BUFFER_BIT)),J){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,mt.__webglColorRenderbuffer[ft]);let Pt=n.get(R[ft]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Pt,0)}r.blitFramebuffer(0,0,q,rt,0,0,q,rt,tt,r.NEAREST),l===!0&&(je.length=0,je.push(r.COLOR_ATTACHMENT0+ft),B.depthBuffer&&B.storeMultisampledDepthBuffer===!1&&je.push(ut),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,je))}if(e.bindFramebuffer(r.READ_FRAMEBUFFER,null),e.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),J)for(let ft=0;ft<R.length;ft++){e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+ft,r.RENDERBUFFER,mt.__webglColorRenderbuffer[ft]);let Pt=n.get(R[ft]).__webglTexture;e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+ft,r.TEXTURE_2D,Pt,0)}e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(B.depthBuffer&&B.storeMultisampledDepthBuffer===!1&&l){let R=B.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[R])}}}function Re(B){return Math.min(i.maxSamples,B.samples)}function ht(B){let R=n.get(B);return B.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function qe(B){let R=o.render.frame;h.get(B)!==R&&(h.set(B,R),B.update())}function Wt(B,R){let q=B.colorSpace,rt=B.format,tt=B.type;return B.isCompressedTexture===!0||B.isVideoTexture===!0||q!==Go&&q!==ns&&(he.getTransfer(q)===we?(rt!==mi||tt!==Nn)&&Gt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):qt("WebGLTextures: Unsupported texture color space:",q)),R}function Zt(B){return typeof HTMLImageElement<"u"&&B instanceof HTMLImageElement?(c.width=B.naturalWidth||B.width,c.height=B.naturalHeight||B.height):typeof VideoFrame<"u"&&B instanceof VideoFrame?(c.width=B.displayWidth,c.height=B.displayHeight):(c.width=B.width,c.height=B.height),c}this.allocateTextureUnit=zt,this.resetTextureUnits=$,this.getTextureUnits=st,this.setTextureUnits=et,this.setTexture2D=pt,this.setTexture2DArray=Et,this.setTexture3D=Ot,this.setTextureCube=_t,this.rebindTextures=fe,this.setupRenderTarget=be,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=le,this.setupDepthRenderbuffer=ae,this.setupFrameBufferTexture=vt,this.useMultisampledRTT=ht,this.dispose=D}function sS(r,t){function e(n,i=ns){let s,o=he.getTransfer(i);if(n===Nn)return r.UNSIGNED_BYTE;if(n===Gc)return r.UNSIGNED_SHORT_4_4_4_4;if(n===Hc)return r.UNSIGNED_SHORT_5_5_5_1;if(n===gd)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===xd)return r.UNSIGNED_INT_10F_11F_11F_REV;if(n===pd)return r.BYTE;if(n===md)return r.SHORT;if(n===oo)return r.UNSIGNED_SHORT;if(n===Vc)return r.INT;if(n===pi)return r.UNSIGNED_INT;if(n===Xn)return r.FLOAT;if(n===Ke)return r.HALF_FLOAT;if(n===vd)return r.ALPHA;if(n===yd)return r.RGB;if(n===mi)return r.RGBA;if(n===Ci)return r.DEPTH_COMPONENT;if(n===Di)return r.DEPTH_STENCIL;if(n===ao)return r.RED;if(n===Wc)return r.RED_INTEGER;if(n===As)return r.RG;if(n===qc)return r.RG_INTEGER;if(n===Xc)return r.RGBA_INTEGER;if(n===Ia||n===Pa||n===La||n===Na)if(o===we)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Ia)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Pa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===La)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Na)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Ia)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Pa)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===La)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Na)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Yc||n===$c||n===Zc||n===Kc)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Yc)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$c)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Zc)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Kc)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===jc||n===Jc||n===Qc||n===th||n===eh||n===Da||n===nh)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===jc||n===Jc)return o===we?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Qc)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===th)return s.COMPRESSED_R11_EAC;if(n===eh)return s.COMPRESSED_SIGNED_R11_EAC;if(n===Da)return s.COMPRESSED_RG11_EAC;if(n===nh)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ih||n===sh||n===rh||n===oh||n===ah||n===lh||n===ch||n===hh||n===uh||n===dh||n===fh||n===ph||n===mh||n===gh)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===ih)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===sh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===rh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===oh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ah)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===lh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ch)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===hh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===uh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===dh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===fh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ph)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===mh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===gh)return o===we?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===xh||n===vh||n===yh)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===xh)return o===we?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===vh)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===yh)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===_h||n===bh||n===Fa||n===wh)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===_h)return s.COMPRESSED_RED_RGTC1_EXT;if(n===bh)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fa)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===wh)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===rr?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:e}}var rS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,oS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,$d=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new sa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new We({vertexShader:rS,fragmentShader:oS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new de(new Oe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Zd=class extends Ri{constructor(t,e){super();let n=this,i=null,s=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,v=typeof XRWebGLBinding<"u",g=new $d,x={},y=e.getContextAttributes(),w=null,b=null,A=[],M=[],p=new nt,_=null,T=null,S=new mn;S.viewport=new Ee;let P=new mn;P.viewport=new Ee;let L=[S,P],C=new Oc,N=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let pt=A[K];return pt===void 0&&(pt=new Yr,A[K]=pt),pt.getTargetRaySpace()},this.getControllerGrip=function(K){let pt=A[K];return pt===void 0&&(pt=new Yr,A[K]=pt),pt.getGripSpace()},this.getHand=function(K){let pt=A[K];return pt===void 0&&(pt=new Yr,A[K]=pt),pt.getHandSpace()};function F(K){let pt=M.indexOf(K.inputSource);if(pt===-1)return;let Et=A[pt];Et!==void 0&&(Et.update(K.inputSource,K.frame,c||o),Et.dispatchEvent({type:K.type,data:K.inputSource}))}function z(){i.removeEventListener("select",F),i.removeEventListener("selectstart",F),i.removeEventListener("selectend",F),i.removeEventListener("squeeze",F),i.removeEventListener("squeezestart",F),i.removeEventListener("squeezeend",F),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",W);for(let K=0;K<A.length;K++){let pt=M[K];pt!==null&&(M[K]=null,A[K].disconnect(pt))}N=null,D=null,g.reset();for(let K in x)delete x[K];if(t.setRenderTarget(w),f=null,d=null,u=null,i=null,b=null,zt.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(p.width,p.height,!1),T!==null){let K=T.camera;K.fov=T.fov,K.zoom=T.zoom,K.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,n.isPresenting===!0&&Gt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&Gt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(K){if(i=K,i!==null){if(w=t.getRenderTarget(),i.addEventListener("select",F),i.addEventListener("selectstart",F),i.addEventListener("selectend",F),i.addEventListener("squeeze",F),i.addEventListener("squeezestart",F),i.addEventListener("squeezeend",F),i.addEventListener("end",z),i.addEventListener("inputsourceschange",W),y.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(p),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Et=null,Ot=null,_t=null;y.depth&&(_t=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Et=y.stencil?Di:Ci,Ot=y.stencil?rr:pi);let Vt={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(Vt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new He(d.textureWidth,d.textureHeight,{format:mi,type:Nn,depthTexture:new ji(d.textureWidth,d.textureHeight,Ot,void 0,void 0,void 0,void 0,void 0,void 0,Et),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Et={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,e,Et),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new He(f.framebufferWidth,f.framebufferHeight,{format:mi,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),zt.setContext(i),zt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function W(K){for(let pt=0;pt<K.removed.length;pt++){let Et=K.removed[pt],Ot=M.indexOf(Et);Ot>=0&&(M[Ot]=null,A[Ot].disconnect(Et))}for(let pt=0;pt<K.added.length;pt++){let Et=K.added[pt],Ot=M.indexOf(Et);if(Ot===-1){for(let Vt=0;Vt<A.length;Vt++)if(Vt>=M.length){M.push(Et),Ot=Vt;break}else if(M[Vt]===null){M[Vt]=Et,Ot=Vt;break}if(Ot===-1)break}let _t=A[Ot];_t&&_t.connect(Et)}}function V(K,pt){pt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(pt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(i===null)return;let pt=K.near,Et=K.far;g.texture!==null&&(g.depthNear>0&&(pt=g.depthNear),g.depthFar>0&&(Et=g.depthFar)),C.near=P.near=S.near=pt,C.far=P.far=S.far=Et,(N!==C.near||D!==C.far)&&(i.updateRenderState({depthNear:C.near,depthFar:C.far}),N=C.near,D=C.far),C.layers.mask=K.layers.mask|6,S.layers.mask=C.layers.mask&-5,P.layers.mask=C.layers.mask&-3;let Ot=K.parent,_t=C.cameras;V(C,Ot);for(let Vt=0;Vt<_t.length;Vt++)V(_t[Vt],Ot);C.projectionMatrix.copy(S.projectionMatrix),C.projectionMatrixInverse.copy(S.projectionMatrixInverse),T===null&&K.isPerspectiveCamera&&(T={camera:K,fov:K.fov,zoom:K.zoom}),$(K,C,Ot)};function $(K,pt,Et){Et===null?K.matrix.copy(pt.matrixWorld):(K.matrix.copy(Et.matrixWorld),K.matrix.invert(),K.matrix.multiply(pt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(pt.projectionMatrix),K.projectionMatrixInverse.copy(pt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=$s*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(C)},this.getCameraTexture=function(K){return x[K]};let st=null;function et(K,pt){if(h=pt.getViewerPose(c||o),m=pt,h!==null){let Et=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let Ot=!1;Et.length!==C.cameras.length&&(C.cameras.length=0,Ot=!0);for(let Ht=0;Ht<Et.length;Ht++){let oe=Et[Ht],xe=null;if(f!==null)xe=f.getViewport(oe);else{let dt=u.getViewSubImage(d,oe);xe=dt.viewport,Ht===0&&(t.setRenderTargetTextures(b,dt.colorTexture,dt.depthStencilTexture),t.setRenderTarget(b))}let it=L[Ht];it===void 0&&(it=new mn,it.layers.enable(Ht),it.viewport=new Ee,L[Ht]=it),it.matrix.fromArray(oe.transform.matrix),it.matrix.decompose(it.position,it.quaternion,it.scale),it.projectionMatrix.fromArray(oe.projectionMatrix),it.projectionMatrixInverse.copy(it.projectionMatrix).invert(),it.viewport.set(xe.x,xe.y,xe.width,xe.height),Ht===0&&(C.matrix.copy(it.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),Ot===!0&&C.cameras.push(it)}let _t=i.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){u=n.getBinding();let Ht=u.getDepthInformation(Et[0]);Ht&&Ht.isValid&&Ht.texture&&g.init(Ht,i.renderState)}if(_t&&_t.includes("camera-access")&&v){t.state.unbindTexture(),u=n.getBinding();for(let Ht=0;Ht<Et.length;Ht++){let oe=Et[Ht].camera;if(oe){let xe=x[oe];xe||(xe=new sa,x[oe]=xe);let it=u.getCameraImage(oe);xe.sourceTexture=it}}}}for(let Et=0;Et<A.length;Et++){let Ot=M[Et],_t=A[Et];Ot!==null&&_t!==void 0&&_t.update(Ot,pt,c||o)}st&&st(K,pt),pt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:pt}),m=null}let zt=new rm;zt.setAnimationLoop(et),this.setAnimationLoop=function(K){st=K},this.dispose=function(){}}},aS=new ue,mm=new Kt;mm.set(-1,0,0,0,1,0,0,0,1);function lS(r,t){function e(g,x){g.matrixAutoUpdate===!0&&g.updateMatrix(),x.value.copy(g.matrix)}function n(g,x){x.color.getRGB(g.fogColor.value,Id(r)),x.isFog?(g.fogNear.value=x.near,g.fogFar.value=x.far):x.isFogExp2&&(g.fogDensity.value=x.density)}function i(g,x,y,w,b){x.isNodeMaterial?x.uniformsNeedUpdate=!1:x.isMeshBasicMaterial?s(g,x):x.isMeshLambertMaterial?(s(g,x),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)):x.isMeshToonMaterial?(s(g,x),u(g,x)):x.isMeshPhongMaterial?(s(g,x),h(g,x),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)):x.isMeshStandardMaterial?(s(g,x),d(g,x),x.isMeshPhysicalMaterial&&f(g,x,b)):x.isMeshMatcapMaterial?(s(g,x),m(g,x)):x.isMeshDepthMaterial?s(g,x):x.isMeshDistanceMaterial?(s(g,x),v(g,x)):x.isMeshNormalMaterial?s(g,x):x.isLineBasicMaterial?(o(g,x),x.isLineDashedMaterial&&a(g,x)):x.isPointsMaterial?l(g,x,y,w):x.isSpriteMaterial?c(g,x):x.isShadowMaterial?(g.color.value.copy(x.color),g.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function s(g,x){g.opacity.value=x.opacity,x.color&&g.diffuse.value.copy(x.color),x.emissive&&g.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(g.map.value=x.map,e(x.map,g.mapTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,e(x.alphaMap,g.alphaMapTransform)),x.bumpMap&&(g.bumpMap.value=x.bumpMap,e(x.bumpMap,g.bumpMapTransform),g.bumpScale.value=x.bumpScale,x.side===xn&&(g.bumpScale.value*=-1)),x.normalMap&&(g.normalMap.value=x.normalMap,e(x.normalMap,g.normalMapTransform),g.normalScale.value.copy(x.normalScale),x.side===xn&&g.normalScale.value.negate()),x.displacementMap&&(g.displacementMap.value=x.displacementMap,e(x.displacementMap,g.displacementMapTransform),g.displacementScale.value=x.displacementScale,g.displacementBias.value=x.displacementBias),x.emissiveMap&&(g.emissiveMap.value=x.emissiveMap,e(x.emissiveMap,g.emissiveMapTransform)),x.specularMap&&(g.specularMap.value=x.specularMap,e(x.specularMap,g.specularMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest);let y=t.get(x),w=y.envMap,b=y.envMapRotation;w&&(g.envMap.value=w,g.envMapRotation.value.setFromMatrix4(aS.makeRotationFromEuler(b)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(mm),g.reflectivity.value=x.reflectivity,g.ior.value=x.ior,g.refractionRatio.value=x.refractionRatio),x.lightMap&&(g.lightMap.value=x.lightMap,g.lightMapIntensity.value=x.lightMapIntensity,e(x.lightMap,g.lightMapTransform)),x.aoMap&&(g.aoMap.value=x.aoMap,g.aoMapIntensity.value=x.aoMapIntensity,e(x.aoMap,g.aoMapTransform))}function o(g,x){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,x.map&&(g.map.value=x.map,e(x.map,g.mapTransform))}function a(g,x){g.dashSize.value=x.dashSize,g.totalSize.value=x.dashSize+x.gapSize,g.scale.value=x.scale}function l(g,x,y,w){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,g.size.value=x.size*y,g.scale.value=w*.5,x.map&&(g.map.value=x.map,e(x.map,g.uvTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,e(x.alphaMap,g.alphaMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest)}function c(g,x){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,g.rotation.value=x.rotation,x.map&&(g.map.value=x.map,e(x.map,g.mapTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,e(x.alphaMap,g.alphaMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest)}function h(g,x){g.specular.value.copy(x.specular),g.shininess.value=Math.max(x.shininess,1e-4)}function u(g,x){x.gradientMap&&(g.gradientMap.value=x.gradientMap)}function d(g,x){g.metalness.value=x.metalness,x.metalnessMap&&(g.metalnessMap.value=x.metalnessMap,e(x.metalnessMap,g.metalnessMapTransform)),g.roughness.value=x.roughness,x.roughnessMap&&(g.roughnessMap.value=x.roughnessMap,e(x.roughnessMap,g.roughnessMapTransform)),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)}function f(g,x,y){g.ior.value=x.ior,x.diffuseRoughness>0&&(g.diffuseRoughness.value=x.diffuseRoughness,x.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=x.diffuseRoughnessMap,e(x.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),x.sheen>0&&(g.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),g.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(g.sheenColorMap.value=x.sheenColorMap,e(x.sheenColorMap,g.sheenColorMapTransform)),x.sheenRoughnessMap&&(g.sheenRoughnessMap.value=x.sheenRoughnessMap,e(x.sheenRoughnessMap,g.sheenRoughnessMapTransform))),x.clearcoat>0&&(g.clearcoat.value=x.clearcoat,g.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(g.clearcoatMap.value=x.clearcoatMap,e(x.clearcoatMap,g.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,e(x.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(g.clearcoatNormalMap.value=x.clearcoatNormalMap,e(x.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===xn&&g.clearcoatNormalScale.value.negate())),x.dispersion>0&&(g.dispersion.value=x.dispersion),x.retroreflectivity>0&&(g.retroreflectivity.value=x.retroreflectivity),x.iridescence>0&&(g.iridescence.value=x.iridescence,g.iridescenceIOR.value=x.iridescenceIOR,g.iridescenceThicknessMinimum.value=x.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=x.iridescenceThicknessMaximum,x.iridescenceMap&&(g.iridescenceMap.value=x.iridescenceMap,e(x.iridescenceMap,g.iridescenceMapTransform)),x.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=x.iridescenceThicknessMap,e(x.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),x.transmission>0&&(g.transmission.value=x.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),x.transmissionMap&&(g.transmissionMap.value=x.transmissionMap,e(x.transmissionMap,g.transmissionMapTransform)),g.thickness.value=x.thickness,x.thicknessMap&&(g.thicknessMap.value=x.thicknessMap,e(x.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=x.attenuationDistance,g.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(g.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(g.anisotropyMap.value=x.anisotropyMap,e(x.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=x.specularIntensity,g.specularColor.value.copy(x.specularColor),x.specularColorMap&&(g.specularColorMap.value=x.specularColorMap,e(x.specularColorMap,g.specularColorMapTransform)),x.specularIntensityMap&&(g.specularIntensityMap.value=x.specularIntensityMap,e(x.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,x){x.matcap&&(g.matcap.value=x.matcap)}function v(g,x){let y=t.get(x).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function cS(r,t,e,n){let i={},s={};function o(y,w){let b=w.program;n.uniformBlockBinding(y,b,i[y.id])}function a(y,w){let b=i[y.id];b===void 0&&(m(y),b=l(y),i[y.id]=b,y.addEventListener("dispose",g));let A=w.program;n.updateUBOMapping(y,A);let M=t.render.frame;s[y.id]!==M&&(c(y),s[y.id]=M)}function l(y){let w=r.createBuffer(),b=y.__size,A=y.usage;return r.bindBuffer(r.UNIFORM_BUFFER,w),r.bufferData(r.UNIFORM_BUFFER,b,A),r.bindBuffer(r.UNIFORM_BUFFER,null),w}function c(y){let w=i[y.id],b=y.uniforms,A=y.__cache;r.bindBuffer(r.UNIFORM_BUFFER,w);for(let M=0,p=b.length;M<p;M++){let _=b[M];if(Array.isArray(_))for(let T=0,S=_.length;T<S;T++)h(_[T],M,T,A);else h(_,M,0,A)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function h(y,w,b,A){if(d(y,w,b,A)===!0){let M=y.__offset,p=y.value;if(Array.isArray(p)){let _=0;for(let T=0;T<p.length;T++){let S=p[T],P=v(S,!0);u(S,y.__data,_),_+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(p,y.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,M,y.__data)}}function u(y,w,b){typeof y=="number"||typeof y=="boolean"?w[b]=y:y.isMatrix3?(w[b]=y.elements[0],w[b+1]=y.elements[1],w[b+2]=y.elements[2],w[b+3]=0,w[b+4]=y.elements[3],w[b+5]=y.elements[4],w[b+6]=y.elements[5],w[b+7]=0,w[b+8]=y.elements[6],w[b+9]=y.elements[7],w[b+10]=y.elements[8],w[b+11]=0):ArrayBuffer.isView(y)?w.set(y.subarray(0,w.length-b),b):y.toArray(w,b)}function d(y,w,b,A){let M=y.value,p=w+"_"+b;if(Array.isArray(M)){A[p]===void 0&&(A[p]=[]);let _=A[p],T=!1;for(let S=0;S<M.length;S++)f(M[S],_,S)===!0&&(T=!0);return T}return f(M,A,p)}function f(y,w,b){if(w[b]===void 0)return typeof y=="number"||typeof y=="boolean"?w[b]=y:ArrayBuffer.isView(y)?w[b]=y.slice():w[b]=y.clone(),!0;{let A=w[b];if(typeof y=="number"||typeof y=="boolean"){if(A!==y)return w[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(A.equals(y)===!1)return A.copy(y),!0}}return!1}function m(y){let w=y.uniforms,b=0,A=16;for(let p=0,_=w.length;p<_;p++){let T=Array.isArray(w[p])?w[p]:[w[p]];for(let S=0,P=T.length;S<P;S++){let L=T[S],C=Array.isArray(L.value)?L.value:[L.value],N=Array.isArray(w[p])||Array.isArray(L.value),D=b;for(let z=0,W=C.length;z<W;z++){let V=C[z],$=v(V,N),st=b%A,et=st%$.boundary,zt=st+et;b+=et,zt!==0&&A-zt<$.storage&&(b+=A-zt),z===0&&(D=b),b+=$.storage}let F=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new F((b-D)/Float32Array.BYTES_PER_ELEMENT),L.__offset=D}}let M=b%A;return M>0&&(b+=A-M),y.__size=b,y.__cache={},this}function v(y,w){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?Gt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):Gt("WebGLRenderer: Unsupported uniform value type.",y),w===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(y){let w=y.target;w.removeEventListener("dispose",g),r.deleteBuffer(i[w.id]),delete i[w.id],delete s[w.id]}function x(){for(let y in i)r.deleteBuffer(i[y]);i={},s={}}return{bind:o,update:a,dispose:x}}var hS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Fi=null;function uS(){return Fi===null&&(Fi=new Qo(hS,16,16,As,Ke),Fi.name="DFG_LUT",Fi.minFilter=gn,Fi.magFilter=gn,Fi.wrapS=jn,Fi.wrapT=jn,Fi.generateMipmaps=!1,Fi.needsUpdate=!0),Fi}var Ih=class{constructor(t={}){let{canvas:e=A0(),context:n=null,depth:i=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Nn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let v=f,g=new Set([Xc,qc,Wc]),x=new Set([Nn,pi,oo,rr,Gc,Hc]),y=new Uint32Array(4),w=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,M=null,p=[],_=[],T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let S=this,P=!1,L=null,C=null,N=null,D=null;this._outputColorSpace=Sn;let F=0,z=0,W=null,V=-1,$=null,st=new Ee,et=new Ee,zt=null,K=new St(0),pt=0,Et=e.width,Ot=e.height,_t=1,Vt=null,De=null,Ht=new Ee(0,0,Et,Ot),oe=new Ee(0,0,Et,Ot),xe=!1,it=new xs,dt=new gc,ct=!1,Ct=!1,vt=new ue,Qt=new k,Ut=new Ee,ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fe=!1;function be(){return W===null?_t:1}let H=n;function je(I,G){return e.getContext(I,G)}let le,Re,ht,qe,Wt,Zt,B,R,q,rt,tt,ut,mt,J,Q,ft,Pt,O,j,ot,lt,yt,wt;try{let I={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ee,!1),e.addEventListener("webglcontextrestored",Bt,!1),e.addEventListener("webglcontextcreationerror",Mt,!1),H===null){let G="webgl2";if(H=je(G,I),H===null)throw je(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Xt()}catch(I){throw e.removeEventListener("webglcontextlost",ee,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),qt("WebGLRenderer: "+I.message),I}function Xt(){le=new ww(H),le.init(),lt=new sS(H,le),Re=new uw(H,le,t,lt),ht=new nS(H,le),Re.reversedDepthBuffer&&d&&ht.buffers.depth.setReversed(!0),C=H.createFramebuffer(),N=H.createFramebuffer(),D=H.createFramebuffer(),qe=new Tw(H),Wt=new GM,Zt=new iS(H,le,ht,Wt,Re,lt,qe),B=new bw(S),R=new S_(H),yt=new cw(H,R),q=new Mw(H,R,qe,yt),rt=new Ew(H,q,R,yt,qe),O=new Aw(H,Re,Zt),Q=new dw(Wt),tt=new VM(S,B,le,Re,yt,Q),ut=new lS(S,Wt),mt=new WM,J=new KM(le),Pt=new lw(S,B,ht,rt,m,l),ft=new eS(S,rt,Re),wt=new cS(H,qe,Re,ht),j=new hw(H,le,qe),ot=new Sw(H,le,qe),qe.programs=tt.programs,S.capabilities=Re,S.extensions=le,S.properties=Wt,S.renderLists=mt,S.shadowMap=ft,S.state=ht,S.info=qe}v!==Nn&&(T=new Rw(v,e.width,e.height,a,i,s));let at=new Zd(S,H);this.xr=at,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let I=le.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){let I=le.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(I){I===void 0||I===_t||(_t=I,this.setSize(Et,Ot,!1))},this.getSize=function(I){return I.set(Et,Ot)},this.setSize=function(I,G,Z=!0){if(at.isPresenting){Gt("WebGLRenderer: Can't change size while VR device is presenting.");return}Et=I,Ot=G,e.width=Math.floor(I*_t),e.height=Math.floor(G*_t),Z===!0&&(e.style.width=I+"px",e.style.height=G+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,I,G)},this.getDrawingBufferSize=function(I){return I.set(Et*_t,Ot*_t).floor()},this.setDrawingBufferSize=function(I,G,Z){Et=I,Ot=G,_t=Z,e.width=Math.floor(I*Z),e.height=Math.floor(G*Z),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,I,G)},this.setEffects=function(I){if(v===Nn){qt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(I){for(let G=0;G<I.length;G++)if(I[G].isOutputPass===!0){Gt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(I||[])},this.getCurrentViewport=function(I){return I.copy(st)},this.getViewport=function(I){return I.copy(Ht)},this.setViewport=function(I,G,Z,X){I.isVector4?Ht.set(I.x,I.y,I.z,I.w):Ht.set(I,G,Z,X),ht.viewport(st.copy(Ht).multiplyScalar(be()).round())},this.getScissor=function(I){return I.copy(oe)},this.setScissor=function(I,G,Z,X){I.isVector4?oe.set(I.x,I.y,I.z,I.w):oe.set(I,G,Z,X),ht.scissor(et.copy(oe).multiplyScalar(be()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(I){ht.setScissorTest(xe=I)},this.setOpaqueSort=function(I){Vt=I},this.setTransparentSort=function(I){De=I},this.getClearColor=function(I){return I.copy(Pt.getClearColor())},this.setClearColor=function(){Pt.setClearColor(...arguments)},this.getClearAlpha=function(){return Pt.getClearAlpha()},this.setClearAlpha=function(){Pt.setClearAlpha(...arguments)},this.clear=function(I=!0,G=!0,Z=!0){let X=0;if(I){let Y=!1;if(W!==null){let gt=W.texture.format;Y=g.has(gt)}if(Y){let gt=W.texture.type,Lt=x.has(gt),xt=Pt.getClearColor(),At=Pt.getClearAlpha(),kt=xt.r,Yt=xt.g,pe=xt.b;Lt?(y[0]=kt,y[1]=Yt,y[2]=pe,y[3]=At,H.clearBufferuiv(H.COLOR,0,y)):(w[0]=kt,w[1]=Yt,w[2]=pe,w[3]=At,H.clearBufferiv(H.COLOR,0,w))}else X|=H.COLOR_BUFFER_BIT}G&&(X|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(X|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&H.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(I){I.setRenderer(this),L=I},this.dispose=function(){e.removeEventListener("webglcontextlost",ee,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),T!==null&&T.dispose(),Pt.dispose(),mt.dispose(),J.dispose(),Zt.dispose(),Wt.dispose(),B.dispose(),rt.dispose(),q.dispose(),yt.dispose(),wt.dispose(),tt.dispose(),at.dispose(),at.removeEventListener("sessionstart",yf),at.removeEventListener("sessionend",_f),Ls.stop()};function ee(I){I.preventDefault(),qo("WebGLRenderer: Context Lost."),P=!0}function Bt(){qo("WebGLRenderer: Context Restored."),P=!1;let I=qe.autoReset,G=ft.enabled,Z=ft.autoUpdate,X=ft.needsUpdate,Y=ft.type;Xt(),qe.autoReset=I,ft.enabled=G,ft.autoUpdate=Z,ft.needsUpdate=X,ft.type=Y}function Mt(I){qt("WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function se(I){let G=I.target;G.removeEventListener("dispose",se),Je(G)}function Je(I){si(I),Wt.remove(I)}function si(I){let G=Wt.get(I).programs;G!==void 0&&(G.forEach(function(Z){tt.releaseProgram(Z)}),(I.isShaderMaterial||I.isNodeMaterial)&&tt.releaseShaderCache(I))}this.renderBufferDirect=function(I,G,Z,X,Y,gt){G===null&&(G=ae);let Lt=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,xt=Km(I,G,Z,X,Y);ht.setMaterial(X,Lt);let At=Z.index,kt=1;if(X.wireframe===!0){if(At=q.getWireframeAttribute(Z),At===void 0)return;kt=2}let Yt=Z.drawRange,pe=Z.attributes.position,Ft=Yt.start*kt,ce=(Yt.start+Yt.count)*kt;gt!==null&&(Ft=Math.max(Ft,gt.start*kt),ce=Math.min(ce,(gt.start+gt.count)*kt)),At!==null?(Ft=Math.max(Ft,0),ce=Math.min(ce,At.count)):pe!=null&&(Ft=Math.max(Ft,0),ce=Math.min(ce,pe.count));let Xe=ce-Ft;if(Xe<0||Xe===1/0)return;yt.setup(Y,X,xt,Z,At);let Pe,Ie=j;if(At!==null&&(Pe=R.get(At),Ie=ot,Ie.setIndex(Pe)),Y.isMesh)X.wireframe===!0?(ht.setLineWidth(X.wireframeLinewidth*be()),Ie.setMode(H.LINES)):Ie.setMode(H.TRIANGLES);else if(Y.isLine){let _n=X.linewidth;_n===void 0&&(_n=1),ht.setLineWidth(_n*be()),Y.isLineSegments?Ie.setMode(H.LINES):Y.isLineLoop?Ie.setMode(H.LINE_LOOP):Ie.setMode(H.LINE_STRIP)}else Y.isPoints?Ie.setMode(H.POINTS):Y.isSprite&&Ie.setMode(H.TRIANGLES);if(Y.isBatchedMesh)if(le.get("WEBGL_multi_draw"))Ie.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let _n=Y._multiDrawStarts,Nt=Y._multiDrawCounts,En=Y._multiDrawCount,Me=At?R.get(At).bytesPerElement:1,Ns=Wt.get(X).currentProgram.getUniforms();for(let bn=0;bn<En;bn++)Ns.setValue(H,"_gl_DrawID",bn),Ie.render(_n[bn]/Me,Nt[bn])}else if(Y.isInstancedMesh)Ie.renderInstances(Ft,Xe,Y.count);else if(Z.isInstancedBufferGeometry){let _n=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Nt=Math.min(Z.instanceCount,_n);Ie.renderInstances(Ft,Xe,Nt)}else Ie.render(Ft,Xe)};function vf(I,G,Z,X){L!==null&&I.isNodeMaterial&&L.setObject(X,I),ct===!0&&Q.setState(I,Z,!1),I.transparent===!0&&I.side===fn&&I.forceSinglePass===!1?(I.side=xn,I.needsUpdate=!0,vo(I,G,X),I.side=Ms,I.needsUpdate=!0,vo(I,G,X),I.side=fn):vo(I,G,X)}this.compile=function(I,G,Z=null){Z===null&&(Z=I),L!==null&&L.renderStart(I,G,Z),M=J.get(Z),M.init(G),_.push(M),Z.traverseVisible(function(Y){Y.isLight&&Y.layers.test(G.layers)&&(M.pushLight(Y),Y.castShadow&&M.pushShadow(Y))}),I!==Z&&I.traverseVisible(function(Y){Y.isLight&&Y.layers.test(G.layers)&&(M.pushLight(Y),Y.castShadow&&M.pushShadow(Y))}),M.setupLights(),L!==null&&L.updateLights(M.state.lightsArray),Ct=this.localClippingEnabled,ct=Q.init(this.clippingPlanes,Ct),ct===!0&&Q.setGlobalState(this.clippingPlanes,G),L!==null&&ft.render(M.state.shadowsArray,Z,G);let X=new Set;return I.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let gt=Y.material;if(gt)if(Array.isArray(gt))for(let Lt=0;Lt<gt.length;Lt++){let xt=gt[Lt];vf(xt,Z,G,Y),X.add(xt)}else vf(gt,Z,G,Y),X.add(gt)}),M=_.pop(),L!==null&&L.renderEnd(),X},this.compileAsync=function(I,G,Z=null){let X=this.compile(I,G,Z);return new Promise(Y=>{function gt(){if(X.forEach(function(Lt){let At=Wt.get(Lt).currentProgram;(At===void 0||At.isReady())&&X.delete(Lt)}),X.size===0){Y(I);return}setTimeout(gt,10)}le.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let $h=null;function $m(I){$h&&$h(I)}function yf(){Ls.stop()}function _f(){Ls.start()}let Ls=new rm;Ls.setAnimationLoop($m),typeof self<"u"&&Ls.setContext(self),this.setAnimationLoop=function(I){$h=I,at.setAnimationLoop(I),I===null?Ls.stop():Ls.start()},at.addEventListener("sessionstart",yf),at.addEventListener("sessionend",_f),this.render=function(I,G){if(G!==void 0&&G.isCamera!==!0){qt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;L!==null&&L.renderStart(I,G);let Z=at.enabled===!0&&at.isPresenting===!0,X=T!==null&&(W===null||Z)&&T.begin(S,W);if(I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(at.cameraAutoUpdate===!0&&at.updateCamera(G),G=at.getCamera()),I.isScene===!0&&I.onBeforeRender(S,I,G,W),M=J.get(I,_.length),M.init(G),M.state.textureUnits=Zt.getTextureUnits(),_.push(M),vt.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),G.isArrayCamera?dt.setFromArrayCamera(G):it.setFromProjectionMatrix(vt,Jn,G.reversedDepth),Ct=this.localClippingEnabled,ct=Q.init(this.clippingPlanes,Ct),A=mt.get(I,p.length),A.init(),p.push(A),this.info.render.frame++,at.enabled===!0&&at.isPresenting===!0){let Lt=S.xr.getDepthSensingMesh();Lt!==null&&Zh(Lt,G,-1/0,S.sortObjects)}Zh(I,G,0,S.sortObjects),A.finish(),L!==null&&L.updateLights(M.state.lightsArray),S.sortObjects===!0&&A.sort(Vt,De),fe=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,fe&&Pt.addToRenderList(A,I),this.info.autoReset===!0&&this.info.reset(),ct===!0&&Q.beginShadows();let Y=M.state.shadowsArray;if(ft.render(Y,I,G),ct===!0&&Q.endShadows(),(X&&T.hasRenderPass())===!1){let Lt=A.opaque,xt=A.transmissive;if(M.setupLights(),G.isArrayCamera){let At=G.cameras;if(xt.length>0)for(let kt=0,Yt=At.length;kt<Yt;kt++){let pe=At[kt];wf(Lt,xt,I,pe)}fe&&Pt.render(I);for(let kt=0,Yt=At.length;kt<Yt;kt++){let pe=At[kt];bf(A,I,pe,pe.viewport)}}else xt.length>0&&wf(Lt,xt,I,G),fe&&Pt.render(I),bf(A,I,G)}W!==null&&z===0&&(Zt.updateMultisampleRenderTarget(W),Zt.updateRenderTargetMipmap(W)),X&&T.end(S),I.isScene===!0&&I.onAfterRender(S,I,G),yt.resetDefaultState(),V=-1,$=null,_.pop(),_.length>0?(M=_[_.length-1],Zt.setTextureUnits(M.state.textureUnits),ct===!0&&Q.setGlobalState(S.clippingPlanes,M.state.camera)):M=null,p.pop(),p.length>0?A=p[p.length-1]:A=null,L!==null&&L.renderEnd()};function Zh(I,G,Z,X){if(I.visible===!1)return;if(I.layers.test(G.layers)){if(I.isGroup)Z=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update(G);else if(I.isLight)M.pushLight(I),I.castShadow&&M.pushShadow(I);else if(I.isSprite){let Lt=G.isArrayCamera?dt:it;if(!I.frustumCulled||I.intersectsFrustum(Lt)){X&&Ut.setFromMatrixPosition(I.matrixWorld).applyMatrix4(vt);let xt=rt.update(I),At=I.material;At.visible&&A.push(I,xt,At,Z,Ut.z,null,G)}}else if(I.isMesh||I.isLine||I.isPoints){let Lt=G.isArrayCamera?dt:it;if(!I.frustumCulled||I.intersectsFrustum(Lt)){let xt=rt.update(I),At=I.material;if(X&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),Ut.copy(I.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),Ut.copy(xt.boundingSphere.center)),Ut.applyMatrix4(I.matrixWorld).applyMatrix4(vt)),Array.isArray(At)){let kt=xt.groups;for(let Yt=0,pe=kt.length;Yt<pe;Yt++){let Ft=kt[Yt],ce=At[Ft.materialIndex];ce&&ce.visible&&A.push(I,xt,ce,Z,Ut.z,Ft,G)}}else At.visible&&A.push(I,xt,At,Z,Ut.z,null,G)}}}let gt=I.children;for(let Lt=0,xt=gt.length;Lt<xt;Lt++)Zh(gt[Lt],G,Z,X)}function bf(I,G,Z,X){let{opaque:Y,transmissive:gt,transparent:Lt}=I;M.setupLightsView(Z),ct===!0&&Q.setGlobalState(S.clippingPlanes,Z),X&&ht.viewport(st.copy(X)),Y.length>0&&Qa(Y,G,Z),gt.length>0&&Qa(gt,G,Z),Lt.length>0&&Qa(Lt,G,Z),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function wf(I,G,Z,X){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[X.id]===void 0){let Ft=le.has("EXT_color_buffer_half_float")||le.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[X.id]=new He(1,1,{generateMipmaps:!0,type:Ft?Ke:Nn,minFilter:es,samples:Math.max(4,Re.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:he.workingColorSpace})}let gt=M.state.transmissionRenderTarget[X.id],Lt=X.viewport||st;gt.setSize(Lt.z*S.transmissionResolutionScale,Lt.w*S.transmissionResolutionScale);let xt=S.getRenderTarget(),At=S.getActiveCubeFace(),kt=S.getActiveMipmapLevel();S.setRenderTarget(gt),S.getClearColor(K),pt=S.getClearAlpha(),pt<1&&S.setClearColor(16777215,.5),S.clear(),fe&&Pt.render(Z);let Yt=S.toneMapping;S.toneMapping=Ni;let pe=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),M.setupLightsView(X),ct===!0&&Q.setGlobalState(S.clippingPlanes,X),Qa(I,Z,X),Zt.updateMultisampleRenderTarget(gt),Zt.updateRenderTargetMipmap(gt),le.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let ce=0,Xe=G.length;ce<Xe;ce++){let Pe=G[ce],{object:Ie,geometry:_n,material:Nt,group:En}=Pe;if(Nt.side===fn&&Ie.layers.test(X.layers)){let Me=Nt.side;Nt.side=xn,Nt.needsUpdate=!0,Mf(Ie,Z,X,_n,Nt,En),Nt.side=Me,Nt.needsUpdate=!0,Ft=!0}}Ft===!0&&(Zt.updateMultisampleRenderTarget(gt),Zt.updateRenderTargetMipmap(gt))}S.setRenderTarget(xt,At,kt),S.setClearColor(K,pt),pe!==void 0&&(X.viewport=pe),S.toneMapping=Yt}function Qa(I,G,Z){let X=G.isScene===!0?G.overrideMaterial:null;for(let Y=0,gt=I.length;Y<gt;Y++){let Lt=I[Y],{object:xt,geometry:At,group:kt}=Lt,Yt=Lt.material;Yt.allowOverride===!0&&X!==null&&(Yt=X),xt.layers.test(Z.layers)&&Mf(xt,G,Z,At,Yt,kt)}}function Mf(I,G,Z,X,Y,gt){L!==null&&Y.isNodeMaterial&&L.setObject(I,Y),I.onBeforeRender(S,G,Z,X,Y,gt),I.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),Y.onBeforeRender(S,G,Z,X,I,gt),Y.transparent===!0&&Y.side===fn&&Y.forceSinglePass===!1?(Y.side=xn,Y.needsUpdate=!0,S.renderBufferDirect(Z,G,X,Y,I,gt),Y.side=Ms,Y.needsUpdate=!0,S.renderBufferDirect(Z,G,X,Y,I,gt),Y.side=fn):S.renderBufferDirect(Z,G,X,Y,I,gt),I.onAfterRender(S,G,Z,X,Y,gt)}function Sf(I){let G=0;for(let Z of I)Z.texture!==null&&G++;return G}function vo(I,G,Z){G.isScene!==!0&&(G=ae);let X=Wt.get(I),Y=M.state.lights,gt=M.state.shadowsArray,Lt=Y.state.version,xt=tt.getParameters(I,Y.state,gt,G,Z,M.state.lightProbeGridArray),At=tt.getProgramCacheKey(xt),kt=X.programs;X.environment=I.isMeshStandardMaterial||I.isMeshLambertMaterial||I.isMeshPhongMaterial?G.environment:null,X.fog=G.fog;let Yt=I.isMeshStandardMaterial||I.isMeshLambertMaterial&&!I.envMap||I.isMeshPhongMaterial&&!I.envMap;X.envMap=B.get(I.envMap||X.environment,Yt),X.envMapRotation=X.environment!==null&&I.envMap===null?G.environmentRotation:I.envMapRotation,kt===void 0&&(I.addEventListener("dispose",se),kt=new Map,X.programs=kt,X.programVariants=new Map);let pe=kt.get(At);if(pe!==void 0){if(X.currentProgram===pe&&X.lightsStateVersion===Lt)return Af(I,xt),pe}else xt.uniforms=tt.getUniforms(I),L!==null&&I.isNodeMaterial&&L.build(I,Z,xt),I.onBeforeCompile(xt,S),pe=tt.acquireProgram(xt,At),kt.set(At,pe),X.uniforms=xt.uniforms;let Ft=X.uniforms;return(!I.isShaderMaterial&&!I.isRawShaderMaterial||I.clipping===!0)&&(Ft.clippingPlanes=Q.uniform),Af(I,xt),X.needsLights=Jm(I),X.lightsStateVersion=Lt,X.needsLights&&(Ft.ambientLightColor.value=Y.state.ambient,Ft.sunLights.value=Y.state.sun,Ft.sunLightShadows.value=Y.state.sunShadow,Ft.directionalLights.value=Y.state.directional,Ft.directionalLightShadows.value=Y.state.directionalShadow,Ft.spotLights.value=Y.state.spot,Ft.spotLightShadows.value=Y.state.spotShadow,Ft.rectAreaLights.value=Y.state.rectArea,Ft.ltc_1.value=Y.state.rectAreaLTC1,Ft.ltc_2.value=Y.state.rectAreaLTC2,Ft.pointLights.value=Y.state.point,Ft.pointLightShadows.value=Y.state.pointShadow,Ft.hemisphereLights.value=Y.state.hemi,Ft.sunShadowMatrix.value=Y.state.sunShadowMatrix,Ft.sunShadowCascade.value=Y.state.sunShadowCascade,Ft.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Ft.spotLightMatrix.value=Y.state.spotLightMatrix,Ft.spotLightMap.value=Y.state.spotLightMap,Ft.pointShadowMatrix.value=Y.state.pointShadowMatrix),X.numLightProbeGrids=Sf(M.state.lightProbeGridArray),X.currentProgram=pe,X.uniformsList=null,pe}function Zm(I,G,Z,X,Y){let gt=Wt.get(I),Lt=gt.currentProgram.id+","+X+","+Y,xt=gt.programVariants.get(Lt);return xt===void 0?(xt=vo(I,G,Z),gt.programVariants.set(Lt,xt)):(gt.currentProgram=xt,gt.uniformsList=null,gt.outputColorSpace=X,gt.toneMapping=Y),xt}function Tf(I){if(I.uniformsList===null){let G=I.currentProgram.getUniforms();I.uniformsList=lo.seqWithValue(G.seq,I.uniforms)}return I.uniformsList}function Af(I,G){let Z=Wt.get(I);Z.outputColorSpace=G.outputColorSpace,Z.batching=G.batching,Z.batchingColor=G.batchingColor,Z.instancing=G.instancing,Z.instancingColor=G.instancingColor,Z.instancingMorph=G.instancingMorph,Z.skinning=G.skinning,Z.morphTargets=G.morphTargets,Z.morphNormals=G.morphNormals,Z.morphColors=G.morphColors,Z.morphTargetsCount=G.morphTargetsCount,Z.numClippingPlanes=G.numClippingPlanes,Z.numIntersection=G.numClipIntersection,Z.vertexAlphas=G.vertexAlphas,Z.vertexTangents=G.vertexTangents,Z.toneMapping=G.toneMapping}function Km(I,G,Z,X,Y){G.isScene!==!0&&(G=ae),Zt.resetTextureUnits();let gt=G.fog,Lt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?G.environment:null,xt=W===null?S.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:he.workingColorSpace,At=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,kt=B.get(X.envMap||Lt,At),Yt=X.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pe=!!Z.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ft=!!Z.morphAttributes.position,ce=!!Z.morphAttributes.normal,Xe=!!Z.morphAttributes.color,Pe=Ni;X.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(Pe=S.toneMapping);let Ie=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,_n=Ie!==void 0?Ie.length:0,Nt=Wt.get(X),En=M.state.lights;if(ct===!0&&(Ct===!0||I!==$)){let Fe=I===$&&X.id===V;Q.setState(X,I,Fe)}let Me=!1,Ns=!1;X.version===Nt.__version?Nt.needsLights&&Nt.lightsStateVersion!==En.state.version||Y.isBatchedMesh&&Nt.batching===!1||!Y.isBatchedMesh&&Nt.batching===!0||Y.isBatchedMesh&&Nt.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Nt.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Nt.instancing===!1||!Y.isInstancedMesh&&Nt.instancing===!0||Y.isSkinnedMesh&&Nt.skinning===!1||!Y.isSkinnedMesh&&Nt.skinning===!0||Y.isInstancedMesh&&Nt.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Nt.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Nt.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Nt.instancingMorph===!1&&Y.morphTexture!==null||Nt.envMap!==kt||X.fog===!0&&Nt.fog!==gt||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==Q.numPlanes||Nt.numIntersection!==Q.numIntersection)||Nt.vertexAlphas!==Yt||Nt.vertexTangents!==pe||Nt.morphTargets!==Ft||Nt.morphNormals!==ce||Nt.morphColors!==Xe||Nt.morphTargetsCount!==_n||Nt.numLightProbeGrids!==Sf(M.state.lightProbeGridArray)?Me=!0:(Nt.outputColorSpace!==xt||Nt.toneMapping!==Pe)&&(Ns=!0):(Me=!0,Nt.__version=X.version);let bn=Nt.currentProgram;(Me===!0||Ns===!0)&&(bn=Ns===!0?Zm(X,G,Y,xt,Pe):vo(X,G,Y),L&&X.isNodeMaterial&&L.onUpdateProgram(X,bn,Nt));let tl=!1,as=!1,Ds=!1,ye=bn.getUniforms(),hn=Nt.uniforms;if(ht.useProgram(bn.program)&&(tl=!0,as=!0,Ds=!0),X.id!==V&&(V=X.id,as=!0),tl||$!==I){ht.buffers.depth.getReversed()&&I.reversedDepth!==!0&&(I._reversedDepth=!0,I.updateProjectionMatrix()),ye.setValue(H,"projectionMatrix",I.projectionMatrix),ye.setValue(H,"viewMatrix",I.matrixWorldInverse);let en=ye.map.cameraPosition;en!==void 0&&en.setValue(H,Qt.setFromMatrixPosition(I.matrixWorld)),Re.logarithmicDepthBuffer&&ye.setValue(H,"logDepthBufFC",2/(Math.log(I.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ye.setValue(H,"isOrthographic",I.isOrthographicCamera===!0),$!==I&&($=I,as=!0,Ds=!0)}if(Nt.needsLights&&(En.state.sunShadowMap.length>0&&ye.setValue(H,"sunShadowMap",En.state.sunShadowMap,Zt),En.state.directionalShadowMap.length>0&&ye.setValue(H,"directionalShadowMap",En.state.directionalShadowMap,Zt),En.state.spotShadowMap.length>0&&ye.setValue(H,"spotShadowMap",En.state.spotShadowMap,Zt),En.state.pointShadowMap.length>0&&ye.setValue(H,"pointShadowMap",En.state.pointShadowMap,Zt)),Y.isSkinnedMesh){ye.setOptional(H,Y,"bindMatrix"),ye.setOptional(H,Y,"bindMatrixInverse");let Fe=Y.skeleton;Fe&&(Fe.boneTexture===null&&Fe.computeBoneTexture(),ye.setValue(H,"boneTexture",Fe.boneTexture,Zt))}Y.isBatchedMesh&&(ye.setOptional(H,Y,"batchingTexture"),ye.setValue(H,"batchingTexture",Y._matricesTexture,Zt),ye.setOptional(H,Y,"batchingIdTexture"),ye.setValue(H,"batchingIdTexture",Y._indirectTexture,Zt),ye.setOptional(H,Y,"batchingColorTexture"),Y._colorsTexture!==null&&ye.setValue(H,"batchingColorTexture",Y._colorsTexture,Zt));let ri=Z.morphAttributes;if((ri.position!==void 0||ri.normal!==void 0||ri.color!==void 0)&&O.update(Y,Z,bn),(as||Nt.receiveShadow!==Y.receiveShadow)&&(Nt.receiveShadow=Y.receiveShadow,ye.setValue(H,"receiveShadow",Y.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&G.environment!==null&&(hn.envMapIntensity.value=G.environmentIntensity),hn.dfgLUT!==void 0&&(hn.dfgLUT.value=uS()),as){if(ye.setValue(H,"toneMappingExposure",S.toneMappingExposure),Nt.needsLights&&jm(hn,Ds),gt&&X.fog===!0&&ut.refreshFogUniforms(hn,gt),ut.refreshMaterialUniforms(hn,X,_t,Ot,M.state.transmissionRenderTarget[I.id]),Nt.needsLights&&Nt.numLightProbeGrids>0){let Fe=b,en=0;for(let _i of M.state.lightProbeGridArray)_i.texture!==null&&(Fe.textures[en]=_i.texture,Fe.min[en]=_i.boundingBox.min,Fe.max[en]=_i.boundingBox.max,Fe.resolution[en]=_i.resolution,Fe.intensity[en]=_i.intensity,en++);for(let _i in Fe)Fe[_i].length=en;hn.probesSH.value=Fe.textures,hn.probesMin.value=Fe.min,hn.probesMax.value=Fe.max,hn.probesResolution.value=Fe.resolution,hn.probesIntensity.value=Fe.intensity}lo.upload(H,Tf(Nt),hn,Zt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(lo.upload(H,Tf(Nt),hn,Zt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ye.setValue(H,"center",Y.center),ye.setValue(H,"modelViewMatrix",Y.modelViewMatrix),ye.setValue(H,"normalMatrix",Y.normalMatrix),ye.setValue(H,"modelMatrix",Y.matrixWorld),X.uniformsGroups!==void 0){let Fe=X.uniformsGroups;for(let en=0,_i=Fe.length;en<_i;en++){let Cf=Fe[en];wt.update(Cf,bn),wt.bind(Cf,bn)}}return bn}function jm(I,G){I.ambientLightColor.needsUpdate=G,I.sunLights.needsUpdate=G,I.sunLightShadows.needsUpdate=G,I.directionalLights.needsUpdate=G,I.directionalLightShadows.needsUpdate=G,I.pointLights.needsUpdate=G,I.pointLightShadows.needsUpdate=G,I.spotLights.needsUpdate=G,I.spotLightShadows.needsUpdate=G,I.rectAreaLights.needsUpdate=G,I.hemisphereLights.needsUpdate=G}function Jm(I){return I.isMeshLambertMaterial||I.isMeshToonMaterial||I.isMeshPhongMaterial||I.isMeshStandardMaterial||I.isShadowMaterial||I.isShaderMaterial&&I.lights===!0}this.getActiveCubeFace=function(){return F},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return W},this.setRenderTargetTextures=function(I,G,Z){let X=Wt.get(I);X.__autoAllocateDepthBuffer=I.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Wt.get(I.texture).__webglTexture=G,Wt.get(I.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:Z,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(I,G){let Z=Wt.get(I);Z.__webglFramebuffer=G,Z.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(I,G=0,Z=0){W=I,F=G,z=Z;let X=null,Y=!1,gt=!1;if(I){let xt=Wt.get(I);if(xt.__useDefaultFramebuffer!==void 0){ht.bindFramebuffer(H.FRAMEBUFFER,xt.__webglFramebuffer),st.copy(I.viewport),et.copy(I.scissor),zt=I.scissorTest,ht.viewport(st),ht.scissor(et),ht.setScissorTest(zt),V=-1;return}else if(xt.__webglFramebuffer===void 0)Zt.setupRenderTarget(I);else if(xt.__hasExternalTextures)Zt.rebindTextures(I,Wt.get(I.texture).__webglTexture,Wt.get(I.depthTexture).__webglTexture);else if(I.depthBuffer){let Yt=I.depthTexture;if(xt.__boundDepthTexture!==Yt){if(Yt!==null&&Wt.has(Yt)&&(I.width!==Yt.image.width||I.height!==Yt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Zt.setupDepthRenderbuffer(I)}}let At=I.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(gt=!0);let kt=Wt.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Array.isArray(kt[G])?X=kt[G][Z]:X=kt[G],Y=!0):I.samples>0&&Zt.useMultisampledRTT(I)===!1?X=Wt.get(I).__webglMultisampledFramebuffer:Array.isArray(kt)?X=kt[Z]:X=kt,st.copy(I.viewport),et.copy(I.scissor),zt=I.scissorTest}else st.copy(Ht).multiplyScalar(_t).round(),et.copy(oe).multiplyScalar(_t).round(),zt=xe;if(Z!==0&&(X=C),ht.bindFramebuffer(H.FRAMEBUFFER,X)&&ht.drawBuffers(I,X),ht.viewport(st),ht.scissor(et),ht.setScissorTest(zt),Y){let xt=Wt.get(I.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+G,xt.__webglTexture,Z)}else if(gt){let xt=G;for(let At=0;At<I.textures.length;At++){let kt=Wt.get(I.textures[At]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+At,kt.__webglTexture,Z,xt)}}else if(I!==null&&Z!==0){let xt=Wt.get(I.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,xt.__webglTexture,Z)}V=-1};function Ef(I){let G=Wt.get(I);return(G.__readFormat!==I.format||G.__readType!==I.type)&&(G.__readFormat=I.format,G.__readType=I.type,G.__formatReadable=Re.textureFormatReadable(I.format),G.__typeReadable=Re.textureTypeReadable(I.type)),G}this.readRenderTargetPixels=function(I,G,Z,X,Y,gt,Lt,xt=0){if(!(I&&I.isWebGLRenderTarget)){qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=Wt.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Lt!==void 0&&(At=At[Lt]),Array.isArray(At)&&(At=At[0]),At){let kt=ht.getBoundFramebuffer(H.READ_FRAMEBUFFER);ht.bindFramebuffer(H.READ_FRAMEBUFFER,At);try{let Yt=I.textures[xt],pe=Yt.format,Ft=Yt.type;I.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+xt);let ce=Ef(Yt);if(ce.__formatReadable===!1){qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ce.__typeReadable===!1){qt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=I.width-X&&Z>=0&&Z<=I.height-Y&&H.readPixels(G,Z,X,Y,lt.convert(pe),lt.convert(Ft),gt)}finally{ht.bindFramebuffer(H.READ_FRAMEBUFFER,kt)}}},this.readRenderTargetPixelsAsync=async function(I,G,Z,X,Y,gt,Lt,xt=0){if(!(I&&I.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=Wt.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Lt!==void 0&&(At=At[Lt]),Array.isArray(At)&&(At=At[0]),At)if(G>=0&&G<=I.width-X&&Z>=0&&Z<=I.height-Y){let kt=ht.getBoundFramebuffer(H.READ_FRAMEBUFFER);ht.bindFramebuffer(H.READ_FRAMEBUFFER,At);let Yt=I.textures[xt],pe=Yt.format,Ft=Yt.type;I.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+xt);let ce=Ef(Yt);if(ce.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ce.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Xe=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Xe),H.bufferData(H.PIXEL_PACK_BUFFER,gt.byteLength,H.STREAM_READ),H.readPixels(G,Z,X,Y,lt.convert(pe),lt.convert(Ft),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),ht.bindFramebuffer(H.READ_FRAMEBUFFER,kt);let Pe=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await C0(H,Pe,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Xe),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,gt),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(Xe),H.deleteSync(Pe),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(I,G=null,Z=0){let X=Math.pow(2,-Z),Y=Math.floor(I.image.width*X),gt=Math.floor(I.image.height*X),Lt=G!==null?G.x:0,xt=G!==null?G.y:0;Zt.setTexture2D(I,0),ht.activeTexture(H.TEXTURE0),H.copyTexSubImage2D(H.TEXTURE_2D,Z,0,0,Lt,xt,Y,gt),ht.unbindTexture()},this.copyTextureToTexture=function(I,G,Z=null,X=null,Y=0,gt=0){let Lt,xt,At,kt,Yt,pe,Ft,ce,Xe,Pe=I.isCompressedTexture?I.mipmaps[gt]:I.image;if(Z!==null)Lt=Z.max.x-Z.min.x,xt=Z.max.y-Z.min.y,At=Z.isBox3?Z.max.z-Z.min.z:1,kt=Z.min.x,Yt=Z.min.y,pe=Z.isBox3?Z.min.z:0;else{let ye=Math.pow(2,-Y);Lt=Math.floor(I.width*ye),xt=Math.floor(I.height*ye),I.isDataArrayTexture?At=Pe.depth:I.isData3DTexture?At=Math.floor(Pe.depth*ye):At=1,kt=0,Yt=0,pe=0}X!==null?(Ft=X.x,ce=X.y,Xe=X.z):(Ft=0,ce=0,Xe=0);let Ie=lt.convert(G.format),_n=lt.convert(G.type),Nt;G.isData3DTexture?(Zt.setTexture3D(G,0),Nt=H.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(Zt.setTexture2DArray(G,0),Nt=H.TEXTURE_2D_ARRAY):(Zt.setTexture2D(G,0),Nt=H.TEXTURE_2D),ht.activeTexture(H.TEXTURE0),ht.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,G.flipY),ht.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),ht.pixelStorei(H.UNPACK_ALIGNMENT,G.unpackAlignment);let En=ht.getParameter(H.UNPACK_ROW_LENGTH),Me=ht.getParameter(H.UNPACK_IMAGE_HEIGHT),Ns=ht.getParameter(H.UNPACK_SKIP_PIXELS),bn=ht.getParameter(H.UNPACK_SKIP_ROWS),tl=ht.getParameter(H.UNPACK_SKIP_IMAGES);ht.pixelStorei(H.UNPACK_ROW_LENGTH,Pe.width),ht.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Pe.height),ht.pixelStorei(H.UNPACK_SKIP_PIXELS,kt),ht.pixelStorei(H.UNPACK_SKIP_ROWS,Yt),ht.pixelStorei(H.UNPACK_SKIP_IMAGES,pe);let as=I.isDataArrayTexture||I.isData3DTexture,Ds=G.isDataArrayTexture||G.isData3DTexture;if(I.isDepthTexture){let ye=Wt.get(I),hn=Wt.get(G),ri=Wt.get(ye.__renderTarget),Fe=Wt.get(hn.__renderTarget);ht.bindFramebuffer(H.READ_FRAMEBUFFER,ri.__webglFramebuffer),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,Fe.__webglFramebuffer);for(let en=0;en<At;en++)as&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Wt.get(I).__webglTexture,Y,pe+en),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Wt.get(G).__webglTexture,gt,Xe+en)),H.blitFramebuffer(kt,Yt,kt+Lt,Yt+xt,Ft,ce,Ft+Lt,ce+xt,H.DEPTH_BUFFER_BIT,H.NEAREST);ht.bindFramebuffer(H.READ_FRAMEBUFFER,null),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(Y!==0||I.isRenderTargetTexture||Wt.has(I)){let ye=Wt.get(I),hn=Wt.get(G);ht.bindFramebuffer(H.READ_FRAMEBUFFER,N),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,D);for(let ri=0;ri<At;ri++)as?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,ye.__webglTexture,Y,pe+ri):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,ye.__webglTexture,Y),Ds?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,hn.__webglTexture,gt,Xe+ri):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,hn.__webglTexture,gt),Y!==0?H.blitFramebuffer(kt,Yt,kt+Lt,Yt+xt,Ft,ce,Ft+Lt,ce+xt,H.COLOR_BUFFER_BIT,H.NEAREST):Ds?H.copyTexSubImage3D(Nt,gt,Ft,ce,Xe+ri,kt,Yt,Lt,xt):H.copyTexSubImage2D(Nt,gt,Ft,ce,kt,Yt,Lt,xt);ht.bindFramebuffer(H.READ_FRAMEBUFFER,null),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Ds?I.isDataTexture||I.isData3DTexture?H.texSubImage3D(Nt,gt,Ft,ce,Xe,Lt,xt,At,Ie,_n,Pe.data):G.isCompressedArrayTexture?H.compressedTexSubImage3D(Nt,gt,Ft,ce,Xe,Pe.width,Pe.height,At,Ie,Pe.data):H.texSubImage3D(Nt,gt,Ft,ce,Xe,Lt,xt,At,Ie,_n,Pe):I.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,gt,Ft,ce,Lt,xt,Ie,_n,Pe.data):I.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,gt,Ft,ce,Pe.width,Pe.height,Ie,Pe.data):H.texSubImage2D(H.TEXTURE_2D,gt,Ft,ce,Lt,xt,Ie,_n,Pe);ht.pixelStorei(H.UNPACK_ROW_LENGTH,En),ht.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Me),ht.pixelStorei(H.UNPACK_SKIP_PIXELS,Ns),ht.pixelStorei(H.UNPACK_SKIP_ROWS,bn),ht.pixelStorei(H.UNPACK_SKIP_IMAGES,tl),gt===0&&G.generateMipmaps===!0&&G.mipmapsAutoUpdate===!0&&H.generateMipmap(Nt),ht.unbindTexture()},this.initRenderTarget=function(I){Wt.get(I).__webglFramebuffer===void 0&&Zt.setupRenderTarget(I)},this.initTexture=function(I){I.isCubeTexture?Zt.setTextureCube(I,0):I.isData3DTexture?Zt.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?Zt.setTexture2DArray(I,0):Zt.setTexture2D(I,0),ht.unbindTexture()},this.resetState=function(){F=0,z=0,W=null,ht.reset(),yt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=he._getDrawingBufferColorSpace(t),e.unpackColorSpace=he._getUnpackColorSpace()}};var jd=512,xm=32,gm=new Ee;function dS(r,t){let e=r.value;Object.defineProperty(r,"value",{get:()=>e,set:n=>{Ln(t),e=n}})}var ka=class r extends de{constructor(){let t=r.SkyShader,e=new We({name:t.name,uniforms:gi.clone(t.uniforms),vertexShader:t.vertexShader,fragmentShader:t.fragmentShader,side:xn,depthWrite:!1});super(new Vn(1,1,1),e),dS(e.uniforms.turbidity,'Sky: "turbidity" has been deprecated. Multiply "mieCoefficient" by turbidity / 2 instead.'),this.isSky=!0,this._noiseTarget=new He(jd,jd,{type:Ke,format:ao,depthBuffer:!1,generateMipmaps:!0,minFilter:es,magFilter:gn,wrapS:Ki,wrapT:Ki});let n=new _e;n.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),n.setAttribute("uv",new Jt([0,2,0,0,2,0],2)),this._noiseMesh=new de(n,new We({name:Kd.name,vertexShader:Kd.vertexShader,fragmentShader:Kd.fragmentShader,depthTest:!1,depthWrite:!1})),this._noiseMesh.frustumCulled=!1;let i=new Ji(-1,1,1,-1,0,1),s=this._noiseTarget,o=this._noiseMesh,a=!0;e.uniforms.noiseMap.value=s.texture,e.onBeforeRender=function(c,h,u){a===!0&&(a=!1,l(c,u)),c.getCurrentViewport(gm),e.uniforms.pixelAngle.value=2/(u.projectionMatrix.elements[5]*gm.w),e.uniforms.cameraDirection.value.setFromMatrixColumn(u.matrixWorld,2).negate()};function l(c,h){let u=c.getRenderTarget(),d=c.getActiveCubeFace(),f=c.getActiveMipmapLevel(),m=c.xr.enabled,v=c.shadowMap.autoUpdate;c.xr.enabled=!1,c.shadowMap.autoUpdate=!1,c.setRenderTarget(s),c.render(o,i),c.xr.enabled=m,c.shadowMap.autoUpdate=v,c.setRenderTarget(u,d,f);let g=h.viewport;g!==void 0&&c.state.viewport(g)}}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this._noiseTarget.dispose(),this._noiseMesh.geometry.dispose(),this._noiseMesh.material.dispose()}},Kd={name:"SkyNoiseShader",vertexShader:`
		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = vec4( position.xy, 0.0, 1.0 );

		}`,fragmentShader:`
		varying vec2 vUv;

		const float NOISE_CELLS = ${xm}.0;

		// gradient at a lattice corner, wrapped so the texture tiles; sinless hash so every GPU produces the same clouds
		vec2 gradient( vec2 i ) {
			vec3 p = fract( mod( i, NOISE_CELLS ).xyx * vec3( 0.1031, 0.1030, 0.0973 ) );
			p += dot( p, p.yzx + 33.33 );
			return fract( ( p.xx + p.yz ) * p.zy ) * 2.0 - 1.0;
		}

		// 2D gradient noise: isotropic lobes like Perlin at value-noise cost
		float noise( vec2 p ) {
			vec2 i = floor( p );
			vec2 f = fract( p );
			vec2 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // quintic fade
			float a = dot( gradient( i ), f );
			float b = dot( gradient( i + vec2( 1.0, 0.0 ) ), f - vec2( 1.0, 0.0 ) );
			float c = dot( gradient( i + vec2( 0.0, 1.0 ) ), f - vec2( 0.0, 1.0 ) );
			float d = dot( gradient( i + vec2( 1.0, 1.0 ) ), f - vec2( 1.0, 1.0 ) );
			return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y ) * 1.6; // ~[-1,1]
		}

		void main() {

			gl_FragColor = vec4( noise( vUv * NOISE_CELLS ), 0.0, 0.0, 1.0 );

		}`};ka.SkyShader={name:"SkyShader",uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},mieDirectionalGSpread:{value:0},mieColor:{value:new St(.451084,.681483,1)},mieAlbedo:{value:new St(1,1,1)},absorptionScale:{value:1},absorptionColor:{value:new St(.3125,1,.04375)},sunPosition:{value:new k},sunSize:{value:1},cloudScale:{value:2e-4},cloudSpeed:{value:2e-5},cloudCoverage:{value:.4},cloudDensity:{value:.4},cloudElevation:{value:.5},showSunDisc:{value:1},time:{value:0},noiseMap:{value:null},pixelAngle:{value:.001},cameraDirection:{value:new k(0,0,-1)}},vertexShader:`
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;
		uniform vec3 mieColor;
		uniform vec3 mieAlbedo;
		uniform float absorptionScale;
		uniform vec3 absorptionColor;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying vec3 vBetaMExt;
		varying vec3 vSunE;
		varying vec3 vSunFex;

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const float MieConst = 4.0790479543861094E14;

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;
		const float ozoneExtinction = 0.016;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - exp( -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		float totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#ifdef USE_REVERSED_DEPTH_BUFFER

				gl_Position.z = 0.0; // set z to camera.far

			#else

				gl_Position.z = gl_Position.w; // set z to camera.far

			#endif

			vSunDirection = normalize( sunPosition );

			// stratospheric ozone (Chappuis band) absorption along incoming sun path
			float sunCos = max( 0.0, vSunDirection.y );
			float sunOzoneAirMass = 1.0 / sqrt( sunCos * sunCos + 0.004 );
			vSunE = sunIntensity( vSunDirection.y ) * exp( -( absorptionScale * ozoneExtinction ) * absorptionColor * sunOzoneAirMass );

			float sunfade = 1.0 - clamp( 1.0 - exp( vSunDirection.y ), 0.0, 1.0 );

			float rayleighCoefficient = max( 0.0, rayleigh - ( 1.0 - sunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients, the aerosols scatter mieAlbedo of the light they extinguish
			vBetaMExt = totalMie( turbidity ) * mieCoefficient * mieColor;
			vBetaM = vBetaMExt * mieAlbedo;

			// sun-path transmittance through lower troposphere to cloud altitude (~2km)
			float sunCloudCos = max( 0.0, vSunDirection.y + 0.03 );
			float sunCloudAirMass = 2.0 / ( sunCloudCos + sqrt( sunCloudCos * sunCloudCos + 0.012 ) );
			vSunFex = exp( -( ( vBetaR * 4600.0 + vBetaMExt * 190.0 ) * sunCloudAirMass ) );

		}`,fragmentShader:`
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying vec3 vBetaMExt;
		varying vec3 vSunE;
		varying vec3 vSunFex;

		uniform float mieDirectionalG;
		uniform float mieDirectionalGSpread;
		uniform float sunSize;
		uniform float cloudScale;
		uniform float cloudSpeed;
		uniform float cloudCoverage;
		uniform float cloudDensity;
		uniform float cloudElevation;
		uniform float showSunDisc;
		uniform float time;
		uniform sampler2D noiseMap;
		uniform float pixelAngle;
		uniform vec3 cameraDirection;

		const float NOISE_SIZE = ${jd}.0;
		const float NOISE_CELLS = ${xm}.0;
		const float OCTAVE_LEVEL = 1.0566; // log2( 2.08 ), the mipmap step between noise octaves

		// gradient noise baked into a tiling texture; level picks the mipmap that fits the pixel footprint
		float noise( vec2 p, float level ) {
			return textureLod( noiseMap, p / NOISE_CELLS, level ).r;
		}

		// Fast scalar value noise for low-frequency macro weather modulation
		float hash( vec2 i ) {
			vec3 p = fract( vec3( i.xyx ) * 0.1031 );
			p += dot( p, p.yzx + 33.33 );
			return fract( ( p.x + p.y ) * p.z );
		}

		float vnoise( vec2 p ) {
			vec2 i = floor( p );
			vec2 f = fract( p );
			vec2 u = f * f * ( 3.0 - 2.0 * f );
			return mix(
				mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), u.x ),
				mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + vec2( 1.0, 1.0 ) ), u.x ),
				u.y
			) * 2.0 - 1.0;
		}

		// Advance one rotated FBM octave (3-4-5 Pythagorean rotation avoids grid alignment)
		vec2 nextOctave( vec2 p, float drift ) {
			return vec2( p.x * 0.8 + p.y * 0.6, p.y * 0.8 - p.x * 0.6 ) * 2.08 + drift;
		}

		// 2-octave turret field for directional sun self-shadowing
		float cloudShadow( vec2 uv, float drift, float level ) {
			vec2 p = uv * 600.0;
			float base = 0.58 * noise( p, level );
			p = nextOctave( p, drift );
			base += 0.32 * noise( p, level + OCTAVE_LEVEL );
			return base * 0.72 + 0.5;
		}

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// angular radius of the sun disc in radians
		const float sunAngularRadius = 0.009308389071322325;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + cosTheta * cosTheta );
		}

		vec3 hgPhase( float cosTheta, vec3 g ) {
			vec3 g2 = g * g;
			vec3 invSqrt = inversesqrt( max( vec3( 1e-4 ), 1.0 - 2.0 * g * cosTheta + g2 ) );
			return ONE_OVER_FOURPI * ( 1.0 - g2 ) * ( invSqrt * invSqrt * invSqrt );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length (rational Kasten-Young air mass fit, <0.06% error on [0, 1])
			float cosZenith = max( 0.0, direction.y );
			float inverse = 1.0 / ( cosZenith + 0.02739 / ( 1.0 + cosZenith * ( 18.6 + 26.0 * cosZenith ) ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaMExt * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );
			float horizonMask = smoothstep( -0.15, 0.0, direction.y );

			float rPhase = rayleighPhase( ( cosTheta * horizonMask ) * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			// shorter wavelengths can scatter more strongly forward
			vec3 g = clamp( mieDirectionalG + mieDirectionalGSpread * vec3( -1.0, 0.0, 1.0 ), -0.99, 0.99 );
			vec3 mPhase = hgPhase( cosTheta, g ) * smoothstep( -0.06, 0.0, direction.y );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 betaScatOverExt = ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaMExt );
			vec3 LinBase = max( vec3( 0.0 ), vSunE * betaScatOverExt * ( 1.0 - Fex ) );
			vec3 Lin = LinBase * sqrt( LinBase );
			float sunHorizon = clamp( 1.0 - vSunDirection.y, 0.0, 1.0 );
			float sunHorizon2 = sunHorizon * sunHorizon;
			Lin *= mix( vec3( 1.0 ), sqrt( max( vec3( 0.0 ), vSunE * betaScatOverExt * Fex ) ), sunHorizon2 * sunHorizon2 * sunHorizon );

			// nightsky
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc with photospheric limb darkening: a linear law per channel
			// ( u ~ 0.54, 0.62, 0.73 ), normalized so the disc keeps its average color
			// small angles: 1 - cos( x ) = x * x / 2
			float sunRadius = sunAngularRadius * sunSize;
			float mu2 = clamp( 1.0 - 2.0 * ( 1.0 - cosTheta ) / ( sunRadius * sunRadius ), 0.0, 1.0 );
			float mu = sqrt( mu2 );
			vec3 sundisc = smoothstep( 0.0, 0.1, mu2 ) * ( vec3( 0.561, 0.479, 0.3568 ) + vec3( 0.6585, 0.7815, 0.9648 ) * mu ) * showSunDisc * smoothstep( -0.002, 0.002, direction.y );
			vec3 sundiscColor = ( 760.0 * sundisc ) * min( vSunE * Fex, 80.0 );

			vec3 skyInscatter = Lin * 0.04 + vec3( 0.0, 0.0003, 0.00075 );
			vec3 texColor = skyInscatter + L0 * 0.04 + sundiscColor;

			// Volumetric Cloud Slab
			if ( direction.y > 0.0 && cloudCoverage > 0.0 ) {

				// Intersect view ray with base and top of a curved planetary cloud slab
				float elevation = mix( 1.0, 0.1, cloudElevation );
				float slabThickness = 0.26 * mix( 0.45, 1.0, smoothstep( 0.02, 0.20, direction.y ) );
				float shellBase = 2.0 / ( sqrt( direction.y * direction.y + 0.015 ) + direction.y );
				float shellTop = 2.0 * ( 1.0 + slabThickness ) / ( sqrt( direction.y * direction.y + 0.015 * ( 1.0 + slabThickness ) ) + direction.y );

				vec2 driftUV = vec2( time * cloudSpeed );
				vec2 uvBase = direction.xz * ( shellBase / elevation ) * cloudScale + driftUV;
				vec2 uvTop = direction.xz * ( shellTop / elevation ) * cloudScale + driftUV + vec2( 0.75, 0.3 ) * cloudScale;

				// mipmap level of the cloud noise, from the footprint of one pixel on the cloud layer:
				// the larger of the tangential and radial rates at which the shell coordinates change with view angle
				float shell = sqrt( direction.y * direction.y + 0.015 );
				float tangentialRate = 0.5 * shellBase;
				float radialRate = direction.y * tangentialRate + ( 1.0 - direction.y * direction.y ) * tangentialRate * tangentialRate * ( 1.0 + direction.y / shell );
				float footprint = pixelAngle * max( dot( direction, cameraDirection ), 0.05 ) * max( tangentialRate, radialRate );
				float noiseLevel = log2( footprint * cloudScale * ( 1200.0 * NOISE_SIZE / NOISE_CELLS ) / elevation + 1e-8 );

				float evolve = time * cloudSpeed * 200.0;
				float covEnv = cloudCoverage * ( 1.0 - cloudCoverage );
				float minThreshold = 1.0 - min( 1.0, cloudCoverage + covEnv * 0.75 );

				// Evaluate 2-octave macro field at slab base first to reject clear sky in 2 noise calls
				vec2 pBase = uvBase * 600.0;
				float macroBase = 0.55 * noise( pBase, noiseLevel );
				pBase = nextOctave( pBase, evolve );
				macroBase = ( macroBase + 0.275 * noise( pBase, noiseLevel + OCTAVE_LEVEL ) ) * 0.72 + 0.5;

				if ( macroBase + 0.34 > minThreshold ) {

					// Subtle large-scale weather modulation for natural cloud banks and storm breaks
					float weather = covEnv > 0.005 ? vnoise( ( uvBase + uvTop ) * 75.0 + vec2( 2.1, 1.3 ) ) : 0.0;
					float localCov = clamp( cloudCoverage + weather * covEnv * 0.65, 0.0, 1.0 );
					float threshold = 1.0 - localCov;

					if ( localCov > 0.005 && macroBase + 0.34 > threshold ) {

						vec2 pTop = uvTop * 600.0;
						float macroTop = 0.55 * noise( pTop, noiseLevel );
						pTop = nextOctave( pTop, evolve );
						macroTop = ( macroTop + 0.275 * noise( pTop, noiseLevel + OCTAVE_LEVEL ) ) * 0.72 + 0.5;

						if ( max( macroBase, macroTop ) + 0.24 > threshold ) {

							// Estimate smooth front-surface hit height to sample turret & billow detail once in 3D
							float baseHit = smoothstep( threshold - 0.12, threshold + 0.18, macroBase );
							float slopeDiff = macroTop - macroBase;
							float hPeak = clamp( 0.5 + 0.45 * slopeDiff / ( abs( slopeDiff ) + 0.12 ), 0.15, 0.82 );
							float hProbe = mix( hPeak, 0.18, baseHit * 0.80 );

							vec2 pHit = nextOctave( mix( pBase, pTop, hProbe ), evolve );
							float n3 = noise( pHit, noiseLevel + 2.0 * OCTAVE_LEVEL );
							pHit = nextOctave( pHit, evolve );
							float n4 = noise( pHit, noiseLevel + 3.0 * OCTAVE_LEVEL );

							// Feathery fractal wisps at fringes, transitioning to cauliflower billows on cumulus bodies
							float detailFade = smoothstep( 0.025, 0.24, direction.y );
							float micro = 0.0;
							float midMax = max( macroBase, macroTop ) + 0.12 * n3 + 0.06 * n4 * detailFade;

							if ( detailFade > 0.01 && midMax + 0.10 > threshold ) {

								pHit = nextOctave( pHit, evolve );
								float n5 = noise( pHit, noiseLevel + 4.0 * OCTAVE_LEVEL );
								vec2 ep = vec2( pHit.x * 0.8 + pHit.y * 0.6, pHit.y * 0.8 - pHit.x * 0.6 ) * 2.15 - evolve * 0.7;
								float n6 = noise( ep, noiseLevel + 4.0 * OCTAVE_LEVEL + 1.1043 ); // ep is scaled by 2.15, log2( 2.15 ) = 1.1043

								float wispy = 0.65 * n5 + 0.35 * n6;
								float billow = ( 0.66 * abs( n5 ) + 0.34 * abs( n6 ) - 0.46 ) * 1.45;
								float bodyMask = smoothstep( threshold - 0.01, threshold + 0.15, midMax );
								micro = mix( wispy * 0.09, billow * 0.16, bodyMask );

							}

							float sculpt = 0.12 * n3 + ( 0.06 * n4 + micro ) * detailFade;
							float fieldBase = clamp( macroBase + sculpt * mix( 0.90, 0.60, clamp( macroBase, 0.0, 1.0 ) ), 0.0, 1.0 );
							float fieldTop = clamp( macroTop + sculpt * mix( 1.20, 0.80, clamp( macroTop, 0.0, 1.0 ) ), 0.0, 1.0 );

							if ( max( fieldBase, fieldTop ) > threshold ) {

								float depthNorm = max( 0.18, 0.88 - threshold * 0.88 );
								float pathStretch = 1.0 / max( direction.y, 0.28 );
								float stepSigma = cloudDensity * ( 22.0 / 4.0 ) * mix( 1.0, pathStretch, 0.55 );

								float vis = 1.0;
								float densitySum = 0.0;
								float accumH = 0.0;
								float accumTower = 0.0;
								float accumField = 0.0;

								// Branchless 4-step slab integration (zero noise, sqrt, or exp inside loop)
								for ( int i = 0; i < 4; i ++ ) {

									float h = ( float( i ) + 0.5 ) * 0.25;
									float colNoise = mix( fieldBase, fieldTop, h );
									float colClamped = clamp( ( colNoise - threshold ) / depthNorm, 0.0, 1.0 );
									float towerHeight = ( 2.25 * colClamped ) / ( 1.0 + 1.25 * colClamped );

									float baseShape = smoothstep( 0.0, 0.13, h );
									float crownCap = smoothstep( 0.0, 0.32, towerHeight - h + 0.07 );
									float localDensity = colClamped * ( 0.45 + 0.75 * baseShape ) * crownCap;

									float x = localDensity * stepSigma;
									float stepTrans = 1.0 / ( 1.0 + x + 0.5 * x * x );
									float w = vis * ( 1.0 - stepTrans );
									accumH += w * h;
									accumTower += w * towerHeight;
									accumField += w * colNoise;
									vis *= stepTrans;
									densitySum += localDensity;

								}

								float horizonFade = smoothstep( 0.0, 0.015 + 0.03 * cloudElevation, direction.y );
								float alpha = ( 1.0 - exp( -densitySum * stepSigma ) ) * horizonFade;

								if ( alpha > 0.001 ) {

									float invW = 1.0 / max( 1.0 - vis, 1e-4 );
									float hEff = accumH * invW;
									float towerEff = accumTower * invW;
									float fieldEff = accumField * invW;

									// Project from 3D scattering point toward the sun for turret & belly self-shadowing
									vec2 uvHit = mix( uvBase, uvTop, hEff );
									float sunDist = mix( 0.95, 0.50, max( 0.0, vSunDirection.y ) ) * ( 1.15 - 0.50 * hEff );
									vec2 sunStep = vSunDirection.xz * ( ( sunDist / elevation ) * cloudScale );
									float sunRaw = cloudShadow( uvHit + sunStep, evolve, noiseLevel );
									float sunColDepth = clamp( ( sunRaw - threshold ) / depthNorm, 0.0, 1.0 );
									float sunTower = ( 2.25 * sunColDepth ) / ( 1.0 + 1.25 * sunColDepth );

									float sunRise = max( 0.0, vSunDirection.y ) * 0.26;
									float shadow3D = max( 0.0, sunTower - ( hEff + sunRise ) );
									float slopeShadow = max( 0.0, sunRaw - fieldEff );
									float overheadDepth = max( 0.0, towerEff - hEff );
									float densityExt = cloudDensity * ( 0.70 + 1.30 * cloudDensity );
									float tau = densityExt * ( shadow3D * 3.8 + slopeShadow * 6.0 + overheadDepth * mix( 0.8, 3.0, max( 0.0, vSunDirection.y ) ) + sunColDepth * 0.8 );

									// Dual-lobe Henyey-Greenstein phase + Beer-powder multiple scattering
									float fwdInv = inversesqrt( 1.5184 - 1.44 * cosTheta );
									float hgFwd = min( 0.4816 * fwdInv * fwdInv * fwdInv, 4.5 );
									float backInv = inversesqrt( 1.0625 + 0.5 * cosTheta );
									float hgBack = 0.9375 * backInv * backInv * backInv;
									float phase = mix( hgBack, hgFwd, 0.6 );

									float optDepth = densitySum * stepSigma;
									float powder = mix( 1.0 - 0.36 * exp( -optDepth * 1.3 ), 1.0, max( 0.0, cosTheta ) );
									// direct sunlight fades exponentially with depth; multiply scattered sunlight
									// fades with the slower two-stream law, which keeps thick clouds gray
									float scatter = exp( -tau ) * phase * powder
										+ 0.48 / ( 1.0 + 0.32 * tau ) * mix( 1.0, min( phase, 1.3 ), 0.28 );

									// Attenuate overhead sky ambient through column above hEff to shade flat cloud bases
									float dayFactor = max( smoothstep( -0.1, 0.02, vSunDirection.y ), 0.03 );
									vec3 sunColor = vSunE * vSunFex * mix( 0.011, 0.028, smoothstep( 0.0, 0.5, vSunDirection.y ) );
									vec3 ambientScat = ( vBetaR * ( THREE_OVER_SIXTEENPI * 1.5 ) + vBetaM * ONE_OVER_FOURPI ) / ( vBetaR + vBetaMExt );
									vec3 ambientBase = max( vec3( 0.0 ), vSunE * ambientScat * ( 1.0 - Fex ) );
									vec3 skyAmbientTop = ambientBase * sqrt( ambientBase ) * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

									float baseAlbedo = mix( 0.42, 0.20, cloudDensity );
									float skyAccess = exp( -overheadDepth * ( 0.65 + 1.65 * cloudDensity ) );
									float heightBounce = baseAlbedo + ( 1.08 - baseAlbedo ) * skyAccess * mix( 0.72, 1.0, hEff );
									vec3 cloudColor = ( skyAmbientTop * heightBounce + sunColor * scatter ) * dayFactor;

									// Composite through sub-cloud airlight while occluding solar disc and nightsky behind clouds
									float airFraction = mix( 0.35, 0.08, cloudElevation );
									float cloudOpticalDepth = dot( vBetaR * sR * airFraction + vBetaMExt * sM * min( 1.0, airFraction * 2.5 ), vec3( 0.2126, 0.7152, 0.0722 ) );
									float cloudTransmittance = exp( -cloudOpticalDepth );
									vec3 aerialCloud = mix( skyInscatter, cloudColor, cloudTransmittance );
									texColor = mix( texColor, aerialCloud, alpha );

								}

							}

						}

					}

				}

			}

			gl_FragColor = vec4( texColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};var po={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Yn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},fS=new Ji(-1,1,1,-1,0,1),Jd=class extends _e{constructor(){super(),this.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Jt([0,2,0,0,2,0],2))}},pS=new Jd,Es=class{constructor(t){this._mesh=new de(pS,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,fS)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var mo=class extends Yn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof We?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=gi.clone(t.uniforms),this.material=new We({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new Es(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Va=class extends Yn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let i=t.getContext(),s=t.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),s.buffers.stencil.setFunc(i.ALWAYS,o,4294967295),s.buffers.stencil.setClear(a),s.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(i.EQUAL,1,4294967295),s.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),s.buffers.stencil.setLocked(!0)}},Nh=class extends Yn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var Dh=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new nt);this._width=n.width,this._height=n.height,e=new He(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ke}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new mo(po),this.copyPass.material.blending=Qi,this.timer=new ba}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let i=0,s=this.passes.length;i<s;i++){let o=this.passes[i];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Va!==void 0&&(o instanceof Va?n=!0:o instanceof Nh&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new nt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Fh=class extends Yn{constructor(t,e,n=null,i=null,s=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new St}render(t,e,n){let i=t.autoClear;t.autoClear=!1;let s,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(s=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=i}};var vm={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new St(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var go=class r extends Yn{constructor(t,e=1,n,i){super(),this.strength=e,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new nt(t.x,t.y):new nt(256,256),this.clearColor=new St(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new He(s,o,{type:Ke,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new He(s,o,{type:Ke,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new He(s,o,{type:Ke,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),s=Math.round(s/2),o=Math.round(o/2)}let a=vm;this.highPassUniforms=gi.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new We({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new nt(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=gi.clone(po.uniforms),this.blendMaterial=new We({uniforms:this.copyUniforms,vertexShader:po.vertexShader,fragmentShader:po.fragmentShader,premultipliedAlpha:!0,blending:qn,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new St,this._oldClearAlpha=1,this._basic=new dn,this._fsQuad=new Es(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(n,i),this.renderTargetsVertical[s].setSize(n,i),this.separableBlurMaterials[s].uniforms.invSize.value=new nt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,s){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),s&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=r.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=r.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let o=0;o<t;o++)e.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let i=[],s=[];for(let o=1;o<t;o+=2){let a=e[o],l=o+1<t?e[o+1]:0,c=a+l;i.push((o*a+(o+1)*l)/c),s.push(c)}return new We({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new nt(.5,.5)},direction:{value:new nt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:i},gaussianWeights:{value:s}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new We({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};go.BlurDirectionX=new nt(1,0);go.BlurDirectionY=new nt(0,1);var Ga={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var Bh=class extends Yn{constructor(){super(),this.isOutputPass=!0,this.uniforms=gi.clone(Ga.uniforms),this.material=new no({name:Ga.name,uniforms:this.uniforms,vertexShader:Ga.vertexShader,fragmentShader:Ga.fragmentShader}),this._fsQuad=new Es(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},he.getTransfer(this._outputColorSpace)===we&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===wa?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ma?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Sa?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===sr?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Aa?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ea?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ta&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function ss(r){let t=r>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function ln(r,t,e,n,i=.5){let s=new Float32Array(r*r),o=1,a=0;for(let l=0;l<e;l++){let c=Math.min(r,t<<l),h=ss(n+l*101),u=new Float32Array(c*c);for(let v=0;v<u.length;v++)u[v]=h();let d=new Int32Array(r),f=new Int32Array(r),m=new Float32Array(r);for(let v=0;v<r;v++){let g=v/r*c,x=Math.floor(g),y=g-x;d[v]=x%c,f[v]=(x+1)%c,m[v]=y*y*(3-2*y)}for(let v=0;v<r;v++){let g=d[v]*c,x=f[v]*c,y=m[v];for(let w=0;w<r;w++){let b=m[w],A=u[g+d[w]],M=u[g+f[w]],p=u[x+d[w]],_=u[x+f[w]],T=A+(M-A)*b;s[v*r+w]+=o*(T+(p+(_-p)*b-T)*y)}}a+=o,o*=i}for(let l=0;l<s.length;l++)s[l]/=a;return s}var lr=(r,t)=>{let e=document.createElement("canvas");return e.width=r,e.height=t||r,e},tf=4,ym=r=>{tf=r};function Ye(r,t,e=1,n=e){let i=new js(r);return i.wrapS=i.wrapT=Ki,i.repeat.set(e,n),t&&(i.colorSpace=Sn),i.anisotropy=tf,i}function ei(r,t){let e=lr(r),n=e.getContext("2d"),i=n.createImageData(r,r),s=i.data,o=[0,0,0];for(let a=0;a<r*r;a++)t(a,a%r,a/r|0,o),s[a*4]=o[0],s[a*4+1]=o[1],s[a*4+2]=o[2],s[a*4+3]=255;return n.putImageData(i,0,0),e}function ar(r,t,e){return ei(t,(n,i,s,o)=>{let a=r[s*t+(i+t-1)%t],l=r[s*t+(i+1)%t],c=r[(s+t-1)%t*t+i],h=r[(s+1)%t*t+i],u=(a-l)*e,d=(h-c)*e,f=1/Math.hypot(u,d,1);o[0]=(u*f*.5+.5)*255,o[1]=(d*f*.5+.5)*255,o[2]=(f*.5+.5)*255})}var Qd=(r,t,e)=>r+(t-r)*e,_m=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Ha=(r,t,e)=>(e=_m((e-r)/(t-r)),e*e*(3-2*e));function bm(r){let t={};{let e=ln(r,r/2,1,3),n=ln(r,4,4,9),i=ln(r,5,4,21),s=new Float32Array(r*r),o=a=>Math.abs(i[a]-.5)<.004&&n[a]>.56?1:0;t.asphalt={map:Ye(ei(r,(a,l,c,h)=>{let u=e[a],d=o(a);s[a]=u*.5-d*.6;let f=84+(u-.5)*36+(n[a]-.5)*30;u>.9&&(f+=22),f-=d*24,h[0]=f,h[1]=f*1,h[2]=f*1.03}),1),rough:Ye(ei(r,(a,l,c,h)=>{h[0]=h[1]=h[2]=205+(n[a]-.5)*80}))},t.asphalt.normal=Ye(ar(s,r,1.6))}{let e=ln(r,r/4,2,5),n=ln(r,3,5,15),i=ln(r,7,3,44),s=new Float32Array(r*r),o=r/2;t.concrete={map:Ye(ei(r,(a,l,c,h)=>{let u=Math.min(l%o,o-l%o),d=Math.min(c%o,o-c%o),f=Math.min(u,d)<r/340?1:0,v=150+((l/o|0)+(c/o|0)*2)*3+(e[a]-.5)*26+(n[a]-.5)*46;v-=Ha(.62,.8,i[a])*26,f&&(v=84),s[a]=e[a]*.25-f*1.4,h[0]=v,h[1]=v*.985,h[2]=v*.955}),1),rough:Ye(ei(r,(a,l,c,h)=>{h[0]=h[1]=h[2]=215-Ha(.62,.8,i[a])*70}))},t.concrete.normal=Ye(ar(s,r,1.4))}{let e=ln(r,r/4,2,6),n=ln(r,4,4,16),i=new Float32Array(r*r),s=ss(8),o=Array.from({length:256},()=>s());t.paving={map:Ye(ei(r,(a,l,c,h)=>{let u=r/8,d=r/4,f=c/u|0,m=(l+f%2*d/2)%r,v=m/d|0,g=Math.min(m%d,d-m%d),x=Math.min(c%u,u-c%u),y=Math.min(g,x)<r/170?1:0,b=158+(o[f*4+v]-.5)*34+(e[a]-.5)*26+(n[a]-.5)*24;y&&(b=98),i[a]=e[a]*.3-y,h[0]=b*1.03,h[1]=b*.97,h[2]=b*.88}),1)},t.paving.normal=Ye(ar(i,r,2)),t.paving.rough=null}{let e=ln(r,r/4,2,7),n=ln(r,6,4,17),i=e;t.grass={map:Ye(ei(r,(s,o,a,l)=>{let c=e[s],h=n[s],u=Ha(.5,.75,h);l[0]=Qd(78,128,u*.8)*(.62+c*.76),l[1]=Qd(94,116,u*.8)*(.62+c*.76),l[2]=Qd(46,66,u*.8)*(.62+c*.76)}),1),normal:Ye(ar(i,r,2.4)),rough:null}}{let e=ln(r,6,6,31,.6),n=ln(r,3,3,32),i=new Float32Array(r*r);for(let s=0;s<r;s++)for(let o=0;o<r;o++){let a=s*r+o;i[a]=Math.abs(e[a]-.5)*2+.25*Math.abs(Math.sin((s/r*9+n[a]*1.6)*Math.PI))}t.rock={map:Ye(ei(r,(s,o,a,l)=>{let c=78+i[s]*88+(n[s]-.5)*40;l[0]=c*1.06,l[1]=c*.98,l[2]=c*.87}),1),normal:Ye(ar(i,r,5)),rough:null}}{let e=ln(r,8,5,41),n=ln(r,r/8,2,42),i=new Float32Array(r*r);for(let s=0;s<i.length;s++)i[s]=e[s]*.7+(n[s]>.7?.5:0);t.dirt={map:Ye(ei(r,(s,o,a,l)=>{let c=88+e[s]*62+(n[s]>.7?22:0);l[0]=c*1.16,l[1]=c*.96,l[2]=c*.74}),1),normal:Ye(ar(i,r,2.6)),rough:null}}{let n=new Float32Array(16384);for(let s=0;s<128;s++)for(let o=0;o<128;o++)n[s*128+o]=Math.pow(.5+.5*Math.cos(o/128*Math.PI*8),.6);t.corrugated={normal:Ye(ar(n,128,5))};let i=ln(r/2,3,5,77);t.corrugated.map=Ye(ei(r/2,(s,o,a,l)=>{let c=226+(i[s]-.5)*60-Ha(.86,1,a/(r/2))*24;l[0]=c,l[1]=c,l[2]=c}),1)}t.macro=Ye(ei(256,(()=>{let e=ln(256,4,5,90),n=ln(256,11,4,91);return(i,s,o,a)=>{a[0]=e[i]*255,a[1]=n[i]*255,a[2]=0}})()));{let e=ln(256,64,2,61),n=ln(256,6,4,62);t.wear=Ye(ei(256,(i,s,o,a)=>{a[0]=a[1]=a[2]=_m(1.25-Ha(.5,.78,n[i])*.75-(e[i]>.68?.5:0))*255}))}return t}function wm(r,t,e=512){let n=lr(e),i=n.getContext("2d"),s=lr(e),o=s.getContext("2d"),a=lr(e/2),l=a.getContext("2d"),c=ss(t),h=e/4,u={plaster:["#d9c6a3","#cbb590","#e8dcc2"],brick:["#96523a","#7c402c","#c9b9a0"],concrete:["#b9b6ae","#a5a29a","#8d8b84"],glass:["#3b4a58","#2c3844","#8a949c"],cream:["#efe6d2","#dccfb4","#ffffff"],coral:["#c97a5c","#b0654a","#ecd9c4"]}[r];if(i.fillStyle=u[0],i.fillRect(0,0,e,e),o.fillStyle="rgb(0,225,0)",o.fillRect(0,0,e,e),l.fillStyle="#000",l.fillRect(0,0,e,e),r==="brick")for(let d=0;d<e;d+=e/64)for(let f=0;f<e;f+=e/32){let m=d/(e/64)%2?e/64:0;i.fillStyle=`rgba(${c()>.5?"40,10,0":"255,190,150"},${c()*.16})`,i.fillRect((f+m)%e,d,e/32-1,e/64-1),i.fillStyle="rgba(225,205,180,.16)",i.fillRect(f,d,e/32,1)}for(let d=0;d<260;d++){i.fillStyle=`rgba(${c()>.5?"0,0,0":"255,255,255"},${c()*.035})`;let f=c()*e/5;i.fillRect(c()*e,c()*e,f*.4,f)}for(let d=0;d<4;d++){r!=="glass"&&(i.fillStyle=u[1],i.fillRect(0,d*h,e,h*.05),i.fillStyle="rgba(0,0,0,.22)",i.fillRect(0,d*h+h*.05,e,h*.018));for(let f=0;f<4;f++){let m=r==="glass",v=f*h+(m?2:h*.24),g=d*h+(m?2:h*.24),x=m?h-4:h*.52,y=m?h*.8:h*.6;m||(i.fillStyle=u[2],i.fillRect(v-h*.045,g-h*.045,x+h*.09,y+h*.09),i.fillStyle="rgba(0,0,0,.35)",i.fillRect(v-h*.045,g+y+h*.045,x+h*.09,h*.025));let w=i.createLinearGradient(v,g,v+x*.5,g+y);if(w.addColorStop(0,"#5a6d7d"),w.addColorStop(.5,"#25313c"),w.addColorStop(1,"#161d25"),i.fillStyle=w,i.fillRect(v,g,x,y),i.fillStyle="rgba(0,0,0,.4)",i.fillRect(v,g,x,y*.07),i.fillRect(v,g,x*.05,y),!m&&c()<.55){i.fillStyle=["rgba(235,226,205,.75)","rgba(190,120,90,.6)","rgba(230,235,240,.6)"][c()*3|0];let b=x*(.14+c()*.16);i.fillRect(v,g,b,y),i.fillRect(v+x-b,g,b,y)}if(i.fillStyle=m?"#77828b":u[2],i.fillRect(v+x/2-1.5,g,3,y),m||i.fillRect(v,g+y*.36,x,3),o.fillStyle="rgb(0,26,150)",o.fillRect(v,g,x,y),c()<.5){let b=.5+c()*.5;l.fillStyle=`rgb(${255*b|0},${(190+c()*40)*b|0},${(110+c()*60)*b|0})`,l.fillRect(v/2,g/2,x/2,y/2)}}r==="glass"&&(i.fillStyle="#59646e",i.fillRect(0,d*h+h*.8,e,h*.2),i.fillStyle="rgba(255,255,255,.12)",i.fillRect(0,d*h+h*.8,e,2),o.fillStyle="rgb(0,110,110)",o.fillRect(0,d*h+h*.8,e,h*.2))}return{map:Ye(n,1),rm:Ye(s),em:Ye(a,1)}}function xo(r,t={}){let e=t.w||512,n=t.h||256,i=lr(e,n),s=i.getContext("2d");if(t.bg&&(s.fillStyle=t.bg,s.fillRect(0,0,e,n)),t.edge){s.strokeStyle=t.edge,s.lineWidth=n*.03;let c=n*.045;s.beginPath(),s.roundRect(c,c,e-2*c,n-2*c,n*.07),s.stroke()}s.fillStyle=t.ink||"#fff",s.textAlign=t.align||"left",s.textBaseline="middle";let o=r.length,a=e*.07;r.forEach((c,h)=>{let u=(h===0&&t.head?1.18:1)*(t.size||n/(o+1.1));s.font=`${t.weight||700} ${u}px "Inter Tight",Inter,"Segoe UI",Arial,sans-serif`,s.fillText(c,t.align==="center"?e/2:a,n*(h+.5+.12)/(o+.24),e-2*a)});let l=new js(i);return l.colorSpace=Sn,l.anisotropy=tf,l}function ef(r,t,e){let i=lr(256),s=i.getContext("2d"),o=ss(r);for(let l=0;l<(e?620:420);l++){let c=o()*6.283,h=Math.sqrt(o())*256*.44,u=256/2+Math.cos(c)*h,d=256/2+Math.sin(c)*h,f=.5+o()*.6-d/256*.18;s.save(),s.translate(u,d),s.rotate(o()*6.283),s.fillStyle=`rgb(${t[0]*f|0},${t[1]*f|0},${t[2]*f|0})`,s.beginPath(),e?s.rect(-1,-9,2.4,18):s.ellipse(0,0,4+o()*3,8+o()*5,0,0,7),s.fill(),s.restore()}let a=Ye(i,1);return a.wrapS=a.wrapT=jn,a}function Mm(){let r=lr(64),t=r.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);return e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.5,"rgba(255,255,255,.45)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64),new js(r)}var mS=new St,T3=new ue,A3=new kn,E3=new Qn,U=(r=0,t=0,e=0,n=0,i=0,s=0,o=1,a=o,l=o)=>new ue().compose(new k(r,t,e),new kn().setFromEuler(new Qn(i,n,s,"YXZ")),new k(o,a,l)),$e=class{constructor(){this.k={}}add(t,e,n,i="#ffffff"){let s=e.index?e.toNonIndexed():e.clone();return n&&s.applyMatrix4(n),(this.k[t]=this.k[t]||[]).push([s,mS.set(i).clone()]),this}box(t,e,n,i,s,o,a=0){return this.add(t,In(e,n,i,a),s,o)}build(t,e={}){let n=new Tn;for(let i in this.k){let s=this.k[i],o=0;for(let[m]of s)o+=m.attributes.position.count;let a=new Float32Array(o*3),l=new Float32Array(o*3),c=new Float32Array(o*2),h=new Float32Array(o*3),u=0;for(let[m,v]of s){let g=m.attributes,x=g.position.count;if(a.set(g.position.array,u*3),l.set(g.normal.array,u*3),g.uv&&c.set(g.uv.array,u*2),g.color)h.set(g.color.array,u*3);else for(let y=0;y<x;y++)h[(u+y)*3]=v.r,h[(u+y)*3+1]=v.g,h[(u+y)*3+2]=v.b;u+=x,m.dispose()}let d=new _e;if(d.setAttribute("position",new Ae(a,3)),d.setAttribute("normal",new Ae(l,3)),d.setAttribute("uv",new Ae(c,2)),d.setAttribute("color",new Ae(h,3)),!t[i])throw new Error("no material "+i);let f=new de(d,t[i]);f.name=i,f.castShadow=e.cast!==!1&&!/glow|decal|ground/.test(i),f.receiveShadow=e.receive!==!1,n.add(f)}return this.k={},n}};function In(r,t,e,n){let i=new Vn(r,t,e);if(n){let s=i.attributes.uv,o=[[e,t],[e,t],[r,e],[r,e],[r,t],[r,t]];for(let a=0;a<24;a++){let l=o[a/4|0];s.setXY(a,s.getX(a)*l[0]/n,s.getY(a)*l[1]/n)}}return i}var jt=(r,t,e,n=12,i)=>new ys(r,t,e,n,1,i),pn=(r,t=12,e=8)=>new ma(r,t,e),Ze=(r,t,e,n)=>{r-=n*1.2,t-=n*1.2,n=Math.min(n,r/2,t/2);let i=new Hn,s=r/2-n,o=t/2-n;i.moveTo(-s,-t/2),i.lineTo(s,-t/2),i.absarc(s,-o,n,-Math.PI/2,0),i.lineTo(r/2,o),i.absarc(s,o,n,0,Math.PI/2),i.lineTo(-s,t/2),i.absarc(-s,o,n,Math.PI/2,Math.PI),i.lineTo(-r/2,-o),i.absarc(-s,-o,n,Math.PI,Math.PI*1.5);let a=new ti(i,{depth:e-2*n*.6,bevelSize:n*.6,bevelThickness:n*.6,bevelSegments:2,curveSegments:4});return a.translate(0,0,-e/2+n*.6),a};function nf(r,t,e,n,i,s){let o=new Oe(e-r,n-t);o.rotateX(-Math.PI/2),o.translate((r+e)/2,i,(t+n)/2);let a=o.attributes.position,l=o.attributes.uv;for(let c=0;c<a.count;c++)l.setXY(c,a.getX(c)/s,-a.getZ(c)/s);return o}function vn(r,t=20){return new pa(r.map(e=>new nt(e[0],e[1])),t)}function Dn(r,t,e){let n=[],i=[],s=r[0].pts.length;for(let l of r)for(let c of l.pts)n.push(c[0],c[1],c.length>2?c[2]:l.z);for(let l=0;l<r.length-1;l++)for(let c=0;c<s;c++){let h=l*s+c,u=l*s+(c+1)%s,d=h+s,f=u+s;i.push(h,u,d,u,f,d)}for(let[l,c,h]of[[t,0,1],[e,r.length-1,0]])if(l){let u=n.length/3,d=0,f=0,m=0;for(let v=0;v<s;v++)d+=n[(c*s+v)*3],f+=n[(c*s+v)*3+1],m+=n[(c*s+v)*3+2];n.push(d/s,f/s,m/s);for(let v=0;v<s;v++){let g=c*s+v,x=c*s+(v+1)%s;h?i.push(u,x,g):i.push(u,g,x)}}let o=0;for(let l=0;l<i.length;l+=3){let c=i[l]*3,h=i[l+1]*3,u=i[l+2]*3;o+=n[c]*(n[h+1]*n[u+2]-n[h+2]*n[u+1])-n[c+1]*(n[h]*n[u+2]-n[h+2]*n[u])+n[c+2]*(n[h]*n[u+1]-n[h+1]*n[u])}if(o<0)for(let l=0;l<i.length;l+=3){let c=i[l];i[l]=i[l+1],i[l+1]=c}let a=new _e;return a.setAttribute("position",new Jt(n,3)),a.setIndex(i),a.setAttribute("uv",new Jt(new Float32Array(n.length/3*2),2)),a.computeVertexNormals(),a}function sf(r){return Dn(r.map(t=>{let[e,n,i,s,o,a]=t,l=6,c=[],h=(u,d,f)=>{for(let m=0;m<=l;m++){let v=f+m/l*Math.PI/2;c.push([u+Math.cos(v)*o,d+Math.sin(v)*o])}};h(n-o,s-o,0),h(-(n-o),s-o,Math.PI/2),h(-(n-o),i+o,Math.PI),h(n-o,i+o,Math.PI*1.5);for(let u of c){let d=(u[1]-i)/Math.max(.01,s-i);u[0]*=1-a*d*d}return{z:e,pts:c}}).reverse(),!0,!0)}var gS=(r,t,e,n=-.02,i=Math.PI+.02)=>{let s=new Hn;s.absarc(0,0,r+t,n,i,!1),s.absarc(0,0,r,i,n,!0);let o=new ti(s,{depth:e,bevelEnabled:!0,bevelSize:.018,bevelThickness:.018,bevelSegments:2,curveSegments:16});return o.rotateY(Math.PI/2),o};function Uh(r,t){let e=n=>U(0,0,0,0,0,-Math.PI/2).premultiply(t);r.add("rubber",vn([[.25,-.13],[.37,-.135],[.415,-.11],[.43,-.06],[.43,.06],[.415,.11],[.37,.135],[.25,.13]],28),e(),"#ffffff");for(let n=0;n<22;n++){let i=n/22*6.283;for(let s of[-1,1])r.add("rubber",In(.09,.028,.055),U(s*.075,Math.cos(i+s*.07)*.432,Math.sin(i+s*.07)*.432,0,i+s*.07).premultiply(t),"#cfcfcf")}r.add("alloy",vn([[0,.06],[.07,.075],[.08,.05],[.1,.03]],16),e()),r.add("alloy",vn([[.2,0],[.245,.1],[.262,.125],[.268,.125],[.262,.09],[.24,-.1]],28),e()),r.add("dark",vn([[0,-.05],[.24,-.05]],20),e(),"#15171a");for(let n=0;n<6;n++){let i=n/6*6.283;r.add("alloy",In(.045,.2,.062),U(.05,Math.cos(i)*.15,Math.sin(i)*.15,0,i).premultiply(t))}r.add("dark",jt(.15,.15,.03,18),e().multiply(U(0,-.02,0)),"#6d6f73")}function rf(r,t,e,n={}){let i=(o,a,l,c)=>r.add(o,a,(l||U()).premultiply(t),c),s=(o,a,l,c,h,u,d,f,m=0,v=0,g=0)=>i(o,In(a,l,c),U(h,u,d,m,v,g),f);i("paint",sf([[2.06,.74,.08,.52,.09,0],[2,.83,-.02,.64,.12,.01],[1.86,.88,-.06,.72,.13,.03],[1.3,.91,-.08,.8,.12,.05],[.86,.92,-.08,.85,.11,.05],[.3,.93,-.08,.86,.1,.045],[-.9,.93,-.08,.87,.1,.045],[-1.5,.92,-.07,.87,.11,.05],[-1.9,.89,-.02,.85,.12,.05],[-2.03,.8,.08,.76,.12,.04]]),null,e),i("glass",sf([[.98,.76,.76,.84,.03,0],[.62,.78,.76,1.16,.05,.08],[.3,.79,.76,1.42,.07,.12],[-.4,.8,.76,1.455,.08,.13],[-1.3,.8,.76,1.44,.08,.13],[-1.78,.78,.76,1.36,.08,.12],[-1.92,.74,.76,.86,.04,0]]),null,"#ffffff"),i("paint",sf([[.36,.67,1.4,1.44,.018,.02],[.2,.71,1.4,1.485,.035,.03],[-.6,.72,1.4,1.505,.04,.03],[-1.5,.71,1.4,1.485,.035,.03],[-1.84,.68,1.36,1.43,.025,.02]]),null,n.roof||e);for(let o of[1,-1]){s("paint",.05,.78,.075,o*.735,1.11,.655,e,0,-.83,o*.17),s("paint",.045,.64,.1,o*.755,1.12,-.38,e,0,0,o*.14),s("paint",.05,.62,.2,o*.745,1.11,-1.55,e,0,.2,o*.14),s("trim",.14,.15,1.5,o*.87,-.03,.01),s("trim",.022,.05,2.2,o*.935,.44,0);for(let a of[1.3,-1.28])i("trim",gS(.5,.075,.13),U(o>0?.83:-.96,0,a)),i("dark",jt(.5,.5,n.open?.3:.36,20),U(o*(n.open?.4:.76),0,a,0,0,Math.PI/2),"#0b0c0e"),n.open&&i("cloth",jt(.505,.505,.4,24,!0),U(o*.74,0,a,0,0,Math.PI/2),"#08090a");for(let a of[.84,-.38,-1.02])s("dark",.012,.66,.012,o*.928,.46,a,"#0a0b0d");for(let a of[0,-.72])s("alloy",.03,.035,.17,o*.942,.63,a);i("paint",Ze(.2,.17,.11,.05),U(o*1.02,.92,.66),e),s("dark",.12,.03,.05,o*.9,.87,.66,"#111"),s("mirror",.16,.12,.01,o*1.02,.92,.6),i("lamp",jt(.115,.115,.05,20),U(o*.6,.47,2.045,0,Math.PI/2),"#ffffff"),i("alloy",new Li(.125,.018,8,24),U(o*.6,.47,2.065)),s("amber",.13,.045,.03,o*.6,.27,2.05),s("tail",.1,.27,.04,o*.73,.55,-2.03),s("amber",.1,.07,.042,o*.73,.36,-2.03)}i("trim",Ze(.8,.3,.06,.05),U(0,.46,2.04));for(let o=0;o<6;o++)s("alloy",.035,.21,.03,-.3+o*.12,.46,2.075);i("trim",Ze(1.72,.22,.26,.07),U(0,.02,2.02)),i("trim",Ze(1.72,.22,.24,.07),U(0,.03,-2.03)),s("alloy",.9,.05,.05,0,-.08,2.13),s("plate",.46,.11,.012,0,.05,2.165),s("plate",.46,.11,.012,0,.06,-2.165,"#ffffff",Math.PI);for(let o of[1,-1])s("dark",.012,.012,.92,o*.52,.79,1.35,"#0a0b0d",0,.07),s("dark",.44,.014,.014,o*.3,.9,.92,"#0c0c0c",0,0,o*.1);if(s("dark",1,.012,.012,0,.752,1.84,"#0a0b0d"),s("trim",.5,.03,.2,0,.83,1.18),s("dark",.44,.5,.12,.36,.92,-.28,"#23262b"),s("dark",.44,.5,.12,-.36,.92,-.28,"#23262b"),s("dark",1.3,.14,.24,0,.84,.62,"#17191c"),n.rack!==!1){for(let o of[1,-1]){i("trim",jt(.02,.02,1.85,8),U(o*.6,1.585,-.65,0,Math.PI/2));for(let a of[.15,-.65,-1.45])s("trim",.03,.09,.03,o*.6,1.54,a)}for(let o=0;o<7;o++)i("trim",jt(.013,.013,1.2,6),U(0,1.58,.2-o*.28,0,0,Math.PI/2));i("trim",Ze(1,.1,.09,.03),U(0,1.62,.32));for(let o=0;o<6;o++)s("lamp",.12,.06,.02,-.38+o*.152,1.62,.37)}n.spare!==!1&&Uh({add:(o,a,l,c)=>r.add(o,a,l,c)},U(0,.62,-2.13,Math.PI/2,0,0,.86).premultiply(t))}function Sm(r,t){let e=new Tn,n=new $e,i={...r,paint:r.carpaint};rf(n,U(),"#ffffff",{open:!0});let s=n.build(i);e.add(s);let o=[0,1,2,3].map(u=>{let d=new $e;Uh(d,U(0,0,0,u%2?Math.PI:0));let f=d.build(i);return e.add(f),f}),a=new $e;a.add("trim",Ze(.8,.34,.56,.05),U(0,1.79,-1.2),"#ffffff"),a.box("alloy",.84,.03,.05,U(0,1.79,-1.2));let l=a.build({...i,trim:r.casing}),c=new de(pn(.085,14,10),new dn({color:"#ff2a1a",toneMapped:!1}));c.position.set(0,1.86,-1.5);let h=new Jo(new Zr({map:r.soft,color:"#ff2a1a",transparent:!0,blending:qn,depthWrite:!1}));return h.scale.setScalar(1),h.position.copy(c.position).z-=.1,l.add(c,h),l.visible=!1,e.add(l),r.carpaint.onBeforeCompile=u=>{u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vO;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vO=position;`),u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vO;`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
if(abs(vO.x)>.5&&min(length(vO.yz-vec2(0.,1.3)),length(vO.yz-vec2(0.,-1.28)))<.5)discard;`)},r.carpaint.color.set(t),{group:e,body:s,wheels:o,box:l,light(u){c.material.color.set(u),h.material.color.set(u)}}}function Tm(){return xo(["IF 318 KZ"],{w:256,h:64,bg:"#f4f4f0",ink:"#14202f",align:"center",edge:"#14202f",size:40})}var xS=(r,t,e,n=18,i=1)=>({z:0,pts:Array.from({length:n},(s,o)=>{let a=-o/n*6.283,l=Math.cos(a),c=Math.sin(a),h=i;return[Math.sign(l)*Math.pow(Math.abs(l),h)*r,e,Math.sign(c)*Math.pow(Math.abs(c),h)*t]})}),Ne=(r,t,e=3)=>{let n=[],i=(h,u)=>r[Math.min(r.length-1,Math.max(0,h))][u]||0;for(let h=0;h<r.length-1;h++)for(let u=0;u<e;u++){let d=u/e,f=d*d,m=f*d;n.push([0,1,2,3].map(v=>{let g=i(h-1,v),x=i(h,v),y=i(h+1,v),w=i(h+2,v);return v?.5*(2*x+(y-g)*d+(2*g-5*x+4*y-w)*f+(3*x-g-3*y+w)*m):x+(y-x)*d}))}let s=r[r.length-1],o=r[0],a=Math.sign(o[0]-r[1][0])||-1,l=Math.min(o[1],o[2])*.35,c=Math.min(s[1],s[2])*.35;return n.push([s[0],s[1],s[2],s[3]||0],[s[0]-a*c*.7,s[1]*.8,s[2]*.8,s[3]||0],[s[0]-a*c,s[1]*.45,s[2]*.45,s[3]||0]),n.unshift([o[0]+a*l,o[1]*.45,o[2]*.45,o[3]||0],[o[0]+a*l*.7,o[1]*.8,o[2]*.8,o[3]||0]),Dn(n.map(h=>{let u=xS(Math.max(.002,h[1]),Math.max(.002,h[2]),h[0],18,t);return h[3]&&u.pts.forEach(d=>{d[2]+=h[3]}),u}),!0,!0)};function of(r,t){let e={top:"#335577",legs:"#223",skin:"#d8a27c",hair:"#221",...r},n=new Tn,i=e.scale||1,s=(v,g,x,y)=>{let w=new $e;if(e.toon){let A=w.add;w.add=(M,...p)=>A.call(w,"toon",...p)}v(w);let b=w.build(t);return b.position.set(g,x,y),n.add(b),b},o=s(v=>{if(v.add("cloth",Ne([[.86,.165,.115],[.94,.168,.118],[1.06,.155,.11],[1.2,.178,.122],[1.32,.2,.12],[1.4,.196,.104],[1.45,.14,.085],[1.49,.066,.066]],.86),null,e.top),e.vest){v.add("cloth",Ne([[.92,.186,.134],[1.06,.174,.126],[1.2,.196,.137],[1.32,.214,.135],[1.4,.2,.117],[1.445,.155,.1]],.86),null,e.vest);for(let g of[1,1.13])v.add("reflect",Ne([[g,.186,.133],[g+.045,.188,.135]],.86),null,"#e8ecef")}if(e.apron&&v.add("cloth",Ne([[.62,.178,.15],[.95,.176,.146],[1.1,.163,.14],[1.3,.13,.146]],.86),U(0,0,.022),e.apron),e.scarf&&v.add("cloth",new Li(.075,.032,8,18),U(0,1.475,.012,0,Math.PI/2-.25),e.scarf),e.dress&&v.add("cloth",Ne([[.56,.235,.2],[.75,.2,.16],[.95,.172,.124],[1.02,.165,.12]],.9),null,e.dress),e.pack){v.add("cloth",Ze(.3,.38,.17,.06),U(0,1.2,-.19),e.pack);for(let g of[1,-1])v.box("cloth",.045,.34,.02,U(g*.11,1.28,.118,0,-.08),e.pack)}!e.vest&&!e.apron&&!e.child&&!e.toon&&(v.add("cloth",In(.06,.3,.01),U(0,1.31,.121,0,-.06),"#f3f1ec"),v.add("dark",pn(.009,6,5),U(0,1.1,.114),"#111")),v.add("skin",jt(.05,.058,.12,12),U(0,1.52,0),e.skin),v.add("cloth",Ne([[.78,.155,.112],[.9,.165,.116]],.86),null,e.legs),v.add("dark",Ne([[.885,.169,.121],[.92,.171,.122]],.86),null,"#1a1410")},0,0,0),a=s(v=>{v.add("skin",Ne([[-.105,.032,.04,.028],[-.09,.052,.062,.02],[-.045,.071,.085,.006],[.01,.079,.094,0],[.06,.08,.097,-.004],[.11,.068,.082,-.008],[.14,.036,.045,-.01]],1),null,e.skin),v.add("skin",pn(.014,8,6),U(0,-.012,.099,0,0,0,.9,1.5,1.1),e.skin);for(let x of[1,-1]){v.add("skin",pn(.018,8,6),U(x*.081,0,-.004,0,0,0,.5,1.2,.8),e.skin);let y=e.toon?1.62:1,w=x*(e.toon?.034:.031);v.add("white",pn(.0145,12,8),U(w,.022,.0815,0,0,0,1.15*y,(e.toon?1.05:.78)*y,.6*y),"#fff"),v.add("dark",pn(.0082,10,8),U(w,.022,e.toon?.0925:.0885,0,0,0,1.25*y,1.45*y,.5),"#1c120b"),e.toon&&(v.add("white",pn(.0045,8,6),U(w+.006,.031,.0975),"#fff"),v.add("skin",pn(.016,10,8),U(x*.054,-.022,.072,0,0,0,1,.7,.45),e.cheek||"#f08a7c")),v.add("cloth",In(.032,.006,.008),U(x*(e.toon?.036:.032),e.toon?.057:.046,e.toon?.086:.089,x*.25,0,-x*(e.toon?.16:.08)),e.hair)}v.add("skin",new Li(e.toon?.026:.02,.0045,6,12,Math.PI),U(0,-.04-(e.toon?0:.006),.086,0,0,Math.PI),"#a4564c");let g=e.hair;if(v.add("cloth",Ne([[.03,.084,.082,-.024],[.07,.088,.096,-.012],[.12,.077,.09,-.01],[.155,.042,.05,-.012]],1),null,g),e.hairStyle==="long"&&v.add("cloth",Ne([[-.17,.085,.03,-.06],[-.05,.095,.05,-.05],[.08,.088,.06,-.035]],1),null,g),e.hairStyle==="bun"&&(v.add("cloth",pn(.045,12,8),U(0,.1,-.105),g),v.add("cloth",Ne([[-.02,.076,.045,-.045],[.06,.086,.06,-.035]],1),null,g)),e.hairStyle==="pony"&&(v.add("cloth",Ne([[-.2,.012,.012,-.13],[-.08,.026,.024,-.135],[.06,.028,.026,-.11]],1),null,g),v.add("cloth",Ne([[-.02,.076,.045,-.045],[.06,.086,.06,-.035]],1),null,g)),e.hairStyle==="curly")for(let x=0;x<26;x++){let y=x*2.4,w=Math.sqrt(x/26);v.add("cloth",pn(.026,7,5),U(Math.cos(y)*w*.078,.13-w*w*.06,Math.sin(y)*w*.085-.014),g)}e.hat==="cap"&&(v.add("cloth",Ne([[.055,.093,.104,-.006],[.11,.088,.098,-.006],[.155,.05,.058,-.006]],1),null,e.hatColor||"#12305e"),v.add("cloth",Ne([[.052,.072,.052,.112],[.062,.07,.05,.11]],1),null,e.hatColor||"#12305e"),v.add("reflect",pn(.017,8,6),U(0,.1,.092,0,0,0,1,1,.4),"#d7b05e"))},0,1.64,.005);a.scale.setScalar(e.child?1.78:e.toon?1.3:1.1);let l=e.child?1.7:e.toon?1.66:1.64;a.position.y=l;let c=v=>{let g=s(y=>{y.add("cloth",Ne([[-.28,.038,.04],[-.12,.047,.05],[-.02,.057,.06],[.035,.046,.052]],1),null,e.top)},v*.198,1.365,0),x=s(y=>{y.add("cloth",Ne([[-.22,.031,.033],[-.02,.039,.041],[.02,.03,.03]],1),null,e.top),y.add("skin",Ne([[-.33,.014,.026,.01],[-.29,.02,.036,.006],[-.24,.022,.03],[-.21,.02,.024]],1),null,e.skin),y.add("skin",jt(.009,.008,.055,6),U(-v*.012,-.272,.035,0,.5),e.skin)},0,-.27,0);return g.add(x),g.fore=x,g},h=c(-1),u=c(1),d=v=>{let g=s(y=>{y.add("cloth",Ne([[-.44,.06,.068,.006],[-.05,.083,.092],[.03,.078,.09]],1),null,e.legs)},v*.086,.855,0),x=s(y=>{y.add(e.shorts?"skin":"cloth",Ne([[-.38,e.shorts?.045:.056,e.shorts?.05:.062],[-.02,e.shorts?.056:.064,.068,.006],[.03,.05,.055]],1),null,e.shorts?e.skin:e.legs),y.add("dark",Ne([[-.445,.048,.125,.045],[-.41,.05,.125,.043],[-.36,.046,.066,0]],.9),null,e.shoes||"#1d1713")},0,-.41,0);return g.add(x),g.shin=x,g},f=d(1),m=d(-1);return e.case&&s(v=>{v.box("trim",.36,.5,.2,U(0,.3,0)),v.box("alloy",.2,.4,.02,U(0,.72,-.05))},.42,0,.05),n.scale.setScalar(i),e.child&&(n.scale.x*=1.14,n.scale.z*=1.14),{group:n,tick(v,g={}){let x=Math.sin(v*1.7);o.scale.set(1+x*.004,1,1+x*.012),a.rotation.set(g.talk?Math.sin(v*5.2)*.05:Math.sin(v*.6)*.02,(g.look||0)*.7+Math.sin(v*.43)*.08,g.talk?Math.sin(v*2.3)*.04:0),u.rotation.set(g.talk?-.5+Math.sin(v*3.1)*.18:.03*x,0,.1),u.fore.rotation.x=g.talk?-.9+Math.sin(v*2.6)*.25:-.16,g.wave?(h.rotation.set(0,0,-2.45+Math.sin(v*7)*.12),h.fore.rotation.set(0,0,-.35+Math.sin(v*7)*.4)):(h.rotation.set(g.talk?-.35+Math.sin(v*2.4+1)*.15:-.03*x,0,-.1),h.fore.rotation.set(g.talk?-.7:-.16,0,0));let y=g.walk||0,w=Math.sin(g.ph||0),b=Math.cos(g.ph||0);if(f.rotation.x=-w*.72*y,m.rotation.x=w*.72*y,f.shin.rotation.x=Math.max(0,b*.95+.12)*y,m.shin.rotation.x=Math.max(0,-b*.95+.12)*y,y>.02&&!g.hold&&(u.rotation.x=w*.75*y,h.rotation.x=-w*.75*y,u.fore.rotation.x=h.fore.rotation.x=-.25-.75*y),g.hold&&(u.rotation.set(-.75,0,.02),h.rotation.set(-.75,0,-.02),u.fore.rotation.set(-.75,0,0),h.fore.rotation.set(-.75,0,0)),g.cheer){let A=Math.sin(v*8);u.rotation.set(0,0,2.6+A*.2),h.rotation.set(0,0,-2.6-A*.2),u.fore.rotation.x=h.fore.rotation.x=-.2}o.rotation.x=y*.09,o.position.y=Math.abs(b)*.03*y,a.position.y=l+o.position.y,a.position.z=.005+y*.12}}}var Oh=class{constructor(t,e,n,i){this.g=new Tn,this.p=[];let s={top:["#7c2d2d","#2d4f7c","#d9d2c3","#3f5b45","#c58a2e","#4b4453","#a9b7c4","#8a4b6b"],leg:["#23262d","#3c4b63","#5b5145","#2a2f3a"],skin:["#e9c0a0","#c98f63","#8d5a3b","#5b3a26","#efcfb4"],hair:["#1b1310","#3a2417","#8c6239","#c9a467","#55504c"]},o=(m,v)=>{let g=new gs(m,v,e);return g.castShadow=!0,g.frustumCulled=!1,g.instanceMatrix.setUsage(Sd),this.g.add(g),g},a=Ne([[.84,.16,.115],[1.06,.155,.11],[1.3,.2,.125],[1.42,.17,.1],[1.49,.06,.06]],.86),l=(m,v,g)=>Ne([[-m,v,v*1.1],[.03,g,g*1.1]],1),c=Ne([[-.86,.05,.12,.04],[-.79,.055,.075],[-.4,.062,.07],[.03,.08,.09]],1),h=Ne([[-.1,.04,.045,.02],[0,.08,.095],[.1,.07,.085],[.14,.035,.045]],1),u=Ne([[-.03,.082,.06,-.045],[.06,.09,.098,-.014],[.155,.045,.05,-.01]],1);this.m={torso:o(a,n.crowd),head:o(h,n.crowd),hair:o(u,n.crowd),la:o(l(.56,.032,.052),n.crowd),ra:o(l(.56,.032,.052),n.crowd),ll:o(c,n.crowd),rl:o(c.clone(),n.crowd)};let d=new St,f=m=>m[i()*m.length|0];for(let m=0;m<e;m++){let v=t[m%t.length];this.p.push({path:v,t:i(),dir:i()>.5?1:-1,v:1+i()*.5,ph:i()*6,off:(i()-.5)*2.2,s:.92+i()*.13,stand:i()<.22});let g=f(s.top),x=f(s.leg);this.m.torso.setColorAt(m,d.set(g)),this.m.la.setColorAt(m,d),this.m.ra.setColorAt(m,d),this.m.ll.setColorAt(m,d.set(x)),this.m.rl.setColorAt(m,d);let y=f(s.skin);this.m.head.setColorAt(m,d.set(y)),this.m.hair.setColorAt(m,d.set(f(s.skin.indexOf(y)===2||s.skin.indexOf(y)===3?s.hair.slice(0,2):s.hair)))}this.r=new ue,this.a=new ue,this.count=e}tick(t,e){this.p.forEach((n,i)=>{let[s,o,a,l]=n.path,c=Math.hypot(a-s,l-o);n.stand||(n.t+=n.dir*n.v*t/c,n.t>1&&(n.t=1,n.dir=-1),n.t<0&&(n.t=0,n.dir=1));let h=(a-s)/c,u=(l-o)/c,d=s+(a-s)*n.t-u*n.off,f=o+(l-o)*n.t+h*n.off,m=Math.atan2(h*n.dir,u*n.dir),v=e*n.v*5.4+n.ph,g=n.stand?0:Math.sin(v)*.5;this.r.copy(U(d,n.stand?0:Math.abs(Math.cos(v))*.03,f,m,0,0,n.s));let x=(y,w)=>this.m[y].setMatrixAt(i,this.a.multiplyMatrices(this.r,w));x("torso",U()),x("head",U(0,1.635,.005)),x("hair",U(0,1.635,.005)),x("la",U(.2,1.38,0,0,g*.8,.08)),x("ra",U(-.2,1.38,0,0,-g*.8,-.08)),x("ll",U(.085,.86,0,0,-g)),x("rl",U(-.085,.86,0,0,g))});for(let n in this.m)this.m[n].instanceMatrix.needsUpdate=!0}};var Rt=Math.PI,tn=Object.fromEntries(wi.map(r=>[r.id,r]));function Wa(r,t,e,n,i=1){let s=new Le({map:t.map,normalMap:t.normal,roughnessMap:t.rough||null,roughness:e,metalness:0,normalScale:new nt(i,i)});return s.onBeforeCompile=o=>{o.uniforms.uMacro={value:r.macro},o.uniforms.uWet=n.wet,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vW;`).replace("#include <project_vertex>",`#include <project_vertex>
vW=(modelMatrix*vec4(transformed,1.)).xyz;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vW;uniform sampler2D uMacro;uniform float uWet;float pud;`).replace("#include <map_fragment>",`#include <map_fragment>
vec2 mq=texture2D(uMacro,vW.xz*.013).rg;float mv=texture2D(uMacro,vW.xz*.0041+.3).r;
#ifdef TWICE
vec3 far=texture2D(map,vMapUv*.173+.37).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,far,.5);
#endif
diffuseColor.rgb*=mix(.74,1.2,mq.r)*mix(.86,1.12,mv);pud=uWet*smoothstep(.5,.62,mq.g*.6+mv*.45);diffuseColor.rgb*=1.-.38*uWet-.2*pud;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.5,uWet*.75);roughnessFactor=mix(roughnessFactor,.03,pud);
#ifdef TWICE
roughnessFactor=1.;pud=0.;
#endif`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=normalize(mix(normal,normalize(vNormal),pud*.96));`)},s}function Am(r,t,e,n){let i=o=>new Le({vertexColors:!0,...o}),s={macro:r.macro,soft:e};return Object.assign(s,{asphalt:Wa(s,r.asphalt,.95,t,.55),concrete:Wa(s,r.concrete,.92,t,.7),paving:Wa(s,r.paving,.9,t),grass:Object.assign(Wa(s,r.grass,1,t),{defines:{STANDARD:"",TWICE:""}}),dirt:Wa(s,r.dirt,1,t),paintmark:new Le({vertexColors:!0,alphaMap:r.wear,transparent:!0,roughness:.75,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,depthWrite:!1}),carpaint:new tr({vertexColors:!0,color:"#0b5fd0",metalness:.35,roughness:.38,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.1}),paint:i({roughness:.42,metalness:.1}),wall:i({roughness:.9}),stone:i({map:r.concrete.map,normalMap:r.concrete.normal,roughness:.95}),rock:i({map:r.rock.map,normalMap:r.rock.normal,roughness:1,normalScale:new nt(1.4,1.4)}),metal:i({roughness:.42,metalness:.75}),alloy:i({color:"#c9ccd0",roughness:.25,metalness:.95}),trim:i({color:"#1a1c1f",roughness:.72}),casing:i({color:"#e2591a",roughness:.55}),rubber:i({color:"#1b1c1e",roughness:.94}),dark:i({roughness:.7}),corr:i({map:r.corrugated.map,normalMap:r.corrugated.normal,roughness:.5,metalness:.25}),wood:i({roughness:.8}),white:i({roughness:.4}),glass:new tr({color:"#10181f",roughness:.04,metalness:0,clearcoat:1,envMapIntensity:1.5}),mirror:new Le({color:"#dfe6ea",metalness:1,roughness:.03}),shop:new Le({color:"#1c2429",roughness:.05,metalness:.2,emissive:"#ffb765",emissiveIntensity:0,envMapIntensity:1.3}),lamp:new Le({color:"#f4f6f8",emissive:"#fff1d6",emissiveIntensity:.5,roughness:.15}),tail:new Le({color:"#8f0f0f",emissive:"#ff1a10",emissiveIntensity:.35,roughness:.2}),amber:new Le({color:"#d97a14",emissive:"#ff8a10",emissiveIntensity:.1,roughness:.25}),bulb:new Le({color:"#fff3dc",emissive:"#ffcf8a",emissiveIntensity:0}),glow:new dn({map:e,color:"#ffc37a",transparent:!0,opacity:0,blending:qn,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),decal:new dn({map:e,color:"#000000",transparent:!0,opacity:.5,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),cloth:i({roughness:.92,side:fn}),skin:i({roughness:.62}),reflect:i({roughness:.25,metalness:.6}),crowd:new Le({roughness:.85}),plate:new Le({map:n,roughness:.4})}),s.lit=[],["plaster","brick","concrete","glass","cream","coral"].forEach((o,a)=>{let l=wm(o,40+a*7,r.N);s["f_"+o]=i({map:l.map,roughnessMap:l.rm,metalnessMap:l.rm,roughness:1,metalness:1,emissiveMap:l.em,emissive:"#ffd9a0",emissiveIntensity:0,envMapIntensity:1.2}),s.lit.push(s["f_"+o])}),s}var Fn=(r,t,e,n,i,s=0)=>{let o=new Oe(n,i);o.rotateX(-Rt/2),r.add("decal",o,U(t,.05,e,s))};function cr(r,t,e,n,i,s,o,a,l={}){let h=l.ground?4:0,u=o*3.3,d=h+u/2,f=4*3.1,m=4*3.3,v=new Vn(i,u,s),g=v.attributes.uv,x=[[s,u],[s,u],[0,0],[0,0],[i,u],[i,u]];for(let w=0;w<24;w++){let b=x[w/4|0];g.setXY(w,g.getX(w)*Math.max(1,Math.round(b[0]/3.1))/4,g.getY(w)*b[1]/m)}r.add("f_"+t,v,U(e,d,n));let y=l.trim||"#cfc8b8";r.box("wall",i+.7,.45,s+.7,U(e,h+u+.1,n),y),r.box("wall",i+.1,.9,.25,U(e,h+u+.7,n+s/2-.1),y),r.box("wall",i+.1,.9,.25,U(e,h+u+.7,n-s/2+.1),y),r.box("wall",.25,.9,s,U(e-i/2+.1,h+u+.7,n),y),r.box("wall",.25,.9,s,U(e+i/2-.1,h+u+.7,n),y),r.box("stone",i-.4,.1,s-.4,U(e,h+u+.36,n),"#8b8881",6);for(let w=0;w<3;w++)if(a()<.8){let b=e+(a()-.5)*i*.6,A=n+(a()-.5)*s*.5;r.box("metal",1.6+a()*1.6,1.1+a(),1.4,U(b,h+u+1,A),"#9aa0a4")}if(l.ground&&vS(r,e,n,i,s,h,l,a),l.balcony)for(let w=1;w<o;w++)for(let b=0;b<Math.round(i/6.2);b++){let A=e-i/2+3.1+b*6.2,M=h+w*3.3;for(let p of l.sides||[1]){r.box("stone",2.6,.16,1.1,U(A,M,n+p*(s/2+.5)),"#c9c2b2");for(let _=0;_<9;_++)r.box("metal",.03,.9,.03,U(A-1.24+_*.31,M+.5,n+p*(s/2+1)),"#2a2d31");r.box("metal",2.6,.05,.05,U(A,M+.97,n+p*(s/2+1)),"#2a2d31")}}}function vS(r,t,e,n,i,s,o,a){r.box("stone",n,s,i,U(t,s/2,e),o.base||"#a59c8c",5);for(let l of o.sides||[1]){let c=Math.max(2,Math.round(n/4.4)),h=n/c,u=e+l*(i/2+.02);for(let d=0;d<c;d++){let f=t-n/2+h*(d+.5);if(o.door===d?(r.box("trim",1.9,2.9,.12,U(f,1.45,u)),r.box("shop",.78,2.5,.16,U(f-.44,1.4,u)),r.box("shop",.78,2.5,.16,U(f+.44,1.4,u)),r.box("alloy",.04,.5,.22,U(f-.08,1.3,u)),r.box("alloy",.04,.5,.22,U(f+.08,1.3,u))):(r.box("trim",h-.7,2.7,.1,U(f,1.75,u)),r.box("shop",h-.95,2.45,.14,U(f,1.75,u)),r.box("trim",.06,2.5,.18,U(f,1.75,u))),o.awning){let m=new Oe(h-.4,1.7,8,1),v=new Float32Array(m.attributes.position.count*3),g=new St(o.awning[0]),x=new St(o.awning[1]),y=m.toNonIndexed(),w=new Float32Array(y.attributes.position.count*3);for(let b=0;b<w.length/3;b++)((b/6|0)%2?g:x).toArray(w,b*3);y.setAttribute("color",new Ae(w,3)),r.add("cloth",y,U(f,3.12,u+l*.75,l>0?0:Rt,-1.08))}}r.box("wall",n+.2,.7,.3,U(t,s-.3,u),o.fascia||"#2a3440")}}function yS(r,t,e,n,i){let s=(o,a,l)=>U(t,0,e,n).multiply(U(o,a,l));r.add("paint",Ze(2.4,1.7,2,.2),s(0,1.75,0),i),r.add("glass",Ze(2.1,.8,.1,.08),s(0,2.05,1.02));for(let o of[1,-1])r.box("glass",.05,.7,1,s(o*1.2,2.05,.2)),r.box("trim",.18,.42,.1,s(o*1.4,2,.95)),r.add("lamp",jt(.14,.14,.06,14),s(o*.85,1.05,1.02).multiply(U(0,0,0,0,Rt/2)));r.add("trim",Ze(2.4,.42,.3,.1),s(0,.72,.98)),r.box("trim",1.3,.35,.05,s(0,1.2,1.03))}var af=(r,t,e,n,i)=>{for(let[s,o]of i)Uh(r,U(t,0,e,n).multiply(U(s,.52,o,s<0?Rt:0,0,0,1.2)))};function _S(r,t,e,n,i,s,o){let a=(l,c,h,u=0)=>U(t,e,n,i).multiply(U(l,c,h,u));r.box("corr",2.44,2.5,12.1,a(0,1.3,0),s,1.1);for(let l of[1,-1]){for(let c of[1,-1])r.box("paint",.16,2.6,.16,a(l*1.17,1.3,c*6.02),s);r.box("paint",.14,.14,12.2,a(l*1.17,2.55,0),s),r.box("paint",.14,.16,12.2,a(l*1.17,.1,0),s);for(let c of[-.7,-.25,.25,.7])r.add("alloy",jt(.025,.025,2.3,6),a(c,1.3,l*6.12))}}function Em(r,t,e,n){let i=new Tn,s=ss(7),o=new $e,a=new $e,l={root:i,spin:[],tick:[]},c=(p,_,T={})=>{let S=new de(p,_);return S.receiveShadow=!0,S.renderOrder=T.order||0,i.add(S),S},h=(p,_,T,S)=>{let P=new $e;for(let C of p)P.add("g",nf(C[0],C[1],C[2],C[3],_,T));let L=P.build({g:S},{cast:!1});i.add(L)};h([[-900,-900,900,$t.z0],[-900,$t.z1,900,900],[-900,$t.z0,$t.x0,$t.z1],[$t.x1,$t.z0,900,$t.z1]],-.06,5,r.grass),h([[-97,-84,104,-7],[97,-80,150,-7]],0,12,r.concrete),h([[-83,7,-7,65],[-150,79,150,91],[-97,-88,104,-79],[7,7,83,9.2],[7,62.8,83,65],[7,9,9.2,63],[80.8,9,83,63],[-97,7,-95,65]],.012,4,r.paving),h([[97,7,150,79]],.006,6,r.dirt),h([[-150,-42,-97,-7]],.004,7,r.asphalt),h(Fs.map(p=>p.x0===p.x1?[p.x0-7,p.z0-7,p.x0+7,p.z1+7]:[p.x0,p.z0-7,p.x1,p.z0+7]),.024,5,r.asphalt);let u=new $e,d=(p,_,T,S,P,L="#f2f2ec")=>{let C=Math.hypot(T-p,S-_),N=new Oe(P,C);N.rotateX(-Rt/2);let D=N.attributes.uv;for(let F=0;F<4;F++)D.setXY(F,D.getX(F)*P/3+p*.13,D.getY(F)*C/3);u.add("paintmark",N,U((p+T)/2,.036,(_+S)/2,Math.atan2(T-p,S-_)),L)},f=[-90,0,90],m=[-72,0,72];for(let p of Fs){let _=p.x0===p.x1,T=_?p.z0:p.x0,S=_?p.z1:p.x1,P=_?m:f,L=N=>P.some(D=>Math.abs(N-D)<10.5),C=(N,D)=>_?[p.x0+D,N]:[N,p.z0+D];for(let N=T;N<S;N+=7)!L(N)&&!L(N+3)&&d(...C(N,0),...C(N+3,0),.16);for(let N of[-6.6,6.6]){let D=null;for(let F=T;F<=S+.1;F+=1){let z=!L(F)&&F<S;z&&D===null&&(D=F),!z&&D!==null&&(d(...C(D,N),...C(F,N),.12),D=null)}}for(let N of P)for(let D of[-1,1]){let F=N+D*9.6;if(!(F<T||F>S)&&(d(...C(F,D>0?.2:-6.4),...C(F,D>0?6.4:-.2),.42),p.id==="market"||_&&N===72||p.id==="airport"&&N!==90&&D<0||p.id==="green"))for(let z=-6;z<=6;z+=1.1)d(...C(F+D*1.1,z),...C(F+D*3.9,z),.52)}}let v="#f0b31a";d(-5,-8,-5,-8,0,v),d(22,-38,74,-38,.18,v);for(let[p,_,T,S]of[[30,-61,76,-61],[30,-15.5,76,-15.5],[30,-61,30,-15.5],[76,-61,76,-15.5]])d(p,_,T,S,.14,"#d8402c");d(-60,-22,-30,-22,.16,v),d(-45,-26,-45,-9,.16,v);for(let p=0;p<9;p++)d(-36.5+p*.9-2,-23.5,-35.5+p*.9-2,-20.5,.22,v);yr.forEach(p=>{for(let _ of[-6.5,6.5])d(p+_,-83,p+_,-79.4,.16)});for(let p=0;p<5;p++)d(-76+p*5,34,-76+p*5,39,.12);let g=u.build(r,{cast:!1});g.children.forEach(p=>{p.renderOrder=2}),i.add(g);let x=(p,_,T,S,P,L,C)=>{let N=new Oe(S,P);N.rotateX(-Rt/2);let D=new Le({map:xo(p,C),transparent:!0,roughness:.8,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5,depthWrite:!1}),F=c(N,D,{order:3});F.position.set(_,.04,T),F.rotation.y=L};yr.forEach((p,_)=>x([String(_+1)],p,-75.5,4,5,0,{w:256,h:320,align:"center",size:300,ink:"#f4f4ee"})),x(["STAND 7"],27,-38,6,2,Rt/2,{align:"center",ink:"#f0b31a",size:120}),x(["DROP-OFF"],-62,10.6,9,2.4,0,{align:"center",size:130});let y=(p,_,T,S)=>o.box("stone",Math.abs(T-p)+.24,.1,Math.abs(S-_)+.24,U((p+T)/2,.04,(_+S)/2),"#bdb9af",3);for(let[p,_,T,S]of[[-83,7.1,-7,7.1],[-83,64.9,-7,64.9],[7,7.1,83,7.1],[7,64.9,83,64.9],[-83,7,-83,31],[-83,48,-83,65],[-7,7,-7,33],[-7,48,-7,65],[7.1,7,7.1,65],[82.9,7,82.9,65],[-97,79.1,97,79.1]])y(p,_,T,S);for(let[p,_,T,S]of xr){let P=Math.hypot(T-p,S-_),L=Math.max(1,Math.round(P/3)),C=p===T;for(let N=0;N<L;N++){let D=(N+.5)/L,F=p+(T-p)*D,z=_+(S-_)*D,W=U(F,0,z,C?0:Rt/2),V=[[.3,0],[.3,.1],[.17,.32],[.1,.86],[-.1,.86],[-.17,.32],[-.3,.1],[-.3,0]];o.add("wall",Dn([{z:-P/L/2+.05,pts:V},{z:P/L/2-.05,pts:V}],!0,!0).toNonIndexed(),W,N%4===0?"#c9c5bb":"#aeaaa0"),N%4===0&&o.box("reflect",.24,.12,.6,W.clone().multiply(U(0,.7,0)),N%8?"#f3f3ee":"#d8402c")}}let w=(p,_,T,S=8)=>{o.add("metal",jt(.07,.12,S,10),U(p,S/2,_),"#3a4048"),o.add("metal",jt(.17,.2,.7,10),U(p,.35,_),"#3a4048");let P=U(p,S,_,T);o.add("metal",jt(.04,.05,2.3,8),P.clone().multiply(U(0,.2,1,0,Rt/2-.16)),"#3a4048"),o.box("metal",.34,.1,.8,P.clone().multiply(U(0,.4,2.2)),"#3a4048"),o.box("bulb",.26,.03,.62,P.clone().multiply(U(0,.34,2.2)));let L=new Oe(15,15);L.rotateX(-Rt/2);let C=P.clone().multiply(U(0,0,2.4));o.add("glow",L,U(C.elements[12],.07,C.elements[14]))};for(let p=-76;p<=78;p+=22)Math.abs(p)>10&&(w(p,8.2,Rt),w(p,79.8,Rt));for(let p of[-110,-132,112,134])w(p,9.5,Rt);for(let p of[-54,-28,26,50])w(-98.2,p,Rt/2),p>0&&(w(-8.4,p,Rt/2),w(8.4,p,-Rt/2));for(let p=3;p<100;p+=22)w(p,-84.6+.4,0,9);for(let p of vr){let _=U(p.x,0,p.z,p.yaw),T=5.6,S=3;for(let C of[-2.1,2.1])o.add("metal",jt(.09,.09,5.4,10),_.clone().multiply(U(C,2.7,-.12)),"#878d92");o.box("metal",T,S,.1,_.clone().multiply(U(0,4.2,-.02)),"#8a9095");let P=new de(new Oe(T,S),new Le({map:xo(p.lines,{w:1024,h:548,bg:p.color,ink:p.ink||"#fff",edge:p.ink||"#fff",head:1}),roughness:.4}));P.applyMatrix4(_.clone().multiply(U(0,4.2,.04))),i.add(P);let L=new de(P.geometry,new Le({color:p.color,roughness:.5}));L.applyMatrix4(_.clone().multiply(U(0,4.2,-.09,Rt))),i.add(L)}let b=(p,_,T,S,P)=>{let L=new de(new Oe(_,T),new Le({map:xo(p,{w:1024,h:Math.round(1024*T/_),...P}),roughness:.45,transparent:!P.bg}));return L.applyMatrix4(S),i.add(L),P.lit&&(L.material.emissiveMap=L.material.map,L.material.emissive.set("#ffffff"),L.material.emissiveIntensity=0,r.lit.push(L.material)),L};{let C="#d3d8db",D=F=>{let z=F/22;return[-68.5+47*z,10+Math.sin(z*Rt)*5]};o.box("corr",.5,10,34,U(-68,10/2,-44),C,2.4),o.box("corr",.5,10,34,U(-22,10/2,-44),C,2.4),o.box("corr",46,10,.5,U(-45,10/2,-61),C,2.4),o.box("corr",5,10,.5,U(-65.5,10/2,-27),C,2.4),o.box("corr",5,10,.5,U(-24.5,10/2,-27),C,2.4);for(let F of[.22]){let z=[],W=[];for(let V=0;V<=22;V++)z.push(D(V));for(let V=22;V>=0;V--){let $=D(V);W.push([$[0],$[1]-F])}o.add("metal",Dn([{z:-61-.7,pts:z.concat(W)},{z:-27+1.4,pts:z.concat(W)}],!1,!1).toNonIndexed(),null,"#7b8790")}for(let F of[-61+.02,-27-.02]){let z=new Hn;z.moveTo(-68,10-(F>-50?1.6:0));for(let W=0;W<=22;W++){let V=D(W);z.lineTo(V[0],V[1]-.05)}z.lineTo(-22,10-(F>-50?1.6:0)),o.add("wall",new ti(z,{depth:.3,bevelEnabled:!1}),U(0,0,F-.15),"#22466f")}for(let F=0;F<=5;F++){let z=-60+F*6.4;for(let W=0;W<22;W++){let V=D(W),$=D(W+1),st=Math.hypot($[0]-V[0],$[1]-V[1]);o.box("metal",st,.35,.25,U((V[0]+$[0])/2,(V[1]+$[1])/2-.45,z,0,0,Math.atan2($[1]-V[1],$[0]-V[0])),"#e0b23a")}for(let W of[-68+.5,-22-.5])o.box("metal",.35,10,.35,U(W,10/2,z),"#e0b23a");for(let W of[-58,-45,-32])o.box("bulb",1.6,.08,.5,U(W,11.4,z))}for(let[F,z]of[[-61.5,7],[-28.5,7]])o.box("corr",z,8.3,.18,U(F,4.15,-27+.75),"#e9ecee",2),o.box("metal",z,.14,.24,U(F,4.2,-27+.78),"#8b949b");b(["HANGAR 1"],15,2.4,U(-45,11.6,-27+.32),{align:"center",ink:"#ffffff"});for(let[F,z]of[["cabinet-orange","#e8701a"],["cabinet-green","#1f8a4c"]]){let W=tn[F];o.box("paint",W.w,W.h,W.d,U(W.x,W.h/2+.05,W.z),z);for(let V=0;V<4;V++)o.box("paint",1.4,W.h-.24,.05,U(W.x-2.25+V*1.5,W.h/2+.05,W.z+1.02),z),o.box("alloy",.05,.4,.07,U(W.x-1.72+V*1.5,1.3,W.z+1.06)),o.box("dark",1,.05,.02,U(W.x-2.25+V*1.5,2.2,W.z+1.05),"#222")}o.box("wood",5,.12,1.2,U(-52,1,-59.6),"#9a6b3d");for(let F of[-54,-50])o.box("metal",.1,1,1,U(F,.5,-59.6),"#44505a");for(let F=0;F<7;F++)o.box("paint",.3,.22,.3,U(-54+F*.7,1.17,-59.6,s()),["#c0392b","#2d6cb5","#d9a521"][F%3]);o.box("wall",6,2.2,.08,U(-52,2.9,-60.6),"#cbb58d"),cf(o,-45,-52,Rt,.42,{prop:!0,c1:"#f4f3ee",c2:"#c8973f"}),Fn(o,-45,-52,14,14),Fn(o,-28,-55,9,5),Fn(o,-62,-55,9,5)}cf(o,53,-38,-Rt/2,1,{c1:"#f6f6f3",c2:"#12305e",c3:"#c8973f"}),Fn(o,53,-38,40,9),Fn(o,52,-38,12,40),b(["INTELLECT AIR"],9,.9,U(50,4.62,-36.18,0,-.32),{align:"center",ink:"#12305e",w:1024}),b(["INTELLECT AIR"],9,.9,U(50,4.62,-39.82,Rt,-.32),{align:"center",ink:"#12305e"});{let p=tn["jet-stairs"],_=(T,S,P,L=0,C=0)=>U(p.x,0,p.z+.4,0).multiply(U(T,S,P,L,C));for(let T=0;T<11;T++)o.box("metal",1.5,.06,.34,_(0,.45+T*.27,2.4-T*.33),"#c4c9cd");for(let T of[-.8,.8]){o.box("paint",.08,.5,4.8,_(T,1.75,.8,0,.68),"#e8b923"),o.box("metal",.05,.05,4.8,_(T,2.75,.8,0,.68),"#dfe3e6");for(let S=0;S<5;S++)o.box("metal",.04,1,.04,_(T,1.1+S*.68,2.3-S*.84),"#dfe3e6")}o.box("metal",1.6,.1,1.1,_(0,3.3,-1.5),"#aab0b4"),o.box("paint",1.7,.6,3.4,_(0,.55,-.6),"#e8b923"),af(o,p.x,p.z+.4,0,[[.8,-1.7],[-.8,-1.7]])}{let p=tn.fueltruck,_=-Rt/2,T=(S,P,L,C=0,N=0,D=0)=>U(p.x,0,p.z,_).multiply(U(S,P,L,C,N,D));yS(o,p.x-3.6,p.z,_,"#d23b22"),o.add("paint",Ze(2.3,2.1,6.2,.7),T(0,1.95,-1.4),"#f2f2ee"),o.box("paint",2.34,.34,6,T(0,1.9,-1.4),"#d23b22"),o.box("trim",1.1,.3,8.8,T(0,.8,-.2));for(let S of[-3.6,-1.4,.8])o.add("metal",jt(.3,.3,.16,14),T(0,3.06,S),"#8c9296");o.box("tail",.2,.2,.05,T(.9,1,-4.6)),o.box("tail",.2,.2,.05,T(-.9,1,-4.6)),af(o,p.x,p.z,_,[[1,3.3],[-1,3.3],[1,-2.3],[-1,-2.3],[1,-3.4],[-1,-3.4]]),Fn(o,p.x,p.z,12,4.6),b(["JET FUEL"],3.6,.7,U(p.x+1.4,2.55,p.z+1.14),{align:"center",ink:"#d23b22"}),b(["JET FUEL"],3.6,.7,U(p.x+1.4,2.55,p.z-1.14,Rt),{align:"center",ink:"#d23b22"})}{let p=tn.apronbus,_=Rt/2,T=(S,P,L)=>U(p.x,0,p.z,_).multiply(U(S,P,L));o.add("paint",Ze(2.7,2.6,10.8,.25),T(0,1.75,0),"#f2b81c"),o.box("glass",2.74,1.1,9.4,T(0,2.15,-.3)),o.add("glass",Ze(2.4,1.5,.1,.12),T(0,1.95,5.4));for(let S=0;S<6;S++)o.box("paint",2.76,1.16,.1,T(0,2.15,-5+S*1.88),"#f2b81c");o.box("trim",2.72,.35,10.7,T(0,.55,0)),o.box("paint",2.3,.2,8,T(0,3.1,0),"#dedbd2");for(let S of[1,-1])o.box("lamp",.4,.2,.06,T(S*.95,.9,5.42));af(o,p.x,p.z,_,[[1.16,3.4],[-1.16,3.4],[1.16,-3.2],[-1.16,-3.2]]),Fn(o,p.x,p.z,13,5),b(["APRON BUS"],3,.4,U(p.x,1.2,p.z+1.39),{align:"center",ink:"#1a1a1a"})}for(let p of["lugcart1","lugcart2"]){let _=tn[p];o.box("metal",3,.12,1.6,U(_.x,.55,_.z),"#5d666d");for(let[T,S]of[[-1.4,-.75],[1.4,-.75],[-1.4,.75],[1.4,.75]])o.box("metal",.06,1.4,.06,U(_.x+T,1.25,_.z+S),"#5d666d"),o.add("rubber",jt(.24,.24,.14,14),U(_.x+T*.8,.25,_.z+S,0,Rt/2));o.box("cloth",3.1,.06,1.7,U(_.x,1.97,_.z),"#1f4e8c");for(let T=0;T<9;T++)bS(o,_.x-1.1+T%4*.7,.62+(T/4|0)*.42,_.z+(T%2?.3:-.3),["#a33225","#26415f","#c69a2f","#3f6b4a","#6d5a7c"][T%5])}{let p=tn.lugtug;o.add("paint",Ze(1.5,.75,2.8,.14),U(p.x,.75,p.z,-Rt/2),"#f0f0ea"),o.box("trim",.5,.6,1.1,U(p.x+.3,1.25,p.z)),o.add("trim",new Li(.19,.025,8,18),U(p.x-.35,1.35,p.z+.3,Rt/2,-.6));for(let[_,T]of[[-.9,-.7],[.9,-.7],[-.9,.7],[.9,.7]])o.add("rubber",jt(.3,.3,.22,16),U(p.x+_,.3,p.z+T,0,Rt/2));Fn(o,70,-17,13,4)}{let p=tn.terminal,_=p.z+p.d/2,T=p.x-p.w/2;o.box("stone",p.w,.8,p.d,U(p.x,.4,p.z),"#8f8a80",5),o.box("glass",p.w-.8,8.2,p.d-.8,U(p.x,4.9,p.z));for(let L=0;L<=58;L++)o.box("alloy",.09,8.2,.24,U(T+.4+L*1.985,4.9,_-.3));for(let L of[3.4,6.1])o.box("alloy",p.w-.6,.1,.22,U(p.x,L,_-.3));for(let L=0;L<12;L++)o.box("shop",8.6,2.5,.1,U(T+5.6+L*9.6,2,_-.37));let S=[];for(let L=0;L<=16;L++){let C=L/16;S.push([p.z-p.d/2-1+C*(p.d+8),9.3+Math.sin(C*Rt*.8+.25)*2.2+C*1.2])}let P=S.slice().reverse().map(L=>[L[0],L[1]-.55]);o.add("white",Dn([{z:T-2,pts:S.concat(P)},{z:T+p.w+2,pts:S.concat(P)}],!0,!0).toNonIndexed(),U(0,0,0,Rt/2).multiply(U(0,0,0,0,0,0,-1,1,1)),"#eceeee");for(let L=0;L<10;L++){let C=T+6+L*11.6;o.add("white",jt(.2,.28,9.6,14),U(C,4.8,_+4.4,0,.1),"#e2e4e4"),o.add("white",jt(.12,.12,4.4,10),U(C,8.2,_+2.3,0,-.9),"#e2e4e4")}b(["INTELLECT INTERNATIONAL AIRPORT"],44,2.6,U(47,9.3,_+.12),{align:"center",ink:"#e9c987",h:90,lit:1}),yr.forEach((L,C)=>{o.box("paint",4.2,3,.3,U(L,5.3,_+.5),"#0f2342"),b(["GATE",String(C+1)],4,2.8,U(L,5.3,_+.67),{bg:"#0f2342",ink:"#f2c14e",align:"center",w:512,h:358,lit:1}).castShadow=!1,o.box("trim",3.4,3,.2,U(L,1.9,_-.16));for(let N of[-.8,.8])o.box("shop",1.4,2.7,.26,U(L+N,1.85,_-.14))});for(let L=0;L<7;L++){let C=3+L*14.8;o.box("wood",2.6,.08,.55,U(C+4,.5,_+1.4),"#8b5e34"),o.box("metal",.08,.5,.5,U(C+3,.25,_+1.4),"#333"),o.box("metal",.08,.5,.5,U(C+5,.25,_+1.4),"#333"),lf(o,C+7.4,_+1.3,s)}}{let p=tn.tower,_=p.x,T=p.z;o.box("stone",16,6,16,U(_,3,T),"#bcb7ac",6),o.box("glass",13,1.6,.2,U(_,3.8,T+8)),o.box("shop",1.8,2.6,.2,U(_+5,1.4,T+8.02)),o.add("stone",vn([[2.9,6],[2.3,12],[2.2,24],[3,27],[4.6,28.4]],24),U(_,0,T),"#dcd8cd"),o.add("glass",vn([[4.5,28.6],[5.4,32.2]],12),U(_,0,T));for(let P=0;P<12;P++){let L=P/12*6.283;o.box("white",.14,3.8,.14,U(_,30.4,T,L).multiply(U(0,0,4.96,0,.24)),"#eee")}o.add("white",vn([[4.8,28.2],[4.8,28.7]],24),U(_,0,T)),o.add("white",vn([[0,33.4],[5.4,33],[5.9,32.5],[5.7,32.1]],24),U(_,0,T)),o.add("metal",jt(.06,.1,6,8),U(_,36,T),"#c33");let S=new de(new Vn(4.2,.7,.2),r.white);S.position.set(_+1.6,34.6,T),S.geometry.setAttribute("color",new Ae(new Float32Array(72).fill(1),3)),i.add(S),l.spin.push([S,1.4]),b(["CONTROL TOWER"],8,1.1,U(_-2,5.1,T+8.12),{align:"center",ink:"#0f2342",h:140})}{let p=tn.depot;o.box("corr",p.w,p.h,p.d,U(p.x,p.h/2,p.z),"#1c3a63",2.4),o.box("metal",p.w+1,.4,p.d+1,U(p.x,p.h+.1,p.z),"#c8973f");for(let _ of[-9,0,9])o.box("corr",6,4.6,.2,U(p.x+_,2.3,p.z+10.05),"#dfe3e6",1.6),o.box("trim",6.5,.3,.4,U(p.x+_,4.8,p.z+10.1));b(["IF COURIERS"],13,1.5,U(p.x,6,p.z+10.12),{align:"center",ink:"#f0d9a6",h:118}),Fn(o,p.x,p.z,40,30)}{let p=tn.hotel;cr(o,"cream",p.x,p.z,p.w,p.d,6,s,{ground:1,door:3,sides:[1,-1],base:"#8d7a62",fascia:"#4a2c1c",balcony:1,trim:"#efe6d2"}),b(["HOTEL SARYARKA"],15,1.5,U(p.x,24.6,p.z-p.d/2-.1,Rt),{align:"center",ink:"#8a4a22",h:104,lit:1}),b(["HOTEL SARYARKA"],9,.62,U(p.x,3.7,p.z+p.d/2+.19),{align:"center",ink:"#f1d9a8",h:72}),b(["HOTEL SARYARKA"],9,.62,U(p.x,3.7,p.z-p.d/2-.19,Rt),{align:"center",ink:"#f1d9a8",h:72}),o.box("wall",7,.3,3.2,U(p.x+2,4.1,p.z-p.d/2-1.6),"#4a2c1c");for(let P of[-1,5])o.add("alloy",jt(.08,.08,4,10),U(p.x+P,2,p.z-p.d/2-3));for(let P of[-12,-8,8,12])lf(o,p.x+P,p.z-p.d/2-1.3,s),lf(o,p.x+P,p.z+p.d/2+1.3,s);let _=tn.cafe;cr(o,"brick",_.x,_.z,_.w,_.d,1,s,{ground:1,door:1,sides:[-1],base:"#6b3a28",fascia:"#173a35",awning:["#7a2e1d","#f1e6cf"],trim:"#e6dcc4"}),b(["RUNWAY CAF\xC9"],8,.62,U(_.x,3.7,_.z-_.d/2-.19,Rt),{align:"center",ink:"#f6e3b8",h:80,lit:1});for(let[P,L]of[[-28,14.6],[-24.6,14.8]])wS(o,P,L,r);let T=tn.post;cr(o,"plaster",T.x,T.z,T.w,T.d,2,s,{ground:1,door:2,fascia:"#7d1f1f"}),b(["POST OFFICE"],7,.6,U(T.x,3.7,T.z+T.d/2+.19),{align:"center",ink:"#fff2d0",h:88});let S=tn.market;cr(o,"coral",S.x,S.z,S.w,S.d,2,s,{ground:1,door:3,fascia:"#234a2d",awning:["#2c6b45","#f3efe2"]}),b(["CITY MARKET"],7,.6,U(S.x,3.7,S.z+S.d/2+.19),{align:"center",ink:"#fff2d0",h:88});for(let P=0;P<4;P++){let L=S.x-9+P*5.2,C=S.z+S.d/2+1.6;o.box("wood",2.2,.8,1,U(L,.4,C),"#8b5e34");for(let N=0;N<20;N++)o.add("wall",pn(.13,7,5),U(L-.95+N%7*.31,.86+N%3*.02,C-.32+(N/7|0)*.3),["#d9531e","#c21f2b","#e9b52a","#5c8f2b"][P])}MS(o,tn.fountain,r,l,i);for(let P of["hotel","cafe","post","market","terminal","tower"]){let L=tn[P];Fn(o,L.x,L.z,L.w+9,L.d+9)}}{let p=["plaster","brick","cream","concrete","coral","glass"],_=[["#7a2e1d","#f1e6cf"],["#1f4e79","#eef1f4"],["#2c6b45","#f3efe2"],null],T=["BOOKSHOP","BAKERY","MUSIC SCHOOL","PHARMACY","BICYCLES","IF ACADEMY","FLOWERS","CINEMA","TEA HOUSE","TAILOR","LIBRARY","NOODLE BAR","CAMERA SHOP","BANK"],S=-146,P=0;for(;S<144;){let C=12+(s()*4|0)*3.1,N=14,D=2+(s()*5|0),F=p[s()*5|0];cr(o,F,S+C/2,97,C,N,D,s,{ground:1,door:s()*2|0,sides:[-1],awning:_[P%4],fascia:["#0f2342","#4a2c1c","#173a35","#5b1f2c"][P%4],balcony:s()<.45,base:["#8d7a62","#77726a","#5c4a3f"][P%3]}),b([T[P%T.length]],Math.min(8,C-2),.6,U(S+C/2,3.7,89.8,Rt),{align:"center",ink:"#f6e3b8",h:80,lit:1}),S+=C+(s()<.2?3:.4),P++}if(e.far)for(let C=0;C<e.far;C++){let N=C/e.far,D=-260+N*640+s()*10,F=122+s()*120,z=16+s()*16,W=5+(s()*s()*22|0);cr(o,s()<.45?"glass":p[s()*6|0],D,F,z,16+s()*10,W,s)}if(e.far)for(let C=0;C<e.far*.4;C++)cr(o,s()<.4?"glass":"concrete",185+s()*120,-70+s()*200,18+s()*14,18+s()*10,5+(s()*14|0),s);let L=["#a9adb1","#1d2023","#7f1d1d","#e6e6e2","#27425f","#5c6b52"];for(let C=0;C<e.parked;C++){let N=-140+C*(280/e.parked)+s()*2;rf(o,U(N,.47,82.2,Rt/2+(s()<.5?Rt:0)),L[s()*6|0],{rack:!1,spare:!1});for(let[D,F]of[[1.3,.84],[-1.28,.84],[1.3,-.84],[-1.28,-.84]])o.add("rubber",jt(.42,.42,.24,16),U(N+D,.42,82.2+F,0,Rt/2)),o.add("alloy",jt(.27,.27,.26,14),U(N+D,.42,82.2+F,0,Rt/2));Fn(o,N,82.2,5.4,3)}}{let p=(T,S,P)=>S.forEach((L,C)=>_S(o,tn[T].x,L,tn[T].z,0,P[C]));p("cont-a1",[0,2.6],["#1f5fa8","#c0492b"]),p("cont-a2",[0],["#2e7d4f"]),p("cont-b1",[0],["#d8a021"]),p("cont-b2",[0,2.6],["#8f2b2b","#4b6a88"]),p("cont-c1",[0,2.6,5.2],["#5a6570","#1f5fa8","#c0492b"]),p("cont-c2",[0,2.6],["#c0492b","#dfe2e4"]);for(let T of["cont-a1","cont-a2","cont-b1","cont-b2"])Fn(o,tn[T].x,tn[T].z,5,15);Fn(o,138,-34,9,15);let _=tn["site-frame"];for(let T=0;T<4;T++)if(o.box("stone",_.w,.3,_.d,U(_.x,T*3.6+(T?0:.15),_.z),"#a7a39a",5),T<3)for(let S=0;S<4;S++)for(let P=0;P<3;P++)o.box("stone",.5,3.6,.5,U(_.x-11.4+S*7.6,T*3.6+1.8,_.z-9.4+P*9.4),"#a7a39a",3);for(let T=0;T<9;T++)o.add("metal",jt(.04,.04,13,6),U(_.x-12.6,6.5,_.z-9.6+T*2.4),"#d9a521");for(let T=1;T<5;T++)o.box("wood",1,.07,20,U(_.x-13,T*2.8,_.z),"#a9824f"),o.add("metal",jt(.035,.035,20,6),U(_.x-13.4,T*2.8+1,_.z,0,Rt/2),"#d9a521");SS(o,141,52,s)}for(let p of Bs){let _=p.w/2,T=p.l/2,S=new _e,P=[[-_,.02,-T],[_,.02,-T],[_,p.h,T],[-_,p.h,T]],L=F=>P[F],C=U(p.x,0,p.z,p.yaw),N=Math.atan2(p.h,p.l),D=Math.hypot(p.l,p.h);o.box("metal",p.w,.12,D,C.clone().multiply(U(0,p.h/2-.05,0,0,-N)),"#7a848c");for(let F=0;F<4;F++)for(let z of[-1,1])o.box("paint",_*.98,.014,.5,C.clone().multiply(U(0,p.h/2+.016,0,0,-N)).multiply(U(z*_*.43,0,-T+1.4+F*2.1,z*.5)),"#f2b81c");for(let F of[-1,1]){o.box("paint",.14,.16,D,C.clone().multiply(U(F*_,p.h/2,0,0,-N)),"#d8402c");for(let z=1;z<5;z++)o.box("metal",.09,p.h*z/5,.09,C.clone().multiply(U(F*(_-.1),p.h*z/10,-T+p.l*z/5)),"#59636b");o.box("metal",.12,p.h,.12,C.clone().multiply(U(F*(_-.1),p.h/2,T-.1)),"#59636b")}o.box("metal",p.w,.1,.1,C.clone().multiply(U(0,p.h*.5,T-.1)),"#59636b"),Fn(o,p.x,p.z,11,11)}let A=(p,_,T,S)=>{let P=Math.hypot(T-p,S-_),L=Math.round(P/3),C=Math.atan2(T-p,S-_);for(let N=0;N<=L;N++)o.add("metal",jt(.04,.04,2.4,6),U(p+(T-p)*N/L,1.2,_+(S-_)*N/L),"#7d868c");for(let N of[.15,1.2,2.35])o.box("metal",.04,.04,P,U((p+T)/2,N,(_+S)/2,C),"#7d868c")};A(-149.6,-80,-149.6,80),A(149.6,-80,149.6,80),A(-149,-80.4,-72,-80.4),A(104,-80.4,149,-80.4);for(let p=-146;p<=146;p+=3.2)[-90,0,90].some(_=>Math.abs(p-_)<1)||(o.add("metal",jt(.06,.07,.9,10),U(p,.45,80.4),"#22282e"),o.add("metal",pn(.085,10,6),U(p,.93,80.4),"#c8973f"));TS(i,t,r,o,s,e),i.add(o.build(r)),AS(i,t,r,e,s,n),ES(i,e,s,l,n);let M=[[-140,85.5,140,85.5],[-140,87,140,87],[8,-83,98,-83.2],[-70,-84.6,-52,-84.4],[-82,28,-78,9]].slice(0,4);return l.crowd=new Oh([M[0],M[1],M[0],M[2],M[1]],e.people,r,s),i.add(l.crowd.g),CS(i,r,l),RS(i,l,s),l}function bS(r,t,e,n,i){r.add("paint",Ze(.6,.38,.26,.05),U(t,e+.2,n,Rt/2),i)}function lf(r,t,e,n){r.box("stone",1.1,.6,1.1,U(t,.3,e),"#8a857b",3);for(let i=0;i<9;i++)r.add("wall",new eo(.3+n()*.12,1),U(t+(n()-.5)*.7,.85+n()*.3,e+(n()-.5)*.7,n()*6),["#3e6b2f","#4f7d38","#35592a"][i%3])}function wS(r,t,e){r.add("white",jt(.42,.42,.04,20),U(t,.74,e),"#e9e4d8"),r.add("metal",jt(.03,.03,.74,8),U(t,.37,e),"#333"),r.add("metal",jt(.24,.26,.03,14),U(t,.02,e),"#333");for(let n of[-1,1]){r.box("wood",.42,.04,.42,U(t+n*.8,.45,e),"#8b5e34"),r.box("wood",.04,.45,.42,U(t+n*1,.7,e),"#8b5e34");for(let[i,s]of[[-.18,-.18],[.18,.18],[-.18,.18],[.18,-.18]])r.box("metal",.025,.45,.025,U(t+n*.8+i,.22,e+s),"#333")}r.add("metal",jt(.025,.025,2.3,8),U(t,1.8,e),"#ddd"),r.add("cloth",new Jr(1.35,.5,8,1,!0),U(t,2.8,e),"#b0432c")}function MS(r,t,e,n,i){r.add("stone",vn([[2.5,0],[2.5,.55],[2.35,.62],[2.2,.6],[2.15,.3],[0,.28]],36),U(t.x,0,t.z),"#cfc8b8"),r.add("stone",vn([[.4,.3],[.22,.6],[.2,1.3],[1,1.62],[1.05,1.72],[.9,1.7],[.15,1.5],[.12,2.1],[.45,2.3],[.42,2.36],[0,2.3]],28),U(t.x,0,t.z),"#d8d2c4");let s=new de(new ra(2.2,36),new tr({color:"#2f6f7f",roughness:.06,transparent:!0,opacity:.85}));s.rotation.x=-Rt/2,s.position.set(t.x,.5,t.z),i.add(s);let o=170,a=new _e,l=new Float32Array(o*3),c=Array.from({length:o},(u,d)=>[d/o*40,d%14/14*6.283]);a.setAttribute("position",new Ae(l,3));let h=new Ks(a,new vs({map:e.soft,color:"#eaf6fb",size:.17,transparent:!0,opacity:.75,depthWrite:!1}));h.frustumCulled=!1,i.add(h),n.tick.push((u,d)=>{for(let f=0;f<o;f++){let m=(d*.9+c[f][0])%1,v=.1+m*1.75,g=c[f][1];l[f*3]=t.x+Math.cos(g)*v,l[f*3+1]=2.35+m*2.4-m*m*4.3,l[f*3+2]=t.z+Math.sin(g)*v}a.attributes.position.needsUpdate=!0})}function SS(r,t,e){let n="#e3a81c";for(let o=0;o<34;o+=2.2){for(let[a,l]of[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])r.box("metal",.14,2.2,.14,U(t+a,o+1.1,e+l),n);r.box("metal",1.6,.09,.09,U(t,o,e-.8),n),r.box("metal",1.6,.09,.09,U(t,o,e+.8),n),r.box("metal",.08,2.7,.08,U(t,o+1.1,e+.8,0,0,.63),n),r.box("metal",.08,2.7,.08,U(t+.8,o+1.1,e,Rt/2,0,.63),n)}let s=U(t,34,e,-2.3);for(let o=0;o<16;o++){r.box("metal",.12,.12,2.4,s.clone().multiply(U(0,1.5,-8+o*2.4)),n);for(let a of[-.7,.7])r.box("metal",.12,.12,2.4,s.clone().multiply(U(a,0,-8+o*2.4)),n);r.box("metal",.08,1.9,.08,s.clone().multiply(U(.35,.75,-8+o*2.4,0,o%2?.7:-.7,.4)),n)}r.box("stone",2,2.4,3,s.clone().multiply(U(0,-.8,-8)),"#8e8a82",3),r.add("white",Ze(1.5,1.8,1.6,.2),s.clone().multiply(U(1.5,.4,.4))),r.box("metal",.04,14,.04,s.clone().multiply(U(0,-7,19)),"#222")}function cf(r,t,e,n,i,s){let o=U(t,0,e,n,0,0,i),a=(f,m,v,g)=>r.add(f,m,o.clone().multiply(v||U()),g),l=24,c=s.prop?3.4:3.9,h=(f,m,v=0)=>({z:f,pts:Array.from({length:l},(g,x)=>{let y=x/l*6.283;return[Math.cos(y)*m,c+v+Math.sin(y)*m]})}),u=s.prop?13:17;a("paint",Dn([h(u,.12,-.35),h(u-.5,.75,-.25),h(u-1.6,1.32,-.1),h(u-3.4,1.72),h(u-5,1.8),h(0,1.8),h(-u*.42,1.8),h(-u*.62,1.5,.28),h(-u*.84,.85,.78),h(-u,.18,1.15)],!0,!0),null,s.c1),a("paint",Dn([-.1,.1].map(f=>({z:f,pts:[[0,0]]})).length?[h(u-3,1.765,0),h(-u*.42,1.815,0)].map(f=>({z:f.z,pts:f.pts.map(m=>[m[0],Math.min(m[1],c-.62)])})):[],!1,!1),null,s.c2),a("glass",Dn([h(u-1.35,1.3,-.06),h(u-2.5,1.62,.02)].map(f=>({z:f.z,pts:f.pts.map(m=>[m[0]*1.012,Math.min(c+1.02,Math.max(m[1],c+.34))])})),!0,!0));for(let f of[1,-1]){let m=Math.round(u*1.05);for(let p=0;p<m;p++)a("glass",In(.05,.34,.24),U(f*1.765,c+.42,u-5.2-p*.78,0,0,f*.23));a("dark",In(.02,1.75,.03),U(f*1.8,c-.1,u-3.9),"#6a7178"),a("dark",In(.02,1.75,.03),U(f*1.8,c-.1,u-4.8),"#6a7178");let v=(p,_,T,S,P)=>({z:p,pts:[[0,0],[.12,.6],[.35,1],[.7,.55],[1,.05],[.7,-.25],[.35,-.4],[.1,-.3]].map(L=>[_+T/2-L[0]*T,P+L[1]*S])}),g=(p,_)=>a("paint",p,U(0,0,0,Rt/2).multiply(U(0,0,0,0,0,0,-1,1,1)),_),x=s.prop?0:4.6,y=s.prop?12:15.4,w=s.prop?c+1.5:c-.95;g(Dn([v(f*.6,1,5.4,.55,w),v(f*5,1-x*.32,3.7,.36,w+.32),v(f*y,1-x,1.5,.15,w+1)],!0,!0).toNonIndexed(),"#d5d9dc"),s.prop||g(Dn([v(f*y,1-x,1.5,.12,w+1),v(f*(y+.55),.2-x,.7,.1,w+2.4)],!0,!0).toNonIndexed(),s.c2),g(Dn([v(f*.3,-u+1.8,2.5,.22,c+1.1),v(f*5.2,-u+.3,1.2,.1,c+1.5)],!0,!0).toNonIndexed(),"#d5d9dc");let b=f*(s.prop?4.6:5.6),A=s.prop?w:w-.75,M=s.prop?2.6:2.4;a("paint",vn([[.62,0],[.86,.1],[.94,.7],[.9,1.8],[.62,3],[.55,3]],24),U(b,A,M+1.3,0,-Rt/2),s.c1),a("alloy",vn([[.7,.04],[.8,-.06],[.87,.06],[.88,.2]],24),U(b,A,M+1.3,0,-Rt/2)),a("dark",jt(.72,.72,.05,20),U(b,A,M+1.02,0,Rt/2),"#14171a"),a("alloy",new Jr(.22,.5,16),U(b,A,M+1.25,0,Rt/2));for(let p=0;p<14;p++){let _=p/14*6.283;a("metal",In(.1,.52,.02),U(b+Math.cos(_)*.44,A+Math.sin(_)*.44,M+1.1,0,0,_-Rt/2),"#5b636a")}if(s.prop||a("paint",In(.22,.9,2.2),U(b,w-.05,M-.4),s.c1),s.prop)for(let p=0;p<4;p++)a("dark",In(.18,1.9,.05),U(b,A,M+1.5,0,0,p*Rt/2+.4).multiply(U(0,.95,0,.4)),"#222")}let d=(f,m,v,g,x,y)=>{let w=new Hn;w.moveTo(f,0),w.lineTo(m,0),w.lineTo(v,x),w.lineTo(g,x),a("paint",new ti(w,{depth:.2,bevelEnabled:!0,bevelSize:.05,bevelThickness:.05,bevelSegments:1}),U(.1,c+1,0,-Rt/2),y)};d(-u+4.6,-u+.4,-u-.9,-u+1,5,s.c2),d(-u+3.2,-u+1.7,-u+.4,-u+1.6,5.02,s.c3||"#c8973f");for(let[f,m]of[[0,u-4],[2,0],[-2,0]]){a("metal",jt(.11,.11,c-1.6,10),U(f,(c-1.6)/2+.3,m),"#c9ced2");for(let v of[-.24,.24])a("rubber",jt(.46,.46,.26,18),U(f+v,.46,m,0,0,Rt/2))}}function TS(r,t,e,n,i,s){let a=$t.x1-$t.x0,l=$t.z1-$t.z0,c=new Oe(a,l,a/1,l/1);c.rotateX(-Rt/2),c.translate(($t.x0+$t.x1)/2,0,($t.z0+$t.z1)/2);let h=c.attributes.position,u=c.attributes.uv,d=new Float32Array(h.count*2);for(let x=0;x<h.count;x++){let y=h.getX(x),w=h.getZ(x);h.setY(x,un(y,w)),u.setXY(x,y/5,-w/5)}c.computeVertexNormals();let f=c.attributes.normal;for(let x=0;x<h.count;x++){let y=h.getX(x),w=h.getZ(x),b=1-f.getY(x);d[x*2]=Math.min(1,Math.max(0,(b-.045)*14));let A=Math.exp(-Math.pow((w-37+Math.sin(y*.3)*1.2)/2.6,2))*(y<50?1:.85);d[x*2+1]=A}c.setAttribute("aMix",new Ae(d,2));let m=new Le({map:t.grass.map,normalMap:t.rock.normal,roughness:1});m.onBeforeCompile=x=>{x.uniforms.uR={value:t.rock.map},x.uniforms.uD={value:t.dirt.map},x.uniforms.uMacro={value:t.macro},x.vertexShader=x.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aMix;varying vec2 vMix;varying vec3 vW;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vMix=aMix;vW=position;`),x.fragmentShader=x.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vMix;varying vec3 vW;uniform sampler2D uR,uD,uMacro;`).replace("#include <map_fragment>",`#include <map_fragment>
float mm=texture2D(uMacro,vW.xz*.06).r;vec3 rk=texture2D(uR,vMapUv*.8).rgb,dd=texture2D(uD,vMapUv).rgb;float a=smoothstep(.25,.7,vMix.x+mm*.5-.25);diffuseColor.rgb*=mix(.8,1.25,mm);diffuseColor.rgb=mix(diffuseColor.rgb,rk,a);diffuseColor.rgb=mix(diffuseColor.rgb,dd,smoothstep(.35,.75,vMix.y+mm*.35-.17));`)};let v=new de(c,m);v.receiveShadow=!0,v.castShadow=!0,r.add(v);let g=(x,y,w)=>{let b=new eo(1,3),A=b.attributes.position,M=i()*50;for(let _=0;_<A.count;_++){let T=A.getX(_),S=A.getY(_),P=A.getZ(_),L=.78+.2*Math.sin(T*3.1+M)*Math.cos(P*2.7+M)+.13*Math.sin(S*5+T*4+M)+.07*Math.sin(P*11+M),C=S>.45?.45+(S-.45)*.4:S;A.setXYZ(_,T*L,C*L,P*L)}b.computeVertexNormals();let p=b.attributes.uv;for(let _=0;_<A.count;_++)p.setXY(_,A.getX(_)*w*.3+A.getY(_)*.2,A.getZ(_)*w*.3+A.getY(_)*w*.3);n.add("rock",b,U(x,un(x,y)-w*.12,y,i()*6,0,0,w*(.9+i()*.4),w*.75,w),["#cfc6b6","#b9b0a2","#ded5c4"][i()*3|0])};for(let x=0;x<s.rocks;x++){let y=i()*6.283,w=.62+i()*.42,b=49+Math.cos(y)*27*w,A=37+Math.sin(y)*21*w;Math.abs(A-37)<6.5||b>$t.x1-2||A>$t.z1-2||A<$t.z0+2||g(b,A,.5+i()*i()*1.9)}for(let x=0;x<26;x++){let y=12.5+x*.7,w=un(56,y);if(n.box("stone",2.4,.24,.8,U(56,w+.02,y),"#c4bdae",3),x%3===0)for(let b of[-1.15,1.15])n.add("metal",jt(.03,.03,1.05,8),U(56+b,w+.55,y),"#2a2f34");if(x%3===0&&x<24){let b=y+2.1,A=un(56,b),M=Math.hypot(2.1,A-w);for(let p of[-1.15,1.15])for(let _ of[.55,1.05])n.add("metal",jt(.028,.028,M,8),U(56+p,(w+A)/2+_,(y+b)/2,0,Rt/2-Math.atan2(A-w,2.1)),"#2a2f34")}}for(let[x,y]of[[43,31.5],[54,43]]){let w=un(x,y);n.box("wood",1.8,.07,.5,U(x,w+.48,y),"#8b5e34"),n.box("wood",1.8,.4,.06,U(x,w+.8,y+.24),"#8b5e34");for(let b of[-.75,.75])n.box("metal",.07,.5,.45,U(x+b,w+.24,y),"#23282d")}}function AS(r,t,e,n,i,s){let o=(h,u,d,f,m,v,g,x)=>{let y=n.ridge,w=14,b=new Oe(1,1,y,w),A=b.attributes.position,M=new Float32Array(A.count*3),p=(D,F)=>{let z=0,W=1,V=1;for(let $=0;$<5;$++)z+=W*Math.abs(Math.sin(D*V*1.7+v+$*7.1)*Math.cos(F*V*1.3+v*2+$*3.7)+.35*Math.sin((D+F)*V*2.9+$)),W*=.5,V*=2.03;return z/2},_=new St,T=new St(x[0]),S=new St(x[1]),P=new St("#f3f6fa");for(let D=0;D<A.count;D++){let F=D%(y+1)/y,z=(D/(y+1)|0)/w,W=d+(f-d)*F,V=h+(u-h)*z,$=Math.cos(W)*V,st=Math.sin(W)*V,et=p($*.0042,st*.0042),zt=Math.sin(Math.min(1,z*1.35)*Rt*.5)*Math.sin(Rt*Math.min(1,Math.max(0,F*1.02)))**.35,K=Math.max(-2,m*et*zt-2*(1-z));A.setXYZ(D,$,K,st)}b.computeVertexNormals();let L=b.attributes.normal;for(let D=0;D<A.count;D++){let F=A.getY(D),z=Math.min(1,Math.max(0,F/m*1.7-.25+(1-Math.abs(L.getY(D)))*.5));_.copy(T).lerp(S,z),g&&_.lerp(P,Math.min(1,Math.max(0,(F/m-.46)*5+(Math.abs(L.getY(D))-.65)*2))),_.toArray(M,D*3)}b.setAttribute("color",new Ae(M,3));let C=b.attributes.uv;for(let D=0;D<A.count;D++)C.setXY(D,A.getX(D)/170,(A.getZ(D)+A.getY(D)*1.6)/170);let N=new de(b,new Le({vertexColors:!0,roughness:1,normalMap:t.rock.normal,normalScale:new nt(.6,.6),side:fn}));r.add(N)};o(620,1500,Rt*1.02,Rt*1.99,430,3.3,!0,["#46523a","#69645c"]),o(330,760,Rt*.8,Rt*1.36,70,8.1,!1,["#3a4a2b","#545a3a"]),o(420,900,Rt*1.55,Rt*2.12,90,5.7,!1,["#44512f","#5d5e3b"]);let a=new $e;a.add("g",nf(-420,-190,420,-150,-.02,9)),r.add(a.build({g:e.asphalt},{cast:!1}));let l=new $e;for(let h=-390;h<390;h+=36)l.add("paintmark",new Oe(18,.9).rotateX(-Rt/2),U(h,.02,-170));for(let h of[-188,-152])l.add("paintmark",new Oe(830,.7).rotateX(-Rt/2),U(0,.02,h));let c=l.build(e,{cast:!1});r.add(c)}function ES(r,t,e,n,i){let s=[],o=(p,_)=>!wi.some(T=>Math.abs(p-T.x)<T.w/2+2&&Math.abs(_-T.z)<T.d/2+2);for(let p=-140;p<=140;p+=11)[-90,0,90].some(_=>Math.abs(p-_)<9)||s.push([p+3,80.9,1,0]);for(let p of[-78,-46.5,-31,-10])s.push([p,9.2,.85,0]);for(let[p,_]of[[-45,33],[-33,36],[-80,62],[-48,62],[-42,57],[-10,62]])o(p,_)&&s.push([p,_,.95,0]);for(let p=0;p<t.park;p++){let _=e()*6.283,T=.5+e()*.62,S=45+Math.cos(_)*34*T,P=36+Math.sin(_)*26*T;S>$t.x0+2&&S<$t.x1-2&&P>$t.z0+2&&P<$t.z1-2&&Math.abs(P-37)>7&&Math.abs(S-56)>3&&s.push([S,P,.8+e()*.5,e()<.45?1:0])}for(let p=0;p<t.wood;p++){let _=-146+e()*46,T=13+e()*64;s.push([_,T,.9+e()*.7,e()<.6?1:0])}for(let p=0;p<t.wood*2;p++){let _=e();s.push([-156-e()*110,-130+_*270,1.1+e()*.9,e()<.7?1:0])}for(let p=0;p<t.wood;p++)s.push([-140+e()*60,-92-e()*40,1+e()*.8,1]);for(let p=0;p<t.wood*.6;p++)s.push([156+e()*22,-76+e()*150,.9+e()*.8,0]);let a=[],l=[],c=(p,_,T)=>new Oe(p,_).applyMatrix4(T),h=p=>{let _=new $e;return p.forEach(T=>_.add("x",T)),_.build({x:new dn}).children[0].geometry},u=ss(5);for(let p=0;p<t.cards;p++){let _=1-(p+.5)/t.cards*2,T=Math.sqrt(1-_*_),S=p*2.39996,P=.62+u()*.4;a.push(c(2.3,2.3,U(Math.cos(S)*T*1.9*P,4.6+_*1.75*P,Math.sin(S)*T*1.9*P,S+u(),(u()-.5)*1.6,u()*6)))}for(let p=0;p<t.cards;p++){let _=p/t.cards,T=p*2.39996,S=(1-_)*1.65+.12;l.push(c(1.9*(1-_*.6),1.5*(1-_*.4),U(Math.cos(T)*S*.62,1.4+_*6.6,Math.sin(T)*S*.62,-T+Rt/2,-.75)))}let d=(p,_)=>{let T=new $e;if(T.add("x",jt(.07,_,p,8),U(0,p/2,0)),p<5)for(let S=0;S<4;S++)T.add("x",jt(.03,.07,1.9,6),U(Math.cos(S*1.6)*.5,p-.4,Math.sin(S*1.6)*.5,-S*1.6+Rt/2,.75));return T.build({x:new dn}).children[0].geometry},f=(p,_)=>{let T=new Le({map:p,color:_,alphaTest:.42,side:fn,roughness:.85});return T.onBeforeCompile=S=>{S.uniforms.uT=i.time,S.vertexShader=S.vertexShader.replace("#include <common>",`#include <common>
uniform float uT;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
objectNormal=normalize(position-vec3(0.,3.6,0.)+vec3(0.,1.2,0.));`).replace("#include <begin_vertex>",`#include <begin_vertex>
{vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);float w=sin(uT*1.3+wp.x*.3+position.y*.6)*.05+sin(uT*2.7+wp.z+position.x*2.)*.025;transformed.x+=w*max(0.,position.y-1.5);}`),S.fragmentShader=S.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal=normalize(vNormal);`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
{float nd=length(vViewPosition);if(nd<7.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(4.,7.,nd))discard;}`)},T},m=new Le({color:"#5a4534",roughness:1}),v=f(ef(3,[104,138,58]),"#ffffff"),g=f(ef(4,[58,88,54],!0),"#ffffff"),x=h(a),y=h(l),w=d(4.4,.19),b=d(7.4,.17),A=new St,M={};for(let p of s){let _=(p[3]?"p":"b")+Math.floor(p[0]/75)+":"+Math.floor(p[1]/75);(M[_]=M[_]||[]).push(p)}for(let p in M){let _=M[p],T=p[0]==="p";for(let[S,P]of[[T?y:x,T?g:v],[T?b:w,m]]){let L=new gs(S,P,_.length);_.forEach((C,N)=>{L.setMatrixAt(N,U(C[0],un(C[0],C[1])-.05,C[1],N*1.7,0,0,C[2],C[2]*(.9+N%5*.06))),P!==m&&L.setColorAt(N,A.setHSL(T?.3:.2+N%7*.012,.25,.72+N%4*.07))}),L.castShadow=!0,L.receiveShadow=P===m,L.computeBoundingSphere(),r.add(L)}}n.trees=s.length}function CS(r,t,e){let n=new $e;cf(n,0,0,0,1,{c1:"#f6f6f3",c2:"#7a2030",c3:"#e9c987"});let i=n.build(t,{cast:!1,receive:!1});r.add(i),e.flyer=i,e.tick.push((s,o)=>{let a=o%46/26;if(i.visible=a<1,!i.visible)return;let l=-420+a*1e3,c=Math.max(0,a-.32);i.position.set(l,c*c*420-.2,-170-c*90),i.rotation.set(-Math.min(.26,c*1.2),Rt/2,0,"YXZ")})}function RS(r,t,e){let i=new _e;i.setAttribute("position",new Jt([0,0,.3,.9,0,0,0,0,-.15,0,0,.3,-.9,0,0,0,0,-.15],3));let s=new gs(i,new dn({color:"#2a2f36",side:fn}),14);s.frustumCulled=!1,r.add(s);let o=Array.from({length:14},()=>[e()*6,e()*5,e()*7,24+e()*10]);t.tick.push((a,l)=>{o.forEach((c,h)=>{let u=l*.13+c[0]*.18,d=60+c[1]*2;s.setMatrixAt(h,U(20+Math.cos(u)*d+c[2],c[3],10+Math.sin(u)*d*.8+c[1],-u,0,Math.sin(l*7+c[0]*3)*.5))}),s.instanceMatrix.needsUpdate=!0})}var IS={low:{tex:256,ratio:1,shadow:0,post:!1,far:0,parked:8,people:10,rocks:22,park:10,wood:14,cards:26,ridge:60,rain:500},medium:{tex:512,ratio:1.5,shadow:1024,post:!1,far:16,parked:16,people:24,rocks:44,park:18,wood:26,cards:44,ridge:110,rain:1200},high:{tex:1024,ratio:2,shadow:2048,post:!0,far:34,parked:24,people:40,rocks:70,park:26,wood:40,cards:64,ridge:180,rain:2200}},PS=[...wi.filter(r=>r.h>=2.4),...vr.map(r=>({x:r.x,z:r.z,w:Math.abs(Math.cos(r.yaw))*6+.6,d:Math.abs(Math.sin(r.yaw))*6+.6}))],Cm={noon:{el:44,az:322,sun:7.2,sc:"#fff0d8",hemi:.2,env:.3,fog:75e-5,fc:"#a9c3da",ray:1.1,mie:.004,cov:.36,den:.42,exp:.62,lamps:0,rain:0},afternoon:{el:29,az:312,sun:7,sc:"#ffe2b8",hemi:.2,env:.3,fog:9e-4,fc:"#b3c6d6",ray:1.3,mie:.005,cov:.44,den:.5,exp:.62,lamps:0,rain:0},golden:{el:14,az:297,sun:7.4,sc:"#ffb768",hemi:.3,env:.42,fog:.0012,fc:"#cfb598",ray:1.9,mie:.006,cov:.44,den:.45,exp:.64,lamps:.25,rain:0},overcast:{el:36,az:315,sun:2.4,sc:"#eef0f2",hemi:.5,env:.3,fog:.0024,fc:"#9aa5ae",ray:1,mie:.006,cov:.72,den:.75,exp:.64,lamps:.1,rain:0},mist:{el:26,az:312,sun:1.7,sc:"#f0ead9",hemi:.6,env:.32,fog:.011,fc:"#a9b0b2",ray:1.2,mie:.01,cov:.75,den:.8,exp:.66,lamps:.6,rain:0},rain:{el:30,az:312,sun:1.1,sc:"#dfe6ec",hemi:.5,env:.32,fog:.004,fc:"#727e88",ray:1,mie:.006,cov:.92,den:.95,exp:.64,lamps:.7,rain:1},clearing:{el:15,az:294,sun:4.4,sc:"#ffc687",hemi:.2,env:.24,fog:.0015,fc:"#c4b3a0",ray:1.8,mie:.006,cov:.5,den:.55,exp:.6,lamps:.35,rain:.02},dusk:{el:3,az:287,sun:2.4,sc:"#ff8f50",hemi:1,env:1.5,fog:.0016,fc:"#6f6680",ray:2.6,mie:.006,cov:.45,den:.45,exp:1,lamps:1,rain:0}},cn=(r,t,e)=>new k(r,t,e),ni=(r,t,e,n)=>r+(t-r)*(1-Math.exp(-e*n)),LS={uniforms:{tDiffuse:{value:null},uV:{value:.28}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uV;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,1.09);c.rgb=mix(c.rgb,c.rgb*vec3(.95,1.,1.07),(1.-smoothstep(.0,.35,l))*.6);c.rgb*=mix(vec3(1.),vec3(1.03,1.005,.96),smoothstep(.45,1.,l));vec2 p=vUv-.5;c.rgb*=1.-uV*smoothstep(.25,.95,dot(p,p)*2.2);gl_FragColor=c;}"},qa=class{static supported(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}constructor(t,e,n=()=>{}){this.canvas=t,this.q=IS[e],this.level=e,this.progress=n,this.reduced=!1,this.t=0,this.scale=1;let i=this.r=new Ih({canvas:t,antialias:!this.q.post&&e!=="low",powerPreference:"high-performance"});i.shadowMap.enabled=!!this.q.shadow,i.shadowMap.type=nr,i.toneMapping=sr,i.info.autoReset=!1,this.scene=new Zs,this.cam=new mn(58,1,.25,3e3),this.camPos=cn(0,5,0),this.look=cn(0,1,0),this.mode="orbit",this.shared={wet:{value:0},time:{value:0}},this.people=[],this.items=[],this.stars=[]}async build(){let t=this.scene,e=this.q,n=async(o,a)=>{this.progress(o,a),await new Promise(l=>setTimeout(l,0))};await n(.05,"Mixing asphalt and stone"),ym(Math.min(8,this.r.capabilities.getMaxAnisotropy()));let i=bm(e.tex);i.N=Math.max(256,e.tex/2),this.soft=Mm(),await n(.35,"Painting the buildings");let s=this.M=Am(i,this.shared,this.soft,Tm());await n(.5,"Building the airport and the town"),this.town=Em(s,i,e,this.shared),t.add(this.town.root),await n(.8,"Fuelling the car"),this.car=Sm(s,"#0b5fd0"),this.car.group.traverse(o=>{o.isMesh&&(o.castShadow=!0,o.receiveShadow=!0)}),t.add(this.car.group),this.blob(),this.lights(),this.loose(),this.fx(),this.starField(),await n(.9,"Turning on the sun"),this.setEnv("noon",!0),this.resize(),this.postfx(),this.cam.position.set(-60,22,50),this.cam.lookAt(0,5,-40),this.r.compile(t,this.cam),await n(1,"Ready")}lights(){let t=this.sun=new er("#fff",4),e=this.q;if(e.shadow){t.castShadow=!0,t.shadow.mapSize.setScalar(e.shadow);let n=t.shadow.camera,i=this.R=e.shadow>1500?78:52;n.left=n.bottom=-i,n.right=n.top=i,n.near=10,n.far=420,t.shadow.bias=-4e-4,t.shadow.normalBias=.05,t.shadow.radius=2.2}this.scene.add(t,t.target),this.hemi=new xa("#cfe0f2","#6f675a",.5),this.scene.add(this.hemi),this.fog=this.scene.fog=new $o("#c0d0de",.001),this.sky=new ka,this.sky.scale.setScalar(2600),this.sky.material.uniforms.cloudElevation.value=.5,this.scene.add(this.sky),this.pm=new co(this.r),this.skyScene=new Zs;for(let n of[.6,-.6]){let i=new _a("#ffe6bd",0,46,.52,.65,1.3);i.position.set(n,.45,2.1),i.target.position.set(n*1.5,-.7,14),this.car.group.add(i,i.target),(this.heads=this.heads||[]).push(i)}}blob(){let t=new Oe(3.1,5.6);t.rotateX(-Math.PI/2),this.shadow=new de(t,new dn({map:this.soft,color:"#000",transparent:!0,opacity:.62,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-6,polygonOffsetUnits:-6})),this.shadow.renderOrder=4,this.scene.add(this.shadow)}setEnv(t,e){let n=Cm[t]||Cm.noon;this.envName=t,this.to=n,(!this.now||e)&&(this.now={...n,sc:new St(n.sc),fc:new St(n.fc)},this.applyEnv(!0)),this.envT=e?1:0,this.envFrom={...this.now,sc:this.now.sc.clone(),fc:this.now.fc.clone()},this.envStep=0}stepEnv(t){if(this.envT>=1)return;this.envT=Math.min(1,this.envT+t/9);let e=this.envT*this.envT*(3-2*this.envT),n=this.envFrom,i=this.to,s=this.now;for(let a in i)typeof i[a]=="number"&&(s[a]=n[a]+(i[a]-n[a])*e);s.sc.copy(n.sc).lerp(new St(i.sc),e),s.fc.copy(n.fc).lerp(new St(i.fc),e);let o=Math.floor(this.envT*5);this.applyEnv(o!==this.envStep||this.envT===1),this.envStep=o}applyEnv(t){let e=this.now,n=this.sky.material.uniforms,i=Th.degToRad(90-e.el),s=Th.degToRad(e.az);this.sunDir=cn(0,0,0).setFromSphericalCoords(1,i,s),n.sunPosition.value.copy(this.sunDir),n.rayleigh.value=e.ray,n.mieCoefficient.value=e.mie,n.cloudCoverage.value=e.cov,n.cloudDensity.value=e.den,this.sun.color.copy(e.sc),this.sun.intensity=e.sun,this.hemi.intensity=e.hemi,this.hemi.color.copy(e.fc),this.fog.color.copy(e.fc),this.fog.density=e.fog,this.r.toneMappingExposure=e.exp,this.shared.wet.value=Math.min(1,e.rain*1.1+(this.envName==="clearing"||this.envName==="dusk"?Math.max(0,this.shared.wet.value-.002)*.9:0)),this.scene.environmentIntensity=e.env;let o=this.M,a=e.lamps;if(o.lit.forEach(l=>{l.emissiveIntensity=a*1.15}),o.shop.emissiveIntensity=.06+a*.95,o.bulb.emissiveIntensity=.3+a*5,o.glow.opacity=a*.6,o.lamp.emissiveIntensity=.5+a*3.5,o.tail.emissiveIntensity=.35+a*1.8,this.heads.forEach(l=>{l.intensity=a>.3?a*55:0}),t){this.skyScene.add(this.sky),n.showSunDisc.value=0;let l=this.pm.fromScene(this.skyScene,0,1,3e3);n.showSunDisc.value=1,this.scene.add(this.sky),this.scene.environment=l.texture,this.envRT&&this.envRT.dispose(),this.envRT=l}}postfx(){if(!this.q.post)return;let t=this.r.getDrawingBufferSize(new nt),e=new He(t.x,t.y,{type:Ke,samples:4}),n=this.comp=new Dh(this.r,e);n.addPass(new Fh(this.scene,this.cam)),this.bloom=new go(new nt(t.x/2,t.y/2),.1,.45,6),n.addPass(this.bloom),n.addPass(new Bh),n.addPass(new mo(LS))}resize(){let t=this.canvas.clientWidth||innerWidth,e=this.canvas.clientHeight||innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.q.ratio)*this.scale),this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.cam.updateProjectionMatrix(),this.comp&&(this.comp.setPixelRatio(this.r.getPixelRatio()),this.comp.setSize(t,e))}setScale(t){this.scale=t,this.resize()}loose(){let t=this.M,e={cone:n=>{n.add("paint",vn([[.22,-.33],[.045,.34],[0,.34]],16),null,"#e8501c"),n.box("paint",.5,.05,.5,U(0,-.33,0),"#e8501c"),n.add("reflect",jt(.095,.145,.19,16,!0),U(0,.03,0),"#f3f3ef")},crate:n=>{n.box("wood",.94,.94,.94,null,"#a97c4c");for(let i of[-1,1])for(let[s,o,a,l,c,h]of[[1,.13,.06,0,.43,.47],[1,.13,.06,0,-.43,.47],[.13,1,.06,.43,0,.47],[.13,1,.06,-.43,0,.47]])n.box("wood",s,o,a,U(l,c,h*i),"#c49a66"),n.box("wood",a,o,s,U(h*i,c,l),"#c49a66")},barrel:n=>{n.add("paint",vn([[0,-.5],[.3,-.5],[.32,-.47],[.31,-.18],[.33,-.16],[.31,-.14],[.31,.14],[.33,.16],[.31,.18],[.32,.47],[.3,.5],[0,.47]],20),null,"#1f5fa8")}};this.looseM=_r.map(n=>{let i=new $e;e[n.k](i);let s=i.build(t);return this.scene.add(s),s})}starField(){let t=this.M,e=new Hn;for(let s=0;s<10;s++){let o=s/10*6.283-Math.PI/2,a=s%2?.26:.58;e[s?"lineTo":"moveTo"](Math.cos(o)*a,-Math.sin(o)*a)}let n=new ti(e,{depth:.12,bevelSize:.05,bevelThickness:.06,bevelSegments:2});n.translate(0,0,-.06);let i=new Le({color:"#e8b13c",metalness:.95,roughness:.2,emissive:"#a86a10",emissiveIntensity:.35});ls.forEach(s=>{let o=new de(n,i);o.castShadow=!0,o.position.set(s[0],un(s[0],s[1])+1.25+s[2]*.8,s[1]),this.scene.add(o),this.stars.push(o)})}resetStars(){this.stars.forEach(t=>{t.visible=!0})}setPeople(t,e){this.people.forEach(n=>this.scene.remove(n.group)),this.people=t.map(n=>{let i=of(e[n.who].look,this.M);i.who=n.who,i.from=n.from,i.until=n.until,i.group.position.set(n.at[0],un(n.at[0],n.at[1]),n.at[1]),i.group.rotation.y=i.yaw=n.at[2]||0;let s=new Oe(1.1,1.1);s.rotateX(-Math.PI/2);let o=new de(s,this.M.decal);return o.position.y=.05,i.group.add(o),this.scene.add(i.group),i})}setItems(t){this.items.forEach(i=>this.scene.remove(i));let e=this.M,n={red:"#c8201c",blue:"#1450c4",yellow:"#f2b90c",green:"#178a43",orange:"#e8701a"};this.items=t.map(i=>{let s=new $e,o=n[i.color]||i.color;if(i.kind==="box")s.box("paint",1.3,1.1,1.3,U(0,.55,0),o),s.box("white",1.32,1.12,.2,U(0,.55,0),"#f5efe0"),s.box("white",.2,1.12,1.32,U(0,.55,0),"#f5efe0"),s.box("paint",1.36,.16,1.36,U(0,1.12,0),o),s.box("trim",1.6,.12,1.6,U(0,-.02,0));else{s.add("paint",Ze(.95,1.25,.46,.13),U(0,.86,0),o);for(let c of[.5,.86,1.22])s.box("paint",.86,.05,.5,U(0,c,0),o);s.box("alloy",.05,.42,.04,U(-.18,1.62,-.1)),s.box("alloy",.05,.42,.04,U(.18,1.62,-.1)),s.box("trim",.44,.07,.07,U(0,1.84,-.1));for(let[c,h]of[[-.36,-.16],[.36,-.16],[-.36,.16],[.36,.16]])s.add("rubber",jt(.08,.08,.06,12),U(c,.12,h,0,0,Math.PI/2));s.box("white",.26,.16,.02,U(.2,1.05,.25),"#f5efe0")}let a=s.build(e);a.position.set(i.x,.02,i.z);let l=new de(new Oe(3.6,3.6).rotateX(-Math.PI/2),new dn({map:this.soft,color:o,transparent:!0,opacity:.55,depthWrite:!1,blending:qn}));return l.position.y=.06,a.add(l),a.it=i,a.visible=!1,this.scene.add(a),a})}takeItem(t){let e=this.items.find(n=>n.it===t);e&&(e.gone=.001,this.burst(t.x,1,t.z,"#ffd98a",26))}bumpItem(t){let e=this.items.find(n=>n.it===t);e&&(e.bump=.6)}fx(){let t=(u,d,f,m,v)=>{let g=new _e;g.setAttribute("position",new Ae(new Float32Array(u*3).fill(-99),3)),g.setAttribute("color",new Ae(new Float32Array(u*3).fill(1),3));let x=new Ks(g,new vs({map:this.soft,size:d,color:f,vertexColors:!0,transparent:!0,opacity:v,depthWrite:!1,blending:m}));return x.frustumCulled=!1,this.scene.add(x),{g,n:u,i:0,v:new Float32Array(u*3),life:new Float32Array(u),pts:x}};this.dust=t(110,1.5,"#ffffff",Ss,.26),this.spark=t(140,.42,"#ffffff",qn,.95);let e=this.q.rain,n=new _e,i=new Float32Array(e*6),s=ss(3);for(let u=0;u<e;u++){let d=(s()-.5)*46,f=s()*22,m=(s()-.5)*46;i.set([d,f,m,d+.04,f+.62,m],u*6)}n.setAttribute("position",new Ae(i,3)),this.rain=new ea(n,new jr({color:"#cfdae3",transparent:!0,opacity:0,depthWrite:!1})),this.rain.frustumCulled=!1,this.scene.add(this.rain);let o=new de(new ys(1,1,1,40,1,!0),new We({transparent:!0,depthWrite:!1,side:fn,blending:qn,uniforms:{t:this.shared.time},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u;uniform float t;void main(){float a=pow(1.-u.y,2.2)*.62+smoothstep(.02,.0,abs(fract(u.y*3.-t*.5)-.5)-.0)*.0;gl_FragColor=vec4(vec3(1.,.77,.32)*1.4,a);}"}));o.visible=!1,this.scene.add(o),this.beaconM=o;let a=400,l=new _e;this.skid={p:new Float32Array(a*12*3),a:new Float32Array(a*12),i:0,S:a,last:[null,null],g:l},l.setAttribute("position",new Ae(this.skid.p,3));let c=[];for(let u=0;u<a*2;u++)c.push(u*4,u*4+1,u*4+2,u*4+1,u*4+3,u*4+2);l.setIndex(c);let h=new de(l,new dn({color:"#0a0a0b",transparent:!0,opacity:.32,depthWrite:!1,side:fn,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));h.frustumCulled=!1,h.renderOrder=3,this.scene.add(h)}emit(t,e,n,i,s,o,a,l,c){let h=t.i=(t.i+1)%t.n;t.g.attributes.position.setXYZ(h,e,n,i),t.v.set([s,o,a],h*3),t.life[h]=l,c&&t.g.attributes.color.setXYZ(h,c.r,c.g,c.b)}burst(t,e,n,i,s=20){this.reduced&&(s=Math.min(8,s));let o=new St(i);for(let a=0;a<s;a++){let l=Math.random()*6.283,c=2+Math.random()*4;this.emit(this.spark,t,e,n,Math.cos(l)*c,2+Math.random()*5,Math.sin(l)*c,.9+Math.random()*.5,o)}}beacon(t){let e=this.beaconM;e.visible=!!t,t&&(e.scale.set(Math.max(2,t.w/2),26,Math.max(2,t.d/2)),e.position.set(t.x,13,t.z))}orbit(t,e,n,i,s,o){this.mode="orbit",this.orb={cx:t,cy:e,cz:n,R:i,h:s,sp:o}}fly(t){this.mode="fly",this.flyT=0,this.flyDone=t;let e=this.car.group.position;this.path=new Js([cn(118,34,-128),cn(74,17,-62),cn(20,7,-20),cn(-14,9,12),cn(-62,8,-6),cn(-104,4.6,4),cn(e.x-7.6,3.3,e.z)]),this.aim=new Js([cn(40,6,-60),cn(50,5,-40),cn(-10,5,-30),cn(-50,5,-20),cn(-100,3,0),cn(-126,1.5,0),cn(e.x+8,1.3,e.z)])}chase(t){this.mode="chase",t&&(this.snap=!0)}camera(t,e){let n=this.cam,i=this.mode,s=58;if(i==="orbit"){let a=this.orb,l=this.t*(this.reduced?0:a.sp)+.6;this.camPos.set(a.cx+Math.sin(l)*a.R,a.h,a.cz+Math.cos(l)*a.R),this.look.set(a.cx,a.cy,a.cz)}else if(i==="fly"){this.flyT+=t/9;let a=Math.min(1,this.flyT),l=a*a*(3-2*a);this.path.getPoint(l,this.camPos),this.aim.getPoint(l,this.look),a>=1&&(this.chase(),this.flyDone&&this.flyDone())}else{let a=this.car.group.position,l=Math.max(0,e.speed),c=this.snap?e.yaw:this.camYaw??e.yaw,h=Math.sin(c),u=Math.cos(c),d=e.yaw-(this.camYaw??e.yaw);d=Math.atan2(Math.sin(d),Math.cos(d)),this.camYaw=this.snap?e.yaw:(this.camYaw??e.yaw)+d*(1-Math.exp(-(this.reduced?7:3.6)*t));let f=this.cam.aspect<.8?1.35:1,m=(6.3+(this.reduced?0:l*.06))*f,v=m,g=2.35+(this.reduced?0:l*.012);for(let A of PS)for(let M=1;M<=8;M++){let p=m*M/8,_=a.x-h*p,T=a.z-u*p;if(Math.abs(_-A.x)<A.w/2+.35&&Math.abs(T-A.z)<A.d/2+.35){v=Math.min(v,Math.max(2.6,p-.9));break}}this.dist=this.snap?v:ni(this.dist??v,v,v<(this.dist??v)?12:2.4,t);let x=a.x-h*this.dist,y=a.z-u*this.dist,w=un(x,y)+.9,b=Math.max(w,a.y+g);this.snap&&(this.camPos.set(x,b,y),this.look.set(a.x+h*4,a.y+.9,a.z+u*4)),this.camPos.x=ni(this.camPos.x,x,16,t),this.camPos.z=ni(this.camPos.z,y,16,t),this.camPos.y=ni(this.camPos.y,b,5,t),this.look.x=ni(this.look.x,a.x+h*4,18,t),this.look.z=ni(this.look.z,a.z+u*4,18,t),this.look.y=ni(this.look.y,a.y+.95,7,t),s=this.reduced?58:56+Math.min(16,l*.62),this.snap=!1,this.focus?this.focusK=ni(this.focusK||0,1,2.6,t):this.focusK=ni(this.focusK||0,0,3.4,t)}n.position.copy(this.camPos);let o=this.look;if(i==="chase"&&this.focusK>.01&&this.focusP){let a=this.focusP,l=this.focusK,c=this.car.group.position,h=c.x-a.x,u=c.z-a.z,d=Math.hypot(h,u)||1,f=cn(a.x+h/d*2.6+u/d*.95,a.y+1.62,a.z+u/d*2.6-h/d*.95);n.position.lerp(f,l),o=this.look.clone().lerp(cn(a.x-u/d*.42,a.y+1.42,a.z+h/d*.42),l),s=s+(42-s)*l}this.shake>.01&&!this.reduced&&(this.shake*=Math.exp(-7*t),n.position.y+=Math.sin(this.t*61)*this.shake*.09,n.position.x+=Math.sin(this.t*47)*this.shake*.05),this.cam.aspect<.8&&(s+=12),Math.abs(n.fov-s)>.05&&(n.fov=ni(n.fov,s,i==="chase"?4:30,t),n.updateProjectionMatrix()),n.lookAt(o)}talkTo(t){let e=t&&this.people.find(n=>n.who===t&&n.group.visible);e&&e.group.position.distanceTo(this.car.group.position)<16?(this.focus=!0,this.focusP=e.group.position,e.talk=!0):(this.focus=!1,this.people.forEach(n=>{n.talk=!1}))}speaking(t){this.people.forEach(e=>{e.talk=e.who===t})}sync(t,e,n,i){let s=e.body,o=this.car.group;o.position.set(s.position.x,s.position.y,s.position.z),o.quaternion.set(s.quaternion.x,s.quaternion.y,s.quaternion.z,s.quaternion.w),e.car.wheelInfos.forEach((f,m)=>{let v=this.car.wheels[m],g=f.chassisConnectionPointLocal;f.vy=ni(f.vy??0,g.y-f.suspensionLength,22,t),v.position.set(g.x,f.vy,g.z),v.rotation.set(0,m<2?f.steering:0,0),v.children.forEach(x=>{x.rotation.x=-f.rotation*(m%2?-1:1)*-1})});let a=un(o.position.x,o.position.z),l=Math.max(0,o.position.y-a-.47);this.shadow.position.set(o.position.x,a+.06,o.position.z),this.shadow.rotation.y=n.yaw,this.shadow.material.opacity=Math.max(0,.62-l*.2),this.shadow.visible=a<.05,this.M.tail.emissiveIntensity=e.input.brake&&n.speed>.5?3:.35+this.now.lamps*1.8,e.loose.forEach((f,m)=>{let v=this.looseM[m];v.position.copy(f.position),v.quaternion.copy(f.quaternion)});let c=n,h=Math.abs(n.speed),u=e.car.wheelInfos.some(f=>f.isInContact&&f.skidInfo<.72)&&h>3;if(this.slip=u,u||h>7&&a>.1){let f=e.forward;for(let m of[-.8,.8])Math.random()<.55&&this.emit(this.dust,o.position.x-f.x*1.5+f.z*m,a+.3,o.position.z-f.z*1.5-f.x*m,(Math.random()-.5)*1.2,.5+Math.random()*.6,(Math.random()-.5)*1.2,.9,a>.1?NS:DS)}this.skids(e,u);for(let f of this.items){let m=i&&i.step,v=i&&i.m.steps[i.i+1];if(f.gone){f.gone+=t*2.6,f.scale.setScalar(Math.max(.01,1-f.gone)),f.position.y=f.gone*2.4,f.gone>1&&(f.visible=!1);continue}f.visible=!!(m&&m.group===f.it.group||v&&v.group===f.it.group),f.rotation.y=f.it.kind==="bag"?this.t*.9:.35,f.bump>0?(f.bump-=t,f.position.y=.02+Math.abs(Math.sin(f.bump*10))*.35):f.position.y=.02+(this.reduced?0:Math.max(0,Math.sin(this.t*2.4+f.it.x))*.09)}this.people.forEach(f=>{let m=!i||i.over||(!f.from||i.m.steps.findIndex(w=>w.id===f.from)<=i.i)&&(!f.until||i.m.steps.findIndex(w=>w.id===f.until)>i.i);if(f.group.visible=m,!m)return;let v=c.x-f.group.position.x,g=c.z-f.group.position.z,x=Math.hypot(v,g);if(x>90)return;let y=0;x<26&&(y=Math.atan2(v,g)-f.yaw,y=Math.atan2(Math.sin(y),Math.cos(y)),f.group.rotation.y=ni(f.group.rotation.y,f.yaw+Math.max(-1.3,Math.min(1.3,y)),3,t)),f.tick(this.t+f.yaw,{talk:f.talk,wave:x<34&&x>7&&!f.talk&&!this.focus,look:0})})}skids(t,e){let n=this.skid,i=t.forward;[2,3].forEach((s,o)=>{let a=t.car.wheelInfos[s];if(!e||!a.isInContact){n.last[o]=null;return}let l=a.raycastResult.hitPointWorld,c=n.last[o];if(!(c&&Math.hypot(l.x-c.x,l.z-c.z)<.35)){if(c){let h=n.i=(n.i+1)%(n.S*2),u=h*12,d=.1;n.p.set([c.x-i.z*d,c.y+.05,c.z+i.x*d,c.x+i.z*d,c.y+.05,c.z-i.x*d,l.x-i.z*d,l.y+.05,l.z+i.x*d,l.x+i.z*d,l.y+.05,l.z-i.x*d],u),n.g.attributes.position.needsUpdate=!0}n.last[o]={x:l.x,y:l.y,z:l.z}}})}clearSkids(){this.skid.p.fill(0),this.skid.g.attributes.position.needsUpdate=!0}frame(t,e){this.t+=t,this.shared.time.value=this.t,this.stepEnv(t),this.sky.material.uniforms.time.value=this.t*14;for(let[o,a]of this.town.spin)o.rotation.y+=a*t;for(let o of this.town.tick)o(t,this.t);this.town.crowd.tick(t,this.t),this.stars.forEach((o,a)=>{o.visible&&(o.rotation.y=this.t*1.8+a)});for(let o of[this.dust,this.spark]){let a=o.g.attributes.position;for(let l=0;l<o.n;l++)o.life[l]>0&&(o.life[l]-=t,o===this.spark&&(o.v[l*3+1]-=9*t),a.setXYZ(l,a.getX(l)+o.v[l*3]*t,o.life[l]>0?a.getY(l)+o.v[l*3+1]*t:-99,a.getZ(l)+o.v[l*3+2]*t));a.needsUpdate=!0,o.g.attributes.color.needsUpdate=!0}this.camera(t,e);let n=this.cam.position;this.sky.position.copy(n);let i=this.now.rain;if(this.rain.visible=i>.05&&!this.indoors(n),this.rain.visible){this.rain.material.opacity=i*.34;let o=this.rain.geometry.attributes.position,a=o.array;for(let l=0;l<a.length;l+=6){let c=a[l+1]-26*t;c<-4&&(c+=22),a[l+1]=c,a[l+4]=c+.62}o.needsUpdate=!0,this.rain.position.set(n.x,Math.max(0,n.y-6),n.z)}let s=this.mode==="chase"?this.car.group.position:this.look;if(this.sun.target.position.set(s.x,0,s.z),this.q.shadow){let o=this.R*2/this.q.shadow*4;this.sun.target.position.x=Math.round(s.x/o)*o,this.sun.target.position.z=Math.round(s.z/o)*o}this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir,200)}indoors(t){return t.x>-68&&t.x<-22&&t.z>-61&&t.z<-27&&t.y<11}render(){this.r.info.reset(),this.comp?this.comp.render():this.r.render(this.scene,this.cam)}setPaint(t){this.M.carpaint.color.set(t)}setCase(t){this.car.box.visible=!!t,t&&this.car.light(t==="green"?"#25ff6a":"#ff2a1a")}launch(t,e){let n=new $e,i=this.M;n.add("white",Ze(.7,.2,.9,.08),null,"#f2f2ee"),n.add("dark",pn(.1,12,8),U(0,-.14,.34),"#111");for(let[l,c]of[[1,1],[-1,1],[1,-1],[-1,-1]])n.box("trim",.07,.06,.9,U(l*.42,.04,c*.42,l*c*.78)),n.add("trim",jt(.06,.06,.16,10),U(l*.7,.1,c*.7)),n.add("reflect",jt(.42,.42,.012,24),U(l*.7,.2,c*.7),"#d7dde2");let s=n.build(i);s.position.set(t,.3,e),this.scene.add(s);let o=0,a=l=>{o+=l,s.position.y=.3+Math.max(0,o-.6)**1.6*.9,s.position.x=t-Math.max(0,o-3)**1.5,s.rotation.y=o*.5,s.rotation.z=Math.sin(o*2)*.05,o>22&&(this.scene.remove(s),this.town.tick=this.town.tick.filter(c=>c!==a))};this.town.tick.push(a)}portraits(t){let e={},i=new Zs,s=new mn(24,1,.1,10),o=this.r,a=o.getSize(new nt),l=o.getPixelRatio(),c=o.toneMappingExposure;i.background=new St("#1b3357"),i.environment=this.scene.environment,i.environmentIntensity=.16;let h=new er("#fff0dc",2.3);h.position.set(1.2,2.2,2),i.add(h);let u=new er("#ffcf8a",2.2);u.position.set(-2,1.6,-1.5),i.add(u);let d=o.shadowMap.enabled;o.shadowMap.enabled=!1,o.setPixelRatio(1),o.setSize(192,192,!1),o.toneMappingExposure=.9;for(let f in t){let m=of(t[f].look,this.M),v=t[f].look.scale||1;i.add(m.group),m.tick(.4),m.group.rotation.y=.22,s.position.set(0,1.6*v,1.62),s.lookAt(0,1.555*v,0),o.render(i,s),e[f]=this.canvas.toDataURL("image/jpeg",.86),i.remove(m.group)}return o.shadowMap.enabled=d,o.toneMappingExposure=c,o.setPixelRatio(l),o.setSize(a.x,a.y,!1),e}stats(){let t=this.r.info;return{calls:t.render.calls,triangles:t.render.triangles,geometries:t.memory.geometries,textures:t.memory.textures,trees:this.town.trees}}dispose(){this.r.dispose()}},NS=new St("#a58a63"),DS=new St("#c9ccd0");var FS={red:"#c8201c",blue:"#1450c4",yellow:"#f2b90c",green:"#178a43"},Rm={hotel:"Hotel",cafe:"Caf\xE9",post:"Post office",market:"Market",terminal:"Airport terminal",tower:"Control tower",depot:"IF Couriers",fountain:"","site-frame":"Building site","cabinet-orange":"","cabinet-green":"",apronbus:"Bus",fueltruck:"Fuel truck"},BS={hotel:"#d9c39a",cafe:"#a65b41",post:"#c9a76b",market:"#cf7f60",terminal:"#5d7d95",tower:"#a9a498",depot:"#1c3a63",fountain:"#7fb8c9","cabinet-orange":"#e8701a","cabinet-green":"#1f8a4c",fueltruck:"#e9e6df",apronbus:"#f2b81c","site-frame":"#a7a39a"},Im={dusk:.42,rain:.26,mist:.12,overcast:.1,golden:.06},Xa=class{constructor(t){this.canvas=t,this.g=t.getContext("2d"),this.t=0,this.people=[],this.items=[],this.stars=ls.map(()=>({visible:!0})),this.parts=[],this.zoom=9,this.cx=0,this.cz=0,this.now={rain:0},this.paint="#0b5fd0",this.slip=!1,this.night=0}async build(t){this.resize(),this.base=this.draw0()}resize(){let t=Math.min(2,devicePixelRatio||1),e=this.canvas;this.w=e.clientWidth||innerWidth,this.h=e.clientHeight||innerHeight,e.width=this.w*t,e.height=this.h*t,this.d=t}draw0(){let e=document.createElement("canvas");e.width=320*5,e.height=1100;let n=e.getContext("2d");n.scale(5,5),n.translate(160,110);let i=(o,a,l,c,h)=>{n.fillStyle=o,n.fillRect(a,l,c-a,h-l)};i("#86a06a",-160,-110,160,110),i("#c9c6bd",-97,-84,104,-7),i("#c9c6bd",97,-80,150,-7),i("#d8ceb9",-83,7,-7,65),i("#d8ceb9",-150,79,150,91),i("#b99c74",97,7,150,79),i("#8b8e92",-150,-42,-97,-7),n.fillStyle="#9db67d",n.beginPath(),n.roundRect($t.x0,$t.z0,$t.x1-$t.x0,$t.z1-$t.z0,6),n.fill();for(let[o,a]of[[1,"#a8a078"],[.7,"#b8ab84"],[.4,"#c9bb93"]])n.fillStyle=a,n.beginPath(),n.ellipse(49,37,26*o,20*o,0,0,7),n.fill();for(let o of Fs)o.x0===o.x1?i("#5b5f66",o.x0-7,o.z0-7,o.x0+7,o.z1+7):i("#5b5f66",o.x0,o.z0-7,o.x1,o.z0+7);n.strokeStyle="#f2f2ec",n.lineWidth=.25,n.setLineDash([3,4]);for(let o of Fs)n.beginPath(),n.moveTo(o.x0,o.z0),n.lineTo(o.x1,o.z1),n.stroke();n.setLineDash([]),n.fillStyle="#5b5f66";for(let o of[-90,0,90])for(let a of[-72,0,72])n.fillRect(o-7,a-7,14,14);i("rgba(90,120,150,.35)",-68,-61,-22,-27),n.strokeStyle="#3f5d7c",n.lineWidth=1,n.strokeRect(-68,-61,46,34),i("rgba(90,120,150,.2)",-62,-28,-28,-26),n.fillStyle="#f4f4f1",n.strokeStyle="#12305e",n.lineWidth=.4,n.beginPath(),n.moveTo(35,-38),n.quadraticCurveTo(37,-40,42,-39.8),n.lineTo(48,-39.8),n.lineTo(56,-54),n.lineTo(58,-54),n.lineTo(55,-39.8),n.lineTo(66,-39.4),n.lineTo(70,-43),n.lineTo(71.5,-43),n.lineTo(70,-38),n.lineTo(71.5,-33),n.lineTo(70,-33),n.lineTo(66,-36.6),n.lineTo(55,-36.2),n.lineTo(58,-22),n.lineTo(56,-22),n.lineTo(48,-36.2),n.lineTo(42,-36.2),n.quadraticCurveTo(37,-36,35,-38),n.fill(),n.stroke();for(let o of wi){if(/^hangar|^jet|propplane/.test(o.id))continue;let a=BS[o.id]||(/^cont/.test(o.id)?{a1:"#1f5fa8",a2:"#2e7d4f",b1:"#d8a021",b2:"#8f2b2b",c1:"#5a6570",c2:"#c0492b"}[o.id.slice(5)]:"#7f8a94");n.fillStyle="rgba(0,0,0,.22)",n.fillRect(o.x-o.w/2+.8,o.z-o.d/2+.8,o.w,o.d),n.fillStyle=a,n.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d),n.strokeStyle="rgba(0,0,0,.25)",n.lineWidth=.25,n.strokeRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d)}i("#d23b22",115.2,-65.3,117.4,-62.7),n.strokeStyle="#efece4",n.lineWidth=.8;for(let o of xr)n.beginPath(),n.moveTo(o[0],o[1]),n.lineTo(o[2],o[3]),n.stroke();for(let o of Bs){n.save(),n.translate(o.x,o.z),n.rotate(-o.yaw),n.fillStyle="#6c7680",n.fillRect(-o.w/2,-o.l/2,o.w,o.l),n.strokeStyle="#f2b81c",n.lineWidth=.6;for(let a=0;a<3;a++)n.beginPath(),n.moveTo(-2,-2.5+a*2.4),n.lineTo(0,-1+a*2.4),n.lineTo(2,-2.5+a*2.4),n.stroke();n.restore()}n.fillStyle="#4d7a3e";for(let o=-140;o<144;o+=11)n.beginPath(),n.arc(o+3,81.5,1.7,0,7),n.fill();let s=(o,a,l,c,h)=>{n.font=`700 ${c}px Inter,Arial,sans-serif`,n.textAlign="center",n.textBaseline="middle",n.fillStyle=h,n.fillText(o,a,l)};for(let o of wi)Rm[o.id]&&s(Rm[o.id],o.x,o.z,o.w>15?3:1.9,/terminal|depot|cafe/.test(o.id)?"#fff":"#1c222b");s("Hangar 1",-45,-31,2.6,"#12305e"),yr.forEach((o,a)=>{n.fillStyle="#0f2342",n.beginPath(),n.arc(o,-80,3,0,7),n.fill(),s(String(a+1),o,-79.8,4,"#f2c14e")});for(let o of vr.slice(0,3))n.fillStyle=o.color,n.beginPath(),n.roundRect(o.x-4.4,o.z-2.2,8.8,4.4,.7),n.fill(),n.strokeStyle="#fff",n.lineWidth=.35,n.stroke(),s("SIGN",o.x,o.z+.1,2.2,o.ink||"#fff");for(let o of Fs)o.x0!==o.x1&&s(o.name,o.id==="terminal"?-40:-30,o.z0+4.6,2,"rgba(255,255,255,.75)");return e}setEnv(t,e){this.to=t,e&&(this.night=Im[t]||0)}setPaint(t){this.paint=t}setCase(t){this.box=t}resetStars(){this.stars.forEach(t=>{t.visible=!0})}setPeople(t,e){this.people=t.map(n=>({...n,x:n.at[0],z:n.at[1],c:e[n.who]}))}setItems(t){this.items=t}takeItem(t){this.burst(t.x,1,t.z,"#ffd98a",14)}bumpItem(){}burst(t,e,n,i,s=12){for(let o=0;o<s;o++){let a=o/s*6.28;this.parts.push({x:t,z:n,vx:Math.cos(a)*5,vz:Math.sin(a)*5,l:.8,c:i})}}beacon(t){this.bk=t}orbit(t,e,n){this.mode="orbit",this.cx=0,this.cz=0}fly(t){this.mode="chase",this.snap=!0,t&&setTimeout(t,0)}chase(){this.mode="chase",this.snap=!0}talkTo(){}speaking(t){this.sp=t}launch(){}clearSkids(){}setScale(){}portraits(){return{}}stats(){return{calls:0,triangles:0,map:!0}}render(){}sync(t,e,n,i){this.s=n,this.run=i,this.loose=e.loose,this.st=e.steer}frame(t,e){this.t+=t;let n=this.g,i=this.w,s=this.h,o=this.mode==="orbit";this.night+=((Im[this.to]||0)-this.night)*Math.min(1,t*.4),this.now.rain=this.to==="rain"?1:0;let a=o?Math.max(i/300,s/180):Math.min(i,s)/62;if(!o&&e){let u=this.snap?1:1-Math.exp(-6*t);this.cx+=(e.x+Math.sin(e.yaw)*6-this.cx)*u,this.cz+=(e.z+Math.cos(e.yaw)*6-this.cz)*u,this.snap=!1}n.setTransform(this.d,0,0,this.d,0,0),n.fillStyle="#86a06a",n.fillRect(0,0,i,s),n.translate(i/2,s/2),n.scale(a,a),n.translate(-this.cx,-this.cz),n.imageSmoothingQuality="high",n.drawImage(this.base,-160,-110,320,220);let l=this.run,c=l&&l.step,h=l&&l.m.steps[l.i+1];if(this.bk){let u=this.bk,d=.3+.2*Math.sin(this.t*4);n.fillStyle=`rgba(255,196,60,${d})`,n.fillRect(u.x-u.w/2,u.z-u.d/2,u.w,u.d),n.strokeStyle="#ffc43c",n.lineWidth=.6,n.strokeRect(u.x-u.w/2,u.z-u.d/2,u.w,u.d)}(this.loose||[]).forEach((u,d)=>{n.fillStyle={cone:"#e8501c",crate:"#a97c4c",barrel:"#1f5fa8"}[_r[d].k],n.beginPath(),n.arc(u.position.x,u.position.z,.5,0,7),n.fill()}),ls.forEach((u,d)=>{if(this.stars[d].visible){n.fillStyle="#f0b429",n.strokeStyle="#7a4d05",n.lineWidth=.15,n.beginPath();for(let f=0;f<10;f++){let m=f/10*6.283-1.57,v=f%2?.55:1.25;n.lineTo(u[0]+Math.cos(m)*v,u[1]+Math.sin(m)*v)}n.closePath(),n.fill(),n.stroke()}});for(let u of this.items)!u.taken&&(c&&c.group===u.group||h&&h.group===u.group)&&(n.fillStyle=FS[u.color],n.strokeStyle="#fff",n.lineWidth=.35,n.beginPath(),u.kind==="box"?n.rect(u.x-1.1,u.z-1.1,2.2,2.2):n.roundRect(u.x-.8,u.z-1.2,1.6,2.4,.4),n.fill(),n.stroke(),u.kind==="bag"&&(n.beginPath(),n.moveTo(u.x-.4,u.z-1.2),n.lineTo(u.x-.4,u.z-1.9),n.lineTo(u.x+.4,u.z-1.9),n.lineTo(u.x+.4,u.z-1.2),n.stroke()));for(let u of this.people)(!l||l.over||(!u.from||l.m.steps.findIndex(f=>f.id===u.from)<=l.i)&&(!u.until||l.m.steps.findIndex(f=>f.id===u.until)>l.i))&&(n.fillStyle=u.c.look.top,n.strokeStyle="#fff",n.lineWidth=.3,n.beginPath(),n.arc(u.x,u.z,1.15,0,7),n.fill(),n.stroke(),n.fillStyle=u.c.look.skin,n.beginPath(),n.arc(u.x,u.z,.65,0,7),n.fill(),n.font="700 1.7px Inter,Arial",n.textAlign="center",n.fillStyle="#0f2342",n.fillText(u.c.name.split(" ")[0],u.x,u.z+3));if(e&&!o){n.save(),n.translate(e.x,e.z),n.rotate(-e.yaw);let u=1+Math.max(0,e.y-.6)*.06;n.fillStyle="rgba(0,0,0,.3)",n.fillRect(-1+(u-1)*6,-2+(u-1)*6,2,4.2),n.scale(u,u),n.fillStyle="#17191c";for(let[d,f,m]of[[1,1.3,1],[-1,1.3,1],[1,-1.3,0],[-1,-1.3,0]])n.save(),n.translate(d,f),m&&n.rotate(-(this.st||0)),n.fillRect(-.18,-.45,.36,.9),n.restore();n.fillStyle=this.paint,n.beginPath(),n.roundRect(-.98,-2.1,1.96,4.2,.5),n.fill(),n.fillStyle="#10181f",n.beginPath(),n.roundRect(-.78,-1.7,1.56,2.4,.3),n.fill(),n.fillStyle=this.paint,n.fillRect(-.66,-1.35,1.32,1.6),n.fillStyle="#fff6da",n.fillRect(-.85,1.9,.45,.22),n.fillRect(.4,1.9,.45,.22),this.box&&(n.fillStyle="#e2591a",n.fillRect(-.5,-1.2,1,.8),n.fillStyle=this.box==="green"?"#25ff6a":"#ff2a1a",n.strokeStyle="#fff",n.lineWidth=.15,n.beginPath(),n.arc(0,-.8,.5,0,7),n.fill(),n.stroke()),n.restore()}this.parts=this.parts.filter(u=>(u.l-=t)>0);for(let u of this.parts)u.x+=u.vx*t,u.z+=u.vz*t,n.fillStyle=u.c,n.globalAlpha=u.l,n.fillRect(u.x-.25,u.z-.25,.5,.5),n.globalAlpha=1;n.setTransform(this.d,0,0,this.d,0,0),this.night>.01&&(n.fillStyle=`rgba(16,24,58,${this.night})`,n.fillRect(0,0,i,s))}};var zh=class{constructor(){this.vol=.7}start(){if(this.c){this.c.resume?.();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.c=new t,n=this.out=e.createGain();n.gain.value=this.vol;let i=e.createDynamicsCompressor();n.connect(i),i.connect(e.destination);let s=e.createBuffer(1,e.sampleRate*2,e.sampleRate),o=s.getChannelData(0),a=0;for(let u=0;u<o.length;u++){let d=Math.random()*2-1;a=(a+.03*d)/1.03,o[u]=d*.5+a*4}this.noise=s;let l=(u,d,f)=>{let m=e.createBufferSource();m.buffer=s,m.loop=!0;let v=e.createBiquadFilter();v.type=u,v.frequency.value=d,v.Q.value=f;let g=e.createGain();return g.gain.value=0,m.connect(v),v.connect(g),g.connect(n),m.start(),{g:g.gain,f:v.frequency}};this.wind=l("lowpass",420,.4),this.tyre=l("bandpass",950,1.1),this.rain=l("highpass",2600,.3),this.air=l("lowpass",190,.5);let c=e.createGain(),h=e.createBiquadFilter();c.gain.value=0,h.type="lowpass",h.frequency.value=500,h.Q.value=1.4,h.connect(c),c.connect(n),this.osc=[[1,"sawtooth",.42],[.5,"triangle",.8],[2.01,"sawtooth",.11]].map(([u,d,f])=>{let m=e.createOscillator(),v=e.createGain();return m.type=d,v.gain.value=f,m.connect(v),v.connect(h),m.start(),{m:u,f:m.frequency}}),this.eng={g:c.gain,f:h.frequency}}volume(t){this.vol=t,this.c&&this.out.gain.setTargetAtTime(t*(this.duck?.35:1),this.c.currentTime,.12)}hush(t){this.duck=t,this.volume(this.vol)}drive(t,e,n,i,s){if(!this.c)return;let o=this.c.currentTime,a=.06,l=Math.abs(t.speed),c=l<5?l/5:l<11?.45+(l-5)/11:.5+(l-11)/24,h=46+c*92+e.throttle*12;this.osc.forEach(u=>u.f.setTargetAtTime(h*u.m,o,a)),this.eng.f.setTargetAtTime(320+c*900+e.throttle*500,o,a),this.eng.g.setTargetAtTime(s?.045+e.throttle*.05+c*.03:0,o,.1),this.wind.g.setTargetAtTime(s?Math.min(.12,l*l*26e-5):0,o,.1),this.tyre.g.setTargetAtTime(s&&n?.09:0,o,.05),this.rain.g.setTargetAtTime(i*.05,o,.8),this.air.g.setTargetAtTime(.05,o,1)}tone(t,e,n,i="sine",s=.2){let o=this.c;if(!o)return;let a=o.createOscillator(),l=o.createGain(),c=o.currentTime+e;a.type=i,a.frequency.value=t,l.gain.setValueAtTime(0,c),l.gain.linearRampToValueAtTime(s,c+.012),l.gain.exponentialRampToValueAtTime(8e-4,c+n),a.connect(l),l.connect(this.out),a.start(c),a.stop(c+n+.05)}hit(t){if(!this.c)return;let e=this.c,n=e.createBufferSource(),i=e.createBiquadFilter(),s=e.createGain(),o=e.currentTime;n.buffer=this.noise,i.type="lowpass",i.frequency.value=240+t*60,s.gain.setValueAtTime(Math.min(.6,.08+t*.04),o),s.gain.exponentialRampToValueAtTime(.001,o+.28),n.connect(i),i.connect(s),s.connect(this.out),n.start(o,Math.random()),n.stop(o+.3)}cue(t){let e=(...n)=>this.tone(...n);t==="good"&&(e(659,0,.5,"sine",.16),e(988,.09,.7,"sine",.15)),t==="take"&&(e(784,0,.3,"triangle",.18),e(1175,.07,.45,"triangle",.15)),t==="star"&&(e(1319,0,.35,"sine",.12),e(1760,.06,.5,"sine",.1)),t==="wrong"&&(e(311,0,.28,"triangle",.16),e(262,.14,.42,"triangle",.15)),t==="click"&&e(520,0,.09,"triangle",.1),t==="chime"&&(e(554,0,1.3,"sine",.18),e(440,.42,1.3,"sine",.18),e(659,.84,1.7,"sine",.17)),t==="done"&&[523,659,784,1047].forEach((n,i)=>e(n,i*.12,.9,"sine",.15))}},US="data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==",kh=class{constructor(t="voice/"){this.at=t,this.vol=1,this.speed=1,this.id=0,this.lines={},this.clips=new Map,this.packs=new Map,this.el=new Audio,this.el.preload="auto",this.loaded=fetch(t+"index.json").then(e=>e.ok?e.json():null).catch(()=>null).then(e=>{this.lines=e&&e.lines||{}})}get ready(){for(let t in this.lines)return!!t;return!1}file(t,e){return this.lines[t+"|"+To(e)]}unlock(){if(this.open)return;this.open=!0,this.el.src=US;let t=this.el.play();t&&t.catch(()=>{this.busy||(this.open=!1)})}pack(t){let e=this.packs.get(t);return e||(e=fetch(this.at+t).then(n=>{if(!n.ok)throw new Error(t);return n.blob()}),e.catch(()=>this.packs.delete(t)),this.packs.set(t,e)),e}async clip([t,e,n]){let i=t+e;if(!this.clips.has(i)){let s=await this.pack(t);this.clips.has(i)||this.clips.set(i,URL.createObjectURL(s.slice(e,n,"audio/mpeg")))}return this.clips.get(i)}warm(t){let e=[...new Set(t.map(([i,s])=>this.file(i,s)).filter(Boolean).map(i=>i[0]))],n=()=>{let i=e.shift();i&&this.pack(i).catch(()=>{}).then(n)};n(),n()}async say(t,e,n=1){let i=++this.id,s=this.el,o=this.file(t,e);if(s.pause(),this.busy=!1,!o||!this.vol)return!1;this.busy=!0;let a=null;try{a=await Promise.race([this.clip(o),new Promise(l=>setTimeout(l,5e3))])}catch{}return this.id!==i?null:a?new Promise(l=>{let c=0,h=d=>{clearTimeout(c),s.onended=s.onerror=s.onplaying=null,this.id===i&&(this.busy=!1),l(this.id===i?d:null)};this.cut=()=>h(null),s.onended=()=>h(!0),s.onerror=()=>h(!1),s.onplaying=()=>{clearTimeout(c),c=setTimeout(()=>h(!0),((s.duration||20)/s.playbackRate+3)*1e3)},s.src=a,s.muted=!1,s.volume=this.vol,s.preservesPitch=s.webkitPreservesPitch=!0,s.defaultPlaybackRate=s.playbackRate=n*this.speed;let u=s.play();u&&u.catch(()=>h(!1))}):(this.busy=!1,!1)}stop(){if(this.id++,this.busy=!1,this.el.pause(),this.cut){let t=this.cut;this.cut=null,t()}}};var Lm="ifworld.v1";var OS=[0,1,3,7,16,35],$n=[{id:"azure",name:"Azure",color:"#0b5fd0",at:0},{id:"navy",name:"Academy navy",color:"#0f2342",at:0},{id:"sunset",name:"Sunset coral",color:"#e2502b",at:150},{id:"steppe",name:"Steppe green",color:"#2c6b45",at:350},{id:"pearl",name:"Pearl white",color:"#e9eae6",at:600},{id:"gold",name:"IF gold",color:"#c8973f",at:900}],zS={quality:"auto",reduced:!1,voice:1,sfx:.7,captions:"after",speed:1,view:"3d"},Pm=()=>({v:1,xp:0,paint:"azure",done:{},recall:{},last:{},settings:{...zS}});function Nm(r){try{let t=JSON.parse(r.getItem(Lm));if(t&&t.v===1){let e=Pm();return{...e,...t,settings:{...e.settings,...t.settings}}}}catch{}return Pm()}function Dm(r,t){try{r.setItem(Lm,JSON.stringify(t))}catch{}}var hf=r=>$n.filter(t=>r.xp>=t.at).map(t=>t.id);function Fm(r,t,e){let n=hf(r);r.xp+=t.xp;let i=r.done[t.mission]=r.done[t.mission]||{plays:0,best:0};i.plays++,i.best=Math.max(i.best,Math.round(100*t.first/t.steps)),i.level=t.level,r.last[t.mission]=t.variant;for(let s of t.log){let o=t.mission+"|"+s.focus,a=r.recall[o]||{box:0};a.box=s.first?Math.min(5,a.box+1):0,a.due=e+OS[a.box]*864e5,r.recall[o]=a}return $n.filter(s=>!n.includes(s.id)&&r.xp>=s.at)}function Bm(r,t,e,n){let i=null;return t.variants.forEach((s,o)=>{let a=s.id===r.last[t.id]?-4:0;for(let l of e(s.id)){let c=r.recall[t.id+"|"+l];c?c.box===0?a+=2:c.due<=n&&(a+=1.5):a+=.5}a-=o*.01,(!i||a>i.score)&&(i={id:s.id,score:a})}),i.id}var Um=(r,t,e)=>Object.keys(r.recall).filter(n=>n.startsWith(t+"|")&&r.recall[n].due<=e).length;var ge=r=>document.querySelector(r),Bn=r=>String(r).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),$a=null;try{$a=window.localStorage,$a.getItem("x")}catch{let t={};$a={getItem:e=>t[e]??null,setItem:(e,n)=>{t[e]=n}}}var me=Nm($a),vi=()=>Dm($a,me),Ce=me.settings,xf=/(^|[#&?])qa/.test(location.hash+location.search);me.seen||(me.seen=1,Ce.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches);var Gh=matchMedia("(pointer: coarse)").matches,ze=new zh,ii=new kh,ke=new vl,kS=ge("#load img").src,bt,Dt=null,te="load",yn=null,os="",df="",ff={},pf=0,Te=null,Rs=!1,mr=0,hr=0,ur=0,Ya=0,VS={play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',ear:'<path d="M4 9v6h4l6 5V4L8 9z"/><path d="M17.5 8.5a5 5 0 010 7M20 6a9 9 0 010 12"/>',text:'<path d="M4 6h16M4 12h16M4 18h10"/>',help:'<path d="M9 9a3 3 0 115 2.2c-1 .8-2 1.4-2 2.8M12 18v.1"/><circle cx="12" cy="12" r="10"/>',back:'<path d="M4 9h11a5 5 0 010 10H8M4 9l5-5M4 9l5 5"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3.4"/>',star:'<path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.100 1.200-6.500L2.500 9.500l6.600-.900z" fill="currentColor" stroke="none"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/>'},yi=r=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${VS[r]}</svg>`,Om={sign:'<rect x="4" y="5" width="26" height="14" rx="2" fill="#cfd6df"/><path d="M11 19v11M23 19v11" stroke="#8e98a5" stroke-width="3"/>',box:'<path d="M5 11l12-6 12 6v13l-12 6-12-6z" fill="#cfd6df"/><path d="M5 11l12 6 12-6M17 17v13" stroke="#6d7885" stroke-width="2" fill="none"/>',bag:'<rect x="8" y="10" width="18" height="20" rx="3" fill="#cfd6df"/><path d="M13 10V5h8v5M14 15v10M20 15v10" stroke="#6d7885" stroke-width="2" fill="none"/>',left:'<path d="M27 29V15a4 4 0 00-4-4H8M14 4L6 11l8 7" stroke="#e0b063" stroke-width="4" fill="none"/>',right:'<path d="M7 29V15a4 4 0 014-4h15M20 4l8 7-8 7" stroke="#e0b063" stroke-width="4" fill="none"/>',straight:'<path d="M17 30V6M9 13l8-8 8 8" stroke="#e0b063" stroke-width="4" fill="none"/>',plane:'<path d="M17 3c2 0 2.500 3 2.500 6v4L31 20v3l-11.500-3v6l4 3v2L17 29.500 10.500 31v-2l4-3v-6L3 23v-3l11.500-7V9c0-3 .5-6 2.500-6z" fill="#cfd6df"/>',bus:'<rect x="3" y="8" width="28" height="16" rx="3" fill="#cfd6df"/><path d="M6 12h22v5H6z" fill="#4d5a69"/><circle cx="10" cy="25" r="3" fill="#8e98a5"/><circle cx="24" cy="25" r="3" fill="#8e98a5"/>',fountain:'<path d="M4 23h26l-3 7H7z" fill="#cfd6df"/><path d="M17 22V8M17 10c-3-5-8-2-8 4M17 10c3-5 8-2 8 4" stroke="#7fc4dd" stroke-width="2.500" fill="none"/>',cabinet:'<rect x="6" y="4" width="22" height="26" rx="2" fill="#cfd6df"/><path d="M17 4v26M14 16v3M20 16v3" stroke="#6d7885" stroke-width="2"/>',talk:'<path d="M4 6h26v17H16l-7 6v-6H4z" fill="#cfd6df"/>',phone:'<rect x="10" y="3" width="14" height="28" rx="3" fill="#cfd6df"/><rect x="12" y="7" width="10" height="18" fill="#4d5a69"/>',light:'<circle cx="17" cy="17" r="8" fill="#cfd6df"/><path d="M17 3v3M17 28v3M3 17h3M28 17h3M7 7l2 2M25 25l2 2M7 27l2-2M25 9l2-2" stroke="#e0b063" stroke-width="2.500"/>',between:'<rect x="3" y="5" width="7" height="24" fill="#cfd6df"/><rect x="24" y="5" width="7" height="24" fill="#cfd6df"/><path d="M17 29V8M12 13l5-5 5 5" stroke="#e0b063" stroke-width="3" fill="none"/>',truck:'<rect x="3" y="9" width="18" height="14" rx="6" fill="#cfd6df"/><path d="M22 12h5l4 5v6h-9z" fill="#8e98a5"/><circle cx="9" cy="25" r="3" fill="#6d7885"/><circle cx="25" cy="25" r="3" fill="#6d7885"/>',gate:'<rect x="5" y="4" width="24" height="26" rx="3" fill="#0f2342" stroke="#e0b063" stroke-width="2"/><path d="M12 13h10M12 18h10M12 23h6" stroke="#e0b063" stroke-width="2.500"/>',hotel:'<path d="M6 30V5h22v25z" fill="#cfd6df"/><path d="M10 9h4v4h-4zM20 9h4v4h-4zM10 17h4v4h-4zM20 17h4v4h-4zM15 24h4v6h-4z" fill="#4d5a69"/>'},zm=r=>`<svg viewBox="0 0 34 34" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Om[r]||Om.talk}</svg>`,GS=r=>ff[r]?`<img class="face" src="${ff[r]}" alt="">`:`<div class="face" style="background:#24508c">${bi.characters[r].name[0]}</div>`,fr=0,Vm=()=>Ce.captions==="always"||Te&&Te.show||!ii.ready||!Ce.voice;async function Cs(r,t,e={}){let n=++fr;if(Te={who:r,text:t,kind:e.kind||"",show:!!e.show,playing:!0,step:Dt&&Dt.step,clue:Te&&Dt&&Te.step===Dt.step&&!e.fresh?Te.clue:!1,reset:e.reset},Ps(),bt.speaking(r),ze.hush(!0),ge("#live").textContent=Vm()?`${bi.characters[r].name}: ${t}`:"",e.chime&&(ze.cue("chime"),await km(2100),n!==fr))return;let i=await ii.say(r,t);n===fr&&(i===!1&&(Te.show=!0,Ps(),ge("#live").textContent=`${bi.characters[r].name}: ${t}`,e.then&&await km(xf?0:Math.min(5200,900+t.length*38)),n!==fr)||(Ce.captions!=="tap"&&(Te.show=!0),Te.playing=!1,bt.speaking(null),ze.hush(!1),Ps(),e.then&&e.then()))}var km=r=>new Promise(t=>setTimeout(t,r));function Ps(){let r=Te,t=ge("#msg");if(!r){t.innerHTML="",t.style.display="none";return}t.style.display="";let e=bi.characters[r.who],n=Dt&&Dt.step,i=Vm();t.className="msg "+r.kind,t.innerHTML=`${GS(r.who)}<div class="who"><span>${Bn(e.name)} <small>${Bn(e.role)}</small></span>${Dt&&n?`<span class="n">${Dt.i+1} of ${Dt.m.steps.length}</span>`:""}</div><p class="txt">${r.playing?'<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>':""}${i?Bn(r.text):`<span class="hid">${r.playing?"Listen\u2026":"Play it again, or show the text."}</span>`}</p>`+(n&&r.clue?`<div class="clue on">${zm(n.clue.icon)}<span>${Bn(r.clue===2?n.example:n.clue.text)}</span></div>`:n&&n.do==="collect"&&!r.kind?`<div class="clue on">${zm(n.clue.icon)}<span>${Dt.count} of ${n.count}</span></div>`:"")+(n&&te==="play"?`<div class="acts"><button class="btn sm" data-a="replay" title="R">${yi("ear")}Again</button>${i?"":`<button class="btn sm" data-a="text" title="T">${yi("text")}Text</button>`}<button class="btn sm" data-a="help" title="H">${yi("help")}Help</button>${r.reset?`<button class="btn sm gold" data-a="back" title="C">${yi("back")}Go back</button>`:""}</div>`:"")}var pr={replay(){if(Dt&&Dt.step){let r=Dt.step;Cs(r.who,Dt.text(r),{show:Te&&Te.show&&Te.text===Dt.text(r),chime:r.chime})}},text(){Te&&(Te.show=!0,Ps())},help(){if(!Dt||!Dt.step)return;let r=Dt.hint();Te.clue=Dt.hints>1?2:1,Te.show=!0,bt.beacon(r.beacon&&Dt.step.do!=="talk"?Dt.target():null),Ps(),ge("#live").textContent=Dt.hints>1?r.example:r.clue.text},back(){if(!Dt||te!=="play")return;let r=Dt.checkpoint;ke.place(r.x,r.z,r.yaw),bt.clearSkids(),bt.chase(!0),Te&&(Te.reset=!1),Ps()}},Hh=r=>{let t=ge("#pop");t.textContent=r,t.classList.remove("on"),t.offsetWidth,t.classList.add("on")};function dr(r,t){if(r==="step"){let e=t.step;bt.beacon(null),Rs=e.do==="talk",document.body.classList.toggle("talking",Rs),e.env&&bt.setEnv(e.env),Dt.m.vars.light&&["decide","kofi","tower"].includes(e.id)&&bt.setCase(Dt.m.vars.light),["route-cafe","route-tower"].includes(e.id)&&bt.setCase("green");let n=()=>Cs(e.who,t.text,{fresh:!0,chime:e.chime,then:()=>e.do==="talk"&&Ui(e)});if(bt.talkTo(Rs?e.who:null),ge("#talk").classList.remove("on"),dr.wellText){let i=dr.wellText;dr.wellText=null,Cs(i.who,i.text,{kind:"good",show:!0,then:n})}else n();Wh()}if(r==="well"){ze.cue("good"),Hh(`+${t.gain} XP`),dr.wellText={who:t.step.who,text:t.text};let e=ke.state();bt.burst(e.x,e.y+1,e.z,"#ffd27a",Dt.m.track==="adults"?8:20)}if(r==="wrong"){ze.cue("wrong"),t.beacon&&t.step.do!=="talk"&&bt.beacon(Dt.target());let e=t.step;Cs(e.who,t.text,{kind:"bad",show:!0,reset:t.reset,then:()=>{e.do==="talk"&&(Te&&(Te.clue=2,Ps()),Ui(e))}})}if(r==="take"&&(ze.cue("take"),bt.takeItem(t.item),Hh(t.of>1?`${t.count} of ${t.of}`:"Got it!"),Te&&t.count<t.of&&Ps()),r==="bump"&&bt.bumpItem(t.item),r==="done"){Rs=!0,document.body.classList.remove("talking"),te="finish",bt.beacon(null),bt.talkTo(null),ze.cue("done");let e=Dt.m.finish,n=ke.state();if(e.env&&bt.setEnv(e.env),bt.orbit(n.x,n.y+.6,n.z,8,n.y+3,.22),Dt.m.vars.light){let s=Dt.m.npcs.find(o=>o.who==="mei").at;bt.launch(s[0]+3,s[1]+3)}dr.wellText=null;let i=Dt.m.steps[Dt.m.steps.length-1];Cs(i.who,i.well,{kind:"good",show:!0,then:()=>Cs(e.who,Dt.text(e),{show:!0,then:()=>{mr=performance.now()+(xf?0:900)}})}),setTimeout(()=>{te==="finish"&&(mr=mr||performance.now())},16e3),Wh()}}var rs=[];function Ui(r){if(!Dt||Dt.step!==r)return;let t=ge("#talk");if(Ui.step!==r){Ui.step=r,Ui.no=[],rs=r.options.map((e,n)=>n);for(let e=rs.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[rs[e],rs[n]]=[rs[n],rs[e]]}}t.innerHTML=rs.map((e,n)=>`<div class="opt${Ui.no.includes(e)?" no":""}"><kbd>${n+1}</kbd><button class="pick" data-k="${e}">${Bn(r.options[e].t)}</button><button class="hear" data-h="${e}" aria-label="Listen to answer ${n+1}">${yi("ear")}</button></div>`).join(""),t.classList.add("on")}function Gm(r){let t=Dt&&Dt.step;!t||t.do!=="talk"||!ge("#talk").classList.contains("on")||Ui.no.includes(r)||(ze.cue("click"),ge("#talk").classList.remove("on"),t.options[r].ok||Ui.no.push(r),Dt.choose(r,ke.state()))}var HS=[["kids","Kids","A1\u2013A2","Listen for colours, numbers, left and right."],["teens","Teens","B1\u2013B2","Follow directions, talk to people, make decisions."],["adults","Adults","B2\u2013C1","Announcements, clients and negotiation."]];function mf(){te="home",Dt=null,Te=null,Rs=!0,ii.stop(),fr++,ze.hush(!1),document.body.classList.remove("play","talking","fly"),ge("#panel").classList.remove("on"),bt.setEnv("golden"),bt.beacon(null),bt.setItems([]),bt.setCase(null),bt.orbit(4,5,-22,74,21,.035);let r=Date.now();ge("#home").innerHTML=`<div class="top"><div class="brand"><img src="${kS}" alt="">IF Games <span>IF Academy</span></div><div class="tools"><button class="btn sm" data-go="garage">${yi("star")}${me.xp} XP</button><button class="btn sm" data-go="settings">${yi("gear")}Settings</button></div></div><div class="lead"><h1>Mission Drive</h1><p>Get in, listen to the people of the town, and drive where the English takes you.</p></div><div class="tracks">${HS.map(([t,e,n,i])=>{let s=bi.missions.find(l=>l.track===t),o=me.done[s.id],a=Um(me,s.id,r);return`<button class="track" data-m="${s.id}"><b>${e}</b><em>${n}</em><span>${Bn(s.title)}. ${i}</span><small>${o?`Best ${o.best}% first time${a?` \xB7 ${a} to review`:""}`:`${s.minutes} minutes`}</small></button>`}).join("")}</div>`,ge("#home").classList.add("on")}var Ja=(r,t)=>{let e=ge("#panel");e.innerHTML=`<div class="sheet">${r}</div>`,e.classList.add("on"),e.scrollTop=0;let n=e.querySelector(t||".gold");n&&n.focus({preventScroll:!0})},Ka=()=>ge("#panel").classList.remove("on");function WS(r){yn=bi.missions.find(e=>e.id===r),os=yn.levels.includes(me.level?.[r])?me.level[r]:yn.levels[0];let t=bi.characters[yn.brief.who];Ja(`<h2>${Bn(yn.title)}</h2><p class="tag">${Bn(yn.tagline)}</p><div class="row" style="margin-top:18px"><span>Level</span><div class="seg" role="group" aria-label="Level">${yn.levels.map(e=>`<button data-lv="${e}" aria-pressed="${e===os}">${e}</button>`).join("")}</div></div><div class="cols"><div><h3>What you will practise</h3><ul>${yn.outcomes.map(e=>`<li>${Bn(e)}</li>`).join("")}</ul></div><div><h3>${Gh?"Touch controls":"Controls"}</h3><ul>${Gh?"<li>Slide the gold wheel to steer</li><li>Hold Go to drive</li><li>Hold Brake to stop or reverse</li>":"<li>Arrow keys or W A S D to drive</li><li>R to hear it again, H for help</li><li>C to go back to the last checkpoint</li>"}</ul></div></div>${ii.ready?"":'<p class="note">The recorded voices are not available here, so messages are shown as text.</p>'}<div class="row end"><button class="btn" data-go="home">Back</button><button class="btn gold" data-go="start">${yi("play")}Start</button></div>`)}function xi(r){ze.start(),(me.level=me.level||{})[yn.id]=os,vi(),df=r||Bm(me,yn,n=>yu(yn,n).steps.map(i=>i.focus),Date.now()),Ka(),ge("#home").classList.remove("on"),ge("#talk").classList.remove("on"),Ui.step=null,dr.wellText=null,mr=0,Dt=new yl(yn,os,df,dr);{let n=[];ip(Dt,(i,s,o)=>n.push([s,o])),ii.warm(n)}ke.place(Os.x,Os.z,Os.yaw),ke.resetLoose(),bt.resetStars(),bt.clearSkids(),bt.setPeople(Dt.m.npcs,bi.characters),bt.setItems(Dt.m.items),bt.setCase(null),bt.beacon(null),bt.setEnv(yn.env,!0),bt.setPaint($n.find(n=>n.id===me.paint).color),Rs=!0;for(let n=0;n<40;n++)ke.tick();ke.events.length=0,bt.sync(.016,ke,ke.state(),Dt),document.body.classList.add("play"),document.body.classList.toggle("touch",Gh),te="intro",Wh();let t=()=>{te==="intro"&&(document.body.classList.remove("fly"),bt.chase(!0),xi.told&&Za())};xi.told=!1,xi.go=()=>{xi.told=!0,bt.focus=!1,t()},document.body.classList.add("fly"),Ce.reduced||Ce.view==="2d"?bt.chase(!0):bt.fly(()=>{xi.told&&Za()});let e=yn.brief;Cs(e.who,Dt.text(e),{show:Ce.captions!=="tap",then:()=>{xi.told=!0,bt.mode!=="fly"&&Za()}})}function Za(){te==="intro"&&(document.body.classList.remove("fly"),te="play",Rs=!1,bt.chase(),Dt.start(ke.state()),ge("#view").focus({preventScroll:!0}))}function Wh(){ge("#tr").innerHTML=`<div class="pill">${yi("star")}<span>${Dt?Dt.xp:0} XP</span></div><button class="ico" data-go="pause" aria-label="Pause">${yi("pause")}</button>`}function gr(){te!=="play"&&te!=="intro"||(gr.from=te,te="pause",ii.stop(),fr++,Te&&(Te.playing=!1),Ja(`<h2>Paused</h2><p class="tag">${Bn(yn.title)} \xB7 ${os}</p><div class="row" style="margin-top:22px;flex-direction:column;align-items:stretch"><button class="btn gold" data-go="resume">Continue</button><button class="btn" data-go="restart">Start again</button><button class="btn" data-go="settings">Settings</button><button class="btn" data-go="home">Leave the mission</button></div>`))}function Hm(){Ka(),te=gr.from||"play";let r=Dt&&Dt.step;te==="intro"?(xi.told=!0,bt.chase(!0),Za()):r&&(r.do==="talk"?Cs(r.who,Dt.text(r),{then:()=>Ui(r)}):pr.replay()),ge("#view").focus({preventScroll:!0})}var Vh=(r,t)=>`<div class="seg" role="group">${t.map(([e,n])=>`<button data-set="${r}" data-v="${e}" aria-pressed="${String(Ce[r])===String(e)}">${n}</button>`).join("")}</div>`;function qh(){qh.from=te,Ja(`<h2>Settings</h2><div style="margin-top:12px"><div class="field"><span>Text of what people say<small>After listening is best for learning</small></span>${Vh("captions",[["always","Always"],["after","After"],["tap","On request"]])}</div><div class="field"><span>Speaking speed</span>${Vh("speed",[[.8,"Slower"],[1,"Normal"]])}</div><div class="field"><label for="v1">Voices</label><input id="v1" type="range" min="0" max="1" step="0.1" value="${Ce.voice}" data-r="voice"></div><div class="field"><label for="v2">Engine and effects</label><input id="v2" type="range" min="0" max="1" step="0.1" value="${Ce.sfx}" data-r="sfx"></div><div class="field"><span>Calm camera<small>No fly-through, shaking or speed effects</small></span><button class="sw" role="switch" aria-checked="${Ce.reduced}" aria-label="Calm camera" data-sw="reduced"></button></div><div class="field"><span>View<small>The map view suits older phones</small></span>${Vh("view",[["3d","3D"],["2d","Map"]])}</div><div class="field"><span>3D detail</span>${Vh("quality",[["auto","Auto"],["low","Low"],["medium","Medium"],["high","High"]])}</div></div><p class="note" id="rl"></p><div class="row end"><button class="btn sm" data-go="wipe">Delete my progress on this device</button><button class="btn gold" data-go="done">Done</button></div>`)}function Wm(){let r=hf(me),t=$n.find(e=>e.at>me.xp);Ja(`<h2>Your car</h2><p class="tag">${me.xp} XP. ${t?`${t.at-me.xp} more for ${t.name}.`:"Every colour is yours."} Colours are earned by playing and are never sold.</p><div class="paints">${$n.map(e=>`<button class="paint" data-p="${e.id}" aria-pressed="${e.id===me.paint}" ${r.includes(e.id)?"":"disabled"}><i style="background:${e.color}"></i>${e.name}<small>${r.includes(e.id)?e.id===me.paint?"In use":"Unlocked":e.at+" XP"}</small></button>`).join("")}</div><div class="row end"><span></span><button class="btn gold" data-go="done">Done</button></div>`)}function Xh(){te="results",mr=0;let r=Dt.result(),t=me.xp,e=Fm(me,r,Date.now());vi();let n=$n.find(o=>o.at>me.xp)||$n[$n.length-1],i=$n.filter(o=>o.at<=me.xp).pop(),s=n.at>i.at?Math.min(100,(me.xp-i.at)/(n.at-i.at)*100):100;document.body.classList.remove("play"),Xh.log=r.log,Xh.voc=Dt.m.vocab,Ja(`<h2>Mission complete</h2><p class="tag">${Bn(yn.title)} \xB7 ${os}</p><div class="score"><div><b>${r.first} of ${r.steps}</b>right first time</div><div><b>+${r.xp}</b>XP</div><div><b>${r.stars} of ${ls.length}</b>gold stars</div></div><div class="xp"><i></i></div><p class="note" style="margin:0">${me.xp} XP${n.at>me.xp?`. Next colour: ${n.name} at ${n.at}`:""}</p>${e.map(o=>`<div class="new"><i style="background:${o.color}"></i>New car colour: ${o.name}<button class="btn sm" data-p="${o.id}" style="margin-left:auto">Use it</button></div>`).join("")}<h3 style="margin-top:24px">What you heard</h3><div class="phr">${r.log.map((o,a)=>`<div><button data-say="${a}" aria-label="Listen again">${yi("ear")}</button><span>${Bn(o.text)}</span><small class="${o.first?"ok":"re"}">${o.first?"Got it":"Review"}</small></div>`).join("")}</div><details><summary>Words and phrases</summary><dl>${Dt.m.vocab.map(o=>`<dt>${Bn(o.w)}</dt><dd>${Bn(o.d)}</dd>`).join("")}</dl></details><p class="note">Next time you will get a different version, starting with the phrases you need to review.</p><div class="row end"><button class="btn" data-go="home">Home</button><button class="btn gold" data-go="again">Play another version</button></div>`,"[data-go=again]"),setTimeout(()=>{let o=ge(".xp i");o&&(o.style.width=s+"%")},60)}var qS={home:mf,start:()=>xi(),pause:gr,resume:Hm,settings:qh,garage:Wm,restart:()=>{Ka(),xi(df)},again:()=>xi(),wipe(){let r=ge("[data-go=wipe]");if(!r.dataset.sure){r.dataset.sure=1,r.textContent="Tap again to delete";return}me.xp=0,me.paint="azure",me.done={},me.recall={},me.last={},vi(),r.textContent="Deleted",bt.setPaint($n[0].color)},done(){if(vi(),qh.reload){location.reload();return}if(te==="pause"){te=gr.from,gr();return}Ka(),te==="home"&&mf()}};document.addEventListener("click",r=>{let t=r.target.closest("button");if(!t)return;let e=t.dataset;if(ze.start(),ii.unlock(),(e.go||e.m||e.a)&&ze.cue("click"),e.go)qS[e.go]();else if(e.m)WS(e.m);else if(e.a)pr[e.a](),ge("#view").focus({preventScroll:!0});else if(e.lv)os=e.lv,(me.level=me.level||{})[yn.id]=os,vi(),document.querySelectorAll("[data-lv]").forEach(n=>n.setAttribute("aria-pressed",n.dataset.lv===os));else if(e.k)Gm(+e.k);else if(e.h){let n=Dt.step,i=n.options[+e.h];ii.say("player",i.t)}else if(e.say){let n=Xh.log[+e.say];ii.say(n.who,n.text)}else if(e.p)me.paint=e.p,vi(),bt.setPaint($n.find(n=>n.id===e.p).color),te==="results"?(t.textContent="In use",t.disabled=!0):Wm();else if(e.set){let n=e.v;Ce[e.set]=e.set==="speed"?+n:n,vi(),(e.set==="view"||e.set==="quality")&&(qh.reload=!0,ge("#rl").textContent="The game reloads to change this when you press Done."),ja(),document.querySelectorAll(`[data-set=${e.set}]`).forEach(i=>i.setAttribute("aria-pressed",i.dataset.v===n))}else e.sw?(Ce[e.sw]=!Ce[e.sw],vi(),t.setAttribute("aria-checked",Ce[e.sw]),ja()):t.id==="skip"&&(ii.stop(),fr++,Te&&(Te.playing=!1,Te.show=!0),ze.hush(!1),xi.told=!0,bt.chase(!0),Za())});document.addEventListener("input",r=>{let t=r.target.dataset.r;t&&(Ce[t]=+r.target.value,vi(),ja())});function ja(){ii.vol=Ce.voice,ii.speed=Ce.speed,ze.volume(Ce.sfx),bt.reduced=Ce.reduced}var Is={},Yh={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",Space:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"},Oi={steer:0,gas:0,brk:0};addEventListener("keydown",r=>{if(r.ctrlKey||r.metaKey||r.altKey)return;let t=r.code,e=ge("#panel").classList.contains("on");if(te==="pause"&&(t==="Escape"||t==="KeyP"))return r.preventDefault(),Hm();if(e){t==="Escape"&&te==="home"&&Ka(),t==="Tab"&&XS(r);return}if(te==="home"||te==="load")return;let n=r.target.closest&&r.target.closest("button");if(Yh[t]&&!(n&&t==="Space")){Is[Yh[t]]=1,r.preventDefault();return}r.repeat||(t==="Escape"||t==="KeyP"?gr():te==="intro"&&t==="Enter"?ge("#skip").click():t==="KeyR"?pr.replay():t==="KeyT"?pr.text():t==="KeyH"?pr.help():t==="KeyC"?pr.back():t==="KeyM"?(Ce.sfx=Ce.sfx?0:.7,ja(),vi()):/^(Digit|Numpad)[1-4]$/.test(t)&&rs[+t.slice(-1)-1]!==void 0&&Gm(rs[+t.slice(-1)-1]))});function XS(r){let t=[...ge("#panel").querySelectorAll("button:not(:disabled),input,summary")],e=t.indexOf(document.activeElement);r.shiftKey&&e<=0?(r.preventDefault(),t[t.length-1].focus()):!r.shiftKey&&e===t.length-1&&(r.preventDefault(),t[0].focus())}addEventListener("keyup",r=>{Yh[r.code]&&(Is[Yh[r.code]]=0)});addEventListener("blur",()=>{for(let r in Is)Is[r]=0;Oi.gas=Oi.brk=Oi.steer=0});document.addEventListener("visibilitychange",()=>{document.hidden?(te==="play"&&gr(),ze.c&&ze.c.suspend&&ze.c.suspend()):ze.c&&ze.c.resume&&ze.c.resume()});{let r=ge("#wheel"),t=ge("#knob"),e=null,n=s=>{let o=r.getBoundingClientRect(),a=Math.max(-1,Math.min(1,(s.clientX-o.left-o.width/2)/(o.width/2-34)));Oi.steer=Math.abs(a)<.08?0:a,t.style.transform=`translateX(${a*(o.width/2-44)}px)`},i=s=>{s.pointerId===e&&(e=null,Oi.steer=0,t.style.transform="")};r.addEventListener("pointerdown",s=>{e=s.pointerId,r.setPointerCapture(e),n(s)}),r.addEventListener("pointermove",s=>{s.pointerId===e&&n(s)}),r.addEventListener("pointerup",i),r.addEventListener("pointercancel",i);for(let[s,o]of[["#gas","gas"],["#brk","brk"]]){let a=ge(s),l=()=>{Oi[o]=0,a.classList.remove("on")};a.addEventListener("pointerdown",c=>{c.preventDefault(),a.setPointerCapture(c.pointerId),Oi[o]=1,a.classList.add("on")}),a.addEventListener("pointerup",l),a.addEventListener("pointercancel",l),a.addEventListener("contextmenu",c=>c.preventDefault())}}function YS(){let r=ke.input;if(gf)return gf();if(Rs||te!=="play"){r.throttle=0,r.steer=0,r.brake=Math.abs(ke.state().speed)>.5?1:0;return}r.throttle=Is.up||Oi.gas?1:0,r.brake=Is.down||Oi.brk?1:0,r.steer=Math.max(-1,Math.min(1,(Is.left?1:0)-(Is.right?1:0)-Oi.steer))}var gf=null,$S=ge("#mini").getContext("2d"),ZS=new Xa(document.createElement("canvas")),uf=null;function KS(r){uf||(uf=ZS.draw0());let t=$S,e=356,n=3.3;t.setTransform(1,0,0,1,0,0),t.fillStyle="#86a06a",t.fillRect(0,0,e,e),t.translate(e/2,e/2),t.rotate(r.yaw-Math.PI),t.scale(n,n),t.translate(-r.x,-r.z),t.drawImage(uf,-160,-110,320,220),t.setTransform(1,0,0,1,e/2,e/2),t.fillStyle="#fff",t.strokeStyle="#0f2342",t.lineWidth=5,t.beginPath(),t.moveTo(0,-20),t.lineTo(14,16),t.lineTo(0,8),t.lineTo(-14,16),t.closePath(),t.stroke(),t.fill();let i=r.yaw-Math.PI,s=Math.sin(i)*148,o=-Math.cos(i)*148;t.font="700 30px Inter,Arial",t.textAlign="center",t.textBaseline="middle",t.strokeText("N",s,o),t.fillText("N",s,o)}function qm(r){if(YS(),te==="play"||te==="finish"||te==="intro"||te==="results"){ke.advance(r);for(let n of ke.events.splice(0))n.t==="hit"&&(ze.hit(n.v),bt.shake=Math.min(3,n.v*.2)),n.t==="land"&&(ze.hit(5+n.air*6),bt.shake=n.air*2.6,n.air>.7&&te==="play"&&Hh("Great jump!")),n.t==="lost"&&pr.back()}let e=ke.state();return te==="play"&&(Dt.update(r,e),ls.forEach((n,i)=>{let s=bt.stars[i];s.visible&&Math.hypot(n[0]-e.x,n[1]-e.z)<2.4&&Math.abs(un(n[0],n[1])+.6+n[2]*.8-e.y)<2.4&&(s.visible=!1,Dt.star(),ze.cue("star"),bt.burst(n[0],e.y+1.2,n[1],"#ffd27a",16),Hh("Gold star +3 XP"),Wh())})),te==="finish"&&mr&&performance.now()>mr&&Xh(),e}function Xm(r,t){bt.sync(r,ke,t,Dt),bt.frame(r,t),bt.mode==="orbit"&&te==="finish"&&(bt.orb.cx=t.x,bt.orb.cz=t.z),bt.render(),te==="play"&&ur%2===0&&(KS(t),ge("#kmh").textContent=Math.round(Math.abs(t.speed)*3.6))}function Ym(r){requestAnimationFrame(Ym);let t=(r-pf)/1e3||.016;if(pf=r,document.hidden)return;let e=Math.min(.1,t),n=qm(e);te==="pause"&&(ur++,ur%20)||(Xm(te==="pause"?0:e,n),ze.drive(n,ke.input,bt.slip,bt.now.rain,te==="play"||te==="intro"||te==="finish"),ur++,Ya=Ya*.95+t*50,Ce.quality==="auto"&&bt.r&&ur%90===0&&ur>180&&(Ya>30?hr++:Ya<22&&(hr=Math.max(0,hr-1)),hr>=2&&bt.scale>.6?(bt.setScale(bt.scale*.82),bt.render(),hr=0):hr>=3&&bt.sun.castShadow&&(bt.sun.castShadow=!1,hr=0)))}function jS(){let r=navigator.deviceMemory||4,t=navigator.hardwareConcurrency||4;return Gh?r<=3||t<=4?"low":"medium":t>=8&&r>=8?"high":"medium"}async function JS(){let r=(i,s)=>{ge("#loadb").style.width=i*100+"%",s&&(ge("#loadt").textContent=s)},t=ge("#view"),e=/2d/.test(location.hash)||Ce.view==="2d",n=(location.hash.match(/q=(low|medium|high)/)||[])[1]||(Ce.quality==="auto"?jS():Ce.quality);if(await new Promise(i=>setTimeout(i,30)),!e&&qa.supported())try{bt=new qa(t,n,r),await bt.build(),ff=bt.portraits(bi.characters),t.addEventListener("webglcontextlost",i=>{i.preventDefault(),Ce.view="2d",vi(),location.reload()})}catch(i){console.error(i),bt=null}if(!bt){let i=t;e||(i=t.cloneNode(),t.replaceWith(i)),bt=new Xa(i),await bt.build(),Ce.view="2d"}ja(),bt.setPaint($n.find(i=>i.id===me.paint).color),ke.place(Os.x,Os.z,Os.yaw),addEventListener("resize",()=>bt.resize()),mf(),ge("#load").classList.remove("on"),pf=performance.now(),xf||requestAnimationFrame(Ym),window.IFW={settle(i){let s=ke.state();for(let o=0;o<i;o++)bt.sync(.05,ke,s,Dt),bt.frame(.05,s)},get state(){return te},get run(){return Dt},get ms(){return Ya},get cur(){return Te},view:bt,drive:ke,S:me,stats:()=>bt.stats(),setPilot(i){gf=i},step(i,s=Hi){let o;for(let a=0;a<i;a++)o=qm(s);return bt.sync(s,ke,o,Dt),o},draw(i=.016){Xm(i,ke.state()),ur++},STEP:Hi}}JS();})();
