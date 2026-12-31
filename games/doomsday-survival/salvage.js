import {onWater} from './flood.js'
import {txt,hit} from '../../shared/paint.js'
import {brush} from './art.js'
import {MAX_HP,needle,passage,supplies} from './journey.js'

const dark='#0a1c21', gold='#ffc574', mint='#96eaca', paper='#fff0cd', rust='#ff9871'

export function cacheAt(s,x,y){
  if(!s.cache||s.outcome||s.ending||s.hp<2)return false
  if(s.cache.phase!=='ready'&&s.cache.phase!=='moving')return false
  return hit(x,y,16,178,358,44)||hit(x,y,159,59,213,119)
}

function caseArt(c,time){
  const {p,b,o,l}=brush(c)
  const glow=.5+.5*Math.cos(time*4.2)
  c.save()
  c.translate(268,119-3*glow)
  const light=c.createRadialGradient(0,0,4,0,0,62)
  light.addColorStop(0,'rgba(255,221,131,'+(.65+.33*glow)+')')
  light.addColorStop(1,'rgba(255,194,74,0)')
  o(0,0,62,62,light)
  o(0,23,46,9,'#050c18a2')
  c.rotate(-.06)
  p('M-32 -8L-25 -20H27L33 -8V21H-32Z','#f2a454',dark,3)
  b(-31,-6,63,28,3,'#526963',dark,2)
  b(-30,-5,60,5,1,'#899889')
  l('M-27 6H27M-27 14H27','#394741',2)
  for(const x of [-24,17]){
    b(x,-12,7,34,1,gold,dark,1.8)
    o(x+3.5,17,1,1,dark)
  }
  b(-10,-7,20,22,4,'#cf633a',dark,1.8)
  l('M0 -2V10M-6 4H6',paper,3.6)
  l('M-39 -12V-25H-25M26 -25H40V-12M-39 15V28H-26M26 28H40V15',paper,2)
  c.restore()
}

function gauge(c,s){
  const box=s.cache
  const {b,l,p}=brush(c)
  const locked=box.phase==='moving'
  const accent=locked?gold:box.phase==='found'?mint:rust
  b(157,66,217,106,12,'#0b1d23ed',locked?'#948260':accent,1)
  txt(c,locked?'Tap when the needle hits gold':box.phase==='found'?'Unlocked':'Lock jammed',265,87,15,paper,800,'center',187)
  b(172,109,187,17,5,'#425254')
  b(172+(box.center-box.radius)*187,109,box.radius*374,17,4,locked?gold:accent)
  for(let i=1;i<20;i++)b(172+187*i/20,109,1,i%5?4:8,0,'#15232369')
  const x=172+needle(s)*187
  c.save()
  c.translate(x,109)
  l('M0 -1V21',dark,6)
  l('M0 -1V21',paper,2.6)
  p('M-6 -8H6L0 0Z',paper)
  c.restore()
  const hint=box.tool?supplies[box.tool]+' · Wider zone':'Moving needle · One chance'
  const result=box.hp>0?'Energy, chart and spare +1':box.hp===0?'Energy full · Chart and spare +1':'Missed  ·  Energy −1'
  txt(c,locked?hint:result,265,150,13,locked&&box.tool?mint:accent,700,'center',186)
}

export function drawSalvage(c,s,time){
  const {b,l}=brush(c)
  const route=passage(s)
  if(s.charts){
    b(209,16,118,33,16,'#092329e6',route?mint:'#917c58')
    l('M221 27L227 25L233 28L239 26V38L233 40L227 37L221 39ZM227 26V36M233 28V39',route?mint:gold,1.3)
    txt(c,route?'Route open':'Chart 1 / 2',281,33,13,route?mint:gold,700)
  }
  const box=s.cache
  if(!box||s.outcome||onWater(s))return
  const idle=box.phase==='ready', moving=box.phase==='moving', found=box.phase==='found'
  if(idle)caseArt(c,time)
  else gauge(c,s)
  const blocked=idle&&s.hp<2
  const accent=blocked?'#9db3b2':found?mint:box.phase==='miss'?rust:gold
  b(16,181,358,38,10,moving?gold:'#0a1c21ee',accent,1)
  const reward=s.hp===MAX_HP?'Energy full':'Hit: +1 energy'
  const hint=s.haul&&idle&&time<1.5?s.fullPack?'Safe · +1 rescue, food full':'Safe · +1 rescue, +1 food'
    :blocked?'You need 2 energy to open a crate'
    :idle?'Chart and spare  ·  '+reward+', miss −1'
    :moving?'Tap to unlock    '+(s.hp===MAX_HP?'Hit: chart':reward)+'  /  Miss −1'
    :found?(route?'Secret route open on day seven':'Find half a chart or use a combo to open the route')
    :'Crate stuck. Choose your next move.'
  txt(c,hint,195,201,14,moving?dark:accent,800)
}
