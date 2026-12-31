import {saves} from '../../shared/platform.js'
import {dailyTrip,dailyBest} from './daily.js'
import { txt, hit } from '../../shared/paint.js'
import { reading } from '../../shared/scene.js'
import { icon, brush } from './art.js'
import { createScenes, moments } from './scenes.js'
import { loadBook, saveBook, record } from './memory.js'
import { bookButton, albumHit, drawBook, drawTicket, flip, openBook, touchBook } from './passport.js'
import {onWater,raftAt,pullLine,skipRaft,drawRaft} from './flood.js'
import { lightAt, drawLights } from './rescue.js'
import { matches, crisisAt, drawCrisis } from './crisis.js'
import { cacheAt, drawSalvage } from './salvage.js'
import { items, supplies, readiness, start, stabilize, haulSurvivor, tapCache, tapLight, MAX_HP, resolve, advance, spent, chooseTool, teams, matchingTeam, panel } from './journey.js'

const bg = '#102025'
const paper = '#fff0cb'
const amber = '#ffb24c'
const mint = '#97dec0'
const dim = '#a7bcb6'
const rust = '#ff8966'
const grid = i => [16 + (i%4)*91.5, 222 + Math.floor(i/4)*103, 83.5, 95]
const slot = i => [16 + i*122, 575, 114, 76]
const option = i => [16, 437 + i*74, 358, 65]
const launch = [16, 680, 358, 60]
const repack = [16, 680, 145, 60]
const retry = [171, 680, 203, 60]
const more = [16, 589, 358, 61]
const pad = n => String(n).padStart(2,'0')
const change = n => (n > 0 ? '+' : '') + n

function stripes(c,x,y,n,color) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < n; i++) {
    c.moveTo(x,y)
    c.lineTo(x+5,y)
    c.lineTo(x,y+10)
    c.lineTo(x-5,y+10)
    c.closePath()
    x+=8
  }
  c.fill()
}
function monitor(c,x,y,time) {
  const {o,l} = brush(c)
  c.save()
  c.translate(x,y)
  o(0,0,7,7,null,time<=5?rust:amber,1.6)
  l('M0 -4V0L3 2 M-2 -10H2',time<=5?rust:amber,1.6)
  txt(c,pad(time)+' s',17,0,14,time<=5?rust:paper,800,'left')
  c.restore()
}
function mainButton(c,rect,label,active=true) {
  const [x,y,w,h] = rect
  const {b,l} = brush(c)
  b(x,y+4,w,h,11,active?'#9c5626':'#07151a')
  const fill=c.createLinearGradient(x,y,x,y+h)
  fill.addColorStop(0,active?'#ffcd69':'#375054')
  fill.addColorStop(1,active?'#ffa743':'#2d4144')
  b(x,y,w,h,11,fill,active?'#ffdc86':'#4a6061',1.2)
  if(w<170){
    txt(c,label,x+w/2,y+h/2+1,17,active?'#212626':'#c6d3c9',800)
    return
  }
  stripes(c,x+(w<250?16:21),y+h/2-5,w<250?2:3,active?'#bc7228':'#608078')
  txt(c,label,x+w/2,y+h/2+1,18,active?'#212626':'#c6d3c9',800)
  c.save()
  c.translate(x+w-(w<250?22:34),y+h/2)
  l('M-6 -6L0 0L-6 6M2 -6L8 0L2 6',active?'#583d21':'#779387',2.5)
  c.restore()
}

