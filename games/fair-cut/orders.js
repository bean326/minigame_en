import {round,txt,compact,wrap} from '../../shared/paint.js'
import {dot,ink,path,shine,red} from './bakery.js'
import {gradient,paw} from './kitchen.js'

const green='#0c7966', rose='#ca423a', honey='#ffb639'
const colors=[rose,green]
const pct=n=>n.toFixed(2)+'%'
export const menus=[[
  {dish:0,cat:30,limit:5,name:'Strawberry Cake',hint:'Tap or swipe to match the portions'},
  {dish:2,cat:60,limit:4,name:'Pizza Minus One',hint:'Cat wants more. Mind the missing slice.'},
  {dish:4,cat:25,limit:4,name:'Chilled Melon',hint:'Cat wants 1/4. Count the rind too.'},
  {dish:3,cat:65,limit:3,name:'Pistachio Cream',hint:'Green weighs double. Watch the left.'},
  {dish:11,cat:15,limit:3,name:'Honey Pancakes',hint:'Tap or drag diagonally. Avoid berries.'}
],[
  {dish:5,cat:65,limit:5,name:'Party Cake',hint:'Wide base, narrow top. Check the width.'},
  {dish:6,cat:20,limit:4,name:'Seared Steak',hint:'Thicker on the left. Cat wants 1/5.'},
  {dish:1,cat:55,limit:4,name:'Crescent Roll',hint:'Ignore the gap between the tips'},
  {dish:8,cat:25,limit:3,name:'Cherry Donut',hint:'The hole is off-center and weightless'},
  {dish:9,cat:60,limit:3,name:'Double Yolks',hint:'Yolks weigh double. Which side is heavier?'}
],[
  {dish:4,cat:80,limit:5,name:'Chilled Melon',hint:'Dog wants 1/5. Count the rind too.'},
  {dish:10,cat:30,limit:4,name:'Taiyaki',hint:'The tail is thinner. Try a diagonal.'},
  {dish:3,cat:55,limit:4,name:'Pistachio Cream',hint:'Filling weighs double. Cat wants more.'},
  {dish:2,cat:25,limit:3,name:'Pizza Minus One',hint:'Cat wants 1/4 of what\'s left'},
  {dish:11,cat:60,limit:3,name:'Honey Pancakes',hint:'Cat wants more. Cut between berries.'}
]]

export function judgeOrder(order,parts) {
  // 大份归想多吃的食客。换方向划同一刀，分配结果不变。
  const swap=(order.cat<50)!==(parts[0]<=parts[1])
  const scores=swap?[parts[1],parts[0]]:parts
  const diff=Number(Math.abs(order.cat-scores[0]).toFixed(2))
  return {scores,diff,win:diff<=order.limit}
}

export function noteOrder(batch,result,model,pieces,shot) {
  batch.cuts++
  if(!result.win)return
  batch.hits++
  batch.sum+=Math.round(result.diff*100)
  if(!batch.best||result.diff<batch.best.diff) {
    batch.best={...result,order:batch.order,model,pieces,shot}
  }
}

export function orderSpeech(c,x,i,order) {
  const y=237
  round(c,x-50,y-15,100,30,14,'#fffae9',colors[i],2)
  c.save()
  c.translate(x,y)
  path(c,'M-6 -14 L-1 -21 L6 -14','#fffae9',colors[i],2)
  c.restore()
  txt(c,(compact(c)?'':'Wants ')+(i?100-order.cat:order.cat)+'%',x,y,15,colors[i],900,'center',90)
}

