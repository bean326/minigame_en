import { round } from '../../shared/paint.js'
import { dot, path, radial, ring, shine, ink as brown } from './bakery.js'

const tau=2*Math.PI

export function gradient(c,x1,y1,x2,y2,...colors) {
  const fill=c.createLinearGradient(x1,y1,x2,y2)
  colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color))
  return fill
}

function cutlery(c,x,side) {
  c.save()
  c.translate(x,440)
  c.rotate(0.062*side)
  const gold=gradient(c,-12,0,12,0,'#b97937','#ffde88','#ffffe0','#c58033','#ffe594')
  c.shadowColor='#86300d40'
  c.shadowBlur=5
  c.shadowOffsetY=3
  round(c,-4,-68,8,135,4,gold,'#af7643',1.3)
  round(c,-8,33,16,114,8,gradient(c,-8,0,8,0,'#3d9789','#c1f3ce','#63b79a','#398c74'),'#49765e',1)
  c.shadowColor='transparent'
  round(c,-9,32,18,7,2,gold)
  round(c,-4,46,2,89,1,'#ffffffbb')
  if(side<0) {
    path(c,'M-4 -44 Q-14 -50 -13 -65 L-11 -100 Q-10 -104 -8 -101 L-8 -69 Q-7 -65 -5 -69 L-3 -101 Q-1 -104 0 -101 L1 -69 Q3 -65 4 -69 L7 -101 Q9 -104 10 -101 L11 -63 Q10 -49 4 -44',gold,'#ac7338',1.1)
  } else {
    dot(c,0,-76,17,'#b17236',30)
    dot(c,0,-76,16,gold,29)
    dot(c,1,-76,14,gradient(c,-5,-99,12,-53,'#af6725','#e4a84f','#f6cb69','#ffe8ae'),26)
    path(c,'M-9 -82 Q-8 -95 -2 -97',null,'#fffed2',2.7)
  }
  c.restore()
}

function leaf(c,x,y,a,size=1) {
  c.save()
  c.translate(x,y)
  c.rotate(a)
  c.scale(size,size)
  path(c,'M0 0 Q-24 -14 0 -49 Q26 -22 0 0',gradient(c,-8,-28,7,-11,'#abd774','#5aaf72','#377a55'),'#438353',1.2)
  path(c,'M0 -2 L0 -38 M-7 -27 L0 -21 L7 -29 M-6 -17 L0 -12 L7 -18',null,'#d3dd7a',1.3)
  c.restore()
}

function plate(c) {
  c.save()
  c.translate(195,419)
  c.shadowColor='#73331251'
  c.shadowBlur=13
  c.shadowOffsetY=7
  dot(c,0,3,167,'#875f47')
  c.shadowColor='transparent'
  dot(c,0,4,167,gradient(c,-170,0,170,0,'#bb8774','#f2d9b8','#cdc2a4','#b58861'))
  dot(c,0,0,167,'#95634b')
  dot(c,0,-1,165,gradient(c,0,-175,0,167,'#fff8ce','#efd9b8','#ffedce'))
  dot(c,0,-1,162,'#fffdf2')
  dot(c,0,0,158,'#2f856f')
  dot(c,0,0,156,gradient(c,-142,-155,120,137,'#a2dfc2','#379f8e','#71c4a6'))
  dot(c,0,0,148,'#fffbe6')
  ring(c,153,72,i=>{
    if(i%6===0) {
      path(c,'M0 3 Q-7 -1 -3 -3 Q-1 -4 0 -2 Q1 -4 3 -3 Q7 -1 0 3','#fffce6')
    } else dot(c,0,0,1.3,'#fffdef')
  })
  dot(c,0,0,145,'#e5c77d')
  dot(c,0,0,143,'#fffcf2')
  dot(c,0,0,140,gradient(c,0,-139,0,145,'#d8dec9','#fff5cf','#fff8e8','#fffef4'))
  dot(c,0,3,136,radial(c,14,36,164,'#fffef7','#fff1d9'))
  path(c,'M-146 -69 Q-117 -128 -62 -149 M73 145 Q106 129 124 105',null,'#ffffffe6',3.7)
  c.restore()
}

