import {round,txt,hit} from '../../shared/paint.js'
import {dot,ink,path,shine} from './bakery.js'
import {paw,pet,heart} from './kitchen.js'
import {guideLabels as L} from './guide-labels.js'

const green='#166957',cherry='#ba4036',cream='#fffbeb',honey='#e78a27'
const book=[9,9,48,48],skip=[206,11,78,44]
const practiceButton=[66,501,258,50]
const controls=[
  ['prev',[39,576,103,54]],['next',[248,576,103,54]],['back',[70,661,250,58]]
]
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)

function hand(c,x,y,k){
  c.save()
  c.translate(x,y)
  c.scale(k,k)
  c.rotate(-.32)
  dot(c,0,0,12,'#fffbe6a8')
  dot(c,0,0,7,'#ffba3a')
  path(c,'M-5 28 V4 Q-5 -4 0 -4 Q5 -4 5 4 V17 Q9 11 14 18 Q20 14 24 21 Q31 19 32 27 V40 Q32 46 26 53 L25 58 H2 Q2 52 -4 49 L-18 34 Q-22 27 -15 25 Q-12 24 -5 28Z','#fffaf0','#744024',2.6)
  path(c,'M5 17 V23 M14 18 V24 M24 21 V26',null,'#c69967',1.6)
  round(c,-1,52,30,11,4,'#45b393','#754328',2.5)
  dot(c,22,57,2,'#ffe493')
  c.restore()
}
function swipe(c,t,y,r){
  const p=(t%2.25)/2.25
  const end=195+r*(ease(clamp((p-.09)/.66))*2-1)
  c.save()
  c.globalAlpha*=Math.min(1,(1-p)*6,p*14)
  c.setLineDash([6,7])
  path(c,'M'+(195-r)+' '+y+' H'+(195+r),null,'#fffbe4',3.1)
  c.setLineDash([])
  if(end>195-r){
    for(const [color,size] of [['#fffbe5',7],[green,3.3]]){
      c.beginPath()
      c.moveTo(195-r,y)
      c.lineTo(end,y)
      c.strokeStyle=color
      c.lineWidth=size
      c.stroke()
    }
  }
  dot(c,195-r,y,6,cream)
  dot(c,195-r,y,3.5,green)
  hand(c,end,y,r>120?.95:.80)
  c.restore()
}
function bubble(c,x,y,message,width,side,color){
  const half=width/2
  round(c,x-half,y-16,width,34,15,'#7a3e252d')
  round(c,x-half,y-18,width,33,15,cream,color,1.7)
  path(c,'M'+(x-7*side)+' '+(y-17)+' l'+(11*side)+' -9 l'+(4*side)+' 9',cream,color,1.7)
  txt(c,message,x,y-1,15,color,800,'center',width-12)
}
function goldenButton(c,key,box,pressed,disabled){
  const [x,y,w,h]=box,primary=key==='back'||key==='practice'
  c.save()
  if(disabled)c.globalAlpha*=.43
  const edge=key==='practice'?'#a3362a':primary?'#0d523e':'#9f5c32'
  round(c,x,y+4,w,h,16,edge)
  if(pressed)c.translate(0,3)
  round(c,x,y,w,h,16,key==='practice'?'#e85442':primary?'#158769':'#ffdd9e',edge,2)
  round(c,x+4,y+4,w-8,h-8,12,null,'#fffde695',1.7)
  txt(c,L[key],x+w/2,y+h/2,primary?20:17,primary?cream:ink,800,'center',w-12)
  c.restore()
}
function lantern(c,x,y,t){
  c.save()
  c.translate(x,y)
  c.rotate(.09*Math.sin(t*3+x))
  path(c,'M0 -24 V65',null,'#e7a94d',3)
  dot(c,0,19,27,'#f5523f',31)
  dot(c,0,19,17,'#ff8b38',31)
  dot(c,0,19,7,'#ffd264',31)
  for(const dy of [-15,46])round(c,-13,dy,26,8,4,'#ffdd87','#865236',1.6)
  path(c,'M-4 63 V80 M0 61 V83 M4 63 V80',null,'#ec6242',3)
  c.restore()
}
function cookie(c,t){
  c.save()
  c.translate(195,318)
  c.rotate(t*.23)
  for(let i=0;i<12;i++){
    c.rotate(Math.PI/6)
    dot(c,58,2,21,'#a95d32')
    dot(c,58,-2,20,'#f7ba61')
  }
  dot(c,0,-2,67,'#ffd28b')
  for(let i=0;i<14;i++){
    c.rotate(2.4)
    dot(c,Math.sqrt(i)*17,0,i%3===0?7:5,'#8b4b36',6)
  }
  c.restore()
  path(c,'M112 318 H278',null,cream,3)
}

