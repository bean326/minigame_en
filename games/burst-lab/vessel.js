import {tau,clamp} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'
import {ingredients,polar,radius,waveAt} from './mixture.js'

export function pearl(c,x,y,r,p) {
  const grad=gradient(c.createRadialGradient(x-r*0.32,y-r*0.45,0,x,y,r),p.light,p.base,p.base,p.deep)
  oval(c,x,y,r,r,grad)
  oval(c,x-r*0.33,y-r*0.57,r*0.34,r*0.15,'#fffc',-0.52)
  glaze(c,x,y,r*0.87,0.52,1.6,r*0.077,'#fff7')
}

function foam(c,x,y,r) {
  if(r<0.2)return
  oval(c,x,y,r,r,gradient(c.createRadialGradient(x-r*0.3,y-r*0.32,0,x,y,r),
    '#f3fffe8a','#d0f6ff95','#e1ecff87','#8abde897','#fefcffff'))
  oval(c,x-r*0.33,y-r*0.4,r*0.29,r*0.16,'#fff',-0.56)
  glaze(c,x,y,r*0.76,0.69,1.83,r*0.12,'#fff5c5cf')
}

function needle(c,x,y,h,w,a) {
  c.save()
  c.translate(x,y);c.rotate(a)
  c.beginPath()
  c.moveTo(-w,2)
  c.quadraticCurveTo(-w*0.37,-h*0.39,0,-h)
  c.quadraticCurveTo(w*0.4,-h*0.32,w,2)
  c.quadraticCurveTo(0,w*0.31,-w,2)
  c.fillStyle=gradient(c.createLinearGradient(-w*0.47,0,w*0.48,0),'#10152f','#5f8bdb','#cbeaff','#283861','#090d24')
  c.fill()
  c.restore()
}

export function sample(c,id,x,y,r) {
  const p=ingredients[id]
  c.save();c.translate(x,y);c.scale(r/20,r/20)
  if(id===0) {
    pearl(c,0,0,18,p)
    star(c,6,-2,6,'#ffffde')
  } else if(id===1){
    c.beginPath();c.moveTo(0,-21)
    c.bezierCurveTo(2,-14,16,-5,15,5)
    c.bezierCurveTo(14,25,-14,25,-15,5)
    c.bezierCurveTo(-16,-6,-4,-12,0,-21)
    c.fillStyle=gradient(c.createLinearGradient(-4,-18,4,18),p.light,p.base,p.deep)
    c.fill()
    oval(c,-6,1,2.8,6,'#fff9c4',0.42)
  } else if(id===2) {
    for(let i=0;i<64;i++){
      const u=i*2.39,d=18*Math.sqrt(i/64)
      oval(c,Math.cos(u)*d,Math.sin(u)*d,2.6,2,[p.base,p.deep,'#ffc56c','#ffebba'][i%4],u)
    }
  } else if(id===3){
    for(let i=0;i<3;i++) {
      const a=i*2.09
      pearl(c,Math.cos(a)*7,Math.sin(a)*7,12,p)
    }
  } else if(id===4){
    for(const [xx,yy,s] of [[-7,-8,10],[8,-4,10],[0,7,12]]){
      oval(c,xx,yy,s,s,p.base)
      foam(c,xx,yy,s)
    }
  } else {
    for(let i=0;i<10;i++)needle(c,0,0,20,9,i*tau/10)
    pearl(c,0,0,10,p)
  }
  c.restore()
}

