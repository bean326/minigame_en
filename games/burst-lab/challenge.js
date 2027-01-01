import {saves} from '../../shared/platform.js'
import {compact,round,txt,hit} from '../../shared/paint.js'
import {clamp,tau,centerX,centerY,flavors,explode,updatePieces} from './candy.js'
import {makeBody} from './body.js'
import {drawCandy} from './glass.js'
import {makeFlow,advanceFlow} from './flow.js'
import {paintFlow} from './splash.js'
import {gradient,oval,stroke,star,glaze} from './shapes.js'
import {backdrop} from './ui.js'
import {shots,reach,stageY,chainBonus,newRound,aim,takeAim,advanceRound,maxScore} from './round.js'

const ink='#36254e',violet='#6940d6',berry='#c3326c'
const hues=['#ed5798','#8463e7','#2ebbc5']
const recordKey='burst-lab:best:v1'
const goals=[320,560,760]

function personalBest() {
  try {
    const score=Number(saves.getItem(recordKey))
    if(Number.isInteger(score)&&score>0&&score<=maxScore)return score
  } catch { /* 关闭本地存储时，仍可在本次挑战中刷新纪录。 */ }
  return 0
}

function goldStar(c,x,y,size,angle=0) {
  c.save();c.translate(x,y);c.rotate(angle)
  c.beginPath()
  for(let i=0;i<10;i++){
    const a=tau*i/10-Math.PI/2,d=size*(i%2?0.51:1)
    c.lineTo(Math.cos(a)*d,Math.sin(a)*d)
  }
  c.closePath()
  c.fillStyle=gradient(c.createLinearGradient(0,-size,0,size),'#ffffdb','#ffe75f','#ff9623')
  c.fill();c.lineWidth=2.2;c.strokeStyle='#fff9d4';c.stroke()
  c.restore()
}

function marker(c,goal,t) {
  const x=goal.x,y=goal.y-stageY
  c.save()
  c.translate(x,y);c.scale(goal.scale,goal.scale);c.translate(-x,-y)
  const wave=(t*1.5)%1
  oval(c,x,y,56,56,gradient(c.createRadialGradient(x,y,22,x,y,56),'#ffe343f5','#ffc7348a','#ffd53600'))
  c.save();c.globalAlpha=1-wave
  glaze(c,x,y,reach+wave*17,0,tau,2.3,'#fff');c.restore()
  oval(c,x,y,reach,reach,gradient(c.createLinearGradient(x,y-34,x,y+34),'#ffdc3b','#ff7d20','#bf2858'))
  glaze(c,x,y,reach,0,tau,3.5,'#fff')
  oval(c,x,y,27,27,'#b54a28')
  oval(c,x,y+1,26,26,gradient(c.createLinearGradient(x,y-27,x,y+27),'#672983','#e84c74'))
  goldStar(c,x,y,21+Math.sin(t*6),Math.cos(t*4)*0.13)
  star(c,x+22,y-23,9,'#fff')
  c.restore()
}

export function challengeEntry(c) {
  round(c,204,72,166,48,21,'#c33960')
  round(c,204,68,166,48,21,gradient(c.createLinearGradient(212,71,335,123),'#ff8847','#f04e69','#e24685'),'#fff',1.6)
  goldStar(c,228,91,13,-0.17)
  txt(c,'Pop Rush',292,92,19,'#fff',900)
  stroke(c,[345,87,350,92,345,97],2.4,'#fff')
}

function bar(c,x,y,w,remaining) {
  round(c,x,y,w,9,5,'#e3ddef')
  if(remaining>0)round(c,x,y,w*remaining,9,5,remaining<0.27?'#f54c73':'#8f5ced')
}

function hud(c,r) {
  const i=r.history.length-(r.feedback?1:0)
  round(c,16,11,83,43,20,'#ffffffdb')
  txt(c,'‹ Exit',55,32,16,ink,800)
  txt(c,'Pop Rush',176,33,21,ink,900)
  round(c,255,11,71,43,20,'#ffffffdb')
  txt(c,'Retry',290,32,15,violet,800)
  round(c,18,68,354,84,22,'#ffffffde','#fff',1.5)
  txt(c,'# '+(i+1)+' / '+shots+' ',81,106,17,ink,800)
  txt(c,r.score+' pts',195,106,25,berry,900)
  txt(c,'Streak '+r.combo,309,106,18,violet,800)
  bar(c,37,130,316,1-clamp(r.age/r.plan[i].limit,0,1))
}