const dailyButton=[231,73,139,56]
function drawSelection(c,t,bag,seconds,drag,warning,book,scenes,arrival,daily) {
  scenes.landscape(c,t,null,bag.includes('dog'))
  bookButton(c,book)
  const combo=matchingTeam(bag)
  const {b,l} = brush(c)
  stripes(c,24,27,3,amber)
  txt(c,'NORTHPORT  /  EVAC',56,33,13,paper,700,'left')
  c.save()
  c.shadowColor='#071619b5'
  c.shadowBlur=8
  txt(c,'Last Escape',18,80,33,paper,900,'left',203)
  txt(c,'Take only three',20,123,25,amber,900,'left',204)
  c.restore()
  b(...dailyButton,10,daily?'#153c39f2':'#102326dc',daily?mint:amber,1.4)
  txt(c,daily?'Free pick':'Daily pack',301,91,15,daily?mint:amber,750)
  txt(c,daily?daily.label+'  ·  Packed':'Rescue race',301,113,12,paper,550)
  txt(c,daily?(daily.best===null?'Same three supplies. Who can rescue more?':'Daily best  ·  Saved '+daily.best+'. Can you top that?'):book.best>=10?'Survive day 7 and beat '+book.best+' rescues.':'Survive day 7. Try to save 10 people.',22,161,14,'#e1e8d9',600,'left')

  txt(c,'Supplies',17,200,17,paper,800,'left')
  txt(c,daily?'Same day, same start':'Tap or drag into your pack',106,201,12,dim,500,'left')
  if(daily)txt(c,'Locked',350,201,14,amber,700,'right')
  else monitor(c,308,202,Math.ceil(seconds))
  for (let i=0; i<items.length; i++) {
    const id = items[i], selected = bag.includes(id)
    const [x,y,w,h] = grid(i)
    const buddy=!selected && bag.length<3 && teams.some(team=>team.pair.includes(id) && team.pair.some(key=>bag.includes(key)))
    const combined=combo?.pair.includes(id)
    const fill=c.createLinearGradient(x,y,x,y+h)
    fill.addColorStop(0,selected?'#4e4631':'#31474a')
    fill.addColorStop(1,selected?'#423421':'#1c2e33')
    b(x,y+2,w,h,8,'#0a171a')
    b(x,y,w,h,8,fill,buddy||combined?mint:selected?amber:'#475d5c',selected||buddy?2:1)
    l(`M${x+10} ${y+2}h${w-20}`,selected?'#ffd07a':'#58706a',1)
    txt(c,pad(i+1),x+12,y+11,10,selected?amber:'#86a099',700)
    icon(c,id,x+w/2,y+40,drag?.id===id ? .88 : selected ? .95 : 1.03)
    if(buddy){
      b(x+w-22,y+4,18,16,4,mint)
      txt(c,'+',x+w-13,y+13,11,bg,800)
    }
    txt(c,supplies[id],x+w/2,y+79,14,selected?amber:paper,700)
    if(selected) {
      c.save()
      c.translate(x+w-12,y+12)
      b(-8,-8,16,16,5,combined?mint:amber)
      l('M-4 0L-1 3L4 -3',bg,2)
      c.restore()
    }
  }
  txt(c,'Go bag',17,553,17,paper,800,'left')
  txt(c,bag.length+' / 3',102,554,15,amber,800,'left')
  const tip=daily&&!combo?'Switch back to your pack above':combo?'Day '+combo.day+' · '+combo.name+' · Chart bonus':bag.length>0&&bag.length<3?'Pair supplies marked + for special actions':'Tap a packed item to remove it'
  txt(c,tip,373,554,12,combo?mint:dim,combo?800:500,'right',240)
  for(let i=0; i<3;i++){
    const [x,y,w,h] = slot(i)
    const over = drag?.moving && hit(drag.x,drag.y,x,y,w,h)
    const id = bag[i]
    c.save()
    if(!id) c.setLineDash([4,4])
    b(x,y,w,h,8,over?'#50432b':id?'#203939':'#0c1c20',over?amber:id?'#6f9881':'#446258',1.5)
    c.restore()
    if (id) {
      const incoming=arrival?.id===id && arrival.time<.24
      if(!incoming)icon(c,id,x+w/2,y+28,.76)
      txt(c,supplies[id],x+w/2,y+60,13,mint,700)
      c.save()
      c.translate(x+w-13,y+13)
      l(daily?'M-5 0L-2 3L4 -4':'M-3 -3L3 3M-3 3L3 -3',daily?mint:dim,1.5)
      c.restore()
    } else {
      txt(c,'+',x+w/2,y+26,26,'#547977',600)
      txt(c,'Empty '+pad(i+1),x+w/2,y+55,12,'#78948b',500)
    }
  }
  if(bag.length){
    const ready=readiness(bag)
    txt(c,'Covers '+ready.count+'/'+ready.total+' crises',18,666,12,mint,700,'left')
    txt(c,supplies[ready.item]+' · '+ready.uses.join(', '),371,666,12,dim,600,'right',235)
  }
  mainButton(c,launch,daily?'Start daily run':bag.length===3?'Set out':'Pick '+ (3-bag.length)+' more',bag.length===3)
  txt(c,warning || (daily?'Survive day 7 to record your daily score':seconds<30||bag.length?'When time runs out, the pack fills automatically':'Your first pick starts the clock'),195,762,12,warning?rust:dim,600)
  if(arrival && arrival.time<.24 && bag.includes(arrival.id)){
    const [x,y,w]=slot(bag.indexOf(arrival.id))
    const u=1-(1-arrival.time/.24)**3
    const bounce=Math.sin(Math.PI*u)
    icon(c,arrival.id,arrival.x+(x+w/2-arrival.x)*u,arrival.y+(y+28-arrival.y)*u-38*bounce,.92-.16*u+.15*bounce)
  }
  if(drag?.moving) {
    c.save()
    c.shadowBlur=10
    c.shadowColor='#070f15b0'
    b(drag.x-36,drag.y-81,72,67,10,'#22383a',amber,2)
    icon(c,drag.id,drag.x,drag.y-48,1.05)
    c.restore()
  }
}

