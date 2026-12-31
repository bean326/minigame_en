import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {gameScript,items} from '../scripts/build.mjs'
import {cases} from '../games/midnight-store/anomalies.js'

// 用真实构建脚本的产物重放触摸时间线。画布仅收集屏幕文字，不检查美术。
async function session(id,random=Math.random){
  const code=await gameScript(items.find(item=>item[0]===id))
  const events={},labels=[]
  let now=0,raf
  const register=(type,fn)=>{events[type]=fn}
  const ctx=new Proxy({
    fillText:s=>labels.push(String(s)),
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}}),
    measureText:s=>({width:s.length*16})
  },{get:(obj,key)=>obj[key]??(()=>{})})
  const canvas={
    getContext:()=>ctx,clientWidth:390,addEventListener:register,setPointerCapture(){},
    getBoundingClientRect:()=>({left:0,top:0,width:390,height:780})
  }
  const document={hidden:false,querySelector:()=>canvas,createElement:()=>({getContext:()=>ctx}),addEventListener:register}
  await runInNewContext(code+';MiniGame.start()',{
    document,window:{addEventListener:register},URLSearchParams,location:{search:''},Math:Object.create(Math,{random:{value:random}}),
    requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame(){raf=null},
    performance:{now:()=>now},Path2D:class{},Image:class{set src(value){this.onload?.()}}
  })
  return {
    tap(x,y){this.touch('down',x,y);this.touch('up',x,y,70)},
    submitCode(code){
      for(const d of code){
        const slot=d==='0'?10:Number(d)-1
        this.tap(89+106*(slot%3),342+Math.floor(slot/3)*68)
      }
      this.tap(194,637)
    },
    frame(ms){
      labels.length=0
      now+=ms
      raf?.(now)
      return labels.join(' ')
    },
    touch(type,x,y,ms=0){
      now+=ms
      events['pointer'+type]({type:'pointer'+type,pointerId:1,clientX:x,clientY:y,button:0})
    },
    hide(value){document.hidden=value;events.visibilitychange()}
  }
}

test('长按从按下到松开之间即使没有刷新帧也能完成爆浆',async()=>{
  const game=await session('burst-lab')
  game.touch('down',195,279)
  game.touch('up',195,279,1750)
  assert.match(game.frame(550),/New recipe/)
})

test('背包倒计时按前台实际时长，后台暂停，恢复后到期补齐',async()=>{
  const game=await session('doomsday-survival')
  game.touch('down',55,255)
  game.touch('up',55,255)
  assert.match(game.frame(4000),/26 s/)
  game.hide(true)
  game.frame(36000)
  game.hide(false)
  assert.match(game.frame(0),/26 s/)
  assert.match(game.frame(26000),/Roadblock/)
})

test('同局重试复用背包和开局事件，重置物资消耗，结算比较两次获救人数',async()=>{
  let roll=.8
  const game=await session('doomsday-survival',()=>roll)
  const pack=()=>{
    game.tap(335,375);game.tap(335,267);game.tap(240,267);game.tap(193,710)
  }
  const act=y=>{game.tap(163,y);game.tap(163,614);return game.frame(500)}
  pack()
  roll=.2
  for(let round=0;round<2;round++){
    const start=game.frame(440)
    assert.match(start,/Roadblock/)
    assert.doesNotMatch(start,/Used/)
    if(round===1){
      assert.match(start,/Replay.*Last saved 7 /)
      game.tap(333,149)
      assert.match(game.frame(200),/Survivor found/)
    }
    assert.match(act(614),/High noon/)
    assert.match(act(473),/Water · Used/)
    assert.match(act(473),/Hidden ferry/)
    assert.match(act(544),/Leaky tent/)
    assert.match(act(473),/Cold snap/)
    assert.match(act(544),/Last light/)
    game.tap(157,471)
    const end=game.frame(540)
    assert.match(end,/Repack.*Replay run/)
    if(round===0)game.tap(276,710)
    else assert.match(end,/Now \+ 1 /)
  }
  game.tap(75,710)
  assert.match(game.frame(300),/Pick 3 more/)
  pack()
  assert.match(act(614),/Freezing platform/)
})

