import {round,txt} from '../../shared/paint.js'

const clamp=x=>Math.max(0,Math.min(1,x))
const tau=Math.PI*2

// 两种动作都看起点和松手位置，滑回原处不会误选，也可以继续点下方选项。
function motion(gesture){
  const p=gesture?.points
  if(!p?.length)return null
  const [x,y]=p[0],last=p[p.length-1]
  const phone=x>=4&&x<=131&&y>=166&&y<=355
  const food=((x-232)/107)**2+((y-322)/48)**2<=1&&y<=355
  const label=x>=150&&x<=314&&y>=236&&y<=286
  if(!phone&&!food&&!label)return null
  const dx=last[0]-x,dy=last[1]-y
  const distance=phone?-dy:dy
  const straight=Math.abs(dx)<=Math.max(21,distance*1.12)
  const progress=straight?clamp(distance/(phone?40:30)):0
  return {phone,progress,tip:Math.hypot(dx,dy)<16||straight&&distance>0}
}

export function supperAction(gesture){
  const drag=motion(gesture)
  if(!drag)return null
  if(drag.progress===1)return drag.phone?1:0
  return drag.tip?'hint':null
}

function glow(c,x,y,r,color){
  const light=c.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color)
  light.addColorStop(1,'rgba(255,196,129,0)')
  c.fillStyle=light
  c.fillRect(x-r,y-r,r*2,r*2)
}

function streak(c,x1,y1,x2,y2,color,w){
  c.beginPath()
  c.moveTo(x1,y1)
  c.lineTo(x2,y2)
  c.strokeStyle=color
  c.lineWidth=w
  c.stroke()
}

function firework(c,x,y,phase,radius){
  if(phase>1.5)return
  c.save()
  const opacity=c.globalAlpha
  const u=phase/1.5
  const radiusNow=radius*(1-Math.pow(1-u,3))
  const flash=Math.max(0,1-u*4)
  glow(c,x,y,radius*1.45,'rgba(255,190,125,'+(.11*(1-u)+.65*flash)+')')
  for(let i=0;i<21;i++){
    const a=i*tau/21+.075*Math.sin(i*65)
    const r=radiusNow*(.84+.16*Math.cos(9*i))
    const dx=r*Math.cos(a),dy=r*Math.sin(a)
    const fall=9*u*u
    const tail=.7+.28*u
    c.globalAlpha=opacity*(1-u*u)*(.58+.32*Math.sin(17*i+10*phase)**2)
    streak(c,x+dx*tail,y+dy*tail+fall*.8,x+dx,y+dy+fall,
      i%4?'#ffed9a':'#ffb68e',i%3 ? .8 : 1.05)
    c.fillStyle='#fffbe0'
    c.fillRect(x+dx-.6,y+dy+fall-.6,1.3,1.3)
  }
  c.restore()
}

function windowLight(c,t,age){
  // 两扇窗的可见部分，避开中间的窗框、花瓶和右侧家人。
  c.save()
  c.beginPath()
  c.moveTo(264,55)
  c.lineTo(316,55)
  c.lineTo(316,134)
  c.quadraticCurveTo(293,128,281,153)
  c.lineTo(264,168)
  c.closePath()
  c.moveTo(335,55)
  c.lineTo(390,55)
  c.lineTo(390,89)
  c.quadraticCurveTo(358,92,335,131)
  c.closePath()
  c.clip()
  firework(c,288,80,(age+.04)%8.8,24)
  firework(c,358,69,(age+5.2)%8.8,16)
  for(let i=0;i<34;i++){
    const depth=(i*7%13)/13
    const x=261+(i*83)%128+5*Math.sin(t*.85+i*7)
    const y=44+(i*41+t*(10+depth*13))%121
    c.fillStyle='rgba(252,248,239,'+(.35+.48*depth)+')'
    c.beginPath()
    c.arc(x,y,.5+.88*depth,0,tau)
    c.fill()
  }
  c.restore()
}

