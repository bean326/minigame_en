import {round,txt} from '../../shared/paint.js'
import {tau,clamp} from './candy.js'
import {gradient,oval,star,stroke,glaze} from './shapes.js'

const cx=195,cy=289,span=tau/6

function path(c,points,fill,line,width=1) {
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}

// 相邻冰片共用一条锯齿形断面。碎裂后整片沿法线飞离，背后的企鹅逐渐露出。
function freeze(phase) {
  function seam(i){
    const a=i*span+phase
    const p=[0,0]
    for(let n=1;n<=7;n++){
      const r=n*22,skew=n===7?0:Math.sin(i*8+n*4)*10
      p.push(r*Math.cos(a)-skew*Math.sin(a),r*Math.sin(a)+skew*Math.cos(a))
    }
    return p
  }
  const seams=Array.from({length:6},(_,i)=>seam(i))
  return seams.map((points,i)=>{
    const a=(i+0.5)*span+phase
    const middle=[161*Math.cos(a),161*Math.sin(a)]
    const border=points.concat(middle)
    const next=seams[(i+1)%6]
    for(let k=next.length-2;k>0;k-=2)border.push(next[k],next[k+1])
    return {a,border,hp:2,cracks:[],age:0}
  })
}

function penguin(c,time,saved,variant) {
  const scarf=['#ff526e','#9059df','#00b69f'][variant%3]
  c.save()
  c.translate(0,16-(saved?Math.abs(Math.sin(time*4.6))*27:0))
  if(saved)c.rotate(Math.cos(time*4.6)*0.08)
  for(const k of [-1,1]){
    oval(c,k*37,85,26,13,gradient(c.createLinearGradient(0,73,0,99),'#ffe582','#ff902a'),k*0.14)
    oval(c,k*67,saved?-1:30,18,47,'#233661',k*(saved?0.95:-0.42))
  }
  oval(c,0,0,75,92,gradient(c.createLinearGradient(-18,-91,15,91),'#4866a2','#172847','#2f4879'))
  oval(c,0,35,60,54,gradient(c.createLinearGradient(-22,10,26,85),'#fffef4','#d4e9ff'))
  for(const k of [-1,1])oval(c,26*k,-17,38,46,'#fffdf7',k*0.18)
  oval(c,0,7,47,21,'#fffdf7')
  for(const k of [-1,1]){
    const x=k*30
    oval(c,x*1.26,3,12,6,'#ff9caa')
    if(saved)glaze(c,x,-9,8,Math.PI+0.22,tau-0.22,4.5,'#192849')
    else{
      oval(c,x,-13,7.5,10,'#122547')
      oval(c,x-2,-17,2.8,3,'#fff')
    }
  }
  oval(c,0,3,13,8,'#ff921f')
  oval(c,0,0,13,5,'#ffd65f')
  c.save();c.rotate(-0.06)
  round(c,-63,24,128,20,10,scarf)
  round(c,20,34,23,37,9,scarf)
  stroke(c,[-51,30,34,30],3,'#ffffff68')
  stroke(c,[24,60,40,60],4,'#ffeca8')
  c.restore()
  oval(c,-16,-84,10,21,'#34558e',-0.79)
  oval(c,2,-85,9,20,'#34558e',0.63)
  c.restore()
}

function crack(piece,x,y){
  piece.age=0
  for(let i=0;i<6;i++){
    const a=i*tau/6+piece.a
    const dx=Math.cos(a),dy=Math.sin(a)
    const p=[x,y]
    for(let k=1;k<7;k++){
      const len=k*(9+i)
      const jag=Math.sin(i+4*k)*6
      p.push(x+dx*len+dy*jag,y+dy*len-dx*jag)
    }
    piece.cracks.push(p)
  }
}

