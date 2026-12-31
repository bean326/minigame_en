import {brush} from './art.js'

// 走路时左右腿反相，手臂反摆。获救者到齐前，后面的人从远处赶上。
function walker(c,x,y,size,t,coat,child,hat){
  const {o,b,l,p}=brush(c)
  const step=Math.sin(t*5),swing=step*5
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  const shadow='#101f24'
  o(0,0,10,2,'#0b1518af')
  for(const side of [-1,1]){
    c.save()
    const heel=Math.max(0,Math.cos(t*5)*side)
    c.translate(1,0)
    c.beginPath()
    c.moveTo(0,-13);c.lineTo(side*swing*.5+1.4,-8-heel)
    c.lineTo(side*swing,-2-heel*3);c.lineTo(side*swing+2,-2-heel*3)
    c.lineWidth=3.4;c.strokeStyle=side===1?shadow:'#274048';c.stroke()
    c.restore()
  }
  c.translate(0,-Math.abs(step)*1.3)
  p('M-5 -22Q-1 -26 3 -24L6 -11L-6 -10Z',coat,shadow,1.5)
  b(-8,-22,4.5,10,2,'#324446',shadow,1)
  c.save()
  c.translate(1,-21);c.rotate(step*.53)
  l('M0 0L1 6L3 8',shadow,3.6)
  c.restore()
  o(1,-28,child?5.5:4.5,5.2,'#b67852',shadow,1.4)
  p('M-4 -25Q-7 -32 0 -34Q6 -35 6 -29L2 -30L0 -27L-2 -25Z',shadow)
  if(hat)b(-5,-33,12,4,2,coat,shadow,1)
  l('M-4 -24L4 -23','#f9d290',1.6)
  c.restore()
}

export function caravan(c,t,s,elapsed){
  if(!s.rescued)return
  const moving=!!s.outcome||s.day===7
  const count=Math.min(moving?8:5,s.rescued)
  const joined=s.outcome?.people||0
  const colors=['#c55d3a','#3d8a84','#bf8d42','#636c9a','#7f4738','#807d56']
  for(let i=count-1;i>=0;i--){
    const child=i===0&&s.escort==='Mia'
    const hat=i===0&&(s.escort==='Chen'||s.guide==='Joe')
    const approach=i>=s.rescued-joined?Math.max(0,1-(elapsed-.08*i)*.75):0
    const x=(moving?113+24*i:58+17*i)+Math.min(1,approach)**2*120
    const y=moving?219-2.5*i:179-i*.8
    const size=(moving?1.36-i*.065:.78-i*.035)*(child ? .78 : 1)
    walker(c,x,y,size,t+i*2.6,hat?'#4f7693':colors[i%colors.length],child,hat)
  }
}

// 灾害按发生地绘制；解除危机后，短时的环境效果随之退去。
export function disturbance(c,t,s){
  const {o,l}=brush(c)
  const danger=s.crisis&&!s.crisis.solution?s.crisis.name:null
  if(s.day===4){
    const flood=c.createLinearGradient(0,139,0,224)
    flood.addColorStop(0,'#17656700')
    flood.addColorStop(1,'#125965d4')
    c.fillStyle=flood
    c.beginPath();c.moveTo(0,225)
    for(let i=0;i<=390;i+=6)c.lineTo(i,145+5*Math.sin(i*.08+t*4)+3*Math.cos(i*.23+t*5.4))
    c.lineTo(390,225);c.fill()
    for(let i=0;i<29;i++){
      const x=425-((i*39+t*(65+i*3))%460)
      const y=152+(i*31)%72+4*Math.sin(i+t*4)
      c.strokeStyle=i%3?'#c7efdd83':'#5a9d9a9c'
      c.lineWidth=1+i%3*.5
      c.beginPath();c.moveTo(x,y)
      c.quadraticCurveTo(x+4,y-4,x+12+i%8,y);c.stroke()
    }
  }
  if(s.day===3){
    for(let i=0;i<15;i++){
      const u=(t*(.32+i%3*.12)+i*.27)%1
      o(143+i*41%231+4*Math.sin(t+i),40+183*u,1+i%2,1.8,'rgba(60,36,22,'+Math.sin(u*3.14)*.65+')')
    }
  }
  if(danger==='Camp blackout'){
    c.fillStyle='rgba(0,12,25,'+(.38+.1*Math.sin(3*t))+')'
    c.fillRect(0,0,390,225)
  }
  if(danger==='Clinic shortage'){
    const pulse=.4+.6*Math.sin(t*2.5)**2
    const light=c.createRadialGradient(109,127,2,109,127,109)
    light.addColorStop(0,'rgba(255,79,40,'+pulse*.42+')')
    light.addColorStop(1,'#ff5b3200')
    c.fillStyle=light;c.fillRect(0,0,218,225)
  }
  if(danger==='Leaky tent'||danger==='Cold snap'){
    const freezing=danger==='Cold snap'
    for(let i=0;i<70;i++){
      const x=(390+i*37-t*(freezing?80:52)%390)%390,y=(i*63+t*(freezing?38:287))%228
      if(freezing)o(x,y,1.1,1.1,'#d3f7ffe3')
      else {c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+11);c.strokeStyle='#a5cae9aa';c.lineWidth=1;c.stroke()}
    }
  }
  if(danger==='Dense fog'){
    for(let i=0;i<7;i++){
      const x=((i*97+t*23)%690)-150,y=140+Math.sin(t*.76+i)*63
      const cloud=c.createRadialGradient(x,y,0,x,y,143)
      cloud.addColorStop(0,'#cfdeb94b');cloud.addColorStop(1,'#857f8800')
      c.fillStyle=cloud;c.fillRect(x-143,0,286,224)
    }
  }
  if(danger==='Loose ladder'){
    for(let i=0;i<12;i++){
      const f=(t*.94+i*.37)%1
      c.save()
      c.translate(313-52*f+(i%5)*7,31+170*f*f)
      c.rotate(f*5+i)
      l('M-1 -3L1 2',i%3?'#ff9b64':'#20303e',1.8)
      c.restore()
    }
  }
}
