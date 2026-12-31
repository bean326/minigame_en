import {round} from '../../shared/paint.js'
import {clamp,tau} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'

const ends=[104,195,286]
const rootY=346,edge=307
const crust='#a3441e',yolk='#f18d19',ink='#6d331e'

function bread(c,x,y,w,h,seed) {
  round(c,x,y+7,w,h,23,gradient(c.createLinearGradient(x,y,x+w,y+h),'#b84919','#d69147','#7d3519'),crust,1.6)
  round(c,x,y,w,h,23,gradient(c.createLinearGradient(x,y,x+w,y+h),'#fff1a0','#ffa238','#be4e13','#ffd17e','#dc7423'),crust,1.7)
  round(c,x+5,y+5,w-10,h-11,19,gradient(c.createLinearGradient(x,y,x+w,y+h),'#ffa747','#ffdf85','#ffefb2','#ffce64','#e88928'),'#fff7be',1.4)
  c.save()
  c.clip()
  for(let i=0;i<w*0.95;i++) {
    const xx=x+6+((i*37+seed*19)%(w-11)),yy=y+5+((i*79+seed*29)%(h-7))
    const r=1+Math.sin(i*9+seed)*0.58
    oval(c,xx,yy,r,r*0.67,i%3?'#ce601950':'#fffcc9af',i)
  }
  for(let i=0;i<w/17;i++){
    const xx=x+13+((i*31+seed*21)%(w-25)),yy=y+9+((i*17+seed*29)%(h-25))
    oval(c,xx,yy,5,2.1,'#e8953f8c',i)
    oval(c,xx-1,yy-1,4,1.5,'#fff9c7',i)
  }
  c.restore()
}

function fondue(c,x,y,w,seed) {
  c.beginPath()
  c.moveTo(x,y+10)
  c.bezierCurveTo(x+w*0.24,y-8,x+w*0.78,y+6,x+w,y+4)
  c.lineTo(x+w,y+19)
  const n=Math.round(w/24)
  for(let i=0;i<n;i++){
    const a=x+w-w*i/n,d=w/n,h=6+Math.sin(seed+i)*6
    c.bezierCurveTo(a-d*0.27,y+9,a-d*0.13,y+31+h,a-d*0.51,y+31+h)
    c.bezierCurveTo(a-d*0.84,y+31+h,a-d*0.64,y+17,a-d,y+19)
  }
  c.closePath()
  c.fillStyle=gradient(c.createLinearGradient(x,y,x,y+42),'#fff192','#ffd53c','#ffb513','#fa8322')
  c.fill();c.lineWidth=1.2;c.strokeStyle='#f0981a';c.stroke()
  for(let i=0;i<n;i++) {
    const tx=x+w*(i+0.46)/n
    oval(c,tx,y+13,4,2.4,'#eb8c1c')
    glaze(c,tx,y+13,4,0.2,2.7,1.1,'#fff29d')
    oval(c,tx-4,y+23,1.4,4,'#fff5b4',-0.16)
  }
}

function strand(c,x0,y0,x1,y1,r,tilt) {
  const length=Math.hypot(x1-x0,y1-y0)
  if(length<1)return
  c.save()
  c.translate(x0,y0)
  c.rotate(Math.atan2(y1-y0,x1-x0))
  const neck=r*clamp(29/length,0.13,0.82),sag=tilt*1.8
  c.beginPath()
  c.moveTo(0,-r)
  c.bezierCurveTo(length*0.16,-neck,length*0.35,sag-neck,length*0.45,sag-neck)
  c.bezierCurveTo(length*0.73,sag-neck,length*0.93,-neck,length,-r)
  c.lineTo(length,r)
  c.bezierCurveTo(length*0.95,neck,length*0.73,sag+neck,length*0.45,sag+neck)
  c.bezierCurveTo(length*0.35,sag+neck,length*0.16,neck,0,r)
  c.closePath()
  c.fillStyle=gradient(c.createLinearGradient(0,-r,0,r),'#f28717','#ffc322','#fff9ac','#ffc529','#ec881d')
  c.fill()
  c.strokeStyle='#ef901c';c.lineWidth=1;c.stroke()
  c.restore()
}

