import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {gameScript,items} from '../scripts/build.mjs'
import {boltPosition,doorReady,guestAlpha,endingScene} from '../games/midnight-store/doorway.js'

const html=gameScript(items.find(([id])=>id==='midnight-store'))

function canvasMock(words) {
  return new Proxy({
    fillText:value=>words.push(String(value)),
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}}),
    measureText:s=>({width:s.length*16})
  },{get:(obj,key)=>obj[key]??(()=>{})})
}

async function session(){
  const events={},words=[],ctx=canvasMock(words)
  let time=0,next
  const register=(key,fn)=>{events[key]=fn}
  const canvas={clientWidth:390,getContext:()=>ctx,setPointerCapture(){},addEventListener:register,
    getBoundingClientRect:()=>({left:0,top:0,width:390,height:780})}
  await runInNewContext((await html)+';MiniGame.start()',{
    document:{hidden:false,querySelector:()=>canvas,addEventListener:register},window:{addEventListener:register},
    URLSearchParams,location:{search:''},Math:Object.create(Math,{random:{value:()=>0}}),
    performance:{now:()=>time},requestAnimationFrame:f=>{next=f;return 1},cancelAnimationFrame(){},
    Image:class{set src(url){this.onload()}},Path2D:class{}
  })
  const touch=(type,x,y)=>events['pointer'+type]({type:'pointer'+type,pointerId:1,button:0,clientX:x,clientY:y})
  function frame(ms=0){words.length=0;time+=ms;next(time);return words.join(' ')}
  const drag=(x,y,u,v)=>{touch('down',x,y);touch('up',u,v)}
  const tap=(x,y)=>drag(x,y,x,y)
  return {touch,frame,drag,tap}
}

test('滑栓只在正门且完成当前核验后可用，偏离、折返都能取消',()=>{
  assert.equal(doorReady({rule:2},'door',true),false)
  assert.equal(doorReady({rule:4,slip:{}},'door',false),false)
  assert.equal(doorReady({rule:4,slip:{}},'door',true),true)
  assert.equal(doorReady({rule:4,goods:{read:false}},'door',true),false)
  for(const page of ['camera','dark'])assert.equal(doorReady({rule:4},page,false),false)
  const g={x:195,y:670}
  assert.equal(boltPosition(g,90,670),'open')
  assert.equal(boltPosition(g,195,670),null)
  assert.equal(boltPosition(g,304,670),'lock')
  assert.equal(boltPosition(g,304,599),null)
  assert.equal(boltPosition(g,304,670),null)
})

test('扫码、监控对照和门栓各自占用一段手势，松手才提交且只计一次',async()=>{
  const g=await session()
  g.touch('down',195,670);g.touch('move',365,670)
  g.touch('up',87,670)
  assert.match(g.frame(300),/Scan result.*Drag the bolt/)
  g.tap(57,589)
  g.touch('down',192,174);g.touch('move',100,180)
  assert.match(g.frame(),/Door left.*Camera right/)
  g.touch('up',100,180)
  assert.doesNotMatch(g.frame(),/Drag the bolt/)
  g.tap(57,589)
  g.tap(195,670)
  g.touch('down',195,670)
  g.touch('move',81,670)
  assert.match(g.frame(2000),/Release to Open.*Correct 0 /)
  g.touch('cancel',81,670)
  g.touch('down',195,670);g.touch('move',313,670)
  assert.match(g.frame(2000),/Release to Lock/)
  g.touch('up',195,670)
  g.touch('down',195,670);g.touch('move',301,577);g.touch('up',303,670)
  assert.match(g.frame(),/Let in.*Lock out/)
  g.drag(195,670,304,670)
  assert.match(g.frame(1300),/Correct.*Letters peel/)
  g.tap(201,697)
  assert.match(g.frame(450),/Give date.*Stay silent.*Correct 1 /)
  g.drag(195,670,307,670)
  assert.match(g.frame(),/Give date.*Stay silent/)
  g.tap(287,670)
  assert.match(g.frame(1000),/Correct.*pages/)
})

test('误开门播放实际动作，保留点选，结局按夜次和结果分开绘制',async()=>{
  for(const sliding of [true,false]){
    const g=await session()
    g.tap(193,670);g.frame(480)
    if(sliding)g.drag(195,670,84,670)
    else g.tap(90,670)
    assert.match(g.frame(840),/Rule broken.*can rolls\s*to your feet/)
    g.tap(211,695);g.tap(86,671);g.tap(201,689)
    assert.match(g.frame(900),/Night staff wanted.*Shift ended.*Missing clerk/)
  }
  const opened=guestAlpha({expected:'lock',decision:{action:'open',ok:false}},.24)
  const locked=guestAlpha({expected:'lock',decision:{action:'lock',ok:true}},.24)
  assert.ok(opened>locked&&opened<1&&locked>0)
  const words=[],ctx=canvasMock(words)
  for(let n=0;n<3;n++)for(let rank=0;rank<4;rank++)for(const age of [0,.32,1,3.5]){
    endingScene(ctx,n,rank,age,age,()=>{})
  }
  assert.match(words.join(' '),/Night staff wanted.*Unnamed.*Undeveloped.*Ten years ago.*Tomorrow/)
})
