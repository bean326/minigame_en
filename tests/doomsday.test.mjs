import {saves,useStorage} from '../shared/platform.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { items, readiness, start, stabilize, haulSurvivor, tapCache, passage, needle, tapLight, chooseTool, resolve, advance, spent, endings, teams, matchingTeam } from '../games/doomsday-survival/journey.js'
import { raftAt, reel, pullLine, skipRaft } from '../games/doomsday-survival/flood.js'
import { lightAt } from '../games/doomsday-survival/rescue.js'
import { dispatch, openBook, touchBook } from '../games/doomsday-survival/passport.js'
import { readBook, record, achievements } from '../games/doomsday-survival/memory.js'
import {dailyTrip,dailyBest} from '../games/doomsday-survival/daily.js'

function run(bag, choices, weather=0.2, rescue=false) {
  const s=start(bag,()=>weather)
  for(const i of choices) {
    const day=s.day
    if(day===4&&rescue)assert(haulSurvivor(s))
    assert(!s.scene.options[i].locked, '不可用的行动，第 '+day+' days')
    resolve(s,i)
    if (s.ending)break
    advance(s)
    assert.equal(s.day,day+1)
  }
  return s
}

test('北港的六组物资均可联动，每种后果实际改变后续选择',()=>{
  const routes={
    rail:[0,2,2,1], doctor:[2,0], search:[2,2,0],
    ferry:[2,2,2,0,1,2], stew:[2,2,2,1,0], relay:[2,2,2,1,1,0],
  }
  for(const team of teams) {
    const bag=[...team.pair,team.id==='search'?'map':'dog']
    assert.equal(matchingTeam(bag).id,team.id)
    for(const climate of [.2,.8]) {
      const s=run(bag,routes[team.id],climate,true)
      assert.equal(s.teamwork,team.id)
      assert(team.pair.every(id=>s.used.includes(id)))
      assert.equal(s.scene.options[1].help,true)
      assert.equal(s.trail.length,routes[team.id].length)
    }
  }
})

test('单独使用消耗品后不能再发动组合，未选中的物资不会被消耗',()=>{
  const s=run(['can','water','dog'],[2,0,2,1])
  assert(spent(s,'can'))
  assert(!spent(s,'water'))
  assert(!s.scene.options[0].available.includes('team'))
  const team=start(['map','keys','med'],()=>0)
  assert.equal(team.scene.options[0].item,'team')
  chooseTool(team,'keys')
  chooseTool(team,'dog')
  assert.equal(team.scene.options[0].item,'keys')
  resolve(team,0)
  resolve(team,1)
  assert.deepEqual(team.used,['keys'])
  assert.equal(team.trail.length,1)
  assert.equal(team.teamwork,null)
})

test('八种结局可达，票根跨局保留，翻阅手记不会重复结算',()=>{
  const paths={
    camp:[['map','axe','can'],[2,2,2,2,0,2,2]],
    island:[['map','axe','can'],[2,2,2,2,0,2,1]],
    ship:[['map','axe','can'],[2,2,2,1,1,1,0]],
    guard:[['keys','dog','radio'],[0,2,0,2,1,0,0]],
    lost:[['map','axe','can'],[1,1,1]],
    north:[['map','keys','radio'],[0,2,2,2,1,2,1]],
    boat:[['axe','rope','dog'],[2,2,0,0,1,2,1]],
    beacon:[['radio','power','dog'],[2,2,0,1,1,0,1]],
  }
  let book=readBook()
  for(const [id,[bag,choices]] of Object.entries(paths)){
    const s=run(bag,choices,.2,true)
    assert.equal(s.ending.id,id)
    assert.equal(s.ending.title,endings[id].title)
    assert.equal(record(book,s).fresh,true)
    assert.equal(record(book,s),undefined)
    book=readBook(JSON.parse(JSON.stringify(book)))
    assert.equal(book.cards[id].trail.length,s.day)
    assert.equal(book.cards[id].text,s.ending.text)
  }
  assert.equal(book.runs,8)
  assert.equal(Object.keys(book.cards).length,8)
  assert.equal(achievements(book).at(-1)[2],8)
  const view=openBook()
  touchBook(view,book,70,211)
  assert.equal(view.ticket.index,6)
  touchBook(view,book,340,171)
  assert.equal(view.ticket.index,0)
  touchBook(view,book,70,171)
  assert.equal(view.ticket.index,6)
  touchBook(view,book,200,705)
  assert.equal(view.ticket,null)
  assert.equal(book.runs,8)
})

