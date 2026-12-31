import {saves} from '../../shared/platform.js'
import {clamp,tau} from './candy.js'
import {ingredients} from './mixture.js'
import {gradient,oval,star,glaze,stroke} from './shapes.js'
import {pearl} from './vessel.js'

export const motions=['Pull up','Tap','Stir once','Hold','Swipe across']
export const formulas=[
  ['Amber Falls',0,[0,1]],['Star Fizz',1,[0,4]],['Sand Galaxy',2,[2,3]],['Iron Urchin',3,[4,5]],
  ['Gold Aurora',4,[2,5]],['Cloud Falls',0,[1,3]],['Sea Swirl',2,[1,4]],['Neon Ribbon',4,[0,5]],
  ['Honeycomb',3,[1,2]],['Pearl Rain',1,[2,4]],['Wisteria',3,[0,3]],['Mint Wave',4,[3,4]],
  ['Gold Orbit',2,[1,5]],['Sugar Sparks',1,[0,2]],['Moon Fringe',0,[3,5]],['Rainbow Nebula',2,[0,1,2,3,4,5]]
].map(([name,motion,ids],id)=>({name,motion,ids,id}))

export const duration=2.1
export const matches=(f,m)=>f.ids.every(id=>m.ratio[id]>0)
export const blendName=f=>f.id===15?'All six ingredients':f.ids.map(id=>ingredients[id].name).join('+')

export function effort(motion,g){
  if(!g)return 0
  if(motion===0)return -g.dy/102
  if(motion===1)return g.duration<=0.35&&g.length<=22?1:0
  if(motion===2)return Math.abs(g.turn)/4.7
  if(motion===3)return g.length<52?g.duration/0.64:0
  return Math.abs(g.dx)/150
}

export function signature(m,g,target,records) {
  const possible=formulas.filter(f=>matches(f,m)&&effort(f.motion,g)>=1)
  if(!possible.length)return null
  const f=possible.find(f=>f.id===15)||possible.find(f=>f===target)||possible.find(f=>!records[f.id])||possible[0]
  return {id:f.id,amounts:m.portions.slice(),x:Math.round(g.x0),y:Math.round(g.y0),
    direction:(f.motion===2?g.turn:g.dx)<0?-1:1,twist:m.twist,power:clamp(effort(f.motion,g),1,2)}
}

const recipeKey='burst-lab:effects:v1'

export function readRecords() {
  const data=Array(formulas.length).fill(null)
  try {
    const saved=JSON.parse(saves.getItem(recipeKey))
    if(!Array.isArray(saved))return data
    // 只读取配比和反应参数，不保存原始触屏轨迹。
    for(const f of formulas) {
      const q=saved[f.id]
      if(!q||q.id!==f.id||!Array.isArray(q.amounts)||q.amounts.length!==ingredients.length)continue
      if(!q.amounts.every(v=>Number.isInteger(v)&&v>=0&&v<=9)||!f.ids.every(i=>q.amounts[i]>0))continue
      if(!Number.isFinite(q.twist)||Math.abs(q.twist)>18||![1,-1].includes(q.direction))continue
      if(![q.x,q.y].every(Number.isFinite)||Math.hypot(q.x,q.y)>150)continue
      const power=Number.isFinite(q.power)?clamp(q.power,1,2):1
      data[f.id]={id:f.id,amounts:q.amounts,x:q.x,y:q.y,direction:q.direction,twist:q.twist,power}
    }
  }catch{ /* 无存储权限时只在本轮保留发现。 */ }
  return data
}

export function saveRecords(records){
  try{saves.setItem(recipeKey,JSON.stringify(records))}catch{ /* 本轮仍可复刻和慢放。 */ }
}

function palette(q){
  const list=[]
  for(let i=0;i<q.amounts.length;i++)for(let n=0;n<q.amounts[i];n++)list.push(ingredients[i])
  return list
}

export function emblem(c,f,x,y,size) {
  const a=ingredients[f.ids[0]],b=ingredients[f.ids[f.ids.length-1]]
  c.save();c.translate(x,y);c.scale(size/24,size/24)
  for(let i=0;i<12;i++){
    c.rotate(tau/12)
    const p=f.id===15?ingredients[i%6]:i%2?a:b
    if(f.motion===1)pearl(c,0,18,i%2?5:7,p)
    else oval(c,0,13,5,11,gradient(c.createLinearGradient(0,4,0,24),p.deep,p.base,p.light),f.motion===2?0.77:f.motion===4?0.38:0)
  }
  pearl(c,0,0,12,b)
  star(c,3,2,8,'#fff')
  c.restore()
}

