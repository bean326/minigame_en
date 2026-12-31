import { flavors, tau, radius, profile, clamp } from './candy.js'
import { offset } from './body.js'
import { drawBeads } from './beads.js'
import { gradient, oval, stroke, star, glaze, bubble, ingredient } from './shapes.js'

export function silhouette(c,shell,r,t,ring) {
  c.beginPath()
  const n=shell===2?48:96
  for(let i=0;i<n;i++) {
    const a=i*tau/n
    const w=profile(shell,a)+(shell===1?0.019*Math.sin(3*a+t*3.8):0)
    const rr=r*w+offset(ring,i/n)
    if(i===0)c.moveTo(rr,0)
    else c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)
  }
  c.closePath()
}

function layered(c,core,p,y1,y2) {
  const g=c.createLinearGradient(-28,y1,20,y2)
  if(core===6)return gradient(g,'#ff8ebd','#ffd19e','#ffefc1','#6de8ea','#8e98ff','#d186e6')
  if(core===5)return gradient(g,'#7b8eff','#6fffe3','#1bbdeb','#334cc2','#974ee4')
  return gradient(g,p.light,p.mid,p.mid,p.deep,p.rim)
}

// 夹心比糖衣柔软，在同一压点向内滑动，香味切片与气泡跟随流体。
function syrup(c,p,core,t,m) {
  const {bend,sway,ring}=m
  c.save()
  c.translate(sway*0.24,7)
  c.beginPath()
  for(let i=0;i<96;i++){
    const a=i*tau/96
    const r=111+offset(ring,i/96)*0.89+3*Math.sin(3*a+1.9*t)+(3+bend*8)*Math.cos(5*a-1.3*t)
    const x=Math.cos(a)*r, y=Math.sin(a)*r
    if(i===0)c.moveTo(x,y)
    else c.lineTo(x,y)
  }
  c.closePath()
  c.fillStyle=layered(c,core,p,-108,115)
  c.fill()
  c.lineWidth=3.2;c.strokeStyle='#fff4d4cc';c.stroke()
  c.clip()
  oval(c,-22,68,121,98,gradient(c.createRadialGradient(-18,88,1,-7,68,106),p.light,p.mid+'8f',p.mid+'00'))
  oval(c,35,-12,90,90,gradient(c.createRadialGradient(62,-27,1,35,-12,90),p.light+'ac',p.mid+'00'))
  for(let i=0;i<4;i++){
    c.beginPath()
    const h=36+i*14
    const dy=Math.sin(t*1.7+i)*30+sway*0.47
    c.moveTo(-120,h-7)
    c.bezierCurveTo(-47,h+dy+36,57,h-dy-33,127,h-16)
    c.lineTo(127,123)
    c.lineTo(-127,123)
    c.closePath()
    c.fillStyle=i%2===0?p.light+'42':p.deep+'2d'
    c.fill()
    c.lineWidth=1.2;c.strokeStyle='#fff3d142';c.stroke()
  }
  if(core===3||core===5||core===4){
    c.save()
    c.rotate(-0.57)
    for(let i=0;i<65;i++){
      const x=(i*67)%215-107, y=37+Math.sin(i*21)*19+Math.cos(i*77+t)*6
      if(core===4){
        c.fillStyle=i%3===0?'#fff3ae':'#fdd240'
        c.fillRect(x,y,1.3+i%4,1.3+i%3)
      } else oval(c,x,y,0.6+i%3*0.32,0.6+i%3*0.32,'#fff9ccad')
    }
    c.restore()
  }
  for(let i=0;i<25;i++){
    const a=i*2.399+t*0.045
    const r=68+(i*23)%40
    const x=r*Math.cos(a), y=r*Math.sin(a)+3*Math.sin(1.4*t+i)
    if(core===3 || i%5===1) star(c,x,y,3+i%6,'#fff7cfde')
    else if(core===1) oval(c,x,y,2.5+i%3,6,p.light+'aa',a)
    else bubble(c,x,y,(core===2?3.7:1.2)+i%6,p)
  }
  ingredient(c,core,36+5*Math.cos(t*1.1),-52+Math.sin(t*2)*4,18,0.29*Math.sin(t*1.6))
  ingredient(c,core,-34+Math.sin(t)*6,57+Math.cos(t*2.3)*5,14,-0.54+0.3*Math.cos(t))
  const v=c.createRadialGradient(-14,-16,34,0,0,115)
  v.addColorStop(0,p.deep+'00')
  v.addColorStop(0.6,p.ink+'0b')
  v.addColorStop(0.86,p.ink+'36')
  v.addColorStop(0.97,p.deep+'7c')
  v.addColorStop(1,p.light+'76')
  oval(c,0,0,130,130,v)
  oval(c,-37,-63,54,23,gradient(c.createLinearGradient(-45,-90,-45,-37),'#fffde4c4','#fff9df06'),-0.36)
  oval(c,-43,-65,26,5,'#ffffea92',-0.4)
  oval(c,-5,95,26,3,'#fffbe59e',0.08)
  c.restore()
}
export function face(c,x,y,clench,smile,t,core) {
  const dark=core===3?'#26184e':'#49223e'
  c.save()
  c.translate(x,y)
  for (const k of [-1,1]) {
    const xx=40*k
    c.save()
    c.translate(xx+k*9,15)
    c.scale(1.8,1)
    oval(c,0,0,11,11,gradient(c.createRadialGradient(0,0,0,0,0,11),'#fa485ac2','#fd587679','#ff859e00'))
    c.restore()
    if(clench>0.35) {
      stroke(c,[xx+k*5,-5,xx-k*5,0,xx+k*5,5],4,dark)
    } else if(smile) {
      c.beginPath()
      c.moveTo(xx-8,2); c.quadraticCurveTo(xx,-12,xx+8,2)
      c.lineWidth=4; c.strokeStyle=dark; c.stroke()
    } else {
      const open=(t%4.2)>4.07?0.12:1
      oval(c,xx,1.6,7.8,open*10.8,'#ffefcd70')
      oval(c,xx,0,7.4,open*10.6,gradient(c.createLinearGradient(xx,-10,xx,13),'#1f112d',dark,'#8a4068'))
      if(open===1){
        oval(c,xx-2.1,-4.4,2.9,2.9,'#fff')
        oval(c,xx+2.1,3,1.9,1.5,'#ffd3e7cc')
      }
    }
  }
  if(clench>0.35) {
    oval(c,0,9,5,8,dark)
  } else if(smile) {
    c.beginPath()
    c.moveTo(-10,5); c.bezierCurveTo(-9,28,9,28,10,5);c.closePath()
    c.fillStyle=dark;c.fill()
    oval(c,0,15,5,3,'#ff92a6')
  } else {
    c.beginPath()
    c.moveTo(-7,6);c.bezierCurveTo(-5,14,5,14,7,6)
    c.lineWidth=3.8;c.strokeStyle=dark;c.stroke()
  }
  c.restore()
}

