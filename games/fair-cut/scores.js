import {saves} from '../../shared/platform.js'
import { totalStages } from './geometry.js'
import { tableCount } from './night.js'

const saveKey = 'fair-cut.bakery.v1'
const streakKey = 'fair-cut.streak.v1'
const orderKey = 'fair-cut.orders.v1'
const nightKey = 'fair-cut.night.v1'
const valid = value => Number.isFinite(value) && value>=0 && value<=100
const safeCount = n => Number.isSafeInteger(n) && n>0 && n<=999999 ? n : 0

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
  const data = {
    best:scores(saved?.best),
    current:scores(saved?.current),
    day:safeCount(saved?.day),
    today:valid(saved?.today)?saved.today:null,
    days:safeCount(saved?.days),
    lastWin:safeCount(saved?.lastWin)
  }
  function write() {
    try {saves.setItem(saveKey,JSON.stringify(data))} catch {}
  }
  return {
    best:data.best,
    current:data.current,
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
        if(!win || diff>=(data.current[index]??101)) return false
        data.current[index]=diff
        // 重新挑战时，即使没有刷新历史记录，也要记下本轮通过。
        if(diff>=(data.best[index]??101)) { write();return false }
        data.best[index]=diff
      }
      write()
      return true
    }
  }
}