function illustration(c,page,t,drawCake){
  const night=page===8
  round(c,43,211,304,210,24,night?'#463358':page%2?'#ffebc9':'#d4f0df')
  for(let i=0;i<6;i++){
    const side=i%2?1:-1
    shine(c,195+side*(104+i%3*13),250+Math.floor(i/2)*63,6+2*Math.sin(3*t+i),night?'#ffe598':'#fffefa')
  }
  if(page===1){
    for(let i=0;i<3;i++){
      const y=258+i*57
      round(c,63,y-22,264,44,16,'#fffaf0')
      txt(c,[L.pass,'≤ 3%','≤ 1%'][i],126,y,17,ink,800,'center',112)
      for(let j=0;j<3;j++){
        const lift=Math.max(0,Math.sin(t*3-j))*(j<=i?3:0)
        paw(c,215+38*j,y-lift,13,j<=i?honey:'#e5d3b9')
      }
    }
    return
  }
  if(page===4){cookie(c,t);return}
  if(page===5||page===7){
    const duel=page===5
    const first=Math.sin(t*2)>0
    c.save()
    c.translate(0,120)
    pet(c,'cat',120,t,duel&&first?1:0,.75,1.04,false)
    pet(c,'dog',270,t,duel&&!first?1:0,-.75,1.04,false)
    c.restore()
    if(duel)txt(c,'VS',195,309,19,cherry,900)
    else heart(c,195,290,12,'#e35749')
    for(let i=0;i<2;i++){
      const x=120+i*150
      round(c,x-44,364,88,34,14,duel&&first===!!i?'#865236':green)
      txt(c,(duel?['1','2']:['30%','70%'])[i],x,381,19,cream,900)
    }
    return
  }
  if(night){
    for(const i of [-1,1])lantern(c,195+95*i,266,t)
    dot(c,195,269,35,'#ffdb7a')
    dot(c,208,260,31,'#463358')
    round(c,135,323,120,55,16,'#ffdc88','#fff1ad',2)
    txt(c,1+Math.floor(t/1.5)%12+' / 12',195,351,22,ink,900)
    return
  }
  const y=316
  dot(c,195,y+5,94,'#99684d50')
  dot(c,195,y,94,green)
  dot(c,195,y,90,'#fffdf1')
  if(page===3){
    dot(c,195,y,76,'#c16b33')
    dot(c,195,y-4,74,'#f5b961')
    dot(c,195,y-4,65,'#ffdf94')
    for(const [x,dy] of [[-24,-39],[-35,28],[39,20]]){
      dot(c,195+x,y+dy,13,'#403763')
      dot(c,193+x,y-3+dy,10,'#655295')
      dot(c,191+x,y-6+dy,3,'#bca5df')
    }
    const a=-.1+Math.sin(t*2)*.19
    c.save();c.translate(195,y);c.rotate(a)
    path(c,'M-80 0 H80',null,green,4)
    c.restore()
    return
  }
  c.save()
  c.translate(195,y)
  c.scale(.61,.61)
  drawCake()
  c.restore()
  if(page===0)swipe(c,t,y,88)
  if(page===2){
    const second=(t%3)>1.4
    for(const [hue,w] of [[ink,6],[cream,4]]){
      path(c,'M115 295 H275',null,hue,w)
      if(second)path(c,'M195 295 V396',null,hue,w)
    }
    if(second)hand(c,195,353,.68)
    else hand(c,239,295,.73)
  }
  if(page===6){
    const dy=Math.sin(t*2.4)**3*61
    round(c,107,y+dy-3,176,6,3,cream)
    round(c,107,y+dy-1.6,176,3.2,2,Math.abs(dy)<9?green:cherry)
    if(Math.abs(dy)<9)hand(c,195,y,.85)
  }
}

