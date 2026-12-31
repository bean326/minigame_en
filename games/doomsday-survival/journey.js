export const supplies = {
  light: 'Torch', can: 'Cans', axe: 'Axe', med: 'Medkit',
  power: 'Battery', rope: 'Rope', radio: 'Radio', water: 'Water',
  map: 'Map', keys: 'Keys', coat: 'Coat', dog: 'Dog',
}
export const items = Object.keys(supplies)
export const singleUse = ['water', 'med', 'can']
export const MAX_HP = 6

export function start(bag, random = Math.random) {
  const state = {
    bag:bag.slice(),used:[],day:1,hp:5,rescued:0,signal:false,
    weather:random()<.5?'cold':'hot', path:random()<.5?'roof':'tunnel',
    lights:[Math.floor(random()*3),Math.floor(random()*3)],
    locks:[.23+.54*random(),.23+.54*random()],charts:0,
    events:[Math.floor(random()*3),Math.floor(random()*3)],parts:0,
    outcome:null,ending:null,teamwork:null,trail:[],food:0,haul:false,secured:false,passedRaft:false,
  }
  prepareDay(state)
  return state
}

function prepareDay(s){
  const i=s.day===1||s.day===2?0:1
  s.distress=s.day===1||s.day===3?{target:s.lights[i],misses:[],result:''}:null
  s.cache=null
  if(s.day===2||s.day===4){
    const tools=s.day===2
      ? (s.weather==='cold'?['axe','coat']:['keys','water'])
      : (s.path==='roof'?['rope','map']:['light','power'])
    const tool=tools.find(id=>s.bag.includes(id)&&!spent(s,id))
    s.cache={tool,center:s.locks[i],radius:tool ? .18 : .105,time:0,phase:'ready'}
  }
  s.crisis=null
  if(s.day===5||s.day===6){
    const event=hazards[s.day][s.events[s.day-5]]
    s.crisis={...event,solution:null}
  }
  refreshScene(s)
}

// 两次突发事件在出发时抽定，所有损耗在选择前结算到选项预览中。
const hazards={
  5:[
    {name:'Camp blackout',tools:['light','power','keys'],cost:[0,3,1],detail:'Dark queue · No light for tents',result:'Lights on. Order returns to camp.'},
    {name:'Clinic shortage',tools:['med','water','can'],cost:[0,2,1],detail:'No beds · Low supplies',result:'The doctor finds food and beds.'},
    {name:'Leaky tent',tools:['rope','coat','axe'],cost:[0,0,2],detail:'A wet night outdoors',result:'The new canopy keeps out the rain.'},
  ],
  6:[
    {name:'Dense fog',tools:['radio','map','dog'],cost:[0,1,3],detail:'Long climb · Easy to get lost',result:'You find a sheltered shortcut.'},
    {name:'Loose ladder',tools:['rope','axe','keys'],cost:[0,2,2],detail:'Loose rungs · Falling debris',result:'The ladder holds. Everyone exhales.'},
    {name:'Cold snap',tools:['coat','power','light'],cost:[0,1,2],detail:'High winds · No heating',result:'The guard room is warm again.'},
  ],
}

const emergencies=[...hazards[5],...hazards[6]]
export const hazardNames=emergencies.map(event=>event.name)

export function readiness(bag){
  const last=bag[bag.length-1]
  const covered=emergencies.filter(event=>event.tools.some(id=>bag.includes(id)))
  return {
    count:covered.length,total:emergencies.length,
    item:last,uses:covered.filter(event=>event.tools.includes(last)).map(event=>event.name),
  }
}

