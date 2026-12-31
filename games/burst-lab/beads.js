import {clamp,tau} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'

const colors=['#ff5288','#ff963b','#ffd438','#13ddb8','#38affd','#af72ff']

export function makeBeads() {
  return {
    beads:colors.map((color,i)=>{
      const a=i*tau/colors.length-Math.PI/2
      return {color,x:89*Math.cos(a),y:7+89*Math.sin(a),age:-1}
    }),
    count:0,drawing:false,trail:[]
  }
}

// 在糖果局部坐标中检测整条指尖路径。低帧率下，一次移动也能划破多颗彩珠。
export function sweep(m,fromX,fromY,toX,toY) {
  const mix=m.mix
  const x=(fromX-m.cx)/m.sx,y=(fromY-m.cy)/m.sy
  const dx=(toX-fromX)/m.sx,dy=(toY-fromY)/m.sy
  const length2=dx*dx+dy*dy
  if(!length2)return 0
  let popped=0
  for(const bead of mix.beads) {
    if(bead.age>=0)continue
    const u=clamp(((bead.x-x)*dx+(bead.y-y)*dy)/length2,0,1)
    if(Math.hypot(bead.x-x-u*dx,bead.y-y-u*dy)>30)continue
    bead.age=0
    mix.count++
    popped++
  }
  const trail=mix.trail
  if(!mix.drawing)trail.length=0
  mix.drawing=true
  if(!trail.length)trail.push({x,y,age:0})
  trail.push({x:x+dx,y:y+dy,age:0})
  if(trail.length>32)trail.shift()
  return popped
}

export function advanceBeads(mix,wall) {
  if(!wall)return
  for(const bead of mix.beads)if(bead.age>=0)bead.age+=wall
  for(const point of mix.trail)point.age+=wall
  while(mix.trail[0]?.age>0.25)mix.trail.shift()
}

export function drawBeads(c,mix,t) {
  const {trail,beads,drawing,count}=mix
  c.save()
  for(let i=1;i<trail.length;i++) {
    const a=trail[i-1],b=trail[i]
    c.globalAlpha=0.85*(1-a.age*4)
    const path=[a.x,a.y,b.x,b.y]
    stroke(c,path,12,colors[i%colors.length])
    stroke(c,path,3,'#fffde9')
  }
  c.globalAlpha=1
  for(let i=0;i<beads.length;i++) {
    const {x,y,color,age}=beads[i]
    if(age<0){
      const r=(drawing||count?17:14)+Math.cos(t*4-i)*1.3
      if(drawing||count)glaze(c,x,y,r+4+3*Math.sin(t*5),0,tau,1.7,'#ffffffa1')
      oval(c,x,y+2,r+1,r+1,'#7519613d')
      oval(c,x,y,r,r,gradient(c.createRadialGradient(x-4,y-6,0,x,y,r),'#fffbdc',color,color,'#81377f9c'))
      glaze(c,x,y,r,0,tau,2,'#fffdf1')
      oval(c,x-4,y-7,5,2.1,'#fff',-0.56)
      star(c,x+3,y+3,r*0.45,'#fff')
    } else {
      const u=Math.min(1,age/0.38)
      glaze(c,0,7,89,(i-1.97)*tau/6,(i-1.03)*tau/6,10,color+'af')
      glaze(c,0,7,92,(i-1.94)*tau/6,(i-1.06)*tau/6,2,'#fff8dcaa')
      if(u<1) {
        c.globalAlpha=1-u
        glaze(c,x,y,16+30*u,0,tau,3,'#fffdf2')
        for(let n=0;n<8;n++){
          const a=n*tau/8+i,d=11+42*u
          star(c,x+d*Math.cos(a),y+d*Math.sin(a),9-u*5,n%2?color:'#fff')
        }
        c.globalAlpha=1
      }
    }
  }
  c.restore()
}
