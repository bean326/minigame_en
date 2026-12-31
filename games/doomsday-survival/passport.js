import {finale} from './farewell.js'
import { round, txt, hit, wrap } from '../../shared/paint.js'
import { brush, icon } from './art.js'
import { endings, supplies, teams } from './journey.js'
import { achievements } from './memory.js'

const night='#102025'
const paper='#fae7be'
const amber='#ffba57'
const mint='#97dec0'
const ink='#26363b'
const muted='#a1b6b4'
const print='#b44e33'
const ids=Object.keys(endings)
const epilogues={
  camp:'First night at camp',island:'Island in the mist',ship:'Last ship out',
  guard:'A waving crowd',north:'Train rolling in',boat:'Raft at the dock',beacon:'Light before dawn',
}
// 票根用决定这一结局的旅途片段作为封面，避免每一格都只看见终点的灯塔。
const covers={
  camp:[5,.78], island:[7,.43], ship:[7,.62], lost:[2,.61],
  guard:[3,.4], north:[1,.51], boat:[4,.86], beacon:[6,.03],
}
const motifs={
  camp:'M-19 12L-3 -14L18 12ZM-3 -14L-4 12M-11 12L-4 1L3 12M-11 -15L-7 -20',
  island:'M-17 12Q0 3 17 12M-5 8Q2 -3 1 -11M-13 -4Q-12 -13 1 -10Q4 -20 14 -14Q6 -13 1 -10Q11 -13 14 -1M-14 16H13',
  ship:'M-18 4H17L10 13H-11ZM-3 4V-16L13 -2H-3M-7 -9L-15 -1H-7',
  lost:'M-16 -11H16V11H-16ZM-16 -10L0 3L16 -10M-16 10L-6 0M16 10L6 0',
  guard:'M0 -18L5 -6L18 -6L8 3L11 16L0 9L-11 16L-8 3L-18 -6L-5 -6Z',
  north:'M-11 8V-13Q0 -16 11 -13V8ZM-10 -9H10M-10 -2H10M-7 8L-13 15M7 8L13 15M-7 3H-5M5 3H7',
  boat:'M-15 2H13L16 0Q15 10 4 10H-8ZM-8 -14L9 1M8 -14L-9 1M-16 15Q-10 11 -6 15Q0 11 6 15Q10 11 16 15',
  beacon:'M-9 15L-5 -8H5L9 15ZM-7 -8V-14L0 -18L7 -14V-8ZM-11 -13L-17 -16M-11 -9L-17 -6M11 -13L17 -16M11 -9L17 -6M-5 2L5 -3',
}

function seal(c,id,x,y,r,color){
  const {o,l}=brush(c)
  c.save()
  c.translate(x,y)
  c.scale(r/29,r/29)
  c.rotate(-.16)
  o(0,0,28,28,null,color,2.6)
  c.setLineDash([1.1,3])
  o(0,0,23,23,null,color,1.6)
  c.setLineDash([])
  l(motifs[id],color,2.5)
  c.restore()
}

export function bookButton(c,book){
  const {l,b}=brush(c)
  c.save()
  c.translate(219,15)
  b(0,0,111,36,18,'#0c242acc','#cbe1cf7d')
  l('M14 12Q19 10 23 13Q27 10 32 12V25Q27 23 23 26Q19 23 14 25Z M23 13V26',paper,1.4)
  txt(c,'Log '+Object.keys(book.cards).length+'/'+ids.length,69,19,13,paper,700)
  c.restore()
}

export const albumHit=(x,y)=>hit(x,y,216,8,117,49)
const cell=i=>[16+i%2*184,171+Math.floor(i/2)*106,174,96]
const tab1=[17,108,175,45],tab2=[198,108,175,45]

export function openBook(){
  return {tab:0,selected:null,ticket:null}
}