function refreshScene(s){
  const equipped=s.crisis?.solution?s.scene.options[0].item:null
  const scene=encounter(s)
  s.scene=scene
  const has=ids=>ids.some(id=>s.bag.includes(id)&&!spent(s,id))
  function expose(i,loss,cause){
    const a=scene.options[i]
    if(loss>0)scene.options[i]={...a,hp:a.hp-loss,loss,cause}
  }
  if(s.day===2){
    const cold=s.weather==='cold'
    if(!has(cold?['coat','can','axe']:['water','med','keys'])){
      expose(2,1,cold?'No warm gear':'No cooling supplies')
      scene.options[2].result=cold?'You spend a sleepless night in the freezing guard room.':'The stifling basement gives you little rest.'
    }
  }
  if(s.day===4&&!s.guide){
    const bridge=s.path==='roof'
    if(!has(bridge?['rope','map','axe']:['light','power','dog'])){
      if(!scene.options[1].help)expose(1,1,bridge?'Rapids':'Blackout')
      expose(2,1,bridge?'Rapids':'Blackout')
    }
  }
  if(s.crisis&&!s.crisis.solution){
    for(const i of [1,2]){
      const aid=s.day===5&&scene.options[i].help?1:0
      expose(i,s.crisis.cost[i]-aid,s.crisis.name)
    }
  }
  if(s.day===7&&s.rescued<4&&!has(['axe','rope'])){
    expose(2,1,'Building cost')
  }
  scene.options=scene.options.map((option,i)=>provisions(s,option,i))
  if(equipped)chooseTool(s,equipped)
}

// 两夜各要一餐。已能登船、上车或进灯塔时，最后一餐由接应点提供。
function provisions(s,option,i){
  const shelter=s.day===7&&['ship','north','boat','beacon'].includes(option.exit)
  const need=s.day>=6&&!shelter
  const hunger=need&&!s.food?3:0
  let gained=s.day<=2&&i===1&&option.people?1:0
  if(s.day===5){
    if(i===2||option.team)gained=2
    else if(option.item==='axe'||option.help)gained=1
  }
  const food=Math.min(2-s.food,gained)-(need&&s.food?1:0)
  return {...option,food,hunger,shelter,hp:option.hp-hunger}
}

export function haulSurvivor(s){
  if(s.day!==4||s.haul||s.passedRaft||s.ending||s.outcome)return false
  s.secured=false
  s.haul=true
  s.rescued++
  s.food=Math.min(2,s.food+1)
  return true
}

export function stabilize(s,id){
  const h=s.crisis
  if(!h||h.solution||s.outcome||s.ending)return false
  if(id==='parts'){
    if(s.parts<=0)return false
    s.parts--
  }else{
    if(!h.tools.includes(id)||!s.bag.includes(id)||spent(s,id))return false
    if(!s.used.includes(id))s.used.push(id)
  }
  h.solution=id
  refreshScene(s)
  return true
}

// 只有主动开箱才承担失手风险。点击时用上一帧真实显示的位置判定。
export function needle(s){
  const speed=s.day===2 ? .72 : .93
  return 1-Math.abs(1-s.cache.time*speed%2)
}

export function tapCache(s){
  const box=s.cache
  if(!box||s.outcome||s.ending||s.hp<2)return
  if(box.phase==='ready'){
    box.phase='moving'
    return 'moving'
  }
  if(box.phase!=='moving')return
  const success=Math.abs(needle(s)-box.center)<=box.radius
  box.phase=success?'found':'miss'
  box.hp=success?Math.min(1,MAX_HP-s.hp):-1
  s.hp+=box.hp
  if(success){s.charts++;s.parts++}
  return box.phase
}

export function tapLight(s,index) {
  const field=s.distress
  if(!field||field.result||s.outcome||s.ending)return
  if(index===-1){
    field.result='skip'
    return 'skip'
  }
  if(!Number.isInteger(index)||index<0||index>2||field.misses.includes(index))return
  if(index===field.target){
    field.result='found'
    s.rescued++
    return 'found'
  }
  field.misses.push(index)
  if(field.misses.length===2)field.result='miss'
  return 'miss'
}

export function spent(s, item) {
  return singleUse.includes(item) && s.used.includes(item)
}

