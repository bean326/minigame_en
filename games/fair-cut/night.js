import {arc} from './geometry.js'

export const tableCount=12
const dishes=[
  ['jelly','Galaxy Drop','Peach Jelly'],
  ['mochi','Matcha Mochi','Bean paste'],
  ['rice','Rice Ball','Roe'],
  ['lotus','Mooncake','Salted yolk'],
  ['glass','Amber Crunch','Citrus']
]
const tau=Math.PI*2

// 桌号和单号决定全部参数，重切、换设备都不依赖本地日期或随机状态。
export function nightOrder(table,index) {
  if(!Number.isInteger(table)||table<1||table>tableCount||!Number.isInteger(index)||index<0||index>=5)
    throw new RangeError('Invalid table or order')
  const id=(table-1)*5+index
  let seed=917+id*3089
  const pick=()=>{seed=(seed*48271)%2147483647;return seed/2147483647}
  const [kind,name,filling]=dishes[(index+table-1)%5]
  const phase=pick()*tau,angle=(pick()-.5)*1.98
  const lobes=5+Math.floor(pick()*4)
  const sx=.96+.08*pick(),sy=.89+.15*pick()
  const outline=Array.from({length:240},(_,i)=>{
    const a=i*tau/240,x=Math.cos(a),y=Math.sin(a)
    const wave=Math.cos(a*lobes+phase)
    const drift=4*Math.sin(2*a+phase)
    let r
    switch(kind) {
      case 'jelly':r=111+9*wave+drift;break
      case 'mochi':r=111+7*Math.sin(3*a+phase)+drift+2*wave;break
      case 'rice':r=104+15*Math.sin(3*a)+drift+2*wave;break
      case 'lotus':r=113+5*Math.cos(a*(lobes+10))+drift;break
      case 'glass':r=104+17*wave+drift;break
    }
    return [sx*x*r,sy*y*r]
  })
  // 最内侧轮廓半径至少 73，所有夹心完全在食物内。每个额外的轮廓贡献一倍重量。
  const layers=[outline],cores=[]
  const count=pick()<.5?1:2
  const weight=(table+index)%3===0?3:2
  for(let i=0;i<count;i++){
    const a=phase+Math.PI*i
    const d=count===1?20+12*pick():34+5*pick()
    const r=(count===1?32:23)+6*pick()
    const x=d*Math.cos(a),y=d*Math.sin(a)
    cores.push({x,y,r})
    const layer=arc(r,r,0,tau,x,y)
    for(let j=1;j<weight;j++)layers.push(layer)
  }
  // 六十种不同的点单比例，避免平分。末两道还要绕开一颗糖珠。
  const n=(id*17+13)%60
  const cat=n<30?17+n:54+n-30
  const guard=index>=3
  const model={name,kind,layers,angle,cores,phase,weight,night:true}
  if(guard) {
    const a=phase+Math.PI*.5
    model.berries=[[52*Math.cos(a),52*Math.sin(a),13]]
    model.tapAngle=0
  }
  const hint=filling+(weight===2?' 2× weight':' 3× weight')+(guard?'. Avoid red beads.':'. Tap or drag.')
  return {table,index,name,cat,limit:[5,4,4,3,3][index],hint,model}
}

export function nightMenu(table) {
  return Array.from({length:5},(_,i)=>nightOrder(table,i))
}
