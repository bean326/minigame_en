import {round,txt,compact} from '../../shared/paint.js'
import {ink,dot,ring,trace,shine,path,radial} from './bakery.js'
import {gradient} from './kitchen.js'
import {tableCount} from './night.js'

const tau=Math.PI*2
const gold='#ffe089'
const scatter=(n,max,callback)=>{
  for(let i=0;i<n;i++) {
    const d=max*Math.sqrt((i+.5)/n),a=2.39996*i+.052*Math.sin(i*14)
    callback(d*Math.cos(a),d*Math.sin(a),i)
  }
}

function lamp(c,x,y,r) {
  c.save()
  c.translate(x,y)
  c.scale(r/14,r/14)
  round(c,-.9,-35,1.8,64,1,'#d19a54')
  dot(c,0,0,30,radial(c,0,0,30,'#ffb62fa6','#ff9a3600'))
  dot(c,0,0,14,gradient(c,-14,0,14,0,'#be2644','#fe5a37','#ffb945','#ff5831','#961639'),16)
  for(let i=-2;i<=2;i++) {
    c.beginPath()
    c.moveTo(i*3,-13)
    c.quadraticCurveTo(i*9,0,i*3,13)
    c.strokeStyle='#a2223e85'
    c.lineWidth=1
    c.stroke()
  }
  for(const side of [-1,1])round(c,-8,side*15-2,16,4,1.5,'#77303b',gold,.8)
  round(c,-2.5,21,5,10,1,'#ffc344')
  c.restore()
}

export function nightRoom(c,theme) {
  const snow=theme===1,bloom=theme===2
  const sky=snow?['#102846','#1e5379','#427d98','#b5d0ed']:
    bloom?['#4b2047','#963a5f','#db706a','#ffbf6c']:['#202449','#3d396b','#815578','#ea926c']
  c.fillStyle=gradient(c,0,0,0,232,...sky)
  c.fillRect(0,0,390,238)
  scatter(100,246,(x,y,i)=>dot(c,x+195,y*.55+120,i%3===0?1.6:.8,'#fff3b88f'))
  dot(c,68,68,56,radial(c,68,68,56,'#ffda7c77','#ffeaa600'))
  dot(c,68,68,bloom?35:23,gradient(c,45,42,94,86,'#fffbe4',snow?'#b9faff':'#ffce77'))
  dot(c,61,63,4,'#fac7775a')
  path(c,'M0 174 L64 124 L150 184 L250 121 L390 177 V240 H0Z','#413859')
  for(let i=0;i<8;i++) {
    const x=i*57-15,y=167+16*Math.cos(i*4)
    c.save()
    c.translate(x,y)
    round(c,-17,0,53,76,2,'#32233b')
    path(c,'M-27 4 Q-6 1 9 -16 Q24 1 47 4 Q11 14 -27 4','#271f3c','#a56a61',1.4)
    if(snow)path(c,'M-25 3 Q-6 0 9 -16 Q24 0 47 3 Q20 2 9 -8 Q-6 6 -25 3','#e1f2ff')
    for(let j=0;j<4;j++)round(c,-10+j*10,14,7,15,1,j%3?'#f887458c':'#ffe28e')
    c.restore()
  }
  if(bloom) {
    path(c,'M371 -6 Q327 14 302 51 Q311 31 320 19 L271 28 L325 12 L334 -6 Z','#291e37')
    for(let i=0;i<27;i++) {
      const x=271+i*41%81,y=10+i*31%28
      dot(c,x,y,6+i%5,i%2?'#ffaab3':'#ef717f')
      rosette(c,x,y,.6)
    }
  }
  path(c,'M0 13 Q91 42 200 18 Q277 44 395 9',null,'#211a30',2)
  for(const [x,y,r] of [[19,41,15],[108,33,9],[289,40,11],[361,73,18],[49,146,11],[342,141,9]])lamp(c,x,y,r)
  const table=snow?['#94b8bd','#38728a','#295271','#221f44']:
    bloom?['#ffb979','#e86957','#9b475d','#44254b']:['#dc8c52','#ba5342','#85374a','#432448']
  c.fillStyle=gradient(c,0,215,0,780,...table)
  c.fillRect(0,215,390,565)
  for(let i=0;i<10;i++) {
    const y=218+i*63
    round(c,0,y,390,2,1,'#421e3182')
    for(let j=1;j<9;j++){
      c.beginPath()
      c.moveTo(0,y+6*j)
      c.bezierCurveTo(108,y+6*j+5,257,y+6*j-8,390,y+6*j)
      c.strokeStyle=j%2?'#fdad6326':'#66253842'
      c.lineWidth=j%3+1
      c.stroke()
    }
  }
  round(c,0,215,390,18,2,gradient(c,0,215,0,233,'#ffdead','#ed9856','#963330'))
  for(const side of [-1,1]){
    c.save()
    c.translate(195+side*181,428)
    c.rotate(.037*side)
    for(const x of [-5,4]){
      round(c,x-3,-129,6,263,3,gradient(c,x-3,0,x+3,0,'#552433','#f07d4d','#6c2734'))
      for(const y of [86,94,99])round(c,x-3,y,6,3,1,gold)
    }
    c.restore()
  }
  c.save()
  c.translate(195,418)
  c.shadowColor='#28101fa3'
  c.shadowBlur=15
  c.shadowOffsetY=9
  dot(c,0,3,167,'#261f3d')
  c.shadowColor='transparent'
  dot(c,0,0,167,gradient(c,-140,-150,160,140,'#ca833d','#fff2a4','#ad4e24','#edc77a'))
  dot(c,0,0,164,'#1d3a56')
  dot(c,0,0,159,'#eaaf68')
  dot(c,0,0,157,snow?'#24418a':bloom?'#953b5c':'#195867')
  ring(c,152,56,i=>{
    if(i%4===0)shine(c,0,0,5,gold)
    else dot(c,0,0,1.4,'#fcdca7')
  })
  dot(c,0,0,145,'#e9b768')
  dot(c,0,0,142,radial(c,-24,-39,185,'#fffcde','#f9d9a9'))
  c.restore()
}

