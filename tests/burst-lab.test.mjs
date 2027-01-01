import {saves,useStorage} from '../shared/platform.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../games/burst-lab/main.js'
import { mixture, touchMix, advanceMix } from '../games/burst-lab/mixture.js'
import { formulas, readRecords } from '../games/burst-lab/reactions.js'
import { makeBody, touch, advanceBody } from '../games/burst-lab/body.js'
import { makeFlow, advanceFlow, lift, stretch } from '../games/burst-lab/flow.js'
import { cores, shells, rare, recipeId, unlockedBonuses, floorY } from '../games/burst-lab/candy.js'
import {track,newRound,aim,takeAim,advanceRound,target} from '../games/burst-lab/round.js'

test('软糖触点局部压入、松手回弹，卡顿与零时长不破坏弹簧状态',()=>{
  const m=makeBody()
  touch(m,318,279)
  m.down=true
  m.pressure=0.85
  for(let i=0;i<20;i++)advanceBody(m,1,i/60,1/60,1)
  assert.ok(m.ring[0]<-20 && m.ring[24]>0)
  const state=structuredClone(m)
  advanceBody(m,1,19/60,0,1)
  assert.deepEqual(m,state)
  m.down=false
  advanceBody(m,1,300,300,1)
  assert.ok(m.ring.every(Number.isFinite))
  let rebound=false
  for(let i=0;i<180;i++) {
    advanceBody(m,1,300+i/60,1/60,1)
    if(m.ring[0]>0.2)rebound=true
  }
  assert.ok(rebound)
  assert.ok(Math.abs(m.ring[0])<0.001 && Math.abs(m.speed)<0.001)
})

test('糖浆拉丝断开、落盘、二次飞溅与手动提拉能恢复平静',()=>{
  for(let i=0;i<cores.length+rare.length;i++) {
    const f=makeFlow(makeBody(),i)
    assert.equal(lift(f,195,415),false)
    advanceFlow(f,0.06)
    assert.ok(f.drops.some(d=>d.connected && d.neck>0))
    advanceFlow(f,0.46)
    assert.ok(f.impact>0 && f.drops.some(d=>d.age<0.15))
    advanceFlow(f,1.47)
    assert.equal(f.drops.length,0)
    assert.ok(f.y<floorY && f.ry>0 && f.ry<f.rx)
    assert.equal(lift(f,195,240),false)
    assert.equal(lift(f,195,415),true)
    stretch(f,990,-460)
    advanceFlow(f,0.2)
    assert.ok(f.pull.y>=134 && f.pull.y<160 && f.pull.x<=365)
    const state=structuredClone(f)
    advanceFlow(f,0)
    assert.deepEqual(f,state)
    f.pull.held=false
    advanceFlow(f,0.48)
    assert.equal(f.pull,null)
    advanceFlow(f,300)
    assert.equal(f.ripples.length,0)
    assert.ok(Number.isFinite(f.y))
  }
})

test('三个隐藏配方遵守四味、同味三种糖衣、全基础款条件',()=>{
  assert.deepEqual(unlockedBonuses(0x007),[false,false,false])
  assert.deepEqual(unlockedBonuses(0x1248),[false,false,false])
  assert.deepEqual(unlockedBonuses(0x348),[true,false,false])
  assert.deepEqual(unlockedBonuses(0x444),[false,true,false])
  assert.deepEqual(unlockedBonuses(0xfff),[true,true,true])
  assert.deepEqual(rare.map((p,i)=>recipeId(p.shell,cores.length+i)),[12,13,14])
})

function game() {
  const labels=[],sounds=[]
  const color=()=>({addColorStop(){}})
  const ctx=new Proxy({fillText:s=>labels.push(s),createLinearGradient:color,createRadialGradient:color},{
    get:(target,key)=>target[key]??(()=>{})
  })
  const {draw,pointer}=createGame({ctx,sfx:s=>sounds.push(s)})
  let t=0
  return {
    sounds,pointer,
    tap(x,y){pointer('down',x,y);pointer('up',x,y)},
    frame(dt=0){labels.length=0;draw(t+=dt,Math.min(dt,0.08),dt);return labels.join(' ')},
    burst(){
      pointer('down',195,501)
      this.frame(2.4)
      pointer('up',195,501)
      return this.frame()
    }
  }
}

