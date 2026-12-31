import test from 'node:test'
import assert from 'node:assert/strict'
import {ticketNumber,ticketValue,numberPad} from '../shared/invite.js'
import {nightCase,examine,correct} from '../games/midnight-store/traces.js'
import {advance,resolve} from '../games/midnight-store/shift.js'
import {newPatrol,locate,nextRoom,recorded} from '../games/midnight-store/patrol.js'
import {cases} from '../games/midnight-store/anomalies.js'
import {questionId,readQuestions} from '../games/rebirth-life/quiz.js'
import {newLife,chapter,choose} from '../games/rebirth-life/story.js'
import {startPhotos,photoChapter,pickPhoto} from '../games/rebirth-life/photos.js'
import {wiring,turnTile,tileAt,circuit} from '../games/rebirth-life/lamp.js'

test('题号保留前导零，任一位输入错误或作品不符均拒绝',()=>{
  for(const id of [0,6,4058,44889,95999,96000,98186]){
    const text=ticketNumber(id)
    assert.equal(text.length,6)
    assert.equal(ticketValue(text),id)
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      if(Number(text[i])===j)continue
      assert.equal(ticketValue(text.slice(0,i)+j+text.slice(i+1)),-1)
    }
  }
  assert.equal(readQuestions(95999),null)
  assert.equal(ticketValue(''),-1)
})

test('不同长度的题号有独立校验，输入错误可修改、重填或取消',()=>{
  for(const length of [6,7]){
    const input=numberPad(null,()=>{},{},length)
    const expected=ticketNumber(987,length)
    let accepted=0,cancelled=0
    const tap=(x,y)=>input.tap(x,y,()=>cancelled++,value=>{accepted++; assert.equal(value,987);return true})
    const enter=code=>{
      for(const d of code.split('')){
        const slot=d==='0'?10:Number(d)-1
        tap(89+106*(slot%3),342+68*Math.floor(slot/3))
      }
    }
    enter('012');tap(311,130)
    assert.equal(cancelled,1)
    enter(expected.slice(0,-1));tap(193,635)
    assert.equal(accepted,0)
    enter(String((Number(expected.at(-1))+1)%10));tap(193,635)
    assert.equal(accepted,0)
    enter(expected);tap(299,546);enter(expected.at(-1));tap(193,635)
    assert.equal(accepted,1)
    enter('84');tap(89,546);enter(expected);tap(193,635)
    assert.equal(accepted,2)
  }
})

test('每夜先验货，真货也要核对监控，重玩时清空读数和取证记录',()=>{
  const seen=new Set()
  const swapped=new Set()
  for(let n=0;n<3;n++)for(let seed=0;seed<500;seed++){
    const shift=nightCase(n,seed)
    const expected=structuredClone(shift.visits)
    assert.equal(shift.visits.filter(v=>v.goods).length,n===2?1:2)
    assert.equal(resolve(shift,'open'),undefined)
    assert.equal(shift.faults,0)
    for(const v of shift.visits){
      const {odd,marks}=v.trace
      assert.equal(marks.filter(m=>m.side===marks[odd].side).length,1)
      if(v.goods){
        assert.ok(v.rule===4||v.rule===0)
        assert.ok(!v.slip&&!v.goods.read)
        const anomaly=v.invisible||v.cameraId!==v.id||v.clockError
        assert.equal(v.expected,v.goods.label===v.goods.scan&&!anomaly?'open':'lock')
        if(anomaly){
          assert.equal(v.goods.label,v.goods.scan)
          swapped.add(n)
        }
        seen.add(n+v.expected)
      }
    }
    const {odd,marks}=shift.visits[0].trace
    assert.equal(examine(shift,marks[odd].x,marks[odd].y),true)
    const v=shift.visits[0]
    v.goods.read=true
    assert.ok(resolve(shift,v.expected).ok)
    assert.deepEqual(nightCase(n,seed).visits,expected)
  }
  assert.equal(seen.size,6)
  assert.deepEqual(swapped,new Set([0,1]))
})

test('品名一致也要拒绝监控中消失或被替换的来客，复盘保留实际判断',()=>{
  for(const night of [0,1]){
    let s,idx
    for(let i=0;i<500;i++){
      s=nightCase(night,i)
      idx=s.visits.findIndex(v=>v.rule===0&&v.goods)
      if(idx>=0)break
    }
    assert.ok(idx>0)
    s.index=idx
    const v=s.visits[idx]
    for(const action of ['open','lock']){
      const copy=structuredClone(s)
      const person=copy.visits[idx]
      person.goods.read=true
      assert.equal(person.goods.scan,v.goods.label)
      const answer=resolve(copy,action)
      assert.match(answer.why,/Names match. Camera wrong/)
      assert.deepEqual(person.decision,{action,ok:action==='lock'})
      assert.equal(answer.ok,action==='lock')
    }
  }
})