export function room(c,lobby=false) {
  c.fillStyle=gradient(c,0,0,0,230,'#65bd9e','#a0debe','#d2f4d6','#c5eed2')
  c.fillRect(0,0,390,235)
  for(let i=0;i<11;i++) {
    round(c,i*39,0,12,221,1,'#ffffff24')
    round(c,i*39+14,0,2,221,1,'#ffffff24')
  }
  for(const side of [-1,1]) {
    const x=195+side*179
    leaf(c,x,210,-side*.85)
    leaf(c,x,194,side*.24,1.3)
    leaf(c,x,202,-side*.42,1.1)
    round(c,x-20,192,40,25,6,'#d88755','#ad6038',1)
    round(c,x-24,188,48,8,3,'#ffc588','#ad6038',1)
    dot(c,x-4,150,4,'#fff5ae')
  }
  for(let i=0; i<10; i++) {
    const x=i*39
    const pale=i%2===0
    const cloth=pale ? ['#e5c691','#fff2ce','#fffbe1','#fff5ca'] : ['#cb493c','#ff705c','#ff9980','#ec574a']
    round(c,x,0,39,45,19,'#3874493a')
    round(c,x,-14,39,54,19,pale?'#daa467':'#cc493b')
    round(c,x,-17,39,54,19,gradient(c,x,0,x+39,0,...cloth))
    path(c,`M${x+6} 24 q13 16 27 0`,null,pale?'#fff':'#ffb593',1.3)
  }
  c.fillStyle=gradient(c,0,232,0,780,'#efaa72','#fff8df','#fff5d7','#ffd19d')
  c.fillRect(0,230,390,550)
  c.fillStyle='#f18c6140'
  for(let x=-10; x<395; x+=48) {
    c.fillRect(x,231,24,550)
    c.fillRect(x+26,231,1,550)
    c.fillRect(x+30,231,1,550)
  }
  for(let y=225;y<780;y+=48) {
    c.fillRect(0,y,390,24)
    c.fillRect(0,y+27,390,1)
    c.fillRect(0,y+30,390,1)
  }
  c.fillStyle='#98432035'
  c.fillRect(0,220,390,20)
  c.fillStyle=gradient(c,0,215,0,235,'#fff3af','#f3ab62','#e89b48','#b3683b')
  c.fillRect(0,215,390,20)
  for (let i=0; i<21; i++) {
    round(c,(i*211)%390,221+(i*3)%8,5+i%23,1.35,1,'#aa44254a')
  }
  cutlery(c,14,-1)
  cutlery(c,376,1)
  if(lobby){
    c.save()
    c.translate(195,344)
    c.scale(.70,.70)
    c.translate(-195,-419)
    plate(c)
    c.restore()
  }else plate(c)
}

export function paw(c,x,y,r,fill='#e08143') {
  c.save()
  c.translate(x,y)
  c.scale(r/10,r/10)
  path(c,'M-8 4 Q-6 1 -2 -1 Q0 -3 2 -1 Q8 1 8 5 Q8 10 0 8 Q-9 10 -8 4Z',fill)
  for(const side of [-1,1]) {
    dot(c,side*3,-6,2.4,fill,3.4,-side*0.16)
    dot(c,side*8.5,-2.7,2.15,fill,3,side*0.4)
  }
  c.restore()
}