function facets(c,p) {
  for(let i=0;i<8;i++) {
    const a=i*tau/8
    c.beginPath()
    c.moveTo(radius*Math.cos(a),radius*Math.sin(a))
    c.lineTo(89*Math.cos(a+tau/16),89*Math.sin(a+tau/16))
    c.lineTo(radius*Math.cos(a+tau/8),radius*Math.sin(a+tau/8))
    c.closePath()
    c.fillStyle=i%2?p.rim+'4f':'#ffffff70'
    c.fill()
    c.strokeStyle='#ffffff90'; c.lineWidth=1.3; c.stroke()
  }
}

// 贴合糖衣轮廓的透亮反光。外沿被压入时，反光和夹心一起移动。
function rim(c,shell,t,ring,start,end,width,color) {
  c.beginPath()
  const segments=Math.ceil((end-start)*24)
  for(let j=0;j<=segments;j++){
    const a=start+(end-start)*j/segments
    const w=profile(shell,a)+(shell===1?0.019*Math.sin(3*a+t*3.8):0)
    const rr=radius*w-8+offset(ring,a/tau)
    c.lineTo(rr*Math.cos(a),rr*Math.sin(a))
  }
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
}

function caustics(c,shell,t,ring,p) {
  // 两侧不同厚度的弧形反射带由同一组表面节点驱动。
  function band(from,to,depth,width,a,b) {
    const x1=Math.cos(from)*118, y1=Math.sin(from)*118
    const x2=Math.cos(to)*118, y2=Math.sin(to)*118
    c.beginPath()
    for(let i=0;i<=64;i++) {
      const k=1-Math.abs(i/32-1)
      const angle=from+(to-from)*k
      const w=profile(shell,angle)+(shell===1?0.019*Math.sin(3*angle+t*3.8):0)
      const spread=Math.sin(k*Math.PI)*(i>32?width:0)
      const r=w*radius+offset(ring,angle/tau)-depth-spread
      c.lineTo(r*Math.cos(angle),r*Math.sin(angle))
    }
    c.closePath()
    c.fillStyle=gradient(c.createLinearGradient(x1,y1,x2,y2),a,b,a)
    c.fill()
  }
  const dx=0.13*Math.sin(t*0.67)
  band(0.44+dx,1.54,10,14,'#ffffec00','#fff9b9d1')
  band(1.25,2.75-dx,13,10,'#ffe7f700','#bde5ffbd')
  band(2.58,3.79+dx,10,9,'#82f4ff00','#92caffbb')
  band(3.82,4.95+dx,9,10,'#ffffff00','#fffffcdb')
  band(5.36+dx,6.27,13,10,'#ffd1f300',p.rim+'6e')
  band(1.52+dx,2.5,24,6,'#fffef600','#fffcecde')
}