test('手记只保留救援更好的票根，丢弃无效的旧记录',()=>{
  const book=readBook({runs:-1,cards:{camp:{day:42}},best:'a',seen:[0,20,0],combinations:['rail','坏数据']})
  assert.deepEqual(book,{cards:{},runs:0,best:0,seen:[0],combinations:['rail']})
  const bag=['keys','dog','radio']
  const high=run(bag,[0,2,0,2,2,0,2])
  record(book,high)
  const low=run(bag,[0,2,0,1,2,0,2])
  const result=record(book,low)
  assert.equal(result.fresh,false)
  assert.equal(result.card.rescued,low.rescued)
  assert.equal(book.cards.camp.rescued,high.rescued)
})

test('多次探索不同天气和两条水路，可集齐六枚勋章且重载后进度不丢失',()=>{
  const book=readBook()
  const journeys=[
    [['keys','map','dog'],[0,2,0,2,1,2,1]],
    [['coat','med','dog'],[2,0,1,1,1,2,2]],
    [['light','dog','power'],[2,2,0,1,1,2,2]],
    [['axe','rope','dog'],[2,2,0,0,1,2,1]],
    [['can','water','dog'],[2,2,2,1,0,1,2]],
    [['radio','power','dog'],[2,2,0,1,1,0,1]],
    [['map','axe','can'],[2,2,2,2,0,2,1]],
    [['map','axe','can'],[1,1,1]],
    [['map','axe','can'],[2,2,2,1,1,1,0]],
    [['keys','dog','radio'],[0,2,0,2,1,0,0]],
  ]
  journeys.forEach(([bag,choices],i)=>record(book,run(bag,choices,i%2 ? .8 : .2,true)))
  const restored=readBook(JSON.parse(JSON.stringify(book)))
  const all=achievements(restored)
  assert.equal(all.length,6)
  for(const [name,,progress,goal] of all)assert.equal(progress,goal,name)
})

test('同一场天气下，救人的选择改写第四天场景，回援会影响体力、救援和票根',()=>{
  const bag=['light','can','map']
  const alone=run(bag,[2,2,2])
  const guided=run(bag,[2,1,2])
  assert.equal(alone.path,'roof')
  assert.equal(guided.path,'tunnel')
  assert.equal(guided.scene.options[1].ally,'Joe')
  assert.equal(guided.scene.options[1].hp,0)
  const hot=run(bag,[2,1,2],.8)
  assert.equal(hot.path,'roof')
  assert.equal(hot.scene.options[1].ally,'Lee')
  const rescued=hot.rescued
  resolve(hot,1)
  assert.equal(hot.rescued,rescued+2)
  assert.equal(hot.outcome.hp,1)
  const s=run(bag,[2,1,2,1,0,2,2],.2,true)
  assert.match(s.ending.text,/Joe/)
  assert.equal(s.trail[3].panel,5)
  const book=readBook()
  record(book,s)
  assert.match(readBook(JSON.parse(JSON.stringify(book))).cards.camp.text,/Joe/)
})

test('皮卡里的孩子、带钥匙的保安与看见路标的旅人能在不同地点回援',()=>{
  const kids=run(['keys','rope','can'],[0,2])
  assert.equal(kids.scene.options[1].ally,'Mia')
  const guard=run(['light','rope','can'],[0,2,2,1])
  assert.equal(guard.scene.options[1].ally,'Chen')
  resolve(guard,1)
  advance(guard)
  assert.equal(guard.scene.options[1].ally,'Lin')
  resolve(guard,1)
  assert.equal(guard.signal,true)
  assert.equal(guard.outcome.people,2)
  const solo=run(['light','rope','can'],[2,2,2,1])
  assert.equal(solo.scene.options[1].ally,undefined)
})