function status(c,s) {
  const {b,p} = brush(c)
  b(16,226,358,57,9,'#182d30','#4e6560',1)
  p('M36 251C27 244 23 257 36 264C49 257 45 244 36 251Z',rust)
  for(let i=0;i<MAX_HP;i++) b(51+i*10,249,7,12,1,i<s.hp?rust:'#425353')
  txt(c,s.hp+'/'+MAX_HP,131,256,13,paper,700)
  b(153,241,1,27,0,'#3b5654')
  txt(c,'Saved',168,256,13,dim,600,'left')
  txt(c,s.rescued>=10?s.rescued+' ':s.rescued+'/10',241,256,14,s.rescued>=10?amber:mint,700,'right')
  b(254,241,1,27,0,'#3b5654')
  txt(c,'Food',266,256,13,dim,600,'left')
  for(let i=0;i<2;i++){
    b(302+i*17,247,13,17,3,i<s.food?'#c08536':'#243c40',i<s.food?'#ffd887':'#607375')
    b(303+i*17,251,11,7,1,i<s.food?'#ffdc8e':'#3d5456')
  }
  txt(c,s.food+'/2',352,256,12,s.food?amber:dim,700)
}

function drawChoice(c,s,i) {
  const a=s.scene.options[i]
  const [x,y,w,h]=option(i)
  const {b,l}=brush(c)
  const active=a.item&&!a.locked
  const special=a.team||a.help
  const accent=a.locked?'#849594':special?mint:active?amber:paper
  b(x,y,w,h,9,a.locked?'#1b2a2e':active?'#433d2c':'#243a3d',a.locked?'#2e4142':active?'#b1874e':'#425b5b',1.2)
  if(special)b(x,y,w,h,9,'#214139','#77cba4',1.5)
  if(a.passage){
    icon(c,'map',x+34,y+31,.83)
  } else if(a.team) {
    icon(c,a.team.pair[0],x+24,y+24,.62)
    icon(c,a.team.pair[1],x+43,y+41,.63)
  } else if(a.help) {
    b(x+15,y+17,37,31,7,mint)
    txt(c,a.ally||'Echo',x+33,y+33,13,bg,800)
  } else if(a.item){
    c.save()
    if(a.locked) c.globalAlpha=.49
    icon(c,a.item,x+34,y+31,.78)
    c.restore()
  }else{
    b(x+16,y+15,35,35,7,'#182c2e')
    txt(c,pad(i+1),x+33,y+33,15,dim,800)
  }
  const needed = a.item ? (spent(s,a.item)?'Used: ':'Need ')+supplies[a.item] : ''
  const delta=Math.min(MAX_HP-s.hp,a.hp)
  const hp = delta===0 ? 'No change' : 'Energy '+change(delta)
  const cost=a.loss?(s.day===2?a.cause:'incl. '+a.cause+' −'+a.loss):null
  const provision=a.food>0?'Food +'+a.food:a.shelter&&!s.food?'Meal':null
  const extra=a.signal?'Radio link':s.day===2&&a.people?'Guide':null
  const effect=[hp,a.people?'Saved +'+a.people:null,provision,extra,cost].filter(Boolean).join(' · ')
  const risk=[a.hunger?'Hunger −3':null,cost].filter(Boolean).join(' · ')
  const label=a.locked?needed:a.hp+s.hp<=0?'Fatal'+(risk?' · '+risk:''):effect
  txt(c,a.text,x+66,y+22,15,accent,800,'left',w-104)
  txt(c,label,x+66,y+45,12,a.locked?'#94a7a4':a.hp+s.hp<=0||cost?rust:active?'#f0c788':dim,500,'left',w-100)
  c.save()
  c.translate(x+w-22, y+32)
  if(a.locked) {
    l('M-4 -2V-5Q-4 -12 0 -12Q4 -12 4 -5V-2',accent,1.5)
    b(-7,-3,14,11,2,accent)
    b(-1,0,2,5,1,bg)
  } else l('M-2 -5L3 0L-2 5',accent,2)
  c.restore()
}

