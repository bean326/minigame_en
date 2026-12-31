import { txt,hit } from '../../shared/paint.js'
import { brush } from './art.js'

const dock=[177,138]
const castaway=t=>[308+17*Math.sin(1.4*t),126+6*Math.sin(t*3)]
const dark='#092126',cream='#fff0c7',gold='#ffbf5b',mint='#92edc5'

export function onWater(s){
  return s.day===4&&!s.haul&&!s.passedRaft&&!s.ending&&!s.outcome
}

function position(s,t){
  return s.secured?[308+4*Math.sin(t*1.4),125+2*Math.sin(t*3)]:castaway(t)
}

export function raftAt(s,x,y,t=0){
  if(!onWater(s))return
  if(hit(x,y,296,176,84,48))return 'pass'
  if(s.secured){
    const [px,py]=position(s,t)
    if(Math.hypot(x-px,y-py)<46)return 'line'
    return
  }
  if(Math.hypot(x-dock[0],y-dock[1])<35||hit(x,y,16,177,274,43))return 'line'
}

export function skipRaft(s){
  if(!onWater(s))return
  s.secured=false
  s.passedRaft=true
}

// 只在抬手时保存挂接。首次取消回到木板，续拖取消则回到已经挂好的位置。
export function pullLine(s,drag,type,x,y,t){
  if(!onWater(s)||type==='cancel')return
  if(s.secured)drag.hooked=true
  const state=reel(drag,x,y,t,s.bag.includes('rope'))
  drag.x=x
  drag.y=y
  if(state==='home')return state
  if(type==='up'&&drag.hooked){
    s.secured=true
    return 'hold'
  }
  return state
}

// 从救生圈出发，碰到人再拉回；即使某帧被跳过，也按两点间的实际拖动轨迹命中。
export function reel(drag,x,y,time,rope){
  const [tx,ty]=castaway(time)
  const dx=x-drag.x,dy=y-drag.y
  const f=Math.min(1,Math.max(0,((tx-drag.x)*dx+(ty-drag.y)*dy)/(dx*dx+dy*dy||1)))
  const caught=Math.hypot(tx-drag.x-f*dx,ty-drag.y-f*dy)<(rope?47:34)
  if(!drag.hooked&&caught){
    drag.hooked=true
    return 'hook'
  }
  if(drag.hooked&&Math.hypot(x-dock[0],y-dock[1])<43)return 'home'
}

function lifeRing(c,x,y,hooked){
  c.save()
  c.translate(x,y)
  const {o,l}=brush(c)
  if(hooked){
    c.translate(0,6)
    c.scale(1.17,.61)
  }
  o(0,3,21,21,'#1123296b')
  o(0,0,22,22,null,dark,3.5)
  o(0,0,22,22,null,'#f3cf93',1.35)
  l('M0 -22V-16M0 16V22M-22 0H-16M16 0H22','#f5c389',2)
  o(0,1,15.5,15.5,null,dark,12)
  const paint=c.createLinearGradient(-8,-19,8,22)
  paint.addColorStop(0,'#ffb051')
  paint.addColorStop(.42,'#f76b2d')
  paint.addColorStop(.8,'#ce411b')
  paint.addColorStop(1,'#702818')
  o(0,0,15.5,15.5,null,paint,9)
  c.save()
  c.lineCap='butt'
  c.setLineDash([11,15.7])
  c.rotate(.46)
  const stripe=c.createLinearGradient(0,-17,0,18)
  stripe.addColorStop(0,'#fffae6')
  stripe.addColorStop(.62,'#f2d4ae')
  stripe.addColorStop(1,'#ac967a')
  o(0,0,15.5,15.5,null,stripe,9)
  c.restore()
  c.beginPath();c.arc(0,-1,17,3.26,5.73)
  c.strokeStyle='#fff1cad9';c.lineWidth=1.7;c.stroke()
  c.beginPath();c.arc(0,.6,12,.34,2.44)
  c.strokeStyle='#ffb268bf';c.lineWidth=1.35;c.stroke()
  c.restore()
}