export const marketBox=[144,140,102,78]

export function ambient(c,t,theme) {
  c.save()
  if(theme!==0) {
    for(let i=0;i<28;i++) {
      const x=(i*173)%390+10*Math.cos(1.5*t+i),y=(i*89+20*t)%222
      c.globalAlpha=Math.min(1,y/20,(222-y)/12)*.78
      dot(c,x,y,theme===1?1+i%3*.7:2.6,theme===1?'#edfaff':'#ffd2cf',theme===1?1+i%3*.7:4.8,t+i)
    }
    c.restore()
    return
  }
  for(let i=0;i<9;i++) {
    const x=20+(i*79)%360+6*Math.sin(t+i),y=115+51*Math.cos(i*17+t*.5)
    c.globalAlpha=.25+.5*Math.abs(Math.sin(t*1.5+i))
    dot(c,x,y,8,radial(c,x,y,8,'#ffd361ac','#ffe18900'))
    dot(c,x,y,1.55,gold)
  }
  c.restore()
}

// 从实际切好的两份各取缩影，按食客分配顺序送到嘴边。
export function taste(c,shot,age) {
  if(!shot?.win||age<.47||age>1.44)return
  const {parts,scores,model}=shot
  const swap=(scores[0]<scores[1])!==(parts[0].weight<parts[1].weight)
  for(let i=0;i<2;i++) {
    const p=(age-.47-.065*i)/.72
    const side=i?1:-1,part=parts[swap?1-i:i]
    if(p<0)continue
    if(p>=1) {
      const pulse=Math.sin(Math.min(1,(p-1)*3.4)*Math.PI)
      for(let j=0;j<3;j++)shine(c,195+side*(127+j*5),174+j*13,pulse*7,gold)
      continue
    }
    const dx=60*(part.normal[0]*Math.cos(model.angle)-part.normal[1]*Math.sin(model.angle))
    const dy=60*(part.normal[1]*Math.cos(model.angle)+part.normal[0]*Math.sin(model.angle))
    // 先沿盘沿绕过分量牌，再落到嘴边，避免遮住成绩。
    const up=Math.min(1,p/.7),across=Math.max(0,(p-.7)/.3)
    const x=195+side*(170-70*across)+(dx-side*170)*(1-up)**3
    const y=420+dy-(228+dy)*up+7*across
    const scale=.135*Math.sin(Math.PI*p)**.45
    c.save()
    c.translate(x,y)
    c.rotate(model.angle+p*side*1.2)
    c.scale(scale,scale)
    if(part.sprite)c.drawImage(part.sprite,-168,-168,336,336)
    else dot(c,0,0,60,gold)
    c.restore()
  }
}

