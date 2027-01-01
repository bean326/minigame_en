import {saves} from '../../shared/platform.js'
import { count, grade, totalStages } from './geometry.js'
import { tableCount } from './night.js'

const saveKey = 'fair-cut.bakery.v1'
const streakKey = 'fair-cut.streak.v1'
const orderKey = 'fair-cut.orders.v1'
const nightKey = 'fair-cut.night.v1'
const guideKey = 'fair-cut.guide.v1'
const guideModes=['basic','triple','streak','duel','daily','orders','night']
const guideBits=new Map(guideModes.map((mode,index)=>[mode,1<<index]))
const guideBit=mode=>guideBits.get(mode)??0
const valid = value => Number.isFinite(value) && value>=0 && value<=100
const safeCount = n => Number.isSafeInteger(n) && n>0 && n<=999999 ? n : 0
const validLevel = n => Number.isInteger(n)&&n>=0&&n<totalStages

// Prefer the next uncleared dish in this chapter. Fill its gaps before changing chapters.
function nextLevel(current,index){
  const start=index<count?0:count, end=index<count?count:totalStages
  for(let i=index+1;i<end;i++)if(current[i]===null)return i
  for(let i=start;i<index;i++)if(current[i]===null)return i
  const missing=current.indexOf(null)
  return missing<0?index:missing
}

function scores(list) {
  return Array.from({length:totalStages},(_,i)=>{
    const n=list?.[i]
    return valid(n) && n<=(i===totalStages-1?3:5) ? n : null
  })
}

function dateNumber(day) {
  return Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000
}

export const stamps = n => n==null || n>5 ? 0 : n<=1 ? 3 : n<=3 ? 2 : 1

// 闯关重开只清本轮，保留历史最佳。受限容器可能禁用本地存储。
export function openBook() {
  let saved
  try {saved = JSON.parse(saves.getItem(saveKey))} catch {}
  let streak=0
  try {streak=safeCount(Number(saves.getItem(streakKey)))} catch {}
  const validOrder=old=>safeCount(old?.cuts)>=5&&Number.isInteger(old.sum)&&old.sum>=0&&old.sum<=1900
  let orders=null,night=[]
  try {
    const old=JSON.parse(saves.getItem(orderKey))
    if(validOrder(old))orders=old
  } catch {}
  try {
    const saved=JSON.parse(saves.getItem(nightKey))
    night=Array.from({length:tableCount},(_,i)=>validOrder(saved?.[i])?saved[i]:null)
  } catch {}
  const best=scores(saved?.best)
  // Existing saves know each best score, but not how often the player matched it.
  const minimum=best.filter(n=>n!==null&&grade(n)==='perfect').length
  const data = {
    best,
    current:scores(saved?.current??best),
    resume:validLevel(saved?.resume)?saved.resume:null,
    perfect:Math.max(safeCount(saved?.perfect),minimum),
    day:safeCount(saved?.day),
    today:valid(saved?.today)?saved.today:null,
    days:safeCount(saved?.days),
    lastWin:safeCount(saved?.lastWin)
  }
  // Older saves did not track hints. Only infer modes backed by real progress.
  let hints=0
  try {
    const value=Number(saves.getItem(guideKey))
    if(Number.isInteger(value)&&value>=0&&value<2**guideModes.length)hints=value
  } catch {}
  if(data.resume!==null||best.some(n=>n!==null)||data.current.some(n=>n!==null))hints|=guideBit('basic')
  if([count-1,totalStages-2,totalStages-1].some(i=>best[i]!==null||data.current[i]!==null))hints|=guideBit('triple')
  if(streak)hints|=guideBit('streak')
  if(data.day)hints|=guideBit('daily')
  if(orders)hints|=guideBit('orders')
  if(night.some(Boolean))hints|=guideBit('night')
  function write() {
    try {saves.setItem(saveKey,JSON.stringify(data))} catch {}
  }
  return {
    best:data.best,
    current:data.current,
    get started(){return data.resume!==null||data.best.some(n=>n!==null)||data.current.some(n=>n!==null)},
    get resume(){
      if(data.resume!==null)return data.resume
      const missing=data.current.indexOf(null)
      return missing<0?totalStages-1:missing
    },
    get perfect(){return data.perfect},
    knows(mode){return !!(hints&guideBit(mode))},
    learn(mode){
      const bit=guideBit(mode)
      if(!bit||(hints&bit))return
      hints|=bit
      try{saves.setItem(guideKey,String(hints))}catch{}
    },
    select(index){
      if(!validLevel(index)||data.resume===index)return
      data.resume=index
      write()
    },
    get streak() {return streak},
    get orders() {return orders},
    night,
    markOrders({cuts,sum,table}) {
      const old=table?night[table-1]:orders
      if(old&&(old.cuts<cuts||old.cuts===cuts&&old.sum<=sum))return false
      if(table)night[table-1]={cuts,sum}
      else orders={cuts,sum}
      try {saves.setItem(table?nightKey:orderKey,JSON.stringify(table?night:orders))} catch {}
      return true
    },
    markStreak(n) {
      if(safeCount(n)<=streak)return false
      streak=n
      try {saves.setItem(streakKey,String(n))} catch {}
      return true
    },
    replay(first,end) {
      data.current.fill(null,first,end)
      data.resume=first
      write()
    },
    today(day) {
      const current=dateNumber(day)
      return {
        value:current===data.day ? data.today : null,
        chain:current-data.lastWin<=1 && current>=data.lastWin ? data.days : 0
      }
    },
    mark(index, day, diff, win) {
      if(!valid(diff)) return false
      if(day) {
        const current=dateNumber(day)
        if(current!==data.day) {
          data.day=current
          data.today=null
        }
        if(diff>=(data.today??101))return false
        data.today=diff
        if(win && current!==data.lastWin) {
          data.days=data.lastWin===current-1?data.days+1:1
          data.lastWin=current
        }
      } else {
        if(!win||!validLevel(index))return false
        data.current[index]=Math.min(diff,data.current[index]??101)
        data.resume=nextLevel(data.current,index)
        if(grade(diff)==='perfect')data.perfect=Math.min(999999,data.perfect+1)
        const improved=diff<(data.best[index]??101)
        if(improved)data.best[index]=diff
        write()
        return improved
      }
      write()
      return true
    }
  }
}
