// 每个游戏独立保存。先读完整快照，再让原有同步玩法读取缓存。
export let saves={getItem:()=>null,setItem(){}}
export function useStorage(store){saves=store}

export async function bounded(operation,ms=10000){
  let timer
  try{
    return await Promise.race([
      operation(),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Bridge timeout')),ms)})
    ])
  }finally{clearTimeout(timer)}
}

export async function openSave(storage,id){
  const key='game_'+id.replace(/-/g,'_')+'_v1'
  const values=Object.create(null)
  let dirty=false,writing=false
  if(storage){
    // 读取失败时只保留本局数据，避免用空档覆盖平台上已有的进度。
    try{
      const raw=await bounded(async()=>{
        try{return await storage.get(key,false)}
        catch(error){
          // 身份查询可能比 Bridge 初始化晚。游客身份确定后重读会转到本地档。
          // 只重试一次，仍由同一个超时限制，绝不把读取失败当成新玩家。
          if(error?.code!=='STORAGE_NOT_AVAILABLE')throw error
          return storage.get(key,false)
        }
      })
      const saved=typeof raw==='string'?JSON.parse(raw):raw
      if(saved!=null){
        if(typeof saved!=='object'||Array.isArray(saved))throw new Error('Invalid save')
        Object.assign(values,saved)
      }
    }catch(error){
      console.warn('Save unavailable',error)
      storage=null
    }
  }
  async function commit(){
    if(!storage||writing||!dirty)return
    writing=true
    try{
      // 一次操作可能同时更新多个收藏和纪录。写入期间发生的更新放在下一批。
      while(dirty){
        dirty=false
        await storage.set(key,JSON.stringify(values))
      }
    }catch(error){
      dirty=true
      console.warn('Save pending',error)
    }finally{writing=false}
  }
  return {
    get available(){return !!storage},
    getItem(name){return values[name]??null},
    setItem(name,value){
      if(values[name]===value&&!dirty)return
      values[name]=value
      dirty=true
      if(storage)Promise.resolve().then(commit)
    },
    commit
  }
}

export function connect(bridge,update){
  const {platform,advertisement:ads,EVENT_NAME:events}=bridge
  let paused=platform.isPaused,muted=platform.isAudioEnabled===false,ad=false
  let playing=false,finished=false
  const refresh=()=>update(paused||ad,muted)
  platform.on(events.PAUSE_STATE_CHANGED,value=>{paused=value;refresh()})
  platform.on(events.AUDIO_STATE_CHANGED,enabled=>{muted=!enabled;refresh()})
  ads.on(events.INTERSTITIAL_STATE_CHANGED,state=>{
    ad=state===bridge.INTERSTITIAL_STATE.LOADING||state===bridge.INTERSTITIAL_STATE.OPENED
    refresh()
  })
  function send(message){
    platform.sendMessage(message).catch(error=>console.warn(message,error))
  }
  function roundBreak(){
    if(finished||ad||paused||!ads.isInterstitialSupported)return
    finished=true
    try{ads.showInterstitial('round_end')}
    catch(error){ad=false;refresh();console.warn('Ad unavailable',error)}
  }
  return {
    roundBreak,
    ready(){
      bridge.setGameLoadingProgress(100)
      send(bridge.PLATFORM_MESSAGE.GAME_READY)
      refresh()
    },
    state(active,complete,canShow){
      if(playing!==active){
        playing=active
        send(active?bridge.PLATFORM_MESSAGE.GAMEPLAY_STARTED:bridge.PLATFORM_MESSAGE.GAMEPLAY_STOPPED)
      }
      // 结算后翻看回放或打开菜单不会再次触发插屏。
      if(active)finished=false
      if(complete&&canShow)roundBreak()
    }
  }
}