function surface(c,p,t) {
  if(!p.hp&&p.age>0.66)return
  c.save()
  if(!p.hp){
    const s=p.age
    c.globalAlpha=clamp(1.2-s*2,0,1)
    c.translate(s*295*Math.cos(p.a),s*(242*Math.sin(p.a)-220)+s*s*690)
    c.rotate(s*1.48*(Math.cos(p.a)<0?-1:1))
  }
  const a=p.a
  const dx=Math.cos(a),dy=Math.sin(a)
  const edge=p.border.slice(14,20)
  const inset=edge.map(n=>n*0.86)
  c.save();c.translate(0,11)
  path(c,[...edge,edge[4]*0.86,edge[5]*0.86,edge[2]*0.86,edge[3]*0.86,edge[0]*0.86,edge[1]*0.86],
    '#4085d989','#6ab5f8')
  c.restore()
  const glass=gradient(c.createRadialGradient(0,0,0,0,0,163),'#dafcff49','#88ddff5c','#96deff8a','#5bcdf2ed','#e2ffff')
  path(c,p.border,glass,'#f9ffffae',1.6)
  c.clip()
  path(c,[0,0,...edge],'#e1ffff2d')
  path(c,[dx*60,dy*60,...edge.slice(0,4)],'#fffaff48')
  path(c,[dx*57,dy*57,...edge.slice(2)],'#339ef92c')
  path(c,[...edge,...[inset[4],inset[5],inset[2],inset[3],inset[0],inset[1]]],
    gradient(c.createLinearGradient(edge[0],edge[1],edge[4],edge[5]),'#56bded','#d8ffff','#5cc8ee','#397adb'))
  stroke(c,inset,2.8,'#ffffffbd')
  stroke(c,edge,7,'#eaffff')
  for(let i=0;i<8;i++){
    const d=94+41*Math.sin(i*4.9+a*2),b=a+Math.cos(i*8+a)*0.35
    const x=Math.cos(b)*d,y=Math.sin(b)*d
    const r=1+i%4
    if(i===4)star(c,x,y,6+2*Math.sin(t*3+a),'#fff')
    else {
      oval(c,x,y,r,r,'#fff7')
      glaze(c,x,y,r,3.1,5.1,1.2,'#fff')
    }
  }
  if(p.hp<2) {
    const n=clamp(2+Math.ceil(6*p.age/0.17)*2,4,14)
    for(const line of p.cracks) {
      const visible=line.slice(0,n)
      stroke(c,visible,3.5,'#1469acb0')
      stroke(c,visible,1.8,'#fff')
    }
    const hit=p.cracks[0]
    star(c,hit[0],hit[1],13,'#fff')
  }
  c.restore()
}

function mallet(c,x,y,amount) {
  c.save()
  c.translate(x,y)
  c.rotate(0.64+amount*0.33)
  round(c,-6,-23,12,84,6,gradient(c.createLinearGradient(-7,0,7,0),'#a84321','#f8c05b','#b84d26'),'#8e3d24',1.3)
  round(c,-27,-29,54,30,6,gradient(c.createLinearGradient(0,-29,0,0),'#eefcff','#6893c5','#39487d'),'#334878',1.3)
  for(const k of [-1,1])round(c,k*24-5,-32,11,36,4,'#98c6ec','#3a5388',1.7)
  stroke(c,[-15,-24,12,-24],3,'#fff')
  c.restore()
}

