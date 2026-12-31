import {tau,clamp} from './candy.js'

export const cx=195,cy=272,radius=149
export const ingredients=[
  {name:'Jelly',light:'#fff4e0',base:'#ff719e',deep:'#c72a73',ink:'#a41b55',sound:'jelly',density:29},
  {name:'Honey',light:'#fff8b4',base:'#ffb319',deep:'#bd5013',ink:'#ac430b',sound:'drip',density:38},
  {name:'Sand',light:'#fff5ce',base:'#ecb779',deep:'#994f30',ink:'#904015',sound:'paper',density:720},
  {name:'Slime',light:'#ffd9fe',base:'#bc82fa',deep:'#6745bf',ink:'#6733ab',sound:'squish',density:54},
  {name:'Foam',light:'#e6ffff',base:'#69e4da',deep:'#1595b6',ink:'#067279',sound:'pop',density:130},
  {name:'Ferrofluid',light:'#a4edff',base:'#485396',deep:'#121633',ink:'#23336a',sound:'zip',density:54}
]

const steps=28,side=steps+1,spacing=2*radius/steps
const random=i=>Math.sin(i*257.109+42.28)*0.5+0.5

export function polar(m,r,a) {
  const spin=m.twist*(1-r/radius)**1.5+0.12*Math.sin(3*a+0.01*r+m.time*0.65)
  const angle=a+spin
  const x=Math.cos(angle)*r,y=Math.sin(angle)*r,c=m.cursor
  if(!c||r>=radius)return {x,y}
  // 拖动时带动附近的配色边界，外沿仍吸附在玻璃上。
  const shift=Math.max(0,1-((x-c.x)**2+(y-c.y)**2)/10404)
  const falloff=c.released?Math.exp(-c.age*5):1
  const weight=shift*shift*Math.min(1,(radius-r)/52)*falloff
  return {x:x+clamp(c.x-c.x0,-45,45)*weight,y:y+clamp(c.y-c.y0,-45,45)*weight}
}

export function mixture(portions) {
  const total=portions.reduce((a,b)=>a+b,0)
  const ratio=portions.map(v=>v/total)
  const active=ratio.map((_,i)=>i).filter(i=>ratio[i]>0)
  const viscosity=1+ratio[1]*1.55+ratio[3]*1.2
  const m={portions:portions.slice(),active,ratio,viscosity,time:0,twist:active.length>1?3.9:0,spin:0,
    points:[],sectors:[],marks:[],drops:[],grip:null,cursor:null,
    height:new Float32Array(side*side),speed:new Float32Array(side*side),soundDelay:0}
  let start=-0.62
  const cycles=active.length===1?1:active.length===2?3:2
  for(let k=0;k<cycles;k++)for(const id of active) {
    const span=tau*ratio[id]/cycles
    m.sectors.push({id,start,span})
    const count=Math.ceil(ingredients[id].density*ratio[id]/cycles)
    for(let n=0;n<count;n++){
      const u=n+0.5+k*733
      const r=clamp(radius*Math.sqrt((n+0.5)/count)+(id===2?(random(2*u)-0.5)*9:0),1,radius)
      const a=start+span*((u*0.618034+(id===2?random(u+7)*0.025:0))%1)
      const {x,y}=polar(m,r,a)
      m.points.push({id,r,a,x,y,vx:0,vy:0,size:random(u),pop:0})
    }
    start+=span
  }
  return m
}

export function bounded(x,y) {
  const k=Math.max(1,Math.hypot(x,y)/radius)
  return {x:x/k,y:y/k}
}

function disturb(m,x,y,dx,dy) {
  const power=Math.min(34,Math.hypot(dx,dy))
  let popped=0
  for(const p of m.points) {
    const rx=p.x-x,ry=p.y-y,d=Math.max(1,Math.hypot(rx,ry))
    if(d>63)continue
    const force=(1-d/63)**2
    const push=p.id===2?21:p.id===5?-8:8
    if(p.id===4 && d<23&&!p.pop){
      p.pop=1.8
      popped++
    }
    const amount=(power?power*0.28:1.6)*force/m.viscosity
    p.x+=(push*rx/d+dx*0.75)*amount*0.19
    p.y+=(push*ry/d+dy*0.75)*amount*0.19
    p.vx+=rx/d*amount*push
    p.vy+=ry/d*amount*push
  }
  if(m.ratio[2]||m.ratio[3]){
    m.marks.push({x,y,age:0})
    if(m.marks.length>88)m.marks.shift()
  }
  if(m.ratio[0]){
    const i=Math.round((x+radius)/spacing),j=Math.round((y+radius)/spacing)
    m.speed[j*side+i]=-280
  }
  return popped
}