export function touchBook(view,book,x,y){
  if(view.ticket){
    if(hit(x,y,29,91,332,198))return flip(view.ticket,x)
    if(hit(x,y,16,680,358,60))view.ticket=null
    return
  }
  if(hit(x,y,16,680,358,60))return 'close'
  if(hit(x,y,...tab1))view.tab=0
  if(hit(x,y,...tab2))view.tab=1
  if(!view.tab) {
    const id=ids.find((_,i)=>hit(x,y,...cell(i)))
    if(!id)return
    view.selected=id
    if(book.cards[id])view.ticket={card:book.cards[id],index:book.cards[id].day-1}
  }
}

export function flip(ticket,x){
  const n=ticket.card.day
  ticket.index=(ticket.index+(x<195?-1:1)+n)%n
}

export function drawBook(c,t,scenes,book,view,button,storage) {
  if(view.ticket){
    drawTicket(c,scenes,view.ticket,book,t+1)
    button('Back to log')
    return
  }
  const {b,l}=brush(c)
  const badges=achievements(book)
  const completed=badges.filter(([, ,count,goal])=>count===goal).length
  txt(c,'Northport log',18,42,28,paper,800,'left')
  if(view.paused)txt(c,'Packing timer paused',332,43,12,amber,600,'right')
  txt(c,'Finished '+book.runs+' runs    /    Best rescue count '+book.best+' ',19,82,14,muted,600,'left')
  const labels=['Tickets '+Object.keys(book.cards).length+'/'+ids.length, 'Medals '+completed+'/'+badges.length]
  for(const [i,rect] of [tab1,tab2].entries()){
    const active=i===view.tab
    b(...rect,11,active?amber:'#243d40')
    txt(c,labels[i],rect[0]+rect[2]/2,131,16,active?night:paper,800)
  }
  if(!view.tab){
    ids.forEach((id,i)=>{
      const ticket=book.cards[id]
      const [x,y,w,h]=cell(i)
      const accent=view.selected===id?amber:'#476364'
      b(x,y,w,h,10,ticket?paper:'#1b3236',ticket?'#e0ce9d':accent,1.4)
      if(ticket) {
        const [day,focus]=covers[id]
        const panel=ticket.trail[Math.min(day,ticket.day)-1].panel
        c.save()
        round(c,x+4,y+4,w-8,59,7,ink)
        c.clip()
        scenes.still(c,panel,x+4,y+4,w-8,59,focus)
        c.restore()
        b(x+113,y+9,49,20,9,'#132427c2')
        txt(c,ticket.rescued+' ',x+137,y+19,11,paper,700)
        seal(c,id,x+22,y+78,12,print)
      } else {
        seal(c,id,x+w/2,y+35,20,view.selected===id?amber:'#608586')
      }
      txt(c,endings[id].title,x+w/2+(ticket?7:0),y+79,14,ticket?ink:muted,700,'center',w-23)
      for(const offset of [0,w]){
        c.beginPath()
        c.arc(x+offset,y+64,4,0,Math.PI*2)
        c.fillStyle=night;c.fill()
      }
    })
    const hint=view.selected?endings[view.selected].hint:'Tap a ticket for a memory or a clue.'
    wrap(c,hint,195,620,350,21,14,amber,600,'center')
  } else {
    badges.forEach(([title,detail,has,goal,motif],i)=>{
      const y=169+i*77,done=has>=goal
      b(16,y,358,69,9,done?'#273e38':'#1c3135')
      seal(c,motif,51,y+33,23,done?amber:'#547375')
      txt(c,title,88,y+22,16,done?amber:paper,800,'left')
      txt(c,detail,88,y+47,13,muted,600,'left')
      txt(c,has+'/'+goal,352,y+26,14,done?mint:paper,700,'right')
      l(`M306 ${y+45}H352`,'#405453',4)
      if(has)l(`M306 ${y+45}h${46*has/goal}`,done?mint:amber,4)
    })
    txt(c,'Progress saves at the end of each run.',195,652,13,muted,500)
  }
  button('Back to game')
  txt(c,storage?'Each ticket keeps your best rescue count.':'Can\'t save here. Progress lasts this session.',195,765,12,muted,500)
}

