import {dot,path,shine,ink} from './bakery.js'
import {gradient,radial} from './brush.js'
import {heart,paw} from './kitchen.js'

const sides=[-1,1]
const tau=2*Math.PI
const limit=n=>Math.max(0,Math.min(1,n))

// 复用柜台上的薄荷绿瓷盘配色。只有小狗咬住盘沿以后，碟子才跟着头转动。
export function drawPlate(c,a){
  const g=a.grab
  if(g<-.22)return
  const enter=limit((g+.22)/.4),bite=Math.sin(Math.PI*enter)
  const size=a.p*limit(enter*2.5)
  c.save()
  c.translate(184+(a.x-184)*enter-16*bite,257+(a.y+34-257)*enter-7*bite)
  c.rotate(a.tilt*enter-.34*bite)
  c.scale(size,size)
  if(enter<1){
    path(c,'M-99 -4 L-59 -4 M-94 3 L-54 3 M-89 10 L-49 10',null,'#fffdf2',4)
  }
  dot(c,0,12,62,ink,15)
  dot(c,0,9,60,'#f8cf90',15)
  dot(c,0,4,67,ink,17)
  dot(c,0,4,64,'#fff4d6',14.5)
  dot(c,0,4,60,'#278c80',12)
  dot(c,0,3,51,'#fff7e7',9)
  dot(c,0,4,43,'#efd6aa',6)
  for(let i=-4;i<=4;i++)dot(c,12*i,4+10*Math.sqrt(1-(i/4.6)**2),1.35,'#fff7ca')
  path(c,'M-9 -3 Q0 2 9 -3 L7 5 Q0 9 -7 5Z','#86382b',ink,2)
  for(const s of sides)path(c,s===1?'M2 0 L7 0 L4 5Z':'M-2 0 L-7 0 L-4 5Z','#fff')
  shine(c,48,-6,9,'#fff')
  c.restore()
}

export function drawCake(c,a){
  c.save()
  c.translate(a.x,a.ground-17-6*a.sway)
  c.rotate(.1*a.sway)
  c.scale(a.hug,a.hug)
  path(c,'M-35 -10 L33 -13 L30 16 Q1 26 -32 16Z','#ffbd65',ink,3)
  path(c,'M-32 3 Q0 11 31 3',null,'#fff9eb',9)
  path(c,'M-33 2 Q0 11 31 2',null,'#f85162',4)
  path(c,'M-35 -13 Q-5 -39 33 -15 Q40 -5 31 -6 Q28 6 17 -4 Q11 4 2 -3 Q-4 6 -13 -4 Q-23 5 -27 -5 Q-40 0 -35 -13Z','#fff8e1',ink,2.2)
  path(c,'M-13 -26 Q-11 -41 0 -39 Q16 -44 13 -28 Q8 -16 0 -15 Q-12 -19 -13 -26Z',
    radial(c,-3,-31,15,'#ffa19e','#f62d49'),'#ad392b',2)
  path(c,'M-1 -38 L-12 -42 L-3 -42 L0 -48 L5 -41 L13 -41 L3 -36Z','#65be55','#357635',1.6)
  dot(c,-5,-32,2.7,'white')
  for(const x of [-5,0,5])dot(c,x,x?-26:-22,1.3,'#ffec8b')
  c.restore()
}

