import test from 'node:test'
import assert from 'node:assert/strict'
import {stage,count,divide,mass,portions} from '../games/fair-cut/geometry.js'
import {start,items,resolve,advance,tapCache,haulSurvivor} from '../games/doomsday-survival/journey.js'
import {makeShift,resolve as judge,advance as next} from '../games/midnight-store/shift.js'
import {newLife,chapter,choose} from '../games/rebirth-life/story.js'
import {shells,cores,recipeId,explode,updatePieces,floorY} from '../games/burst-lab/candy.js'

test('切割前后总重量守恒，中心平分首关，空划无效',()=>{
  assert.equal(count,8)
  for(let i=0;i<count;i++){
    const {layers}=stage(i)
    assert.equal(divide(layers,[150,150],[151,259]),null)
    const cuts=divide(layers,[-180,0],[180,0])
    assert.ok(cuts)
    assert.ok(Math.abs(mass(layers)-cuts[0].weight-cuts[1].weight)<1e-6)
    if(!i)assert.deepEqual(portions(cuts),[50,50])
  }
  const fill=divide(stage(3).layers,[0,-180],[0,180])
  assert.ok(fill[0].weight>fill[1].weight)
})

test('末日的 220 组背包都能通过开箱和救援走满七天，特定路线解锁隐藏结局',()=>{
  let total=0
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)for(let k=j+1;k<items.length;k++){
    total++
    const s=start([items[i],items[j],items[k]],()=>0.2)
    for(let n=1;n<=7;n++){
      assert.equal(s.day,n)
      if(s.day===4)haulSurvivor(s)
      if(s.cache&&s.hp>1){
        tapCache(s)
        s.cache.time=s.cache.center/(s.day===2 ? .72 : .93)
        tapCache(s)
      }
      const moves=s.scene.options.map((o,i)=>({i,option:o})).filter(m=>!m.option.locked)
      moves.sort((a,b)=>b.option.hp-a.option.hp||b.option.people-a.option.people)
      resolve(s,moves[0].i);advance(s)
    }
    assert.ok(s.hp>0&&s.ending&&s.ending.id!=='lost')
  }
  assert.equal(total,220)
  const s=start(['keys','dog','radio'],()=>0.9)
  for(const i of [0,2,0,2,1,0,0]){resolve(s,i);advance(s)}
  assert.equal(s.ending.title,'Northport Guardians')
})

test('夜班守则区分两点前后、监控、日期和接班人，结算不可重复',()=>{
  const decisions=new Set()
  for(const n of [.01,.99]){
    const s=makeShift(()=>n)
    let result
    for(const v of s.visits){
      if(v.goods)v.goods.read=true
      const action=v.goods&&v.goods.scan!==v.goods.label||v.slip&&v.slip.code!==v.slip.reply?'lock':v.id===2?'silence':v.id===3||v.invisible||v.id===1&&v.time>='02:00'?'lock':'open'
      if(v.id===1)decisions.add(action)
      if(v.invisible)s.revealed=true
      assert.equal(judge(s,action).ok,true)
      assert.equal(judge(s,action),undefined)
      result=next(s)
    }
    assert.equal(result[0],'The eighth guest')
  }
  assert.equal(decisions.size,2)
  const s=makeShift(()=>.99)
  for(let i=0;i<2;i++){
    const v=s.visits[i]
    if(v.goods)v.goods.read=true
    judge(s,v.expected==='open'?'lock':'open')
    if(!i)next(s)
  }
  assert.equal(next(s)[0],'Missing clerk')
})

test('重生的每条路线都能结束，公司和灯店的十三个结局全部可达',()=>{
  const endings=new Set()
  function explore(s){
    assert.ok(s.step<=6)
    assert.ok(s.stats.every(v=>v>=0&&v<=10))
    const event=chapter(s)
    if(s.id==='end'){
      if(event[1]==='One more name')assert.ok(s.flags.includes('proof')&&s.flags.includes('expose'))
      if(event[1]==='A street of stars')assert.ok(['lit','display','teach'].every(flag=>s.flags.includes(flag)))
      if(s.flags.includes('atelier'))assert.equal(s.step,5)
      endings.add(event[1]);return
    }
    if(s.id==='crisis'&&!s.proof)explore({...s,proof:true})
    if(s.id==='wick'&&!s.lit)explore({...s,lit:true})
    const saved=JSON.stringify(s)
    for(let i=0;i<event.choices.length;i++)explore(choose(s,i))
    assert.equal(JSON.stringify(s),saved)
  }
  explore(newLife())
  assert.equal(endings.size,13)
})

test('爆浆配方索引不重复，碎片不会穿过地面',()=>{
  const indices=new Set()
  for(const [i] of shells.entries())for(const [j] of cores.entries()){
    indices.add(recipeId(i,j))
    const pieces=explode(i,j,195,279,10)
    for(let n=0;n<90;n++)updatePieces(pieces,1/60)
    assert.ok(pieces.length>0&&pieces.every(p=>Number.isFinite(p.x)&&p.y<=floorY))
  }
  assert.equal(indices.size,12)
})
