import {round,txt,hit} from '../../shared/paint.js'
import {fade} from '../../shared/scene.js'
import art from './street.jpg'

const clip=v=>Math.max(0,Math.min(1,v))
export function scenery(){
  const img=new Image()
  const ready=new Promise((resolve,reject)=>{
    img.onload=resolve
    img.onerror=()=>reject(new Error('Street failed to load'))
  })
  img.src=art
  return {ready,draw(c,side,y){
    const w=img.naturalWidth/2
    if(w)c.drawImage(img,side*w+1,0,w-2,img.naturalHeight,0,y,390,520)
  }}
}
function glow(c,x,y,r,light){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,light);g.addColorStop(1,'#f6a84400')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
export function rain(c,t,n=53){
  c.save();c.lineWidth=.7
  c.beginPath()
  for(let i=0;i<n;i++){
    const y=(i*139+t*(184+i%5*31))%540-24
    const x=(i*47-y*.086+63)%393
    c.moveTo(x,y);c.lineTo(x-1.3,y+8+i%12)
  }
  c.strokeStyle='#d7eaff4a';c.stroke();c.restore()
}

const pullStart=(x,y)=>hit(x,y,259,72,113,163)
export function lightPull(gesture){
  if(!gesture||!pullStart(...gesture.points[0]))return 0
  const pts=gesture.points
  return clip((pts[pts.length-1][1]-pts[0][1])/53)
}
export function switchOff(gesture){
  if(!gesture||!pullStart(...gesture.points[0]))return false
  const pts=gesture.points,[x,y]=pts[0]
  return lightPull(gesture)===1||pts.every(([a,b])=>Math.hypot(a-x,b-y)<16)
}

export function shopfront(c,t,gesture,canPull){
  c.save();c.beginPath();c.rect(0,0,390,390);c.clip()
  rain(c,t)
  for(const [x,y,r] of [[83,174,58],[211,152,49],[140,206,46]]){
    c.globalAlpha=.6+.32*Math.sin(t*2.4+x)
    glow(c,x,y,r,'#ffda6685')
  }
  c.globalAlpha=1
  if(canPull){
    const p=lightPull(gesture)
    c.fillStyle='rgba(5,12,19,'+(.69*p)+')';c.fillRect(0,0,390,390)
    c.save();c.translate(314,0)
    c.rotate((1-p)*Math.sin(t*3.2)*.036)
    const y=144+53*p
    c.shadowColor='#24110d';c.shadowBlur=3
    round(c,-1.1,0,2.2,y,1,'#b88342')
    for(let v=y-15;v>0;v-=7)round(c,-2,v,4,4,2,'#ffdd93')
    c.lineWidth=5;c.strokeStyle='#754517'
    c.beginPath();c.arc(0,y,15,0,Math.PI*2);c.stroke()
    c.lineWidth=3.2;c.strokeStyle='#ffda88';c.stroke()
    glow(c,0,y,28+4*Math.sin(t*4),'#fff69875')
    c.restore()
    const by=187+53*p
    round(c,258,by-15,113,32,16,'#161610dc','#efcd89')
    txt(c,p===1?'Release for darkness':'Pull down for lights out',314,by+1,14,'#ffe9ba',700)
    const offset=by+25+4*Math.sin(4*t)
    c.beginPath();c.moveTo(307,offset-5);c.lineTo(314,offset);c.lineTo(321,offset-5)
    c.lineWidth=2;c.strokeStyle='#fff2ca';c.stroke()
  }
  c.restore()
}