function drawJourney(c,t,s,scenes,transition,drag) {
  const { b }=brush(c)
  scenes.landscape(c,t,s,s.bag.includes('dog'),transition)
  c.save()
  c.shadowColor='#06191e99'
  c.shadowBlur=6
  stripes(c,25,28,3,amber)
  txt(c,s.daily?s.daily+'  /  Daily':s.previous?'Replay  /  Last saved '+s.previous.rescued+' ':'NORTHPORT  /  LOG',56,34,13,paper,700,'left')
  txt(c,'Day '+s.day,18,87,36,paper,900,'left')
  for(let i=0;i<7;i++) b(20+i*19,115,15,4,1,i<s.day?amber:'#17303391')
  txt(c,moments[panel(s)],18,135,12,'#f7f0d8',600,'left')
  c.restore()
  drawLights(c,s,transition)
  drawSalvage(c,s,transition)
  if(onWater(s))drawRaft(c,s,transition,drag)
  drawCrisis(c,s,drag,transition)
  status(c,s)
  if(s.outcome && transition<1.3) {
    const a=s.outcome
    c.save()
    const progress=transition/1.3
    c.globalAlpha=Math.min(1,4*progress,4*(1-progress))
    const y=203-Math.sin(progress*Math.PI*.5)*20
    if(a.hp) {
      b(91,y,76,25,9,'#0b171ae3')
      txt(c,'Energy '+change(a.hp),129,y+13,14,a.hp>0?mint:rust,800)
    }
    if(a.people){
      b(175,y,89,25,9,'#0b171ae3')
      txt(c,'Saved '+change(a.people),219,y+13,14,mint,800)
    }
    c.restore()
  }
  txt(c,s.scene.title,19,320,25,paper,800,'left',221)
  const combo=s.scene.options[0].variants?.team
  const friend=s.scene.options[1]
  if(s.scene.options[0].passage){
    b(254,303,119,30,15,'#493c2d')
    txt(c,'Secret route',313,319,13,amber,800)
  }else if(friend.ally){
    b(247,303,126,30,15,'#24493f')
    txt(c,friend.met===3?'Arrow · Lin':'Day '+friend.met+' · '+friend.ally,310,319,13,mint,700)
  }else if(combo) {
    b(254,303,119,30,15,'#24493f')
    txt(c,'Pair · '+combo.team.name,313,319,13,mint,700,'center',108)
  }
  reading(c,s.scene.text,20,361,350,16,24,'#d3e0d6')
  if (s.outcome){
    const a=s.outcome
    b(16,437,358,129,10,'#1c3234','#51746a')
    txt(c,a.ally?a.ally+' helps':a.team?'Combo':a.help?'Echoes':'Day log',33,461,14,mint,700,'left')
    const summary=['Energy '+change(a.hp),a.people?'Saved +'+a.people:null,a.signal?'Online':a.food>0?'Food +'+a.food:null].filter(Boolean).join('   ')
    txt(c,summary,355,461,14,a.hp<0?rust:amber,700,'right',218)
    reading(c,a.result,33,502,322,15,23,paper,600)
    mainButton(c,more,'Day '+(s.day+1))
  } else {
    for(let i=0;i<3;i++) drawChoice(c,s,i)
  }
  const hunger=s.day>=6&&!s.outcome&&s.food===0
  const ration=s.day<6?(s.food===2?'Food for both nights':s.day===5?'Need '+(2-s.food)+' food · Hunger −3 on days 6 and 7':'Days 6 and 7 cost 1 food each. Hunger −3.')
    :s.outcome?(s.outcome.hunger?'Includes hunger penalty of −3':'Used 1 food. Left:  '+s.food+' ')
    :s.day===7?(s.signal?'Radio online · ':'')+(hunger?'Hunger −3 unless a meal is included':'Ship and shelter feed you. Outside costs 1 food.')
    :hunger?'All costs include −3 for hunger':'Used 1 food. You\'ll need another tomorrow.'
  txt(c,ration,195,665,12,hunger?rust:dim,600)
  b(16,679,358,1,0,'#324849')
  const equipped=s.scene.options[0]
  const switchable=!s.outcome && equipped.available?.length>1
  if(switchable && combo){
    const paired=equipped.item==='team'
    b(10,689,46,72,9,paired?'#214139':'#284045',mint)
    txt(c,'Pair',33,712,14,mint,700)
    txt(c,paired?'Packed':'Swap',33,736,12,paper,600)
  } else {
    txt(c,switchable?'Tap':'Pack',18,switchable?709:719,14,paper,700,'left')
    if(switchable) txt(c,'Swap',18,732,14,amber,700,'left')
  }
  s.bag.forEach((id,i)=>{
    c.save()
    const used=spent(s,id)
    const x=107+103*i
    const canDrag=matches(s,id)
    const paired=equipped.team?.pair.includes(id)
    if(!s.outcome && paired)b(x-45,687,90,79,8,'#214139',mint,1.4)
    else if(switchable && equipped.available.includes(id)) {
      const on=id===equipped.item
      b(x-45,687,90,79,8,on?'#433d2c':'#1c3335',on?amber:mint,1.2)
    }
    if(canDrag){
      b(x-45,687,90,79,8,'#255a492a',mint,1.2)
      b(x+19,690,23,18,5,mint)
      txt(c,'Drag',x+30,700,12,bg,800)
    }
    if(used)c.globalAlpha=.55
    icon(c,id,x,715,.76)
    txt(c,supplies[id]+(used?' · Used':''),x,750,12,dim,600)
    c.restore()
  })
  if(drag?.moving&&drag.from==='kit'){
    b(drag.x-33,drag.y-75,66,63,10,'#203c3ce6',mint,2)
    icon(c,drag.id,drag.x,drag.y-43,1)
  }
}