function tip(s,i) {
  const dx=(i-2)*15,angle=s.dx*0.0032
  return {x:s.x+s.dx+dx*Math.cos(angle)-43*Math.sin(angle),
    y:edge-s.lift+dx*Math.sin(angle)+43*(Math.cos(angle)-1)}
}

function drawStrands(c,s) {
  s.threads.forEach((q,i)=>{
    const x=s.x+(i-2)*16
    const end=tip(s,i)
    if(q.age<0)strand(c,x,rootY,end.x,end.y,12,i-2)
    else if(q.age<0.42){
      // 断开的两端分别缩回切面，下面一端带着熔融芝士的小液滴回落。
      const k=q.age/0.42,shrink=(1-k)**3
      const dx=(q.x-x)*0.43*shrink,dy=(q.y-rootY)*0.45*shrink
      const r=6*(1-k)
      strand(c,x,rootY,x+dx,rootY+dy,7,0)
      oval(c,x+dx,rootY+dy,r,r*1.24,'#ffbf27')
      strand(c,end.x,end.y,end.x-dx,end.y-dy,6,0)
      oval(c,end.x-dx,end.y-dy,r,r*1.24,'#ffcb26')
      star(c,q.x+(i-2)*k*17,q.y*0.5+rootY*0.5-13*k,9*(1-k),'#fff5a7')
    }
  })
}

function drawPiece(c,s,t,variant) {
  if(s.age>0.7)return
  c.save()
  const u=Math.max(0,s.age)/0.7
  c.globalAlpha=1-u
  c.translate(s.x+s.dx+(s.id-1)*64*u,edge-s.lift-43-140*u)
  c.rotate(s.dx*0.0032+u*0.65)
  bread(c,-43,-48,86,88,s.id+1+variant)
  fondue(c,-41,17,82,s.id)
  const leaf=['#449842','#ee5246','#5b9f35'][variant%3]
  for(let i=0;i<3;i++){
    const x=18*Math.cos(s.id*3+i*4),y=11*Math.sin(s.id+i*7)
    oval(c,x,y,6,2.8,leaf,i*2+s.id)
    oval(c,x,y-1,3,0.7,'#ffffff91',i*2+s.id)
  }
  c.restore()
  if(!s.lift&&!s.held&&s.age<0){
    const y=185+Math.sin(t*4-s.id)*4
    oval(c,s.x,y,18,19,'#fffaffcd')
    stroke(c,[s.x,y+8,s.x,y-7],3,yolk)
    stroke(c,[s.x-7,y,s.x,y-7,s.x+7,y],3,yolk)
  }
}

function toast(c,happy,closed) {
  bread(c,57,337,276,101,1)
  fondue(c,62,330,266,2)
  for(const k of [-1,1]) {
    const x=195+k*43
    oval(c,x+k*12,403,14,6,'#eb754f9a')
    if(closed)glaze(c,x,393,9,Math.PI,2*Math.PI,4,ink)
    else {
      oval(c,x,391,7.3,9,ink)
      oval(c,x-2,388,2.8,2.9,'#fff')
    }
  }
  if(happy) {
    oval(c,195,402,12,11,ink)
    oval(c,195,407,7,3.7,'#fc867a')
  } else glaze(c,195,393,9,0.13,Math.PI-0.13,4,ink)
}