export function face(c, kind, ear) {
  if (kind === 'cat') {
    c.save()
    c.rotate(ear*0.035)
    path(c,'M-42 -5 Q-47 -56 -37 -48 Q-28 -46 -16 -30 Q2 -35 16 -30 Q30 -47 40 -47 Q46 -45 42 -5', '#ffb457',brown,3)
    path(c,'M-37 -18 Q-40 -43 -35 -40 L-20 -24 M37 -18 Q40 -43 35 -40 L20 -24','#fa846c')
    c.restore()
  }
  if (kind === 'bunny') {
    for (const side of [-1,1]) {
      const a=side*(0.27+ear*0.13)
      dot(c,side*19,-34,13,brown,29,a)
      dot(c,side*19,-34,10,'#fff7e7',26,a)
      dot(c,side*19,-35,6,'#f8b1aa',19,a)
    }
  }
  const fur = {
    dog:['#ffeac4','#f3b66c'],
    cat:['#ffda81','#f49946'],
    bunny:['#fffef8','#ffeed0']
  }[kind]
  path(c,'M-44 -1 Q-40 -33 -9 -32 L9 -32 Q40 -33 44 -1 C60 46 -60 46 -44 -1Z',radial(c,-12,-15,57,...fur),brown,3)
  if (kind === 'dog') {
    for (const side of [-1,1]) {
      c.save()
      c.scale(side,1)
      c.translate(28,-22)
      c.rotate(-0.085*ear)
      c.translate(-28,22)
      path(c,'M24 -26 C33 -38 53 -24 56 3 C62 32 38 25 37 9 Q25 -11 24 -26Z',gradient(c,32,-24,44,26,'#bd8056','#ab623b','#763923'),brown,3)
      path(c,'M33 -24 Q41 -24 46 -14',null,'#e2a16e',3)
      c.restore()
    }
    dot(c,-15,-3,14,'#cd8050',17,0.38)
    dot(c,0,13,21,'#fff1d5',14)
    c.save()
    c.translate(6,-29)
    c.rotate(0.11)
    path(c,'M-11 3 Q-27 -4 -17 -10 Q-14 -16 -9 -12 Q0 -23 9 -12 Q23 -13 18 -5 Q17 -1 11 1 L11 5 L-11 5Z','#fff9ed',brown,1.9)
    path(c,'M-11 0 L11 0 M-3 0 L-5 -6 M4 0 L5 -6',null,'#e7bc92',1.8)
    c.restore()
  } else if (kind === 'cat') {
    path(c,'M-38 19 Q-38 11 -22 10 C-8 9 -9 -13 0 -12 C9 -13 8 9 22 10 Q38 11 38 19 Q25 32 0 30 Q-27 31 -38 19','#fff6df')
    path(c,'M-5 -30 L-1 -20 Q0 -16 1 -20 L5 -30M-16 -29L-11 -22L-9 -30 M16 -29L11 -22L9 -30','#d36e32')
    path(c,'M-34 6L-52 3 M-34 10L-51 15 M34 6L52 3 M34 10L51 15',null,brown,2)
    c.save()
    c.translate(-28,-26)
    c.rotate(-0.26)
    path(c,'M0 -1 C-6 -11 -14 -10 -13 2 C-14 10 -8 9 0 2 C10 10 14 8 13 -1 C14 -10 8 -10 0 -1Z','#fa6359',brown,1.7)
    dot(c,0,0,4.3,'#973822')
    dot(c,0,-.6,3.3,'#ff9260')
    dot(c,-8,-3,1.7,'#ffe0ca')
    c.restore()
  }
}

export function heart(c,x,y,r,color) {
  c.save()
  c.translate(x,y)
  c.scale(r/14,r/14)
  path(c,'M0 14 C-32 -4 -10 -23 0 -10 C10 -23 32 -4 0 14Z',color,'#fffcde',2.8)
  dot(c,-8,-6,2.3,'#fff6d8')
  c.restore()
}

// 每次结算以落盘为起点，先蓄力，再抬头，余动逐渐收住。
function pulse(t,start,duration) {
  const u=(t-start)/duration
  return u>0&&u<1?Math.sin(Math.PI*u)**2:0
}

// 起跳之前给耳朵和厨师帽腾出空间，按游戏时间平滑复位。
export function cheerSpace(act){
  if(!act)return 0
  const height={perfect:17,master:14,great:8}[act.tier]
  if(!height)return 0
  const p=Math.max(0,Math.min(1,act.elapsed/.18,(2.14-act.elapsed)/.32))
  return height*p*p*(3-2*p)
}

function gesture({tier,elapsed,call},kind,mood,idle) {
  const dog=kind==='dog'
  const time=elapsed-(dog ? .078 : kind==='bunny' ? .14 : 0)
  const dip=pulse(time,0,.16),rise=pulse(time,.09,.35),echo=pulse(time,.418,.29)
  const joy=tier==='perfect'||tier==='master'
  const lean=kind==='cat'?1:-1
  const lift=tier==='perfect'?17:tier==='master'?13:tier==='great'?8:tier==='good'?3.5:0
  const wave=joy ? pulse(time,.48,.41)+.84*pulse(time,.945,.39)
    +(tier==='perfect' ? .74*pulse(time,1.355,.36) : 0) : 0
  const land=lift?pulse(time,.39,.16)+(joy ? .75*pulse(time,.835,.16)+.55*pulse(time,1.285,.14):0):0
  const bounce=lift?Math.max(rise+wave,call*.75):0
  const hop=lift?lift*bounce+2*call-5*dip-3.5*land:call*2.8-2*dip
  const tilt=mood<0 ? -.16 : mood===3 ? .082 : tier==='good' ? .07 : joy ? .045 : 0
  return {
    hop,joy,bounce,
    ear:idle*.6+(mood<0?-1.7:.2)+2.9*rise-1.8*echo+call*2.8+wave*2.7-land*2,
    tilt:lean*(tilt+.052*(rise-echo)+.05*call-.145*wave),
    squash:lift ? .108*dip+.075*land-.036*bounce : .05*dip-.022*rise+.017*echo-.018*call,
    paw:lift?(joy?18:tier==='great'?10:5)*bounce+3*call:3*rise+echo*2+call*4
  }
}

