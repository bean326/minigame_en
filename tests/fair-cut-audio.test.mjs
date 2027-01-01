import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {setImmediate as settle} from 'node:timers/promises'
import {buildSync} from 'esbuild'

const bundle=buildSync({
  stdin:{contents:`
    export {createFairCutAudio} from './games/fair-cut/audio.js'
    export {useStorage} from './shared/platform.js'
  `,resolveDir:process.cwd()},
  loader:{'.mp3':'dataurl'},bundle:true,write:false,metafile:true,
  target:'es2019',format:'iife',globalName:'sound'
})

function game(){
  const played=[],store=new Map()
  let ctx
  class AudioContext {
    constructor(){ctx=this;this.currentTime=0;this.state='running'}
    createBufferSource(){
      return {
        connect(gain){this.gain=gain.gain},
        start(time,position){this.position=position;played.push(this)},
        stop(){this.stopped=true}
      }
    }
    createGain(){
      return {connect(){},gain:{
        cancelScheduledValues(){},
        setValueAtTime(value,time){this.level=value;this.at=time},
        linearRampToValueAtTime(value,time){this.restore=value;this.until=time}
      }}
    }
    decodeAudioData(buffer,resolve){resolve({duration:48,size:buffer.byteLength})}
    async suspend(){this.state='suspended'}
    async resume(){this.state='running'}
  }
  const api=runInNewContext(bundle.outputFiles[0].text+';sound',{window:{AudioContext},atob})
  api.useStorage({getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)})
  const start=()=>api.createFairCutAudio('fair-cut')
  return {start,played,store,get ctx(){return ctx}}
}

test('Fair Cut 39 个音频内联到独立游戏包，首次触摸解锁，落刀前后分离配乐和叫声',async()=>{
  assert.equal(Object.keys(bundle.metafile.inputs).filter(f=>f.endsWith('.mp3')).length,39)
  const g=game(),audio=g.start()
  audio.sound('tap')
  assert.equal(g.ctx,undefined)
  audio.unlock()
  await settle()
  assert.equal(g.played.length,1)
  const music=g.played[0]
  assert.ok(music.loop)
  assert.equal(music.gain.value,.24)
  audio.sound('pets-dog-big',1.31)
  await settle()
  const pet=g.played.at(-1)
  assert.equal(pet.gain.value,1.31/1.4)
  assert.equal(music.gain.level,.24*.6)
  assert.equal(music.gain.restore,.24)
  audio.sound('act-fury',.84)
  await settle()
  assert.equal(pet.stopped,undefined)
  const accent=g.played.at(-1)
  audio.sound('slice-soft')
  await settle()
  assert.ok(pet.stopped&&accent.stopped)
  assert.equal(music.stopped,undefined)
})

test('独立音乐开关保存偏好，平台强制静音与后台暂停不补播过期音效',async()=>{
  const g=game(),audio=g.start()
  audio.unlock()
  await settle()
  g.ctx.currentTime=7
  audio.toggleMusic()
  assert.ok(g.played[0].stopped)
  assert.ok(g.start().musicMuted)
  audio.sound('act-five')
  await settle()
  assert.equal(g.played.length,2)
  audio.sound('purr')
  audio.pause()
  await settle()
  assert.equal(g.played.length,2)
  assert.ok(g.played[1].stopped)
  audio.resume()
  audio.toggleMusic()
  await settle()
  assert.equal(g.played.at(-1).position,7)
  audio.allow(false)
  assert.ok(g.played.at(-1).stopped)
  audio.sound('tick')
  audio.toggle()
  await settle()
  assert.equal(g.played.length,3)
  assert.equal(g.store.has('h5:mute:fair-cut'),false)
  audio.allow(true)
  audio.toggle()
  await settle()
  assert.equal(g.played.length,3)
  assert.ok(g.start().muted)
})