test('暗房重复点击同一处不能解锁，快速划过后可以拿到字条并触发第十三张底片',async()=>{
  const game=await session('rebirth-life')
  const tap=y=>{game.touch('down',190,y);game.touch('up',190,y,10)}
  for(const y of [750,636,578,578])tap(y)
  for(let i=0;i<16;i++)tap(190)
  tap(690)
  assert.match(game.frame(450),/Wipe the photo/)
  for(const y of [145,231]){
    game.touch('down',60,y)
    game.touch('up',328,y,90)
  }
  assert.match(game.frame(430),/Frame 13 is for all of us/)
  for(const y of [690,578,578])tap(y)
  assert.match(game.frame(440),/Frame thirteen.*Your 6 choices/)
  game.tap(108,680);game.tap(146,391);game.tap(178,708)
  assert.match(game.frame(420),/Frame 13 is for all of us.*Keep the note and frame thirteen.*Last/)
  for(const y of [578,578,690])tap(y)
  assert.match(game.frame(400),/Last time.*Frame thirteen.*Unspent frame.*Found 2 \/ 6/)
})

test('暗房三次独立点按可以替代划动，取消按压不算点中，结局只可改写一次',async()=>{
  const game=await session('rebirth-life')
  const tap=(x,y)=>{game.touch('down',x,y);game.touch('up',x,y,90);game.frame(550)}
  for(const y of [750,636,578,578])tap(190,y)
  game.touch('down',110,164)
  game.touch('cancel',110,164)
  tap(195,205);tap(280,164)
  assert.match(game.frame(200),/Wipe the photo/)
  tap(110,164)
  assert.match(game.frame(360),/Frame 13 is for all of us/)
  for(const y of [690,578,578])tap(190,y)
  assert.match(game.frame(250),/Frame thirteen.*Undo the last step/)
  tap(190,605)
  assert.match(game.frame(250),/Who gets the last frame.*Undo used/)
  tap(190,690);tap(190,605)
  assert.match(game.frame(250),/Unspent frame.*Found 2/)
})

test('按住旧照看到前世，左滑接听，合同划线和年夜饭手势会改变演出，取消和跳过不多选',async()=>{
  const g=await session('rebirth-life')
  const swipe=(x,y,u,v)=>{g.touch('down',x,y);g.touch('move',u,v,180);g.touch('up',u,v)}
  g.touch('down',49,216)
  assert.match(g.frame(600),/IPO EVE.*Shares/)
  assert.match(g.frame(1400),/Only I was missing/)
  assert.match(g.frame(1700),/If I could take that call/)
  g.touch('up',49,216)
  assert.match(g.frame(410),/The man who betrayed me/)
  g.touch('down',203,226);g.touch('move',117,226);g.touch('cancel',117,226)
  assert.match(g.frame(220),/Calling/)
  swipe(204,235,93,235)
  assert.match(g.frame(400),/The page I never finished/)
  g.tap(157,290)
  g.touch('down',56,362);g.touch('move',150,365);g.touch('cancel',150,365)
  assert.doesNotMatch(g.frame(400),/Risk marked/)
  swipe(43,366,185,365)
  assert.match(g.frame(900),/Add price and date/)
  g.tap(195,542);g.tap(171,578);g.tap(183,578)
  swipe(225,312,225,301)
  assert.match(g.frame(400),/dumplings are getting cold/)
  swipe(235,314,231,374)
  assert.match(g.frame(800),/Eat before it gets cold/)
  assert.doesNotMatch(g.frame(100),/Open attachment/)
  g.tap(124,578)
  assert.match(g.frame(400),/One client lost.*family photo/)
  g.tap(136,749)
  swipe(61,286,62,198)
  assert.match(g.frame(500),/save you a plate/)
  g.hide(true);g.frame(5000);g.hide(false)
  assert.match(g.frame(0),/Tap to skip/)
  assert.match(g.frame(2220),/They renew/)
})

test('合同中找出漏洞后需亲自选择补签，才会改变十年后的回购选项',async()=>{
  const game=await session('rebirth-life')
  const tap=(x,y)=>{game.touch('down',x,y);game.touch('up',x,y,80)}
  tap(160,578);tap(297,265);tap(94,362);tap(180,536)
  assert.match(game.frame(400),/Add a buyback price and deadline/)
  for(const y of [578,578,578])tap(185,y)
  assert.match(game.frame(400),/Eat before it gets cold/)
  game.frame(2500)
  tap(185,690)
  assert.match(game.frame(400),/Buy back at the old price/)
  tap(180,635)
  assert.match(game.frame(400),/In writing/)
})

