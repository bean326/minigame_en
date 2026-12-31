import test from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { gameScript,items } from '../scripts/build.mjs'
import { stage,totalStages,divide,mass,portions,inspectCut } from '../games/fair-cut/geometry.js'
import { beginDuel,duelNumber,invitedDuel } from '../games/fair-cut/duel.js'
import { nextPlate } from '../games/fair-cut/streak.js'
import { nightMenu,tableCount } from '../games/fair-cut/night.js'
import { ticketNumber,ticketValue } from '../shared/invite.js'

const bundle=gameScript(items.find(([id])=>id==='fair-cut'))

// 运行实际打包脚本，透过触摸事件和画布文案检查游戏，不给游戏加测试后门。
async function kitchen(storage=new Map(), day=1) {
  const code=await bundle
  let frame,now=0
  const events={},text=[],strokes=[]
  let line=[]
  const register=(name,fn)=>{events[name]=fn}
  const context=new Proxy({
    fillText:s=>text.push(s),
    beginPath(){line=[]},
    moveTo(x,y){line=[x,y]},
    lineTo(x,y){line.push(x,y)},
    stroke(path){if(!path&&line.length===4)strokes.push(line.slice())},
    createRadialGradient:()=>({addColorStop(){}}),
    createLinearGradient:()=>({addColorStop(){}})
  }, {get:(obj,key)=>obj[key]??(()=>{})})
  const canvas={
    clientWidth:390, getContext:()=>context,
    addEventListener:register, setPointerCapture(){},
    getBoundingClientRect:()=>({left:0,top:0,width:390,height:780})
  }
  await runInNewContext(code+';MiniGame.start(bridge)',{
    Path2D:class{}, document:{hidden:false,querySelector:()=>canvas,addEventListener:register},
    window:{addEventListener:register}, URLSearchParams, location:{search:''},
    requestAnimationFrame:f=>{frame=f;return 1}, cancelAnimationFrame(){},
    performance:{now:()=>now},
    Date:class extends Date {constructor(){super(2027,0,day)}},
    setTimeout,clearTimeout,
    bridge:{
      storage:{get:async()=>JSON.stringify(Object.fromEntries(storage)),set:async(_,json)=>{
        for(const [key,value] of Object.entries(JSON.parse(json)))storage.set(key,value)
      }},
      platform:{on(){},async sendMessage(){}},advertisement:{on(){}},
      EVENT_NAME:{},PLATFORM_MESSAGE:{},setGameLoadingProgress(){}
    }
  })
  function draw(ms=0) {
    text.length=0
    strokes.length=0
    now+=ms
    frame(now)
    return text.join(' ')
  }
  function touch(type,x,y) {
    const event='pointer'+type
    events[event]({type:event,pointerId:1,button:0,clientX:x,clientY:y})
  }
  function swipe(x,y,u,v,ms=0) {
    touch('down',x,y)
    touch('move',u,v)
    touch('up',u,v)
    return draw(ms)
  }
  return {draw,touch,strokes,click:(x,y)=>swipe(x,y,x,y),cut:(x,y,u,v)=>swipe(x,y,u,v,750)}
}

const classic=[
  [15,420,375,420],[38,496,352,344],[25,489,365,351],[25,354,365,486],
  [195,245,195,597],[195,245,195,597],[203,245,203,597],
  [10,453,379,453],[195,240,195,580]
]
const special=[
  [31,432,359,432],[31,430,359,430],[31,420,359,420],[246,264,144,576],
  [31,451,359,451],[31,375,359,375],[30,396,342,497],[31,381,359,381]
]

test('偏心孔洞不计重、无切面，夹心与外层沿同一刀线分配',()=>{
  const donut=stage(8)
  assert.ok(Math.abs(mass(donut.layers)-Math.PI*(121**2-47**2))<10)
  const guide=inspectCut(donut.layers[0],[-166,0],[166,0])
  assert.equal(guide.seams.length,2)
  assert.ok(guide.seams[0][1][0]<0&&guide.seams[1][0][0]>60)
  for(let i=0;i<totalStages;i++) {
    const {layers}=stage(i)
    for(const angle of [.1,.87,1.45,2.25]) {
      const x=172*Math.cos(angle),y=172*Math.sin(angle)
      const pieces=divide(layers,[x,y],[-x,-y])
      if(i!==1)assert.ok(pieces)
      if(!pieces)continue
      assert.ok(Math.abs(mass(layers)-pieces[0].weight-pieces[1].weight)<1e-6)
      assert.equal(portions(pieces).reduce((a,b)=>a+b),100)
    }
  }
})