test('现场回应信号灯只奖励一次，略过、误点和结算后不增加获救人数',()=>{
  const bag=['power','radio','dog']
  const s=start(bag,()=>.45)
  assert.equal(lightAt(s,248,111),1)
  assert.equal(tapLight(s,0),'miss')
  assert.equal(tapLight(s,0),undefined)
  assert.equal(tapLight(s,1),'found')
  assert.equal(tapLight(s,1),undefined)
  assert.equal(s.rescued,1)
  resolve(s,2)
  assert.equal(s.trail[0].field,true)
  assert.equal(s.trail[0].rescued,1)
  advance(s)
  assert.equal(tapLight(s,1),undefined)
  resolve(s,2)
  advance(s)
  assert.equal(tapLight(s,-1),'skip')
  assert.equal(tapLight(s,1),undefined)
  assert.equal(s.rescued,1)
  for(const i of [0,1,1,0,1]){if(s.day===4)haulSurvivor(s);resolve(s,i);advance(s)}
  assert.equal(s.ending.id,'beacon')
  assert.equal(s.trail[2].field,false)
  const book=readBook()
  record(book,s)
  const saved=readBook(JSON.parse(JSON.stringify(book))).cards.beacon
  assert.equal(saved.trail[0].field,true)
  assert.equal(saved.trail[2].field,false)
  const missed=start(bag,()=>.45)
  tapLight(missed,0)
  tapLight(missed,2)
  assert.equal(missed.distress.result,'miss')
  assert.equal(tapLight(missed,1),undefined)
  assert.equal(missed.rescued,0)
})

function unlock(s,seconds){
  assert.equal(tapCache(s),'moving')
  s.cache.time=seconds
  return tapCache(s)
}

test('补给箱失手只扣一次体力、允许略过，合适物资放宽开锁时间',()=>{
  const plain=run(['dog','light','power'],[2],.5)
  const aided=run(['dog','light','keys'],[2],.5)
  assert.equal(aided.cache.tool,'keys')
  assert.equal(unlock(plain,.5),'miss')
  assert.equal(unlock(aided,.5),'found')
  assert.equal(needle(plain),needle(aided))
  assert.equal(plain.hp,3)
  assert.equal(aided.hp,5)
  assert.equal(aided.charts,1)
  assert.equal(tapCache(plain),undefined)
  assert.equal(tapCache(aided),undefined)
  assert.equal(plain.hp,3)
  assert.equal(aided.hp,5)
  const skip=run(['dog','light','keys'],[2],.5)
  assert.equal(tapCache(skip),'moving')
  resolve(skip,2)
  assert.equal(skip.trail[1].cache,null)
  assert.equal(tapCache(skip),undefined)
  assert.equal(skip.charts,0)
  const weak=run(['can','map','axe'],[1,2,1])
  assert.equal(weak.hp,2)
  assert.equal(unlock(weak,0),'miss')
  assert.equal(weak.hp,1)
  assert.equal(weak.ending,null)
  const exhausted=run(['can','map','axe'],[2,1,1])
  assert.equal(exhausted.hp,1)
  assert.equal(tapCache(exhausted),undefined)
})

test('独自拼完两张航图可绕过广播，票根保存航道和开箱记录',()=>{
  const s=run(['dog','med','map'],[2],.5)
  assert.equal(unlock(s,.7),'found')
  assert.equal(passage(s),undefined)
  for(const i of [2,2]){resolve(s,i);advance(s)}
  assert.equal(unlock(s,.55),'found')
  assert.equal(passage(s),'chart')
  for(const i of [2,1,2]){resolve(s,i);advance(s)}
  assert.equal(s.signal,false)
  assert.equal(s.scene.title,'Lost beacon')
  resolve(s,0)
  assert.equal(s.ending.id,'ship')
  const book=readBook()
  record(book,s)
  const steps=readBook(JSON.parse(JSON.stringify(book))).cards.ship.trail
  assert.equal(steps[6].passage,true)
  assert.equal(steps.filter(row=>row.cache==='found').length,2)
})

test('六组搭档各能补全半张航图，只有真的发动组合才开启专属航道',()=>{
  const routes={
    rail:[0,2,2,2,1,2],doctor:[2,0,1,1,1,2],search:[2,2,0,1,1,2],
    ferry:[2,2,2,0,1,2],stew:[2,2,2,2,0,1],relay:[2,2,0,2,1,0],
  }
  const titles=new Set()
  for(const team of teams){
    const s=start([...team.pair,team.id==='search'?'map':'dog'],()=>.5)
    for(const i of routes[team.id]){
      if(s.day===2)assert.equal(unlock(s,.7),'found')
      resolve(s,i)
      advance(s)
    }
    assert.equal(s.day,7)
    assert.equal(passage(s),team.id)
    assert.equal(s.scene.options[0].passage,true)
    if(['rail','ferry','relay'].includes(team.id))assert(s.scene.options[1].help)
    titles.add(s.scene.title)
    const before=s.rescued
    resolve(s,0)
    assert(s.rescued>=before+3)
    assert(s.ending)
  }
  assert.equal(titles.size,6)
  const solo=run(['radio','power','dog'],[2],.5)
  unlock(solo,.7)
  for(const i of [2,0,2,1,2]){if(solo.day===4)haulSurvivor(solo);resolve(solo,i);advance(solo)}
  assert.equal(solo.day,7)
  assert.equal(solo.scene.options[0].passage,undefined)
})