test('从结局改写第五幕，在附件找回原稿，保留旧选择提示和两个独立结局',async()=>{
  const game=await session('rebirth-life')
  assert.doesNotMatch(game.frame(500),/Code|Friend quiz/)
  for(const y of [578,578,578,578])game.tap(128,y)
  game.frame(2700)
  for(const y of [690,578])game.tap(128,y)
  assert.match(game.frame(500),/Home for dinner.*Rewrite a scene/)
  game.tap(125,680);game.tap(120,469)
  assert.match(game.frame(500),/Replay act 5 and choose/)
  game.tap(161,708)
  assert.match(game.frame(500),/Open attachment.*Last/)
  game.tap(275,260);game.tap(120,558)
  assert.doesNotMatch(game.frame(500),/Both names restored/)
  game.tap(140,614)
  assert.match(game.frame(500),/Both names restored/)
  game.tap(306,33)
  assert.doesNotMatch(game.frame(500),/Draft saved/)
  game.tap(275,260)
  game.tap(113,703);game.tap(130,690)
  assert.match(game.frame(500),/Show the original/)
  game.tap(140,689)
  assert.match(game.frame(500),/Last time.*Home for dinner.*One more name.*Found 2 \/ 13/)
  game.tap(161,681);game.tap(90,166);game.tap(116,706)
  assert.match(game.frame(500),/The man who betrayed me.*Last/)
  for(const y of [636,578,578,690])game.tap(165,y)
  assert.match(game.frame(500),/One minute to closing/)
  assert.doesNotMatch(game.frame(500),/Show the original/)
})

test('挂断电话进入灯店，点亮纸飞机后可改写结局，回溯保留修好的灯',async()=>{
  const g=await session('rebirth-life',()=>0)
  g.touch('down',194,219);g.touch('up',298,224,135)
  g.tap(140,575);g.tap(288,266)
  assert.match(g.frame(400),/Wire the bulb/)
  g.tap(101,254);g.tap(195,254);g.tap(195,348)
  assert.match(g.frame(300),/New choice unlocked/)
  g.tap(183,693)
  assert.match(g.frame(300),/Put the lit plane in the window/)
  for(let i=0;i<2;i++)g.tap(150,580)
  g.touch('down',314,143);g.touch('move',314,226)
  assert.match(g.frame(150),/Release for darkness/)
  g.touch('cancel',314,226)
  assert.match(g.frame(160),/Pull down for lights out/)
  g.touch('down',315,145);g.touch('up',315,229,90)
  assert.match(g.frame(300),/Old Street Lamps.*Tap to skip/)
  assert.match(g.frame(4300),/A street full of stars/)
  assert.match(g.frame(3000),/A street of stars.*Rewrite a scene/)
  g.tap(95,390)
  assert.match(g.frame(1450),/Two, three/)
  g.tap(131,681)
  assert.match(g.frame(100),/A street of stars.*Your 5 choices.*Found 1 \/ 13/)
  g.tap(302,393)
  assert.match(g.frame(260),/My film.*A street of stars.*Decline/)
  g.tap(292,34)
  g.tap(133,685);g.tap(145,321);g.tap(147,703)
  assert.match(g.frame(300),/Plane lit.*Put the lit plane in the window.*Last/)
  g.tap(136,580);g.tap(165,640);g.tap(154,634)
  assert.match(g.frame(300),/Last time.*A street of stars.*Far from home/)
  g.tap(295,260)
  assert.match(g.frame(300),/My film.*Old Street Lamps.*Far from home.*Decline/)
  g.tap(321,571)
  assert.match(g.frame(300),/Ship the first lamp/)
  g.tap(290,35)
  assert.match(g.frame(300),/Rewrite a scene/)
})

test('从故事集打开默契挑战，独立页面答完再显示对错，返回可逐题查看',async()=>{
  const host=await session('rebirth-life')
  for(const y of [578,578,578,578])host.tap(175,y)
  host.frame(2800)
  for(const y of [691,634])host.tap(175,y)
  host.tap(281,34);host.tap(292,658)
  const code=host.frame(400).match(/Code ((?:\d ){6})/)[1].replace(/ /g,'')
  const guest=await session('rebirth-life')
  guest.tap(281,34);guest.tap(292,658);guest.tap(170,673);guest.submitCode(code)
  for(const y of [552,620,552,552,688,620]){
    assert.doesNotMatch(guest.frame(500),/Right|Their ending/)
    guest.tap(160,y)
  }
  assert.match(guest.frame(100),/Right 5 \/ 6 .*A little shop.*Trust his word.*Spell out shares/)
  guest.tap(92,700);guest.tap(313,128)
  assert.match(guest.frame(200),/Right 5 \/ 6 /)
})

