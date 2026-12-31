import {brush} from './art.js'

const shadow='#0c222b',gold='#ffcf80',light='#fff0cd',red='#cf5536', sea='#20464c'
const horizons={camp:6,north:3,boat:4,guard:8,ship:8,beacon:8,island:8}
const tau=2*Math.PI

function water(c,t){
  const wash=c.createLinearGradient(0,89,0,154)
  wash.addColorStop(0,'#23545d00')
  wash.addColorStop(.44,'#295662c9')
  wash.addColorStop(1,'#0c242ffa')
  c.fillStyle=wash;c.fillRect(0,89,330,107)
  c.beginPath()
  for(let i=0;i<38;i++){
    const x=(63*i+t*12)%348-11,y=101+i*17%41+1.4*Math.sin(i+4*t)
    c.moveTo(x,y);c.lineTo(x+6+i%9,y)
  }
  c.strokeStyle='#ffdf989e';c.lineWidth=.85;c.stroke()
}

function signal(c,t,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  const {l}=brush(c)
  l('M0 4V-20',shadow,2)
  const gust=Math.sin(t*6)*2
  c.beginPath();c.moveTo(0,-19);c.quadraticCurveTo(7,-15+gust,16,-19-2*gust)
  c.lineTo(16,-10-2*gust);c.quadraticCurveTo(7,-6+gust,0,-10);c.fillStyle='#ed6533';c.fill()
  c.restore()
}

function vessel(c,t,x,y,size){
  const {b,p,l,o}=brush(c)
  c.save();c.translate(x,y+1.5*Math.sin(2*t));c.scale(size,size);c.rotate(.02*Math.cos(t*2))
  o(0,0,70,4,'#d9e8d496')
  l('M-92 0H31M-65 6H5',light,1.4)
  p('M-54 -17L21 -15L60 -21L44 -1H-43Z','#183746',shadow,1.7)
  p('M-49 -10H49L44 -3H-44Z',red)
  b(-43,-30,71,14,2,'#a7a490',shadow,1.6)
  for(let i=0;i<7;i++)b(-39+i*9,-27,6,6,1,i%2?gold:sea,shadow,1)
  b(2,-42,23,12,1,'#beb8a2',shadow,1.7)
  b(6,-39,17,6,1,'#285464')
  b(-32,-41,12,11,1,red,shadow,1.7)
  l('M-32 -39H-20M-9 -30V-53M-15 -44H-3M29 -17V-24L53 -27V-21',shadow,1.4)
  signal(c,t,-9,-42,.58)
  for(let i=0;i<5;i++){
    const f=(t*.43+i/5)%1
    o(-26-f*37,-44-19*f,3+f*6,3+f*5,'rgba(222,211,197,'+(.52*(1-f))+')')
  }
  c.restore()
}

function wave(c,x,y,t,size,coat){
  c.save();c.translate(x,y);c.scale(size,size)
  const {o,l,p}=brush(c)
  o(0,-20,5,5,shadow)
  p('M-4 -15L4 -15L8 1H-8Z',coat,shadow,1.4)
  c.save();c.translate(4,-13);c.rotate(.35+.43*Math.cos(6*t))
  l('M0 0L2 -8L2 -14',shadow,3)
  c.restore()
  l('M-4 -13L-6 -7L-3 -4M-6 -16L3 -15',shadow,2)
  c.restore()
}

function camp(c,t){
  const {l,p,b,o}=brush(c)
  p('M0 131Q108 106 190 119T330 114V188H0Z','#12282a')
  p('M42 121L80 61L142 65L174 117Z','#854735',shadow)
  p('M80 61L100 120H42Z','#ed9647',shadow)
  p('M77 75L82 120H60Z','#ffd482')
  p('M77 75L69 119H61Z','#5c3326')
  l('M28 124L80 61L108 120M80 61L144 65M141 67L181 122',gold,1.5)
  signal(c,t,80,63,.83)
  wave(c,188,121,t,.86,'#b2472a');wave(c,240,119,t+1,.96,'#385b5d')
  const flicker=Math.sin(12*t)
  const glow=c.createRadialGradient(214,113,0,214,113,39+flicker*4)
  glow.addColorStop(0,'#ffe0a1f7');glow.addColorStop(1,'#ff7d0f00')
  o(214,113,45,45,glow)
  c.save();c.translate(214,120);c.scale(1,1+.14*flicker)
  p('M-8 0Q-12 -7 -3 -16L-3 -9L5 -23Q4 -15 8 -11Q15 2 0 1Z','#f97529')
  p('M-3 0Q-6 -8 0 -11L1 -5L5 -8L4 0Z',gold)
  c.restore()
  for(let i=0;i<8;i++){
    const u=(t*.67+.23*i)%1
    o(214-11*u+6*Math.cos(i),106-42*u,.95,.95,'rgba(255,202,91,'+(1-u)+')')
  }
}

function train(c,t){
  const {b,p,l,o}=brush(c)
  l('M-2 118H332M-2 124H332',shadow,3)
  for(let i=0;i<4;i++){
    c.save()
    c.translate(55+i*116+((t*28)%116)-116,109)
    const paint=c.createLinearGradient(0,-41,0,0)
    paint.addColorStop(0,'#e6c291')
    paint.addColorStop(.38,'#a88468')
    paint.addColorStop(1,'#453537')
    b(-56,-41,112,40,6,paint,shadow,2)
    b(-56,-18,112,12,2,'#822e20')
    b(-56,-42,112,6,3,'#384853',shadow,1)
    for(let j=0;j<5;j++){
      b(-49+j*20,-32,15,12,2,j===2?'#dfab63':'#f9dc8c',shadow,1)
      if(j===1||j===3)continue
      o(-40+j*20,-25,2.7,2.7,shadow)
      b(-45+j*20,-24,10,4,2,shadow)
    }
    for(const x of [-38,32]){
      o(x,3,6,6,shadow)
      o(x,3,2.5,2.5,'#737d79')
    }
    c.restore()
  }
  const x=327-(t*39)%358
  c.save();c.translate(x,0)
  l('M0 127V50M-17 56H17',shadow,4)
  p('M-11 126H12V129H-11Z',shadow)
  c.restore()
}