// 星光和小爱心往两边散开，空出中间的慢镜入口。
function cheerBurst(c,x,y,outer,elapsed,perfect){
  for(let i=0;i<(perfect?6:4);i++){
    const p=(elapsed-.12-(i%3)*.105-Math.floor(i/3)*.82)/.65
    if(p<=0||p>=1)continue
    const radius=Math.sin(p*Math.PI)**.65
    const dx=outer*(48+21*p+[0,10,-8][i%3])
    const dy=-12-(i%3)*6-46*p
    if(i%3===1)heart(c,x+dx,y+dy,8*radius,'#ff6985')
    else{
      shine(c,x+dx,y+dy,11*radius,'#fffceb')
      shine(c,x+dx,y+dy,7.7*radius,'#ffb92f')
    }
  }
}

function reactionMark(c,kind,x,y,r,mood,act,idle) {
  const {tier,elapsed,call}=act
  const outer=x<195?-1:1
  const accent=pulse(elapsed,.04,.53)
  if(r===1&&(tier==='perfect'||tier==='master'))cheerBurst(c,x,y,outer,elapsed,tier==='perfect')
  c.save()
  c.translate(x+outer*54*r,y-30*r)
  c.scale(r,r)
  if(mood<0){
    if(tier==='ask'){
      c.rotate(outer*(.13+.12*call))
      path(c,'M-5 -4 C-5 -12 7 -11 6 -4 Q6 -1 2 1 Q0 2 0 4',null,'#fff6e0',6)
      path(c,'M-5 -4 C-5 -12 7 -11 6 -4 Q6 -1 2 1 Q0 2 0 4',null,'#87452c',3.1)
      dot(c,0,9,3.4,'#fff6e0')
      dot(c,0,9,1.9,'#87452c')
    }else{
      c.rotate(.15*idle+.23*call)
      path(c,'M-8 4 Q-10 -7 1 -6 Q11 -4 6 2 Q0 8 -4 1 Q-4 -3 0 -2 Q9 0 9 7',null,'#fff7ea',5)
      path(c,'M-8 4 Q-10 -7 1 -6 Q11 -4 6 2 Q0 8 -4 1 Q-4 -3 0 -2 Q9 0 9 7',null,'#735783',2.6)
    }
  }else if(mood===3){
    path(c,'M1 -9 Q13 7 1 8 Q-9 6 1 -9','#82dcef','#fff9e7',2)
    dot(c,-1,3,1.45,'white')
  }else if(tier==='perfect'||tier==='master'){
    heart(c,0,0,8+.6*idle+3*call+2*accent,'#f65158')
    if(tier==='perfect'){
      shine(c,outer*11,14,5.5+1.4*idle+3*call,'#fffce4')
      shine(c,outer*11,14,3.5+idle+2*call,'#ffc52a')
      shine(c,-outer*98,0,5.3-idle+2*accent,'#fff7a1')
    }
  }else if(tier==='great'){
    heart(c,0,0,5.4+.45*idle+1.8*call,'#ff7772')
  }else if(elapsed<.82){
    c.globalAlpha*=Math.max(0,Math.min(1,(.82-elapsed)*4))
    shine(c,outer*2,6,4+accent*3,'#fffcdb')
  }
  if(call>.08){
    c.globalAlpha=call
    c.translate(outer*(r<1?5:14),26)
    c.scale(outer*(.8+.24*call),.8+.24*call)
    const arcs='M1 -4 Q5 0 2 5 M7 -8 Q14 -1 9 9'
    path(c,arcs,null,'#fff8de',5)
    path(c,arcs,null,mood<0?'#896498':'#df743f',2.2)
  }
  c.restore()
}