function reservoir(c,r,t,best) {
  const f=r.feedback
  const chain=f?.shot.chain
  round(c,17,564,356,193,28,'#ffffffde','#fff',1.5)
  txt(c,'Hit three in a row for +'+chainBonus+' pts',195,594,17,ink,800)
  stroke(c,[98,658,291,658],7,'#e1d9f7')
  if(chain || r.combo%3>=2)stroke(c,[98,658,chain?291:195,658],5,'#ffb83d')
  for(let i=0;i<3;i++){
    const x=99+96*i,y=658
    const charging=f?.shot.hit && f.age<0.32 && i===(r.combo-1)%3
    const lit=(chain || i<r.combo%3)&&!charging
    const blast=chain?clamp((f.age-0.34-i*0.15)/0.34,0,1):0
    oval(c,x,y,34,34,'#eee8fc')
    glaze(c,x,y,33,0,tau,2,'#d7c9ee')
    if(lit&&blast<1) {
      c.save();c.translate(x,y)
      const scale=1+Math.sin(t*5+i)*0.035+0.18*Math.sin(blast*Math.PI)
      c.scale(scale,scale)
      oval(c,0,0,31,31,gradient(c.createRadialGradient(-10,-10,1,0,0,31),'#ffffd3',hues[i],hues[i],'#d490ff'))
      oval(c,-10,-21,8,3,'#fff9',-0.36)
      goldStar(c,0,0,16)
      c.restore()
    } else txt(c,i+1,x,y,20,'#8e78bc',800)
    if(blast>0&&blast<1) {
      c.save();c.globalAlpha=1-blast
      for(let k=0;k<9;k++) {
        const a=tau*k/9,dist=14+blast*44
        star(c,x+dist*Math.cos(a),y+dist*Math.sin(a),9,hues[i])
      }
      c.restore()
    }
  }
  txt(c,best?'Best '+best+' pts':'Aim for the center of the star',195,727,16,violet,700)
}

function feedbackLabel(c,r) {
  let text
  let color=ink
  if(r.feedback) {
    const q=r.feedback.shot
    text=q.timedOut?'It got away!':!q.hit?'So close! Aim for gold':(q.chain?'Chain pop!':q.perfect?'Bullseye!':'Hit!')+'  +'+q.points
    color=q.hit?berry:violet
  } else if(!r.history.length) {
    text=compact(c)?'Tap the star to start.':'Tap the star to start. Take your time.'
  } else if(r.history[r.history.length-1].chain) {
    text='Bonus! Bigger targets'
    color=berry
  } else text=r.combo%3===2?'One more hit for a bonus!':'Tap the star. One shot per candy!'
  round(c,38,509,314,42,21,'#ffffffd1')
  txt(c,text,195,530,18,color,800,'center',300)
}

function results(c,r,best,record,t) {
  round(c,20,82,350,445,29,'#fffcffed','#fff',1.5)
  const title=r.score===maxScore?'Perfect score!':record?'New record!':r.hits===shots?'All hits!':'Your score'
  txt(c,title,195,129,25,ink,900)
  for(let i=0;i<3;i++){
    const x=195+(i-1)*70,y=i===1?191:203
    const lit=r.score>=goals[i]
    const size=i===1?34:26
    oval(c,x,y,size+4,size+4,lit?'#fff1c3':'#eee5fa')
    if(lit)goldStar(c,x,y,size,(i-1)*0.26+Math.sin(t*3+i)*0.09)
    else txt(c,goals[i],x,y,16,'#8167a9',800)
  }
  txt(c,r.score+' pts',195,274,37,berry,900)
  txt(c,'Best '+best+' pts',195,321,17,violet,800)
  round(c,40,351,310,102,22,'#f4edff')
  txt(c,'Hit! '+r.hits+' / '+shots+'    Bullseye! '+r.perfect+'    Chains '+r.chains+' ',195,381,15,ink,700,'center',298)
  r.history.forEach((shot,i)=>{
    const x=69+i*36,y=420
    oval(c,x,y,14,14,shot.chain?'#ff9354':shot.hit?'#9866ed':'#ded1ef')
    if(shot.perfect)goldStar(c,x,y,9.3)
    else if(shot.hit)stroke(c,[x-6,y,x-1,y+5,x+6,y-4],2.6,'#fff')
    else stroke(c,[x-4,y,x+4,y],2,'#a884bf')
  })
  const next=goals.find(v=>r.score<v)
  const nudge=next?'Earn '+(next-r.score)+' more for the next star'
    :r.score<maxScore?'Just '+(maxScore-r.score)+' points from perfect!':'Eight bullseyes! Try a new batch.'
  txt(c,nudge,195,487,16,violet,700,'center',334)
  round(c,26,553,338,60,25,'#673fc7')
  round(c,26,548,338,60,25,gradient(c.createLinearGradient(36,548,355,604),'#9754eb','#7446e6'))
  txt(c,'New batch',195,578,20,'#fff',800)
  round(c,26,631,338,55,23,'#ffffffec')
  txt(c,'Same batch',195,659,18,violet,800)
  txt(c,'Back to the lab',195,731,17,ink,700)
}

