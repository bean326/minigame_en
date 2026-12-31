import { round } from '../../shared/paint.js'
import { dot, trace, shine, path, food as classicFood, ink, red } from './bakery.js'
import { nightFood } from './banquet.js'
import { gradient } from './kitchen.js'

const palette = {
  jelly:['#573fbb','#50bfd5','#a6fff3','#7aa0f4'],
  mochi:['#57852d','#ecf5a9','#fff4d9','#93b74b'],
  rice:['#b8672e','#ffeac6','#fff4cd','#be7d3f'],
  lotus:['#a6531e','#f4bf60','#e68a35','#e7a330'],
  glass:['#ffba40','#d53643','#ff8561','#ffcb76'],
  cake:['#b56535','#ffe198','#d72e49','#fff4d2','#fdbd67','#fffced'],
  tower:['#c27249','#ffd383','#bd403c','#fff6db','#e69268','#ffe1b0'],
  donut:['#a95d3b','#ffbd68','#f0c386','#ef5181','#ff98c1'],
  egg:['#ce7639','#ffeead','#fff6df','#fffef3'],
  star:['#573a98','#f694e7','#facffe','#595cd6','#81e5ff'],
  melon:['#368562','#c7e983','#fff4c9','#fa5263','#ff8c84'],
  bar:['#63322a','#b26544','#9aaa54','#bae26c','#975637','#653829'],
  steak:['#6b2f29','#b5524b','#f89586','#cd6553','#7e402c'],
  pizza:['#b66b2c','#ffcc76','#fcaa42','#bd4333','#ffe391'],
  biscuit:['#9e572a','#dea75e','#fcdc9e','#ffe8b8','#eaa955']
}
const colors = kind => palette[kind] || palette.biscuit
const food=(c,m)=>m.night?nightFood(c,m):classicFood(c,m)

// 缓存仅在关卡、刀口或像素密度变化时重画。
export function buffer(c,w,h,paint) {
  const canvas=c.canvas?.ownerDocument?.createElement('canvas')
  if(!canvas)return null
  const scale=Math.min(3,Math.ceil(c.canvas.width/390))
  canvas.width=w*scale
  canvas.height=h*scale
  const ctx=canvas.getContext('2d')
  ctx.scale(scale,scale)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  paint(ctx)
  return canvas
}

export function paintTop(c,model) {
  return buffer(c,300,300,g=>{
    g.translate(150,150)
    food(g,model)
  })
}

function crossSection(c,{a,b,normal},model) {
  const kind=model.kind
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const length=Math.hypot(dx,dy)
  if(length<1)return
  const fills=colors(kind)
  c.save()
  // 断面垂直于出刀方向，保留不同馅料的层次和剖开的果粒。
  c.transform(dx/length,dy/length,-normal[0],-normal[1],a[0],a[1])
  const depth=kind==='cake'||kind==='tower'?10:7
  const n=fills.length
  c.fillStyle='#7b472f'
  c.fillRect(0,0,length,depth+1.2)
  for(let i=0;i<n;i++) {
    c.fillStyle=fills[n-i-1]
    c.fillRect(0,i*depth/n,length,depth/n+0.7)
  }
  if(kind==='cake'||kind==='tower') {
    for(let x=13;x<length-9;x+=27) {
      dot(c,x,4.7,6,'#fff3c8',4)
      dot(c,x,4.7,4.8,'#ed3550',3.4)
      dot(c,x,4,3.2,'#ff936a',2.1)
      dot(c,x,4,1.4,'#fff8ae',1)
    }
  } else if(kind==='melon') {
    for(let x=16;x<length-14;x+=27) {
      dot(c,x,2,2.7,'#632d24',1.3,-.25)
      dot(c,x-.8,1.5,1,'#ffc485',.55)
    }
  } else if(kind==='pizza') {
    for(let x=10;x<length-8;x+=13)dot(c,x,2,3,'#fff49b',1.8)
  }
  // 在刀口坐标中求出每个圆形夹心被截到的弦，只在弦内绘制内馅。
  for(const core of model.cores||[]) {
    const x=core.x-a[0],y=core.y-a[1]
    const d=(x*dy-y*dx)/length
    if(Math.abs(d)>=core.r)continue
    const r=Math.sqrt(core.r**2-d*d),mid=(x*dx+y*dy)/length
    const start=Math.max(0,mid-r),end=Math.min(length,mid+r)
    if(end<=start)continue
    const bean=kind==='mochi'
    round(c,start,0,end-start,depth,3,gradient(c,0,0,0,depth,...(bean?
      ['#f7b1a3','#c8415b','#6e1d38']:['#fff292','#ff9f21','#d04921'])))
    for(let i=start+4;i<end-3;i+=7) {
      dot(c,i,3,2.5,bean?'#8e2139':'#f47518')
      dot(c,i-.5,2,1.2,'#fff4ba')
    }
  }
  for(let i=1;i<length/2.9;i++) {
    const x=(i*3.73%1)*length
    dot(c,x,(i*3.61%1)*depth,0.6+i%3*0.17,i%2?'#8d301841':'#fff8e28b')
  }
  c.fillStyle=gradient(c,0,0,length,0,'#6e221555','#fffed326','#bd49331e','#53180754')
  c.fillRect(0,0,length,depth)
  c.restore()
}

