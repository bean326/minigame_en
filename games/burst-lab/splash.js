import {flavors,tau,clamp} from './candy.js'
import {face} from './glass.js'
import {gradient,oval,stroke,star,ingredient} from './shapes.js'

const spectrum=[0,1,2,5,3].map(i=>flavors[i])

function droplet(c,p,x,y,r,tilt=0,stretch=1) {
  c.save()
  c.translate(x,y)
  c.rotate(tilt)
  c.scale(1,stretch)
  const g=gradient(c.createRadialGradient(-0.4*r,-0.46*r,0,0,0,r),p.light,p.mid,p.mid,p.deep)
  oval(c,0,0,r,r,g)
  oval(c,-0.34*r,-0.54*r,r*0.33,r*0.16,'#ffffffda',-0.5)
  oval(c,0.3*r,0.62*r,0.32*r,0.1*r,'#fff5b18a',-0.5)
  c.restore()
}

// 连接两端的三段曲线模拟液颈；接近分离时缩细中段并下垂。
function filament(c,p,x1,y1,x2,y2,w,r,tension,gleam) {
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)
  if(len<5)return
  c.save()
  c.translate(x1,y1)
  c.rotate(Math.atan2(dy,dx))
  const sag=dx*0.12
  const h=len*0.54
  const neck=Math.max(0.65,r*0.54*tension)
  const end=r*0.72
  c.beginPath()
  c.moveTo(0,-w)
  c.bezierCurveTo(len*0.22,-w*0.25,h*0.65,sag-neck,h,sag-neck)
  c.bezierCurveTo(h+0.24*len,sag-neck,len-r,-end,len,-end)
  c.lineTo(len,end)
  c.bezierCurveTo(len-r,end,h+0.24*len,sag+neck,h,sag+neck)
  c.bezierCurveTo(h*0.65,sag+neck,len*0.22,w*0.25,0,w)
  c.closePath()
  c.fillStyle=gradient(c.createLinearGradient(0,0,len,0),p.mid,p.mid,p.deep,p.light,p.mid)
  c.fill()
  if(gleam) {
    c.beginPath(); c.moveTo(2,-w*0.64)
    c.bezierCurveTo(len*0.22,-w*0.14,h*0.65,sag-neck*0.53,h,sag-neck*0.53)
    c.quadraticCurveTo(h+0.24*len,sag-neck*0.53,len-r,-end*0.57)
    c.lineWidth=Math.min(3.1,r*0.14);c.strokeStyle='#fffdddab';c.stroke()
  }
  c.restore()
}

function drawPieces(c,pieces,shell) {
  for(const q of pieces) {
    if(q.size<0.35 || q.x < -28 || q.x>418 || q.y<64) continue
    c.save()
    c.translate(q.x,q.y)
    c.rotate(q.angle)
    c.scale(q.size,q.size)
    if(q.shard && shell!==1) {
      c.scale(0.18+Math.abs(Math.cos(q.age*q.spin))*0.82,1)
      c.beginPath()
      c.moveTo(-0.72,-0.72);c.lineTo(1,-0.48)
      c.lineTo(shell===2?0.1:0.55,0.9);c.lineTo(-0.41,0.66);c.closePath()
      c.fillStyle=gradient(c.createLinearGradient(0,-0.72,0,1),'#fffdf7ed',q.color+'bb',q.color+'f0')
      c.fill()
      c.lineWidth=0.094;c.strokeStyle='#ffffffda';c.stroke()
      stroke(c,[-0.72,-0.72,0,0.48,1,-0.48],0.078,'#ffffffb7')
    } else {
      oval(c,0,0,1,0.8,q.color)
      oval(c,-0.22,-0.35,0.37,0.16,'#ffffffe0',-0.4)
    }
    c.restore()
  }
}