test('危机按预览结算，开箱备件可替代消耗品，错放、重复使用和事后使用都无效',()=>{
  const bag=['can','axe','water']
  const direct=run(bag,[2,2,2,1],.45)
  assert.equal(direct.crisis.name,'Clinic shortage')
  const before=direct.hp
  assert.equal(stabilize(direct,'parts'),false)
  assert.equal(stabilize(direct,'axe'),false)
  assert.equal(stabilize(direct,'med'),false)
  const predicted=direct.scene.options[2].hp
  assert.equal(predicted,-1)
  resolve(direct,2)
  assert.equal(direct.hp,before+predicted)
  assert.equal(stabilize(direct,'can'),false)

  const used=run(bag,[2,2,2,1],.45)
  assert(used.scene.options[0].team)
  assert(stabilize(used,'can'))
  assert(spent(used,'can'))
  assert(!used.scene.options[0].team)
  assert.equal(used.scene.options[2].hp,0)
  assert.equal(stabilize(used,'water'),false)
  assert(!spent(used,'water'))

  const stocked=run(bag,[2],.45)
  assert.equal(unlock(stocked,.65),'found')
  for(const i of [2,2,1]){resolve(stocked,i);advance(stocked)}
  assert.equal(stocked.parts,1)
  assert(stabilize(stocked,'parts'))
  assert.equal(stocked.parts,0)
  assert.equal(stocked.charts,1)
  assert.equal(stocked.scene.options[0].team.id,'stew')
  resolve(stocked,0)
  advance(stocked)
  assert.equal(stocked.crisis.name,'Loose ladder')
  assert(stabilize(stocked,'axe'))
  for(const i of [1,0]){resolve(stocked,i);advance(stocked)}
  const book=readBook()
  const {card}=record(book,stocked)
  const saved=readBook(JSON.parse(JSON.stringify(book))).cards[card.id]
  assert.deepEqual(dispatch(saved),dispatch(card))
  assert.equal(dispatch(saved).solved,2)
  assert.equal(saved.trail[4].solution,'parts')
  assert.equal(saved.trail[5].solution,'axe')
})

test('救下四名同伴或带着工具可分担营地搭建，少人无工具时须付出体力',()=>{
  const alone=run(['dog','power','radio'],[2,2,0,1,2,0],.2)
  assert.equal(alone.scene.options[2].hp,0)
  const builder=run(['map','axe','can'],[2,2,2,1,0,2],.2,true)
  assert(builder.rescued<4)
  assert.equal(builder.scene.options[2].hp,0)
  const noTool=run(['map','med','can'],[2,2,2,1,2,2],.2)
  assert(noTool.rescued<4)
  assert.equal(noTool.scene.options[2].hp,-1)
})

test('第四天从木板抛圈、套住再拉回，重复领取和事后操作无效',()=>{
  const s=run(['dog','rope','axe'],[2,2,0])
  assert.equal(raftAt(s,177,138),'line')
  assert.equal(raftAt(s,333,201),'pass')
  assert.equal(raftAt(s,154,471),undefined)
  const drag={x:177,y:138}
  assert.equal(reel(drag,244,125,0,true),undefined)
  assert.equal(reel(drag,308,126,0,true),'hook')
  drag.x=308;drag.y=126
  assert.equal(reel(drag,177,138,0,true),'home')
  assert.equal(reel({x:177,y:138},275,101,0,false),undefined)
  assert.equal(reel({x:177,y:138},275,101,0,true),'hook')
  const before=s.rescued
  assert(haulSurvivor(s))
  assert.equal(haulSurvivor(s),false)
  assert.equal(s.rescued,before+1)
  assert.equal(s.food,1)
  assert.equal(raftAt(s,177,138),undefined)
  for(const i of [0,2,2,1]){resolve(s,i);advance(s)}
  assert.equal(haulSurvivor(s),false)
  const book=readBook()
  record(book,s)
  const steps=readBook(JSON.parse(JSON.stringify(book))).cards.boat.trail
  assert.equal(steps[3].haul,true)
  assert.deepEqual(steps.slice(3).map(e=>e.food),[1,2,1,1])
  const old=JSON.parse(JSON.stringify(book))
  for(const entry of old.cards.boat.trail){
    delete entry.food
    delete entry.haul
    delete entry.hungry
  }
  const previous=readBook(old).cards.boat
  assert.equal(previous.rescued,s.rescued)
  assert.equal(previous.trail[3].food,null)
  assert.equal(previous.trail[3].haul,false)
})