function layer(c,m,sector) {
  const {id,start,span}=sector
  const p=ingredients[id]
  if(span>=tau) {
    c.beginPath();c.arc(0,0,radius,0,tau)
  }else {
    c.beginPath()
    for(let i=0;i<=37;i++){
      const q=polar(m,i*radius/37,start)
      c.lineTo(q.x,q.y)
    }
    for(let i=1;i<=32;i++){
      const q=polar(m,radius,start+i*span/32)
      c.lineTo(q.x,q.y)
    }
    for(let i=37;i>=0;i--){
      const q=polar(m,i*radius/37,start+span)
      c.lineTo(q.x,q.y)
    }
    c.closePath()
  }
  const body=c.createRadialGradient(-53,-84,0,-3,-2,158)
  if(id===5)gradient(body,'#6379b8','#172144','#45517a','#0f1232','#101426')
  else gradient(body,p.light,p.base,p.base,p.deep)
  c.fillStyle=body;c.fill()
  c.strokeStyle=p.base;c.lineWidth=0.9;c.stroke()
  if(span<tau){
    c.beginPath()
    for(let i=0;i<=37;i++){
      const q=polar(m,i*radius/37,start+span*0.08)
      c.lineTo(q.x,q.y)
    }
    c.strokeStyle='#ffffff68';c.lineWidth=2.5;c.stroke()
  }
}

function gel(c,m){
  for(let i=0;i<6;i++){
    const r=14+i*23+2*Math.sin(i+m.time*2)
    c.beginPath()
    for(let k=0;k<=78;k++) {
      const a=k/78*tau
      const d=r+Math.sin(5*a+0.9*m.time+i)*5+Math.cos(3*a-m.time)*4
      const x=Math.cos(a)*d,y=Math.sin(a)*d
      const h=waveAt(m,x,y)
      c.lineTo(x+h*0.44*Math.cos(a),y+h)
    }
    c.strokeStyle=i%2?'#fff9e63e':'#b6236b19';c.lineWidth=i%2?1.8:5;c.stroke()
  }
  const touch=m.cursor
  if(touch){
    const d=Math.min(1,touch.age*3.8)
    if(touch.released)c.globalAlpha*=1-Math.min(1,touch.age*1.35)
    const x=touch.released?touch.x0:touch.x,y=touch.released?touch.y0:touch.y
    const r=31+d*19
    const dent=gradient(c.createRadialGradient(x,y,0,x,y,r),'#ab1d7640','#8d175489','#ffd7ddcb','#ffffff00')
    oval(c,x,y,r,r,dent)
    for(let i=0;i<3;i++)glaze(c,x,y,r+8+i*13+d*14,0,tau,2,'#fff9')
  }
}

function streaks(c,m){
  const isSand=m.ratio[2]>=m.ratio[3]
  for(let i=0;i<m.marks.length;i++){
    const a=m.marks[i]
    const r=isSand?12:25
    const fade=1-a.age/7
    c.globalAlpha=fade*0.75
    const v=c.createRadialGradient(a.x,a.y+2,0,a.x,a.y,r)
    if(isSand)gradient(v,'#834821bf','#a56338bd','#ffd48678','#ffd48600')
    else gradient(v,'#6631aba4','#6233aa83','#fbdafe7b','#ffd1ff00')
    oval(c,a.x,a.y,r,r,v)
    if(i%4===1)glaze(c,a.x,a.y,r*0.83,0.9,2.4,1.8,'#fff9')
  }
}

function honey(c,m) {
  const p=ingredients[1]
  for(const d of m.drops)pearl(c,d.x,d.y,d.size,p)
  const t=m.cursor
  if(!t)return
  if(t.released)c.globalAlpha*=clamp(1-t.age*1.75,0,1)
  c.translate(t.x0,t.y0)
  const dx=t.x-t.x0,dy=t.y-t.y0,len=Math.hypot(dx,dy)
  c.rotate(Math.atan2(dy,dx))
  const r=20+11*m.ratio[1]
  for(const k of [-1,1,0]){
    c.save()
    c.translate(0,k*r*0.85)
    const w=k===0?r:r*0.38
    const neck=w*clamp(19/Math.max(1,len),0.11,0.73)
    const sag=dx*0.084
    c.beginPath()
    c.moveTo(0,-w)
    c.bezierCurveTo(w*0.66,-neck,len*0.36,sag-neck,len*0.5,sag-neck)
    c.bezierCurveTo(len*0.73,sag-neck,len-w*0.38,-neck,len,-w)
    c.lineTo(len,w)
    c.bezierCurveTo(len-w*0.38,neck,len*0.73,sag+neck,len*0.5,sag+neck)
    c.bezierCurveTo(len*0.36,sag+neck,w*0.66,neck,0,w)
    c.fillStyle=gradient(c.createLinearGradient(0,-neck*1.5,0,neck*1.5),'#a7450c','#ffad0a','#fff59a','#ffb72a','#bd520d')
    c.fill()
    c.restore()
  }
  pearl(c,0,0,r,p)
  pearl(c,len,0,r*0.85,p)
}

