import test from 'node:test'
import assert from 'node:assert/strict'
import {connect,openSave} from '../shared/platform.js'
import {compact,setTextScale,txt,wrap} from '../shared/paint.js'
import {bridgeFiles,gameBridgeFiles,gamePage,gameScript,items} from '../scripts/build.mjs'

test('首发小窗字号按 CSS 宽度换算，缩放恢复后不影响原画布或其他游戏',()=>{
  const lines=[]
  const c={
    fillText(value,x,y){lines.push([value,this.font,y])},
    measureText(value){return {width:value.length*Number(this.font.match(/(\d+)px/)[1])}}
  }
  for(const width of [225,250,284,307,320,360,390]){
    setTextScale(c,width)
    txt(c,'Label',0,0,12,'black')
    const size=Number(c.font.match(/(\d+)px/)[1])
    assert.ok(size*width/390>=11)
  }
  assert.equal(compact(c),false)
  assert.match(c.font,/ 12px /)
  setTextScale(c,225)
  assert.equal(compact(c),true)
  wrap(c,'one two',0,10,96,14,14,'black')
  assert.deepEqual(lines.slice(-2).map(([s,,y])=>[s,y]),[['one',10],['two',32]])
  assert.match(c.font,/ 20px /)
  const other={fillText(){}}
  txt(other,'Label',0,0,12,'black')
  assert.match(other.font,/ 12px /)
})

test('五款英文包都先加载本地 Bridge，游戏代码不直接读写浏览器存储',async()=>{
  const files=await bridgeFiles()
  assert.ok(files['playgama-bridge.js'].length>0)
  assert.match(files['bridge-license.txt'].toString(),/GNU LESSER GENERAL PUBLIC LICENSE/i)
  assert.match(files['GPL-3.0.txt'].toString(),/GNU GENERAL PUBLIC LICENSE\s+Version 3/i)
  assert.match(files['THIRD-PARTY-NOTICES.txt'].toString(),/Playgama Bridge[\s\S]+LGPL-3\.0-or-later/)
  const config=JSON.parse(files['playgama-bridge-config.json'])
  assert.equal(config.advertisement.interstitial.placementFallback,'round_end')
  for(const item of items){
    const html=gamePage(item)
    assert.match(html,/<html lang="en">/)
    assert.equal(html.match(/<script[^>]*>/)[0],'<script src="playgama-bridge.js">')
    assert.match(html,/await [^;]*window\.bridge\.initialize\([^)]*\)[\s\S]+script\.src=/)
    assert.ok(html.includes("script.src='./"+item[0]+".js'"))
    const code=await gameScript(item)
    const decoded=code.replace(/\\u([a-f\d]{4})/ig,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
    assert.doesNotMatch(decoded,/\blocalStorage\b|\bsessionStorage\b|\p{Script=Han}/u)
  }
})

test('首发两款使用独立配置关闭 Bridge 统计和默认加载层，其他游戏沿用原配置',async()=>{
  const common=await bridgeFiles()
  for(const item of items){
    const [id]=item,files=gameBridgeFiles(id,common)
    const portal=id==='fair-cut'||id==='burst-lab'
    const config=portal?'portal-bridge-config.json':'playgama-bridge-config.json'
    assert.deepEqual(Object.keys(files).filter(k=>k.endsWith('.json')),[config])
    const settings=JSON.parse(files[config])
    assert.equal(settings.advertisement.interstitial.placementFallback,'round_end')
    const options=gamePage(item).match(/window\.bridge\.initialize\(([^)]*)\)/)[1]
    if(!portal){assert.equal(options,'');continue}
    assert.equal(settings.sendAnalyticsEvents,false)
    assert.equal(settings.loadingScreenType,'none')
    assert.deepEqual(JSON.parse(options),{configFilePath:'./'+config,sendAnalyticsEvents:false,loadingScreenType:'none'})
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

test('首次读取遇到游客身份延迟后重读同一个档案，恢复旧数据再保存',async()=>{
  const reads=[],writes=[]
  const storage={
    async get(key,decode){
      reads.push([key,decode])
      if(reads.length===1)throw Object.assign(new Error('guest resolving'),{code:'STORAGE_NOT_AVAILABLE'})
      return '{"levels":"7","muted":"1"}'
    },
    async set(key,json){writes.push([key,JSON.parse(json)])}
  }
  const save=await openSave(storage,'fair-cut')
  assert.deepEqual(reads,[['game_fair_cut_v1',false],['game_fair_cut_v1',false]])
  assert.equal(save.getItem('muted'),'1')
  save.setItem('muted','0')
  await save.commit()
  assert.deepEqual(writes,[['game_fair_cut_v1',{levels:'7',muted:'0'}]])
})

test('存储始终不可用时只重试一次并禁止覆盖旧档',async t=>{
  t.mock.method(console,'warn',()=>{})
  let reads=0,writes=0
  const save=await openSave({
    async get(){reads++;throw Object.assign(new Error('offline'),{code:'STORAGE_NOT_AVAILABLE'})},
    async set(){writes++}
  },'burst-lab')
  assert.equal(reads,2)
  assert.equal(save.available,false)
  save.setItem('recipes','2')
  await save.commit()
  assert.equal(writes,0)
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