export function piece(c,model,part,top) {
  const outline=part.layers[0],fills=colors(model.kind)
  const scale=part.seams?6:11
  c.save()
  c.translate(1,scale+3)
  c.shadowColor='#73391268'
  c.shadowBlur=11
  c.shadowOffsetY=2
  c.fillStyle='#97562844'
  trace(c,outline)
  c.fill()
  c.restore()
  for(let i=0;i<fills.length;i++) {
    c.save()
    c.translate(0,scale*(1-i/fills.length))
    c.fillStyle=fills[i]
    trace(c,outline)
    c.fill()
    c.restore()
  }
  for(const seam of part.seams||[])crossSection(c,seam,model)
  c.save()
  trace(c,outline)
  c.clip()
  if(top)c.drawImage(top,-150,-150,300,300)
  else food(c,model)
  for(const {a,b} of part.seams||[]) {
    c.strokeStyle='#fffcd4c2'
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...b)
    c.lineWidth=2.5
    c.stroke()
  }
  c.restore()
}

export function blade(c,x,y,angle=0,scale=1) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(scale,scale)
  c.shadowColor='#56150366'
  c.shadowBlur=5
  c.shadowOffsetY=2
  path(c,'M-25 -7 L1 -6 Q-5 9 -25 8Z',gradient(c,-22,-4,-3,6,'#8ea7b6','#fff','#aedce7','#f6fcff'),ink,1.7)
  c.shadowColor='transparent'
  path(c,'M-21 5 Q-8 5 -5 -1',null,'#fff',2.4)
  round(c,-43,-6,21,11,4,'#de4739',ink,1.9)
  round(c,-40,-4,16,2.4,1,'#ff9672')
  round(c,-25,-6.5,4.5,13,1.4,'#ffd469',ink,1.4)
  dot(c,-37,-0.5,1.7,'#fff1ae')
  dot(c,-31,-0.5,1.7,'#fff1ae')
  c.restore()
}

function line(c,a,b,tint,width) {
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.strokeStyle=tint
  c.lineWidth=width
  c.stroke()
}

export function guide(c,{a,b},preview,t) {
  const ready=preview&&!preview.blocked
  const color=ready?'#157b63':preview?red:'#874930'
  c.save()
  line(c,a,b,color,6.2)
  c.setLineDash([7,6])
  c.lineDashOffset=-t*18
  line(c,a,b,'#fffde9',3)
  c.setLineDash([])
  dot(c,...a,8,color)
  dot(c,...a,5,'#fff')
  dot(c,...a,2.5,color)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  blade(c,...b,angle,1.12)
  if(ready)shine(c,b[0],b[1],8+Math.cos(9*t)*2,'#ffffee')
  c.restore()
}

// 高光跟随真实食物轮廓和朝向，甜甜圈的孔洞也由同一条路径裁剪。
export function gloss(c,model,t) {
  if(!['cake','donut','star','melon','egg','bar','jelly','glass'].includes(model.kind))return
  const x=130*(t%4)-165
  if(x>=165&&model.kind!=='cake')return
  c.save()
  trace(c,model.layers[0])
  c.clip()
  const angle=model.angle
  if(model.kind==='cake') {
    for(let i=0;i<8;i++) {
      const s=Math.max(0,Math.cos(3*t-i*2.36))
      if(s>.02)shine(c,-7,-108,9*s,'#fffdf4')
      c.rotate(Math.PI/4)
    }
  }
  if(x<165) {
    c.rotate(-angle+.4)
    c.fillStyle=gradient(c,x-45,0,x+45,0,'#fffbd800','#fff5d039','#fffbd800')
    c.fillRect(x-45,-170,90,340)
  }
  c.restore()
}

