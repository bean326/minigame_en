import {round,txt,hit} from '../../shared/paint.js'
import {fade} from '../../shared/scene.js'
import {rain} from './nightfall.js'

const tau=Math.PI*2
function disk(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
function gradient(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
function onPhone(x,y){
  return hit(x,y,112,73,181,282)
}
function handle(x,y){
  if(Math.hypot(x-163,y-294)<30)return 0
  if(Math.hypot(x-229,y-302)<30)return 1
  return -1
}
export function callAction(gesture){
  if(!gesture)return null
  const {points}=gesture, [x,y]=points[0],[u,v]=points[points.length-1]
  if(!onPhone(x,y))return null
  const dx=u-x,dy=v-y,h=handle(x,y)
  if(h>=0){
    if(points.every(([a,b])=>Math.hypot(a-x,b-y)<20)||dy< -42&&Math.abs(dx)<-dy)return h
    if(Math.abs(dx)>52&&Math.abs(dy)<Math.abs(dx)*.85)return dx<0?0:1
    return null
  }
  if(Math.abs(dx)>52&&Math.abs(dy)<Math.abs(dx)*.85)return dx<0?0:1
  return null
}

export function handset(c,x,y,hang,col,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(hang?2.32:0)
  c.beginPath()
  c.moveTo(-10,-6);c.quadraticCurveTo(-11,-9,-6,-10)
  c.quadraticCurveTo(-4,-11,-2,-5);c.quadraticCurveTo(-2,-4,-5,-2)
  c.quadraticCurveTo(-3,2,2,5);c.quadraticCurveTo(4,2,6,3)
  c.quadraticCurveTo(11,5,10,7);c.quadraticCurveTo(9,11,5,10)
  c.bezierCurveTo(0,9,-9,0,-10,-6)
  c.fillStyle=col;c.fill();c.restore()
}

function contact(c,portrait,t,gesture){
  const [sx,sy]=gesture?gesture.points[0]:[-1,-1]
  const [ex,ey]=gesture?gesture.points[gesture.points.length-1]:[0,0]
  const holding=onPhone(sx,sy),chosen=callAction(gesture),h=handle(sx,sy)
  const dx=holding?Math.max(-56,Math.min(56,ex-sx)):0
  const dy=holding&&h>=0?Math.min(0,Math.max(-50,ey-sy)):0
  const pulse=(t*.87)%1
  c.save();round(c,-73,-124,146,249,9);c.clip()
  c.fillStyle=gradient(c,-68,-124,68,125,'#0a2529','#314948','#15232e','#09191e')
  c.fillRect(-74,-125,148,251)
  const g=c.createRadialGradient(-37,-69,0,-36,-69,107)
  g.addColorStop(0,'#bde7c741');g.addColorStop(1,'#dfde9900')
  c.fillStyle=g;c.fillRect(-73,-124,146,249)
  for(let i=0;i<4;i++)round(c,-64+3*i,-113-i,2,2+i,1,'#fff')
  round(c,47,-117,16,7,2,null,'#ffffffba')
  round(c,48,-116,11,5,1,'#f0fff8')
  txt(c,'07:16',0,-112,8,'#fffcef',700)
  for(let i=0;i<2;i++){
    const a=(pulse+i*.5)%1
    c.globalAlpha=(1-a)*.45;c.lineWidth=1.2;c.strokeStyle='#fff3ce'
    c.beginPath();c.arc(0,-61,28+15*a,0,tau);c.stroke()
  }
  c.globalAlpha=1
  disk(c,0,-61,28,'#ffe9c1')
  c.save();c.beginPath();c.arc(0,-61,26.5,0,tau);c.clip()
  portrait.draw(c,1,-86,116,-62)
  c.restore()
  txt(c,'Ming',0,-10,21,'#fffdf3',700)
  txt(c,chosen===0?'Release to answer':chosen===1?'Release to decline':'Calling',0,12,12,'#efe4c9',550)
  const bright=['#42d88c','#ff604d']
  if(h<0||!holding||Math.abs(dx)>18){
    round(c,-49,43,98,2,1,'#eaffff33')
    const offset=dx*.7
    disk(c,offset,44,5,dx===0?'#fffbec':bright[dx>0?1:0])
    for(const d of [-1,1]){
      const drift=4*Math.sin(t*4)
      for(let i=0;i<2;i++){
        const a=(19+8*i+drift)*d
        c.strokeStyle=bright[d>0?1:0];c.lineWidth=1.5
        c.beginPath();c.moveTo(a-d*3,40);c.lineTo(a+d,44);c.lineTo(a-d*3,48);c.stroke()
      }
    }
  }
  for(let i=0;i<2;i++){
    const x=i===0?-34:34,y=85+(holding&&i===h?dy:0)
    const swell=chosen===i?3:0
    c.save();c.shadowColor=bright[i];c.shadowBlur=6+4*Math.cos(t*5)
    disk(c,x,y,18+swell,bright[i]);c.restore()
    handset(c,x,y,i===1,'#fff',.85)
    txt(c,i===0?'Answer':'Decline',x,y+28,10.5,'#fffef1',600)
  }
  c.fillStyle=gradient(c,-75,-122,52,-15,'#ffffff30','#f8f5dd11','#ffffff00')
  c.beginPath();c.moveTo(-73,-124);c.lineTo(65,-124);c.lineTo(-73,87);c.fill()
  c.restore()
}

export function incoming(c,t,gesture,portrait){
  c.save()
  c.translate(50,217)
  c.rotate(-.145)
  c.shadowBlur=9;c.shadowColor='#3e230ac9';c.shadowOffsetY=5
  round(c,-53,-68,106,136,2,'#f1e4c6')
  c.shadowBlur=c.shadowOffsetY=0
  portrait.draw(c,6,-62,94,-47)
  c.fillStyle='#9a591728';c.fillRect(-47,-62,94,94)
  c.fillStyle='#f5e7c4b5';c.fillRect(-29,-76,53,16)
  txt(c,'Hold for past',0,50,14,'#693725',700)
  c.restore()
  // 电话机身、触点和影子共用一个局部坐标系，桌面不随来电震动。
  const f=t%2.65
  const amp=(f<.26||f>.37&&f<.63)&&!gesture?1.3:0
  c.save();c.translate(205+amp*Math.sin(83*t),211+.4*amp*Math.sin(t*56))
  c.rotate(.123+amp*.003*Math.sin(t*77))
  c.save();c.shadowColor='#130b03cc';c.shadowBlur=13;c.shadowOffsetX=-6;c.shadowOffsetY=8
  round(c,-81,-152,162,310,24,'#2c170a');c.restore()
  const metal=gradient(c,-81,-153,85,155,'#fff2c5','#807d73','#e6ddc7','#4b463e','#c8c1b6','#3c3932')
  round(c,-83,-80,5,27,2,'#48443e','#dad6c9')
  round(c,78,-55,5,37,2,'#434239','#eee7d1')
  round(c,-81,-154,162,310,24,metal,'#575146')
  round(c,-79,-152,158,305,22,'#0f1214','#f3ddbb')
  round(c,-77,-150,154,301,21,gradient(c,-54,-130,25,-61,'#393733','#090b0c'))
  round(c,-15,-140,30,3,2,'#030407','#4d4e4f')
  disk(c,-26,-139,3,'#0a161f');disk(c,-27,-140,1,'#495e70')
  disk(c,0,138,11,'#807c70');disk(c,0,138,10,'#191919')
  contact(c,portrait,t,gesture)
  c.restore()
  // 掠过桌沿的日光和随气流缓慢下沉的浮尘。
  const g=c.createRadialGradient(355,80,3,350,80,221)
  g.addColorStop(0,'#ffd88138');g.addColorStop(1,'#ffdb9100')
  c.save();c.globalAlpha=.68+.27*Math.sin(t*1.4)
  c.fillStyle=g;c.fillRect(110,0,280,300)
  for(let i=0;i<23;i++){
    const y=(i*71+t*(3+i%3))%415,x=(i*163+12*Math.sin(i+t*.72))%390
    if(x>87&&x<300)continue
    c.globalAlpha=.22+.19*Math.cos(i+t*2)
    disk(c,x,y,.6+i%3*.35,'#fff3bd')
  }
  c.restore()
}

export const oldPhoto=(x,y)=>hit(x,y,0,145,111,145)
export function remember(c,portrait,t,age){
  const which=age<1.45?0:age<3?1:2
  const within=age-[0,1.45,3][which]
  c.save()
  c.beginPath();c.rect(0,80,390,468);c.clip()
  portrait.draw(c,[5,6,8][which],80,468,-39)
  if(which===2)rain(c,t,90)
  c.fillStyle=which===1?'#efc18512':'#1122424a';c.fillRect(0,80,390,468)
  for(let i=0;i<30;i++){
    c.fillStyle='#ffeeb34d'
    c.fillRect((i*73+Math.sin(t+i)*3)%390,80+(i*267+t*17)%468,1,1+i%2)
  }
  c.fillStyle='rgba(255,221,184,'+Math.max(0,.36-within*1.8)+')';c.fillRect(0,80,390,468)
  c.restore()
  fade(c,80,111,[[0,'#101418'],[1,'#10141800']])
  fade(c,374,175,[[0,'#10141800'],[1,'#101418']])
  txt(c,'LAST LIFE    /    IPO EVE',195,69,15,'#ebca92',650)
  const lines=['“Shares? Prove it.”','Only I was missing from the photo.','If I could take that call again…']
  txt(c,lines[which],195,562,22,'#fff4d8',700)
  for(let i=0;i<3;i++){
    const p=Math.max(0,Math.min(1,(age-[0,1.45,3][i])/1.5))
    round(c,62+91*i,626,84,2,1,'#495054')
    if(p)round(c,62+91*i,626,84*p,2,1,'#eccb90')
  }
  txt(c,'Release to go back',195,704,14,'#e1c8a1',600)
}