export function iceRescue(sfx,earn,variant) {
  const phase=-Math.PI*0.5+variant*0.27
  const pieces=freeze(phase)
  let charge=null,blow=null,strokes=0,cleared=0,last=0
  function strike() {
    const {x,y,age}=charge
    const heavy=age>=0.42
    const dx=x-cx,dy=y-cy
    const angle=Math.atan2(dy,dx)
    let nearest=-Infinity,index=-1
    pieces.forEach((p,i)=>{
      if(!p.hp)return
      const rank=Math.hypot(dx,dy)<32?(heavy?p.hp:3-p.hp):Math.cos(p.a-angle)
      if(rank>nearest){nearest=rank;index=i}
    })
    last=0
    function hit(i,power) {
      const p=pieces[i]
      if(!p.hp)return
      let xx=83*Math.cos(p.a),yy=83*Math.sin(p.a)
      if(i===index&&nearest>0.925){
        xx=clamp(dx*0.79+xx*0.21,-120,120)
        yy=clamp(dy*0.79+yy*0.21,-120,120)
      }
      crack(p,xx,yy)
      p.hp=Math.max(0,p.hp-power)
      if(!p.hp){cleared++;last++}
    }
    hit(index,heavy?2:1)
    if(heavy){hit((index+5)%6,1);hit((index+1)%6,1)}
    strokes++
    blow={x,y,age:0,heavy}
    sfx(last?'glass':'crack',heavy?1.3:1)
    if(last>=3)earn(1)
    if(cleared===6){
      earn(0)
      if(strokes<=3)earn(2)
      sfx('perfect')
    }
  }
  function pointer(type,x,y) {
    if(cleared===6)return
    if(type==='down'&&Math.hypot(x-cx,y-cy)<=168)charge={x,y,age:0}
    if(!charge)return
    if(type==='cancel'){charge=null;return}
    const dx=x-cx,dy=y-cy,ratio=Math.max(1,Math.hypot(dx,dy)/150)
    charge.x=cx+dx/ratio;charge.y=cy+dy/ratio
    if(type==='up'){strike();charge=null}
  }
  function advance(dt) {
    if(charge){
      if(charge.age<0.42&&charge.age+dt>=0.42)sfx('tick')
      charge.age+=dt
    }
    if(blow)blow.age+=dt
    for(const p of pieces)if(p.hp<2)p.age+=dt
  }
  function paint(c,t) {
    const age=blow?.age??1
    const shake=age<0.3?Math.sin(age*109)*Math.exp(-age*12)*(blow.heavy?9:5):0
    c.save()
    c.translate(cx+shake,cy+shake*0.35)
    oval(c,0,113,84,14,'#5299dc56')
    penguin(c,t,cleared===6,variant)
    for(const p of pieces)surface(c,p,t)
    if(!blow&&!charge)mallet(c,100,-77,0)
    if(cleared===6){
      for(let i=0;i<12;i++){
        const a=i*tau/12+t*0.2
        star(c,115*Math.cos(a),117*Math.sin(a),6+3*Math.sin(a*5+t*4),i%2?'#fff':'#ffc63a')
      }
    }
    c.restore()
    if(charge) {
      const u=Math.min(1,charge.age/0.42)
      const {x,y}=charge
      glaze(c,x,y,32,0,tau,6,'#256bc3a3')
      glaze(c,x,y,32,-Math.PI/2,tau*u-Math.PI/2,6,u===1?'#ffd85d':'#fff')
      mallet(c,x+24+21*u,y-18-17*u,u)
      if(u===1)star(c,x,y,17,'#ffeb60')
    } else if(age<0.45) {
      const {x,y}=blow
      const k=age/0.45
      c.save();c.globalAlpha=1-k
      glaze(c,x,y,12+86*k,0,tau,4,'#fff')
      for(let i=0;i<17;i++) {
        const a=tau*i/17,d=(68+13*(i%6))*k
        c.save()
        c.translate(x+Math.cos(a)*d,y+Math.sin(a)*d+136*k*k-90*k)
        c.rotate(a+k*6)
        path(c,[-4,-8,7,2,-4,5],i%2?'#bbf9ff':'#77b9ff','#fff')
        c.restore()
      }
      mallet(c,x+12+20*k,y+12-51*k,k)
      c.restore()
    }
    if(cleared===6) {
      round(c,103,400,184,42,21,'#ffffffed')
      txt(c,'Saved in '+strokes+' hits!',195,421,16,'#056295',800)
    }
  }
  function status() {
    let hint='Tap to chip, hold to charge, release to smash'
    if(cleared===6)hint='Penguin rescued!'
    else if(charge)hint=charge.age>=0.42?'Release for a shockwave!':'Wait for the ring to turn gold'
    else if(blow)hint=last?'Broke '+last+' ! Left:  '+(6-cleared)+' ':'Cracked! Hit it again'
    return {score:cleared+' / 6',progress:cleared/6,hint}
  }
  return {pointer,advance,paint,status,get done(){return cleared===6}}
}
