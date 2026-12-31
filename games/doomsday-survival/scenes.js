import {caravan,disturbance} from './company.js'
import atlas from './scenes.webp'
import { city, traveller } from './city.js'
import { panel } from './journey.js'
import { brush } from './art.js'

export const moments=[
  'Dawn   05:10   •   Old town', 'Snow   22:40   •   Station', 'Noon   12:02   •   Gas station',
  'Dusk   18:20   •   Crossing', 'Storm   16:32   •   River', 'Night   23:15   •   Subway',
  'Dusk   19:02   •   Shelter', 'Night   02:16   •   Radio tower', 'Dawn   06:00   •   Dock 3',
]

// 九幅横向插画共用一张纹理，按实际宽高裁切，防止采样到相邻格。
export function createScenes() {
  let image
  const ready=new Promise(resolve=>{
    if(typeof Image==='undefined'){resolve();return}
    const resource=new Image()
    resource.onload=()=>{image=resource;resolve()}
    resource.onerror=()=>resolve()
    resource.src=atlas
  })
  function still(c,index,x,y,w,h,focus){
    if(!image){
      c.save()
      c.translate(x,y)
      c.scale(w/390,h/229)
      city(c,0,[1,2,2,3,4,4,5,6,7][index],false,index===1)
      c.restore()
      return false
    }
    const width=(image.naturalWidth||image.width)/3
    const height=(image.naturalHeight||image.height)/3
    const scale=Math.min(.96*width/w,.96*height/h)
    const cx=(index%3+.5)*width
    // 对不同景别单独取景，让塔顶信号灯、避难所的篝火与乘客都留在画面内。
    const anchor=focus??(h/w<.45 ? [.47,.57,.61,.39,.5,.49,.65,.24,.46]
      : [.5,.32,.63,.45,.48,.55,.71,.13,.01])[index]
    const top=(Math.floor(index/3)+.02)*height+anchor*(.96*height-h*scale)
    c.drawImage(image,cx-w*scale/2,top,w*scale,h*scale,x,y,w,h)
    return true
  }

  function landscape(c,t,s,dog,elapsed=0) {
    const intro=!s
    const idx=intro?0:panel(s)
    const height=intro?188:251
    if(!image){
      city(c,t,s?.day||0,dog,s?.weather==='cold')
      if(s){disturbance(c,t,s);caravan(c,t,s,elapsed)}
      return
    }
    still(c,idx,0,0,390,height,intro ? .26 : undefined)
    c.save()
    c.beginPath()
    c.rect(0,0,390,height)
    c.clip()
    const left=c.createLinearGradient(0,0,intro?294:215,0)
    left.addColorStop(0,'#06171df0')
    left.addColorStop(.56,intro?'#0a171ab8':'#0a171a7d')
    left.addColorStop(1,'#09161800')
    c.fillStyle=left
    c.fillRect(0,0,390,height)
    const edge=c.createLinearGradient(0,height-49,0,height)
    edge.addColorStop(0,'#10202500')
    edge.addColorStop(1,'#102025')
    c.fillStyle=edge
    c.fillRect(0,height-49,390,49)
    if(intro) {
      const {p}=brush(c)
      p('M183 188L224 178L246 180L271 171L302 168L325 173L390 165V188Z','#102025')
      traveller(c,291,172,1.04,t,dog)
    } else {
      disturbance(c,t,s)
      const marching=!!s.outcome||s.day===7
      if(marching)traveller(c,60,224,.74,t,dog,true)
      else traveller(c,32,180,.35,t,dog,true)
      caravan(c,t,s,elapsed)
    }
    weather(c,t,idx,height)
    c.restore()
  }
  return {ready,still,landscape}
}