function fingerprint(c,m,p,shell) {
  const {x,y,pressure,bend}=m
  const power=clamp(Math.abs(bend)*6+pressure*0.6+m.pulse*0.5,0,1)
  if(power<0.025)return
  c.save()
  c.globalAlpha=power
  c.translate(x,y)
  c.rotate(-0.19)
  if(m.pulse>0) {
    const wave=23+(1-m.pulse)*59
    c.save()
    c.globalAlpha=m.pulse*0.78
    glaze(c,0,0,wave,0,tau,1.9,'#fffefc')
    glaze(c,0,0,wave+7,-1.85,-0.2,1.7,'#fffbe1')
    c.restore()
  }
  const d=(shell===1?57:44)+pressure*7
  const dent=c.createRadialGradient(-6,-9,1,0,0,d)
  dent.addColorStop(0,p.ink+'38')
  dent.addColorStop(0.44,p.deep+'42')
  dent.addColorStop(0.58,p.ink+'82')
  dent.addColorStop(0.74,p.light+'6a')
  dent.addColorStop(0.86,'#fffdfc95')
  dent.addColorStop(1,'#ffffff00')
  oval(c,0,0,d,d,dent)
  glaze(c,0,0,d*0.67,3.57,4.91,3.4,p.ink+'55')
  glaze(c,0,-4,d*0.85,0.66,2.1,4.2,'#fffffff0')
  oval(c,-d*0.66,d*0.48,5,2.5,'#fff',0.76)
  c.restore()
}

export function drawCandy(c,motion,shell,core,t,cracks) {
  const {cx,cy,sx,sy,x,y,sway,pressure,ring}=motion
  const p=flavors[core]
  c.save()
  c.translate(cx,cy)
  c.scale(sx,sy)
  silhouette(c,shell,radius,t,ring)
  c.fillStyle=gradient(c.createLinearGradient(-60,-145,63,137),'#fffaff','#b5f3ff',p.tint,p.rim,p.deep)
  c.fill()
  c.lineWidth=4;c.strokeStyle='#fffefbb8';c.stroke()
  c.clip()
  const glass=c.createRadialGradient(-4,1,90,0,0,146)
  for(const [position,color] of [
    [0,p.mid],[0.36,p.deep+'c2'],[0.53,p.rim+'a8'],[0.66,p.light+'97'],[0.78,'#fffdf9be'],[0.91,p.rim+'78'],[1,p.ink+'cb']
  ])glass.addColorStop(position,color)
  oval(c,0,0,160,160,glass)
  syrup(c,p,core,t,motion)
  for(let i=0;i<19;i++){
    const a=i*tau/19+t*0.08
    const d=121+Math.sin(t+i*3)*5+offset(ring,a/tau)
    bubble(c,Math.cos(a)*d,Math.sin(a)*d,1+i%7,p)
  }
  face(c,sway*0.39+x*0.042,y*0.07+8,pressure,motion.mix?.drawing,t,core)
  if(shell===2) facets(c,p)
  const edge=gradient(c.createRadialGradient(0,0,106,0,0,147),'#ffffff00','#ffffff14','#ffffcf57',p.rim+'40','#ffffffbe')
  oval(c,0,0,154,154,edge)
  caustics(c,shell,t,ring,p)
  const reflection=gradient(c.createLinearGradient(0,-132,0,-28),'#ffffffbb','#fffefe2a','#ffffff00')
  oval(c,-10,-68,110,60,reflection,-0.18)
  const swayLight=Math.cos(t*0.82)*0.057
  rim(c,shell,t,ring,0.45,1.32+swayLight,6.6,'#fffef6e8')
  rim(c,shell,t,ring,1.45,2.06,3.8,'#fffaff84')
  rim(c,shell,t,ring,2.69,3.31+swayLight,3.9,'#fff9f5ba')
  rim(c,shell,t,ring,4.56,5.18+swayLight,3.5,'#ffffffde')
  rim(c,shell,t,ring,5.68,6.13,4,'#ffffff8a')
  const drift=4*Math.cos(t*1.6)+sway*0.17
  const glint=gradient(c.createLinearGradient(-90,-110,-70,-58),'#fffafffa','#fffffff0','#fffff942')
  oval(c,-80+drift,-86,36,12,glint,-0.66)
  oval(c,-85+drift,-87,25,6,'#fffdfad6',-0.66)
  oval(c,-107+drift,-55,9.5,5.5,'#fff',-1.1)
  oval(c,89+drift,-76,19,7,'#ffffffd7',0.88)
  oval(c,110,33+drift,20,6,'#ffffffb2',-1.2)
  oval(c,-73,77,20,4,'#ffffff80',0.68)
  star(c,-71,-107,10,'#fff')
  star(c,90,72,11+2*Math.cos(3*t),'#fff')
  fingerprint(c,motion,p,shell)
  if(motion.mix)drawBeads(c,motion.mix,t)
  for(const line of cracks) {
    const {path,age}=line
    const branch=path.length===4
    const progress=clamp((age-(branch?0.052:0))*8,0,1)
    if(!progress)continue
    c.save()
    c.globalAlpha=clamp(pressure*6,0,1)
    const index=Math.ceil(progress*(path.length/2-1))
    const visible=progress===1 ? path : path.slice(0,(index+1)*2)
    stroke(c,visible,branch?1.75:2.9,p.ink+'70')
    stroke(c,visible,branch?0.9:1.5,'#fffaff')
    if(!branch&&age<0.17)star(c,visible[index*2],visible[index*2+1],5*(1-age/0.17),'#fff')
    c.restore()
  }
  c.restore()
}
