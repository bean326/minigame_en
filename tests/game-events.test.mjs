import assert from 'node:assert/strict'
import test from 'node:test'
import {runInNewContext} from 'node:vm'
import {gameScript,items} from '../scripts/build.mjs'
import {gameEvents} from '../shared/game-events.js'
import {createTracker} from '../games/fair-cut/tracker.js'
import {portalEvents} from '../shared/events/portal.js'

const code=await gameScript(items.find(([id])=>id==='fair-cut'))
async function launch({platformId,report,preview=false}={}){
  const events={},messages=[],portal=[]
  const on=(key,fn)=>{events[key]=fn}
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:s=>({width:s.length*12})},{get:(o,k)=>o[k]??(()=>{})})
  const canvas={getContext:()=>ctx,clientWidth:390,addEventListener:on,setPointerCapture(){},
    getBoundingClientRect:()=>({left:0,top:0,width:390,height:780})}
  const document={hidden:false,querySelector:()=>canvas,createElement:()=>({getContext:()=>ctx}),addEventListener:on}
  const bridge=platformId?{
    platform:{id:platformId,on(){},sendMessage:async msg=>messages.push(msg),
      sendCustomMessage:async(_,data)=>portal.push([data.category,data.what,data.action])},
    advertisement:{on(){}},EVENT_NAME:{},PLATFORM_MESSAGE:{GAME_READY:'ready',GAMEPLAY_STARTED:'play',GAMEPLAY_STOPPED:'stop'},
    setGameLoadingProgress(){}
  }:undefined
  await runInNewContext(code+';MiniGame.start(bridge,preview,report)',{
    document,window:{addEventListener:on},URLSearchParams,location:{search:''},
    requestAnimationFrame:()=>1,cancelAnimationFrame(){},performance:{now:()=>0},Path2D:class{},
    bridge,preview,report
  })
  return {messages,portal,tap(x,y){
    for(const type of ['pointerdown','pointerup'])events[type]({type,pointerId:1,clientX:x,clientY:y,button:0})
  },hide(){document.hidden=true;events.visibilitychange();events.pagehide()}}
}

test('任意发行方可注入统一接收函数，无平台识别、无重复投递，预览不发送',async()=>{
  for(const platformId of [undefined,'another-platform','poki']){
    const records=[]
    const g=await launch({platformId,report:e=>records.push(e)})
    g.tap(195,510)
    g.tap(195,420)
    g.hide()
    assert.deepEqual(records.map(e=>e.type),['home.view','home.start','mode.enter','level.enter',
      'guide.view','mode.firstCut','guide.play','level.success','game.hide'])
    assert.ok(records.every(e=>e.game==='fair-cut'))
    assert.equal(records[3].progress,0)
    assert.equal(records[7].progress,100)
    assert.equal(records[7].id,1)
    assert.deepEqual(g.portal,[])
  }
  const log=[]
  await launch({preview:true,report:e=>log.push(e)})
  assert.deepEqual(log,[])
  const unknown=await launch({platformId:'other'})
  unknown.tap(195,510)
  assert.deepEqual(unknown.portal,[])
})

test('Poki 只转发稳定的事件键，开始和结束仍由原来的生命周期控制',async()=>{
  const g=await launch({platformId:'poki'})
  g.tap(195,510)
  g.tap(245,33)
  g.tap(195,450)
  g.tap(275,710)
  g.tap(195,420)
  assert.deepEqual(g.portal.filter(([key])=>key==='level').map(e=>e.slice(1)),[
    ['1','start'],['1','fail'],['1','retry'],['1','start'],['1','complete']])
  assert.deepEqual(g.portal.filter(([key])=>key==='tutorial'),[['tutorial','basic','start'],['tutorial','basic','skip']])
  assert.ok(g.portal.flat().every(v=>typeof v==='string'&&!/[\/^]/.test(v)))
  assert.deepEqual(g.messages,['ready','play','stop','play','stop'])
})

test('上报同步异常、异步拒绝或没有适配器时，下一次事件仍可正常处理',async()=>{
  const types=[]
  const tracker=createTracker(e=>{
    types.push(e.type)
    if(e.type==='mode.enter')throw Error('unavailable')
    if(e.type==='level.enter')return Promise.reject(Error('offline'))
  })
  tracker.begin('normal',1,'Strawberry Cake')
  tracker.finish(true,0)
  tracker.finish(false,60)
  tracker.leave()
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(types,['mode.enter','level.enter','level.success'])
  assert.equal(portalEvents({id:'poki'}),undefined)
  assert.equal(gameEvents('another-game',null)('example'),undefined)
})
