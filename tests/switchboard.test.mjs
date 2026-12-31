import test from 'node:test'
import assert from 'node:assert/strict'
import {createSwitchboard} from '../games/midnight-store/switchboard.js'
import {cases,rooms} from '../games/midnight-store/anomalies.js'

const maskFor=ids=>ids.reduce((bits,id)=>bits+2**id,0)
function fixture(){
  const words=[],frames=[],sounds=[]
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({
    fillText:s=>words.push(s),measureText:s=>({width:s.length*8}),
    createLinearGradient:gradient,createRadialGradient:gradient,
  },{get:(o,k)=>o[k]??(()=>{})})
  const board=createSwitchboard(ctx,(room,id)=>frames.push([room,id]),s=>sounds.push(s))
  let time=0
  function draw(dt=0){
    frames.length=words.length=0
    time+=dt
    board.draw(time,dt)
    return words.join(' ')
  }
  const tapTile=i=>board.tap(i%2?285:105,i<2?192:360)
  function clue(){
    const text=draw(.5)
    const zone=frames.findIndex(([,id])=>text.includes(cases[id][5]))
    assert.ok(zone>=0,'每条留言必须有对应的已解锁画面')
    return zone
  }
  function solve(){
    const seen=new Set()
    for(let i=0;i<4;i++){
      const zone=clue()
      seen.add(zone)
      tapTile(zone)
    }
    assert.equal(seen.size,4)
    assert.match(draw(.65),/Connected/)
    assert.equal(sounds.at(-1),'ring')
  }
  return {board,draw,frames,tapTile,solve,clue}
}

test('分机只接通四区齐全的夜巡记录，支持最高位，错选不扣进度',()=>{
  const g=fixture()
  const ids=[11,23,35,47]
  for(const bits of [0,-1,NaN,2**48,...ids.map(k=>maskFor(ids)-2**k)]){
    assert.equal(g.board.open(bits),false)
    assert.equal(g.board.active,false)
    assert.equal(g.draw(),'')
  }
  assert.equal(g.board.open(maskFor(ids)),true)
  const zone=g.clue()
  assert.deepEqual(g.frames,[[2,11],[5,23],[8,35],[11,47]])
  g.tapTile((zone+1)%4)
  assert.match(g.draw(),/0 \/ 4.*Wrong feed/)
  g.board.tap(295,690)
  const tip=g.draw()
  assert.ok(tip.includes(rooms[g.frames[zone][0]]))
  assert.ok(tip.includes(cases[ids[zone]][4]))
  g.tapTile(zone)
  g.tapTile(zone)
  assert.match(g.draw(),/1 \/ 4.*Hint/)
  g.board.tap(361,33)
  assert.equal(g.board.active,true)
  g.board.tap(285,36)
  assert.equal(g.board.active,false)
})

test('每区各有一处证据即可凭留言破案，逐组覆盖全部 48 处异常',()=>{
  const g=fixture()
  for(let i=0;i<12;i++){
    const ids=[i,i+12,i+24,i+36]
    g.board.open(maskFor(ids))
    g.draw()
    assert.deepEqual(g.frames.map(f=>f[1]),ids)
    g.solve()
    g.board.tap(221,375)
    assert.match(g.draw(.1),/can you hear me/)
    g.board.tap(195,685)
    assert.match(g.draw(),/Me, ten years ago.*Reconnect/)
    g.board.tap(100,685)
    assert.match(g.draw(),/can you hear me/)
    g.draw(1.6)
    g.board.tap(280,685)
    assert.match(g.draw(),/0 \/ 4/)
  }
})

test('满证据可进入尾声，包裹与监控按前台时长切换，允许重看与换题',()=>{
  const g=fixture()
  g.board.open(2**48-1)
  g.solve()
  g.board.tap(195,688)
  assert.match(g.draw(1.52),/Me, ten years ago.*Last tape/)
  g.board.tap(270,687)
  assert.match(g.draw(.2),/Finale/)
  assert.deepEqual(g.frames,[[11,45]])
  g.draw(2.6)
  assert.deepEqual(g.frames,[[7,29]])
  assert.match(g.draw(2.3),/Your shift now/)
  assert.deepEqual(g.frames,[[7,-1]])
  g.board.tap(100,686)
  g.draw()
  assert.deepEqual(g.frames,[[11,45]])
  g.board.tap(270,687)
  g.draw()
  assert.deepEqual(g.frames.map(f=>f[1]),[1,13,25,37])
  g.board.close()
  assert.equal(g.board.active,false)
  assert.equal(g.draw(),'')
})