function choice(text, result, hp, people = 0, extra = {}) {
  return { text, result, hp, people, ...extra }
}
// 一局只带三件物资，六对搭档互不重叠。组合操作会改变后续的路线。
export const teams = [
  { id:'rail', pair:['keys','map'], day:1, name:'Freight train',
    action:choice('Drive to the freight yard', 'A rail line on the back of your map leads to three drivers. They can fix the northbound train.', 1, 3) },
  { id:'doctor', pair:['med','coat'], day:2, name:'Field medic',
    action:choice('Use your coat as a stretcher', 'You save two people. One is a doctor who offers to lead the search tomorrow.', 2, 2) },
  { id:'search', pair:['dog','light'], day:3, name:'Night patrol',
    action:choice('Light the way for your dog', 'Your dog finds a family of three and a guide. He traces a shortcut on your palm.', 0, 4) },
  { id:'ferry', pair:['axe','rope'], day:4, name:'Raft crew',
    action:choice('Cut timber and build a raft', 'Three people climb aboard. A boatwright says this raft could help if you miss the broadcast.', 0, 3) },
  { id:'stew', pair:['can','water'], day:5, name:'Late supper',
    action:choice('Make soup for strangers', 'Three sit down to eat. A radio operator knows a way up the tower.', 3, 3) },
  { id:'relay', pair:['radio','power'], day:6, name:'Harbor radio',
    action:choice('Power the radio and relay the call', 'You reach the lighthouse. Three people follow your signal. A boat still needs help.', 0, 3, {signal:true}) },
]

export function matchingTeam(bag) {
  return teams.find(team => team.pair.every(id => bag.includes(id)))
}

// 优先展示能发动的组合，也可在背包中换回单件操作。

function tool(s, options) {
  const team=teams.find(t => t.day===s.day && t.pair.every(id => s.bag.includes(id) && !spent(s,id)))
  const available = Object.keys(options).filter(id => s.bag.includes(id) && !spent(s, id))
  if(team) {
    available.unshift('team')
    options.team = { ...team.action, team }
  }
  const key = available[0] || Object.keys(options)[0]
  return { ...options[key], item: key, locked: !available.length, available, variants:options }
}

export function chooseTool(s, id) {
  if (s.outcome || s.ending) return
  const {available, variants} = s.scene.options[0]
  if (available?.includes(id)) s.scene.options[0] = provisions(s,{ ...variants[id],item:id,available,variants },0)
}

export function panel(s) {
  return [0,0,s.weather==='cold'?1:2,3,s.path==='roof'?4:5,6,7,8][s.day]
}

// 完整航图可以自行领航。发动过组合的同伴各自认识一条能补完残图的近路。
const passages={
  rail:['Rusty rails','The driver lines up your charts. An old track ends at a red flag by the outer harbor.','Pick up the rail crew','The last freight train brings four workers to the ship.',4],
  doctor:['White sails','The doctor spots a cross on your chart. A floating clinic has room for three more.','Escort patients to the ship','Three patients board. At last, you sit down.',3],
  search:['Sea breeze','Your dog picks up a scent at the cape on the chart. Someone waves behind the rocks.','Follow your dog across the inlet','Three follow your light aboard.',3],
  ferry:['Upstream','The boatwright reads the tides. Stones at low tide mark a channel out to sea.','Take the raft to the harbor','Four fishers board. You tie the raft to the stern.',4],
  stew:['Smoke at sea','The operator points to a buoy. A lost fishing crew hasn\'t eaten in two days.','Bring soup to the buoy','Three sailors share the last pot of soup.',3],
  relay:['Fog signals','A call sign matches the chart. The pilot reports a lifeboat behind the reef.','Follow the signal past the reef','All four in the lifeboat catch your rope.',4],
  chart:['Lost beacon','Together, the charts show a lightship. A horn sounds once long, twice short.','Find the lightship','You pick up the two elderly keepers.',2],
}

