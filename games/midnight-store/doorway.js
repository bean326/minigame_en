import {round,txt,hit} from '../../shared/paint.js'
import {palm} from './traces.js'
import {can} from './counter.js'

const mint='#8defdd',light='#f8fffa',night='#092027',gold='#ffd18f',rose='#ff8d82'
const tau=Math.PI*2
const sat=n=>Math.max(0,Math.min(1,n))
const ease=n=>1-(1-sat(n))**3
const smooth=n=>sat(n)**2*(3-2*sat(n))
const steel=['#253944','#93aeb3','#f1faf7','#6d898e','#293f4c']

// 滑栓独占两枚按钮间的触区。手指没离开玻璃前，动作只作预览。
export function doorReady(v,page,talk){
  return page==='door'&&v.rule!==2&&(!v.goods||v.goods.read)&&(!v.slip||talk)
}
export const handleAt=(x,y)=>hit(x,y,164,637,62,65)
export function boltPosition(g,x,y){
  if(Math.abs(y-g.y)>46||y<615||y>724||x<0||x>390)g.aborted=true
  const dx=x-g.x
  g.slide=g.aborted?0:Math.max(-1,Math.min(1,dx/105))
  g.choice=g.aborted||Math.abs(dx)<88?null:dx<0?'open':'lock'
  return g.choice
}

