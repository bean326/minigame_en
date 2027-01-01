import test from 'node:test'
import assert from 'node:assert/strict'
import {cues} from '../games/fair-cut/sounds.js'
import {poutWeight} from '../games/fair-cut/kitchen.js'
import {duetFrame,poseFor} from '../games/fair-cut/reactions.js'
import {createGame} from '../games/fair-cut/main.js'

const plate=n=>({scores:[n,100-n],diff:2*Math.abs(50-n),win:Math.abs(50-n)<=2.5})

test('连续两次同侧未达标才委屈，换边和过关中断，不占用下一盘',()=>{
  const plan=cues.createDirector()
  for(const side of [-1,1]){
    const pet=side>0?'dog':'cat'
    const first=plan(plate(50+side*7))
    assert.deepEqual(first.miss,{pet,upset:false})
    const second=plan(plate(50+side*9),null,null,first.miss)
    assert.deepEqual(second.miss,{pet,upset:true})
    const changed=plan(plate(50-side*7),null,null,second.miss)
    assert.equal(changed.miss.upset,false)
    const fresh=plan(plate(50+side*6))
    assert.equal(fresh.miss.upset,false)
    assert.equal(plan(plate(50+side*2),null,null,fresh.miss).miss,undefined)
  }
  assert.equal(poutWeight(null),0)
  assert.equal(poutWeight(.5),1)
  assert.ok(poutWeight(3.3)<1&&poutWeight(3.3)>0)
  assert.equal(poutWeight(3.6),0)
})

test('刚好达标时两只一起欢呼，平分仍击掌，整章和三人关保留原反馈',()=>{
  for(const n of [47.5,50,52.5]){
    const plan=cues.createDirector()
    const first=plan(plate(56))
    const second=plan(plate(61),null,null,first.miss)
    const r=plate(n)
    r.show=plan(r,null,null,second.miss)
    assert.equal(r.show.comfort,'dog')
    assert.equal(r.show.egg,n===50?'five':null)
    assert.equal(r.show.miss,undefined)
    const played=[]
    cues.reaction(name=>played.push(name),r)
    assert.deepEqual(played,['purr'])
    const act=cues.expression(r,'dog',.85)
    assert.equal(act.role,null)
    assert.equal(poseFor('dog',act,duetFrame(act)).move,'relieved')
    assert.equal(cues.expression(r,'cat',.85).role,null)
    if(n!==50){
      const sameSide=plate(n>50?58:42)
      assert.equal(plan(sameSide).chain,1)
      assert.equal(plan(sameSide).egg,null)
      assert.equal(plan(sameSide).egg,n>50?'steal':'fury')
    }
    assert.equal(plan({...r,chapterClear:true},null,null,second.miss),undefined)
    assert.equal(plan({scores:[25,45,30]},null,null,second.miss),undefined)
  }
})

test('点单按目标份量判少拿者，不按两块的绝对大小判断',()=>{
  const batch={order:{cat:70},hits:0,menu:Array(5)}
  const plan=cues.createDirector()
  const miss={scores:[60,40],diff:10,win:false}
  const a=plan(miss,null,batch),b=plan(miss,null,batch,a.miss)
  assert.deepEqual(b.miss,{pet:'cat',upset:true})
  const good=plan({scores:[68,32],diff:2,win:true},null,batch,b.miss)
  assert.equal(good.comfort,'cat')
})

test('真实重试可立即出刀，回放不累计，重新选同关不继承情绪',t=>{
  const original=globalThis.Path2D
  globalThis.Path2D=class{}
  t.after(()=>{if(original)globalThis.Path2D=original;else delete globalThis.Path2D})
  const brush=()=>({addColorStop(){}})
  const ctx=new Proxy({globalAlpha:1,canvas:{width:390,height:780},createLinearGradient:brush,createRadialGradient:brush},
    {get:(o,k)=>o[k]??(()=>{})})
  const sounds=[]
  const game=createGame({ctx,cues,sfx:name=>sounds.push(name)})
  let now=0
  function draw(dt){game.draw(now+=dt,Math.min(.08,dt),dt)}
  function tap(x,y){
    game.pointer('down',x,y)
    game.pointer('up',x,y)
    draw(0)
  }
  function cut(y){tap(195,y);draw(.85)}
  tap(195,510)
  cut(428)
  tap(195,295);draw(2.6);tap(90,710)
  tap(275,710);draw(.52);cut(424)
  assert.equal(sounds.at(-1),'pets-cat-medium')
  tap(90,710)
  cut(428);tap(275,710);cut(428);tap(275,710)
  draw(.65);draw(1.5);draw(1.6)
  cut(424)
  assert.equal(sounds.at(-1),'purr')
  tap(90,710)
  cut(412);tap(275,710);cut(412);tap(275,710)
  tap(62,710);tap(150,194)
  cut(416)
  assert.equal(sounds.at(-1),'pets-dog-medium')
})
