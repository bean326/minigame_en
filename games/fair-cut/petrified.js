import {dot,path} from './bakery.js'
import {gradient,radial} from './brush.js'

const edge='#39455e',shade='#63738e',light='#e8f5ff'
const sides=[-1,1]

// 裂口背光的一边露出浅色切面。
function fissure(c,d){
  c.save()
  c.translate(.7,.9)
  path(c,d,light)
  c.restore()
  path(c,d,edge)
}

function ears(c,cat){
  for(const s of sides){
    c.save()
    c.scale(s,1)
    if(cat){
      path(c,'M14 -27 Q32 -48 40 -48 Q45 -46 42 -5Z','#b3c6dc',edge,2.7)
      path(c,'M20 -25 L36 -42 L38 -38 L37 -15Z',shade)
      path(c,'M36 -42 L37 -15 L29 -27Z','#879bb7')
      path(c,'M22 -32 Q33 -44 40 -46 L37 -43Z',light)
    }else{
      path(c,'M24 -26 C33 -38 52 -24 55 3 C61 32 38 25 37 9 Q25 -11 24 -26Z',
        gradient(c,39,-27,45,23,'#91a7bf','#677c98','#455573'),edge,2.7)
      path(c,'M26 -24 Q37 -34 48 -13 L37 -21Z','#c6d7e9')
      path(c,'M38 6 L45 -9 L51 11 L46 19Z','#8294ae')
      path(c,'M51 11 L45 -9 L52 -3Z','#96abc5')
    }
    c.restore()
  }
}

function accessory(c,cat){
  c.save()
  if(cat){
    c.translate(-28,-26)
    c.rotate(-.26)
    path(c,'M0 -1 C-6 -11 -14 -10 -13 2 C-14 10 -8 9 0 2 C10 10 14 8 13 -1 C14 -10 8 -10 0 -1Z',
      gradient(c,0,-8,0,7,'#b1c4dc','#50627f'),edge,1.9)
    path(c,'M-12 -4 L-10 -7 L-3 -2 L-9 -4Z M7 -4 L11 -6 L12 -1Z',light)
    path(c,'M0 0 L-10 3 L-8 -1Z M0 0 L10 3 L8 -1Z',edge)
    dot(c,0,0,4.3,edge)
    dot(c,0,-.6,3.1,'#b3c9e1')
    dot(c,-1,-1.6,1.4,light)
  }else{
    c.translate(6,-29)
    c.rotate(.11)
    path(c,'M-11 3 Q-27 -4 -17 -10 Q-14 -16 -9 -12 Q0 -23 9 -12 Q23 -13 18 -5 Q17 -1 11 1 L11 5 L-11 5Z',
      gradient(c,0,-16,5,5,light,'#96aac4'),edge,2)
    path(c,'M-12 0 L11 0 M-3 0 L-5 -6 M4 0 L5 -6',null,shade,1.6)
    path(c,'M-9 -9 Q-2 -20 6 -12 L-1 -13Z M-10 1 L8 1 L-10 3Z','#fff')
  }
  c.restore()
}