function raft(c,t){
  const {b,l,p,o}=brush(c)
  c.save();c.translate(141+36*Math.sin(t*.55),111+Math.sin(t*3)*2);c.rotate(.045*Math.sin(t*2))
  for(let i=0;i<3;i++)b(-42,2+i*3,91,4,2,'#bb7440',shadow,1)
  l('M-25 2V11M33 2V11',shadow,2.6)
  wave(c,-27,2,t,.91,'#2d6761');wave(c,-11,2,t+1,.7,'#c7803e')
  o(14,-28,6,6,shadow);p('M9 -22L18 -22L19 -8L24 1H4Z','#cc552c',shadow,1.5)
  c.save();c.translate(21,-14);c.rotate(-.55+.39*Math.sin(t*3))
  l('M0 -22V39','#efc98c',3)
  b(-3,26,7,15,3,'#e9ab5f',shadow,1.2)
  c.restore()
  l('M14 -20L21 -14L23 -11',shadow,4)
  c.restore()
}

function island(c,t){
  const {o,l,p}=brush(c)
  o(214,108,85,8,'#efbc73')
  p('M137 107Q165 91 189 99Q212 87 245 94L285 108Z','#254338')
  l('M206 102Q190 81 195 61','#462e20',5)
  c.save();c.translate(195,62);c.rotate(.08*Math.sin(t*1.6))
  for(let i=0;i<5;i++){
    c.save();c.rotate((i-2)*.71)
    p('M0 1Q5 -22 29 -15Q7 -11 0 1Z','#1b382c')
    c.restore()
  }
  c.restore()
  c.save();c.translate(74+Math.sin(t*.36)*28,113+2*Math.sin(3*t))
  l('M0 0V-38',shadow,1.8)
  p('M3 -35L20 -8L3 -8Z','#ffda96',shadow,1.1)
  p('M-3 -30L-20 -8H-3Z',light)
  p('M-25 -5H25L15 3H-17Z',shadow)
  c.restore()
}

function beacon(c,t){
  const {p,o}=brush(c)
  const pulse=.5+.5*Math.cos(t*1.7)
  c.save()
  c.translate(292,42)
  c.rotate(-.11-.13*Math.sin(1.7*t))
  const beam=c.createLinearGradient(-300,0,0,0)
  beam.addColorStop(0,'#ffeec200')
  beam.addColorStop(.7,'rgba(255,234,157,'+(.28+pulse*.21)+')')
  beam.addColorStop(1,'#fff7bdf2')
  p('M0 3L-300 43V-33L0 -3Z',beam)
  c.restore()
  const light=c.createRadialGradient(292,42,0,292,42,26+8*pulse)
  light.addColorStop(0,'#fffdef')
  light.addColorStop(.24,'#ffdb81e6')
  light.addColorStop(1,'#ffbd4600')
  o(292,42,34,34,light)
  vessel(c,t,91+23*Math.sin(.66*t),116,.69)
}

function letter(c,t){
  const {b,l,p}=brush(c)
  c.fillStyle='#27304055';c.fillRect(0,0,330,196)
  c.save();c.translate(161+12*Math.cos(.8*t),88+4*Math.cos(t*1.1));c.rotate(-.16+.065*Math.cos(1.3*t))
  b(-41,-24,90,55,2,'#22171766')
  b(-45,-28,90,55,2,'#f4d89f',shadow,1.5)
  l('M-44 24L-12 0M44 24L10 0','#ba885a',1.4)
  p('M-45 -28L0 6L45 -28Z','#fff0d1','#b98c5c',1.3)
  c.fillStyle='#ad4634';c.beginPath();c.arc(0,5,6,0,tau);c.fill()
  c.restore()
}

// 动画只在最后一页的画框内播放，翻回前几天仍可查看当时的场景。
export function finale(c,scenes,id,x,y,time,panel){
  scenes.still(c,horizons[id]??panel,x,y,330,196)
  c.save()
  c.translate(x,y)
  if(['guard','ship','boat','beacon','island'].includes(id))water(c,time)
  switch(id){
    case 'camp':camp(c,time);break
    case 'north':train(c,time);break
    case 'boat':raft(c,time);break
    case 'island':island(c,time);break
    case 'beacon':beacon(c,time);break
    case 'ship':vessel(c,time,152+40*Math.sin(time*.34),116,1.25);break
    case 'guard':
      vessel(c,time,216+12*Math.cos(time),103,.85)
      for(let i=0;i<6;i++)wave(c,62+i*17,126-3*Math.sin(i),time+i,1+i%2*.35,i%2?red:sea)
      signal(c,time,97,106,1.6)
      break
    case 'lost':letter(c,time);break
  }
  const sunset=c.createLinearGradient(0,0,0,147)
  sunset.addColorStop(0,'#ffe8ba00')
  sunset.addColorStop(.54,'#ffce8414')
  sunset.addColorStop(.75,'#c5845217')
  sunset.addColorStop(1,'#10273188')
  c.fillStyle=sunset
  c.fillRect(0,0,330,150)
  c.restore()
}