test('图鉴兼容原 12 位进度，按材料反馈，重玩不重复奖励，拉丝可取消',t=>{
  const data=new Map()
  const original=saves
  useStorage({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
  t.after(()=>useStorage(original))
  const a=game()
  a.tap(262,32);a.tap(80,566)
  assert.match(a.frame(),/Try all four fillings to unlock/)
  a.tap(329,115)
  a.pointer('down',195,279);a.frame(0.6);a.pointer('cancel',0,0)
  assert.doesNotMatch(a.frame(200),/Popped|New recipe/)
  for(let i=0;i<shells.length;i++)for(let j=0;j<cores.length;j++){
    a.tap(120+i*96,632);a.tap(108+j*72,710)
    assert.match(a.burst(),/New recipe/)
  }
  for(const sound of ['crunch','glass','jelly','perfect'])assert.ok(a.sounds.includes(sound))
  assert.equal(data.get('burst-lab:recipes:v1'),'4095')
  data.delete('burst-lab:rare:v1')
  const b=game()
  assert.match(b.frame(),/12 \/ 15/)
  for(let i=0;i<rare.length;i++){
    b.tap(262,32);b.tap(80+110*i,570)
    assert.ok(b.frame().includes(rare[i].title))
    b.burst()
  }
  assert.match(b.frame(),/Set complete/)
  assert.equal(data.get('burst-lab:recipes:v1'),'4095')
  assert.equal(data.get('burst-lab:rare:v1'),'7')
  b.tap(195,501)
  assert.match(b.burst(),/Popped/)
  b.pointer('down',195,413);b.pointer('move',307,153)
  assert.doesNotMatch(b.frame(0.4),/drag the filling up/)
  b.pointer('cancel',0,0)
  assert.match(b.frame(0.6),/drag the filling up/)
  assert.match(game().frame(),/15 \/ 15/)
})

test('轻点触发一次自动爆浆，命中方向不同，点流心可重复喷花',()=>{
  const a=game()
  a.tap(105,279)
  assert.match(a.frame(0.12),/Squish/)
  assert.match(a.frame(0.21),/Bounce/)
  assert.match(a.frame(1.5),/Splash right/)
  assert.equal(a.sounds.filter(s=>s==='pop').length,1)
  for(let n=0;n<2;n++){
    a.tap(195,412)
    assert.doesNotMatch(a.frame(0.25),/Tap for sparks/)
    assert.match(a.frame(0.8),/Tap for sparks/)
  }
  a.tap(195,501);a.frame(0.37)
  a.tap(290,279)
  assert.match(a.frame(2),/Splash left/)
  assert.match(a.frame(0),/1 \/ 15/)
  assert.equal(a.sounds.filter(s=>s==='pop').length,4)
})

test('取消、移出再返回、慢按回弹不误触单击；长按和拉丝仍然可用',()=>{
  const a=game()
  a.pointer('down',195,279)
  a.frame(0.12)
  a.pointer('cancel',195,279)
  a.frame(1.5)
  a.pointer('down',195,279)
  a.pointer('move',230,250)
  a.pointer('up',195,279)
  a.frame(1.5)
  a.pointer('down',195,279)
  a.frame(0.45)
  a.pointer('up',195,279)
  a.frame(1.5)
  assert.ok(!a.sounds.includes('pop'))
  a.burst()
  a.pointer('down',195,415)
  a.pointer('cancel',195,415)
  a.frame(1)
  a.pointer('down',195,415)
  a.pointer('move',209,155)
  assert.doesNotMatch(a.frame(0.1),/drag the filling/)
  a.pointer('up',195,415)
  assert.match(a.frame(0.7),/drag the filling/)
  assert.equal(a.sounds.filter(s=>s==='pop').length,1)
})

test('连爆挑战按同一条轨迹重放，得分与帧率无关，失误清空连击',()=>{
  const plan=track(()=>0.62)
  function play(frames,miss){
    const r=newRound(plan)
    advanceRound(r,100)
    assert.equal(r.history.length,0)
    for(let i=0;i<8;i++) {
      for(let n=0;n<frames;n++)advanceRound(r,0.34/frames)
      const a=aim(r)
      const x=miss===i?195:a.x,y=miss===i?328:a.y
      takeAim(r,'down',x,y)
      advanceRound(r,0.1)
      takeAim(r,'up',x,y)
      takeAim(r,'down',x,y);takeAim(r,'up',x,y)
      assert.equal(r.history.length,i+1)
      advanceRound(r,r.feedback.duration)
    }
    assert.equal(r.done,true)
    return r
  }
  const slow=play(1,-1),fast=play(29,-1),miss=play(10,3)
  assert.deepEqual(slow.history,fast.history)
  assert.equal(slow.score,860)
  assert.equal(slow.best,8)
  assert.equal(slow.chains,2)
  assert.equal(miss.score,760)
  assert.equal(miss.best,4)
})

test('连爆挑战取消和超时不计分，截止前落指可以正常松手',()=>{
  const r=newRound(track(()=>0.4))
  const a=aim(r)
  takeAim(r,'down',a.x,a.y);takeAim(r,'cancel',a.x,a.y)
  takeAim(r,'down',a.x,a.y);takeAim(r,'move',a.x+26,a.y);takeAim(r,'up',a.x,a.y)
  assert.equal(r.history.length,0)
  takeAim(r,'down',a.x,a.y);takeAim(r,'up',a.x,a.y)
  advanceRound(r,r.feedback.duration+r.plan[1].limit-0.03)
  const b=aim(r)
  takeAim(r,'down',b.x,b.y)
  advanceRound(r,0.09)
  takeAim(r,'up',b.x,b.y)
  assert.equal(r.score,200)
  advanceRound(r,65)
  assert.equal(r.done,true)
  assert.equal(r.history.filter(s=>s.timedOut).length,6)
  assert.equal(r.score,200)
})

test('沿途划珠可跨帧、分次、反向完成，拖动期间不超时，切换配方重置彩珠',()=>{
  const scene=game()
  assert.match(scene.frame(),/Swipe all six beads/)
  scene.pointer('down',96,241)
  scene.pointer('move',294,241)
  assert.match(scene.frame(7),/Swipe beads 2 \/ 6/)
  scene.pointer('move',96,241)
  scene.pointer('cancel',195,380)
  assert.match(scene.frame(2),/Swipe 4 /)
  assert.ok(!scene.sounds.includes('pop'))
  scene.tap(216,632)
  assert.match(scene.frame(1),/Swipe all six beads/)
  scene.pointer('down',195,196)
  scene.pointer('move',272,241)
  scene.pointer('up',272,331)
  assert.match(scene.frame(1),/Swipe 3 /)
  scene.pointer('down',118,241)
  scene.pointer('move',118,331)
  scene.pointer('move',195,375)
  scene.pointer('up',195,375)
  assert.match(scene.frame(1.7),/Six pops · Rainbow rush.*1 \/ 15/)
  assert.equal(scene.sounds.filter(s=>s==='pop').length,1)
  scene.tap(195,415)
  assert.doesNotMatch(scene.frame(0.1),/Tap for sparks/)
  scene.frame(1)
  scene.pointer('down',195,415)
  scene.pointer('move',86,163)
  assert.doesNotMatch(scene.frame(0.57),/Tap for sparks/)
  scene.pointer('up',86,163)
  assert.match(scene.frame(1.1),/Tap for sparks/)
})

test('三连爆后只放大下一颗的命中区与满分区',()=>{
  for(const offset of [12,42]){
    const r=newRound()
    for(let i=0;i<5;i++){
      const a=aim(r),x=a.x+(i>=3?offset:0)
      assert.equal(a.scale,i===3?1.4:1)
      takeAim(r,'down',x,a.y);takeAim(r,'up',x,a.y)
      advanceRound(r,r.feedback.duration)
    }
    assert.ok(r.history[3].hit)
    assert.equal(r.history[3].perfect,offset===12)
    assert.equal(r.history[4].hit,offset===12)
    assert.equal(r.history[4].perfect,false)
  }
})

test('连爆可原组重练、换组再战、返回调配，只有完整结算才写入个人纪录',t=>{
  let random=0.211
  t.mock.method(Math,'random',()=>random)
  const data=new Map()
  const original=saves
  useStorage({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
  t.after(()=>useStorage(original))
  const scene=game(),plan=track()
  scene.tap(282,88)
  assert.match(scene.frame(26),/Take your time/)
  random=0.711
  for(let i=0;i<8;i++){
    const a=target(plan[i],0)
    scene.tap(a.x,a.y)
    const chain=i===2||i===5
    assert.match(scene.frame(0.3),chain?/Chain pop!  \+130/:/Bullseye!  \+100/)
    assert.equal(data.size,0)
    const labels=scene.frame((chain?1.06:0.71)-0.3)
    if(chain)assert.match(labels,/Bigger targets/)
  }
  assert.match(scene.frame(),/Perfect score.*860 pts.*Best 860 pts.*Same batch/)
  assert.equal(data.get('burst-lab:best:v1'),'860')
  scene.tap(195,656)
  assert.match(scene.frame(),/# 1 \/ 8  0 pts/)
  const a=target(plan[0],0)
  scene.tap(a.x,a.y)
  assert.match(scene.frame(),/100 pts/)
  assert.match(scene.frame(50),/Your score.*100 pts.*Best 860 pts.*Earn 220 more/)
  scene.tap(195,578)
  const b=target(track()[0],0)
  scene.tap(b.x,b.y)
  assert.match(scene.frame(),/100 pts/)
  scene.tap(51,32)
  assert.match(scene.frame(),/Mix Lab/)
  scene.tap(195,278)
  assert.match(scene.frame(2),/Popped|New recipe/)
  const next=game()
  next.tap(282,88)
  assert.match(next.frame(),/Best 860 pts/)
})

function swipeSheet(scene){
  scene.pointer('down',71,168)
  for(let i=0;i<5;i++){
    const y=168+i*62
    scene.pointer('move',i%2?319:71,y)
    scene.pointer('move',i%2?71:319,y)
  }
  scene.pointer('up',319,416)
}

function heavyHit(scene,x=195,y=289) {
  scene.pointer('down',x,y)
  assert.match(scene.frame(0.5),/Release for a shockwave/)
  scene.pointer('up',x,y)
}

test('泡泡膜按划线路径逐格计数，不重复按破，切换材料保留进度，换一张可重新连按',()=>{
  const a=game()
  assert.match(a.frame(),/Candy.*Bubbles.*Ice.*Cheese/)
  a.tap(148,582)
  a.pointer('down',71,168);a.pointer('move',319,168);a.pointer('move',71,168)
  assert.match(a.frame(0.06),/Bubbles  5 \/ 25.*Streak: 5 /)
  a.pointer('cancel',319,416)
  a.pointer('move',71,416)
  a.tap(60,578)
  assert.match(a.frame(),/Tap to burst/)
  a.tap(151,578)
  assert.match(a.frame(200),/Bubbles  5 \/ 25/)
  a.tap(299,89)
  swipeSheet(a)
  assert.match(a.frame(0.7),/One swipe!.*Bubbles Stamps 3 \/ 3/)
  a.tap(195,499)
  assert.match(a.frame(),/Bubbles  0 \/ 25/)
})

test('清空泡泡纸后切换标签和看图鉴不触发插屏，明确重玩只触发一次',()=>{
  const a=game()
  a.tap(148,582)
  swipeSheet(a)
  assert.match(a.frame(.7),/Again/)
  for(const x of [60,148]){
    assert.notEqual(a.pointer('down',x,580),'next-round')
    a.pointer('up',x,580)
  }
  assert.notEqual(a.pointer('down',250,639),'next-round')
  a.pointer('up',250,639)
  a.tap(12,160)
  assert.equal(a.pointer('down',195,499),'next-round')
  assert.notEqual(a.pointer('up',195,499),'next-round')
  assert.notEqual(a.pointer('down',195,499),'next-round')
  assert.match(a.frame(),/Bubbles  0 \/ 25/)
})

test('冰壳轻点留裂纹、重击震落相邻冰片，取消蓄力不落锤',()=>{
  const a=game()
  a.tap(240,578)
  a.pointer('down',230,219)
  a.frame(1)
  a.pointer('cancel',230,219)
  assert.match(a.frame(1),/Ice  0 \/ 6/)
  assert.ok(!a.sounds.includes('glass'))
  a.tap(230,219)
  assert.match(a.frame(0.07),/Cracked/)
  a.tap(230,219)
  assert.match(a.frame(0.12),/Ice  1 \/ 6/)
  assert.ok(a.sounds.includes('glass'))
  a.tap(299,89)
  for(const n of [1,3,6]) {
    heavyHit(a)
    assert.ok(a.frame(0.17).includes('Ice  '+n+' / 6'))
  }
  assert.match(a.frame(300),/Saved in 3 hits.*Ice Stamps 3 \/ 3/)
})

test('芝士可部分拉断再回弹，斜拉可撕下整片，双击已取走的区域不会重复计数',()=>{
  const a=game()
  a.tap(330,578)
  a.pointer('down',104,279)
  a.pointer('move',104,205)
  assert.match(a.frame(0.1),/Keep pulling! 3 strands/)
  a.pointer('up',104,205)
  a.frame(2)
  a.pointer('down',104,279)
  assert.match(a.frame(),/Keep pulling! 3 strands/)
  a.pointer('up',150,115)
  a.tap(104,275);a.tap(104,275)
  assert.match(a.frame(1),/Cheese  1 \/ 3.*Diagonal tear/)
  for(const x of [195,286]){
    a.pointer('down',x,279)
    a.pointer('move',x,115)
    a.pointer('up',x,115)
  }
  assert.match(a.frame(1),/15 strands snapped.*Cheese Stamps 2 \/ 3/)
})

test('九枚印章独立保存，手账可直达材料，切回原糖果不覆盖配方图鉴',t=>{
  const data=new Map([['burst-lab:recipes:v1','1']])
  const original=saves
  useStorage({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
  t.after(()=>useStorage(original))
  const a=game()
  a.tap(330,578)
  a.pointer('down',104,280)
  a.pointer('cancel',104,50)
  assert.match(a.frame(300),/Cheese  0 \/ 3/)
  for(const x of [104,195,286]){
    a.pointer('down',x,280);a.pointer('move',x-55,107);a.pointer('up',x-55,107)
  }
  a.tap(274,31)
  assert.match(a.frame(),/My stamp book.*3 \/ 9/)
  a.tap(205,244)
  swipeSheet(a)
  a.tap(237,576)
  for(let i=0;i<3;i++)heavyHit(a)
  assert.equal(data.get('burst-lab:stamps:v1'),'511')
  assert.equal(data.get('burst-lab:recipes:v1'),'1')
  const b=game()
  b.tap(146,578)
  b.tap(296,650)
  assert.match(b.frame(),/9 \/ 9 stamps.*All stamps earned/)
  b.tap(329,128)
  b.tap(59,586)
  assert.match(b.frame(),/Book 1 \/ 15.*Pop Rush/)
})

function experimentTable(){
  const a=game()
  assert.match(a.frame(),/Tap to burst.*Mix Lab/)
  a.tap(296,501)
  assert.match(a.frame(),/Mix Lab.*Book.*Add/)
  return a
}

function chooseExperiment(a,id) {
  a.tap(272,31)
  a.tap(64+85*(id%4),191+92*Math.floor(id/4))
  a.tap(82,686)
}

function performMotion(a,motion){
  if(motion===0){
    a.pointer('down',195,356);a.pointer('move',216,280)
    a.frame(0.2)
    a.pointer('up',195,163)
  }else if(motion===1)a.tap(190,249)
  else if(motion===2){
    a.pointer('down',299,272)
    for(let k=1;k<=8;k++){
      const angle=k*Math.PI/4
      a.pointer('move',195+104*Math.cos(angle),272+104*Math.sin(angle))
    }
    a.pointer('up',299,272)
  }else if(motion===3){
    a.pointer('down',195,269)
    assert.match(a.frame(0.72),/Release to see/)
    a.pointer('up',195,269)
  }else{
    a.pointer('down',82,271)
    a.pointer('up',305,268)
  }
}

test('实验皿六种纯材料各有独立的受力、留痕、滴落、破泡和吸附响应',()=>{
  for(let id=0;id<6;id++){
    const m=mixture([0,1,2,3,4,5].map(i=>Number(i===id)))
    const touch=(type,x,y)=>touchMix(m,type,x,y,()=>{})
    touch('down',0,67)
    touch('move',0,-67)
    advanceMix(m,0.24)
    assert.equal(m.height.some(v=>Math.abs(v)>0.05),id===0)
    assert.equal(m.drops.length>0,id===1)
    assert.equal(m.marks.length>0,id===2||id===3)
    assert.equal(m.points.some(q=>q.pop>0),id===4)
    if(id===5) {
      advanceMix(m,0.25)
      const mean=m.points.reduce((d,q)=>d+Math.hypot(q.x,q.y+67),0)/m.points.length
      assert.ok(mean<68)
    }
    const before=structuredClone(m)
    advanceMix(m,0)
    assert.deepEqual(m,before)
    touch('cancel',0,0)
    advanceMix(m,300)
    assert.ok(m.points.every(p=>Number.isFinite(p.x+p.y+p.vx+p.vy)))
    assert.equal(m.drops.length+m.marks.length,0)
  }
})

test('自由混合可调剂量，长按单选，取消触控不加料不收藏，慢动作不延长手势门槛',()=>{
  const a=experimentTable()
  a.pointer('down',195,632)
  a.frame(0.8)
  a.pointer('cancel',195,632)
  assert.match(a.frame(),/Add Honey/)
  a.tap(195,632);a.tap(195,632)
  assert.match(a.frame(),/Jelly 1 scoop Honey 2 scoops/)
  a.pointer('down',193,355);a.pointer('move',195,162);a.pointer('cancel',0,0)
  assert.match(a.frame(210),/Book 0 \/ 16/)
  a.pointer('down',310,711);a.frame(0.58);a.pointer('up',310,711)
  assert.match(a.frame(),/Ferrofluid 1 scoop/)
  assert.doesNotMatch(a.frame(),/Jelly 1 scoop|Honey 2 scoops/)
  a.tap(194,706)
  a.tap(329,82)
  a.pointer('down',195,270);a.frame(0.25);a.pointer('up',195,270)
  assert.match(a.frame(),/Book 0 \/ 16/)
  performMotion(a,3)
  assert.match(a.frame(0.5),/Normal.*New · Iron Urchin/)
  a.tap(42,31)
  assert.match(a.frame(),/Pop Rush.*Mix Lab.*Candy/)
})

test('图谱覆盖所有双材料组合与六材隐藏款，配好材料后需真实操作才会收藏',()=>{
  const pairs=new Set()
  const a=experimentTable()
  for(const f of formulas){
    if(f.ids.length===2)pairs.add(f.ids.slice().sort().join(','))
    chooseExperiment(a,f.id)
    const ready=a.frame()
    assert.ok(ready.includes('Book '+f.id+' / 16')&&ready.includes('Goal · '+f.name))
    performMotion(a,f.motion)
    const outcome=a.frame(0.49)
    assert.ok(outcome.includes('New · '+f.name))
    assert.ok(outcome.includes('Book '+(f.id+1)+' / 16'))
  }
  assert.equal(pairs.size,15)
  assert.equal(formulas[15].ids.length,6)
})

test('收藏可重启后按原配比复刻并慢放，损坏记录不影响其他反应和旧图鉴',t=>{
  const key='burst-lab:effects:v1'
  const data=new Map([['burst-lab:recipes:v1','7'],['burst-lab:stamps:v1','21']])
  const original=saves
  useStorage({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
  t.after(()=>useStorage(original))
  const a=experimentTable()
  a.tap(195,633);a.tap(195,633)
  performMotion(a,0)
  assert.match(a.frame(0.2),/New · Amber Falls/)
  const records=JSON.parse(data.get(key))
  assert.deepEqual(records[0].amounts,[1,2,0,0,0,0])
  records[1]={...records[0],id:1}
  records[2]={...records[0],id:2,amounts:[0,0,1,101,0,0]}
  data.set(key,JSON.stringify(records))
  assert.equal(readRecords().filter(Boolean).length,1)
  const b=experimentTable()
  chooseExperiment(b,0)
  assert.match(b.frame(),/Jelly 1 scoop Honey 2 scoops/)
  performMotion(b,0)
  assert.match(b.frame(),/Book 1 \/ 16.*Remixed · Amber Falls/)
  b.tap(274,31)
  assert.match(b.frame(),/Found · Amber Falls.*Jelly×1  Honey×2/)
  b.tap(272,684)
  assert.match(b.frame(0.6),/Slow motion.*Amber Falls.*Replay/)
  b.tap(93,687)
  assert.match(b.frame(300),/Back to lab/)
  b.tap(261,686)
  assert.match(b.frame(),/Jelly 1 scoop Honey 2 scoops/)
  assert.equal(data.get('burst-lab:recipes:v1'),'7')
  assert.equal(data.get('burst-lab:stamps:v1'),'21')
})

test('下滑减量保留其余材料，最后一勺不可清空，蜂蜜比例会改变果冻的波动与滴落',()=>{
  const a=experimentTable()
  a.tap(195,633);a.tap(195,633);a.tap(79,710)
  a.pointer('down',195,633);a.pointer('move',195,663);a.pointer('up',195,663)
  assert.match(a.frame(),/Jelly 1 scoop Honey 1 scoop Sand Slime 1 scoop/)
  for(const [x,y] of [[195,633],[79,710],[79,633]]){
    a.pointer('down',x,y);a.pointer('up',x,y+37)
  }
  assert.match(a.frame(),/Jelly 1 scoop Honey Sand Slime Foam Ferrofluid/)
  const light=mixture([5,1,0,0,0,0]),sticky=mixture([1,5,0,0,0,0])
  for(const m of [light,sticky]){
    touchMix(m,'down',0,61,()=>{})
    touchMix(m,'move',0,-64,()=>{})
    advanceMix(m,0.24)
  }
  assert.ok(light.drops[0].y>sticky.drops[0].y)
  assert.notDeepEqual(light.height,sticky.height)
})

test('反应明信片先隐藏材料和名字，播放和定格不改收藏，揭晓后按自选勺数复刻',()=>{
  const a=experimentTable()
  a.tap(195,633);a.tap(195,633)
  performMotion(a,0)
  assert.match(a.frame(0.5),/New · Amber Falls.*Share.*Replay/)
  a.tap(257,493)
  const question=a.frame(80)
  assert.match(question,/in the mix.*Clues.*2 types · 3 scoops.*Pull up.*Reveal recipe/)
  assert.doesNotMatch(question,/Amber Falls|Jelly|Honey|Book|Add/)
  a.tap(195,335)
  assert.match(a.frame(0.54),/Tap to freeze.*Best shot/)
  a.tap(195,335)
  assert.match(a.frame(20),/Tap to play.*Best shot/)
  a.tap(83,737)
  assert.match(a.frame(),/Play/)
  a.tap(275,738)
  assert.match(a.frame(),/Amber Falls.*My recipe.*Jelly × 1.*Honey × 2.*Riddle.*Mix this recipe/)
  a.tap(83,737)
  assert.doesNotMatch(a.frame(),/Jelly|Honey/)
  a.tap(275,738);a.tap(275,738)
  assert.match(a.frame(),/Book 1 \/ 16.*Goal · Amber Falls.*Jelly 1 scoop Honey 2 scoops/)
  performMotion(a,0)
  assert.match(a.frame(),/Remixed · Amber Falls/)
})

test('图谱仅可展示已收藏的反应，六种材料明信片能返回原条目，原慢放入口仍有效',()=>{
  const a=experimentTable()
  a.tap(270,32)
  assert.doesNotMatch(a.frame(),/Share/)
  a.tap(335,82)
  chooseExperiment(a,15)
  performMotion(a,2)
  a.tap(273,31)
  assert.match(a.frame(),/Found · Rainbow Nebula.*Share.*Slow replay/)
  a.tap(310,551)
  assert.match(a.frame(),/in the mix.*6 types · 6 scoops/)
  a.tap(275,738)
  assert.match(a.frame(),/Rainbow Nebula.*Jelly×1.*Honey×1.*Sand×1.*Slime×1.*Foam×1.*Ferrofluid×1/)
  a.tap(43,30)
  assert.match(a.frame(),/Reactions.*Found · Rainbow Nebula/)
  a.tap(275,685)
  assert.match(a.frame(0.9),/Slow motion.*Rainbow Nebula/)
  a.tap(260,683)
  a.tap(54,82)
  a.tap(271,30);a.tap(321,469);a.tap(310,551)
  a.tap(275,738);a.tap(275,738)
  assert.match(a.frame(),/6 types.*Goal · Rainbow Nebula/)
})