// 称号只取决于这张票的实绩。收藏页重开时按同一份逐日记录复原。
export function dispatch(card){
  const steps=card.trail
  const route=steps.find(step=>step.passage)
  const solved=steps.filter(step=>step.solution)
  const charts=steps.filter(step=>step.cache==='found').length
  const signals=steps.filter(step=>step.field).length
  const combo=teams.find(team=>steps.some(step=>step.gear===team.id))
  const lowest=Math.min(...steps.map(step=>step.hp))
  let title=({camp:'Camp guard',ship:'Ship captain',guard:'Rescue chief',north:'Last aboard',island:'Island pioneer',boat:'Boatman',beacon:'Lightkeeper'})[card.id]
  if(card.id==='lost')title=card.rescued?'Last rescue':'Unfinished'
  else if(route)title='Navigator'
  else if(solved.length===2)title='Lifesaver'
  else if(signals===2)title='Light chaser'
  else if(lowest===1)title='Against all odds'
  const tools=solved.map(step=>step.solution==='parts'?'Spare':supplies[step.solution])
  const detail=route?'Secret route · '+route.event:tools.length===2&&tools[0]===tools[1]?tools[0]+' · Two fixes'
    :tools.length?'Used '+tools.join(', ')
    :combo?'Pair · '+combo.name:signals?'Answered '+signals+' signals':'Rescues '+card.rescued+' '
  return {title,detail,charts,lowest,solved:solved.length}
}

function timeline(c,ticket,report){
  const {b,o}=brush(c)
  const steps=ticket.card.trail
  txt(c,'Energy  ·  Low '+report.lowest,38,604,12,ink,700,'left')
  for(const v of [0,3,6])b(38,641-v*4,133,1,0,'#d8be94')
  const y=hp=>641-hp*4
  steps.forEach((step,i)=>{
    const x=41+i*21
    const color=step.hp<=2?print:'#2b7061'
    if(i){
      c.beginPath()
      c.moveTo(x-21,y(steps[i-1].hp))
      c.lineTo(x,y(step.hp))
      c.lineWidth=2
      c.strokeStyle=color
      c.stroke()
    }
    o(x,y(step.hp),3,3,color)
    if(ticket.index===i)o(x,y(step.hp),5.5,5.5,null,color,1.4)
  })
  b(186,604,1,36,0,'#c9b995')
  txt(c,report.detail,350,610,14,print,800,'right',194)
  txt(c,'Chart '+report.charts+'/2    ·    Fixes '+report.solved+' ',350,634,13,ink,700,'right')
}

