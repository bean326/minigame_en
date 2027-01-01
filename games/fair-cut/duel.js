import {round,txt,compact} from '../../shared/paint.js'
import {ink,dot,path,shine} from './bakery.js'
import {gradient,paw,pet} from './kitchen.js'
import {blade} from './effects.js'
import {ticketNumber} from '../../shared/invite.js'

const team=['#d4373a','#08786f']
const names=['P1 Cat','P2 Dog']
const gold='#ffe189'
const pct=n=>n.toFixed(2)+'%'
export const exitBox=[33,687,116,53]
export const padTheme={
  bg:'#fff9e9',panel:'#fff0c8',ink,muted:'#905937',accent:'#12725d',
  onAccent:'#fffdf2',stroke:'#dea568',danger:'#ba3023'
}

// 同机一人一刀，固定同一份食物和朝向。再战时换题并交换先手。
const dishes=[0,2,9,1,6,8,3,12,10,13,4,5,11]

// 题号只包含固定菜式和百分数的百分位。交错排列，避免直接把误差写在交接页。
const dishSlots=14, precision=10001, offset=4389
export function duelNumber(match) {
  const first=match.shots[1-match.player]
  const units=Math.round(first.difference*100)
  return ticketNumber(((units+offset)%precision)*dishSlots+match.dish,7)
}

export function invitedDuel(source,value) {
  const dish=value%dishSlots
  if(!Number.isInteger(value)||value<0||value>=dishSlots*precision||!dishes.includes(dish))return null
  const difference=((Math.floor(value/dishSlots)+precision-offset)%precision)/100
  return {
    ...beginDuel(source.level,source.angle),dish,player:1,invite:value,
    shots:[{difference},null]
  }
}

export function beginDuel(level,angle) {
  const start=Math.max(0,dishes.indexOf(level))
  const match={level,angle,start,score:[0,0],round:0}
  nextDuel(match)
  return match
}

export function nextDuel(match) {
  match.player=match.round%2
  match.dish=dishes[(match.start+match.round)%dishes.length]
  match.round++
  match.shots=[null,null]
  match.winner=null
}

export function submitCut(match,edges,scores) {
  const id=match.player
  if(match.shots[id])return
  const difference=Number(Math.abs(scores[0]-scores[1]).toFixed(2))
  match.shots[id]={edges,scores,difference}
  if(!match.shots[1-id]) {
    match.player=1-id
    return 'handoff'
  }
  const [left,right]=match.shots
  match.winner=left.difference===right.difference?-1:left.difference<right.difference?0:1
  if(match.winner!==-1)match.score[match.winner]++
  return 'reveal'
}

export function duelTitle(match) {
  if(match.invite!=null) {
    if(match.winner===null)return 'Code Duel'
    return match.winner<0?'It\'s a tie!':match.winner?'You win!':'Host wins!'
  }
  if(match.winner===null)return 'Duel'
  return match.winner<0?'It\'s a tie!':names[match.winner]+' wins!'
}

function crossedKnives(c,x,y,size) {
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  for(const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    blade(c,15,-15,-0.79,1)
    c.restore()
  }
  shine(c,0,-13,6,gold)
  c.restore()
}

// 交接时两只宠物保持中性，不显示分量、切痕和第一位的表情反馈。
export function duelPets(c,match,t,gaze) {
  const settled=match.winner!==null
  for(let i=0;i<2;i++) {
    const x=i?295:95
    const active=!settled && match.player===i
    const mood=settled ? (match.winner===i?2:match.winner<0?1:-1) : 0
    pet(c,i?'dog':'cat',x,t,mood,Math.max(-1,Math.min(1,((gaze??195)-x)/100)),1,active&&gaze!=null)
    const y=active?235+2*Math.sin(t*4):236
    round(c,x-52,y-14,104,28,14,team[i],active?'#fff092':'#fffbe7',active?3:1.8)
    txt(c,match.invite!=null?(i?'You':'Host'):names[i],x,y,15,'#fff',800)
    if(active) {
      c.save()
      c.translate(i?225:165,182+Math.sin(t*5)*2)
      c.scale(i?1:-1,1)
      path(c,'M-2 -9 L11 0 L-2 9 Z',team[i],'#fffde9',2)
      c.restore()
    }
  }
  crossedKnives(c,195,168,.88)
  round(c,160,190,70,24,12,'#fff7da','#ac7948',1.4)
  txt(c,match.score[0],177,202,16,team[0],900)
  txt(c,'∶',195,201,16,ink,800)
  txt(c,match.score[1],213,202,16,team[1],900)
}

