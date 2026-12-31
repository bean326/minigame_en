import {round,txt} from '../../shared/paint.js'
import {clamp,tau} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'

const hues=[
  ['#ffb1e1','#fd6ab6','#b2318e'],
  ['#ffd29f','#ff9c55','#cd5654'],
  ['#aaffdc','#39d9c2','#2798be'],
  ['#afeaff','#58bcfc','#5071cf'],
  ['#edd5ff','#bb92ff','#7751bc']
]

function foil(c) {
  round(c,29,133,332,333,33,'#633caa34')
  const sheet=gradient(c.createLinearGradient(25,122,360,448),'#bfb0ff','#fdfaff','#d1e8ff','#f7dfff','#a2bdfe')
  round(c,28,125,334,334,34,sheet,'#ffffffee',2.4)
  round(c,31,129,328,327,31,null,'#b398e375',1.7)
  round(c,34,131,322,322,30,null,'#fff9',1.6)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=102+i*62,y=199+j*62
    oval(c,x,y,4,4,'#cdbfe980')
    glaze(c,x,y,4,0.1,3,1.3,'#fff')
    stroke(c,[x+4,y-1,x+10,y-2],1.3,'#fff9')
  }
}

function air(c,p,t,swell) {
  const [light,mid,deep]=hues[p.hue]
  const k=p.age<0?0:clamp(p.age*7,0,1)
  const r=27
  c.save()
  c.translate(p.x,p.y)
  c.scale(1+swell,1-swell)
  oval(c,0,2,30,30,'#6f61ac29')
  oval(c,0,0,30,30,gradient(c.createLinearGradient(0,-30,0,30),'#fff','#b6afe3','#fdfbff'))
  oval(c,0,0,r,r,gradient(c.createLinearGradient(-12,-25,16,23),deep+'96',mid+'48',light,'#fff'))
  glaze(c,0,0,27,3.55,5.13,1.8,deep+'6f')
  if(k>0){
    // 瘪下的气泡会保留薄膜褶皱和卷起的亮边。
    const a=p.angle
    for(let i=0;i<8;i++){
      const angle=i*tau/8+a
      const d=7+Math.sin(i*5+a)*4
      const x=d*Math.cos(angle+0.3),y=d*Math.sin(angle+0.3)
      const ex=25*Math.cos(angle),ey=25*Math.sin(angle)
      stroke(c,[x,y,ex*0.5,ey*0.6,ex,ey],1.6,'#ffffffb7')
      stroke(c,[x,y+1,ex*0.5+2,ey*0.6,ex,ey],0.9,deep+'54')
    }
    oval(c,0,1,8,5,deep+'33',a)
    glaze(c,0,1,7,a,a+2.9,1.4,'#fff')
  }
  if(k<1) {
    c.save()
    c.scale(1+Math.sin(k*Math.PI)*0.12,1-k*0.84)
    const color=gradient(c.createRadialGradient(-8,-11,0,2,1,28),'#fff',light,mid,mid,deep)
    oval(c,0,0,r,r,color)
    oval(c,1,8,19,15,gradient(c.createLinearGradient(0,-5,0,24),mid+'00','#ffffff89'))
    glaze(c,-1,-2,22,3.2,4.48,2.5,'#fffeebb8')
    glaze(c,0,0,24,0.62,2.2,2.1,'#fffbb9b8')
    oval(c,-8,-14,10,4,'#ffffffe8',-0.51)
    oval(c,-16,-6,2,2.6,'#fff')
    oval(c,17,-4,6,2,'#fffa',1.3)
    if((p.x+p.y)%5===0)star(c,9,13,4+Math.cos(t*3+p.x),'#fff')
    c.restore()
  }
  if(p.age>=0&&p.age<0.32){
    const a=p.age/0.32
    c.globalAlpha=1-a
    glaze(c,0,0,23+a*22,0,tau,3,'#fff')
    for(let i=0;i<7;i++){
      const d=22+38*a,angle=i*tau/7+p.angle
      star(c,d*Math.cos(angle),d*Math.sin(angle),8-3*a,i%2?'#fff':mid)
    }
  }
  c.restore()
}

export function bubbleWrap(sfx,earn,variant) {
  const bubbles=Array.from({length:25},(_,i)=>{
    const x=i%5,y=Math.floor(i/5)
    return {x:71+62*x,y:168+62*y,age:-1,angle:i*1.123,
      hue:[y,(x+y+2)%5,(Math.abs(x-2)+Math.abs(y-2)+4)%5][variant%3]}
  })
  let last=null,sweep=0,total=0,best=0
  function cross(x,y) {
    if(!last||total===25)return
    const dx=x-last.x,dy=y-last.y,len2=dx*dx+dy*dy
    let n=0
    for(const p of bubbles){
      if(p.age>=0)continue
      const t=len2?clamp(((p.x-last.x)*dx+(p.y-last.y)*dy)/len2,0,1):0
      if(Math.hypot(last.x+t*dx-p.x,last.y+t*dy-p.y)>31)continue
      p.age=0
      n++;sweep++;total++
      best=Math.max(best,sweep)
      if(sweep===12)earn(1)
      if(sweep===25)earn(2)
    }
    if(n>0){
      sfx('pop',Math.min(1.25,0.74+n*0.13))
      if(n>1)sfx('drip',0.8)
      if(total===25){earn(0);sfx('perfect')}
    }
    last={x,y}
  }
  function pointer(type,x,y) {
    if(type==='down'&&x>=23&&x<=367&&y>=120&&y<=467) {
      sweep=0;last={x,y}
    }
    if(type!=='cancel')cross(x,y)
    if(type==='up'||type==='cancel')last=null
  }
  function advance(dt) {
    for(const p of bubbles)if(p.age>=0)p.age+=dt
  }
  function paint(c,t){
    foil(c)
    const ringing=bubbles.filter(p=>p.age>=0&&p.age<0.34)
    for(const p of bubbles){
      let swell=0
      if(p.age<0)for(const q of ringing) {
        if(Math.abs(p.x-q.x)+Math.abs(p.y-q.y)!==62)continue
        swell+=0.085*Math.sin(q.age*35)*Math.exp(-q.age*8)
      }
      air(c,p,t,clamp(swell,-0.12,0.12))
    }
    if(total===25){
      round(c,88,263,214,58,25,'#ffffffea','#fff',1.8)
      txt(c,best===25?'One swipe!':'Best swipe:  '+best+' ',195,292,21,'#7141ce',900)
      star(c,106,291,8,'#ffbb31');star(c,284,291,8,'#ffbb31')
    }
  }
  function status(){
    const hint=total===25?'All popped!':last&&sweep?'Streak: '+sweep+' ':best?'Best swipe:  '+best+'  · Left:  '+(25-total)+' ':'Tap to pop or swipe for a chain'
    return {progress:total/25,hint,score:total+' / 25'}
  }
  return {paint,pointer,advance,status,get done(){return total===25}}
}
