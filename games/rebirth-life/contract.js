import {hit,round,txt} from '../../shared/paint.js'
import {reading} from '../../shared/scene.js'

const ink='#36271d',rust='#983c28',red='#b82d1c'
const clamp=n=>Math.max(0,Math.min(1,n))
const back=(x,y)=>hit(x,y,53,513,284,51)||!hit(x,y,29,167,332,422)
export const contractPoint=(x,y)=>hit(x,y,42,341,139,46)

// 快速划线时可能只收到两个端点。取笔画真正穿过文字行的部分，避免依赖触摸采样率。
function crosses([x,y],[u,v]){
  let start=0,end=1
  for(const [p,d,low,high] of [[x,u-x,42,181],[y,v-y,341,387]]){
    if(!d){
      if(p<low||p>high)return false
      continue
    }
    const a=(low-p)/d,b=(high-p)/d
    start=Math.max(start,Math.min(a,b))
    end=Math.min(end,Math.max(a,b))
  }
  return start<=end
}

// 手绘圈可以完全绕开文字；检查圈内是否包含风险词中心，留出一点收笔缺口。
function surrounds(points){
  const [x,y]=points[0],[u,v]=points[points.length-1]
  if(points.length<4||Math.hypot(x-u,y-v)>40)return false
  if(points.some(([a,b])=>Math.abs(a-116)>150||Math.abs(b-362)>86))return false
  let inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[j],[p,q]=points[i]
    if((b>362)!==(q>362)&&a+(362-b)*(p-a)/(q-b)>116)inside=!inside
  }
  return inside
}

export function contractAction(gesture){
  const pts=gesture?.points
  if(!pts?.length)return 'miss'
  const [x,y]=pts[0]
  const tap=pts.every(([p,q])=>Math.hypot(p-x,q-y)<18)
  if(tap&&back(x,y)&&back(...pts[pts.length-1]))return 'back'
  if(tap&&pts.some(p=>contractPoint(...p)))return 'annotate'
  if(pts.some((p,i)=>i&&crosses(pts[i-1],p))||surrounds(pts))return 'annotate'
  return 'miss'
}

function wash(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function line(c,color,width){
  c.lineWidth=width
  c.strokeStyle=color
  c.stroke()
}
function path(c,d,color,edge,width=1){
  const shape=new Path2D(d)
  if(color){c.fillStyle=color;c.fill(shape)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(shape)}
}
function pool(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,'#ffdb9e00')
  c.fillStyle=g
  c.fillRect(x-r,y-r,2*r,2*r)
}

export function drawCafe(c,t,age){
  c.save()
  c.lineCap='round'
  c.globalAlpha*=clamp(age*3.5)
  // 杯沿在裁切后画面的右下角。每股蒸汽从杯口升起，向窗口飘散。
  for(let i=0;i<3;i++){
    const p=(t*.42+i*.33)%1
    const x=348+8*i+Math.sin(5*p+i)*5,y=254-55*p
    const wind=6*Math.sin(p*5.3+i*.8)
    c.save()
    c.globalAlpha*=Math.sin(p*Math.PI)*.84
    c.beginPath()
    c.moveTo(x,y)
    c.bezierCurveTo(x-8+wind,y-13,x+16,y-15,x+wind,y-36)
    c.bezierCurveTo(x+16+wind,y-23,x-2+wind,y-13,x,y)
    c.fillStyle=wash(c,x,y,x,y-36,'#fffbdc08','#fff6debf','#fffef806')
    c.fill()
    c.shadowColor='#fff5d1'
    c.shadowBlur=5
    line(c,'#fff4dd59',1.2)
    c.restore()
  }
  const p=(t*.47)%1
  c.beginPath()
  c.moveTo(121,258)
  c.quadraticCurveTo(215,264,283,257)
  c.lineTo(300,294)
  c.moveTo(86,286)
  c.lineTo(37,335)
  c.shadowColor='#ffcc6d'
  c.shadowBlur=5
  line(c,'#ffdaa448',4)
  line(c,'#fff5c5ab',1.3)
  c.shadowBlur=0
  c.globalAlpha*=Math.sin(Math.PI*p)
  const x=124+p*155,y=258+Math.sin(Math.PI*p)*3
  pool(c,x,y,20,'#ffd276be')
  c.fillStyle=wash(c,x-31,y,x+31,y,'#fffef200','#ffffe7','#fffef100')
  c.fillRect(x-31,y-1,62,2)
  c.restore()
}