function passenger(c,x,y,t,wave){
  const {o,p,l,b}=brush(c)
  c.save()
  c.translate(x,y)
  o(0,17,32,5,'#0d252d91')
  b(-27,8,54,9,4,'#815035',dark,1.4)
  b(-26,8,52,4,2,'#c9874a')
  l('M-22 9H16M-15 14H-5','#f6c687',1.1)
  l('M-19 9V16M19 9V16','#382d26',2.6)
  if(wave){
    c.save()
    c.translate(-8,-6)
    c.rotate(-.15+.31*Math.sin(8*t))
    l('M0 1L-9 -6L-13 -16',dark,8)
    l('M0 1L-9 -6L-13 -16','#44677a',5.3)
    o(-14,-19,3.8,4.9,'#ffca8c',dark,1)
    l('M-11 -17L-9 -20','#f5a966',2.6)
    c.restore()
    l('M10 -4L17 2L19 9',dark,7)
    o(19,8,3.6,3,'#edb375',dark,1)
  }
  const coat=c.createLinearGradient(-11,-10,7,9)
  coat.addColorStop(0,'#ffc071')
  coat.addColorStop(.52,'#e87630')
  coat.addColorStop(1,'#ab3821')
  p('M-13 8L-11 -8L-4 -11L0 -6L5 -11L11 -8L14 9Z',coat,dark,1.7)
  l('M-10 0H-3M3 0H10',cream,2.6)
  l('M0 -6V8M-12 5H13',dark,1.7)
  b(-2,3,4,4,1,'#9ba7a3',dark,1)
  c.save()
  c.translate(0,-17+.9*Math.sin(t*3))
  c.rotate(wave?-.12:-.03)
  const skin=c.createLinearGradient(-7,-9,5,8)
  skin.addColorStop(0,'#ffe1b2')
  skin.addColorStop(1,'#cb7956')
  o(0,0,9,10,skin,dark,1.6)
  p('M-9 0Q-10 -14 2 -13Q12 -12 9 2L6 3L4 -4L-2 -1L-2 -5L-9 -2Z',dark)
  l('M-7 -8Q-3 -12 3 -11','#537074',1.4)
  o(-4,1,1.2,1.5,dark)
  o(2,1,1.2,1.5,dark)
  if(wave)o(-1,5,1.5,1.7,'#632b1e')
  else l('M-3 5Q-1 7 1 5','#682921',1.2)
  c.restore()
  c.restore()
}

export function drawRaft(c,s,t,drag){
  const {o,b,p}=brush(c)
  const held=drag?.from==='line'
  const hooked=s.secured||held&&drag.hooked
  const [dx,dy]=dock
  const [tx,ty]=position(s,t)
  const x=held?Math.max(155,Math.min(358,drag.x)):hooked?tx:dx
  const y=held?Math.max(80,Math.min(152,drag.y)):hooked?ty:dy
  p('M147 148L192 148L198 174L147 174Z','#46352a',dark,1.4)
  b(140,150,61,7,1,'#c78d53',dark,1.5)
  b(146,164,58,5,1,'#9e633e',dark,1.4)
  if(held||hooked){
    c.beginPath();c.moveTo(dx,dy+8)
    c.quadraticCurveTo((x+dx)/2,Math.min(182,y+35),x,y)
    c.strokeStyle=dark;c.lineWidth=5;c.stroke()
    c.strokeStyle=gold;c.lineWidth=2.8;c.stroke()
    const pulse=(Math.sin(t*4)+1)/2
    o(dx,dy,22+3*pulse,22+3*pulse,'#0d3829df',mint,2)
    if(hooked)txt(c,'Shore',dx,dy,13,mint,800)
  }
  for(let i=0;i<3;i++){
    const k=(t*.85+i/3)%1
    o((hooked?x:tx), (hooked?y:ty)+17,26+18*k,5+4*k,null,'rgba(207,245,239,'+(.55-.55*k)+')',1.1)
  }
  const radius=s.bag.includes('rope')?40:30
  if(!hooked)o(tx,ty-3,radius,radius,'#ffca5322',gold,1.5)
  if(hooked&&!held){
    b(253,55,110,26,13,'#09312fe8',mint)
    txt(c,'Caught · Pull here',308,68,12,mint,800)
  }else if(radius===40&&!held){
    b(210,57,148,23,10,'#112f31e6')
    txt(c,'Longer rope · Easier catch',284,69,12,mint,700)
  }
  passenger(c,hooked?x:tx,hooked?y:ty,t,!hooked)
  lifeRing(c,x,y,hooked)
  if(hooked){
    for(const side of [-1,1]){
      o(x+14*side,y+4,4.2,4.6,'#ffc78c',dark,1)
      o(x+14*side,y+2,2.4,1.1,'#ffe6b4')
    }
  }
  if(!held||hooked){
    const direction=hooked?-1:1
    for(let i=0;i<3;i++){
      const u=(t*.8+i/3)%1
      c.save()
      c.translate(236+direction*(u-.5)*49,128)
      c.scale(direction,1)
      c.globalAlpha=Math.sin(Math.PI*u)
      p('M-4 -6L3 0L-4 6L-1 0Z',hooked?mint:cream)
      c.restore()
    }
  }
  b(16,181,358,38,10,'#081c21ee',hooked?mint:gold)
  const prompt=hooked?(held?'Got them! Pull to the left plank':'Drag the person to the left plank'):held?'Drag the loop over them, then pull back':'Loop and pull back · +1 rescue'+(s.food<2?'  Food +1':'')
  txt(c,prompt,28,201,13,hooked?mint:cream,700,'left',257)
  b(298,186,69,28,7,'#324443')
  txt(c,'Skip',333,201,13,cream,700)
}