test('取证仅一次、点空白不扣机会，第三枚可以撤回一次失误，重新判断不重复计数',()=>{
  const shift=nightCase(0,17)
  for(let i=0;i<3;i++){
    const v=shift.visits[shift.index]
    if(v.goods)v.goods.read=true
    const point=v.trace.marks[v.trace.odd]
    assert.equal(examine(shift,5,5),null)
    assert.equal(examine(shift,point.x,point.y),true)
    assert.equal(examine(shift,point.x,point.y),null)
    if(i<2){resolve(shift,v.expected);advance(shift)}
  }
  const wrong=resolve(shift,'wrong')
  assert.equal(correct(shift,wrong),true)
  assert.equal(shift.faults,0)
  assert.equal(shift.perfect,2)
  assert.equal(shift.inspected,3)
  assert.equal(correct(shift,resolve(shift,'wrong')),false)
  advance(shift)
  const {marks,odd}=shift.visits[shift.index].trace
  const p=marks[(odd+1)%6]
  assert.equal(examine(shift,p.x,p.y),false)
  assert.equal(examine(shift,marks[odd].x,marks[odd].y),null)
  assert.equal(shift.inspected,3)
})

test('夜巡轮换四区，十六轮找到四十八处证据，重复点击不累计',()=>{
  let mask=0,deck=[]
  for(let round=0;round<16;round++){
    const p=newPatrol(mask,()=>.51,deck)
    for(let room=0;room<3;room++){
      const id=p.deck[room]
      assert.equal(Math.floor(id/4),room+3*(round%4))
      assert.equal(recorded(p.mask,id),false)
      assert.equal(locate(p,-10,10),null)
      assert.equal(locate(p,10,20),false)
      assert.equal(locate(p,...cases[id]),true)
      assert.equal(locate(p,...cases[id]),null)
      nextRoom(p)
    }
    assert.equal(p.errors,3)
    assert.equal(p.report,true)
    mask=p.mask;deck=p.deck
  }
  assert.equal(mask,2**48-1)
  assert.ok(newPatrol(mask,()=>.5,deck).deck.every((id,i)=>id!==deck[i]))
})

test('旧存档保留低十二位，双重异常可逆序发现，不能跳过、重复计分或覆盖高位',()=>{
  let mask=4095,deck=[]
  for(let n=0;n<6;n++){
    const p=newPatrol(mask,()=>.999,deck,true)
    for(let i=0;i<3;i++){
      const [a,b]=p.targets[i]
      assert.notEqual(a,b)
      assert.equal(locate(p,...cases[b]),true)
      nextRoom(p);assert.equal(p.index,i)
      assert.equal(locate(p,...cases[b]),null)
      assert.equal(locate(p,...cases[a]),true)
      nextRoom(p)
    }
    assert.equal(p.errors,0)
    assert.ok(p.report)
    mask=Number(String(p.mask));deck=p.deck
  }
  assert.equal(mask,2**48-1)
})

test('四种工作台接线均初始断路，旋转能导通，点在框外无效',()=>{
  assert.equal(tileAt(194,350),4)
  assert.equal(tileAt(336,350),-1)
  for(let i=0;i<4;i++){
    const board=wiring(false,i)
    assert.equal(circuit(board).lit,false)
    const goal=wiring(true)
    board.forEach((v,k)=>{if(v!==goal[k])board[k]=turnTile(v)})
    assert.ok(circuit(board).lit)
    board[3]=turnTile(3)
    assert.equal(circuit(board).lit,false)
  }
})

test('默契题完整还原两篇所有合法选择，包括旧版挂断、灯店接线、原稿和隐藏底片',()=>{
  const ids=new Set()
  function check(book,state,path){
    const scene=book?photoChapter(state):chapter(state)
    if(state.id==='end'){
      const id=questionId(book,path)
      assert.ok(!ids.has(id));ids.add(id)
      const game=readQuestions(ticketValue(ticketNumber(id)))
      assert.equal(game.book,book)
      assert.deepEqual(game.ending,scene)
      assert.deepEqual(game.steps,path.map(({pick,scene})=>({pick,scene})))
      return
    }
    if(state.id==='deal'&&!state.annotated)check(book,{...state,annotated:true},path)
    if(state.id==='crisis'&&!state.proof)check(book,{...state,proof:true},path)
    if(state.id==='wick'&&!state.lit)check(book,{...state,lit:true},path)
    if(['keys','design','storm'].includes(state.id)&&!state.detail)check(book,{...state,detail:true},path)
    scene.choices.forEach((_,pick)=>{
      if(state.legacy&&pick!==1)return
      const next=book?pickPhoto(state,pick,true):choose(state,pick)
      check(book,next,path.concat({pick,detail:!!state.detail,annotated:!!state.annotated,proof:!!state.proof,lit:!!state.lit,legacy:!!state.legacy,scene}))
    })
  }
  check(0,newLife(),[])
  check(0,{...newLife(),legacy:true},[])
  check(1,startPhotos(),[])
  for(let id=92000;id<100000;id++)assert.equal(!!readQuestions(id),ids.has(id))
})