function weather(c,t,index,height) {
  const {o,l}=brush(c)
  if(index===1) {
    for(let i=0;i<65;i++) {
      const x=(23+i*117+Math.sin(t+3*i)*14)%390
      const y=(i*71+t*(14+i%31))%height
      o(x,y,.7+i%3*.49,.7+i%3*.49,'#fff9e5b0')
    }
  } else if(index===4 || index===5) {
    const tunnel=index===5
    c.strokeStyle=tunnel?'#c3f2eb7a':'#ccdfe375'
    c.lineWidth=.85
    c.beginPath()
    for(let i=0;i<(tunnel?12:125);i++){
      const x=(i*73+491-(t*(tunnel?0:90))%459)%426
      const y=(i*277+t*(tunnel?129:350))%height
      c.moveTo(x,y)
      c.lineTo(x+(tunnel?0:-4),y+10+i%7)
    }
    c.stroke()
    for(let i=0;i<8;i++){
      const v=(i*.57+t*.92)%1
      o(100+i*37,195+(i*23)%31,1+v*14,1+v*2,null,'rgba(198,242,228,'+(.4-v*.4)+')',1)
    }
    if(!tunnel && Math.cos(t*1.1)>.993){
      c.fillStyle='#c6eaff25'
      c.fillRect(0,0,390,height)
    }
  } else if(index===6){
    const pulse=.55+.35*Math.sin(t*8)*Math.cos(t*4)
    const fire=c.createRadialGradient(319,200,0,319,200,64)
    fire.addColorStop(0,'rgba(255,208,97,'+pulse+')')
    fire.addColorStop(.55,'rgba(237,85,25,'+(pulse*.38)+')')
    fire.addColorStop(1,'rgba(237,85,25,0)')
    c.fillStyle=fire
    c.fillRect(250,133,140,102)
    for(let i=0;i<21;i++){
      const v=(i*.63+t*(.24+.035*(i%6)))%1
      const x=310+(i*61)%18+Math.sin(t*3+i)*6-v*v*25
      o(x,204-v*65,1,1.6,'rgba(255,200,93,'+(.9-v*.85)+')')
    }
  } else if(index===7){
    const intensity=Math.max(0,Math.cos(t*3))**5
    o(323,23,4,4,'rgba(255,191,139,'+intensity+')')
    o(323,23,8+intensity*11,8+intensity*11,null,'rgba(255,114,85,'+(intensity*.62)+')',1.2)
    const glow=c.createLinearGradient(0,158,0,242)
    glow.addColorStop(0,'#15152a00')
    glow.addColorStop(1,'#04121fd9')
    c.fillStyle=glow
    c.fillRect(0,158,390,84)
    c.beginPath()
    for(let i=0;i<=108;i++){
      const y=202+Math.sin(i*.4+3*t)*Math.sin(i*.75-2*t)*Math.sin(i/108*Math.PI)*13
      if(i===0)c.moveTo(130,y)
      else c.lineTo(130+i*2,y)
    }
    c.strokeStyle='#ffce79bd'
    c.lineWidth=1.3
    c.stroke()
    for(let i=0;i<18;i++){
      o(43+i*53%340,11+i*71%74,1,1,'rgba(252,236,215,'+(.5+.42*Math.sin(t*3+i))+')')
    }
  } else if(index===8){
    for(let i=0;i<5;i++){
      c.save()
      c.translate(165+((i*27+t*11)%242),43+13*Math.cos(t+i)+i*6)
      c.rotate(.3*Math.sin(t+i))
      c.scale(1,.5+.45*Math.sin(t*3+i))
      l('M-6 -3Q-3 -4 0 0Q3 -4 6 -3','#342b2a',1.5)
      c.restore()
    }
    c.save()
    c.translate(345,55)
    c.rotate(.09-.24*Math.cos(t*.84))
    const beam=c.createLinearGradient(-224,0,-4,0)
    beam.addColorStop(0,'#ffe5a100')
    beam.addColorStop(1,'#fff3b982')
    c.fillStyle=beam
    c.beginPath()
    c.moveTo(-2,-2)
    c.lineTo(-224,-26)
    c.lineTo(-224,25)
    c.lineTo(-2,2)
    c.fill()
    c.restore()
    c.fillStyle='#ffebb593'
    for(let i=0;i<14;i++){
      c.fillRect(162+(i*47+t*8)%115,209+i*11%16,4+Math.cos(t*3+i)*3,.85)
    }
  } else {
    for(let i=0;i<32;i++){
      const v=(i*.37+t*(.05+.006*(i%4)))%1
      o(90+(i*57)%300+Math.cos(t+i)*10,height*(1-v),.7+(i%3)*.35,.75,'rgba(255,201,126,'+(.76*Math.sin(Math.PI*v))+')')
    }
  }
}