// 每缕水汽在上升中逐渐变宽、变透明。起点分别对应盘中的几枚饺子。
function steam(c,t,age){
  c.save()
  const opacity=c.globalAlpha
  const cooling=.30+.70*Math.exp(-age/24)
  const spots=[[173,305],[196,291],[222,299],[248,288],[276,296],[299,310]]
  for(let i=0;i<spots.length;i++){
    const [x,y]=spots[i]
    const u=(t/(3.6+.08*i)+i*.37)%1
    const life=Math.sin(Math.PI*u)**.7*cooling
    const rise=113+12*Math.cos(3*i)
    const turns=t*1.33+i*8.7
    const x0=x+11*Math.sin(u*4+turns*.58)*u
    const y0=y-u*rise
    c.save()
    c.translate(x0,y0)
    glow(c,0,-16,26,'rgba(255,246,224,'+.12*life+')')
    const fade=c.createLinearGradient(0,17,0,-49)
    fade.addColorStop(0,'#fff8d900')
    fade.addColorStop(.36,'#fff9ec')
    fade.addColorStop(1,'#fff8e600')
    c.strokeStyle=fade
    c.beginPath()
    c.moveTo(0,16)
    c.bezierCurveTo(-6*Math.sin(turns),-4,13*Math.cos(turns),-6,8*Math.cos(turns),-17)
    c.bezierCurveTo(3*Math.sin(turns),-29,-13*Math.cos(turns),-27,7*Math.sin(turns),-49)
    for(let j=0;j<3;j++){
      c.lineWidth=(1.65+j*j*1.6)*(1+u*.82)
      c.globalAlpha=opacity*life*(j===0 ? .31 : j===1 ? .2 : .115)
      c.stroke()
    }
    c.restore()
  }
  c.restore()
}

function chevron(c,x,y,dir,color,w){
  c.beginPath()
  c.moveTo(x-w,y)
  c.lineTo(x,y+dir*w*.61)
  c.lineTo(x+w,y)
  c.strokeStyle=color
  c.lineWidth=1.9
  c.stroke()
}

function phone(c,t,age,drag,hint){
  const progress=drag?.phone?drag.progress:0
  const enter=1-clamp(age/.35)
  const buzz=age%8
  const shake=buzz<.69?1.35*Math.sin(68*buzz)*(1-buzz/.69):0
  c.save()
  c.translate(68+shake,261+5*enter**2-progress*9)
  c.rotate(-.055+.028*progress+shake*.004)
  const rim=c.createLinearGradient(-56,-90,60,88)
  for(const [at,color] of [[0,'#f8efd7'],[.19,'#676361'],[.54,'#232426'],[.86,'#cdb4a3'],[1,'#fff7ed']])rim.addColorStop(at,color)
  c.shadowColor='#32140599'
  c.shadowBlur=11
  c.shadowOffsetY=5
  round(c,-57,-89,114,178,16,rim,'#251e1b',1)
  c.shadowBlur=c.shadowOffsetY=0
  c.shadowColor='transparent'
  round(c,-55,-87,110,174,14,'#111116','#2b292d')
  round(c,-58,-50,2,16,1,'#847a6e')
  round(c,-58,-30,2,16,1,'#afa391')
  round(c,56,-44,2,22,1,'#817669')
  c.save()
  const screen=c.createLinearGradient(-23,-82,46,70)
  screen.addColorStop(0,'#172635')
  screen.addColorStop(.57,'#264652')
  screen.addColorStop(1,'#102333')
  round(c,-52,-84,104,168,12,screen)
  c.clip()
  glow(c,-40,38,60,'#5d9aa68c')
  glow(c,41,-30,55,'#e6b87e70')
  round(c,-19,-88,38,11,5,'#121115')
  round(c,-9,-82,12,2,1,'#343537')
  round(c,8,-83,4,4,2,'#1c283a')
  for(let i=0;i<4;i++)round(c,-40+3*i,-71-i*1.5,2,2+i*1.5,.6,'#f2f4f1')
  round(c,26,-76,12,6,1.7,null,'#fafafa',.8)
  round(c,27.5,-74.5,8,3,1,'#fff')
  round(c,39,-74.5,1.5,3,.7,'#fff')
  txt(c,'19:06',0,-53,19,'#fffaf0',500)
  c.save()
  c.translate(0,-7*progress+7*enter)
  round(c,-48,-35,96,66,9,'#f7f6f1f5','#ffffffd6',.75)
  round(c,-41,-28,14,14,4,'#307776')
  round(c,-38,-24.6,8,6,2,'#f2fffc')
  c.fillStyle='#f2fffc'
  c.beginPath();c.moveTo(-36,-20);c.lineTo(-36,-17);c.lineTo(-33,-20);c.fill()
  txt(c,'Client',-23,-20,11,'#24474a',800,'left')
  txt(c,'Now',41,-20,10,'#6b7373',500,'right')
  txt(c,'Due tonight.',-41,0,12,'#132e33',700,'left')
  txt(c,'One more edit?',-41,17,12,'#132e33',700,'left')
  c.restore()
  if(progress>0)round(c,-49,33,98,40,8,progress===1?'#f0d19c':'#30586e')
  const color=progress===1?'#33251d':'#f9fbf6'
  const y=46-3*Math.sin(t*3.8)-hint*3
  chevron(c,0,y,-1,color,6)
  txt(c,progress===1?'Release for work':hint?'Swipe phone up':'Up for work',0,61,13,color,800)
  round(c,-16,78,32,2.8,1.4,'#fafafaec')
  c.restore()
  c.restore()
}