// 用这一盘的游戏时钟，划空、松手、回到前台都不会重放委屈动作。
export function poutWeight(age){
  if(age==null||age<=0||age>=3.6)return 0
  const n=Math.min(1,age/.23,(3.6-age)/.62)
  return n*n*(3-2*n)
}

function foldedPaws(c,x,p,t){
  c.save()
  c.translate(x,218-7*p+p*Math.sin(t*4))
  for(const s of [-1,1]){
    c.save()
    c.scale(s,1)
    c.rotate(-.29*p)
    const dx=23-35*p
    dot(c,23,7,13,'#6b21172c',7)
    if(p>.08){
      c.beginPath()
      c.moveTo(26,3)
      c.quadraticCurveTo(20,7,dx,1)
      c.strokeStyle=brown
      c.lineWidth=18
      c.stroke()
      c.strokeStyle='#ffa74c'
      c.lineWidth=13
      c.stroke()
    }
    dot(c,dx,1,13,brown,11)
    dot(c,dx,1,10.5,'#fff3dd',8.5)
    path(c,`M${dx-5} 3v4 M${dx+1} 4v3`,null,'#d08c68',1.5)
    c.restore()
  }
  c.restore()
  // 小猫扭头、哼气，过一会儿再偷偷看回来。
  const f=Math.min(1,Math.max(0,(t-.38)/.75))
  if(f>0&&f<1){
    c.save()
    c.translate(x-44-17*f,183-14*f)
    const size=Math.sin(Math.PI*f)
    c.scale(size,size)
    path(c,'M8 3 Q0 9 -5 5 C-19 6 -17 -10 -8 -9 C-5 -18 9 -11 6 -4 Q3 1 8 3Z','#fff9eb','#cda786',1.6)
    c.restore()
  }
}