export function steam(c,center,t) {
  c.save()
  c.translate(center[0],center[1]-37)
  for(let i=0;i<4;i++) {
    const p=(t*.58+i*.43)%1
    c.save()
    c.translate((i-1.5)*32+Math.sin(6*p)*6,-p*80)
    c.scale(1+p*.4,.6+p*.65)
    c.globalAlpha=.76*Math.sin(Math.PI*p)
    path(c,'M0 0 C-20 -15 16 -19 0 -41 Q13 -32 4 -20 Q-8 -6 0 0','#fffce9')
    c.restore()
  }
  c.restore()
}

// 最长的一段刀程也只掠过一次。刀口和喷出的碎屑都来自实际的相交边界。
function slash(c,edges,age) {
  if(age>.22||!edges.length)return
  const a=edges[0][0],b=edges[edges.length-1][1]
  const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.min(1,age/.165)
  c.save()
  c.translate(a[0]+u*dx,a[1]+u*dy)
  c.rotate(Math.atan2(dy,dx))
  c.globalAlpha=Math.max(0,Math.min(1,(.22-age)*19))
  const length=Math.min(99,Math.hypot(dx,dy)*u)
  const flash=gradient(c,-length-1,0,0,0,'#ff994300','#ffee6a99','#fffce9')
  c.beginPath()
  c.moveTo(-length,0)
  c.lineTo(0,-9)
  c.lineTo(11,0)
  c.lineTo(0,9)
  c.closePath()
  c.fillStyle=flash
  c.fill()
  blade(c,8,0,.12-0.24*u,1.25)
  shine(c,8,0,10+Math.sin(Math.PI*u)*8,'#fff')
  c.restore()
}

// 芝士从两侧断面拉开，细丝逐根变细、断裂并缩回。夹心只在实际切到馅料的位置出现。
function strands(c,edges,age,gap,kind) {
  if(age>.95)return
  const pistachio=kind==='bar',mochi=kind==='mochi'
  for(const [a,b] of edges) {
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
    const n=Math.max(1,Math.floor(length/(pistachio?13:19)))
    const nx=-dy/length,ny=dx/length
    for(let i=0;i<n;i++) {
      const u=(i+.45+.17*Math.sin(i*7))/n
      const x=a[0]+dx*u,y=a[1]+dy*u
      const snap=.44+.35*(i*.673%1)
      const retract=Math.max(0,(age-snap)/.15)
      if(retract>=1)continue
      const width=(2.4+(i*1.73%1)*2.7)*(1-retract)*(mochi?1.7:1)
      const sag=4+5*age+3*Math.sin(i*4)
      const bend=(2+4*Math.sin(i*5+age*8))*Math.min(1,gap/11)
      c.beginPath()
      for(const sign of [-1,1]) {
        const vx=sign*nx*gap,vy=sign*ny*gap
        const shift=sign*Math.sin(i*14)*3.3
        c.moveTo(x+vx+shift,y+vy)
        c.quadraticCurveTo(x+vx*.55+bend,y+vy*.55+sag*(1-retract),x+vx*retract+bend*(1-retract),y+vy*retract+sag*(1-retract))
      }
      c.strokeStyle=mochi?'#7b9953':pistachio?'#577d2c':'#d58729'
      c.lineWidth=width+1.3
      c.stroke()
      c.strokeStyle=mochi?'#e2eda7':pistachio?'#b3d75c':'#ffdf66'
      c.lineWidth=width
      c.stroke()
      c.strokeStyle=pistachio?'#f0ffb6':'#fffbc0'
      c.lineWidth=width*.37
      c.stroke()
      for(const side of [-1,1])dot(c,x+(nx*gap+Math.sin(i*14)*3.3)*side,y+ny*side*gap,width*1.1,mochi?'#dcea99':pistachio?'#bed957':'#ffdf66',width*.72)
    }
  }
}