function fountain(c,q,colors,t){
  c.translate(q.x*0.61,Math.max(-45,q.y*0.37))
  if(q.id===5){
    const rise=Math.min(1,t*4.8)
    for(let i=0;i<19;i++){
      const x=(i-9)*10,y=(t*280+i*17)%176-80
      const offset=11*Math.sin(i*0.56+t*11),p=colors[i%colors.length]
      c.beginPath();c.moveTo(x*0.72,-100*rise)
      c.bezierCurveTo(x-22,-34,x+offset,26,x*1.2,94)
      c.strokeStyle=gradient(c.createLinearGradient(x,-96,x,105),p.light,p.base,p.deep,p.base)
      c.lineWidth=9;c.stroke();c.strokeStyle='#fff8';c.lineWidth=2;c.stroke()
      pearl(c,x+offset,y,4+i%4,p)
      pearl(c,x*0.72,-100*rise,12+4*Math.sin(i+t*6),p)
      pearl(c,x*1.2,94,8+5*Math.sin(i+t*16),p)
    }
    return
  }
  if(q.id===14){
    for(let i=0;i<25;i++){
      const a=(i-12)*0.069+0.36*Math.sin(t*11+i*0.11)
      const length=(125+69*Math.cos(i*4+t*6))*Math.min(1,t*4.1)
      const x=length*Math.sin(a),y=length*Math.cos(a)-104
      const p=colors[i%colors.length]
      c.beginPath();c.moveTo(0,-104)
      c.quadraticCurveTo(x*0.42+Math.sin(t*7)*23,y*0.45-39,x,y)
      c.lineWidth=2.5;c.strokeStyle=p.light;c.stroke()
      pearl(c,x,y,5+i%4,p)
      star(c,x,y,4,'#fff')
    }
    pearl(c,0,-104,20,colors[0])
    return
  }
  for(let i=0;i<23;i++){
    const p=colors[i%colors.length],u=clamp(t*1.36-(i%5)*0.06,0,1)
    const x=(i-11)*14*u*q.power,y=44-u*(570+175*Math.sin(i*2.3))+u*u*729
    c.beginPath();c.moveTo(0,45)
    c.bezierCurveTo(x*0.17,y-40,x*0.88,y-30,x,y)
    c.strokeStyle=p.base+'dd';c.lineWidth=(1-u)*(3+i%5)+0.3;c.stroke()
    c.strokeStyle='#fffab6c9';c.lineWidth=1.25;c.stroke()
    pearl(c,x,y,5+i%6,p)
    if(i%3===0)star(c,x+3,y-4,8,'#fff')
  }
}

function burst(c,q,colors,t) {
  c.translate(q.x*0.7,q.y*0.7)
  if(q.id===9){
    for(let i=0;i<49;i++){
      const p=colors[i%colors.length],x=(i*79)%265-132,y=(t*381+i*31)%316-158
      const r=5+7*Math.cos(i)**2
      stroke(c,[x,y-r-24,x,y],1.6,'#fffe')
      pearl(c,x,y,r,p)
      if(i%4===0)star(c,x+2,y,10,'#fff')
    }
    return
  }
  for(let i=0;i<46;i++){
    const p=colors[i%colors.length],u=clamp(t*1.25-(i%6)*0.035,0,1)
    const angle=i*2.399+u*q.direction*0.62
    const d=(1-(1-u)**4)*(51+(i%11)*11)
    const x=d*Math.cos(angle),y=d*Math.sin(angle)+u*u*139-u*52
    const r=(4+i%12)*(1-u*0.48)
    if(q.id===13||i%4===0){
      star(c,x,y,r+4,p.base);star(c,x,y,r*0.7,'#fff')
    }else {
      pearl(c,x,y,r,p)
      if(q.id===1)glaze(c,x,y,r+3,0,tau,1.5,'#fff')
    }
  }
}