test('救生圈可一笔往返，也可松手后从人处续拖；挂住时不提前发奖励',()=>{
  const s=run(['power','radio','dog'],[2,2,0])
  const before=s.rescued
  const first={x:177,y:138}
  assert.equal(pullLine(s,first,'move',308,126,.2),'hook')
  assert.equal(pullLine(s,first,'up',308,126,.3),'hold')
  assert(s.secured)
  assert.equal(s.rescued,before)
  assert.equal(s.food,0)
  assert.equal(raftAt(s,177,138,5),undefined)
  assert.equal(raftAt(s,308,126,5),'line')
  const second={x:308,y:126}
  assert.equal(pullLine(s,second,'up',177,138,5),'home')
  assert(haulSurvivor(s))
  assert.equal(s.secured,false)
  assert.equal(s.food,1)
  assert.equal(s.rescued,before+1)
  assert.equal(pullLine(s,second,'up',177,138,5),undefined)
  assert.equal(haulSurvivor(s),false)

  const other=run(['power','radio','dog'],[2,2,0])
  const one={x:177,y:138}
  assert.equal(pullLine(other,one,'move',308,126,.2),'hook')
  assert.equal(pullLine(other,one,'up',177,138,.3),'home')
  assert(haulSurvivor(other))
  assert.equal(other.rescued,s.rescued)
  assert.equal(other.food,s.food)
})

test('中断手势回到按下前的状态，跳过、切场和重试不保留挂接',()=>{
  const fresh=()=>run(['power','radio','dog'],[2,2,0])
  const s=fresh()
  const first={x:177,y:138}
  pullLine(s,first,'move',308,126,.2)
  pullLine(s,first,'cancel',308,126,.3)
  assert(!s.secured)
  assert.equal(raftAt(s,177,138),'line')
  assert.equal(pullLine(s,{x:177,y:138},'up',308,126,.5),'hold')
  const next={x:308,y:126}
  pullLine(s,next,'move',257,137,.8)
  pullLine(s,next,'cancel',257,137,.9)
  assert(s.secured)
  assert.equal(raftAt(s,308,126),'line')
  assert.equal(raftAt(s,333,201),'pass')
  skipRaft(s)
  assert(!s.secured)
  assert.equal(raftAt(s,308,126),undefined)
  assert.equal(haulSurvivor(s),false)
  const leave=fresh()
  pullLine(leave,{x:177,y:138},'up',308,126,.5)
  resolve(leave,1)
  assert(!leave.secured)
  assert.equal(leave.trail[3].haul,false)
  advance(leave)
  assert.equal(raftAt(leave,308,126),undefined)
  const retry=fresh()
  assert(!retry.secured&&!retry.passedRaft&&!retry.haul)
  assert.equal(raftAt(retry,177,138),'line')
})

test('第五天床位和换粮各有代价，缺餐、选用物资和接应点免餐均提前显示',()=>{
  const bag=['dog','power','radio']
  const rest=run(bag,[2,2,0,1,1],.45)
  const fed=run(bag,[2,2,0,1,2],.45)
  assert(rest.hp>fed.hp)
  assert.equal(rest.food,0)
  assert.equal(fed.food,2)
  assert.equal(rest.scene.options[0].hunger,3)
  chooseTool(rest,'radio')
  assert.equal(rest.scene.options[0].hp,-3)
  assert.equal(fed.scene.options[0].hunger,0)
  resolve(rest,0)
  assert.equal(rest.ending.id,'lost')
  assert.equal(rest.trail[5].hungry,true)
  resolve(fed,0)
  assert.equal(fed.food,1)
  advance(fed)
  assert(fed.scene.options[0].shelter)
  assert.equal(fed.scene.options[0].food,0)
  assert.equal(fed.scene.options[2].food,-1)
  resolve(fed,1)
  assert.equal(fed.ending.id,'beacon')
  const emergency=run(['can','water','rope'],[1,1],.2)
  assert.equal(emergency.food,2)
})

