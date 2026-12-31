import {tau} from './candy.js'

export function gradient(g, ...colors) {
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color))
  return g
}

export function oval(c,x,y,w,h,color,a=0) {
  c.beginPath()
  c.ellipse(x,y,w,h,a,0,tau)
  c.fillStyle=color
  c.fill()
}

export function stroke(c,points,width,color) {
  c.beginPath()
  c.moveTo(points[0],points[1])
  for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
}

export function star(c,x,y,size,color) {
  c.beginPath()
  c.moveTo(x,y-size)
  c.quadraticCurveTo(x+size*0.1,y-1,x+size*0.8,y)
  c.quadraticCurveTo(x+size*0.1,y+1,x,y+size)
  c.quadraticCurveTo(x-size*0.1,y+1,x-size*0.8,y)
  c.quadraticCurveTo(x-size*0.1,y-1,x,y-size)
  c.fillStyle=color
  c.fill()
}

export function glaze(c,x,y,r,start,end,width,col) {
  c.beginPath()
  c.arc(x,y,r,start,end)
  c.lineWidth=width
  c.strokeStyle=col
  c.stroke()
}

export function bubble(c,x,y,r,p) {
  oval(c,x,y,r,r,gradient(c.createRadialGradient(x-r*0.22,y-r*0.25,0,x,y,r),'#ffffff19','#ffffff66',p.rim+'91'))
  oval(c,x-r*0.38,y-r*0.45,r*0.31,r*0.2,'#fffffff0',-0.58)
  oval(c,x+r*0.3,y+r*0.64,r*0.28,r*0.12,'#ffffffc9',-0.37)
}

// 材料切片会随夹心轻微漂浮，同一图案也用在配方选择器里。
export function ingredient(c,core,x,y,r,angle=0) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(r/20,r/20)
  if(core===0) {
    const peach=gradient(c.createRadialGradient(-9,-9,2,0,0,23),'#fff8bd','#ffa57d','#ff3771','#c32067')
    c.beginPath()
    c.moveTo(-1,-11)
    c.bezierCurveTo(24,-25,25,10,2,19)
    c.bezierCurveTo(-23,21,-26,-11,-11,-14)
    c.quadraticCurveTo(-4,-15,-1,-11);c.closePath()
    c.fillStyle=peach;c.fill()
    c.lineWidth=1.3;c.strokeStyle='#fff4d4cc';c.stroke()
    c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(6,-5,2,5)
    c.strokeStyle='#d02a608c';c.stroke()
    oval(c,-10,-6,5,2.2,'#fffadcdb',-0.7)
    oval(c,6,-16,9,4,gradient(c.createLinearGradient(0,-20,3,-11),'#deff97','#30bd74'),-0.37)
    stroke(c,[0,-11,8,-17],1.25,'#489659')
  } else if(core===1) {
    oval(c,0,0,19,19,'#ff7b16')
    oval(c,0,0,17.2,17.2,'#fff6b6')
    for(let i=0;i<8;i++){
      c.rotate(tau/8)
      c.beginPath();c.moveTo(2,1);c.arc(0,0,15,0.06,tau/8-0.06);c.closePath()
      c.fillStyle=i%2?'#ffb421':'#ff9516';c.fill()
      stroke(c,[7,3,12,5],1.7,'#fffeb58f')
    }
    oval(c,-7,-10,6,2,'#fff6d599',-0.6)
  } else if(core===2){
    for(let i=0;i<2;i++){
      c.save();c.rotate(i===0?0.44:-0.65)
      if(i===1)c.scale(0.72,0.84)
      c.beginPath()
      c.moveTo(0,11);c.bezierCurveTo(-13,-1,-12,-13,4,-20)
      c.bezierCurveTo(15,-10,14,4,0,11);c.closePath()
      c.fillStyle=gradient(c.createLinearGradient(-4,-17,5,6),'#cdffa1','#2bce90','#027b77');c.fill()
      stroke(c,[0,12,3,-16],1.5,'#e1ffbd')
      for(let n=0;n<3;n++){
        const y=5-n*6
        stroke(c,[-6+n,y-6,n+1,y,7,y-5],0.85,'#e3ffbfbb')
      }
      c.restore()
    }
    stroke(c,[5,10,2,16],1.7,'#038c83')
  } else if(core===3){
    oval(c,0,0,14,14,gradient(c.createRadialGradient(-5,-6,1,0,0,15),'#fffad8','#ffc268','#ec6c80'))
    c.beginPath();c.ellipse(0,0,21,5,-0.35,0,Math.PI)
    c.lineWidth=3.5;c.strokeStyle='#fff5b4';c.stroke()
    star(c,9,-15,5,'#fff')
  } else if(core===4){
    for(let i=0;i<3;i++){
      const dx=i===2?0:i===1?8:-8,dy=i===2?7:-6
      c.beginPath()
      for(let j=0;j<6;j++){
        const a=j*tau/6+Math.PI/6
        c.lineTo(dx+Math.cos(a)*8.5,dy+Math.sin(a)*8.5)
      }
      c.closePath()
      c.fillStyle=gradient(c.createLinearGradient(dx,dy-8,dx,dy+8),'#fff681','#ff971f','#c15b13')
      c.fill()
      c.lineWidth=1.6;c.strokeStyle='#fff9ce';c.stroke()
    }
  } else if(core===5){
    for(let n=0;n<6;n++){
      c.rotate(tau/6)
      stroke(c,[0,0,0,-18],2.1,'#fff')
      stroke(c,[-6,-15,0,-9,6,-15],1.8,'#b9fffd')
    }
  } else {
    for(const [i,col] of ['#ff84bf','#ffeeb6','#59f2fb','#c897ff'].entries())
      glaze(c,0,4,17-i*3.8,Math.PI,tau,4,col)
    oval(c,-12,6,8,5,'#fff')
    oval(c,12,6,8,5,'#fff')
  }
  c.restore()
}