function whirl(c,q,colors,t) {
  c.rotate(q.direction*(t*5.9*q.power+q.twist*0.09))
  if(q.id===12){
    for(let k=0;k<5;k++){
      c.rotate(tau/5)
      c.beginPath();c.ellipse(0,0,129,32,0,0,tau)
      c.strokeStyle='#fff3cebb';c.lineWidth=1.5;c.stroke()
      for(let i=0;i<16;i++){
        const a=tau*i/16+t*7
        pearl(c,129*Math.cos(a),32*Math.sin(a),4+3*Math.sin(a),colors[i%colors.length])
      }
    }
    pearl(c,0,0,32,ingredients[5])
    return
  }
  const n=q.id===15?12:7
  for(let i=0;i<n;i++) {
    const p=colors[i%colors.length]
    c.rotate(tau/n)
    const d=58+91*Math.sin(Math.PI*t)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(64,28*q.direction,d*0.9,67*q.direction,d,0)
    c.bezierCurveTo(d*0.83,92*q.direction,14,81*q.direction,0,0)
    c.fillStyle=gradient(c.createLinearGradient(0,0,d,0),'#fff',p.light,p.base,p.deep)
    c.fill();c.lineWidth=1.3;c.strokeStyle='#fff9';c.stroke()
    for(let k=1;k<=5;k++){
      const x=k*d/6,y=(18+Math.sin(k)*9)*q.direction
      if(q.id===6)pearl(c,x,y,3+k,p)
      else star(c,x,y,4+k,'#fff9ce')
    }
  }
  oval(c,0,0,32,32,gradient(c.createRadialGradient(0,0,2,0,0,32),'#fff','#fff1bd','#fff0'))
}

function blossom(c,q,colors,t) {
  c.translate(q.x*0.41,q.y*0.41)
  const grow=Math.min(1,t*4)*(0.9+q.power*0.08+Math.sin(t*21)*0.06)
  c.scale(grow,grow)
  for(let j=0;j<3;j++) {
    const n=18-4*j
    c.rotate(t*q.direction*(j%2?1:-1))
    for(let i=0;i<n;i++) {
      c.rotate(tau/n)
      const p=colors[(i+j)%colors.length],r=119-j*33+Math.sin(i*4+t*9)*13
      const hue=gradient(c.createLinearGradient(0,0,0,r),p.deep,p.base,p.light)
      if(q.id===3){
        c.beginPath();c.moveTo(-25,8);c.lineTo(0,r);c.lineTo(25,8)
        c.fillStyle=hue;c.fill()
      }else if(q.id===8){
        c.beginPath()
        for(let k=0;k<6;k++)c.lineTo(17*Math.cos(k*tau/6),r+17*Math.sin(k*tau/6))
        c.closePath();c.fillStyle=hue;c.fill();c.strokeStyle='#fffabe';c.lineWidth=2;c.stroke()
      }else oval(c,0,r*0.5,19,r*0.5,hue)
      star(c,0,r*0.88,6,'#fff')
    }
  }
  pearl(c,0,0,25,colors[0])
}

function ribbons(c,q,colors,t){
  c.scale(q.direction,1)
  c.translate(0,q.y*0.34)
  for(let i=0;i<12;i++){
    const p=colors[i%colors.length]
    const y=i*14-79
    c.beginPath()
    const end=clamp(t*2.9-i*0.049,0,1)*320-160
    for(let x=-160;x<end;x+=5){
      const h=q.id===7?(i%2?1:-1)*34*Math.sin(x*0.046-t*7):
        33*Math.sin(x*0.019-t*8+i*0.29)+17*Math.sin(x*0.044+t*6)
      c.lineTo(x,y+h)
      if(x%40===0){
        c.fillStyle='#fff'
        c.fillRect(x,y+h-9,2,2)
      }
    }
    c.strokeStyle=gradient(c.createLinearGradient(-140,0,140,0),p.deep,p.base,p.light,p.base,p.deep)
    c.lineWidth=5+Math.sin(t*6+i)*3;c.stroke()
    c.lineWidth=1.4;c.strokeStyle='#fff9';c.stroke()
    if(i%3===0)star(c,end,y,10,'#fff')
  }
  if(q.id===11){
    for(let i=0;i<30;i++){
      const x=i*10-145,y=46*Math.sin(x*0.019-t*8)+11*Math.sin(i*71+t*3)
      pearl(c,x,y,4+i%10,colors[i%colors.length])
    }
  } else if(q.id===4){
    for(let i=0;i<47;i++){
      const x=(i*115+t*210)%295-147,y=116*Math.cos(i*2.79+t*3)
      star(c,x,y,2+i%6,'#ffed91')
    }
  }
}

const draw=[fountain,burst,whirl,blossom,ribbons]
export function paintReaction(c,q,age) {
  const t=clamp(age/duration,0,1)
  c.save()
  c.globalAlpha=Math.min(1,0.25+t*9,(1-t)*4)
  oval(c,0,0,149,149,'#22144560')
  draw[formulas[q.id].motion](c,q,palette(q),t)
  c.restore()
}