function head(c,cat){
  if(cat)ears(c,true)
  path(c,'M-44 -1 Q-40 -33 -9 -32 L9 -32 Q40 -33 44 -1 C60 46 -60 46 -44 -1Z',
    radial(c,-13,-21,61,'#d0e1ef','#a4b6ce','#7187a3'),edge,2.8)
  path(c,'M-43 1 Q-40 -30 -9 -30 L-28 -23 L-34 -11Z',light)
  path(c,'M-43 1 L-34 -11 L-30 9 L-39 19Z','#c5d8e8')
  path(c,'M8 -30 L28 -18 L38 7 L43 0 Q38 -29 8 -30Z','#8ca1bd')
  path(c,'M43 0 L38 7 L24 20 L10 31 Q48 26 43 0Z',shade)
  if(cat){
    path(c,'M-5 -30 L0 -18 L5 -30Z M-16 -29 L-11 -21 L-9 -30Z M16 -29 L11 -21 L9 -30Z',shade)
    path(c,'M-37 18 Q-37 12 -21 10 C-8 9 -9 -13 0 -12 C9 -13 8 9 21 10 Q37 12 37 18 L22 26 L0 30 L-21 27Z','#d0dfeb')
    path(c,'M-34 6 L-52 3 M-34 10 L-51 15 M34 6 L52 3 M34 10 L51 15',null,edge,2.2)
    fissure(c,'M30 -26 L25 -17 L31 -16 L27 -5 L33 -17 L28 -19 L33 -24Z')
  }else{
    ears(c,false)
    dot(c,-15,-3,14,shade,17,.38)
    dot(c,0,13,21,'#d0dfeb',14)
    fissure(c,'M-9 -32 L-6 -24 L-11 -21 L-6 -11 L-8 -21 L-3 -23 L-6 -32Z')
  }
  accessory(c,cat)
  for(const s of sides){
    c.save()
    c.scale(s,1)
    path(c,'M8 -14 Q14 -20 22 -14',null,edge,2.3)
    dot(c,16,0,10.4,edge,10.8)
    dot(c,16,.2,8.5,'#fbfdff',8.9)
    dot(c,16+s*(cat?1.4:-1.4),.5,1.8,'#28344f',2.1)
    c.restore()
  }
  dot(c,0,6,cat?3.7:4.7,edge,2.8)
  dot(c,-1.2,5.2,1,light)
  dot(c,0,18.3,7,light,9.4)
  dot(c,0,17.5,6.6,'#303852',8.8)
  path(c,'M-4 22 Q0 18 4 22 Q0 28 -4 22Z','#8fa3bc')
  fissure(c,'M-31 24 L-23 19 L-26 12 L-21 18 L-13 16 L-21 21 L-28 26Z')
}

function plinth(c,base){
  c.save()
  c.translate(0,base)
  c.save()
  c.scale(1,base/54)
  path(c,'M-26 0 Q-24 -53 0 -51 Q24 -53 26 0Z',shade,edge,2.2)
  path(c,'M-17 -1 L-10 -24 L15 -18 L18 -1Z','#97aac1')
  path(c,'M-16 -19 L0 -6 L16 -19Z',edge)
  c.restore()
  for(const s of sides){
    c.save()
    c.translate(23*s,-4)
    dot(c,0,6,14,'#49354b42',4)
    path(c,'M-11 2 Q-13 -11 0 -11 Q13 -11 11 2 L7 6 L-7 6Z',
      gradient(c,0,-10,3,6,'#c7d6e6','#7b90ac'),edge,2.3)
    path(c,'M-9 -2 Q-7 -10 2 -9 L-5 -6Z',light)
    path(c,'M-3 1 L-3 5 M3 1 L3 5',null,shade,1.6)
    c.restore()
  }
  c.restore()
}

function chips(c,t,base){
  for(let i=0;i<8;i++){
    const f=(t-.06*i)/.55
    if(f<0||f>=1)continue
    const r=(i%3===0?1.1:.7)*(1-f*f)
    c.save()
    c.translate(sides[i%2]*(36+16*f),-15+4*(i%4)-32*f+(base+20)*f*f)
    c.rotate(i+5*f)
    c.scale(r,r)
    path(c,'M-3 0 L0 -4 L4 -1 L2 3 L-2 2Z','#94a6bf',edge,1.2)
    path(c,'M-3 0 L0 -4 L4 -1Z',light)
    dot(c,-6,4,1.4,light)
    c.restore()
  }
}

export function drawStone(c,a){
  const {cat,dir,x,y,scale,ground,stone,u}=a
  const base=(ground-y)/scale,t=u-.12
  c.translate(x,y)
  c.scale(scale,scale)
  c.lineJoin=c.lineCap='round'
  c.translate(1.4*Math.sin(64*t)*Math.max(0,1-3*t),0)
  plinth(c,base)
  head(c,cat)
  chips(c,t,base)
  c.translate(dir*46,-37)
  c.rotate(dir*.32)
  const pop=.85+.32*Math.sin(stone*Math.PI)
  c.scale(pop,pop)
  path(c,'M-4 2 L-6 -11 Q-6 -17 0 -17 Q6 -17 6 -11 L4 2Z','#ffb42b','#fffdef',2.6)
  dot(c,0,8,5,'#fffdef')
  dot(c,0,8,3.4,'#fb873b')
}