function splash(c,edges,age,kind) {
  if(age>1.55)return
  const yolk=kind==='egg'||kind==='lotus',gel=kind==='jelly'
  const dark=gel?'#4069cd':yolk?'#dc7005':'#df2d45', light=gel?'#57effa':yolk?'#ffbc25':'#ff6361'
  c.save()
  for(const [a,b] of edges) {
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
    for(let i=0;i<Math.ceil(length/(yolk?5:8));i++) {
      const u=.04+.92*(i*.618%1)
      const t=Math.max(0,Math.min(1,(age-u*.1)*1.96))
      const sign=i%2?1:-1,reach=sign*(10+i*29%39)
      const x=a[0]+u*dx-t*reach*dy/length+t*(i*21%49-24)
      const ground=a[1]+u*dy+t*reach*dx/length
      const height=4*t*(1-t)*(18+i*31%59)
      const r=2.1+i*.85%2.9
      const flight=t<1
      c.globalAlpha=Math.max(0,Math.min(1,(1.55-age)*2.2))
      dot(c,x,ground+2,r*1.35,'#65211b33',r*.58)
      dot(c,x,ground-height,r,dark,r*(flight?1.45:.54),flight ? .6*sign : 0)
      dot(c,x,ground-height-.8,r*.84,light,r*(flight?1.12:.45))
      dot(c,x-r*.23,ground-height-r*.5,r*.41,'#fff7cb',r*.23)
    }
  }
  c.restore()
}

export function crumble(c,edges,kind,age,filling,gap) {
  if(kind==='pizza'||kind==='mochi')strands(c,edges,age,gap,kind)
  if(kind==='bar')strands(c,filling,age,gap,kind)
  if(kind==='melon'||kind==='jelly')splash(c,edges,age,kind)
  if(kind==='egg'||kind==='lotus')splash(c,filling,age,kind)
  if(age>1.4) return
  const shades=colors(kind)
  c.save()
  for(const [a,b] of edges) {
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
    const spacing=kind==='melon'||kind==='egg'?24:6
    for(let i=1; i<=Math.ceil(length/spacing); i++) {
      const u=(i*.7133)%1, time=age-u*.08
      if(time<0)continue
      const horizontal=(i%2?1:-1)*(8+(i*3.31%1)*42)
      const t=Math.min(1,time*2.2)
      const lift=14+(i*3.83%1)*42, arc=4*lift*t*(1-t)
      const x=a[0]+u*dx + horizontal*t - t*(i%2?1:-1)*dy*0.1
      const ground=a[1]+u*dy+(i%2?1:-1)*dx*t*0.11 + 7
      const y=ground-arc
      c.globalAlpha=Math.min(1,(1.4-age)*1.6)
      dot(c,x,ground,2.6,'#652a182a',1.6)
      const r=1.1+(i*1.47%1)*1.6
      c.save()
      c.translate(x,y)
      c.rotate(t*(i%3+1)*2)
      if(i%7===0&&time<.5)shine(c,0,0,8*(1-t),'#fff')
      else if(kind==='glass') {
        c.scale(r*.38,r*.38)
        path(c,'M-6 -4 L8 -2 L-3 9Z',i%2?'#ffaf31da':'#f95845da','#fff4b5',1.7)
        path(c,'M-4 -2 L3 -1 L-3 2Z','#fff5ce')
      } else if(kind==='rice') {
        dot(c,0,0,2.1,i%3?'#fff2be':'#c77740',4.7)
        dot(c,-.6,-.7,1,'#fffde7',2.7)
      } else {
        round(c,-r,-r,r*2.4,r*1.7,r*.55,shades[i%shades.length],'#7f42286d',.6)
        dot(c,-.45,-.5,r*.37,'#fff5c0b3')
      }
      c.restore()
    }
  }
  c.restore()
  slash(c,edges,age)
}

export function confetti(c,age,perfect) {
  const lifetime=perfect?2.2:1.55
  if(age>=lifetime)return
  c.save()
  c.globalAlpha=Math.min(1,(lifetime-age)*2)
  c.beginPath()
  // 保持三位客人头顶和分数牌无遮挡。
  c.rect(0,258,390,335)
  c.clip()
  for(let i=0; i<(perfect?78:39); i++) {
    const side=i%2?1:-1
    const ray=(i*211)%225, lift=(i*31)%231
    const x=195+side*(174-(50+ray)*age+Math.sin(age*8+i)*6)
    const y=578-(545+lift)*age+316*age*age
    c.save()
    c.translate(x,y)
    c.rotate(age*6+i)
    const tint=['#ff7747','#b466c0','#47bf8f','#ed3768','#f9b72b'][i%5]
    if(i%5===0)shine(c,0,0,7,'#ffca39')
    else round(c,-2,-5,4,6+5*Math.cos(i+age*12),1,tint)
    c.restore()
  }
  c.restore()
}