export function createGame({ctx:c,sfx}) {
  const scenes=createScenes()
  const book=loadBook()
  let archive=null, ticket=null, storage=saves.available!==false, arrival=null, transition=0
  let bag=[], trip=null, drag=null, seconds=30, counting=false
  let draws=[],daily=null
  let warning='', warnTime=0
  function warn(text) {
    warning=text
    warnTime=1.4
    sfx('bad')
  }
  function depart(replay=false) {
    drag=null
    counting=false
    const previous=replay?{rescued:trip.rescued,day:trip.day}:null
    if(!replay)draws=daily?daily.draws.slice():[]
    // 重放出发时的抽取结果。救助向导等后续操作依然可以改变实际路线。
    let cursor=0
    trip=start(bag,()=>{
      if(cursor===draws.length)draws.push(Math.random())
      return draws[cursor++]
    })
    trip.previous=previous
    if(daily)trip.daily=daily.label
    ticket=null
    transition=0
    sfx('zip')
  }
  function draw(t,dt,wall=dt) {
    if(counting && !archive) {
      const previous=Math.ceil(seconds)
      seconds=Math.max(0,seconds-wall)
      if(seconds===0) {
        const rest=items.filter(id=>!bag.includes(id))
        while(bag.length<3) bag.push(rest.splice(Math.floor(Math.random()*rest.length),1)[0])
        depart()
      } else if (seconds<=5 && previous!==Math.ceil(seconds)) sfx('tick')
    }
    if(arrival)arrival.time+=wall
    if(trip?.cache?.phase==='moving'&&!trip.outcome)trip.cache.time+=wall
    transition+=wall
    warnTime-=wall
    c.fillStyle=bg
    c.fillRect(0,0,390,780)
    c.lineJoin='round'
    c.lineCap='round'
    if(archive)drawBook(c,t,scenes,book,archive,label=>mainButton(c,launch,label),storage)
    else if(ticket) {
      drawTicket(c,scenes,ticket,book,transition)
      mainButton(c,repack,'Repack')
      mainButton(c,retry,'Replay run')
    }
    else if(trip) drawJourney(c,t,trip,scenes,transition,drag)
    else drawSelection(c,t,bag,seconds,drag,warnTime>0?warning:'',book,scenes,arrival,daily)
  }

  function useChoice(index) {
    if(trip.scene.options[index].locked) {sfx('bad'); return}
    resolve(trip,index)
    transition=0
    if(trip.ending) {
      ticket=record(book,trip)
      ticket.previous=trip.previous
      if(daily){
        if(trip.hp>0)daily.best=dailyBest(daily.day,trip.rescued)
        ticket.daily=daily.label
        ticket.todayBest=daily.best
      }
      ticket.index=trip.day-1
      storage=saveBook(book)
      sfx(trip.hp===0?'bad':ticket.fresh?'perfect':'good')
      return
    }
    const result=trip.outcome
    sfx(result.item==='dog'||result.team?.id==='search'?'dog':result.team?'perfect':result.signal?'radio':result.help?'good':'tap')
  }
  function restart() {
    daily=null
    bag=[]
    trip=null
    ticket=null
    arrival=null
    seconds=30
    warnTime=0
    sfx('tap')
  }
  function defuse(id){
    if(stabilize(trip,id)){
      transition=0
      sfx(id==='dog'?'dog':'perfect')
    }
  }
  function actionAt(x,y) {
    if(archive)return {run:()=>{
      if(touchBook(archive,book,x,y)==='close')archive=null
      sfx('paper')
    }}
    if((!trip||ticket)&&albumHit(x,y)) return {run:()=>{archive=openBook();archive.paused=counting;sfx('paper')}}
    if(!trip){
      if(hit(x,y,...dailyButton))return {run:()=>{
        if(daily){
          bag=daily.previous;counting=daily.counting;daily=null
        }else{
          const plan=dailyTrip()
          daily={...plan,previous:bag,counting,best:dailyBest(plan.day)}
          bag=plan.bag.slice();counting=false
        }
        arrival=null;warnTime=0;sfx('paper')
      }}
      if(daily)return {run:hit(x,y,...launch)?depart:()=>warn('Daily kit locked. Tap Free pick to change.')}
      const i=items.findIndex((_,i)=>hit(x,y,...grid(i)))
      if(i>=0) return {id:items[i],from:'grid'}
      const j=bag.findIndex((_,j)=>hit(x,y,...slot(j)))
      if(j>=0) return {id:bag[j],from:'bag'}
      if(hit(x,y,...launch))return {run:bag.length===3?depart:()=>warn('Choose three supplies first')}
    }else if(trip.ending){
      if(hit(x,y,29,84,332,198))return {run:()=>{flip(ticket,x);sfx('paper')}}
      if(hit(x,y,...repack))return {run:restart}
      if(hit(x,y,...retry))return {run:()=>depart(true)}
    }else if(trip.outcome) {
      if(hit(x,y,...more))return {run:()=>{
        advance(trip)
        transition=0
        const sound=['swish','wind','wind','knock','wave','drip','swish','radio','wave'][panel(trip)]
        sfx(sound)
      }}
    }else{
      if(onWater(trip)){
        const key=raftAt(trip,x,y,transition)
        if(key==='pass')return {run:()=>{skipRaft(trip);sfx('tap')}}
        if(key==='line')return {from:'line',hooked:trip.secured}
      }else if(cacheAt(trip,x,y))return {run:()=>{
        const result=tapCache(trip)
        sfx(result==='found'?'perfect':result==='miss'?'crack':'tick')
      }}
      const lamp=lightAt(trip,x,y)
      if(lamp!==undefined)return {run:()=>{
        const result=tapLight(trip,lamp)
        if(result)sfx(result==='found'?'good':result==='miss'?'bad':'tap')
      }}
      const solution=crisisAt(trip,x,y)
      if(solution)return {run:()=>defuse(solution)}
      const kit=trip.bag.find((id,k)=>matches(trip,id)&&hit(x,y,62+103*k,687,90,79))
      if(kit)return {id:kit,from:'kit'}
      const tools=trip.scene.options[0].available
      if(tools?.length>1) {
        if(tools.includes('team')&&hit(x,y,8,684,49,82)) return {run:()=>{chooseTool(trip,'team');sfx('tap')}}
        const picked=trip.bag.find((id,k)=>tools.includes(id)&&hit(x,y,62+103*k,687,90,79))
        if(picked)return {run:()=>{chooseTool(trip,picked);sfx('tap')}}
      }
      const i=trip.scene.options.findIndex((_,i)=>hit(x,y,...option(i)))
      if(i>=0) return {run:()=>useChoice(i)}
    }
    return null
  }
  function pointer(type,x,y){
    if(type==='cancel'){drag=null;return}
    if(type==='down'){
      const a=actionAt(x,y)
      drag=a?{...a,x,y,x0:x,y0:y}:null
      return
    }
    if(!drag)return
    if(drag.from==='line'){
      const state=pullLine(trip,drag,type,x,y,transition)
      if(state==='hook')sfx('tick')
      if(state==='hold')sfx('good')
      if(state==='home'){
        trip.fullPack=trip.food===2
        if(haulSurvivor(trip))sfx('perfect')
        transition=0
        drag=null
        return
      }
      if(type==='up')drag=null
      return
    }
    drag.x=x
    drag.y=y
    if(Math.hypot(x-drag.x0,y-drag.y0)>10) drag.moving=true
    if(type!=='up')return
    const {moving,id,from,run}=drag
    drag=null
    if(run){if(!moving)run();return}
    if(from==='kit'){
      if(moving&&hit(x,y,0,57,390,167))defuse(id)
      else if(!moving){
        chooseTool(trip,id)
        sfx('tap')
      }
      return
    }
    const j=bag.indexOf(id)
    const overBag=hit(x,y,12,540,366,126)
    if(moving && (from==='grid'&&!overBag || from==='bag'&&overBag))return
    if(j>=0) {
      if(moving && from==='grid')return
      bag.splice(j,1)
      sfx('tap')
    }else{
      const replace=moving && bag.length===3 ? bag.findIndex((_,i)=>hit(x,y,...slot(i))) : -1
      if(replace>=0)bag[replace]=id
      else if (bag.length<3)bag.push(id)
      else {warn('Pack full. Drag onto an item to replace it.');return}
      arrival={id,x,y,time:0}
      counting=true
      sfx(id==='dog'?'dog':matchingTeam(bag)?.pair.includes(id)?'good':'pop')
    }
    warnTime=0
  }
  return {draw,pointer,ready:scenes.ready,
    get playing(){return !archive},
    get finished(){return !!ticket}
  }
}