export function sealed(c,t,match) {
  c.save()
  c.translate(195,391)
  c.scale(.87,.87)
  dot(c,0,83,91,'#99562e26',11)
  c.translate(0,4*Math.sin(t*2.6))
  c.rotate(-.082)
  round(c,-97,-63,194,134,13,'#c1824f','#744023',3)
  round(c,-97,-68,194,134,13,gradient(c,0,-68,0,64,'#ffeb9a','#ffbb56'),'#744023',2.6)
  path(c,'M-94 55 L-18 -10 Q0 -24 18 -10 L94 55 Q94 64 83 64 H-83 Q-95 64 -94 55',
    gradient(c,0,0,0,60,'#fff3ad','#ffd475'),'#e4a54d',2)
  path(c,'M-96 -53 Q-96 -67 -84 -67 H84 Q96 -67 96 -53 L12 9 Q0 17 -12 9 Z',
    gradient(c,0,-67,0,15,'#fff7c4','#ffdf80'),'#b9783a',2.3)
  dot(c,0,7,29,'#9e3724')
  dot(c,0,3,29,'#e4513a')
  dot(c,0,3,23,'#b02f24')
  dot(c,0,5,21,'#ed6246')
  paw(c,0,4,14,'#ffe7a0')
  shine(c,-82,-71,10+Math.sin(t*4)*3,'#fff')
  shine(c,94,34,8,'#fff9db')
  c.restore()
  txt(c,'First cut sealed',195,482,17,ink,800)
  round(c,98,500,194,39,15,'#fff2c8','#cc8e46',1.6)
  txt(c,'Code',134,520,16,ink,700)
  txt(c,duelNumber(match),compact(c)?224:216,520,25,team[1],900)
}

function segment(c,a,b,color,width) {
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
}

// 两条刀线保留真实位置。重合时让较细的虚线叠在实线上，号码向两端分开。
export function revealLines(c,match,age) {
  const markers=[]
  for(let id=0;id<2;id++) {
    const shot=match.shots[id]
    if(!shot.edges)continue
    const ends=[]
    for(const [a,b] of shot.edges) {
      ends.push(a,b)
      if(id===0) {
        segment(c,a,b,'#fff9dc',11)
        segment(c,a,b,team[0],8)
      } else {
        segment(c,a,b,'#fff9dc',5.7)
        c.setLineDash([9,4])
        segment(c,a,b,team[1],4.1)
        c.setLineDash([])
      }
      const f=Math.min(1,age*2.2)
      if(f<1)shine(c,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,14,'#fff')
    }
    ends.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
    const marker=id===0?ends[0]:ends[ends.length-1]
    const overlap=id===1 && markers[0] && Math.hypot(markers[0][0]-marker[0],markers[0][1]-marker[1])<30
    markers[id]=overlap?ends[0]:marker
  }
  markers.forEach(([x,y],id)=>{
    dot(c,x,y,13,'#fffce7')
    dot(c,x,y,11,team[id])
    txt(c,match.invite!=null?'You':id+1,x,y,15,'#fff',900)
  })
}

export function duelPanel(c,match,scene,model,detail,warn) {
  if(scene==='reveal') {
    round(c,194,618,2,53,1,'#e5bd8b')
    for(let i=0;i<2;i++) {
      const x=i?274:116, shot=match.shots[i]
      const who=match.invite!=null?(i?'Your':'Host'):'P'+(i+1)
      const width=compact(c)?148:360
      txt(c,who+' off '+pct(shot.difference),x,629,16,team[i],900,'center',width)
      txt(c,shot.scores?shot.scores.map(pct).join(' / '):'Score only',x,658,14,ink,700,'center',width)
    }
    return
  }
  const who=names[match.player]
  if(scene==='handoff') {
    txt(c,'Pass to '+who,195,628,22,team[match.player],900)
    txt(c,compact(c)?'Use this code on another device':'Friends can enter the code on another device',195,660,15,ink,600)
    return
  }
  const hint=model.berries?'Tap for a diagonal cut or drag. Avoid berries.':
    model.kind==='bar'?'Green filling weighs double. Tap or drag.':
    model.kind==='egg'?'Yolks weigh double. Tap or drag.':'Tap to cut across or drag. Closest split wins.'
  txt(c,match.invite!=null?'Your turn':'Up next: '+who,195,628,22,team[match.player],900)
  const short=model.berries?'Avoid berries. Cut diagonally.':model.kind==='bar'?'Green filling weighs double':model.kind==='egg'?'Yolks weigh double':'Tap or drag. Closest split wins.'
  txt(c,detail||(compact(c)?short:hint),195,660,15,warn?team[0]:ink,600,'center',compact(c)?317:360)
  if(!match.shots[1-match.player])return
  paw(c,173,713,9,team[match.player])
  txt(c,match.invite!=null?'Score only':compact(c)?'One cut each':'Pass and play · One cut each',268,713,15,ink,700,'center',157)
}
