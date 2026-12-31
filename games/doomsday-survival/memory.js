import {saves} from '../../shared/platform.js'
import {items, endings, teams, hazardNames} from './journey.js'

const key='beigang.traveller.1'
const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0
const subset=(v,allowed)=>allowed.filter(id=>Array.isArray(v)&&v.includes(id))

// 只保留每个结局的最佳票根，不保存账号信息或外部资源。
export function readBook(raw) {
  const data=raw||{}
  const cards={}
  for (const id of Object.keys(endings)) {
    const card=data.cards?.[id]
    if(!card || !Array.isArray(card.bag) || card.bag.length!==3 || new Set(card.bag).size!==3 ||
      !card.bag.every(item=>items.includes(item)) || !Array.isArray(card.trail) ||
      card.trail.length<1 || card.trail.length>7)continue
    const trail=card.trail
    if(trail.some(step=>!step || !Number.isInteger(step.panel)||step.panel<0||step.panel>8||
        typeof step.action!=='string'||step.action.length>80||typeof step.event!=='string'||step.event.length>48))continue
    cards[id]={
      id,bag:card.bag.slice(),
      trail:trail.map(step=>({ event:step.event,action:step.action,panel:step.panel,field:step.field===true,
        cache:['found','miss'].includes(step.cache)?step.cache:null,passage:step.passage===true,
        food:step.food==null?null:integer(step.food,2),haul:step.haul===true,hungry:step.hungry===true,
        hazard:hazardNames.includes(step.hazard)?step.hazard:null,
        solution:step.solution==='parts'||card.bag.includes(step.solution)?step.solution:null,
        gear:card.bag.includes(step.gear)||teams.some(t=>t.id===step.gear)?step.gear:null,
        loss:integer(step.loss,3),hp:integer(step.hp,6),rescued:integer(step.rescued,30) })),
      day:trail.length,hp:integer(card.hp,6),rescued:integer(card.rescued,30),
      text:typeof card.text==='string'?card.text.slice(0,320):'',
    }
  }
  return {
    cards, runs:integer(data.runs,1e7),best:integer(data.best,30),
    seen:subset(data.seen,[0,1,2,3,4,5,6,7,8]),
    combinations:subset(data.combinations,teams.map(t=>t.id)),
  }
}

export function loadBook() {
  try { return readBook(JSON.parse(saves.getItem(key))) }
  catch { return readBook() }
}

export function saveBook(book) {
  try { saves.setItem(key,JSON.stringify(book)); return saves.available!==false }
  catch { return false }
}

export function achievements(book) {
  return [
    ['Road warrior','Finish three journeys',Math.min(book.runs,3),3,'ship'],
    ['First responder','Save ten in a single run',Math.min(book.best,10),10,'guard'],
    ['Night watch','Visit all nine locations',book.seen.length,9,'beacon'],
    ['Partners','Try all six supply combos',book.combinations.length,6,'camp'],
    ['Rail and sea','Unlock train and raft endings',Number(!!book.cards.north)+Number(!!book.cards.boat),2,'north'],
    ['Mail call','Collect every ending ticket',Object.keys(book.cards).length,8,'lost'],
  ]
}

export function record(book,s) {
  if (!s.ending || s.recorded)return
  s.recorded=true
  const {day,hp,rescued,trail,bag}=s
  const {id,text}=s.ending
  const card={day,hp,rescued,trail,bag,id,text}
  const last=book.cards[id]
  const fresh=!last
  const before=achievements(book)
  if(fresh || last.rescued<rescued || (last.rescued===rescued && last.hp<hp))book.cards[id]=card
  book.runs++
  book.best=Math.max(book.best,rescued)
  for(const entry of trail) if(!book.seen.includes(entry.panel))book.seen.push(entry.panel)
  if(s.teamwork && !book.combinations.includes(s.teamwork))book.combinations.push(s.teamwork)
  const earned=achievements(book).filter(([, ,has,goal],i)=>has===goal&&before[i][2]<goal).map(entry=>entry[0])
  return {card,fresh,earned}
}
