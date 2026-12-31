import {saves} from '../../shared/platform.js'
import {items} from './journey.js'

// 同一个北京时间日期使用同一个背包和八次开局抽取，后续行动依然由玩家决定。
export function dailyTrip(time=Date.now()){
  const day=Math.floor((time+8*3600000)/86400000)
  const date=new Date(day*86400000)
  const label=(date.getUTCMonth()+1)+'/'+date.getUTCDate()
  let seq=day
  const next=()=>{
    seq=(Math.imul(seq,1664525)+1013904223)>>>0
    return seq/4294967296
  }
  const pool=items.slice()
  for(let i=0;i<4;i++)next()
  const bag=Array.from({length:3},()=>pool.splice(Math.floor(next()*pool.length),1)[0])
  return {label,day,bag,draws:Array.from({length:8},next)}
}
const tag='beigang.daily.1'
export function dailyBest(day,rescued){
  try{
    const prev=JSON.parse(saves.getItem(tag))
    const best=prev?.day===day&&Number.isInteger(prev.best)&&prev.best>=0&&prev.best<=30?prev.best:null
    if(rescued===undefined)return best
    const result=Math.max(best??0,rescued)
    saves.setItem(tag,JSON.stringify({day,best:result}))
    return result
  }catch{return null}
}
