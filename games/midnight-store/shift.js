const arrivals=[
  ['Courier','“It\'s pouring. Can I get a hot drink?”','He shows his badge. A soaked order slips out of his coat.','He leaves with hot coffee and waves from the corner.'],
  ['Lady in red','“I need an umbrella. Mine broke.”','She checks her watch. “I have to be back by two.”','She pays and vanishes into the rain.'],
  ['Man in a suit','“Excuse me… what\'s today\'s date?”','He holds up a blank calendar, waiting.','You say nothing. The pages flip to the end. He fades.'],
  ['New clerk','“My shift now. Hand me the keys.”','“Don\'t you remember?” His badge bears your name.','The bolt clicks. He looks at his identical key.'],
  ['Cat lady','“He\'s soaked. Can I buy a towel?”','“If they\'re missing on camera, turn off the light. Read the glass.”','The cat nuzzles your hand, eyes fixed on the glass.'],
  ['Man in a hat','“I just need to get out of the rain.”','His brim hides his face. The rain sounds like it\'s inside.','He lifts his hat, face dripping, and thanks you.'],
  ['Backpacker','“Last bus canceled. Have a charger?”','She sends a map. An empty lot where the store should be.','Her phone lights up. Relieved, she calls a cab.'],
  ['Electrician','“You called? I\'ll check the wiring.”','She shows a work order. “Timer\'s on your right.”','She tightens the tube by the door. The buzzing stops.'],
  ['Photographer','“Do me a favor. What\'s your name?”','He aims. In the viewfinder, someone stands behind you.','You keep quiet. A blank print falls from his coat.'],
  ['Night nurse','“I\'m looking for a missing patient.”','She shows her ID. “If they vanish on camera, try lights out.”','She calls the hospital and leaves two bandages.'],
  ['Clown','“Show\'s over. Can I get change?”','The red balloon bears the address of a park demolished last year.','Two sweets. One for you, one inside his mask.'],
  ['Watchmaker','“My watch stopped. Any batteries?”','The back of the watch shows the store\'s opening date.','A fresh battery. One tick. He whispers his thanks.'],
  ['Girl with bear','“Seen this bear? He came last night.”','A note on its chest has what looks like a phone number.','She sews on a button. A tiny print fades from the glass.'],
  ['Night guard','“Checked the whole block. Just you left.”','He holds up his keys. Every one has the same address.','He waits, then disappears down the alley.']
]
const pickupRule='Match return names and pickup codes. Lock if different. Check camera too.'
const drinks=[
  ['Peach Fizz','Peach Soda','#fc9992','#872e46'],
  ['Lime Soda','Plum Soda','#c1ed83','#215541'],
  ['Salt Coffee','Salt Cocoa','#eebd78','#683c22'],
  ['Jasmine Black','Jasmine Green','#ace6e3','#23566b']
]
// 后续的退货人也可能是监控中的异常来客。商品是真的，来客却未必。
function returnsFor(visits,night,random){
  const extra=night<2?visits.find(v=>[5,6,9,12].includes(v.id)):null
  let index=Math.floor(random()*drinks.length)
  for(const v of extra?[visits[0],extra]:[visits[0]]){
    const [label,other,tint,ink]=drinks[index]
    const match=random()<.5||v.rule===0
    v.goods={label,scan:match?label:other,tint,ink,read:false}
    if(!match)v.expected='lock'
    v.quote=v===visits[0]?['“Wrong drink. Can I return it unopened?”','“Bought one too many on the job. Refund?”','“Trade this drink for a watch battery?”'][night]:'“Bought this today. Can I return it?”'
    v.talk=night===2?'He presses his watch to the glass. The hands stop at this minute.':'“Scan it. We met last night, remember?”'
    index=(index+1+Math.floor(random()*3))%drinks.length
  }
}
const times=['01:31','01:54','02:08','02:36','03:21','04:03','04:58']
export const nights=[
  {name:'At the door',clue:'Reflection',message:'KEEP ME OUT',tip:'Lights out for a guest missing on camera.',cast:[0,1,2,3,4,5,6],
    rules:['Lock if the camera shows no guest.','From 02:00, lock out anyone in red.','Stay silent if asked the date.','You work alone. Refuse replacements.',pickupRule]},
  {name:'Blackout',clue:'Old film',message:'A FLASH',tip:'Lights out for the photographer.',cast:[7,8,9,10,11,12,13],
    rules:['Lock if the camera shows someone else.','Before 03:00, lock out balloons.','Stay silent if asked your name.','Lock out the guard with keys.',pickupRule]},
  {name:'Rewind',clue:'Dawn call',message:'PICK UP',tip:'Lights out to find the frozen time.',cast:[11,2,3,7,4,9,12],
    rules:['Lock if the camera clock is slow.','Ask first. Lock out bear seekers.','Stay silent if asked the date.','Refuse anyone taking over your shift.',pickupRule]}
]
export const rules=nights[0].rules
export const endings=[
  [
    ['Missing clerk','A hiring sign appears. On camera, you\'re still behind the till.'],
    ['Before it stops','You keep the job. Wet footprints follow you home.'],
    ['All safe','Sun warms the till. No mistakes. Yet something hides in the glass.'],
    ['The eighth guest','At dawn the extra reflection walks out. You ended its endless night shift.']
  ],[
    ['Blown bulb','Power returns. A second brightly lit store glows inside the tubes.'],
    ['No name','You throw the photo away. Tomorrow it\'s on your badge.'],
    ['Power restored','At six the sign lights up. A single undeveloped negative lies on the till.'],
    ['Frozen night','The film develops in the dark. A clerk from ten years ago points to a stopped watch.']
  ],[
    ['Endless night','The clock rewinds to 01:31. The watchmaker knocks again.'],
    ['A minute late','Sunrise. Only the watch in your pocket trails the city by one minute.'],
    ['Last shift','You lock up on time. The phone stays silent.'],
    ['See you tomorrow','Your voice from ten years ago says, “Last night.” The calendar turns. The rain stops.']
  ]
]
export function makeShift(random=Math.random,night=0){
  const [first,...order]=nights[night].cast
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
  }
  order.unshift(first)
  const pair=[[5,6],[9,12],[7,9]][night]
  const anomaly=pair[random()<.5?0:1]
  const lostBear=random()<.5?4:12
  // 取件人不兼任其他异常或隐藏线索角色，避免两条规则相互矛盾。
  const collector=night===0?4:night===1?11:anomaly===7?9:7
  const code=String(1000+Math.floor(random()*9000))
  const digit=Math.floor(random()*4)
  const offset=1+Math.floor(random()*9)
  const reply=random()<.5?code:code.slice(0,digit)+(Number(code[digit])+offset)%10+code.slice(digit+1)
  const visits=order.map((id,index)=>{
    let [name,quote,talk,after]=arrivals[id]
    const invisible=night===0&&id===anomaly
    let rule
    if(night===0)rule=invisible?0:id===1&&index>=2?1:id===2?2:id===3?3:4
    if(night===1)rule=id===anomaly?0:id===10&&index<4?1:id===8?2:id===13?3:4
    if(night===1&&id===9)talk='She shows her ID. “On camera, someone kept following me.”'
    if(night===1&&id===12)quote='“Bear\'s soaked. Any towels?”'
    if(night===2){
      if(id===9)talk='She shows her watch. “My ward clock is a minute slow too.”'
      rule=id===anomaly?0:id===lostBear?1:id===2?2:id===3?3:4
      if(id===4||id===12){
        quote='“I lost something important. Can I look?”'
        talk=rule===1?'“My bear. You heard him laugh too, right?”':'“My house keys. I left them by the till.”'
        after='She thanks you and pockets the keys from lost property.'
      }
    }
    const evidence=[invisible,id===8,id===11][night]
    const expected=['lock','lock','silence','lock','open'][rule]
    const cameraId=invisible?14:night===1&&rule===0?5:id
    const clockError=night===2&&rule===0
    const visit={id,name,quote,talk,after,time:times[index],invisible,rule,expected,cameraId,clockError,evidence}
    if(id===collector){
      visit.slip={code,reply}
      visit.expected=reply===code?'open':'lock'
      visit.quote=['“I\'m here for a box I left today.”','“Someone sent me a watch. Is it here?”','“An envelope from the last shift, please.”'][night]
      visit.talk='“My code is '+reply.split('').join(' ')+'. Right?”'
    }
    return visit
  })
  returnsFor(visits,night,random)
  return {night,visits,index:0,faults:0,revealed:false,perfect:0,stage:'play',inspected:0}
}
export function resolve(shift,action){
  if(shift.stage!=='play')return
  const v=shift.visits[shift.index],n=shift.night
  if(v.goods&&!v.goods.read)return
  const ok=action===v.expected
  v.decision={action,ok}
  if(!ok)shift.faults++
  else shift.perfect++
  shift.stage='feedback'
  if(v.goods&&v.rule!==0){
    const {label,scan}=v.goods
    const same=label===scan
    const right=same?'A refund prints. The guest takes the change and walks into the rain.':'The lock clicks. Letters peel off the can and spell your name.'
    const wrong=same?'It was a store drink. The guest leaves the receipt under a wiper.':'The door opens. Nobody there. The can rolls to your feet.'
    return {ok,story:ok?right:wrong,why:'Label “'+label+'”, scan “'+scan+'”. '+(same?'Names and camera match. Open.':'Names differ. Lock.'),last:shift.index+1===shift.visits.length||shift.faults>=2}
  }
  if(v.slip){
    const {code,reply}=v.slip
    const same=code===reply
    const right=same?['The box opens. The kitten curls up in its bed.','The watch starts ticking as it leaves the counter.','Morning shift handwriting on the seal. Delivered.'][n]:'The guest repeats the code through the locked door. In your voice.'
    const wrong=same?'The real recipient leaves. A sigh comes from the locker.':'The locker is empty. Extra footsteps sound behind you.'
    return {ok,story:ok?right:wrong,why:'Stub '+code+', guest said '+reply+'. '+(same?'Codes match. Open.':'Codes differ. Lock.'),last:shift.index+1===shift.visits.length||shift.faults>=2}
  }
  const refuse=[
    ['The door rattles. Still only rain on camera.','The umbrella scratches a red line across the glass.','He stares at an identical key in his hand.'],
    ['A face fills the lens. Good thing you locked up.','The balloon pops. An old ticket flutters down.','The guard tries every key. None fit.'],
    ['The clocks align. You won back a little time.','A box giggles. You leave it shut.','He offers his key. His hand passes through the glass.']
  ][n]
  const success=({0:refuse[0],1:refuse[1],3:refuse[2]})[v.rule]||v.after
  const fail=['The thing on camera crosses the counter and stands behind you.','You open up. Your reflection stays outside with the guest.','The till repeats your words over and over.',n===1?'The guard locks you in. None of your keys fit.':'Someone in your uniform takes your seat.','An ordinary customer who needed help.'][v.rule]
  const why=(v.goods?'Names match. Camera wrong. ':'')+nights[n].rules[v.rule]
  return {ok,story:ok?success:fail,why,last:shift.index+1===shift.visits.length||shift.faults>=2}
}
export function advance(shift){
  if(shift.stage!=='feedback')return
  if(shift.faults>=2||shift.index+1>=shift.visits.length){
    shift.stage='end'
    const rank=shift.faults>=2?0:shift.faults?1:shift.revealed?3:2
    shift.result=rank
    return endings[shift.night][rank]
  }
  shift.index++
  shift.stage='play'
}

// 相邻电闸通过一对滑片互锁，每次一并翻转，保证初始状态可还原。
export function repair(board,i){
  return board^(1<<i)^(1<<((i+1)%4))
}
export function outage(index,night){
  return night===0||index!==night+1?null:night===1?repair(15,2):repair(repair(15,1),2)
}
