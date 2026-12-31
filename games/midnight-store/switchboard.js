import {round,txt,button,hit} from '../../shared/paint.js'
import {reading,fade} from '../../shared/scene.js'
import {cases,rooms} from './anomalies.js'
import {wings} from './annex.js'

const bg='#081820',ink='#07171d',ice='#8defdd',gold='#ffd18f',red='#ff9889',white='#f3f7ef',grey='#a1b9c0'
const tau=2*Math.PI
const clamp=p=>Math.min(1,Math.max(0,p))
const ease=p=>1-(1-clamp(p))**3
const slot=i=>[20+i%2*179,115+Math.floor(i/2)*167,171,155]
const back=[242,15,85,42],help=[220,668,150,51],answer=[20,655,350,65]
const left=[20,655,162,61],right=[193,655,177,61]

function lamp(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function tone(c,x,y,width,t,color){
  const n=31
  for(let i=0;i<n;i++){
    const a=Math.sin(t*6.1-i*.57),b=Math.cos(t*10+i*1.51)
    const h=2+Math.abs(a*b)*Math.sin(Math.PI*i/n)*13
    round(c,x+width*i/n,y-h,2.6,h*2,1.3,color)
  }
}

function phone(c,t,picked){
  const lift=ease(picked/.63),ring=lift?0:Math.sin(t*44)*Math.max(0,Math.sin(t*5))
  c.save()
  c.translate(221,396)
  c.rotate(-.063)
  c.lineCap='round'
  c.beginPath()
  c.moveTo(-68,14)
  c.bezierCurveTo(-135,41,-134,-27,-69-lift*36,-50-lift*70)
  c.lineWidth=5;c.strokeStyle='#050d12';c.stroke()
  for(let i=0;i<11;i++){
    c.beginPath();c.ellipse(-113+6*Math.cos(i*.52),14-i*(3.8+lift*3),7,4,-.18,0,tau)
    c.lineWidth=2.2;c.strokeStyle='#354447';c.stroke()
  }
  const base=c.createLinearGradient(0,-52,0,37)
  base.addColorStop(0,'#4f666a');base.addColorStop(.37,'#243437');base.addColorStop(.95,'#132025');base.addColorStop(1,'#060c13')
  c.shadowColor='#000b';c.shadowBlur=12;c.shadowOffsetY=6
  round(c,-80,-55,160,96,17,base,'#617c7d')
  c.shadowColor='transparent'
  round(c,-61,-37,122,43,5,'#041413','#57706c')
  txt(c,'Ext. 02',0,-16,20,ice,700)
  const col=lift?ice:Math.sin(t*6)>0?gold:'#68483a'
  lamp(c,-58,20,12,col+'8f')
  dot(c,-58,20,3.5,col)
  for(let i=0;i<6;i++)round(c,-41+i*17,15,13,8,2,i<4?'#60736e':'#bb8754')
  c.translate(-44*lift+ring*3,-61-90*lift)
  c.rotate(ring*.04-.37*lift)
  const wood=c.createLinearGradient(0,-22,0,23)
  wood.addColorStop(0,'#491a12');wood.addColorStop(.23,'#e38040')
  wood.addColorStop(.55,'#934727');wood.addColorStop(1,'#2b1715')
  c.shadowColor='#02090c9c';c.shadowBlur=7;c.shadowOffsetY=6
  round(c,-72,-14,144,26,12,wood,'#281616')
  round(c,-40,-9,80,2,1,'#ffc58a9b')
  for(const side of [-1,1]){
    const x=side*67
    round(c,x-24,-22,48,47,13,wood,'#301914',1.5)
    c.shadowColor='transparent'
    round(c,x-19,16,38,8,4,'#221616')
    round(c,x-15,-13,27,2,1,'#ffd08a99')
    for(let i=-2;i<=2;i++)round(c,x+6*i-1.5,0,3,10,1.5,'#511f17')
  }
  c.restore()
}

export function createSwitchboard(c,frame,sfx){
  let state='',full=false,channels=[],feeds=[],sequence=[],step=0,age=0,roundIndex=0
  let miss=-1,hint=false,joined=-1
  const current=()=>sequence[step]
  function puzzle(){
    feeds=channels.map(ids=>ids[roundIndex%ids.length])
    // 按留言找监控。每区仅从已经调查过的记录取一张，重玩时轮换。
    sequence=[0,1,2,3]
    let n=feeds.reduce((sum,id,i)=>sum+(id+1)*(i+7),roundIndex)
    for(let i=3;i>0;i--){
      const j=n%(i+1)
      ;[sequence[i],sequence[j]]=[sequence[j],sequence[i]]
      n=Math.floor(n/(i+1))
    }
    state='match';step=0;age=0;miss=joined=-1;hint=false
  }
  function open(mask){
    state=''
    if(!Number.isSafeInteger(mask)||mask<0||mask>=2**48)return false
    channels=wings.map((_,zone)=>Array.from({length:12},(_,i)=>12*zone+i)
      .filter(id=>Math.floor(mask/2**id)%2===1))
    if(channels.some(ids=>!ids.length))return false
    full=channels.every(ids=>ids.length===12)
    roundIndex=0
    puzzle()
    sfx('radio')
    return true
  }
  function close(){state=''}

  // 所有监控帧都在各自的画幅里绘制，避免异常绘制越过玻璃边框。
  function camera(room,id,x,y,w,h,t,zoom=false){
    c.save()
    round(c,x,y,w,h,zoom?8:3);c.clip()
    const z=zoom ? .81 : Math.max(w,h)/390
    const [u,v]=zoom?cases[id]:[195,195]
    const px=Math.max(w-390*z,Math.min(0,w/2-u*z))
    const py=Math.max(h-390*z,Math.min(0,h/2-v*z))
    c.translate(x+px,y+py)
    c.scale(z,z)
    c.beginPath();c.rect(0,0,390,390);c.clip()
    frame(room,id,t)
    c.restore()
    c.save()
    c.fillStyle='#83caca15'
    for(let i=0;i<h-1;i+=4)c.fillRect(x,y+i,w,1)
    c.fillStyle='#d2ffff17';c.fillRect(x,y+(t*43)%(h-6),w,5)
    c.restore()
  }

  function tile(zone,t){
    const id=feeds[zone],room=Math.floor(id/4)
    const [x,y,w,h]=slot(zone)
    const online=sequence.indexOf(zone)<step,wrong=zone===miss
    const color=online?ice:wrong?red:'#41606a'
    round(c,x,y,w,h,11,online?'#103732':'#102630',color,1.4)
    camera(room,id,x+4,y+4,w-8,107,t,true)
    if(online){
      round(c,x+4,y+4,w-8,107,8,'#04141794')
      tone(c,x+34,y+54,109,t+zone,ice)
      if(joined===zone&&age<.42){
        c.save();c.globalAlpha=1-age/.42
        round(c,x+4,y+4,w-8,107,8,'#89ffd474');c.restore()
      }
    }
    round(c,x+10,y+10,online?68:50,22,5,'#07171deb')
    txt(c,online?'Online':wings[zone],x+(online?44:35),y+21,13,online?ice:white,700)
    txt(c,cases[id][3],x+w/2,y+132,16,wrong?red:online?ice:white,700,'center',w-12)
  }

  function match(t){
    txt(c,'Match each message to a camera',20,86,20,white,800,'left',287)
    txt(c,step+' / 4',367,86,17,ice,700,'right')
    feeds.forEach((_,zone)=>tile(zone,t))
    const id=feeds[current()]
    round(c,20,456,350,182,13,'#102933','#2a4c56')
    txt(c,'Message  0'+(step+1),37,485,15,gold,700,'left')
    tone(c,204,485,145,t,ice)
    reading(c,'“'+cases[id][5]+'”',37,529,315,17,24,white,500,2)
    const tip=hint?rooms[Math.floor(id/4)]+' · '+cases[id][4]:miss>=0?'Wrong feed. Try another.':'Tap the matching feed to connect.'
    reading(c,tip,37,592,312,14,20,miss>=0&&!hint?red:hint?gold:grey)
    txt(c,'Connect all four to trace the call',20,693,15,grey,600,'left',188)
    button(c,hint?'Hide hint':'Hint',...help,'#203942',ice,15)
    txt(c,'Footage from your patrol files',195,751,13,grey)
  }

  function connect(t){
    const answered=state==='call'
    camera(7,-1,0,72,390,390,t)
    for(let i=0;i<4;i++){
      const id=feeds[i],x=79+141*(i%2),y=105+122*Math.floor(i/2)
      if(!answered&&age<i*.1)continue
      if(answered&&age>1.5&&i===1){
        round(c,x,y,107,80,4,'#071716')
        txt(c,'Caller',x+53,y+24,13,grey,600)
        txt(c,'10 years ago',x+53,y+51,17,gold,700,'center',98)
      }else camera(Math.floor(id/4),id,x,y,107,80,t,true)
      lamp(c,x+51,y+40,84,ice+'14')
    }
    fade(c,365,96,[[0,'#08182000'],[1,bg]])
    phone(c,t,answered?age:0)
    if(!answered){
      txt(c,'Connected    /    Ext. 02',21,484,15,ice,700,'left')
      txt(c,'But I\'m the only one here.',20,528,23,white,800,'left')
      reading(c,'Four screens light up. The ringing stops in my ear. In the control room, it goes on.',21,575,343,17,25,white)
      button(c,'Answer Ext. 02',...answer,ice,ink,17)
      return
    }
    txt(c,'Ext. 02    /    On air',21,484,15,ice,700,'left')
    tone(c,226,484,139,t,gold)
    if(age<1.5){
      txt(c,'“Hello… can you hear me?”',20,530,23,white,800,'left')
      txt(c,'I hear that voice every day.',21,577,16,grey,500,'left')
      button(c,'Hear the message  ›',...answer,'#1d363e',ice,16)
      return
    }
    txt(c,'Me, ten years ago',20,530,24,white,800,'left')
    reading(c,'“I left you the tapes before I clocked out.” Two nights a decade apart. No wonder he knew which screen I was watching.',21,570,345,16,24,white)
    button(c,'Listen again',...left,'#203942',ice,16)
    button(c,full?'Last tape  ›':'Reconnect',...right,ice,ink,16)
    txt(c,full?'All 48 filed. A parcel glows on the shelf.':'Find all 48 clues for the last tape',195,751,13,grey)
  }

  function epilogue(t){
    if(age<2.6){
      camera(11,45,0,72,390,390,t)
      const join=ease((age-.4)/1.54)
      c.save()
      c.translate(201,273)
      for(const d of [-1,1]){
        c.save();c.scale(d,1)
        c.beginPath()
        c.moveTo(40,5)
        c.quadraticCurveTo(26,6+(1-join)*11,21*(1-join),3+(1-join)*20)
        c.lineWidth=4;c.strokeStyle='#8c643b';c.stroke()
        c.lineWidth=1.6;c.strokeStyle='#f7d898';c.stroke()
        c.restore()
      }
      if(join>.97){
        lamp(c,0,0,46,gold+'8c')
        for(const d of [-1,1]){
          c.beginPath()
          c.moveTo(0,3);c.bezierCurveTo(16*d,-11,21*d,9,0,3)
          c.quadraticCurveTo(10*d,8,d*11,15)
          c.lineWidth=2;c.strokeStyle='#f7d898';c.stroke()
        }
        round(c,-4,0,8,7,3,'#8f663c',gold)
      }
      c.restore()
    }else{
      camera(7,age<4.2?29:-1,0,72,390,390,t)
      if(age<4.5){
        const q=1-clamp((age-4.12)/.32)
        c.save();c.globalAlpha=q
        lamp(c,271,143,94,'#9dead53a')
        c.restore()
      }else{
        c.save()
        c.globalAlpha=ease((age-4.5)/.35)
        txt(c,'Your shift now.',271,146,16,ice,700)
        c.restore()
      }
    }
    fade(c,381,81,[[0,'#08182000'],[1,bg]])
    txt(c,'Finale    /    48 clues',20,484,15,gold,700,'left')
    txt(c,'Off the clock',20,529,25,white,800,'left')
    reading(c,'I tie the broken cord back on the parcel. Silence. My younger self fades from the screen with one last goodbye.',20,568,346,16,24,white)
    button(c,'Replay finale',...left,'#203942',ice,16)
    button(c,'Reconnect',...right,ice,ink,16)
  }

  function draw(t,wall=0){
    if(!state)return
    const before=age
    age+=wall
    if(state==='epilogue'&&before<2.6&&age>=2.6)sfx('camera')
    if(state==='call'&&before<1.5&&age>=1.5)sfx('heartbeat')
    c.save()
    c.fillStyle=bg;c.fillRect(0,0,390,780)
    txt(c,'Patrol  /  Ext. 02',20,36,19,white,800,'left')
    button(c,'Back',...back,'#1c363c',ice,14)
    if(state==='match')match(t)
    else if(state==='epilogue')epilogue(t)
    else connect(t)
    c.restore()
  }

  function tap(x,y){
    if(!state)return
    if(hit(x,y,233,8,99,56)){close();sfx('paper');return}
    if(state==='match'){
      if(hit(x,y,...help)){hint=!hint;sfx('tick');return}
      const zone=feeds.findIndex((_,i)=>hit(x,y,...slot(i)))
      if(zone<0||sequence.indexOf(zone)<step)return
      if(zone!==current()){miss=zone;sfx('lock');return}
      joined=zone;miss=-1;hint=false;age=0
      step++
      if(step===4){state='ring';sfx('ring')}
      else sfx('radio')
      return
    }
    if(state==='ring'){
      if(hit(x,y,...answer)||hit(x,y,129,302,184,146)){
        state='call';age=0;sfx('radio')
      }
      return
    }
    if(state==='call'&&age<1.5){
      if(hit(x,y,...answer)){age=1.5;sfx('heartbeat')}
      return
    }
    if(hit(x,y,...left)){age=0;sfx(state==='call'?'radio':'camera');return}
    if(hit(x,y,...right)){
      if(state==='call'&&full){state='epilogue';age=0;sfx('paper')}
      else {roundIndex++;puzzle();sfx('radio')}
    }
  }
  return {open,close,get active(){return !!state},draw,tap}
}