function gradient(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function disc(c,x,y,r,col,h=r){
  c.fillStyle=col
  c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()
}
function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function line(c,col,w,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function icon(c,x,y,color,open){
  c.save()
  c.translate(x,y)
  if(open){
    line(c,color,2,-7,8,-7,-9,4,-9,4,-4)
    line(c,color,2,-2,1,11,1,7,-3)
    line(c,color,2,11,1,7,5)
    line(c,color,2,-4,-6,1,-3,1,9,-4,6,-4,-6)
  }else{
    c.beginPath();c.arc(0,-3,5,Math.PI,tau);c.strokeStyle=color;c.lineWidth=2.4;c.stroke()
    round(c,-8,-3,16,13,2,color)
    disc(c,0,2,2,night)
    round(c,-1,3,2,4,1,night)
  }
  c.restore()
}
export function boltControls(c,t,drag){
  const g=drag?.kind==='door'?drag:null,dx=g?.slide||0
  const col=dx>0?gold:mint
  c.save()
  c.lineJoin='round';c.lineCap='round'
  round(c,20,637,350,65,14,'#050e15','#3e5966')
  if(!g){
    round(c,20,637,144,65,14,mint)
    icon(c,46,668,night,true)
    txt(c,'Let in',103,670,16,night,700)
    round(c,226,637,144,65,14,'#263743','#536975')
    icon(c,253,668,gold,false)
    txt(c,'Lock out',310,670,16,light,700)
  }else{
    const ready=g.choice
    round(c,41,665,308,9,4,'#273a43')
    round(c,Math.min(195,195+dx*105),665,Math.abs(dx*105)+1,9,4,col)
    for(const dir of [-1,1]){
      const x=195+dir*105
      round(c,x-24,644,48,51,10,'#152735',dir<0?mint:gold,1.7)
      icon(c,x,669,dir<0?mint:gold,dir<0)
    }
    if(ready)glow(c,195+105*Math.sign(dx),669,60,col+'85')
  }
  const x=195+dx*105
  round(c,x-24,642,48,56,10,gradient(c,x-24,0,x+24,0,['#264351','#567783','#344d5c']),'#aecccf',1.3)
  round(c,x-20,646,40,48,8,gradient(c,0,646,0,693,['#334753','#142a34','#253946']),'#09161a')
  for(const a of [-7,0,7])round(c,x+a-1.5,661,3,22,1.5,'#aec5c9')
  glow(c,x,652,12+Math.sin(t*3)*2,(g?col:mint)+'4d')
  round(c,x-9,651,18,3,1.5,g?col:mint)
  const tip=!g?'Drag the bolt or tap either side':g.aborted?'Canceled. Release to reset.':
    g.choice?'Release to '+(g.choice==='open'?'Open':'Lock')+'. Slide back to cancel.':'Left: open   ·   Right: lock'
  txt(c,tip,195,719,13,g?col:'#b3ccd3',600)
  c.restore()
}

function pane(c,x,dir,accent){
  c.save()
  c.translate(x,65)
  c.scale(dir,1)
  c.fillStyle=gradient(c,0,0,200,0,['#87cbea2b','#91b3c111','#092a3655'])
  c.fillRect(0,0,198,390)
  c.beginPath();c.moveTo(26,0);c.lineTo(64,0);c.lineTo(201,248);c.lineTo(201,291);c.closePath()
  c.fillStyle='#dcf7ff09';c.fill()
  round(c,0,-1,9,393,1,gradient(c,0,0,9,0,steel))
  round(c,1,5,2,381,1,accent+'83')
  for(const y of [205,271])round(c,8,y,21,7,2,gradient(c,0,y,0,y+7,steel))
  round(c,21,201,10,81,5,gradient(c,21,0,31,0,steel),'#0b1e23')
  c.restore()
}

function bolt(c,closed,ok){
  const color=ok?mint:rose
  c.save()
  c.translate(195,301)
  round(c,-66,-9,132,24,6,'#0007')
  round(c,-57,-7,114,15,4,'#12212d')
  round(c,-57,-6,54+58*closed,12,3,gradient(c,0,-7,0,7,steel))
  for(const side of [-1,1]){
    round(c,side*48-13,-16,26,32,3,gradient(c,0,-16,0,16,['#69868e','#283c45','#182832']),'#162328')
    for(const y of [-10,10])disc(c,side*48,y,2,'#a3b4b9')
  }
  const x=-28+closed*46
  round(c,x-16,-19,32,38,6,'#15242b','#b5c7c5')
  icon(c,x,0,color,false)
  glow(c,x,0,31,color+'52')
  c.restore()
}

export function moveDoor(c,g){
  const amount=g.slide||0
  if(!amount)return
  const x=amount>0?183-62*amount:121+62*-amount
  for(const dir of [-1,1])pane(c,195+x*dir,dir,amount>0?gold:mint)
  if(amount>0){
    const y=279
    round(c,186,y,18,52,6,'#12232e','#a4b9be')
    round(c,192,y+5,6,42*amount,3,gold)
  }else{
    glow(c,195,347,120,'#b6ffee3c')
  }
}

// 贴近门侧玻璃的敲击波纹，始终避开脸部和左下角夜巡入口。
export function arrival(c,v,age){
  if(age>1.24)return
  const x=[0,1,2,3,4,5,6].includes(v.id)?92:67
  const y=184+13*(v.id%4)
  c.save()
  for(const delay of [0,.155,.46]){
    const p=(age-delay)/.7
    if(p<0||p>=1)continue
    c.globalAlpha=(1-p)*.69
    c.strokeStyle='#cff8ff';c.lineWidth=1.6-p
    c.beginPath();c.ellipse(x,y,4+p*40,4+p*35,-.2,0,tau);c.stroke()
    glow(c,x,y,26,'#9fefff5e')
    for(let i=0;i<8;i++){
      const a=i*tau/8+.3,d=10+p*(31+8*Math.cos(i))
      disc(c,x+d*Math.cos(a),y+d*Math.sin(a)+23*p*p,1.3,'#c3fbee',2.7)
    }
  }
  c.restore()
}

export function guestAlpha(v,seconds){
  if(!v.decision)return 1
  const {action,ok}=v.decision
  if(action==='reply'||action==='silence')return 1-smooth((seconds-.24)/.85)
  if(action==='lock')return 1-smooth((seconds-.055)/.26)
  return 1-smooth((seconds-.1)/(ok ? .65 : .28))
}

function stub(c,age,v){
  const p=ease((age-.26)/.6)
  if(!p)return
  c.save()
  c.translate(258,410-127*p)
  c.rotate(-.12-.22*(1-p))
  c.shadowColor='#03172094'
  c.shadowBlur=9
  round(c,-62,-57,124,114,2,'#f8edd6')
  c.shadowBlur=0
  txt(c,v.goods?'Return slip':'Pickup stub',0,-35,15,'#584733',800)
  txt(c,v.goods?.label||v.slip.code,0,-10,16,'#342b23',650)
  for(let i=-7;i<=7;i++)round(c,i*7,6,3,1,0,'#c4ac86')
  for(let i=0;i<28;i++)round(c,-46+i*3.32,18,1+i%3*.45,15,0,'#3f3025')
  if(age>.78){
    c.translate(18,22);c.rotate(-.27)
    const k=1+.4*Math.max(0,1-(age-.78)*8)
    c.scale(k,k)
    round(c,-32,-15,64,30,3,'#f7e5cc','#b23e35',2)
    txt(c,v.goods?'Returned':'Received',0,0,15,'#ad382f',800)
  }
  c.restore()
}

function echo(c,age,ok,photo){
  c.save()
  c.globalAlpha=smooth(age/.32)
  if(ok&&age>.5){
    const p=ease((age-.5)/.84)
    c.save()
    c.translate(192+58*p,183+113*p)
    c.rotate(-.18-.66*(1-p))
    c.shadowColor='#0008';c.shadowBlur=8
    round(c,-51,-59,102,118,2,'#f1eee3')
    if(photo)round(c,-43,-50,86,84,1,'#d6d5cd')
    else {
      round(c,-51,-59,102,20,2,'#a13533')
      for(let i=0;i<5;i++)round(c,-40+i*19,-65,4,12,2,'#273b41')
      for(let i=0;i<4;i++)round(c,-38,-18+i*16,76,1,0,'#c0b7a8')
      if(p<.96){
        c.scale(1,Math.cos(p*Math.PI))
        round(c,-51,-40,102,98,1,'#fffdf2')
      }
    }
    c.restore()
  }
  for(let i=0;i<35;i++){
    const h=ok?1+Math.exp(-5*age)*(2+37*Math.abs(Math.sin(i*43))):4+36*Math.abs(Math.sin(i*32-age*9))
    round(c,92+i*6,281-h,3,2*h,1.5,ok?mint:rose)
  }
  c.restore()
}

export function respond(c,v,age,offset=0){
  const {action,ok}=v.decision
  const color=ok?mint:rose
  if(action==='silence'||action==='reply'){
    echo(c,age,ok,v.id===8)
    return
  }
  if(action==='lock'){
    const p=smooth(age/.57)
    const impact=Math.max(0,age-.57)
    const x=(183-62*offset)*(1-p)+Math.sin(impact*47)*Math.exp(-10*impact)*6
    for(const d of [-1,1])pane(c,195+x*d,d,color)
    if(age>.38){
      c.save()
      c.globalAlpha=sat((age-.38)/.19)
      bolt(c,ease((age-.56)/.24),ok)
      c.restore()
    }
    if(ok&&age>.78){
      c.save()
      c.globalAlpha=Math.min(.68,(age-.78)*4)*Math.max(.18,1-(age-1.4)*.54)
      if(v.goods&&v.rule!==0){
        const p=smooth((age-.78)/1.1)
        for(const [i,ch] of Array.from(v.goods.label).entries()){
          const x=276+i*18-197*p, y=295-96*p+Math.sin(i*5+p*9)*13
          c.save();c.translate(x,y);c.rotate((1-p)*i)
          txt(c,ch,0,0,19,gold,700);c.restore()
        }
      }else if(v.id===1) {
        for(let i=0;i<3;i++)line(c,'#de343f',2.6-i*.5,268+7*i,172,302+7*i,272)
      }else{
        const jolt=Math.sin((age-.78)*45)*5*Math.exp(-5*(age-.78))
        palm(c,106+jolt,216,-.27,1,.86,'#baddeaa0')
      }
      c.restore()
    }
  }else{
    const x=193-(72+62*offset)*(1-ease(age/.59))
    for(const d of [-1,1])pane(c,195+x*d,d,color)
    if(ok){
      glow(c,205,354,224,'#ffe3a557')
      if(v.goods||v.slip)stub(c,age,v)
    }else{
      const p=ease((age-.2)/.63)
      c.save()
      c.globalAlpha=p*.76
      palm(c,106,224+60*(1-p),-.25,1,1.12,'#1f070f')
      palm(c,277,232+50*(1-p),.35,-1,.97,'#1f070f')
      c.restore()
      glow(c,195,411,226,'#ff2d3e5c')
      if(v.goods&&v.rule!==0){
        const f=ease((age-.25)/1.15)
        c.save()
        c.translate(430-172*f,303+28*f-15*Math.abs(Math.sin(f*Math.PI*3))*(1-f))
        c.rotate(-f*4.8)
        c.scale(.48,.48);c.translate(-311,-280)
        can(c,v.goods,0)
        c.restore()
      }
    }
  }
}

function dial(c,x,y,r,age,loop){
  c.save()
  c.translate(x,y)
  c.scale(r/56,r/56)
  const p=loop?smooth(age/2.75):smooth(age/1.6)
  c.rotate(-.12*(1-p))
  disc(c,0,3,60,'#0009')
  disc(c,0,0,59,gradient(c,-52,-46,40,47,['#755237','#ffe19c','#a26a34','#ffc681']))
  disc(c,0,0,55,'#2c1c18')
  disc(c,0,0,51,gradient(c,-40,-48,39,52,['#c69a5c','#f9eed2','#eadab8','#ac8746']))
  disc(c,0,0,38,'#c8a767')
  disc(c,0,0,37,'#f5e5be')
  for(let i=0;i<60;i++){
    line(c,'#4c3823',i%5===0?2:1,0,-47,0,i%5===0?-39:-44)
    c.rotate(tau/60)
  }
  for(const [label,x,y] of [['12',0,-30],['3',31,0],['6',0,30],['9',-31,0]])txt(c,label,x,y,10,'#49311c',700)
  const min=loop?91+269*(1-p):359
  for(const [turn,len,w,col] of [[min/720,25,3,'#42291d'],[min/60,37,2,'#42291d'],[(loop?-age:age)/60,39,1.2,'#a72e2e']]){
    c.save();c.rotate(turn*tau)
    line(c,col,w,0,6,0,-len)
    c.restore()
  }
  disc(c,0,0,4,'#866641')
  disc(c,-1,-1,1.6,'#ffeec9')
  c.beginPath();c.arc(0,0,53,Math.PI*1.13,Math.PI*1.65)
  c.strokeStyle='#fffde799';c.lineWidth=1.5;c.stroke()
  c.restore()
}

function negative(c,age,rank,photo){
  const p=ease(age/1.2)
  c.save()
  c.translate(230,98+106*p)
  c.rotate(.16+.18*Math.sin(age*2.3)*Math.exp(-age*.9))
  c.shadowColor='#0009';c.shadowBlur=12
  round(c,-78,-95,156,190,2,rank===2?'#242929':'#eadfc6')
  c.shadowBlur=0
  c.fillStyle='#142631';c.fillRect(-68,-84,136,136)
  if(rank!==2){
    c.save();c.globalAlpha=smooth((age-.34)/1.46)
    photo(3,-84,136,-68)
    c.restore()
  }else{
    for(const side of [-1,1])for(let i=0;i<9;i++)round(c,side*71-3,-85+20*i,6,9,1,'#9d8c67')
  }
  txt(c,rank===3?'Ten years ago':rank===2?'Undeveloped':'Unnamed',0,72,15,rank===2?gold:'#432d21',700)
  c.restore()
  if(rank===3)dial(c,293,255,35,0,false)
}

function call(c,age,hidden){
  const pop=ease(age/.74)
  c.save()
  c.translate(196,247+72*(1-pop))
  const ring=hidden?Math.sin(age*43)*Math.max(0,Math.sin(age*5)):0
  const lift=hidden?ease((age-1.05)/.6):0
  const casing=gradient(c,-65,-71,70,40,['#ffb768','#a14822','#5b281f','#be743b'])
  c.shadowColor='#10080499';c.shadowBlur=13
  round(c,-65,-54,130,101,24,casing,'#4d2018',3)
  c.shadowBlur=0
  round(c,-54,42,108,6,3,'#261b17')
  round(c,-48,37,96,2,1,'#ffde9991')
  round(c,-46,-44,66,3,1.5,'#f6ba737b')
  disc(c,0,-4,34,'#4a2522')
  disc(c,0,-4,31,gradient(c,-16,-36,14,26,['#ffdfa3','#ca8364','#f2bd8a']))
  disc(c,0,-4,16,'#452624')
  disc(c,0,-4,12,'#efe2bd')
  for(let i=-1;i<=1;i++)round(c,-6,-5+i*4,12,1.4,.6,'#765239')
  for(let i=0;i<10;i++)disc(c,23*Math.cos(i*.55),-4+23*Math.sin(i*.55),4,'#321d1b')
  c.beginPath();c.moveTo(-53,-48)
  c.bezierCurveTo(-127,-67,-115,86,-61,40)
  c.strokeStyle='#301b14';c.lineWidth=5;c.stroke()
  for(let i=0;i<9;i++){
    c.beginPath();c.ellipse(-92-2*Math.sin(i*.45),-18+6*i,6,4,-.16,0,tau)
    c.strokeStyle='#33221d';c.lineWidth=2.6;c.stroke()
  }
  c.translate(ring*3,-62-lift*61)
  c.rotate(ring*.06-.34*lift)
  const receiver=gradient(c,0,-22,0,24,['#572321','#dc8b44','#9b4b23','#5c211b','#23130f'])
  round(c,-72,-16,144,28,14,receiver,'#511f19',2)
  round(c,-36,-10,72,2.5,1.2,'#ffeabe78')
  for(const d of [-1,1]){
    const x=d*60
    round(c,x-23,-20,46,45,12,receiver,'#4f2019',2)
    round(c,x-18,17,36,7,3,'#271713')
    round(c,x-17,-12,31,2,1,'#fff8c077')
    for(let i=-2;i<=2;i++)round(c,x+6*i-1.5,1,3,10,1.5,'#471810ad')
  }
  c.restore()
  if(hidden){
    const f=smooth((age-1.35)/.66)
    c.save();c.translate(311,211);c.rotate(.15)
    round(c,-35,-35,70,79,4,'#fff4d8')
    round(c,-35,-35,70,23,3,'#bf4a32')
    txt(c,f>.5?'Tomorrow':'Today',0,14,20,'#412a21',800)
    if(f>0&&f<1)round(c,-35,-12,70,(1-f)*56,2,'#e4ceb3')
    c.restore()
  }
}

function dawn(c,t,age){
  c.save()
  c.globalAlpha=ease(age/1.8)*(.76+.15*Math.sin(t*1.3))
  glow(c,220,220,166,'#fff4b281')
  for(let i=0;i<24;i++){
    const x=18+(i*159)%357+Math.sin(t*.55+i)*11,y=80+(i*77+270-(t*9)%270)%270
    disc(c,x,y,.6+i%4*.36,'#ffedb98f')
  }
  c.restore()
}

// 每一夜按交班结果选择自己的叙事物件，演出只占门口画幅。
export function endingScene(c,nightIndex,rank,age,t,photo){
  c.save()
  c.lineCap='round'
  if(rank===0){
    glow(c,195,385,248,'#ff3c3250')
    if(nightIndex===0){
      c.translate(183,207-134*(1-ease(age/.67)))
      c.rotate(.14*Math.sin(age*5)*Math.exp(-age*.95)-.08)
      round(c,-98,-51,196,102,2,'#f5e3bb')
      round(c,-94,-47,188,94,1,null,'#8a261c',1.5)
      txt(c,'Night staff wanted',0,-11,24,'#8b2f24',800)
      txt(c,'Register at the till',0,23,15,'#512c23',600)
    }else if(nightIndex===1){
      glow(c,192,105,170,'#83f8ff67')
      round(c,41,108,308,12,6,'#c6fbfd')
      round(c,181,105,25,18,3,'#20272a')
      for(let i=0;i<23;i++){
        const p=(age*.9+i*.27)%1
        line(c,'#ffce76',1.7,192+p*(i*13%177-88),120+173*p*p,192+p*(i*13%177-88)+1,121+183*p*p)
      }
    }else dial(c,195,202,86,age,true)
  }else{
    dawn(c,t,age)
    if(nightIndex===1)negative(c,age,rank,photo)
    else if(nightIndex===2){
      if(rank===1)dial(c,215,212,74,age,false)
      else call(c,age,rank===3)
    }else if(rank===1){
      for(let i=0;i<6;i++){
        c.save()
        c.globalAlpha=.65*smooth((age-i*.25)/.32)
        c.translate(265-i*25+(i%2?16:-13),316-i*29)
        c.rotate(-.64+(i%2 ? .19 : -.14))
        disc(c,0,0,7,'#031320',11)
        disc(c,0,17,5.6,'#031320',5)
        for(let j=-2;j<=2;j++)line(c,'#89c4d555',1,-5,j*3,5,j*3)
        c.restore()
      }
    }else if(rank===3){
      const p=smooth(age/3.1)
      c.save()
      c.globalAlpha=.54*(1-p)
      c.translate(156+60*p,198+25*p+3*Math.cos(age*9))
      c.scale(1-.75*p,1-.75*p)
      disc(c,0,-53,19,'#152a36',24)
      round(c,-26,-34,52,96,18,'#152a36')
      for(const d of [-1,1])line(c,'#152a36',16,10*d,47,11*d+Math.sin(age*9)*d*12,135)
      c.restore()
      for(const d of [-1,1])pane(c,195+d*(58+121*p),d,mint)
    }else{
      for(let i=0;i<5;i++){
        const x=(t*21+i*22)%521-77,y=144-22*Math.cos(i)
        line(c,'#614446b8',1.5,x-7,y-5*Math.sin(t*5+i),x,y,x+7,y-5*Math.sin(t*5+i))
      }
    }
  }
  c.restore()
}