export function orderPanel(c,batch,outcome,detail,warn,record) {
  const {order,hits,cuts}=batch
  let title='Cat '+order.cat+'%     Dog '+(100-order.cat)+'%'
  let hint=detail||order.hint
  if(outcome) {
    const small=Math.min(...outcome.scores)
    const goal=Math.min(order.cat,100-order.cat)
    title=outcome.win?(outcome.diff<=.1?'Spot on!':'Just right!'):
      (small>goal?'Make the small piece smaller':'Make the small piece bigger')
    hint='Goal '+order.cat+'% / '+(100-order.cat)+'%   ·   Off '+pct(outcome.diff)
  }
  if(compact(c)&&!outcome){
    txt(c,title,195,619,21,ink,900)
    wrap(c,hint,195,645,318,22,20,warn?red:ink,600,'center',2)
  } else {
    txt(c,title,195,627,21,outcome?(outcome.win?green:red):ink,900,'center',312)
    txt(c,hint,195,659,15,warn?red:ink,600,'center',317)
  }
  if(!outcome) {
    txt(c,'Error ≤ '+order.limit+'%',271,703,15,green,800)
    const count=cuts?'Used '+cuts+(cuts===1?' cut':' cuts'):record?'Best '+record.cuts+' cuts':compact(c)?'Use fewer cuts':'Minimize your cuts'
    txt(c,count,271,727,14,ink,600,'center',148)
  }
  for(let i=0;i<batch.menu.length;i++)paw(c,161+i*17,238,6.8,i<hits?green:'#fff2ca')
}

export function orderCrown(c,x,y,scale=1) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  path(c,'M-23 -8 L-10 -1 L0 -16 L10 -1 L23 -8 L18 11 L-18 11 Z',
    gradient(c,0,-17,0,11,'#fff599','#ffd04c','#ff9526'),'#8c471c',2)
  round(c,-19,6,38,7,3,honey,'#934518',1.5)
  for(const [a,b] of [[-23,-8],[0,-16],[23,-8]])dot(c,a,b,3,'#fff39c')
  dot(c,0,0,4,rose)
  shine(c,1,-2,3,'#fff')
  c.restore()
}

// 高光保留本局实际切开的两片，复用食物绘制缓存。没有离屏画布时可直接重画。
export function orderCard(c,batch,record,age,render) {
  const {best,cuts,sum}=batch
  round(c,30,263,330,321,26,'#9a4b2e44')
  round(c,30,258,330,321,26,gradient(c,0,258,0,579,'#ffface','#fffaf1','#ffe6b6'),'#9c5225',2.5)
  c.save()
  c.setLineDash([4,5])
  round(c,37,265,316,307,20,null,'#d59442',1.4)
  c.restore()
  txt(c,'My best cut',140,290,20,ink,900)
  round(c,215,277,90,27,12,'#a14529')
  path(c,'M226 285 L226 295 L234 290Z','#ffefab')
  txt(c,'Replay',266,290,14,'#fff5d8',800)
  for(const side of [-1,1]) {
    shine(c,195+side*133,289,10+Math.cos(age*3)*2,honey)
  }
  dot(c,195,405,97,'#b77e364a')
  dot(c,195,400,96,'#0c8b79')
  dot(c,195,400,92,'#ffffef')
  dot(c,195,400,86,'#fff1d8')
  c.save()
  c.translate(195,399)
  c.scale(.58,.58)
  render(best.model,best.pieces)
  c.restore()
  for(let i=0;i<2;i++) {
    const x=i?319:71
    txt(c,i?'Dog':'Cat',x,381,15,ink,700)
    txt(c,pct(best.scores[i]),x,407,16,colors[i],900)
  }
  round(c,83,489,224,42,18,green,'#fff9d8',3)
  txt(c,'Off '+pct(best.diff),195,509,24,'#fffce1',900)
  txt(c,best.order.name+'   ·   '+best.order.cat+'% / '+(100-best.order.cat)+'%',195,550,15,ink,700)
  txt(c,'Five orders in '+cuts+' cuts',195,628,22,green,900)
  txt(c,'Avg. error '+pct(sum/500)+'   ·   '+(batch.record?'New record!':'Best '+record.cuts+' cuts'),195,659,15,ink,700)
}
