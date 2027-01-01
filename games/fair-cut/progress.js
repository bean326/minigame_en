import {bounded,openSave} from '../../shared/platform.js'

async function readWithRetry(operation){
  try{return await operation()}
  catch{return operation()}
}

// 2.5.4 会在页面隐藏时重放旧队列。仅接管同账号、本游戏的那一项。
function takeLegacy(disk,uid,key,base,checkpoint){
  const queue='playgama-bridge-storage-pending'
  const pending=JSON.parse(disk.getItem(queue))
  if(pending?.playerId!==uid||!pending.data?.[key])return
  const old=snapshot(pending.data[key])
  if(!base&&!checkpoint(old))return
  delete pending.data[key]
  if(Object.keys(pending.data).length)disk.setItem(queue,JSON.stringify(pending))
  else disk.removeItem(queue)
}

function snapshot(value){
  if(value==null)return null
  const obj=typeof value==='string'?JSON.parse(value):value
  if(!obj||typeof obj!=='object'||Array.isArray(obj))throw new Error('Invalid save')
  return JSON.stringify(obj)
}

// Bridge 的默认 setData 只确认进了队列。用同一云档键直接请求立即写入，
// 发送期间只保留最新快照，刷新后可用同账号的临时记录补交。
function cloudStorage(player,uid,disk,check){
  let key,journal,base,latest,flight,receipt,timer,next=0
  let fields
  function checkpoint(){
    if(!disk)return false
    try{
      const value=JSON.stringify({base,flight,latest})
      disk.setItem(journal,value)
      receipt=value
      return true
    }catch(error){console.warn('Backup unavailable',error)}
    return false
  }
  function clear(){
    try{
      if(receipt&&disk.getItem(journal)===receipt)disk.removeItem(journal)
    }catch(error){console.warn('Backup cleanup failed',error)}
  }
  function schedule(){
    if(flight||timer||latest==null)return
    const delay=next-Date.now()
    if(delay>0){
      timer=setTimeout(()=>{timer=null;schedule()},delay)
      timer.unref?.()
      return
    }
    send()
  }
  async function send(){
    try{check()}catch(error){console.warn('Save paused',error);return}
    flight=latest
    // Yandex 每 5 分钟最多 100 次写入。首笔立即发，后续合并。
    next=Date.now()+3500
    try{
      await player.setData({...fields,[key]:flight},true)
      base=flight
      if(latest===flight){latest=null;clear()}
      else checkpoint()
    }catch(error){
      next=Date.now()+10000
      console.warn('Save pending',error)
    }
    flight=null
    schedule()
  }
  return {
    async get(name){
      key=name
      journal=key+':pending:'+uid
      const data=await readWithRetry(()=>player.getData())
      check()
      if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Invalid cloud response')
      base=snapshot(data[key])
      fields=data
      try{
        receipt=disk?.getItem(journal)
        if(receipt){
          const pending=JSON.parse(receipt)
          // 云端若已是另一份进度，优先采用云端，避免旧设备回滚新成绩。
          if(base!==pending.latest&&(base===pending.base||base===pending.flight&&base!=null)){
            latest=snapshot(pending.latest)
          }
          if(!latest)clear()
        }
        if(disk)takeLegacy(disk,uid,key,base,old=>{
          latest=latest??old
          return checkpoint()
        })
      }catch(error){console.warn('Backup unavailable',error)}
      return latest??base
    },
    set(name,value){
      check()
      latest=value
      checkpoint()
      schedule()
    },
    resume:schedule
  }
}

export async function openProgress(bridge,id){
  if(bridge?.platform?.id!=='yandex'){
    // 平台初始化超时后沿用启动页的 Reload，避免让玩家在无存档模式下通关。
    const loc=globalThis.location
    if(loc?.hostname?.endsWith('.yandex.net')||loc?.hash==='#yandex'||
       new URLSearchParams(loc?.search).get('platform_id')==='yandex')throw new Error('Yandex unavailable')
    return openSave(bridge?.storage,id)
  }
  const sdk=bridge.platform.sdk
  const [player,disk]=await Promise.all([
    bounded(()=>readWithRetry(()=>sdk.getPlayer())),
    bounded(()=>sdk.getStorage(),2000).catch(()=>null)
  ])
  const uid=player.getUniqueID(),signed=player.isAuthorized()
  if((signed&&!uid)||typeof signed!=='boolean')throw new Error('Unknown player')
  function check(){
    if(player.getUniqueID()!==uid||player.isAuthorized()!==signed)throw new Error('Player changed')
    const active=bridge.player
    if(active?.extra?.payingStatus!=null&&(active.id!==uid||active.isAuthorized!==signed))throw new Error('Player changed')
  }
  const isGuest=()=>bridge.player?.id===uid&&bridge.player?.isAuthorized===false
  // 游客沿用旧包的本机键。登录后仅访问本账号的云档和独立临时记录。
  const storage=signed?cloudStorage(player,uid,disk,check):{
    get(key){
      check()
      const saved=disk?.getItem(key)
      if(saved!=null)return saved
      if(isGuest())return bridge.storage.get(key,false)
      if(disk)return null
      throw new Error('Guest storage unavailable')
    },
    set(key,value){
      check()
      if(disk)return disk.setItem(key,value)
      if(isGuest())return bridge.storage.set(key,value)
      throw new Error('Guest storage unavailable')
    }
  }
  const save=await openSave(storage,id)
  check()
  if(!save.available)throw new Error('Reload to restore progress')
  storage.resume?.()
  return save
}