function paper(c,opened){
  // 侧边页差、折线和透光层都跟着纸面一起运动。
  c.save()
  c.shadowColor='#1609059c'
  c.shadowOffsetY=11
  c.shadowBlur=20
  c.translate(195,375)
  c.rotate(.042+.035*(1-opened))
  round(c,-165,-205,331,435,2,'#cfb99a','#f6e5c6')
  c.restore()
  c.save()
  c.translate(195,375)
  c.rotate(-.027)
  round(c,-165,-207,332,432,2,'#eee0c4','#d5c1a2')
  round(c,-163,-206,330,429,2,'#fff2d7','#bda988')
  c.restore()
  c.save()
  c.shadowColor='#451d0787'
  c.shadowBlur=7
  c.shadowOffsetY=3
  path(c,'M29 167 Q185 162 361 167 L361 562 L334 589 Q181 585 29 589 Z',
    wash(c,29,167,359,589,'#ebd8b4','#fff8e7','#fffaf0','#f3e2c4'),'#e7d3b6')
  c.restore()
  c.fillStyle=wash(c,29,0,58,0,'#704a2523','#fffbf066','#fffbf000')
  c.fillRect(30,168,29,418)
  c.fillStyle=wash(c,0,369,0,402,'#ad713800','#814a2215','#fffef97d','#fffde700')
  c.fillRect(30,369,330,33)
  for(let i=0;i<168;i++){
    c.fillStyle=i%3?'#8e582012':'#fffee594'
    c.fillRect(34+i*91%311,173+i*71%387,2+i%9,.65)
  }
  c.fillStyle='#b9956145'
  c.fillRect(45,190,.8,201)
  path(c,'M333 588 Q339 562 361 562 Q344 575 333 588','#b5844a5c')
  path(c,'M334 589 Q337 580 334 564 Q348 565 361 562 Z',
    wash(c,334,564,348,579,'#fffcf0','#d7bd96','#f5e3be'),'#c8ae81',.7)
  c.save()
  c.translate(74,167)
  c.rotate(-.03)
  c.shadowColor='#3f1d1180'
  c.shadowBlur=4
  c.shadowOffsetY=3
  const steel=wash(c,0,-9,0,15,'#100f0c','#474039','#1e1a17','#332f2b','#100d0a')
  round(c,-24,-8,48,23,3,steel,'#130f0e')
  c.shadowColor='transparent'
  for(const side of [-1,1])round(c,side<0?-24:4,10,20,6,2,'#25211e','#806d52',.7)
  const wire='M-14 12 Q-10 9 -10 0 L-12 -25 C-12 -39 12 -39 12 -25 L10 0 Q10 10 14 12'
  path(c,wire,null,'#543921',4)
  path(c,wire,null,'#ebce94',2.6)
  path(c,wire,null,'#fff6cd',.7)
  c.restore()
}

// 笔的局部原点就是笔尖，滑动、圈线和归位可以共用一套轨迹。
function pen(c,x,y,angle,scale){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(scale,scale)
  c.shadowColor='#38190779'
  c.shadowOffsetX=3
  c.shadowOffsetY=4
  c.shadowBlur=4
  const gold=wash(c,-9,0,9,0,'#8a5322','#f7df96','#bd863e','#fff2b9','#83501c')
  const black=wash(c,-9,0,9,0,'#100e0e','#423932','#181716','#080708','#383026')
  round(c,-8,-179,16,136,7,black,'#18100c')
  path(c,'M-7 -45 L-6 -25 L-8 -22 L8 -22 L6 -25 L7 -45Z',black,'#15100c')
  path(c,'M0 0 Q-3 -10 -7 -14 L-5 -23 H5 L7 -14 Q3 -9 0 0',gold,'#684225',.8)
  c.shadowColor='transparent'
  path(c,'M0 -1 L0 -15 M-4 -16 L0 -20 L4 -16',null,'#543420',.9)
  round(c,-1.3,-15,2.6,2.6,1.3,'#59391f')
  round(c,-1,-1.5,2,2,1,red)
  for(const k of [-175,-126,-122,-53,-48,-25])round(c,-8.3,k,16.6,k===-126?3:1.7,.8,gold)
  round(c,-5.8,-171,2.2,43,1,'#fff3eb49')
  round(c,-5.8,-118,1.8,61,1,'#fff7e637')
  path(c,'M0 -174 L5 -172 L4 -137 Q3 -131 0 -134 Z',gold,'#b48847',.6)
  round(c,1,-171,1,32,.5,'#fff3b7')
  c.restore()
}

function inkPoint(f){
  const a=-.29+f*6.81
  return [109+68*Math.cos(a)+1.4*Math.sin(3*a),362+19*Math.sin(a)-3.5*Math.cos(a)]
}