function plate(c,t,drag,hint){
  const held=drag&&!drag.phone
  const progress=held?drag.progress:0
  c.save()
  const pulse=(1+Math.sin(t*3.8))*.5
  if(held||hint>0){
    c.save()
    if(!held)c.globalAlpha*=hint
    glow(c,233,311,100,'#ffce7552')
    c.strokeStyle='#ffefb0'
    c.lineWidth=2.2
    c.beginPath()
    c.ellipse(232,323,99,42,0,Math.PI*1.04,Math.PI*1.96)
    c.stroke()
    c.restore()
  }
  const active=progress===1
  const y=257+progress*12
  round(c,161,y-15,142,30,15,active?'#ffe7ad':'#422416d9',active?'#fff7cf':'#ffe5ae96',1)
  const color=active?'#542f1c':'#fff2cf'
  txt(c,active?'Release for dinner':hint?'Pull plate down':'Down for dinner',232,y+.5,14,color,700)
  const offset=progress*14+3*pulse+hint*4
  c.shadowColor='#633215'
  c.shadowBlur=2.4
  chevron(c,232,276+offset,1,'#fff7d5',7)
  chevron(c,232,283+offset,1,'#ffe5ad',7)
  c.restore()
}

export function drawSupper(c,t,age,gesture,tipAge=Infinity){
  const drag=motion(gesture)
  const hint=clamp((1.65-tipAge)*4)
  c.save()
  c.lineJoin='round'
  c.lineCap='round'
  c.beginPath()
  c.rect(0,55,390,300)
  c.clip()
  windowLight(c,t,age)
  steam(c,t,age)
  phone(c,t,age,drag,hint)
  plate(c,t,drag,hint)
  c.restore()
}

export function supperMemory(c,faces,index,t,age){
  c.save()
  c.translate(-68,55)
  c.scale(527/390,527/390)
  faces.draw(c,index,0)
  if(index===2){
    c.save();c.translate(0,27);steam(c,t,age);c.restore()
    glow(c,128,267,107,'#ffc34e18')
  }else{
    c.save();c.translate(17,-4);windowLight(c,t,age);c.restore()
    c.save();c.translate(-11,36);steam(c,t,age+25);c.restore()
  }
  c.restore()
}