function magnetic(c,m) {
  const x=m.grip?.x??0,y=m.grip?.y??0
  const strength=m.grip?1:Math.max(m.ratio[5],0.45)
  c.translate(x,y);c.scale(strength,strength)
  for(let i=0;i<32;i++) {
    const a=i*tau/32+m.time*0.16
    const h=47+27*Math.cos(9*a+m.time*2)
    needle(c,Math.sin(a)*16,-Math.cos(a)*16,h,14,a)
  }
  pearl(c,0,0,28,ingredients[5])
}

function flecks(c,m) {
  for(const q of m.points){
    const {id,x,y,size}=q
    const p=ingredients[id]
    if(id===0){
      if(size<0.28)star(c,x,y,4+size*12,'#fffad3')
      else {
        oval(c,x,y,6*size,6*size,'#ffffff44')
        glaze(c,x,y,5*size,3.32,4.89,1.5,'#fffb')
      }
    }else if(id===1){
      const r=2+size*8
      c.beginPath()
      for(let i=0;i<6;i++)c.lineTo(x+r*Math.cos(i*tau/6),y+r*Math.sin(i*tau/6))
      c.closePath();c.strokeStyle='#fff6a886';c.lineWidth=1.3;c.stroke()
      if(size>0.79)oval(c,x-3,y-4,2,1.4,'#fff')
    }else if(id===2){
      const r=1.1+size*1.9
      oval(c,x,y,r,r*0.82,size<0.21?'#965529ac':size<0.66?'#ffd180':'#fff3c0',q.a)
    }else if(id===3){
      const r=size*18+4
      oval(c,x,y,r*1.4,r*0.54,'#773cb737',q.a)
      oval(c,x-2,y-3,r*1.43,r*0.49,'#ffd6f96a',q.a)
    }else if(id===4){
      const r=(7+size*15)*(1+0.04*Math.cos(4*m.time+q.r))
      if(q.pop>1.51)glaze(c,x,y,r*(2.8-q.pop),0,tau,2,'#fff')
      else if(q.pop<0.61)foam(c,x,y,r*(1-q.pop/0.61))
    }else pearl(c,x,y,2+size*9,p)
  }
}

export function paintVessel(c,m) {
  oval(c,0,9,165,163,'#522c9d37')
  oval(c,0,3,164,164,gradient(c.createLinearGradient(-125,-120,120,147),'#efffff','#a18aec','#fff','#86c6ed','#8159c5'))
  glaze(c,0,0,162,0,tau,3,'#fff')
  oval(c,0,0,158,158,gradient(c.createLinearGradient(0,-160,0,160),'#a9b2dc','#f1fcff','#a0cae4','#fff'))
  glaze(c,0,0,152,0,tau,3,'#fff')
  c.save()
  c.beginPath();c.arc(0,0,radius,0,tau);c.clip()
  for(const sector of m.sectors)layer(c,m,sector)
  if(m.ratio[0]){c.save();c.globalAlpha=Math.sqrt(m.ratio[0]);gel(c,m);c.restore()}
  flecks(c,m)
  if(m.marks.length){c.save();streaks(c,m);c.restore()}
  if(m.ratio[5]){c.save();magnetic(c,m);c.restore()}
  if(m.ratio[1]){c.save();honey(c,m);c.restore()}
  const edge=gradient(c.createRadialGradient(0,0,106,0,0,radius),'#ffffff00','#ffffff0f','#36226542','#ffffff68')
  oval(c,0,0,radius,radius,edge)
  glaze(c,0,0,140,3.68,4.56,6,'#fff9')
  glaze(c,0,0,139,0.3,0.75,4,'#fffa')
  oval(c,-97,-92,20,4.3,'#fff',-0.8)
  star(c,97,-102,8,'#fff')
  c.restore()
}