// 每一张纪念票都能按天翻阅，展示那一刻真正选择的行动。
export function drawTicket(c,scenes,ticket,book,elapsed=1) {
  const {b,l,o}=brush(c)
  const card=ticket.card, id=card.id
  const entry=card.trail[ticket.index]
  const heading=ticket.fresh?'New ticket':ticket.earned?'Trip ticket':'Best ticket'
  const report=dispatch(card)
  txt(c,ticket.daily?ticket.daily+'  /  Daily':heading+'  /  '+report.title,18,36,17,paper,800,'left',ticket.earned?193:310)
  if(ticket.earned)bookButton(c,book)
  b(16,68,358,588,14,paper)
  for(let y=82;y<650;y+=12){
    o(16,y,2,2,night)
    o(374,y,2,2,night)
  }
  const x=30
  c.save()
  b(x,84,330,196,7,ink)
  c.clip()
  const last=ticket.index===card.day-1
  if(last)finale(c,scenes,id,x,84,elapsed,entry.panel)
  else scenes.still(c,entry.panel,x,84,330,196)
  const shade=c.createLinearGradient(0,184,0,281)
  shade.addColorStop(0,'#07151b00')
  shade.addColorStop(1,'#07151bf1')
  c.fillStyle=shade;c.fillRect(30,184,330,97)
  b(40,95,72,23,5,'#061619ae')
  txt(c,'Day '+(ticket.index+1),76,107,13,paper,800)
  b(224,95,126,23,5,'#061619ae')
  txt(c,'Energy '+entry.hp+'   /   Saved '+entry.rescued,287,107,12,paper,700,'center',117)
  if(entry.haul){
    b(97,130,196,24,12,'#092629db')
    txt(c,entry.cache==='found'?'Rope +1 · Chart +1':'Rope +1',195,143,13,mint,700)
  }else if(entry.cache){
    const found=entry.cache==='found'
    b(143,130,104,24,12,'#092629db')
    txt(c,found?'Chart +1':'Lock −1',195,143,13,found?mint:amber,700)
  }
  if(entry.field) {
    b(143,130,104,24,12,'#092629db')
    txt(c,'Saved +1',195,143,13,mint,700)
  }
  if(entry.hazard&&!last){
    const item=entry.solution==='parts'?'Spare':supplies[entry.solution]
    const result=item?item+' used':entry.loss?'Cost −'+entry.loss:'No penalty'
    b(102,130,186,24,12,'#092629db')
    txt(c,entry.hazard+'  ·  '+result,195,143,13,entry.loss?amber:mint,700)
  }
  if(entry.food!=null&&!last){
    b(122,95,92,23,5,'#061619ae')
    txt(c,entry.hungry?'Hunger −3':'Food '+entry.food+' / 2',168,107,12,entry.hungry?amber:paper,700)
  }
  const title=last&&!entry.passage?epilogues[id]||entry.event:entry.event
  txt(c,title,195,228,16,paper,800)
  txt(c,entry.action,195,254,14,'#f8eddc',600)
  if(card.day>1){
    for(const dir of [-1,1]){
      c.save()
      c.translate(195+dir*144,179)
      c.scale(dir,1)
      o(0,0,14,14,'#032129ab')
      l('M-2 -5L3 0L-2 5',paper,2)
      c.restore()
    }
  }
  c.restore()
  for(let i=0;i<card.day;i++) b(195+(i-(card.day-1)/2)*17-6,291,12,3,1,i===ticket.index?print:'#c6b99e')
  txt(c,endings[id].title,38,329,26,ink,900,'left',230)
  const lines=card.text.split('\n')
  lines.forEach((line,i)=>txt(c,line,38,375+i*21,14,'#455148',600,'left',312))
  const stamp=Math.min(1,elapsed/.38)
  c.save()
  c.globalAlpha=.3+.7*stamp
  seal(c,id,316,339,29+10*(1-stamp)**2,print)
  c.restore()
  c.save();c.setLineDash([4,5]);l('M29 435H361','#b1a587',1.5);c.restore()
  o(16,435,9,9,night)
  o(374,435,9,9,night)
  const stats=[['Survived ',card.day+(card.day===1?' day':' days')],['Saved',card.rescued+' '],['Energy ',card.hp+' / 6']]
  stats.forEach(([name,value],i)=>{
    const center=85+i*110
    txt(c,name,center,460,13,'#626954',600)
    txt(c,value,center,486,20,ink,800)
    if(i<2) b(center+55,454,1,41,0,'#c9b995')
  })
  b(33,509,324,79,9,'#ead5ab')
  card.bag.forEach((item,i)=>{
    icon(c,item,84+111*i,538,.81)
    txt(c,supplies[item],84+111*i,573,13,ink,700)
  })
  timeline(c,ticket,report)
  if(ticket.earned){
    const previous=ticket.previous,diff=previous?card.rescued-previous.rescued:0
    const compare=previous?'Last run: day '+previous.day+'    ·   '+(diff===0?'Same rescue count':'Now '+(diff>0?'+':'−')+' '+Math.abs(diff)+' '):''
    const line=compare||(ticket.earned.length?'New  ·  '+ticket.earned.slice(0,3).join(', '):'Same pack and start. Try a different choice.')
    const dailyLine=(ticket.todayBest==null?'Daily':'Best today:  '+ticket.todayBest+' ')+'  ·  Same kit. How many can you save?'
    txt(c,ticket.daily?dailyLine:line,195,763,12,mint,600)
  }
}
