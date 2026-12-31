import {tau, centerX, centerY} from './candy.js'

export const shots=8
export const reach=34
export const stageY=49
export const chainBonus=30
export const maxScore=shots*100+Math.floor(shots/3)*chainBonus

export function track(random=Math.random) {
  const phase=random()*tau
  return Array.from({length:shots},(_,i)=>({
    core:[0,2,1,3,1,0,3,2][i],shell:[0,1,2,0,2,1,0,2][i],
    angle:phase+i*2.38, rate:(i%2?1:-1)*(0.6+i*0.23),
    limit:i===0?Infinity:2.55-i*0.12
  }))
}

export function target(item,time) {
  const t=Number.isFinite(item.limit)?time:0
  const a=item.angle+item.rate*t
  const r=74+12*Math.sin(a*2.5+t*2.2)
  return {x:centerX+r*Math.cos(a),y:centerY+stageY+r*Math.sin(a)}
}

export function newRound(plan=track()) {
  return {plan,history:[],score:0,combo:0,best:0,chains:0,hits:0,perfect:0,
    age:0,feedback:null,pending:null,done:false}
}

export function aim(r) {
  // 连爆后，下一颗的金星与满分区一起放大。
  const scale=r.history[r.history.length-1]?.chain?1.4:1
  return {...target(r.plan[r.history.length],r.age),scale}
}

export function settle(r,contact) {
  if(r.feedback || r.done)return
  const distance=contact?Math.hypot(contact.x-contact.goal.x,contact.y-contact.goal.y)/contact.goal.scale:Infinity
  const hit=distance<=reach
  const perfect=distance<=9
  r.combo=hit?r.combo+1:0
  r.best=Math.max(r.best,r.combo)
  const chain=hit&&r.combo%3===0
  const points=hit?(perfect?100:99-Math.round((distance-9)*39/(reach-9)))+(chain?chainBonus:0):0
  if(hit)r.hits++
  if(perfect)r.perfect++
  if(chain)r.chains++
  r.score+=points
  const shot={hit,perfect,chain,points,timedOut:!contact}
  r.history.push(shot)
  r.feedback={shot,age:0,duration:chain?1.06:0.71,contact}
  r.pending=null
}

export function takeAim(r,type,x,y) {
  if(r.feedback||r.done)return
  if(type==='down'){
    if(r.age>=r.plan[r.history.length].limit)return
    const dx=x-centerX,dy=y-centerY-stageY
    if(Math.hypot(dx,dy)<=156)r.pending={x,y,time:r.age,goal:aim(r)}
    return
  }
  const p=r.pending
  if(!p)return
  if(type==='cancel'||Math.hypot(x-p.x,y-p.y)>18)r.pending=null
  else if(type==='up')settle(r,p)
}

// 只使用前台经过的时长。手指落下时锁定星心，短暂容许松手跨过截止帧。
export function advanceRound(r,wall) {
  while(wall>0 && !r.done) {
    const f=r.feedback
    if(f) {
      const used=Math.min(wall,f.duration-f.age)
      f.age+=used;wall-=used
      if(f.age<f.duration-1e-9)break
      r.done=r.history.length===shots
      r.age=0;r.feedback=null
      continue
    }
    const limit=r.plan[r.history.length].limit
    const end=r.pending?Math.max(limit,r.pending.time+0.26):limit
    const elapsed=Math.min(wall,Math.max(0,end-r.age))
    r.age+=elapsed;wall-=elapsed
    if(r.age<end)break
    settle(r,null)
  }
}