export function challenge(c,sfx) {
  let r=newRound(),burst=null,best=personalBest(),record=false
  const candy=makeBody()
  function reset(plan){
    r=newRound(plan)
    burst=null;record=false
    sfx('swish')
  }
  function impact() {
    const f=r.feedback, i=r.history.length-1
    const item=r.plan[i],body=makeBody()
    const q=f.shot
    body.x=(f.contact?.x??195)-centerX
    body.y=(f.contact?.y??328)-centerY-stageY
    burst={frame:f,flow:makeFlow(body,item.core),pieces:explode(item.shell,item.core,centerX,centerY,-body.x),age:0,sounds:0}
    sfx(q.chain?'perfect':q.hit?'pop':'bad')
  }
  function pointer(type,x,y) {
    if(type==='down') {
      if(r.done) {
        if(hit(x,y,26,544,338,72))reset()
        else if(hit(x,y,26,626,338,65))reset(r.plan)
        else if(hit(x,y,69,697,252,68))return true
        return
      }
      if(hit(x,y,11,6,96,54))return true
      if(hit(x,y,248,6,85,54)){reset(r.plan);return}
    }
    takeAim(r,type,x,y)
  }
  function draw(t,wall) {
    const done=r.done
    advanceRound(r,wall)
    if(!done&&r.done){
      record=r.score>best
      if(record){
        best=r.score
        try {saves.setItem(recordKey,String(best))} catch { /* 本次挑战仍保留纪录。 */ }
      }
      sfx(record?'perfect':r.score?'good':'swish')
    }
    const i=r.done?shots-1:r.history.length-(r.feedback?1:0)
    const item=r.plan[i]
    backdrop(c,flavors[item.core],t)
    if(r.done){results(c,r,best,record,t);return}
    c.save();c.translate(0,stageY)
    if(!r.feedback) {
      drawCandy(c,candy,item.shell,item.core,t,[])
      marker(c,r.pending?.goal??aim(r),t)
    } else {
      if(burst?.frame!==r.feedback)impact()
      const dt=r.feedback.age-burst.age
      burst.age=r.feedback.age
      advanceFlow(burst.flow,dt)
      const n=Math.ceil(dt*90)
      for(let k=0;k<n;k++)updatePieces(burst.pieces,dt/n)
      paintFlow(c,burst.flow,burst.pieces,item.core,item.shell,t)
      const tap=r.feedback.contact
      if(tap&&!r.feedback.shot.hit){
        marker(c,tap.goal,t)
        stroke(c,[tap.x-6,tap.y-6-stageY,tap.x+6,tap.y+6-stageY],4,ink)
        stroke(c,[tap.x-6,tap.y+6-stageY,tap.x+6,tap.y-6-stageY],4,ink)
      }
      if(r.feedback.shot.chain && burst.sounds<3 && burst.age>0.34+burst.sounds*0.15) {
        sfx('jelly');burst.sounds++
      }
    }
    c.restore()
    hud(c,r)
    feedbackLabel(c,r)
    reservoir(c,r,t,best)
    if(r.feedback?.shot.hit && r.feedback.age<0.32) {
      const {x,y}=r.feedback.contact.goal
      const endX=99+96*((r.combo-1)%3)
      for(let i=5;i>=0;i--){
        const u=Math.max(0,r.feedback.age/0.32-i*0.044)
        const xx=x+(endX-x)*u+Math.sin(u*Math.PI)*32
        const yy=y+(658-y)*u*u
        if(i===0)goldStar(c,xx,yy,18,u*tau)
        else oval(c,xx,yy,8-i,8-i,'#ffbd3daa')
      }
    }
  }
  return {pointer,draw,get finished(){return r.done}}
}