// 窗框在街景原片里的位置。每一盏灯单独悬挂，亮灯顺序从橱窗扩散到楼上。
const panes=[
  [63,575,179,116,.42],[296,573,155,102,.94],[503,576,154,106,1.24],
  [501,356,148,100,1.63],[290,356,144,100,1.88],[85,356,145,100,2.06],
  [90,190,140,94,2.36],[290,190,143,94,2.55],[503,190,138,94,2.73]
]
function plane(c,t,i){
  const swing=.11*Math.sin(t*1.7+i*3)*Math.cos(.48*t+i)
  c.save();c.rotate(swing)
  c.fillStyle='#fde5b89c';c.fillRect(-.4,0,.8,21)
  c.translate(0,21)
  const yaw=.47*Math.cos(t*.81+i*9)
  const co=Math.cos(yaw),si=Math.sin(yaw)
  // 折纸的翼尖、两道中折痕和机腹分别投影，避免纸面转动时四片始终重合。
  const fold=(color,...points)=>{
    c.fillStyle=color;c.beginPath()
    points.forEach(([x,y,z],j)=>{
      const u=x*co+z*si,v=y+.29*(z*co-x*si)
      if(j)c.lineTo(u,v);else c.moveTo(u,v)
    })
    c.closePath();c.fill()
  }
  const nose=[21,-8,0],ridge=[-7,2,0],belly=[-8,10,0]
  fold('#ffe198',[-20,0,-17],nose,ridge)
  fold('#ed943b',ridge,belly,nose)
  fold('#ffbf5c',[-2,6,4],belly,nose)
  fold('#fff8cf',[-8,2,1],[0,5,17],nose)
  c.restore()
}

function litWindow(c,i,t,age){
  const [x,y,w,h,delay]=panes[i]
  const since=age-delay
  if(since<=0)return
  const a=clip(since*4.6),u=x+w/2,v=y+h/2
  const warm=[1,.74,.63,.9,.57,.73,.6,.88,.71][i]
  c.save();c.globalAlpha=a
  glow(c,u,v,116,'#ffae4240')
  c.save()
  c.beginPath();c.rect(x,y,w,h);c.clip()
  const sun=c.createLinearGradient(0,y,0,y+h)
  sun.addColorStop(0,'#e0883470');sun.addColorStop(.43,i%3?'#ffb44599':'#ff91289c');sun.addColorStop(1,'#bd602448')
  c.globalAlpha=a*warm
  c.fillStyle=sun;c.fillRect(x,y,w,h)
  for(let j=0;j<2;j++){
    if(i===1&&j===0||i===5&&j===1||i===6&&j===0)continue
    const pos=x+w*(j ? .74 : .25)
    const scale=1.1+.33*Math.sin(i*81+j*63)+.12*(i<3)
    const top=y+9+(i*85+21*j)%24
    c.globalAlpha=a
    glow(c,pos,top+21*scale,59,'#ffbd4acb')
    c.save();c.translate(pos,top);c.scale((i+j)%3?scale:-scale,scale)
    plane(c,t,i*2+j);c.restore()
  }
  c.globalAlpha=a
  c.fillStyle='#2f2117bf';c.fillRect(u-3,y,6,h)
  c.fillRect(x,y+14,w,4);c.fillRect(x,y+h-13,w,2)
  c.restore()
  glow(c,u,v,82,'#ffb5371a')
  c.globalAlpha=.42*a*warm
  glow(c,u,834,111,'#ffa62777')
  for(let j=0;j<18;j++){
    const y0=780+(j*31+i*43)%188
    const width=(3+(j*3)%26)*(1+.44*Math.cos(t*3+j))
    c.fillStyle=j%3?'#f795308c':'#ffe38aae'
    c.fillRect(u+Math.sin(j*13+i)*47+4*Math.sin(t*4+i+j),y0,width,1+j%3)
  }
  c.restore()
}
export function lights(c,background,faces,t,age){
  c.save();c.beginPath();c.rect(0,0,390,500);c.clip()
  background.draw(c,1,-20)
  c.save();c.translate(0,-20);c.scale(390/768,520/1024)
  for(let i=0;i<panes.length;i++)litWindow(c,i,t,age)
  c.restore()
  c.fillStyle='rgba(5,12,19,'+(.91*(1-clip(age*1.4)))+')'
  c.fillRect(0,0,390,500)
  const close=clip((age-3.8)*2.2)*clip((7.1-age)*1.9)
  if(close>0){
    c.save();c.globalAlpha=close
    faces.draw(c,3,-11,510,-60)
    glow(c,246,145,113,'#ffcd8530')
    c.restore()
  }
  rain(c,t,close>.5?30:68)
  c.restore()
  fade(c,346,155,[[0,'#10141800'],[1,'#101418']])
}
