import test from 'node:test'
import assert from 'node:assert/strict'
import {useStorage} from '../shared/platform.js'
import {count,totalStages} from '../games/fair-cut/geometry.js'
import {openBook} from '../games/fair-cut/scores.js'

function load(saved){
  const disk=new Map([['fair-cut.bakery.v1',JSON.stringify(saved)]])
  useStorage({getItem:key=>disk.get(key),setItem:(key,value)=>disk.set(key,value)})
  return openBook()
}

test('没有首页字段的旧档保留原有纪录，按本轮未通过关卡继续',()=>{
  const old=load({best:[0,.1,.2,null,null],current:[1,null,2]})
  assert.equal(old.resume,1)
  assert.equal(old.started,true)
  assert.equal(old.perfect,2)
  assert.equal(old.mark(1,null,2,true),false)
  assert.equal(old.resume,3)
  assert.equal(openBook().perfect,2)
  assert.deepEqual(openBook().best.slice(0,3),[0,.1,.2])
  assert.deepEqual(openBook().current.slice(0,3),[1,2,2])
})

test('先继续当前章，再补章内漏关，最后转入另一章，通关后留在本关',()=>{
  const book=load()
  assert.equal(book.started,false)
  assert.equal(book.resume,0)
  book.select(count-2)
  assert.equal(openBook().resume,count-2)
  book.mark(count-2,null,1,true)
  assert.equal(book.resume,count-1)
  book.mark(count-1,null,1,true)
  assert.equal(book.resume,0)
  for(let i=0;i<count-2;i++)book.mark(i,null,1,true)
  assert.equal(openBook().resume,count)
  for(let i=count;i<totalStages;i++)book.mark(i,null,1,true)
  assert.equal(openBook().resume,totalStages-1)
  book.replay(0,count)
  assert.equal(openBook().resume,0)
  assert.ok(openBook().best.every(n=>n===1))
  assert.ok(openBook().current.slice(0,count).every(n=>n===null))
})

test('重复完美切分仍累计，特殊玩法的分数不改变普通关进度',()=>{
  const book=load()
  book.select(2)
  assert.equal(book.mark(2,null,0,true),true)
  assert.equal(book.mark(2,null,.1,true),false)
  assert.equal(book.mark(2,null,.11,true),false)
  assert.equal(book.mark(2,null,70,false),false)
  book.mark(0,new Date(2026,7,2),0,true)
  book.markStreak(4)
  book.markOrders({cuts:5,sum:0})
  book.markOrders({cuts:5,sum:0,table:7})
  const restored=openBook()
  assert.equal(restored.perfect,2)
  assert.equal(restored.resume,3)
  assert.equal(restored.best[2],0)
  assert.equal(restored.streak,4)
  assert.equal(restored.night[6].cuts,5)
})

test('无效的关卡索引和计数不会破坏启动进度',()=>{
  for(const index of [-1,0.5,totalStages,'1',null]){
    const book=load({resume:index,perfect:-1})
    book.select(index)
    assert.equal(book.resume,0)
    assert.equal(book.started,false)
    assert.equal(book.perfect,0)
  }
})

test('引导按玩法独立保存，旧进度迁移不改写成绩，打开手册不会生成成绩',()=>{
  const disk=new Map([
    ['fair-cut.bakery.v1',JSON.stringify({resume:count-1,best:[.3,...Array(count-2).fill(null),2],day:1})],
    ['fair-cut.streak.v1','4'],
    ['fair-cut.orders.v1',JSON.stringify({cuts:5,sum:3})],
    ['fair-cut.night.v1',JSON.stringify([{cuts:5,sum:10}])]
  ])
  const original=new Map(disk)
  useStorage({getItem:key=>disk.get(key),setItem:(key,value)=>disk.set(key,value)})
  const book=openBook()
  for(const mode of ['basic','triple','streak','daily','orders','night'])assert.equal(book.knows(mode),true)
  assert.equal(book.knows('duel'),false)
  assert.deepEqual(disk,original)
  book.learn('duel')
  assert.equal(disk.get('fair-cut.guide.v1'),'127')
  assert.equal(openBook().knows('duel'),true)
  disk.delete('fair-cut.guide.v1')
  assert.deepEqual(disk,original)
})

test('引导位码损坏时从头提示，存储不可用时本局不会重复提醒',()=>{
  for(const value of ['-2','0.5','NaN','128']){
    useStorage({getItem:key=>key==='fair-cut.guide.v1'?value:null,setItem(){throw Error('unavailable')}})
    const book=openBook()
    assert.equal(book.knows('basic'),false)
    book.learn('basic')
    assert.equal(book.knows('basic'),true)
    assert.equal(book.knows('streak'),false)
    assert.equal(book.started,false)
  }
})