// 不操作计时锁、救生绳或应急道具时，也须保留至少一条纯点选生路。
function canLeaveByChoices(s){
  if(s.ending)return s.day===7&&s.hp>0
  const moves=s.scene.options
    .map((a,i)=>({i,ok:!a.locked&&s.hp+a.hp>0,value:Math.min(6,s.hp+a.hp)+Math.max(0,a.food)*2}))
    .filter(move=>move.ok)
    .sort((a,b)=>b.value-a.value)
  return moves.some(({i})=>{
    const next={...s,trail:s.trail.slice(),used:s.used.slice()}
    resolve(next,i)
    advance(next)
    return canLeaveByChoices(next)
  })
}

test('220 种背包、四种出发条件、九种危机搭配均能生还，固定点按与只顾眼前体力均有失败',()=>{
  const live=[0,0,0]
  let count=0
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)for(let k=j+1;k<items.length;k++){
    for(const weather of [.2,.8])for(const path of [.2,.8])for(let h=0;h<9;h++){
      const seed=[weather,path,.4,.6,.6,.6,(Math.floor(h/3)+.5)/3,(h%3+.5)/3]
      for(const mode of [0,1,2]){
        let n=0
        const s=start([items[i],items[j],items[k]],()=>seed[n++])
        if(mode===0)assert(canLeaveByChoices(s),s.bag.join(', '))
        for(let day=1;day<=7&&!s.ending;day++){
          if(mode===2){
            if(day===4)haulSurvivor(s)
            if(s.cache&&s.hp>1){
              const speed=day===2 ? .72 : .93
              assert.equal(unlock(s,s.cache.center/speed),'found')
            }
          }
          const choices=s.scene.options.map((a,index)=>({...a,index}))
          const choice=mode===0?choices[2]:choices.filter(a=>!a.locked).sort((a,b)=>
            Math.min(6,s.hp+b.hp)-Math.min(6,s.hp+a.hp)||b.people-a.people)[0]
          const expected=Math.min(6,Math.max(0,s.hp+choice.hp))
          const food=s.food+(expected?choice.food:0)
          resolve(s,choice.index)
          assert.equal(s.hp,expected)
          assert.equal(s.food,food)
          assert(s.food>=0&&s.food<=2)
          advance(s)
        }
        assert(s.ending)
        if(mode===2)assert(s.day===7&&s.hp>0,s.bag.join(', '))
        live[mode]+=Number(s.hp>0)
      }
      count++
    }
  }
  assert.equal(count,7920)
  assert(live[0]>0&&live[0]<live[1])
  assert(live[1]<live[2])
  assert.equal(live[2],count)
})

test('物资预览覆盖十二件道具，能应对的危机按种类去重',()=>{
  for(const item of items){
    const preview=readiness([item])
    assert.equal(preview.item,item)
    assert(preview.uses.length>0)
  }
  const same=readiness(['water','med','can'])
  assert.equal(same.count,1)
  assert.deepEqual(same.uses,['Clinic shortage'])
  const spread=readiness(['light','dog','rope'])
  assert.equal(spread.count,5)
  assert.equal(spread.total,6)
})

test('同包按北京时间换日，背包与事件可复现，最佳成绩只保留当天最高存活记录',()=>{
  const midnight=Date.UTC(2026,11,31,16)
  const first=dailyTrip(midnight)
  assert.equal(first.label,'1/1')
  assert.deepEqual(dailyTrip(midnight+86399999),first)
  assert.equal(dailyTrip(midnight-1).label,'12/31')
  assert.notDeepEqual(dailyTrip(midnight-1).draws,first.draws)
  assert.equal(new Set(first.bag).size,3)
  assert.equal(first.draws.length,8)
  assert.ok(first.draws.every(n=>n>=0&&n<1))
  const old=saves
  let data=''
  useStorage({getItem:()=>data||null,setItem:(k,v)=>{data=v}})
  try{
    assert.equal(dailyBest(first.day),null)
    assert.equal(dailyBest(first.day,5),5)
    assert.equal(dailyBest(first.day,4),5)
    assert.equal(dailyBest(first.day,8),8)
    assert.equal(dailyBest(first.day+1),null)
  }finally{
    useStorage(old)
  }
})
