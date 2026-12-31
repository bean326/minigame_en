import { clamp, floorY, rand, tau, centerX } from './candy.js'

// 黏度控制拉丝断开时间和液滴大小。落盘后，二次激起的小滴重新并入糖浆。
const viscosity=[1,0.84,0.68,1.1,1.32,0.77,1.18]
const gravity=1120

function launch(out,impact) {
  const n=impact?8:10
  for(let i=0;i<n;i++) {
    const a=impact?Math.PI*(1+(i+0.5)/n):(i+0.3)*tau/n
    const dx=Math.cos(a), dy=Math.sin(a)
    const speed=rand(180,305)
    const r=rand(6,12)*out.viscosity
    out.drops.push({
      x:out.x+dx*out.rx*(impact?0.84:0.81),y:out.y+dy*out.ry*(impact?0.44:0.80),
      vx:dx*speed*(impact?0.57:1)+out.vx,vy:dy*speed-(impact?65:120),
      r,age:0,tint:i,stretch:rand(104,167)*out.viscosity,
      separation:rand(0.26,0.58)*out.viscosity,connected:true,neck:0
    })
  }
}

export function makeFlow(m,core) {
  const f={
    age:0,x:m.cx,y:m.cy,rx:m.sx*99,ry:m.sy*96,vx:-m.x*0.46,vy:-76,
    startW:m.sx*99,startH:m.sy*96,impact:-1,viscosity:viscosity[core],
    drops:[],ripples:[],pull:null,jet:0
  }
  if(m.chain){
    const {x,y}=m.chain
    f.vx=-x*1.18
    f.vy=-91-y*0.75
    f.effect=Math.abs(x)>Math.max(46,Math.abs(y)) ? (x>0?'Splash left':'Splash right')
      : y>46?'Sky high':y< -46?'Power dive':'Supernova'
  }
  launch(f,false)
  return f
}

function impact(f,x,r) {
  f.ripples.push({x,r,age:0})
}

export function lift(f,x,y) {
  if(f.impact<0 || f.age-f.impact<0.15)return false
  if(Math.abs(x-f.x)>f.rx+12 || Math.abs(y-f.y)>f.ry+18) return false
  f.pull={x,y,vx:0,vy:0,r:21,held:true,anchor:x,goalX:x,goalY:y,release:0}
  stretch(f,x,y)
  return true
}

export function stretch(f,x,y) {
  const d=f.pull
  if(!d?.held)return
  d.goalX=clamp(x,27,363)
  d.goalY=clamp(y,146,418)
}

// 轻点流心喷出一小束带夹心的液滴，拖动仍交给提拉手势。
export function fountain(f,x) {
  f.pull=null
  f.jet=0.82
  const anchor=clamp(x,73,317)
  const bias=(centerX-anchor)*0.57
  f.drops=f.drops.filter(d=>!d.spray)
  impact(f,anchor,20)
  for(let i=-4;i<=4;i++){
    f.drops.push({
      x:anchor+i*1.8,y:f.y-24,vx:i*35+bias,vy:-425+Math.abs(i)*57,
      r:i===0?16:rand(4,8),age:0,connected:true,neck:0,stretch:64,
      separation:0.27*f.viscosity,spray:true,fruit:i===0,tint:i+4
    })
  }
}

function advancePull(f,h) {
  const d=f.pull
  if(!d)return
  if(d.held) {
    d.vx+=((d.goalX-d.x)*1150-d.vx*53)*h
    d.vy+=((d.goalY-d.y)*1150-d.vy*53)*h
    // 拉长后从指尖滴下糖浆。越黏的夹心断得越慢。
    if(d.y<f.y-82){
      d.release+=h
      if(d.release>=0.42*f.viscosity) {
        d.release=0
        f.drops.push({x:d.x,y:d.y+d.r*0.48,vx:rand(-64,64),vy:24,r:rand(4,7),age:0,connected:false,tint:Math.floor(d.x/43)})
      }
    }
  } else {
    d.vx+=((d.anchor-d.x)*34-d.vx*8)*h
    d.vy+=(gravity*1.4+(f.y-d.y)*13)*h
  }
  d.x=clamp(d.x+d.vx*h,25,365)
  d.y=clamp(d.y+d.vy*h,134,430)
  d.r=24-Math.hypot(d.x-d.anchor,d.y-f.y)*0.022
  if(!d.held && d.y>=f.y-d.r*0.34) {
    impact(f,d.x,20)
    f.pull=null
  }
}