test('经典八关和主厨特调六关可通关，重玩与重新加载保留各自爪印',async()=>{
  const storage=new Map()
  for(const [cuts,total,tab] of [[classic,8,97],[special,6,250]]) {
    const game=await kitchen(storage)
    game.click(63,718)
    game.click(tab,122)
    game.click(140,198)
    let passed=0
    for(const points of cuts) {
      const result=game.cut(...points)
      if(result.includes('Now split'))continue
      passed++
      assert.match(result,/Best/)
      if(passed<total)assert.match(result,/Next/)
      else assert.match(result,/Results/)
      game.click(273,710)
    }
    assert.equal(passed,total)
    assert.match(game.draw(),/cleared/)
    game.click(273,710)
    assert.match(game.click(92,710),new RegExp(total*3+' / '+total*3))
  }
  const reopened=await kitchen(storage)
  assert.match(reopened.click(92,710),/24 \/ 24/)
  assert.match(reopened.click(272,124),/18 \/ 18/)
})

test('切到蓝莓不判分，取消手势不出刀，切偏可反复挑战',async()=>{
  const game=await kitchen()
  game.touch('down',15,420)
  game.touch('cancel',190,399)
  game.touch('up',375,420)
  assert.match(game.draw(800),/drag to aim/)
  assert.match(game.cut(110,270,110,580),/A bit uneven/)
  assert.match(game.click(268,710),/drag to aim/)
  game.click(70,710)
  game.click(270,122)
  game.click(155,364)
  assert.match(game.cut(15,420,375,420),/Avoid the berries/)
  assert.match(game.cut(246,264,144,576),/Perfect cut/)
})

test('一轮闯关中途重新进入仍能结算，重开不清空最佳值',async()=>{
  const storage=new Map()
  const first=await kitchen(storage)
  first.cut(...classic[0])
  const resumed=await kitchen(storage)
  resumed.click(78,710)
  resumed.click(96,252)
  for(const points of classic.slice(1)) {
    const result=resumed.cut(...points)
    if(result.includes('Next')||result.includes('Results'))resumed.click(270,710)
  }
  assert.match(resumed.draw(),/Time to eat/)
  resumed.click(268,710)
  const replay=await kitchen(storage)
  assert.match(replay.cut(15,421,375,421),/Best 0.00%.*Next/)
})

function openDaily(game) {
  game.click(70,710)
  return game.click(283,680)
}

test('每日曲奇按本地日期计连胜，同日重玩不重复累计，断签重置',async()=>{
  const storage=new Map()
  for(const [day,chain] of [[1,1],[1,1],[2,2],[4,1]]) {
    const game=await kitchen(storage,day)
    assert.match(openDaily(game),/Daily Cookie/)
    if(day===4) {
      assert.match(game.cut(15,420,375,420),/A bit uneven/)
      game.click(269,710)
    }
    const y=day===4?424:420
    assert.match(game.cut(15,y,375,y),new RegExp('Streak '+chain+(chain===1?' day':' days')))
  }
})

test('存储被禁用或损坏时仍能本局游玩并结算',async()=>{
  const storage={get(){throw Error('禁读')},set(){throw Error('禁写')}}
  for(const source of [storage,{get:()=>'{',set(){}}]) {
    const game=await kitchen(source)
    assert.match(game.cut(15,420,375,420),/Perfect cut/)
    game.click(90,710)
    assert.match(game.click(90,710),/3 \/ 24/)
  }
})

