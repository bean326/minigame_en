import test from 'node:test'
import assert from 'node:assert/strict'
import {openProgress} from '../games/fair-cut/progress.js'

const key='game_fair_cut_v1',pending=key+':pending:A'
const oldQueue='playgama-bridge-storage-pending'
const raw=best=>JSON.stringify({best})
const settle=()=>new Promise(setImmediate)

function setup(){
  const records=new Map(),writes=[],cloud={}
  const disk={
    getItem:k=>records.get(k)??null,
    setItem:(k,v)=>records.set(k,v),
    removeItem:k=>records.delete(k)
  }
  const player={
    getUniqueID:()=>'A',isAuthorized:()=>true,
    getData:async()=>({...cloud}),
    async setData(data,flush){writes.push([data,flush]);Object.assign(cloud,data)}
  }
  const sdk={getPlayer:async()=>player,getStorage:async()=>disk}
  const bridge={platform:{id:'yandex',sdk}}
  const open=()=>openProgress(bridge,'fair-cut')
  return {open,bridge,sdk,player,disk,cloud,writes}
}

test('慢登录先恢复旧云档，合并同一帧的更新并明确要求立即发送',async()=>{
  const {open,sdk,player,cloud,writes,disk}=setup()
  cloud[key]=raw('3')
  cloud.extra='keep'
  let login
  sdk.getPlayer=()=>new Promise(resolve=>{login=resolve})
  const started=open()
  await settle()
  assert.deepEqual(writes,[])
  login(player)
  const save=await started
  assert.equal(save.getItem('best'),'3')
  save.setItem('sound','off')
  save.setItem('best','6')
  await settle()
  assert.deepEqual(writes,[[{[key]:'{"best":"6","sound":"off"}',extra:'keep'},true]])
  assert.equal(disk.getItem(pending),null)
})

test('写入途中又通关，刷新时云端仍为空或刚写完第一笔都可恢复最新成绩',async()=>{
  for(const firstSent of [true,false]){
    const {open,player,cloud,disk,writes}=setup()
    const original=player.setData
    player.setData=()=>new Promise(()=>{})
    const page=await open()
    page.setItem('best','3')
    await settle()
    page.setItem('best','6')
    await settle()
    assert.equal(JSON.parse(disk.getItem(pending)).latest,raw('6'))
    if(firstSent)cloud[key]=raw('3')
    player.setData=original
    assert.equal((await open()).getItem('best'),'6')
    await settle()
    assert.deepEqual(writes,[[{[key]:raw('6')},true]])
    assert.equal(disk.getItem(pending),null)
  }
})

test('发送失败时保留记录，限频内合并更新，重试成功才清除',async t=>{
  t.mock.method(console,'warn',()=>{})
  t.mock.timers.enable({apis:['setTimeout','Date'],now:5000})
  const {open,player,disk,writes}=setup()
  const original=player.setData
  player.setData=async()=>{throw new Error('offline')}
  const save=await open()
  save.setItem('best','3')
  await settle()
  assert.ok(disk.getItem(pending))
  player.setData=original
  save.setItem('best','6')
  await settle()
  t.mock.timers.tick(9999)
  assert.equal(writes.length,0)
  t.mock.timers.tick(1)
  await settle()
  assert.equal(writes[0][0][key],raw('6'))
  assert.equal(disk.getItem(pending),null)
  for(const best of ['9','12','15']){
    save.setItem('best',best)
    await settle()
  }
  t.mock.timers.tick(3499)
  assert.equal(writes.length,1)
  t.mock.timers.tick(1)
  await settle()
  assert.equal(writes[1][0][key],raw('15'))
  assert.equal(writes.length,2)
})

test('新云档优先，其他账号的备份和本机游客进度均不得写入云端',async()=>{
  const {open,cloud,disk,writes}=setup()
  const record=JSON.stringify({base:raw('3'),latest:raw('6')})
  disk.setItem(pending,record)
  disk.setItem(key+':pending:B',record)
  disk.setItem(key,raw('15'))
  cloud[key]=raw('9')
  assert.equal((await open()).getItem('best'),'9')
  assert.equal(disk.getItem(pending),null)
  assert.equal(disk.getItem(key+':pending:B'),record)
  delete cloud[key]
  assert.equal((await open()).getItem('best'),null)
  assert.deepEqual(writes,[])
})

test('只迁移 Bridge 旧队列中的同账号本游戏记录，保留其他条目',async()=>{
  const {open,cloud,disk}=setup()
  const old={playerId:'A',data:{[key]:raw('3'),other:'keep'}}
  disk.setItem(oldQueue,JSON.stringify(old))
  assert.equal((await open()).getItem('best'),'3')
  await settle()
  assert.equal(cloud[key],raw('3'))
  assert.deepEqual(JSON.parse(disk.getItem(oldQueue)),{playerId:'A',data:{other:'keep'}})
  disk.setItem(oldQueue,JSON.stringify({...old,playerId:'B'}))
  await open()
  assert.equal(JSON.parse(disk.getItem(oldQueue)).data[key],raw('3'))
})

test('确认游客后可继续本机旧档，身份变化后禁止继续写入旧档',async t=>{
  t.mock.method(console,'warn',()=>{})
  const {open,player,disk,writes}=setup()
  player.isAuthorized=()=>false
  disk.setItem(key,raw('3'))
  const guest=await open()
  assert.equal(guest.getItem('best'),'3')
  guest.setItem('best','6')
  await settle()
  assert.equal(disk.getItem(key),raw('6'))
  player.isAuthorized=()=>true
  guest.setItem('best','9')
  await settle()
  assert.equal(disk.getItem(key),raw('6'))
  const signed=await open()
  player.getUniqueID=()=>'B'
  signed.setItem('best','12')
  await settle()
  assert.deepEqual(writes,[])
  assert.equal(disk.getItem(pending),null)
})

test('登录或云端读取失败不启动空档，读到异常内容也不得补交覆盖',async t=>{
  t.mock.method(console,'warn',()=>{})
  const {open,player,sdk,cloud,disk,writes}=setup()
  let attempts=0
  sdk.getPlayer=async()=>{attempts++;throw new Error('login failed')}
  await assert.rejects(open,/login failed/)
  assert.equal(attempts,2)
  sdk.getPlayer=async()=>player
  disk.setItem(pending,JSON.stringify({base:null,latest:raw('3')}))
  for(const bad of [null,[],{[key]:'not json'},{[key]:'[]'}]){
    player.getData=async()=>bad
    await assert.rejects(open,/Reload/)
  }
  player.getData=async()=>{throw new Error('offline')}
  await assert.rejects(open,/Reload/)
  assert.equal(writes.length,0)
  assert.ok(disk.getItem(pending))
  cloud[key]=raw('6')
  let tries=0
  player.getData=async()=>{if(!tries++)throw new Error('offline');return cloud}
  assert.equal((await open()).getItem('best'),'6')
  assert.equal(tries,2)
})