function circle(c,f){
  const progress=clamp(f/.7)
  c.beginPath()
  c.moveTo(...inkPoint(0))
  for(let i=1;i<=Math.ceil(84*progress);i++)c.lineTo(...inkPoint(Math.min(i/84,progress)))
  line(c,red,2.1)
  if(f<=.7)return inkPoint(progress)
  const u=clamp((f-.7)/.3)
  const tip=[82+77*u,375-3*u+Math.sin(5*u)]
  c.beginPath()
  c.moveTo(82,375)
  c.quadraticCurveTo(82+30*u,375+2*u,...tip)
  line(c,red,2.6)
  return tip
}

function trace(c,points){
  c.save()
  c.beginPath()
  c.rect(29,167,332,422)
  c.clip()
  c.beginPath()
  c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  line(c,'#b1231cce',2.4)
  c.restore()
}

export function drawContract(c,age,annotated,gesture,markAge=1){
  const opened=1-(1-clamp(age/.32))**3
  const mark=annotated?clamp(markAge/.56):0
  const points=gesture?.points
  const action=contractAction(gesture)
  c.save()
  c.lineCap='round'
  c.lineJoin='round'
  const shade=c.createRadialGradient(198,305,70,195,365,455)
  shade.addColorStop(0,'#1d0f08a3')
  shade.addColorStop(1,'#180903ec')
  c.fillStyle=shade
  c.globalAlpha=.56+.44*opened
  c.fillRect(0,0,390,780)
  c.translate(195,375+42*(1-opened))
  c.rotate(-.058*(1-opened))
  c.scale(.92+.08*opened,.78+.22*opened)
  c.translate(-195,-375)
  paper(c,opened)
  txt(c,'August 2016',329,185,12,'#8b6d50',500,'right')
  c.font='bold 25px Georgia,serif'
  c.fillStyle=ink
  c.textBaseline='middle'
  c.textAlign='center'
  c.fillText('Partnership Agreement',195,216,276)
  c.fillStyle='#7e6043'
  c.fillRect(53,239,272,1.6)
  c.fillRect(53,243,272,.65)
  txt(c,'Clause 6  ·  Equity',54,272,15,rust,700,'left')
  txt(c,'Ming holds the shares.',54,308,16,ink,500,'left')
  txt(c,'Your stake and transfer date',54,335,16,ink,500,'left')
  if(annotated||action==='annotate'){
    round(c,50,349,118,25,2,annotated?'#f9d48796':'#ffdb8580')
  }
  txt(c,'will be agreed later.',54,362,16,ink,700,'left',112)
  const tip=annotated?circle(c,mark):null
  if(annotated){
    c.save()
    c.translate(189,363)
    c.rotate(-.055)
    c.globalAlpha*=clamp((mark-.48)*3)
    path(c,'M-4 0 H-16 M-12 -4 L-17 0 L-12 4',null,red,1.7)
    c.font='bold 15px Georgia,serif'
    c.fillStyle=red
    c.fillText('Add price and date',3,0,127)
    c.restore()
  }
  // 批注只记疑点。是否补签，要回到原有选项再决定。
  for(let i=0;i<3;i++){
    c.fillStyle='#a26a4329'
    c.fillRect(53,428+24*i,277,.8)
  }
  reading(c,annotated?'“Later” sets no deadline. Should I put the buyback price and transfer date in writing?':
    'I signed. The shares never came. Find the words that let him stall.',54,415,273,15,24,rust)
  const pressed=action==='back'&&hit(...points[0],53,513,284,51)
  round(c,53,515,284,51,8,'#482518')
  round(c,53,pressed?515:513,284,51,8,wash(c,0,513,0,564,'#874831','#632f21'),'#4f2718')
  round(c,57,pressed?519:517,276,43,6,null,'#f1cf9552')
  txt(c,'Back to talks',195,pressed?541:539,17,'#fff7e8',700)
  if(!annotated&&points?.length&&action!=='back'){
    const [x,y]=points[points.length-1]
    trace(c,points)
    pen(c,x,y,.76,.86)
  }else if(annotated&&markAge<.81){
    const leave=clamp((markAge-.56)/.25)
    const p=leave*leave*(3-2*leave)
    pen(c,tip[0]+(315-tip[0])*p,tip[1]+(383-tip[1])*p-24*Math.sin(Math.PI*p),.73-.45*p,.86+.14*p)
  }else pen(c,315,383,.28,1)
  txt(c,annotated?'Risk marked. Decide whether to amend it.':'Tap, underline or circle the risky words',195,637,14,'#ffe8c3',600)
  c.restore()
}