export function nightSign(c,t,title,pressed) {
  c.save()
  c.translate(195,179+(pressed?2:0))
  if(title==='Night Market') {
    lamp(c,0,-14+1.5*Math.sin(t*3),13)
    for(const i of [-1,1])shine(c,i*22,-16+i*3,4+i*Math.cos(t*4),gold)
  }
  const y=title==='Night Market'?3:-14
  round(c,-48,y+3,96,33,12,'#622539')
  round(c,-48,y,96,33,12,gradient(c,0,y,0,y+33,'#6b3960','#382445'),gold,1.8)
  const sign=title==='Night Market'
  const label=compact(c)?(sign?'Market':title.replace('Table ','#')):title
  txt(c,label,sign?0:-6,y+16,14,'#fff0be',800,'center',sign?87:66)
  if(!sign)path(c,'M27 -1 L37 -1 L32 5 Z',gold)
  c.restore()
}

export function tableBoxes() {
  return Array.from({length:tableCount},(_,i)=>[33+i%3*110,193+Math.floor(i/3)*89,102,77])
}

export function tableMenu(c,table,best,pressed) {
  c.fillStyle='#1c1227b9'
  c.fillRect(0,0,390,780)
  round(c,18,91,354,593,22,gradient(c,0,91,0,688,'#3d2954','#5e3048'),'#efba73',2)
  txt(c,'Pick a table',195,132,24,'#fff2ba',900)
  txt(c,compact(c)?'Five specials at each table':'Five specials per table. Start with order one.',195,167,15,'#ffe4ce',600)
  for(const [i,box] of tableBoxes().entries()) {
    const [x,y,w,h]=box
    const active=table===i+1,here=pressed===i+1
    round(c,x,y,w,h,14,here?'#fbc781':active?'#fff0bb':'#fff5dd',active?'#ffb43e':'#efc3a5',active?3:1)
    txt(c,'Table '+(i+1),x+w/2,y+25,17,ink,900)
    const record=best[i]
    txt(c,record?'Best '+record.cuts+(compact(c)?'':' cuts'):active?'Restart':'Try  ›',x+w/2,y+53,14,record?'#14765d':'#a04b35',700,'center',compact(c)?w-8:360)
  }
  txt(c,compact(c)?'Each table has a fixed menu.':'Each table keeps its shapes, fillings and portions.',195,571,14,'#ffdcab',500)
  round(c,65,602,260,52,15,'#f4ba63')
  txt(c,'Continue',195,628,18,ink,800)
}

function rosette(c,x,y,size) {
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  ring(c,5,5,()=>dot(c,0,0,3,'#ffe7b6',5))
  dot(c,0,0,3,'#ee8430')
  c.restore()
}