export function passage(s){
  if(s.charts&&s.teamwork)return s.teamwork
  if(s.charts===2)return 'chart'
}

// 旅途中救下的人会在后续地点提供另一种行动，不覆盖先前已解锁的组合路线。
function encounter(s) {
  const scene=baseEncounter(s)
  const route=passage(s)
  if(s.day===7&&route){
    const [title,text,action,result,people]=passages[route]
    scene.title=title
    scene.text=text
    scene.options[0]=choice(action,result,0,people,{help:true,passage:true,exit:'ship'})
    return scene
  }
  if(scene.options[1].help)return scene
  function reunion(day,name,title,text,action,result,hp,people,letter,signal=false){
    scene.title=title
    scene.text=text
    scene.options[1]=choice(action,result,hp,people,{help:true,signal,ally:name,met:day,letter})
  }
  if(s.day===3 && s.escort==='Mia'){
    reunion(1,'Mia','A secret knock','Mia, the girl from your truck, grabs your arm. She knows that tapping. It\'s her dad\'s code.',
      'Have Mia tap three short, one long','The same beat comes back. Mia finds her dad and two more passengers.',0,3,'Mia and Dad draw a house on your ticket.')
  } else if(s.day===4 && s.guide==='Joe'){
    reunion(2,'Joe','Side exit','Joe, once a night guard here, spots red handles above the rising water.',
      'Open the hatch with Joe','Joe finds a bolt under the third handle. Two passengers climb out.',0,2,'Joe gives you his old station badge.')
  } else if(s.day===4 && s.guide==='Lee'){
    reunion(2,'Lee','Hidden ferry','The bridge is gone. Lee, the rider you helped, spots a mooring. There\'s a delivery boat here.',
      'Row out with Lee','Two make it back. Lee shares his last ration from the dry box.',1,2,'Lee wants to join your next trip.')
  } else if(s.day===5 && s.escort==='Chen'){
    reunion(1,'Chen','Spare key','A crowd blocks the depot. Chen, the guard from the mall, points to the side door and takes out his keys.',
      'Open up and share food with Chen','The lock clicks. You feed two elders and save a ration for later.',2,2,'Chen gives you the old key.')
  } else if(s.day===6 && s.marked){
    reunion(3,'Lin','White arrow','The ladder snaps. A woman with an antenna says, “Your arrow on the train saved my daughter and me.”',
      'Set up the antenna with Lin','They found you thanks to your mark on day three. Through the static comes Beacon Three.',-1,2,'Lin\'s girl draws an arrow on your ticket.',true)
  }
  return scene
}

