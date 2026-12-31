import test from 'node:test'
import assert from 'node:assert/strict'
import {makeShift,resolve,advance,outage,repair} from '../games/midnight-store/shift.js'
import {startPhotos,photoChapter,pickPhoto,photoEndings} from '../games/rebirth-life/photos.js'
import {createSound} from '../shared/audio.js'

test('三份守则各自可以完成四种结局，且每夜恰有一个隐藏线索',()=>{
  const all=new Set()
  for(let night=0;night<3;night++){
    for(const roll of [.05,.36,.55,.96]){
      for(const path of ['clear','hidden','one','fail']){
        const s=makeShift(()=>roll,night)
        assert.equal(s.visits.filter(v=>v.evidence).length,1)
        assert.equal(new Set(s.visits.map(v=>v.id)).size,7)
        while(s.stage==='play'){
          const v=s.visits[s.index]
          if(v.evidence&&path==='hidden')s.revealed=true
          const anomaly=v.invisible||v.id!==v.cameraId||v.clockError
          if(v.goods)v.goods.read=true
          const lock=anomaly||v.goods&&v.goods.scan!==v.goods.label||v.slip&&v.slip.code!==v.slip.reply||v.id===3||v.id===13||
            v.id===1&&v.time>='02:00'||v.id===10&&v.time<'03:00'||v.talk.includes('My bear. You heard')
          const action=lock?'lock':v.id===2||v.id===8?'silence':'open'
          const fail=path==='fail'||(path==='one'&&s.index===0)
          assert.equal(resolve(s,fail?action==='open'?'lock':'open':action).ok,!fail)
          const result=advance(s)
          if(result)all.add(result[0])
        }
        assert.equal(s.result,{clear:2,hidden:3,one:1,fail:0}[path])
      }
    }
  }
  assert.equal(all.size,12)
})

test('每夜取件码有真假，异码只差一位，存根不与其他守则冲突',()=>{
  for(let night=0;night<3;night++){
    for(const roll of [.01,.37,.53,.9999]){
      const shift=makeShift(()=>roll,night)
      const claims=shift.visits.filter(v=>v.slip)
      assert.equal(claims.length,1)
      const v=claims[0]
      assert.equal(v.rule,4)
      assert.equal(v.evidence,false)
      const {code,reply}=v.slip
      assert.match(code,/^\d{4}$/)
      assert.match(reply,/^\d{4}$/)
      assert.equal(code.split('').filter((x,i)=>reply[i]!==x).length,roll<.5?0:1)
      assert.ok(v.talk.replace(/ /g,'').includes(reply))
      shift.index=shift.visits.indexOf(v)
      const feedback=resolve(shift,code===reply?'open':'lock')
      assert.equal(feedback.ok,true)
      assert.ok(feedback.why.includes(code)&&feedback.why.includes(reply))
    }
  }
})

test('电闸全灭仍是停电状态，任意可达开关组合都能恢复供电',()=>{
  assert.equal(outage(2,0),null)
  const reachable=start=>{
    const states=new Set([start])
    states.forEach(b=>{for(let i=0;i<4;i++)states.add(repair(b,i))})
    return states
  }
  for(const initial of [outage(2,1),outage(3,2)]){
    assert.ok(reachable(initial).has(0))
    for(const state of reachable(initial))assert.ok(reachable(state).has(15))
  }
})

test('时光照相馆六个结局均可解锁，爸的字条需要亲自擦出',()=>{
  const endings=new Set()
  function walk(s){
    const view=photoChapter(s)
    assert.ok(s.step<=6)
    if(s.id==='end'){
      assert.equal(s.step,6)
      if(view[1]==='Frame thirteen')assert.ok(s.flags.includes('note'))
      endings.add(view[1])
      return
    }
    if(s.id==='darkroom')assert.equal(pickPhoto(s,2),s)
    view.choices.forEach((_,i)=>walk(pickPhoto(s,i,true)))
  }
  walk(startPhotos())
  assert.deepEqual(endings,new Set(photoEndings.map(x=>x[1])))
})

test('切换旁白、单关人声、静音或退后台不会有上一个镜头的声音残留',()=>{
  const players=[]
  const old=globalThis.Audio
  globalThis.Audio=class{
    constructor(src){this.src=src;this.paused=true;players.push(this)}
    play(){this.paused=false;return Promise.resolve()}
    pause(){this.paused=true}
  }
  try{
    const sound=createSound('test')
    sound.background({src:'test',volume:.3})
    sound.unlock()
    sound.say('one','1')
    const bed=players[0],one=players[1]
    assert.ok(!bed.paused&&!one.paused&&bed.volume<.3)
    sound.say('two','2')
    assert.ok(one.paused)
    assert.equal(sound.speaking,'two')
    sound.toggleVoice()
    assert.equal(sound.voiceEnabled,false)
    assert.equal(bed.volume,.3)
    sound.say('three','3')
    assert.equal(sound.speaking,'')
    sound.toggleVoice()
    sound.say('four','4')
    sound.pause()
    assert.ok(players.every(p=>p.paused))
    sound.resume()
    assert.equal(sound.speaking,'')
    assert.equal(bed.paused,false)
    sound.toggle()
    assert.ok(players.every(p=>p.paused))
  }finally{
    if(old===undefined)delete globalThis.Audio
    else globalThis.Audio=old
  }
})
