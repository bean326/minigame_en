import {saves} from '../../shared/platform.js'

// 只有 Fair Cut 入口引用此模块。esbuild 将 audio/ 里的 MP3 内联成 data URL。
const musicVolume=.24
const channels=6

export function createFairCutAudio(id){
  const pref='h5:mute:'+id
  const buffers=new Map(),voices=new Set()
  let ctx,music,position=0,visible=true,allowed=true,muted=false,musicMuted=false
  try{
    muted=saves.getItem(pref)==='1'
    musicMuted=saves.getItem(pref+':music')==='1'
  }catch{}

  function clip(name){
    if(!buffers.has(name)){
      const ready=import(`./audio/${name}.mp3`).then(({default:src})=>{
        const raw=atob(src.slice(src.indexOf(',')+1))
        const data=new Uint8Array(raw.length)
        for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
        return new Promise((resolve,reject)=>ctx.decodeAudioData(data.buffer,resolve,reject))
      }).catch(()=>null)
      buffers.set(name,ready)
    }
    return buffers.get(name)
  }
  function source(buffer,volume){
    const node=ctx.createBufferSource(),gain=ctx.createGain()
    node.buffer=buffer
    gain.gain.value=volume
    node.connect(gain)
    gain.connect(ctx.destination)
    return {node,level:gain.gain}
  }
  function stop(voice){
    voices.delete(voice)
    voice.node?.stop()
  }
  function active(){return ctx&&visible&&allowed&&!muted}

  // 短音效被打断即丢弃。配乐单独记录播放位置，不因暂停或广告重头播放。
  function syncMusic(){
    if(!active()||musicMuted){
      if(music?.node){
        position=(position+ctx.currentTime-music.at)%music.node.buffer.duration
        music.node.stop()
      }
      music=null
      return
    }
    if(music)return
    const current=music={}
    clip('cafe').then(buffer=>{
      if(!buffer||current!==music)return
      Object.assign(current,source(buffer,musicVolume))
      current.node.loop=true
      current.at=ctx.currentTime
      current.node.start(0,position)
    }).catch(()=>{if(current===music)music=null})
  }
  function duck(hold){
    if(!music?.level)return
    const level=music.level,now=ctx.currentTime
    level.cancelScheduledValues(now)
    level.setValueAtTime(musicVolume*.6,now)
    level.setValueAtTime(musicVolume*.6,now+hold)
    level.linearRampToValueAtTime(musicVolume,now+hold+.22)
  }
  function sound(name='tap',power=1){
    if(!active()||!(power>0))return
    const pet=name==='purr'||name==='signature'||/^(pets|cat|dog)-/.test(name)
    const slice=name.startsWith('slice')
    for(const v of voices){
      if((v.pet&&(slice||pet))||(v.accent&&slice))stop(v)
    }
    if(voices.size>=channels)stop(voices.values().next().value)
    const voice={pet,accent:name.startsWith('act-')}
    voices.add(voice)
    clip(name).then(buffer=>{
      // 首次解码可能跨越新一刀、广告或切后台，不补播已经取消的声音。
      if(!buffer||!voices.has(voice)){voices.delete(voice);return}
      const {node}=source(buffer,Math.min(1,power/1.4))
      voice.node=node
      node.onended=()=>voices.delete(voice)
      node.start()
      if(name!=='tap'&&name!=='tick')duck(name==='signature'?1.9:.34)
    }).catch(()=>voices.delete(voice))
  }
  function refresh(){
    if(!ctx)return
    if(!active()){
      for(const v of voices)stop(v)
      if(!visible&&ctx.state==='running')ctx.suspend().then(()=>{
        if(active()&&ctx.state==='suspended')return ctx.resume()
      }).catch(()=>{})
    }else if(ctx.state!=='running')ctx.resume().catch(()=>{})
    syncMusic()
  }
  function unlock(){
    if(!visible||!allowed||muted)return
    if(!ctx){
      const Engine=window.AudioContext||window.webkitAudioContext
      if(!Engine)return
      try{ctx=new Engine()}catch{return}
    }
    refresh()
  }

  return {
    unlock,sound,
    get muted(){return !allowed||muted},
    get musicMuted(){return musicMuted},
    allow(value){allowed=value;refresh()},
    pause(){visible=false;refresh()},
    resume(){visible=true;refresh()},
    toggle(){
      if(!allowed)return
      muted=!muted
      try{saves.setItem(pref,muted?'1':'0')}catch{}
      if(muted)refresh()
      else{unlock();sound()}
    },
    toggleMusic(){
      if(!allowed)return
      musicMuted=!musicMuted
      try{saves.setItem(pref+':music',musicMuted?'1':'0')}catch{}
      if(musicMuted)syncMusic()
      else unlock()
    }
  }
}