function baseEncounter(s) {
  const scene = (title, text, ...options) => ({ title, text, options })
  switch (s.day) {
    case 1:
      return scene('Roadblock', 'Leave the old town by dawn. Wrecks block the road. A light shines under the mall.', tool(s, {
        keys: choice('Start the pickup', 'It starts! You pick up two lost kids. Mia taps the glass, three short, one long.', 0, 2, {escort:'Mia'}),
        map: choice('Map a way around', 'An old rail line on your map leads to supplies.', 1),
        light: choice('Light up the underpass', 'You spot a gap. Chen, a guard with a ring of depot keys, sees your light.', 0, 1, {escort:'Chen'}),
      }), choice('Cross the mall with the guard', 'Chen helps you up and shares a ration. Depot keys jingle at his belt.', -2, 1, {escort:'Chen'}),
      choice('Climb the rail and go alone', 'You follow the overpass until the skyline opens up.', -1))
    case 2:
      return s.weather === 'cold'
        ? scene('Freezing platform', 'The windows are shattered. An old man shivers under a newspaper on a bench.', tool(s, {
          coat: choice('Wrap him in your coat', 'It\'s big enough for two. You ride out the coldest hours together.', 1, 1),
          can: choice('Share a hot meal', 'Hot soup gives you both strength.', 2, 1),
          axe: choice('Chop planks for a fire', 'The warmth draws another survivor.', 0, 2),
        }), choice('Carry him to shelter', 'He gives you his rations and falls asleep in a phone booth.', -1, 1),
        choice('Rest alone in the guard room', 'The lock clicks shut. When you wake, the bench is empty.', 1))
        : scene('High noon', 'At the gas station, an injured rider cries for help. Even the storeroom is heating up.', tool(s, {
          water: choice('Share your water', 'You both drink. The rider tells you about a shortcut.', 2, 1),
          med: choice('Bandage the rider', 'With his wounds dressed, the rider and a friend join you.', 1, 2),
          keys: choice('Search a car for shade', 'In the trunk you find a tarp and two bottles of water.', 1, 1),
        }), choice('Help him reach the trees', 'The shade revives him. He offers you a ration from his delivery bag.', -1, 1),
        choice('Cool off in the basement', 'When you wake, the pavement has cooled.', 1))
    case 3:
      return scene('Cries in the dark', 'Someone is banging on a train car. You can\'t tell which one. The ground shakes.', tool(s, {
        dog: choice('Let your dog lead', 'Straight to the last car! You free a family of three.', 0, 3),
        light: choice('Flash your light', 'Phones glow in two windows. You find two passengers.', 0, 2),
        med: choice('Take the medkit inside', 'Two passengers get help in time. They limp out together.', 0, 2),
      }), s.teamwork==='doctor'
        ? choice('Send in the doctor', 'The doctor puts a team together and saves three passengers.', 0, 3, { help:true })
        : choice('Search car by car', 'A door cuts your arm. Two people make it out alive.', -2, 2),
      choice('Mark the route and move on', 'You paint a white arrow toward camp. Two faint taps sound behind you.', 0, 0, {marked:true}))
    case 4:
      return s.path === 'roof'
        ? scene('Broken bridge', 'The river floods its banks. Two are stranded in a boat under half a bridge.', tool(s, {
          rope: choice('Throw a rope and pull', 'The line holds. You bring them in and cross together.', 0, 2),
          map: choice('Find the shallows upstream', 'The ford is still there. So is a dry supply crate.', 1),
          water: choice('Refill and head for the dam', 'A life ring by the dam helps you save a swimmer.', 1, 1),
        }), s.teamwork==='search'
          ? choice('Take the guide\'s shortcut', 'It leads to a ferry. The crew brings the last two ashore.', 1, 2, { help:true })
          : choice('Go around by the levee', 'Your shoes are soaked, but everyone gets across.', -1),
        choice('Go back and call for help', 'A boatman helps you rescue the pair.', -2, 2))
        : scene('Last subway', 'The tunnel lights go out one by one. Water covers the steps. Voices call from the train.', tool(s, {
          power: choice('Replace the batteries', 'A dry service path lights up. Two passengers follow you out.', 0, 2),
          dog: choice('Follow your dog out', 'Your dog smells salt on the wind and leads you and a passenger out.', 0, 1),
          coat: choice('Drag the injured out on your coat', 'Your thick coat makes a stretcher. You get them out in time.', 0, 1),
        }), s.teamwork==='search'
          ? choice('Open the hatch the guide marked', 'A dry passage! You lead a trapped passenger to safety.', 1, 2, { help:true })
          : choice('Force the doors and pull them out', 'You save two. The water is knee-deep by the time you leave.', -2, 2),
        choice('Escape along the service path', 'You feel your way up until you see daylight.', -1))
    case 5:
      return scene('Locked shelter', 'The depot lock is rusted shut. Food smells drift out of camp. The line barely moves.', tool(s, {
        axe: choice('Break the lock', 'A crate of rations saves two starving elders.', 3, 2),
        can: choice('Trade your cans', 'The night guard offers a bowl of soup and a bed.', 3),
        med: choice('Treat the wounded', 'The medics take you in. Supplies restore your energy.', 2, 2),
        water: choice('Cook rice with clean water', 'Steaming porridge lifts everyone\'s spirits.', 2, 1),
      }), s.teamwork==='rail'
        ? choice('Deliver supplies with the drivers', 'The people inside take the food. A driver hands you two tickets north.', 3, 1, { help:true, ticket:true })
        : choice('Wait for a bed', 'You get the last bed and a good night\'s sleep.', 2),
      choice('Pitch a tent for food', 'You settle two patients in. A nurse hands you two rations.', 0, 2))
    case 6:
      return scene('Silent tower', 'The last ship leaves at dawn. Nine docks, one ship. Only the radio can tell you where.', tool(s, {
        radio: choice('Tune to the emergency channel', '“Northport, Beacon Three.” You tell two passersby.', 0, 2, { signal: true }),
        power: choice('Power the receiver', 'Coordinates cut through the static. Beacon Three!', 0, 0, { signal: true }),
        rope: choice('Climb the tower with rope', 'You read the flags and find a stranded guard up top.', -1, 1, { signal: true }),
      }), s.teamwork==='stew'
        ? choice('Climb with the operator', 'A familiar voice guides you past a broken beam. It\'s last night\'s guest.', 0, 1, { help:true, signal:true })
        : choice('Climb without gear', 'You use your last strength to climb and read the beacon number.', -2, 0, { signal: true }),
      choice('Stay and rest', 'You save your strength. You\'ll need another way out.', 1))
    case 7:
      const route = s.teamwork==='relay'
        ? choice('Guide the last boat from the tower', 'You light the last beacon in Northport.', 0, 3, { help:true, exit:'beacon' })
        : s.ticket && !s.signal
          ? choice('Board the northbound train', 'Rails hum. A train rolls in from the wilds.', 0, 2, { help:true, exit:'north' })
          : s.teamwork==='ferry' && !s.signal
            ? choice('Ferry people on your raft', 'The final crossing ends safely.', 0, 4, { help:true, exit:'boat' })
            : null
      return scene('Last light', route
        ? { beacon:'One boat is lost in the mist. Board the ship or stay to guide them home.', north:'The ship has sailed. Two tickets in your pocket. One last train north.', boat:'The ferry is gone. The boatwright brings your raft from day four. People wave across the water.' }[route.exit]
        : s.signal
        ? 'Beacon Three shines. The ship waits offshore. Two people wave from the beach.'
        : 'You missed the call. An old sailboat bobs at the dock. Camp lights shine on the hill.',
      s.signal ? choice('Board with your group', 'You catch the last ship out.', 0, 0, { exit: 'ship' })
        : choice('Search the docks', 'You bring two survivors back to camp.', -2, 2, { exit: 'camp' }),
      route || (s.signal ? choice('Pick up the last two', 'The last two passengers board safely.', -2, 2, { exit: 'ship' })
        : choice('Fix the boat and sail away', 'The sail fills. A green island appears.', -1, 0, { exit: 'island' })),
      choice('Rebuild the hill camp', 'Smoke rises beside a torn tent.', 0, 0, { exit: 'camp' }))
  }
}