function syrupBody(c,p,core,f,t) {
  c.save()
  c.translate(f.x,f.y)
  const splash=f.impact<0 ? 0 : Math.exp(-(f.age-f.impact)*7)
  const first=Math.sin(clamp(f.age*9.5,0,Math.PI))
  const outline=()=> {
    c.beginPath()
    for(let i=0;i<144;i++){
      const a=tau*i/144
      const wave=Math.sin(a*9+t*1.7)*0.06+Math.sin(a*5-t*1.2)*0.08
      const r=1+wave*(1-0.55*splash)+Math.sin(12*a-2*t)*(first*0.21+splash*0.13)
      const x=f.rx*Math.cos(a)*r
      let y=f.ry*Math.sin(a)*r
      if(y<0 && f.pull) {
        const root=clamp(f.pull.anchor,100,290)-f.x
        const height=clamp((f.y-f.pull.y-28)*0.32,0,25)
        y-=height*Math.exp(-((x-root)**2)/704)
      }
      if(i===0)c.moveTo(x,y)
      else c.lineTo(x,y)
    }
    c.closePath()
  }
  const g=core===6 || f.prism ? gradient(c.createLinearGradient(-129,-10,116,4),'#ff97ce','#ffd664','#72ffcd','#70daff','#956aff','#ff8aba')
    : gradient(c.createLinearGradient(0,-f.ry,0,f.ry),p.light,p.mid,p.mid,p.deep)
  outline()
  c.fillStyle=g;c.fill()
  c.strokeStyle='#ffffffd9';c.lineWidth=2.4;c.stroke()
  c.clip()
  oval(c,20,5,f.rx*1.3,f.ry*1.7,gradient(c.createRadialGradient(-10,15,0,-2,5,99),p.light+'aa',p.light+'00'))
  oval(c,-f.rx*0.54,-f.ry*0.34,23,3.2,'#fffffebd',-0.14)
  oval(c,-f.rx*0.78,-f.ry*0.19,4,2.5,'#fffef8dc')
  oval(c,44,f.ry*0.55,17,2.4,'#ffffffae',-0.1)
  for(let i=0;i<4;i++) {
    const x=(i%2===0?-1:1)*(f.rx*(0.38+0.14*i)+Math.sin(t*0.9+i)*6)
    const y=Math.sin(t*2+i*8)*f.ry*0.4
    if(i===1)ingredient(c,core,x,y,Math.min(15,f.ry*0.38),Math.cos(t)*0.3)
    else {
      oval(c,x,y,4+i,4,p.deep+'52')
      oval(c,x-1,y-1,2,1,'#fffbe6')
    }
  }
  for(const ripple of f.ripples) {
    const progress=ripple.age/0.36
    c.globalAlpha=clamp(1-progress,0,1)
    c.beginPath();c.ellipse(ripple.x-f.x,-1,(0.6+progress)*ripple.r*1.6,2+progress*5,0,0,tau)
    c.strokeStyle='#fff8da';c.lineWidth=1.6;c.stroke()
  }
  c.globalAlpha=1
  const scale=0.68+clamp((f.ry-27)/68,0,1)*0.26
  c.scale(scale,scale)
  face(c,0,-5,0,true,t,core)
  c.restore()
}

function drawnPull(c,p,f) {
  const d=f.pull
  const tension=clamp(1-Math.hypot(d.x-d.anchor,d.y-f.y)/345,0.1,1)
  const offset=32+Math.abs(d.x-d.anchor)*0.05
  const anchor=clamp(d.anchor,100,290)
  for(const k of [-1,1]) {
    const root=clamp(anchor+offset*k,90,300)
    filament(c,f.prism?(k<0?flavors[1]:flavors[3]):p,root,f.y-4,d.x+k*12,d.y+2,10,6,tension,false)
  }
  filament(c,p,anchor,f.y-7,d.x,d.y,26,d.r*1.3,tension,true)
}

export function paintFlow(c,f,pieces,core,shell,t) {
  const p=flavors[core]
  for(const d of f.drops) {
    const tint=f.prism?spectrum[d.tint%spectrum.length]:p
    if(d.connected && d.neck>0) {
      filament(c,tint,d.baseX,d.baseY,d.x,d.y,d.r*1.48,d.r,d.neck,true)
    }
    droplet(c,tint,d.x,d.y,d.r,Math.atan2(-d.vx,d.vy),1+Math.min(Math.hypot(d.vx,d.vy)/1300,0.34))
    if(d.fruit){
      ingredient(c,core,d.x,d.y,d.r*0.8,d.age*6)
      star(c,d.x+15,d.y-12,7,'#fff')
    }
  }
  const finger=f.prism && f.pull?spectrum[Math.floor(f.pull.x/43)%spectrum.length]:p
  if(f.pull && f.pull.y<f.y-18)drawnPull(c,finger,f)
  drawPieces(c,pieces,shell)
  syrupBody(c,p,core,f,t)
  if(f.pull) {
    const d=f.pull
    droplet(c,finger,d.x,d.y,d.r,0,1.04)
    star(c,d.x+12,d.y-15,4+2*Math.sin(t*6),'#fff')
  }
}