test('夜巡可以中断和继续，旧录像上不能误触，奖励可在原来客身上撤回一次',async()=>{
  const g=await session('midnight-store',()=>0)
  g.tap(88,272);g.tap(302,260)
  assert.match(g.frame(400),/Store aisle/)
  g.tap(99,682)
  g.tap(106,163)
  assert.match(g.frame(400),/Misses 0 .*Closing footage/)
  g.tap(99,682)
  g.touch('down',87,168);g.touch('move',292,168)
  assert.match(g.frame(60),/Old.*Live/)
  g.touch('up',292,168)
  g.tap(106,163);g.tap(118,688)
  assert.match(g.frame(500),/Cooler/)
  g.tap(277,30)
  assert.match(g.frame(390),/Resume patrol.*Courier/)
  g.tap(100,270);g.tap(201,225);g.tap(120,685)
  g.tap(151,281);g.tap(191,682)
  assert.match(g.frame(200),/Perfect witness.*One undo/)
  g.tap(294,142)
  assert.match(g.frame(200),/Evidence file.*3 \/ 48.*Back in time/)
  g.tap(60,543)
  g.touch('down',126,131)
  assert.match(g.frame(160),/Frosty hand.*Closed.*Release for live/)
  g.touch('cancel',130,122)
  g.tap(151,546)
  assert.match(g.frame(160),/Frosty hand.*Hold to compare/)
  g.tap(195,705)
  assert.match(g.frame(160),/Perfect witness.*One undo/)
  g.tap(286,690);g.tap(168,666)
  const data=g.frame(550).match(/Scan result (\S+) (\S+)/)
  g.tap(data[1]===data[2]?288:97,670)
  assert.match(g.frame(400),/Patrol undo/)
  g.tap(103,691)
  assert.match(g.frame(500),/Undo used/)
})

test('夜巡双重异常支持查两处、出题和对照，答错不改动调查奖励',async()=>{
  const g=await session('midnight-store',()=>0)
  g.tap(82,268);g.tap(290,265)
  for(const [x,y] of [[106,163],[201,225],[151,281]]){
    g.tap(x,y);g.tap(164,685)
  }
  g.tap(85,639)
  assert.match(g.frame(450),/Front door.*Two changes 0 \/ 2/)
  g.tap(192,275);g.tap(192,275)
  assert.match(g.frame(300),/1 \/ 2.*Misses 0.*Locked out/)
  g.tap(42,340);g.tap(180,684)
  g.tap(148,165);g.tap(241,254);g.tap(180,690)
  g.tap(183,214);g.tap(304,249);g.tap(180,690)
  assert.match(g.frame(350),/Double detective.*Solved 6 .*9 \/ 48/)
  g.tap(277,641)
  assert.match(g.frame(400),/Which feed is wrong.*Tap A or B/)
  g.tap(189,453)
  assert.match(g.frame(400),/Missed.*Loose change/)
  g.tap(302,696);g.tap(123,193)
  assert.match(g.frame(500),/Found.*Locked out/)
  g.tap(272,34)
  assert.match(g.frame(300),/Double detective.*Misses 0.*One undo/)
})

test('四区取证后可从档案回拨分机，按实际留言接通电话，退出后调查奖励和记录保留',async()=>{
  const g=await session('midnight-store',()=>0)
  g.tap(82,268);g.tap(290,265)
  for(let zone=0;zone<4;zone++){
    if(zone)g.tap(71,685)
    for(let i=0;i<3;i++){
      const [x,y]=cases[12*zone+4*i]
      g.tap(x,y+75);g.tap(161,689)
    }
    if(zone<3)assert.match(g.frame(300),new RegExp('Seen '+(zone+1)+' / 4 zones'))
  }
  assert.match(g.frame(300),/12 \/ 48.*Restored/)
  g.tap(182,751)
  for(let i=0;i<4;i++){
    const shot=g.frame(350)
    assert.match(shot,/Match each message/)
    const k=[0,12,24,36].findIndex(id=>shot.includes(cases[id][5].slice(0,7)))
    assert.notEqual(k,-1)
    g.tap(105+180*(k%2),193+168*Math.floor(k/2))
  }
  assert.match(g.frame(450),/Answer Ext. 02/)
  g.tap(174,685)
  assert.match(g.frame(1800),/Me, ten years ago/)
  g.tap(276,33)
  assert.match(g.frame(400),/Perfect witness.*12 \/ 48.*One undo/)
  g.tap(302,139);g.tap(307,699)
  assert.match(g.frame(200),/Match each message/)
  g.tap(274,32)
  assert.match(g.frame(220),/Evidence file/)
})