// 不同顾客分别歪头、垂耳或蹦跳，眼睛跟随刀尖。
export function pet(c, kind, x, t, mood, gaze, r, tracking,act,headroom=0,waiting=null) {
  const cat = kind === 'cat', dog = kind === 'dog'
  const pout=poutWeight(waiting)
  const peek=pout?pulse(waiting,1.5,1.15):0
  if(pout){
    x+=(cat?-5:3)*pout
    if(cat)gaze=gaze*(1-pout)+pout*(-1+2*peek)
  }
  const idle = Math.sin(t*2.6+x*0.09), wobble=Math.sin(t*(dog?9:6)+x)
  const tier=act?.tier,call=act?.call??0
  const motion=act&&gesture(act,kind,mood,idle)
  const stuffed=mood===3&&tier!=='ask'
  const hop = motion?motion.hop:stuffed?-2+Math.max(0,wobble)*3:mood>0 ? Math.abs(wobble)*6 : 0
  const headY=189 + idle*2-hop+(mood<0?5:0)+pout*(dog?13-4*peek:2)
  const top=kind==='bunny'?190:cat?186:181
  const y=motion&&mood>0?Math.max(top-headroom,headY):motion&&cat?Math.max(186,headY):headY
  const bounce=motion?.bounce||0
  if(bounce&&r===1)x+=(cat?-1:1)*bounce*5
  const ear=motion?(cat?motion.ear*.54:motion.ear):mood<0?-2 : mood>0?wobble*3:tracking?1.5:idle
  if(motion&&mood>0&&mood!==3&&y+29*r<216){
    // 露出的胸口延伸至台面，腾空时头和爪子仍连在身上。
    c.save()
    c.translate(x,216)
    c.scale(r,(216-y)/42)
    path(c,'M-23 0 Q-22 -38 0 -36 Q22 -38 23 0',dog?'#eeb26c':cat?'#ffa852':'#fff5df',brown,2.6)
    path(c,'M-13 0 Q-13 -24 0 -24 Q13 -24 13 0','#fff4d8')
    c.restore()
  }
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  if(stuffed)c.scale(1.06+.015*idle,.95)
  if(motion)c.scale(1+motion.squash,1-motion.squash)
  c.rotate(0.031*idle + (motion?motion.tilt:mood<0 ? (cat?-0.12:0.12) : tracking ? gaze*0.12 : 0)
    +pout*(cat?-.14+.1*peek:.13-.18*peek))
  dot(c,0,23,28,brown,11)
  face(c,kind,ear-pout*(dog?5.7:1.7))
  const blinking = (!act||act.elapsed>2.1)&&(t + x/55)%4.9 < 0.13
  for(const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    dot(c,28,8,9,radial(c,28,8,10,'#ff846eaa','#ff786c0d'),6)
    path(c,'M26 7L25 10 M30 7L29 10',null,'#e3695377',1.4)
    if(cat&&pout>.24){
      const sx=16+side*gaze*3.3
      path(c,'M7 -3 L25 -3 Q24 8 14 6 Q9 5 7 -3Z','#fff6de',brown,1.8)
      dot(c,sx,.3,4,brown,4.3)
      dot(c,sx-1.2,-.6,1.25,'#fff')
      path(c,'M6 -3 L26 -4 M9 -8 L20 -12',null,brown,2.5)
      dot(c,25,12,9,'#f9855877',7)
    }else if(dog&&pout>.24){
      const sx=15+side*gaze*2.8
      path(c,'M8 -14 Q14 -9 24 -11',null,brown,2.4)
      dot(c,sx,0,8.6,brown,9)
      dot(c,sx-2,-3,3.4,'#fff')
      dot(c,sx+3,-.5,1.65,'#fff')
      dot(c,sx,6,7.4,'#73dafa',2.8)
      dot(c,sx-2,5,2.7,'white',1.1)
      const f=(waiting*1.25+(side+1)*.24)%1
      dot(c,22,8+f*12,2.7*Math.sin(Math.PI*f),'#72d6f4',3.7*Math.sin(Math.PI*f))
    }else if(stuffed) {
      dot(c,25,10,12,'#ffb09099',9)
      path(c,'M22 -5 L11 -1 L22 1',null,brown,2.9)
      path(c,'M29 4 Q39 12 27 17',null,'#df7046',1.6)
    } else if(tier==='master'&&!blinking){
      dot(c,16,-.7,8.8+bounce,brown,9.3+bounce)
      heart(c,16,-.7,7.2+1.35*call+.8*bounce,'#ff4a60')
      dot(c,26,8,8,'#fb755977',4.5)
    } else if(tier==='good'&&!blinking){
      const sx=16+side*gaze*2.8
      dot(c,sx,.6,5.4,brown,6.3)
      dot(c,sx-side*1.5,-1.9,1.9,'#fff')
      path(c,'M12 -10 Q16 -13 20 -11',null,brown,1.7)
    } else if(tier==='ask'&&mood===3){
      path(c,'M10 0 Q16 3 22 0',null,brown,2.8)
      path(c,'M12 -8 L21 -10',null,brown,1.8)
    } else if (blinking || (mood > 0 && mood!==2 && tier!=='perfect')) {
      path(c,'M10 0 Q16 -10 22 0',null,brown,3)
    } else {
      const sx=16+gaze*2.5*side
      const wide=tracking || mood<0 || mood===2 || tier==='perfect'
      const glint=tier==='perfect'?1.4+1.35*bounce:0
      dot(c,sx,0,(wide?7:6)+glint,'#422a25',(wide?8:7)+glint)
      dot(c,sx,4.2,3,'#b9663a',1.8)
      if(mood===2||tier==='perfect'){
        shine(c,sx,0,6+call*1.5+glint,'#ffe270')
        if(glint)dot(c,sx-3.4,-3.6,1.5,'#fff9e4')
      }
      else {
        dot(c,sx-side*1.5,-2.5,2.2,'#fff')
        dot(c,sx+side*2,0,1,'#fff')
      }
      if (mood<0) {
        path(c,'M9 -13 Q14 -9 22 -11',null,brown,2.4)
        if(tier!=='ask'){
          dot(c,sx,6,4.5,'#a6f2ff',2.5)
          dot(c,sx+1,8+(t*21)%12,2.5,'#77cbd8',3.3)
        }
      }
    }
    c.restore()
  }
  if(pout>.24){
    path(c,cat?'M-7 15 Q-4 10 0 15 Q3 19 7 14':'M-6 17 Q0 10 6 17',null,brown,2.5)
  }else if(stuffed||tier==='ask'&&mood===3) {
    path(c,'M-7 14 Q-3 11 0 14 Q4 16 7 13',null,brown,2.5)
  } else if(act&&mood>0){
    const smile=tier==='good' ? .39 : tier==='great' ? .63 : .79
    c.save()
    c.translate(0,11)
    c.scale((dog?1.09:1)+.16*call+.14*bounce,smile+(1.14-smile)*call+.13*bounce)
    path(c,'M-10 0 Q0 3 10 0 Q7 14 0 14 Q-7 14 -10 0','#74292c',brown,2.1)
    if(tier!=='good'||call>.1)path(c,'M-5 9 Q0 5 5 9 Q0 16 -5 9','#ff9182')
    c.restore()
  } else if (mood>0) {
    path(c,'M-10 11 Q0 14 10 11 Q6 25 0 24 Q-6 25 -10 11','#95302c',brown,2)
    dot(c,0,20,5,'#ff8d83',dog ? 5+1.1*idle : 3)
  } else if (mood<0&&call>.02){
    dot(c,0,16,3.7+2*call,brown,1+5.2*call)
    dot(c,0,16+3*call,3*call,'#fa958d',1.8*call)
  } else if (mood<0) {
    path(c,'M-6 18 Q0 11 6 18',null,brown,2.4)
  } else if(tracking) {
    dot(c,0,16,3.6,brown,4.3)
  } else {
    path(c,'M-9 10 Q-7 17 0 11 Q7 17 9 10 M0 8L0 12',null,brown,2.3)
    if(dog)dot(c,3,16+idle,3.3,'#f27c73',4)
  }
  dot(c,0,7,dog?5:3.5,kind==='bunny'?'#ef887e':brown,dog?3.8:2.6)
  dot(c,-1.5,5.8,1,'#fff5e0')
  c.restore()
  if(cat&&pout){foldedPaws(c,x,pout,waiting);return}
  for(const side of [-1,1]) {
    const wave=motion?.joy?bounce:0
    const lift=motion?motion.paw*(side===(cat?1:-1)?1:.52+.42*wave):mood>0?Math.max(0,wobble*side)*6:0
    const dx=x+side*(23+8*wave+5*pout)*r, dy=220-lift+4*pout
    dot(c,dx,225,13*r,'#6b21172c',9*r)
    dot(c,dx,dy,13*r,brown,11*r)
    dot(c,dx,dy,10.6*r,cat?'#fff3dd':dog?'#fcd9a6':'#fff9ed',8.4*r)
    if(wave>.25)paw(c,dx,dy,7*r*Math.min(1,(wave-.25)*3),'#e78271')
    else path(c,`M${dx-3} ${dy+4}v3 M${dx+3} ${dy+4}v3`,null,'#d08c68',1.35)
  }
  if(act)reactionMark(c,kind,x,y,r,mood,act,idle)
  else if(stuffed) {
      const side=x<195?-1:1
      for(let i=0;i<3;i++) {
        const p=(t*.91+i/3)%1
        dot(c,x+side*(36+p*15)*r,179-p*35,2+4*p,'#fffdf4',3+4*p)
      }
    } else if(mood>0) {
      heart(c,x+(cat?43:-43)*r,156-hop,6.5+idle,'#fb605b')
      if(mood===2) {
        for(const side of [-1,1])shine(c,x+side*42*r,177-hop+side*7,5+side*wobble*3,'#fffba0')
      }
    }
  else if(mood<0) {
    c.save()
    c.translate(x+(cat?51:-51)*r,151+idle)
    path(c,'M0 14 Q-7 0 5 2 Q17 5 6 12 Q-2 15 1 7 Q6 4 10 11',null,'#7e6b97',2.5)
    c.restore()
  }
}

export function badge(c, t, mood, score) {
  c.save()
  c.translate(195,178)
  c.rotate(0.06*Math.sin(t*2))
  heart(c,0,0,17+Math.sin(t*4),mood<0?'#c49583':'#f25452')
  if(mood<0)path(c,'M0 -12 L-4 -4 L4 2 L0 12',null,'#fff7de',3)
  else if(score!=null) {
    for(let i=0;i<3;i++)paw(c,(i-1)*18,205-178-Math.abs(i-1)*4,7,i<score?'#f1941e':'#ffffff8f')
  } else {
    for(const side of [-1,1]) {
      c.save()
      c.scale(side,1)
      path(c,'M27 -2 L36 -7 M27 5 L34 7',null,'#f19432',3)
      c.restore()
    }
  }
  c.restore()
}
