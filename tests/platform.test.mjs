import test from 'node:test'
import assert from 'node:assert/strict'
import {connect,openSave} from '../shared/platform.js'
import {bridgeFiles,gamePage,gameScript,items} from '../scripts/build.mjs'

test('五款英文包都先加载本地 Bridge，游戏代码不直接读写浏览器存储',async()=>{
  const files=await bridgeFiles()
  assert.ok(files['playgama-bridge.js'].length>0)
  const config=JSON.parse(files['playgama-bridge-config.json'])
  assert.equal(config.advertisement.interstitial.placementFallback,'round_end')
  for(const item of items){
    const html=gamePage(item)
    assert.match(html,/<html lang="en">/)
    assert.equal(html.match(/<script[^>]*>/)[0],'<script src="playgama-bridge.js">')
    assert.match(html,/await [^;]*window\.bridge\.initialize\(\)[\s\S]+script\.src=/)
    assert.ok(html.includes("script.src='./"+item[0]+".js'"))
    const code=await gameScript(item)
    const decoded=code.replace(/\\u([a-f\d]{4})/ig,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
    assert.doesNotMatch(decoded,/\blocalStorage\b|\bsessionStorage\b|\p{Script=Han}/u)
  }
})

test('同步操作合并写入，保存中新增的进度按顺序落档，重载使用同一游戏的快照',async()=>{
  const records=new Map(),writes=[]
  let resume
  const wait=new Promise(resolve=>{resume=resolve})
  const storage={
    get:async key=>records.get(key),
    async set(key,value){
      writes.push(JSON.parse(value))
      await wait
      records.set(key,value)
    }
  }
  const save=await openSave(storage,'burst-lab')
  save.setItem('base','5')
  save.setItem('rare','1')
  await Promise.resolve()
  assert.deepEqual(writes,[{base:'5',rare:'1'}])
  save.setItem('base','7')
  resume()
  await new Promise(setImmediate)
  assert.deepEqual(writes[1],{base:'7',rare:'1'})
  assert.equal((await openSave(storage,'burst-lab')).getItem('base'),'7')
  assert.equal((await openSave(storage,'fair-cut')).getItem('base'),null)
})

test('读取平台存档失败时允许本局继续，禁止用空档覆盖旧进度',async t=>{
  t.mock.method(console,'warn',()=>{})
  let writes=0
  const save=await openSave({get:async()=>{throw new Error('offline')},set:()=>writes++},'fair-cut')
  assert.equal(save.available,false)
  save.setItem('best','10')
  await save.commit()
  assert.equal(save.getItem('best'),'10')
  assert.equal(writes,0)
})

test('平台暂停和插屏相互独立，广告关闭或失败后按平台状态恢复，单次结算只请求一次',()=>{
  const events={},messages=[],adCalls=[]
  const on=(key,handler)=>{events[key]=handler}
  let paused,muted
  const sdk={
    EVENT_NAME:{PAUSE_STATE_CHANGED:'pause',AUDIO_STATE_CHANGED:'audio',INTERSTITIAL_STATE_CHANGED:'ad'},
    PLATFORM_MESSAGE:{GAME_READY:'ready',GAMEPLAY_STARTED:'start',GAMEPLAY_STOPPED:'stop'},
    INTERSTITIAL_STATE:{LOADING:'loading',OPENED:'opened'},
    platform:{on,isPaused:false,isAudioEnabled:false,async sendMessage(m){messages.push(m)}},
    advertisement:{on,isInterstitialSupported:true,showInterstitial(p){adCalls.push(p);events.ad('loading')}},
    setGameLoadingProgress(n){messages.push(n)}
  }
  const host=connect(sdk,(p,m)=>{paused=p;muted=m})
  host.ready()
  assert.equal(muted,true)
  host.state(true,false,true)
  host.state(true,false,true)
  host.state(false,true,false)
  assert.equal(adCalls.length,0)
  host.state(false,true,true)
  assert.deepEqual(messages,[100,'ready','start','stop'])
  assert.equal(paused,true)
  events.ad('opened')
  events.pause(true)
  events.ad('closed')
  assert.equal(paused,true)
  events.audio(true)
  assert.equal(muted,false)
  events.pause(false)
  assert.equal(paused,false)
  host.state(false,true,true)
  assert.deepEqual(adCalls,['round_end'])
  host.state(true,false,true)
  host.state(false,true,true)
  events.ad('failed')
  assert.equal(paused,false)
  assert.equal(adCalls.length,2)
})