test('联名可撤销手势，滑动表决、回看相册和直接生成默契题号',async()=>{
  const g=await session('rebirth-life')
  g.tap(193,690)
  g.touch('down',96,250);g.touch('move',281,257);g.touch('cancel',281,257)
  assert.doesNotMatch(g.frame(300),/Saved/)
  g.touch('down',100,247);g.touch('up',263,251)
  assert.match(g.frame(350),/Joint draft.*Saved.*Start up with our signed design/)
  g.tap(160,573);g.tap(160,695);g.tap(165,686)
  assert.match(g.frame(400),/vote with Mia/)
  g.touch('down',180,221);g.touch('up',180,123)
  assert.match(g.frame(540),/Side by side/)
  g.tap(277,37);g.tap(298,326)
  assert.match(g.frame(200),/Ending album.*Side by side.*Back to stories/)
  g.tap(188,710);g.tap(300,91)
  g.tap(304,262);g.tap(203,722)
  assert.match(g.frame(350),/Sealed: 5 choices.*Code 9 2/)
})

test('人生短片只播放本次的行动，支持暂停重放和返回底片，拍照移出取景不提交',async()=>{
  const g=await session('rebirth-life')
  for(const y of [750,578,636,578,578,578])g.tap(180,y)
  g.touch('down',194,216);g.touch('up',349,268)
  assert.match(g.frame(300),/Who gets the last frame/)
  g.tap(194,212)
  assert.match(g.frame(500),/Ten years late/)
  g.tap(311,266);g.tap(90,726)
  assert.match(g.frame(460),/My life in film.*Call my sister first/)
  g.tap(263,734);assert.match(g.frame(3200),/Call my sister first.*Resume/)
  g.tap(265,735);assert.match(g.frame(1900),/Show him the self-timer/)
  assert.match(g.frame(14400),/Ten years late.*Replay/)
  g.tap(280,745)
  assert.match(g.frame(320),/Act 01.*Pause/)
  g.tap(67,744);assert.match(g.frame(240),/My film.*Ten years late/)
})

test('上提钥匙请老师傅接线，保护相册解锁新的底片路线',async()=>{
  const g=await session('rebirth-life')
  g.tap(130,640)
  g.touch('down',205,295);g.touch('up',205,168)
  assert.match(g.frame(310),/Repair shop found.*Find the repairman/)
  g.tap(132,571)
  assert.match(g.frame(300),/Call the repairman/)
  g.tap(160,571);g.touch('down',225,284);g.touch('up',225,151)
  assert.match(g.frame(400),/Turn it off/)
  const p=await session('rebirth-life')
  p.tap(173,747);p.touch('down',234,228);p.touch('up',235,100)
  p.touch('down',213,250);p.touch('up',320,250)
  p.touch('down',298,277);p.touch('up',103,271)
  assert.match(p.frame(500),/Another roll hidden.*Find the street negatives/)
  p.tap(202,576)
  assert.match(p.frame(300),/Develop the rescued panorama/)
})

test('每日同包暂停自选倒计时，退出后恢复物资，再进挑战可出发',async()=>{
  const g=await session('doomsday-survival')
  g.tap(45,258);g.frame(3000)
  g.tap(291,105)
  assert.match(g.frame(45000),/Free pick.*Locked.*Start daily run/)
  g.tap(220,260)
  assert.match(g.frame(210),/Daily kit locked/)
  g.tap(288,98)
  assert.match(g.frame(0),/27 s.*1 \/ 3/)
  g.tap(304,91);g.tap(190,712)
  assert.match(g.frame(340),/Daily.*Roadblock/)
})

test('开局直接扫货，拉动监控对照现场，紫外灯下柜台不透出，关闭后继续值班',async()=>{
  const game=await session('midnight-store')
  assert.match(game.frame(60),/Swipe code/)
  game.touch('down',129,675);game.touch('cancel',260,676)
  assert.doesNotMatch(game.frame(400),/Let in|Enter code/)
  game.touch('down',129,675);game.touch('up',335,674,80)
  assert.match(game.frame(100),/Can label.*Scan result.*Let in/)
  game.tap(60,590)
  game.touch('down',260,152);game.touch('move',130,155,50)
  assert.match(game.frame(60),/Door left.*Camera right/)
  game.touch('up',130,155)
  assert.match(game.frame(60),/Drag to compare/)
  game.tap(85,333)
  const screen=game.frame(500)
  assert.match(screen,/Which thumb/)
  assert.doesNotMatch(screen,/Let in|Ask again|Find prints/)
  game.tap(196,699)
  assert.match(game.frame(300),/Let in.*Correct 0 /)
  const tapGame=await session('midnight-store')
  tapGame.tap(194,660)
  assert.match(tapGame.frame(420),/Scan result.*Lock out/)
})