export function touchMix(m,type,gx,gy,sfx) {
  if(type==='cancel'){
    m.grip=null;m.cursor=null
    return
  }
  const {x,y}=bounded(gx,gy)
  if(type==='down'){
    if(Math.hypot(gx,gy)>radius+8)return
    m.grip={x,y,x0:x,y0:y,length:0,duration:0,turn:0,dx:0,dy:0}
    m.cursor={x,y,age:0,released:false,x0:x,y0:y,vx:0,vy:0}
    disturb(m,x,y,0,0)
    sfx(ingredients[m.active[m.active.length-1]].sound,0.79)
    return
  }
  const g=m.grip
  if(!g)return
  const dx=x-g.x,dy=y-g.y
  const distance=Math.hypot(dx,dy)
  if(distance>0) {
    const delta=Math.atan2(g.x*y-g.y*x,g.x*x+g.y*y)
    if(Math.min(Math.hypot(g.x,g.y),Math.hypot(x,y))>28&&Math.abs(delta)<2.25) {
      g.turn+=delta
      m.twist=clamp(m.twist+delta*1.5,-18,18)
      m.spin=clamp(m.spin+delta*1.7,-5,5)
    }
    // 按路径补采样，快速横划和逐帧慢拖都能激起沿途材料。
    const count=Math.ceil(distance/9)
    let pops=0
    for(let n=1;n<=count;n++)pops+=disturb(m,g.x+dx*n/count,g.y+dy*n/count,dx/count,dy/count)
    if(m.soundDelay<=0&&(pops||Math.floor(g.length/71)!==Math.floor((g.length+distance)/71))){
      sfx(pops?'pop':m.ratio[2]?'paper':m.ratio[1]?'drip':'tick',0.56)
      m.soundDelay=0.09
    }
    g.length+=distance
    g.x=x;g.y=y;g.dx=x-g.x0;g.dy=y-g.y0
    m.cursor.x=x;m.cursor.y=y
  }
  if(type==='up'){
    m.grip=null
    m.cursor.released=true;m.cursor.age=0
    if(m.ratio[0]&&g.duration>0.24)sfx('jelly',0.55)
    return g
  }
}

export function waveAt(m,x,y) {
  const i=clamp(Math.round((x+radius)/spacing),0,steps)
  const j=clamp(Math.round((y+radius)/spacing),0,steps)
  return m.height[j*side+i]
}

function wave(m,dt) {
  // 弹性夹心在四邻域传递压痕，边缘固定在玻璃皿。
  const {grip:g,height:h,speed:v}=m
  for(let y=1;y<steps;y++)for(let x=1;x<steps;x++){
    const i=y*side+x
    const delta=h[i+1]+h[i-1]+h[i+side]+h[i-side]-4*h[i]
    const force=g?-3100*Math.max(0,1-Math.hypot(x*spacing-radius-g.x,y*spacing-radius-g.y)/40):0
    v[i]+=((delta*560-52*h[i]+force)/m.viscosity-v[i]*6*m.viscosity)*dt
  }
  for(let i=0;i<h.length;i++)h[i]=clamp(h[i]+v[i]*dt,-28,28)
}

function advancePoint(p,m,dt) {
  const {grip:g}=m
  const anchor=polar(m,p.r,p.a)
  const id=p.id
  let k=[128,15,0.12,2.2,12,60][id]
  const drag=[9,13,9,12,10,13][id]*Math.sqrt(m.viscosity)
  let x=anchor.x,y=anchor.y
  if(id===0)y+=waveAt(m,x,y)
  if(id===1)y+=Math.sin(m.time+p.a)*7
  if(id===2){
    y+=31
    // 混入磁流体后，沙粒受触点牵引。蜂蜜和软泥让散开的颗粒更快停下。
    if(g&&m.ratio[5]){
      const d=Math.hypot(p.x-g.x,p.y-g.y)
      const attraction=m.ratio[5]*Math.max(0,1-d/113)
      k+=43*attraction
      x=g.x;y=g.y
    }
  }
  if(id===4&&p.pop>0)p.pop=Math.max(0,p.pop-dt)
  if(id===5&&g) {
    // 磁性微粒沿场线聚成环，离指后退回原位。
    const a=p.a*7.4+p.r*0.17+m.time*0.7
    x=g.x+(17+p.size*50)*Math.cos(a)
    y=g.y+(17+p.size*50)*Math.sin(a)
    k=158
  }
  p.vx+=(k*(x-p.x)-drag*p.vx)*dt
  p.vy+=(k*(y-p.y)-drag*p.vy)*dt
  p.x+=p.vx*dt;p.y+=p.vy*dt
  const d=Math.hypot(p.x,p.y)
  if(d>radius){
    p.x*=radius/d;p.y*=radius/d
    p.vx*=0.36;p.vy*=0.36
  }
}

export function advanceMix(m,elapsed,gestureTime=elapsed) {
  if(!(elapsed>0))return
  const g=m.grip,c=m.cursor
  if(g)g.duration+=gestureTime
  m.time+=elapsed
  m.soundDelay=Math.max(0,m.soundDelay-elapsed)
  if(c){
    c.age+=elapsed
    if(c.released&&c.age>0.83)m.cursor=null
    if(g&&m.ratio[1]&&g.dy<-24&&Math.floor(c.age*5)!==Math.floor((c.age-elapsed)*5)){
      m.drops.push({x:g.x,y:g.y,vy:37,size:4+random(g.duration)*4})
    }
  }
  for(const d of m.drops){d.vy+=elapsed*488*(1+m.ratio[2])/m.viscosity;d.y+=d.vy*elapsed}
  m.drops=m.drops.filter(d=>d.y<radius)
  for(const p of m.marks)p.age+=elapsed
  m.marks=m.marks.filter(p=>p.age<7)
  const steps=Math.ceil(Math.min(elapsed,0.25)*90)
  const dt=Math.min(elapsed,0.25)/steps
  for(let n=0;n<steps;n++){
    m.twist=clamp(m.twist+m.spin*dt,-18,18)
    m.spin*=Math.exp(-dt*4*m.viscosity)
    if(m.ratio[0])wave(m,dt)
    if(c&&c.released){
      c.vx+=((c.x0-c.x)*61/m.viscosity-c.vx*12)*dt
      c.vy+=(((c.y0-c.y)*61+620)/m.viscosity-c.vy*12)*dt
      c.x+=c.vx*dt;c.y+=c.vy*dt
    }
    for(const p of m.points)advancePoint(p,m,dt)
  }
  if(elapsed>=2){
    m.height.fill(0);m.speed.fill(0);m.spin=0
    for(const p of m.points)p.pop=0
  }
}