export function cheesePull(sfx,earn,variant) {
  const pieces=ends.map((x,id)=>({
    x,id,age:-1,dx:0,lift:0,returning:1,held:false,
    threads:[96,128,150,111,82].map(limit=>({limit,age:-1}))
  }))
  let grip=null,torn=0,pulls=0,loose=0,lastSide=false

  function drag(x,y){
    const s=grip.piece
    s.dx=clamp(x-grip.x,-73,73)
    s.lift=clamp((grip.y-y)*0.81,0,124)
    let changed=false
    for(let i=0;i<s.threads.length;i++){
      const thread=s.threads[i]
      const end=tip(s,i)
      if(thread.age>=0||Math.hypot(end.x-s.x-(i-2)*16,end.y-rootY)<thread.limit)continue
      thread.age=0;thread.x=end.x;thread.y=end.y;loose++;changed=true
    }
    if(!changed)return
    if(!grip.pulled){grip.pulled=true;pulls++}
    if(s.threads.some(q=>q.age<0)){
      sfx('drip',0.84)
      return
    }
    grip=null
    s.held=false;s.age=0
    torn++;sfx('crunch',0.8)
    lastSide=Math.abs(s.dx)>42
    if(lastSide)earn(1)
    if(torn===3){
      earn(0)
      if(pulls===3)earn(2)
      sfx('perfect')
    }
  }
  function pointer(type,x,y) {
    if(type==='down') {
      const piece=pieces.find(s=>s.age<0&&Math.abs(x-s.x)<=45&&y>=209&&y<=353)
      if(!piece)return
      piece.held=true;piece.dx=piece.lift=0
      grip={piece,x,y,pulled:false}
      sfx('squish',0.75)
    } else if(grip) {
      if(type!=='cancel')drag(x,y)
      if(grip&&(type==='cancel'||type==='up')){
        const s=grip.piece
        s.held=false
        s.returning=0
        s.startLift=type==='cancel'?s.lift:Math.max(23,s.lift)
        s.startX=s.dx
        if(type==='up')sfx('jelly',0.65)
        grip=null
      }
    }
  }
  function advance(dt) {
    if(!dt)return
    for(const s of pieces){
      for(const q of s.threads)if(q.age>=0)q.age+=dt
      if(s.age>=0)s.age+=dt
      else if(!s.held&&s.returning<1){
        s.returning=Math.min(1,s.returning+dt*1.92)
        const bounce=(1-s.returning)**3*Math.abs(Math.cos(s.returning*6))
        s.lift=s.startLift*bounce
        s.dx=s.startX*bounce
      }
    }
  }
  function paint(c,t) {
    for(let i=0;i<4;i++){
      const x=92+i*67+Math.cos(t*2+i)*7,dy=(t*34+i*35)%96
      c.save();c.globalAlpha=Math.sin(dy*Math.PI/96)*0.72
      c.beginPath();c.moveTo(x,228-dy)
      c.bezierCurveTo(x-17,211-dy,x+13,204-dy,x,186-dy)
      c.strokeStyle='#fff';c.lineWidth=5;c.stroke();c.restore()
    }
    for(const s of pieces)drawStrands(c,s)
    toast(c,!!grip||torn===3,torn===3)
    for(const s of pieces)if(!s.held)drawPiece(c,s,t,variant)
    if(grip)drawPiece(c,grip.piece,t,variant)
    if(torn===3) {
      for(let i=0;i<12;i++){
        const a=tau*i/12+t*0.3
        star(c,195+126*Math.cos(a),262+70*Math.sin(a),10+4*Math.sin(i+t*3),i%2?'#fff':'#ffb536')
      }
      c.save();c.translate(195,263+Math.sin(t*4)*6);c.scale(0.58,0.58);c.translate(-195,-263)
      for(const s of pieces)drawPiece(c,{...s,age:-1,held:true,dx:0,lift:s.id===1?38:0},t,variant)
      c.restore()
    }
  }
  function status(){
    let hint=torn===3?'All 15 strands snapped!':torn?(lastSide?'Diagonal tear':'Torn off')+'! Left:  '+(3-torn)+' ':'Pull the top slice up'
    if(grip){
      const left=grip.piece.threads.filter(q=>q.age<0).length
      hint='Keep pulling! '+left+' strands left'
    }
    return {hint,score:torn+' / 3',progress:loose/15}
  }
  return {paint,status,advance,pointer,get done(){return torn===3}}
}
