import { txt,hit } from '../../shared/paint.js'
import { brush,icon } from './art.js'
import { supplies,spent,singleUse } from './journey.js'

const gold='#ffc875', paper='#ffefd2', mint='#93ebc5', dim='#9db7b7', dark='#0b1e24', red='#ff9b78'
const tile=i=>[162+70*i,110,66,59]
const parts=[269,181,105,38]

export function matches(s,id){
  return s.crisis&&!s.crisis.solution&&!s.outcome&&s.crisis.tools.includes(id)&&s.bag.includes(id)&&!spent(s,id)
}

export function crisisAt(s,x,y){
  if(!s.crisis||s.crisis.solution||s.outcome)return
  if(s.parts&&hit(x,y,...parts))return 'parts'
  return s.crisis.tools.find((id,i)=>hit(x,y,...tile(i))&&matches(s,id))
}

export function drawCrisis(c,s,drag,elapsed){
  const h=s.crisis
  if(!h||s.outcome)return
  const {b,o,l}=brush(c)
  if(h.solution){
    const label=h.solution==='parts'?'Spare':supplies[h.solution]
    b(16,181,358,38,10,'#092c2cee',mint)
    txt(c,label+' · '+h.result,195,201,14,mint,800)
    if(elapsed<.65){
      c.save()
      c.globalAlpha=1-elapsed/.65
      const radius=19+elapsed*52
      o(267,115,radius,radius,null,mint,2)
      l('M256 115L264 122L279 107',mint,4)
      c.restore()
    }
    return
  }
  const carrying=drag?.moving&&drag.from==='kit'
  b(156,57,218,117,13,'#091b23ee',carrying?mint:'#97644c',carrying?2:1)
  txt(c,'Crisis · '+h.name,265,75,16,red,800,'center',200)
  txt(c,h.detail,265,97,12,paper,600,'center',203)
  h.tools.forEach((id,i)=>{
    const [x,y,w,height]=tile(i)
    const present=matches(s,id)
    const using=carrying&&drag.id===id
    b(x,y,w,height,8,using?'#406d54':present?'#27473e':'#1b3035',present?mint:null,1.2)
    c.save()
    if(!present)c.globalAlpha=.51
    icon(c,id,x+33,y+19,.51)
    c.restore()
    txt(c,supplies[id],x+33,y+47,12,present?mint:dim,700)
  })
  const consumable=h.tools.every(id=>singleUse.includes(id))
  const hasTool=h.tools.some(id=>matches(s,id))
  const prompt=hasTool?(consumable?'Tap a supply above · Costs 1':'Tap a supply or drag it from your pack')
    :s.parts?'Use a spare to avoid the penalty':'Penalty included in choices'
  b(16,181,245,38,10,'#091b23ed',hasTool?'#467760':'#8e6954')
  txt(c,carrying?'Release to use '+supplies[drag.id]:prompt,138,201,13,hasTool?mint:paper,700,'center',226)
  b(...parts,10,s.parts?gold:'#162a33ed',s.parts?'#ffe2a4':'#5a7076')
  txt(c,(s.parts?'Use spare ×':'Spares ×')+s.parts,321,201,14,s.parts?dark:dim,800,'center',94)
}