test('只用轻点可以通关两章，沿用真实分量、蓝莓和三等分规则',async()=>{
  const routes=[
    [[195,420],[148,443],[195,435],[197,415],[195,417],[195,438],[205,424],[195,453],[195,375]],
    [[126,432],[196,430],[186,420],[195,420],[198,451],[185,375],[195,449],[195,380]]
  ]
  for(const [chapter,points] of routes.entries()) {
    const game=await kitchen()
    if(chapter) {
      game.click(70,710)
      game.click(270,122)
      game.click(155,198)
    }
    let cleared=0
    for(const [x,y] of points) {
      game.touch('down',x,y)
      assert.match(game.draw(),/Release to cut/)
      game.touch('up',x,y)
      const result=game.draw(740)
      if(result.includes('Now split'))continue
      assert.match(result,/Next|Results/)
      game.click(270,710)
      cleared++
    }
    assert.equal(cleared,chapter?6:8)
    assert.match(game.draw(),/cleared/)
  }
})

test('手指微抖按原落点切，走远又折返、点击空洞或已分出的份额均不误切',async()=>{
  const game=await kitchen()
  assert.match(game.click(58,420),/Tap the food/)
  game.touch('down',195,420)
  game.touch('move',298,421)
  game.touch('up',196,420)
  assert.doesNotMatch(game.draw(800),/Next|Retry/)
  assert.match(game.cut(195,420,196,424),/50.00% 50.00%/)
  game.click(70,710)
  assert.match(game.click(195,383),/Cut lower/)
  game.click(270,710)
  game.click(70,710)
  game.click(150,598)
  game.click(195,453)
  game.draw(600)
  assert.match(game.click(195,501),/Tap the highlighted/)
  game.click(70,710)
  game.click(270,122)
  game.click(155,198)
  assert.match(game.click(195,420),/Tap the food/)
  game.click(70,710)
  game.click(155,365)
  assert.match(game.click(145,418),/Avoid the berries/)
})

