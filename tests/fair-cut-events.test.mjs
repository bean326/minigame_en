import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame} from '../games/fair-cut/main.js'
import {useStorage} from '../shared/platform.js'

// Exercise the actual English board and controls without a portal SDK.
function play(t,withStats=true){
  if(!globalThis.Path2D){
    globalThis.Path2D=class{}
    t.after(()=>{delete globalThis.Path2D})
  }
  const stored=new Map(),events=[],labels=[]
  useStorage({getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)})
  const keys=['home','start','begin','tick','guide','cut','finish','next','retry','plate','interrupt','leave']
  const stats=Object.fromEntries(keys.map(key=>[key,(...args)=>events.push([key,...args])]))
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({
    canvas:{width:390},fillText:value=>labels.push(value),
    createRadialGradient:gradient,createLinearGradient:gradient
  },{get:(obj,key)=>obj[key]??(()=>{})})
  const game=createGame({ctx,sfx(){},stats:withStats?stats:undefined})
  let time=0
  function draw(dt=0){
    labels.length=0
    time+=dt
    game.draw(time,Math.min(.08,dt),dt)
    return labels.join(' ')
  }
  function tap(x,y){
    game.pointer('down',x,y)
    game.pointer('up',x,y)
    return draw()
  }
  const calls=key=>events.filter(e=>e[0]===key).map(e=>e.slice(1))
  return {game,draw,tap,calls,stored}
}

test('Fair Cut reports real starts, cuts and outcomes, excluding the lobby and level previews',t=>{
  const {game,draw,tap,calls}=play(t)
  assert.match(draw(.3),/Fair Cut.*Start.*Levels/)
  assert.deepEqual(calls('home'),[[true,false,.3]])
  tap(115,592)
  game.onHide()
  assert.deepEqual(calls('interrupt'),[['menu']])
  assert.deepEqual(calls('begin'),[])
  tap(92,680)
  assert.match(tap(195,510),/Strawberry Cake.*Skip/)
  assert.deepEqual(calls('start'),[[false]])
  assert.deepEqual(calls('guide'),[['basic']])
  tap(55,420)
  assert.equal(calls('cut').length,0)
  draw(1.2)
  tap(195,450)
  assert.match(draw(.8),/Retry/)
  assert.deepEqual(calls('cut'),[['basic',false]])
  assert.ok(calls('tick').some(([dt])=>dt===1.2))
  assert.ok(calls('finish')[0][1]>5)
  tap(275,710)
  tap(195,420)
  assert.match(draw(.8),/Perfect cut.*Next/)
  game.onHide()
  assert.match(tap(275,710),/Crescent Roll/)
  assert.deepEqual(calls('begin'),[
    ['normal',1,'Strawberry Cake'],['normal',1,'Strawberry Cake'],['normal',2,'Crescent Roll']
  ])
  assert.equal(calls('retry').length,1)
  assert.deepEqual(calls('finish').map(([win])=>win),[false,true])
  assert.equal(calls('next').length,1)
  assert.equal(calls('interrupt').at(-1)[0],'play')
  const exits=calls('leave').length
  game.destroy()
  assert.equal(calls('leave').length,exits+1)
})

test('Fair Cut separates manual practice from progress and distinguishes a skip from timeout',t=>{
  const {game,draw,tap,calls,stored}=play(t)
  draw()
  tap(33,33)
  game.onHide()
  assert.deepEqual(calls('interrupt'),[['manual']])
  assert.match(tap(195,527),/Practice.*Skip/)
  tap(245,33)
  tap(195,450)
  assert.match(draw(.8),/Back to guide.*Try again/)
  tap(275,710)
  assert.doesNotMatch(draw(5),/Skip/)
  draw(1)
  tap(110,710)
  assert.deepEqual(calls('begin'),[['practice'],['practice']])
  assert.deepEqual(calls('finish').map(([done])=>done),[true])
  assert.deepEqual(calls('guide'),[['practice'],['practice',true],['practice'],[null]])
  assert.equal(stored.size,0)
  tap(195,690)
  assert.match(tap(195,510),/Strawberry Cake.*Skip/)
})

test('Fair Cut counts the result of each special mode without sending a main-level score',t=>{
  for(const [x,mode] of [[51,'daily'],[123,'duel'],[195,'streak'],[267,'orders'],[339,'night']]){
    const {draw,tap,calls}=play(t)
    draw()
    tap(x,689)
    assert.deepEqual(calls('begin').map(([key])=>key),[mode])
    tap(195,420)
    if(mode==='duel'){
      assert.equal(calls('finish').length,0)
      tap(275,710)
      tap(195,420)
    }
    const result=draw(.8)
    assert.equal(calls('finish').length,1,mode)
    assert.equal(calls('finish')[0].length,mode==='daily'?2:1,mode)
    if(mode==='orders'||mode==='night'){
      tap(275,710)
      assert.equal(calls('plate').length,2)
    }
    if(mode==='streak'){
      assert.match(result,/Again/)
      tap(275,710)
      assert.equal(calls('retry').length,1)
      assert.equal(calls('plate').length,2)
    }
  }
})

test('A code duel begins once per round without including the entered code in an event',t=>{
  const {draw,tap,calls}=play(t)
  draw()
  tap(123,689)
  tap(266,710)
  for(const digit of '0325363'){
    const i=digit==='0'?10:Number(digit)-1
    tap(89+106*(i%3),343+68*Math.floor(i/3))
  }
  assert.match(tap(195,635),/Strawberry Cake/)
  assert.deepEqual(calls('begin'),[['duel']])
  tap(195,420)
  draw(.8)
  assert.deepEqual(calls('finish'),[[true]])
  tap(275,710)
  assert.deepEqual(calls('begin'),[['duel'],['duel']])
})

test('Fair Cut still runs without analytics and keeps gameplay paused under the home prompt',t=>{
  const {game,draw,tap,calls}=play(t,false)
  draw()
  tap(195,510)
  tap(33,33)
  draw(5)
  game.onHide()
  assert.match(tap(115,465),/Skip/)
  tap(195,420)
  assert.match(draw(.8),/Perfect cut/)
  game.destroy()
  assert.deepEqual(calls('begin'),[])
})
