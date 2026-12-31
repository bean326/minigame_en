import { clamp, radius, tau, centerX, centerY, profile, shells } from './candy.js'

const count=48
const points=Array.from({length:count},(_,i)=>[Math.cos(i*tau/count),Math.sin(i*tau/count)])

export function makeBody() {
  return {
    cx:centerX,cy:centerY,sx:1,sy:1,x:0,y:0,targetX:0,targetY:0,sway:0,pressure:0,bend:0,speed:0,down:false,
    ring:new Float32Array(count),velocity:new Float32Array(count),target:new Float32Array(count),
    pulse:0
  }
}

export function touch(body,x,y) {
  const dx=(x-body.cx)/body.sx, dy=(y-body.cy)/body.sy
  const distance=Math.max(1,Math.hypot(dx,dy)/(radius*0.88))
  body.targetX=dx/distance
  body.targetY=dy/distance
  if(!body.down){
    body.x=body.targetX
    body.y=body.targetY
  }
}

// 轻点即使刚好落在两帧之间，也会激起一次衰减的回弹和局部压痕。
export function poke(m,shell) {
  m.pulse=1
  m.speed=Math.min(7,m.speed+[2.8,4.6,2.1][shell])
  const force=[158,312,82][shell]
  for(let i=0;i<count;i++){
    const [x,y]=points[i]
    const d=(x*radius-m.x)**2+(y*radius-m.y)**2
    m.velocity[i]=Math.max(-490,m.velocity[i]-force*Math.exp(-d/4200))
  }
}

// 触点附近压入，其余方向分摊被挤出的体积，外缘通过相邻弹簧传递涟漪。
export function advanceBody(body,shell,t,dt,entry) {
  const m=body
  const step=clamp(dt,0,0.08)
  m.pulse=Math.max(0,m.pulse-step*2.8)
  const follow=1-Math.exp(-step*32)
  m.x+=(m.targetX-m.x)*follow
  m.y+=(m.targetY-m.y)*follow
  const pushed=m.down || !!m.chain
  const target=m.chain ? m.chain.force*shells[shell].squash : m.down?(0.32+0.68*m.pressure)*shells[shell].squash:0
  const {ring,velocity}=m
  let sum=0
  if(pushed) {
    for(let i=0;i<count;i++) {
      const [x,y]=points[i]
      const r=radius*profile(shell,i*tau/count)
      const dist2=(r*x-m.x)**2+(r*y-m.y)**2
      const compression=Math.exp(-dist2/(shell===1?4800:3000))
      m.target[i]=-compression*target*radius*(shell===1?0.91:0.82)
      sum+=m.target[i]
    }
  }
  const steps=Math.ceil(step*120)
  const drag=pushed?32:shell===1?12:21
  for(let n=0;n<steps;n++) {
    const h=step/steps
    m.speed+=((target-m.bend)*450-m.speed*drag)*h
    m.bend+=m.speed*h
    for(let i=0;i<count;i++) {
      const neighbor=ring[(i+1)%count]+ring[(i+count-1)%count]-2*ring[i]
      const goal=pushed?m.target[i]-sum/count:0
      velocity[i]+=((goal-ring[i])*580+neighbor*760-velocity[i]*drag)*h
    }
    for(let i=0;i<count;i++)ring[i]+=velocity[i]*h
  }
  m.sway+=((pushed?m.x*0.38:0)-m.sway)*(1-Math.exp(-step*14))
  const arrive=1-0.5*(1-entry)**3+0.075*Math.sin(entry*Math.PI)
  m.cx=centerX+m.sway*0.22
  m.cy=centerY+4*Math.sin(t*1.82)+m.bend*61
  m.sx=arrive*(1+m.bend*0.46)
  m.sy=arrive*(1-m.bend*0.75)
  if(m.chain) {
    const bounce=Math.sin(Math.PI*m.chain.progress)**2
    m.cx-=m.chain.x*0.18*bounce
    m.cy-=15*bounce
  }
}

export function offset(ring,k) {
  if(!ring)return 0
  const f=k*count
  const i=Math.floor(f),part=f-i
  return ring[i%count]*(1-part)+ring[(i+1)%count]*part
}