export function createGuide({ctx:c,getBook,sfx,english=false,onPractice,stats}){
  let manual=false,page=0,press=null,active=null,age=0
  let demo=false
  const last=L.pages.length-1
  function clear(){
    demo=false
    active=null
    age=0
    press=null
  }
  function close(){
    clear()
    manual=false
  }
  function openManual(){
    clear()
    page=0
    manual=true
  }
  function replayIntro(){
    close()
    demo=true
    active='basic'
    stats?.guide('practice')
  }
  function turn(by){
    const target=Math.max(0,Math.min(last,page+by))
    if(target===page)return
    page=target
    sfx('tick')
  }
  function pointer(type,x,y,screen){
    if(type==='cancel'){
      const hadPress=!!press
      press=null
      return manual||hadPress
    }
    if(type==='down'){
      press=null
      let control
      if(manual&&!page&&hit(x,y,...practiceButton))control=['practice',practiceButton]
      else if(manual)control=controls.find(([,box])=>hit(x,y,...box))
      else if(screen==='home'&&hit(x,y,...book))control=['book',book]
      else if(!screen&&active&&hit(x,y,...skip))control=['skip',skip]
      if(!manual&&!control)return false
      press={x,y,key:control?.[0],box:control?.[1]}
      return true
    }
    if(!press)return manual
    const {x:x0,y:y0,key,box}=press
    const dx=x-x0,dy=y-y0
    if(type==='move'){
      if(Math.hypot(dx,dy)>17)press.key=null
      return true
    }
    if(type!=='up')return true
    press=null
    if(manual&&Math.abs(dx)>50&&Math.abs(dx)>1.4*Math.abs(dy)){
      turn(dx<0?1:-1)
    }else if(key&&hit(x,y,...box)&&Math.hypot(dx,dy)<=17){
      if(key==='prev'||key==='next')turn(key==='prev'?-1:1)
      else{
        sfx('tap')
        if(key==='book')openManual()
        else if(key==='practice')onPractice()
        else{
          if(key==='skip'&&active)stats?.guide(demo?'practice':active,true)
          close()
        }
      }
    }
    return true
  }
  function drawBook(){
    c.save()
    c.translate(33,press?.key==='book'?35:33)
    dot(c,0,2,19,'#68301fa8')
    dot(c,0,0,18,green)
    path(c,'M-12 -8 Q-6 -10 0 -6 Q6 -10 12 -8 V9 Q6 7 0 10 Q-6 7 -12 9Z','#ffe2a8','#62392b',1.7)
    path(c,'M-11 -9 Q-5 -10 0 -6 Q5 -10 11 -9 V6 Q5 5 0 8 Q-5 5 -11 6Z',cream)
    path(c,'M0 -6 V8 M-8 -4 L-3 -3 M-8 0 L-3 1',null,'#a4693a',1.35)
    path(c,'M4 -9 V2 L7 0 L9 1 V-9Z','#e65442')
    c.restore()
  }
  function drawManual(time,drawCake){
    const [title,...lines]=L.pages[page]
    round(c,17,79,356,669,30,'#75412470')
    round(c,17,71,356,670,30,'#fff8e4','#825030',2.5)
    c.save()
    c.setLineDash([4,5])
    round(c,24,79,342,652,24,null,'#d8ad7b',1.5)
    c.restore()
    for(const x of [57,333]){
      dot(c,x,102,9,ink)
      round(c,x-6,57,12,48,6,'#f9bd61','#8c4c28',2)
      round(c,x-3,61,3,36,2,'#ffe6a3')
    }
    txt(c,L.title,195,111,26,ink,900,'center',230)
    for(const i of [-1,1])paw(c,195+i*(english?113:82),111,11,honey)
    path(c,'M82 158 H58 L66 173 L58 187 H82 M308 158 H332 L324 173 L332 187 H308',cherry,ink,1.4)
    round(c,78,144,234,46,15,green,'#155340',2)
    txt(c,title,195,167,21,cream,900,'center',214)
    if(!page){
      c.save()
      c.translate(195,283)
      c.scale(.78,.78)
      c.translate(-195,-316)
      illustration(c,page,time,drawCake)
      c.restore()
      goldenButton(c,'practice',practiceButton,press?.key==='practice',false)
    }else illustration(c,page,time,drawCake)
    const step=!page?35:lines.length===4?31:38
    const middle=page?494:427
    lines.forEach((line,i)=>txt(c,line,195,middle+(i-(lines.length-1)/2)*step,english?16:17,i===0?green:ink,i===0?800:600,'center',311))
    txt(c,(page+1)+' / '+L.pages.length,195,603,18,ink,800,'center',88)
    for(const [key,box] of controls)goldenButton(c,key,box,press?.key===key,(key==='prev'&&!page)||(key==='next'&&page===last))
  }
  function draw(mode,dt,practice=false){
    if(active!==mode){
      if(active)stats?.guide(null)
      active=null
      // Replayed lessons are started explicitly and never read or write first-run flags.
      if(!mode||practice||getBook().knows(mode))return
      getBook().learn(mode)
      active=mode
      stats?.guide(mode)
      age=0
    }else if(active){
      const prev=age
      age+=Math.max(0,dt)
      if(mode==='basic'&&dt<.35){
        if(prev<.15&&age>=.15)sfx('cat-ask',.68)
        if(prev<1.02&&age>=1.02)sfx('dog-ask',.65)
      }
    }
    if(!active)return
    if(age>=4.6){
      stats?.guide(null)
      active=null
      return
    }
    c.save()
    c.globalAlpha*=clamp((4.6-age)/.35)
    round(c,211,press?.key==='skip'?20:17,68,32,16,'#4a3029df','#fff7d9',1.6)
    txt(c,L.skip,245,34,15,cream,800,'center',60)
    if(mode==='basic'){
      bubble(c,95,245,L.cat,158,1,'#93481e')
      if(age>.90)bubble(c,295,245,L.dog,163,-1,green)
      swipe(c,age+.18,420,145)
    }
    const y=574
    round(c,28,y-18,334,37,17,green,'#fff9df',2)
    txt(c,L.hints[mode],195,y,16,'white',800,'center',313)
    c.restore()
  }
  return {get manual(){return manual},get active(){return active},drawBook,drawManual,pointer,draw,close,clear,openManual,replayIntro}
}