test('首页接五单，大小份按需求分配，避开蓝莓，成绩卡回放本局最准的一刀',async()=>{
  const storage=new Map(), game=await kitchen(storage)
  game.click(195,420)
  game.click(90,710)
  await new Promise(setImmediate)
  const before=storage.get('fair-cut.bakery.v1')
  const first=game.click(296,712)
  assert.match(first,/Orders.*# 1 \/ 5 orders.*Wants 30%.*Wants 70%.*Error ≤ 5%/)
  const orders=[[195,380],[195,411],[195,388],[195,438],[152,327]]
  const portions=['29.98% 70.02%','60.01% 39.99%','24.95% 75.05%','64.89% 35.11%','15.00% 85.00%']
  for(const [i,point] of orders.entries()) {
    if(i===4)assert.match(game.click(145,418),/Avoid the berries.*Used 4 cuts/)
    game.click(...point)
    const result=game.draw(520)
    assert.ok(result.includes(portions[i]),result)
    assert.match(result,i===4?/Top cut/:/Next/)
    game.click(270,710)
  }
  assert.match(game.draw(),/Five for five.*My best cut.*Off 0\.00%.*Honey Pancakes.*Five orders in 5 cuts.*Avg. error 0\.04%/)
  assert.match(game.click(270,710),/# 1 \/ 5 orders.*Party Cake.*Best 5 cuts/)
  for(const menu of [[461,373,432,367,416],[457,393,423,368,[215,420]]]){
    for(const [i,cut] of menu.entries()){
      if(Array.isArray(cut))game.click(...cut)
      else game.cut(20,cut,370,cut)
      assert.match(game.draw(540),i===4?/Top cut/:/Next/)
      game.click(270,710)
    }
    assert.match(game.draw(),/Five for five.*New menu/)
    game.click(270,710)
  }
  assert.match(game.draw(),/# 1 \/ 5 orders.*Strawberry Cake.*Wants 30%/)
  assert.match(game.click(90,710),/Strawberry Cake.*Rush/)
  await new Promise(setImmediate)
  assert.equal(storage.get('fair-cut.bakery.v1'),before)
  const reopened=await kitchen(storage)
  assert.match(reopened.click(295,710),/Best 5 cuts/)
  assert.match(reopened.click(195,420),/Make the small piece smaller.*Retry/)
  assert.match(reopened.click(270,710),/Used 1 cut/)
  assert.match(reopened.cut(370,380,20,380),/29\.98% 70\.02%.*Next/)
  await new Promise(setImmediate)
  assert.equal(storage.get('fair-cut.bakery.v1'),before)
})

test('连切每组保留首盘并变换顺序，同一局次的盘面可重现',()=>{
  const group=(series,start)=>Array.from({length:11},(_,i)=>nextPlate(i+start,series).dish)
  const original=group(0,0)
  for(const series of [1,2,3]) {
    const current=group(series,0)
    assert.equal(current[0],0)
    assert.notDeepEqual(current,original)
    assert.deepEqual(current,group(0,11*series))
    assert.deepEqual(current.slice().sort(),original.slice().sort())
  }
})

test('首页单击直达极限连切，十一盘轮换提速，失手、重试和重新打开不影响闯关及每日记录',async()=>{
  const storage=new Map()
  const game=await kitchen(storage)
  assert.doesNotMatch(game.draw(),/Duel|Code/)
  game.click(195,420)
  game.click(90,710)
  openDaily(game)
  game.click(195,420)
  game.click(90,710)
  await new Promise(setImmediate)
  const before=storage.get('fair-cut.bakery.v1')
  assert.ok(before)
  const first=game.click(182,710)
  assert.match(first,/Rush.*Plate 1.*Gap ≤ 9%.*Cut/)
  assert.doesNotMatch(first,/Duel|Code/)
  const timings=[880,693,802,659,747,691,690,673,642,565,546,500]
  for(const [i,ms] of timings.entries()) {
    const frame=game.draw(ms)
    assert.match(frame,new RegExp('Plate '+(i+1)))
    assert.match(frame,new RegExp('Gap ≤ '+Math.max(4,9-Math.floor(i/2))+'%'))
    if(i%2)game.click(274,710)
    else game.click(195,420)
    const result=game.draw(400)
    assert.match(result,new RegExp('Streak '+(i+1)+(i?' plates':' plate')))
    assert.doesNotMatch(result,/Again/)
    game.draw(850)
  }
  assert.match(game.click(275,710),/Streak 12 plates.*Best 12 plates.*Line too low.*Again/)
  assert.match(game.click(275,710),/Plate 1.*Best 12 plates/)
  assert.match(game.click(89,710),/Strawberry Cake.*Rush/)
  const restored=await kitchen(storage)
  assert.match(restored.click(180,710),/Best 12 plates/)
  await new Promise(setImmediate)
  assert.equal(storage.get('fair-cut.bakery.v1'),before)
})

test('极限刀线和按下时刻一致，帧间隔、触点位置和松手时间不影响判定',async()=>{
  const single=await kitchen(), multi=await kitchen()
  single.click(180,710)
  multi.click(180,710)
  single.draw(880)
  for(let i=0;i<11;i++)multi.draw(80)
  for(const g of [single,multi])assert.ok(g.strokes.some(([x,y,u,v])=>x===41&&u===344&&y===v))
  single.touch('down',111,345)
  single.draw(470)
  single.touch('up',145,478)
  multi.click(275,710)
  const a=single.draw(100), b=multi.draw(570)
  assert.match(a,/50\.00% 50\.00%.*Streak 1 plate.*Gap 0\.00%/)
  assert.equal(a,b)
  single.draw(1373)
  multi.draw(680)
  multi.draw(220)
  multi.draw(240)
  multi.draw(233)
  single.click(91,387)
  multi.click(246,450)
  const second=single.draw(450)
  assert.match(second,/50\.18% 49\.82%.*Gap 0\.36%/)
  assert.equal(second,multi.draw(450))
})

test('移动食物从按下到松手锁定同一盘面，拖刀预览与落刀分量一致',async()=>{
  const sampled=[]
  for(const hold of [0,3160]) {
    const game=await kitchen()
    game.click(70,710)
    game.click(258,122)
    game.click(170,307)
    game.draw(630)
    game.touch('down',15,413)
    game.touch('move',374,413)
    assert.match(game.draw(hold),/Ready! Release to cut/)
    game.touch('up',374,413)
    sampled.push(game.draw(740))
  }
  assert.match(sampled[0],/Gap [0-9.]+%/)
  assert.equal(sampled[0],sampled[1])
})

function openDuel(game) {
  game.click(68,710)
  return game.click(176,680)
}

test('双人同题交接无成绩和刀痕，揭晓真实刀线，轮换先手且不改个人和每日存档',async()=>{
  const storage=new Map(), game=await kitchen(storage)
  game.click(195,420)
  game.click(80,710)
  openDaily(game)
  game.click(195,420)
  game.click(70,710)
  await new Promise(setImmediate)
  const before=new Map(storage)
  assert.ok(before.size)
  assert.match(openDuel(game),/Up next: P1 Cat/)
  const handoff=game.click(195,420)
  const horizontal=()=>game.strokes.some(([x,y,u,v])=>Math.abs(x-70)<.01&&Math.abs(y-420)<.01&&Math.abs(u-320)<.01&&Math.abs(v-420)<.01)
  assert.match(handoff,/First cut sealed.*Pass to P2 Dog/)
  assert.doesNotMatch(handoff,/%|off/)
  assert.equal(horizontal(),false)
  assert.match(game.cut(15,420,375,420),/First cut sealed/)
  assert.match(game.click(274,710),/Up next: P2 Dog/)
  assert.doesNotMatch(game.draw(14000),/%|off/)
  assert.equal(horizontal(),false)
  const result=game.cut(195-85,239,195-85,591)
  assert.match(result,/P1 Cat wins!.*P1 off 0.00%.*P2 off 79.3[56]%/)
  assert.ok(horizontal())
  assert.ok(game.strokes.some(([x,y,u,v])=>Math.abs(x-110)<.01&&Math.abs(u-110)<.01&&v-y>180))
  assert.match(game.click(280,710),/Round 2.*Pizza Minus One.*Up next: P2 Dog/)
  assert.match(game.click(164,420),/Pass to P1 Cat/)
  game.click(270,710)
  assert.match(game.cut(375,420,15,420),/It's a tie/)
  assert.match(game.click(90,710),/# 1 \/ 8.*Strawberry Cake/)
  await new Promise(setImmediate)
  assert.deepEqual(storage,before)
})

test('对切时无效划刀不消耗回合，等待不改变题目，交接可退出回到原关卡',async()=>{
  const storage=new Map(), game=await kitchen(storage)
  game.click(70,710)
  game.click(258,122)
  game.click(170,307)
  assert.match(openDuel(game),/Crisp Taiyaki/)
  assert.match(game.click(45,310),/Up next: P1 Cat/)
  game.draw(5400)
  game.cut(25,422,355,422)
  game.click(280,710)
  game.draw(10100)
  assert.match(game.cut(25,422,355,422),/It's a tie/)
  game.click(280,710)
  assert.match(game.click(195,420),/First cut sealed/)
  assert.match(game.click(96,714),/Swimming Taiyaki/)
  await new Promise(setImmediate)
  assert.equal(storage.size,0)
})

function enterTicket(game,code) {
  for(const digit of code) {
    const i=digit==='0'?10:Number(digit)-1
    game.click(89+106*(i%3),343+68*Math.floor(i/3))
  }
  return game.click(195,635)
}

test('另一台设备输入七位题号，揭晓同题成绩和本人的刀线，重试、退出均不改个人进度',async()=>{
  const storage=new Map(), host=await kitchen(), guest=await kitchen(storage)
  openDuel(host)
  const handoff=host.cut(110,239,110,591)
  const code=handoff.match(/Code ([0-9]{7})/)[1]
  assert.doesNotMatch(handoff,/%|off/)
  assert.match(openDuel(guest),/Enter code/)
  assert.match(guest.click(266,710),/7-digit code/)
  assert.match(guest.click(305,130),/Up next: P1 Cat/)
  guest.click(266,710)
  assert.match(enterTicket(guest,code.slice(0,6)),/all seven digits/)
  assert.match(enterTicket(guest,String((Number(code[6])+1)%10)),/Check the game/)
  assert.match(enterTicket(guest,ticketNumber(200000,7)),/Check the game/)
  const loaded=enterTicket(guest,code)
  assert.match(loaded,/Strawberry Cake.*Your turn/)
  assert.doesNotMatch(loaded,/%|off|Enter code|[0-9]{7}/)
  const result=guest.click(195,420)
  assert.match(result,/You win!.*Host off 79\.36%.*Score only.*Your off 0\.00%/)
  assert.doesNotMatch(result,/10\.32%|89\.68%|[0-9]{7}/)
  assert.ok(!guest.strokes.some(([x,y,u,v])=>Math.abs(x-110)<.01&&Math.abs(u-110)<.01&&v-y>180))
  assert.ok(guest.strokes.some(([x,y,u,v])=>Math.abs(y-420)<.01&&Math.abs(v-420)<.01&&u-x>245))
  assert.match(guest.click(275,710),/Your turn/)
  assert.match(guest.cut(110,239,110,591),/It's a tie/)
  assert.match(guest.click(88,710),/# 1 \/ 8/)
  host.click(275,710)
  host.click(195,420)
  host.click(275,710)
  const second=host.click(164,420).match(/Code ([0-9]{7})/)[1]
  openDuel(guest)
  guest.click(266,710)
  assert.match(enterTicket(guest,second),/Pizza Minus One.*Your turn/)
  assert.match(guest.click(164,420),/It's a tie/)
  assert.match(guest.click(87,710),/# 1 \/ 8.*Strawberry Cake/)
  await new Promise(setImmediate)
  assert.equal(storage.size,0)
})

test('所有对切菜式都能还原误差到百分数的小数点后两位，不携带分量、刀线或未定义菜式',()=>{
  const source=beginDuel(0,0)
  for(let level=0;level<totalStages;level++) {
    const match=beginDuel(level,0)
    for(const difference of [0,.01,5.27,56.11,56.12,99.99,100]) {
      match.shots[1]={difference}
      const value=ticketValue(duelNumber(match))
      assert.ok(value>=0&&value<200000)
      const guest=invitedDuel(source,value)
      assert.equal(guest.dish,match.dish)
      assert.deepEqual(guest.shots,[{difference},null])
    }
  }
  for(const value of [-1,7,140014,199999,200000])assert.equal(invitedDuel(source,value),null)
})

// 直接从轮廓和夹心重量二分求解，分别尝试把小份放在上方与下方，避开保护糖珠。
function solution(order) {
  const m=order.model, ca=Math.cos(m.angle),sa=Math.sin(m.angle)
  const local=(x,y)=>[x*ca+y*sa,y*ca-x*sa]
  let best=null
  for(const cat of [order.cat,100-order.cat]){
    let low=-108,high=108
    for(let i=0;i<10;i++) {
      const y=Math.round((low+high)/2)
      const a=local(-165,y), b=local(165,y)
      const line=inspectCut(m.layers[0],a,b)
      const parts=line&&divide(m.layers,a,b,[],line)
      if(!parts)break
      const scores=portions(parts)
      const diff=Math.abs(scores[1]-cat)
      if(!inspectCut(m.layers[0],a,b,m.berries).blocked && (!best||diff<best.diff)){
        const [p,q]=line.seams[0]
        const x=Math.round((ca*(p[0]+q[0])-sa*(p[1]+q[1]))/2)
        best={x:x+195,y:y+420,diff}
      }
      if(scores[1]<cat)low=y+1
      else high=y-1
      if(low>high)break
    }
  }
  return best
}

test('十二桌六十单可以复刻，每单都能通过真实触摸完成，记录独立保存',async()=>{
  const storage=new Map(),game=await kitchen(storage)
  game.click(195,420)
  game.click(81,710)
  await new Promise(setImmediate)
  const before=storage.get('fair-cut.bakery.v1')
  assert.match(game.click(195,191),/Night Market.*Galaxy Drop.*Table 1/)
  const targets=new Set(),kinds=new Set(),shapes=new Set()
  assert.equal(tableCount,12)
  for(let table=1;table<=tableCount;table++){
    const menu=nightMenu(table)
    assert.deepEqual(menu,nightMenu(table))
    for(const order of menu){
      const {model}=order
      targets.add(order.cat)
      kinds.add(model.kind)
      shapes.add(JSON.stringify(model.layers[0]))
      assert.equal(model.layers.length,1+model.cores.length*(model.weight-1))
      const inner=Math.min(...model.layers[0].map(([x,y])=>Math.hypot(x,y)))
      for(const {x,y,r} of model.cores)assert.ok(Math.hypot(x,y)+r<inner-.1)
      const s=solution(order)
      assert.ok(s&&s.diff<1,'# '+table+' 桌第 '+(order.index+1)+' 单缺少精确解')
      assert.match(game.draw(),new RegExp(order.name+'.*Table '+table))
      if(model.berries){
        const [[x,y]]=model.berries,t=model.angle
        const blocked=game.click(195+x*Math.cos(t)-y*Math.sin(t),420+y*Math.cos(t)+x*Math.sin(t))
        assert.match(blocked,/Avoid the candy beads/)
      }
      const result=game.click(s.x,s.y)
      assert.ok(result.includes('Off '+s.diff.toFixed(2)+'%'),result)
      assert.match(result,order.index===4?/Top cut/:/Next/)
      game.click(275,710)
    }
    assert.match(game.draw(),/Five for five.*Five orders in 5 cuts.*Next table/)
    game.click(275,710)
  }
  assert.equal(targets.size,60)
  assert.equal(shapes.size,60)
  assert.equal(kinds.size,5)
  await new Promise(setImmediate)
  assert.equal(storage.get('fair-cut.bakery.v1'),before)
  assert.equal(storage.get('fair-cut.orders.v1'),undefined)
  assert.equal(storage.get('fair-cut.streak.v1'),undefined)
  const reopened=await kitchen(storage)
  reopened.click(195,191)
  const chooser=reopened.click(195,179)
  assert.equal(chooser.match(/Best 5 cuts/g).length,12)
  assert.match(reopened.click(298,486),/Table 12.*Best 5 cuts/)
  assert.match(reopened.click(88,710),/Strawberry Cake.*Rush/)
})

test('实切刀线、分量和高光回放一致，拖动、暂停和再次播放均不写入进度',async()=>{
  const storage=new Map(),game=await kitchen(storage)
  game.click(195,191)
  game.click(189,454)
  const result=game.draw(730)
  assert.match(result,/29\.93% 70\.07%.*Replay/)
  const first=game.click(195,183)
  assert.match(first,/Replay.*0\.25×.*29\.93% \/ 70\.07%.*Pause/)
  const trace=()=>game.strokes.filter(([x,y,u,v])=>Math.abs(y-454)<.001&&Math.abs(v-454)<.001&&u-x>110)
  const line=trace()
  assert.ok(line.length)
  assert.match(game.click(270,712),/Resume/)
  game.draw(8200)
  assert.deepEqual(trace(),line)
  assert.match(game.click(275,710),/Pause/)
  game.draw(1500)
  assert.equal(trace().length,0)
  game.touch('down',275,656)
  game.touch('move',49,658)
  game.touch('up',49,658)
  assert.match(game.draw(),/Resume/)
  assert.deepEqual(trace(),line)
  assert.match(game.click(341,658),/Replay/)
  assert.match(game.click(275,710),/Pause/)
  assert.match(game.click(75,710),/Next/)
  game.click(275,710)
  for(const point of [[194,415],[208,393],[198,469],[200,437]]) {
    game.click(...point)
    game.click(275,710)
  }
  await new Promise(setImmediate)
  const before=new Map(storage)
  assert.match(game.draw(),/My best cut.*Matcha Mochi/)
  assert.match(game.click(260,290),/Replay.*Matcha Mochi.*Off 0\.06%/)
  game.draw(5800)
  assert.match(game.click(96,710),/My best cut.*Table 1|Table 1.*My best cut/)
  await new Promise(setImmediate)
  assert.deepEqual(storage,before)
})

test('旧题号还原原菜式，甜甜圈反向划刀的慢镜保留两个刀口和镂空',async()=>{
  const game=await kitchen()
  openDuel(game)
  game.click(275,710)
  assert.match(enterTicket(game,'0325363'),/Strawberry Cake/)
  assert.match(game.click(195,420),/Host off 79\.36%.*Your off 0\.00%/)
  game.click(83,710)
  game.click(70,710)
  game.click(258,122)
  game.click(140,196)
  game.cut(370,420,22,420)
  assert.match(game.click(195,183),/Replay.*Cherry Donut/)
  const spans=game.strokes.filter(([x,y,u,v])=>Math.abs(y-420)<.001&&Math.abs(v-420)<.001&&x-u>15)
  assert.equal(spans.length,4)
  assert.ok(spans[0][2]>spans[2][0]+30)
  assert.match(game.click(90,710),/Cherry Donut.*Replay/)
})