// 从液面边缘到液滴的黏连根部；颈部随长度变细，直到达到断裂阈值。
function advanceDrop(f,d,h) {
  d.age+=h
  d.x+=d.vx*h
  d.vy+=gravity*h
  d.y+=d.vy*h
  if(d.y>=floorY-d.r || d.x<-24 || d.x>414) {
    if(d.x>27 && d.x<363)impact(f,d.x,d.r)
    return false
  }
  const dx=d.x-f.x, dy=d.y-f.y
  const r=Math.hypot(dx/f.rx,dy/f.ry)
  if(r<0.96 && d.age>0.15 && d.vy>0) {
    impact(f,d.x,d.r)
    return false
  }
  if(d.connected) {
    const u=0.84/Math.max(1,r)
    d.baseX=f.x+dx*u
    d.baseY=f.y+dy*u
    const len=Math.hypot(d.x-d.baseX,d.y-d.baseY)
    d.neck=1-Math.max(len/d.stretch,d.age/d.separation)
    if(d.neck<=0)d.connected=false
    else {
      const tension=0.28+1/f.viscosity
      d.vx-=tension*(d.x-d.baseX)*h
      d.vy-=tension*(d.y-d.baseY)*h
    }
  }
  return true
}

export function advanceFlow(f,dt) {
  if(!(dt>0))return
  f.jet=Math.max(0,f.jet-dt)
  // 只对活跃的短暂飞溅求解。长时间卡顿直接收束到平静的液面。
  if(dt>=2) {
    f.impact=0; f.age+=dt; f.x=centerX; f.y=floorY-21
    f.rx=136; f.ry=27; f.drops=[]; f.ripples=[]
    if(f.pull?.held) {
      f.pull.x=f.pull.goalX;f.pull.y=f.pull.goalY;f.pull.vx=f.pull.vy=0
    } else f.pull=null
    return
  }
  if(f.age>2 && !f.pull && !f.ripples.length && !f.drops.length){
    f.age+=dt
    return
  }
  const n=Math.ceil(dt*120),h=dt/n
  for(let i=0;i<n;i++) {
    f.age+=h
    if(f.impact<0) {
      f.vy+=gravity*h
      f.x+=f.vx*h
      f.y+=f.vy*h
      const expansion=Math.sin(Math.min(f.age*9,Math.PI))
      f.rx=f.startW*(1+0.07*expansion)
      f.ry=f.startH*(1+0.06*expansion)
      if(f.y+f.ry>=floorY) {
        f.impact=f.age
        f.vx=0;f.vy=0
      }
    } else {
      const u=f.age-f.impact
      f.x+=(centerX-f.x)*(1-Math.exp(-h*10))
      const swell=Math.exp(-u*10)*Math.cos(u*16)
      f.rx=136+(f.startW-136)*swell
      f.ry=27+(f.startH-27)*swell
      f.y=floorY-f.ry+6*(1-swell)
      if(u>=0.105 && u-h<0.105)launch(f,true)
    }
    for(let j=f.drops.length-1;j>=0;j--)if(!advanceDrop(f,f.drops[j],h)) f.drops.splice(j,1)
    for(let j=f.ripples.length-1;j>=0;j--){
      const ripple=f.ripples[j]
      ripple.age+=h
      if(ripple.age>0.36)f.ripples.splice(j,1)
    }
    advancePull(f,h)
  }
}