export function drawBack(c,a){
  const {cat}=a
  if(cat){
    path(c,'M-40 -6 Q-46 -52 -37 -48 L-14 -26 L17 -26 Q41 -52 41 -45 L41 -6Z','#f3a044',ink,3)
  }
  path(c,'M-44 -2 Q-41 -34 -9 -32 L9 -32 Q42 -32 44 -2 C57 47 -57 47 -44 -2Z',
    radial(c,0,-24,50,cat?'#ffd57d':'#ffe1af',cat?'#f39034':'#e8a153'),ink,3)
  if(cat){
    path(c,'M-6 -30 L0 -9 L6 -30 M-21 -29 L-13 -15 L-13 -30 M21 -29 L13 -15 L13 -30','#ce6731')
    path(c,'M-6 29 L0 11 L6 29 M-17 27 L-11 17 L-11 28 M17 27 L11 17 L11 28','#d86833')
    c.translate(29,-25)
    c.rotate(.22)
    path(c,'M0 0 C-18 -18 -16 17 0 2 C16 17 18 -18 0 0Z','#f75255',ink,2)
    dot(c,0,1,4,'#a83b35')
  }else{
    for(const s of sides)dot(c,s*42,1,12,'#975130',25,s*.23)
    path(c,'M-13 -28 Q-26 -36 -18 -41 Q-13 -44 -9 -42 Q2 -55 9 -42 Q27 -42 13 -28Z','#fff9eb',ink,2)
    dot(c,0,4,14,'#d08752',11)
  }
}

export function drawClap(c,t){
  const f=limit((t-.48)/.39)
  if(!f||f===1)return
  c.save()
  c.translate(195,131)
  c.globalAlpha*=1-f*f
  for(let i=0;i<10;i++){
    c.rotate(tau/10)
    c.save()
    c.translate(0,-25-f*(i%2?54:32))
    path(c,'M-3 0 L0 -14 L3 0 L0 7Z','#ffb30c','#fffbd5',2.3)
    c.restore()
  }
  shine(c,0,0,30*(1-f),'#fff')
  paw(c,0,-12-22*f,14+f*7,'#f76b52')
  c.restore()
}

export function drawNotes(c,t,p){
  for(let i=0;i<4;i++){
    const f=(t*1.33+i/4)%1
    const s=Math.sin(f*Math.PI)*p
    c.save()
    c.translate([48,195,338,183][i]+Math.sin(f*tau)*10,153-78*f)
    c.scale(s,s)
    c.rotate(.28*Math.cos(t*9+i))
    const color=i%2?'#ff4c75':'#009e96'
    path(c,'M-4 4 L-4 -16 L11 -20 L11 -13 L1 -10 L1 9 Q-10 20 -13 11 Q-14 4 -4 4Z',color,'#fff8ce',2.4)
    c.restore()
  }
}

export function drawFur(c,a){
  c.save()
  c.translate(a.x,a.y)
  c.scale(a.scale*a.flare,a.scale*a.flare*.89)
  c.beginPath()
  for(let i=0;i<36;i++){
    const angle=i*tau/36,r=i%2?46:56+5*Math.sin(i*3+a.u*38)
    c.lineTo(Math.cos(angle)*r,Math.sin(angle)*r)
  }
  c.closePath()
  c.fillStyle=gradient(c,0,-58,0,58,'#ff592f','#ffba29','#ff7b26')
  c.fill()
  c.strokeStyle='#fff2a6'
  c.lineWidth=2
  c.stroke()
  c.restore()
  if(a.egg!=='fury')return
  for(const s of sides){
    const z=(a.u*2.8+(s+1)*.22)%1
    const r=a.flare*(.6+.4*z)
    c.save()
    c.translate(a.x+s*(66+14*z),a.y-56-44*z)
    c.scale(r*s,r)
    c.globalAlpha*=1-z*z
    path(c,'M-3 17 Q-13 11 -6 4 C-27 -2 -11 -26 1 -16 C11 -24 22 -7 12 0 Q14 10 3 9Z','#fffbe7','#f49246',2)
    c.restore()
  }
}

export function drawSlam(c,a){
  if(!a.slam)return
  for(const s of sides){
    c.save()
    c.translate(a.x+s*23*a.scale,a.ground+1)
    c.scale(a.slam,a.slam)
    path(c,'M-38 4 L-49 -18 L-29 -10 L-34 -31 L-15 -6 L16 -6 L36 -28 L29 -10 L49 -18 L40 4Z','#ffae1d','#fff6d7',3)
    c.restore()
  }
}