function texture(c,m) {
  const {kind,phase}=m
  if(kind==='jelly') {
    const paint=radial(c,-23,-55,186,'#b6ffef','#39268f')
    paint.addColorStop(.5,'#42bbeb')
    c.fillStyle=paint
    c.fillRect(-144,-144,288,288)
    scatter(88,117,(x,y,i)=>{
      const r=.8+i%6*.48
      dot(c,x,y,r,'#1170c26d')
      dot(c,x,y-1,r*.74,'#a4ffffb6')
      if(i%9===0)shine(c,x,y,6,'#ffffc7')
    })
    for(let i=0;i<4;i++){
      c.save()
      c.rotate(phase+i*1.55)
      path(c,'M-63 -64 Q-47 -94 9 -90 Q-22 -83 -40 -68Z','#fff7ffad')
      rosette(c,0,-80,.75)
      c.restore()
    }
  } else if(kind==='mochi') {
    c.fillStyle=radial(c,-30,-55,170,'#eeffa9','#559d3e')
    c.fillRect(-144,-144,288,288)
    scatter(425,115,(x,y,i)=>dot(c,x,y,i%3*.5+.6,i%4?'#fffdeb75':'#357d2480'))
    for(let i=0;i<7;i++){
      c.save()
      c.rotate(i*.91+phase)
      path(c,'M-18 -92 Q-7 -89 0 -61 Q3 -89 -18 -92','#67a5437f')
      path(c,'M12 -95 Q1 -86 0 -61 Q-2 -89 12 -95','#f8ffd366')
      c.restore()
    }
    ring(c,85,5,()=>rosette(c,0,0,1),phase)
  } else if(kind==='rice') {
    c.fillStyle='#f5d6a0'
    c.fillRect(-145,-145,290,290)
    scatter(705,126,(x,y,i)=>{
      const r=2.38+i%3*.37
      dot(c,x,y,r+.65,'#cf873c',6.6,i)
      dot(c,x,y-.7,r,i%6?'#fff6d1':'#ffcf84',6,i)
      dot(c,x,y-1,r*.6,'#fffef58c',4,i)
    })
    round(c,-45,34,90,90,3,gradient(c,-40,20,30,110,'#3c5342','#132e2b','#38453c'))
    for(let i=0;i<75;i++)dot(c,Math.cos(7*i)*38,40+i*33%62,1.2,'#b1b78154',3,i)
    for(let i=-3;i<=3;i++)dot(c,i*6,83-i*i,1.7,'#ffe8b6',3,i)
  } else if(kind==='lotus') {
    c.fillStyle=radial(c,-25,-53,176,'#ffda75','#b55313')
    c.fillRect(-142,-142,284,284)
    dot(c,0,0,94,'#9f3e16')
    dot(c,0,-2,91,'#ffc45c')
    dot(c,0,1,87,'#d97723')
    ring(c,76,16,i=>{
      path(c,'M0 21 C-22 2 -11 -7 0 -12 C12 -7 19 1 0 21','#fda833','#a23f12',2.4)
      path(c,'M-8 0 Q-6 -11 2 -9',null,'#ffdb70',2)
      dot(c,0,-1,3,'#b9601e',6,i%2*.4)
    },phase)
    dot(c,0,0,57,'#ffbc4d')
  } else {
    c.fillStyle=radial(c,-45,-43,172,'#fff6ab','#b91e54')
    c.fillRect(-140,-140,280,280)
    for(let i=0;i<22;i++){
      c.save()
      c.rotate(i*tau/22+phase)
      path(c,'M-9 0 L-21 -134 L17 -127 L11 -52 Z',i%3?'#ffd36d74':'#fff1d366','#ffedb755',.9)
      path(c,'M-6 -97 L-12 -65 L0 -76 Z','#fffdd687')
      if(i%5===0)shine(c,0,-72,10,'#ffffe9')
      c.restore()
    }
    scatter(100,101,(x,y,i)=>dot(c,x,y,1+i%2,'#fff7bc8a'))
  }
}

export function nightFood(c,m) {
  c.save()
  const outer=m.layers[0]
  trace(c,outer)
  c.clip()
  texture(c,m)
  for(const {x,y,r} of m.cores) {
    c.save()
    c.translate(x,y)
    dot(c,0,1,r+2,'#70341373')
    dot(c,0,0,r+1.4,'#ffefc8')
    const bean=m.kind==='mochi'
    dot(c,0,0,r,radial(c,-r*.32,-r*.52,r*1.45,bean?'#e88184':'#fffa94',bean?'#6f1a35':'#ed5617'))
    if(m.kind==='rice') {
      scatter(25,r*.77,(u,v,i)=>{
        dot(c,u,v,5.6,'#cd491b')
        dot(c,u,v-.6,4.9,i%2?'#ff7b20':'#fe9644')
        dot(c,u-1,v-2,1.9,'#fff0b0')
      })
    }else if(bean) {
      scatter(16,r*.77,(u,v,i)=>{
        dot(c,u,v,3.6,'#832340',6.7,i)
        dot(c,u-1,v-1,2,'#da7185',4,i)
      })
    }else if(m.kind==='glass') {
      c.scale(r/30,r/30)
      ring(c,13,8,()=>path(c,'M0 12 L-9 -10 Q0 -16 9 -10Z','#ffb53c','#fff3a6',2))
    }else if(m.kind==='jelly')rosette(c,0,0,r/16)
    dot(c,-.42*r,-.5*r,r*.23,'#fffde2b3',r*.1,-.56)
    c.restore()
  }
  if(m.berries) {
    const [x,y,r]=m.berries[0]
    dot(c,x,y,r+3,ink)
    dot(c,x,y,r+1.8,'#fff0a4')
    dot(c,x,y,r,radial(c,x-4,y-5,r*1.5,'#ff9285','#90011d'))
    dot(c,x-4,y-5,3.8,'#fffbd6',2.2,-.6)
    shine(c,x+6,y+6,4,'#fff7ca')
  }
  trace(c,outer)
  c.lineWidth=7
  c.strokeStyle='#fff7bd73'
  c.stroke()
  c.restore()
  trace(c,outer)
  c.lineWidth=1.8
  c.strokeStyle='#823628ad'
  c.stroke()
}