export const endings = {
  camp: {title:'Hilltop home', hint:'Stay on day seven. Save four or bring an axe or rope to build for free.'},
  island: {title:'Island dawn', hint:'Miss the call and fix the sailboat.'},
  ship: {title:'Homeward', hint:'Hear the call. Board with fewer than six.'},
  lost: {title:'Unsent letter', hint:'Reach zero energy.'},
  guard: {title:'Northport Guardians', hint:'Board with at least six survivors.'},
  north: {title:'Northbound', hint:'Map and keys. Haul freight. Skip the call.'},
  boat: {title:'Ferryman', hint:'Build a raft with axe and rope. Miss the call.'},
  beacon: {title:'Eternal flame', hint:'Power the radio with a battery. Guide the boat.'},
}

export function resolve(s, index) {
  if (s.outcome || s.ending) return
  const option = s.scene.options[index]
  if (!option || option.locked) return
  s.secured=false
  const before = s.hp
  s.hp = Math.max(0, Math.min(MAX_HP, s.hp + option.hp))
  for(const item of option.team?.pair || [option.item]) {
    if(item && !s.used.includes(item)) s.used.push(item)
  }
  if(s.hp)s.food+=option.food
  s.trail.push({panel:panel(s), action:option.text, event:s.scene.title, hp:s.hp,
    field:s.distress?.result==='found', cache:s.cache?.phase==='found'||s.cache?.phase==='miss'?s.cache.phase:null,
    hazard:s.crisis?.name,solution:s.crisis?.solution,loss:option.loss||0,
    food:s.food,hungry:!!option.hunger,haul:s.day===4&&s.haul,
    gear:option.team?.id||option.item||null,
    passage:!!option.passage, rescued:s.rescued+(s.hp ? option.people : 0)})
  if (s.hp === 0) {
    const cause='Day '+s.day+', '+(option.hunger?'no rations':option.cause||s.scene.title)
    const advice=option.hunger?'Pitch a tent at the shelter for two rations.'
      :option.loss&&s.crisis?'Save spares for camp and tower crises.'
      :s.day===7&&index===2?'Save four or bring an axe or rope to build.':'Watch energy costs. Open crates to recover.'
    s.ending = { id:'lost', title: 'Unsent letter', text: 'I tucked this letter in my pack.\n'+cause+'. No energy left.\n'+advice, tip:advice }
    return
  }
  s.rescued += option.people
  if (option.signal) s.signal = true
  if (option.escort) s.escort=option.escort
  if (option.marked) s.marked=true
  if (option.letter) s.letter=option.letter
  // 选择照顾第二天的伤者，原本随机的第四天路线改为跟随向导。
  if (s.day===2 && option.people) {
    s.guide=s.weather==='cold'?'Joe':'Lee'
    s.path=s.weather==='cold'?'tunnel':'roof'
  }
  if (option.team) s.teamwork=option.team.id
  if (option.ticket) s.ticket=true
  if (option.exit) {
    const hero = option.exit === 'ship' && s.rescued >= 6
    const id=hero?'guard':option.exit
    const title=endings[id].title
    const tip = hero ? 'Six or more survivors aboard! Secret ending found.'
      : option.exit === 'ship' ? 'Try boarding with six survivors.' : s.signal ? 'You heard the call. Try boarding next time.' : 'Catch the rescue call on day six to find the ship.'
    const endingLine = { guard:'The crowd gives you a hand-carved medal.', beacon:'Thanks echo over the radio in the mist.', north:'Three familiar smiles reflect in the train window.', boat:'They name the boat Northport.' }
    const memory=s.letter?'\n'+s.letter:''
    s.ending = { id, title, text: option.result+'\n'+(endingLine[id]||'A new chapter begins beyond Northport.')+memory,
      tip:option.help?'The same pair can lead somewhere new.':tip }
    return
  }
  const routeHint=s.day===2&&s.guide ? s.path==='tunnel'?'Joe knows the way to the subway.':'Lee knows the way to the bridge.' : ''
  const crisis=s.crisis
  let result=option.result+(routeHint?' '+routeHint:'')
  if(crisis&&option.loss){
    result=option.help?option.result:s.day===5
      ? index===1?'You wait all night for a bed. One opens at dawn.':'Two patients have a tent. You\'re exhausted.'
      : index===1?option.result:'You spend the night below the tower and miss the call.'
    result+=' ('+crisis.name+', energy −'+option.loss+')'
  }
  s.outcome = { ...option, result, hp:s.hp-before }
}
export function advance(s) {
  if (!s.outcome) return
  s.day++
  s.outcome = null
  prepareDay(s)
}
