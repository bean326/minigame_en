import { round } from '../../shared/paint.js'

const tau = 2 * Math.PI
const brown = '#62392b'
export const ink = brown, red = '#df5043'

export function dot(c, x, y, r, fill, ry = r, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, r, ry, angle, 0, tau)
  c.fillStyle = fill
  c.fill()
}

export function trace(c, points) {
  c.beginPath()
  for (const [x,y] of points) c.lineTo(x, y)
  c.closePath()
}

export function path(c, d, color, edge, size = 2) {
  const p = new Path2D(d)
  if (color) {
    c.fillStyle = color
    c.fill(p)
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = size
    c.stroke(p)
  }
}

export function radial(c, x, y, r, center, edge) {
  const paint = c.createRadialGradient(x, y, 0, x, y, r)
  paint.addColorStop(0, center)
  paint.addColorStop(1, edge)
  return paint
}

export function ring(c, radius, count, draw, start = 0) {
  c.save()
  c.rotate(start)
  for (let i = 0; i < count; i++) {
    c.save()
    c.translate(0, -radius)
    draw(i)
    c.restore()
    c.rotate(tau / count)
  }
  c.restore()
}

export function shine(c,x,y,r,color) {
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  path(c, 'M0 -1 Q.13 -.14 .83 0 Q.13 .14 0 1 Q-.13 .14 -.83 0 Q-.13 -.14 0 -1Z', color)
  c.restore()
}

function leaf(c) {
  path(c,'M0 0 Q-15 -14 0 -34 Q20 -10 0 0',radial(c,-3,-28,33,'#c0ed58','#278050'),'#4c8749',0.7)
  path(c,'M0 -2 L0 -30 M-5 -12 L0 -8 L6 -15 M-4 -21 L0 -16 L5 -22',null,'#f1ff936d',1)
}

function berry(c, scale = 1) {
  c.save()
  c.scale(scale, scale)
  dot(c, 1, 4, 18, '#8d291d48', 21)
  const skin = radial(c,-6,-7,28,'#ffb6a6','#b90d2b')
  skin.addColorStop(0.34,'#ff5248')
  skin.addColorStop(0.7,'#f1203c')
  path(c,'M-1 -21 C-10 -21 -20 -5 -18 6 C-17 22 15 25 18 6 C19 -7 7 -21 -1 -21Z',skin,'#b61e34',0.9)
  for(let j=0;j<=4;j++) {
    const half=1+j*0.32
    for(let k=0;k<=Math.floor(half*2);k++) {
      const x=(k-Math.floor(half*2)/2)*6.1, y=-14+6*j+(x*x*0.019)
      dot(c,x,y,1.35,'#95042866',2,x/24)
      dot(c,x-.27,y-.4,.77,'#ffdd84',1.25,x/24)
    }
  }
  path(c,'M-12 -4 Q-9 -15 -2 -16 Q-10 -7 -8 -5Z', '#fff8eebf')
  path(c,'M-16 4 Q-17 9 -11 13 M3 -18 Q13 -12 15 -3',null,'#ffe1dc95',1.2)
  dot(c,-6,-9,2,'#fff')
  dot(c,-13,-1,1.1,'#fff')
  path(c, 'M-2 17 Q-15 19 -16 10 L-7 14 Q-9 8 -6 5 L0 13 L7 6 L6 14 L16 11 Q12 21 1 18 L1 22 L-2 22Z', '#3b8b51')
  path(c, 'M-4 15 L-6 10 L2 15 L12 13 L4 17Z','#92c151')
  c.restore()
}

function cream(c) {
  dot(c, 1, 2, 20, '#b04c2b52')
  dot(c,0,0,18,'#ffd89e')
  ring(c, 0, 7, () => {
    path(c,'M-3 -1 C-16 -10 -4 -27 8 -17 Q-2 -17 3 -7 L0 0Z',
      radial(c,-3,-13,12,'#ffffff','#edc293'))
    path(c,'M-6 -7 Q-10 -17 1 -18',null,'#ffffff98',1.7)
  })
  dot(c,0,0,8.5,radial(c,-2,-1,11,'#fffff4','#ffd89e'))
  path(c,'M-4 3 Q-7 -4 5 -7 Q1 -4 4 0Z','#fff')
}

function blueberry(c) {
  dot(c,0,1,10,'#b54f4544')
  dot(c,0,0,9,radial(c,-3,-4,13,'#9897d5','#413566'))
  dot(c,0,0,3.5,'#393454')
  dot(c,-4,-5,2,'#dee2ff',1.3,-0.5)
}

function cake(c, chocolate) {
  dot(c,0,0,128,radial(c,-21,-29,177,'#fff6db','#ebb06e'))
  ring(c,115,52,() => dot(c,0,0,10,radial(c,-1,-6,17,'#fffdef','#ffcb90')))
  dot(c,0,0,113,'#f5b678')
  dot(c,0,0,110,'#fff5c8')
  dot(c,0,0,94,chocolate?'#ad6636':'#ffceb0')
  dot(c,0,0,82,chocolate?'#632313':'#ca4930')
  const jelly=radial(c,-21,-26,99,'#ff9981','#c61540')
  jelly.addColorStop(0.5,'#fc4e56')
  dot(c,0,0,80,chocolate?radial(c,-51,-59,142,'#bd7651','#461e24'):jelly)
  ring(c,66,22,i=>{
    dot(c,0,0,3+i%2,'#ab192662',6)
    dot(c,0,-2,1.3,'#ffd6a1')
  })
  dot(c,0,0,58,'#ffd7a8')
  dot(c,0,0,55,chocolate?radial(c,-20,-32,113,'#aa5d46','#551822'):radial(c,-22,-34,80,'#fffbee','#ffddbd'))
  ring(c,99,16,i=> {
    if (i % 2) cream(c)
    else if(chocolate) {
      c.rotate(0.35)
      round(c,-14,-16,28,34,4,'#502722')
      round(c,-14,-18,28,32,4,'#99563a')
      round(c,-10,-14,20,24,3,radial(c,-6,-12,25,'#9b583d','#5a2b21'),'#592d20',1.2)
      path(c,'M-8 -7 Q-8 -12 -4 -12 L6 -12',null,'#cd8356',1.7)
    }
    else { c.rotate(i%4?-0.12:0.13);berry(c,1.09) }
  })
  ring(c,75,16,i=> {
    if (i % 2) blueberry(c)
    else {
      dot(c,-9,2,4,radial(c,-10,1,6,'#fff9cb','#dc802a'))
      dot(c,-10,1,1.6,'#fff9cb')
    }
  }, 0.1)
  ring(c,60,25,i=>{
    c.rotate(i * 1.23)
    dot(c,0,0,1.45,['#ffd0ba','#ffcb78','#fff5c9','#ffbca6'][i%4],2+i%3)
  })
  ring(c,24,3,()=>{
    c.save()
    c.rotate(0.64)
    leaf(c)
    c.rotate(-1.01)
    leaf(c)
    c.restore()
    c.rotate(2.97)
    berry(c,1.19)
  }, 0.28)
  ring(c,41,3,()=>blueberry(c),1.42)
  ring(c,53,6,()=>dot(c,0,0,3,'#fffeed'))
  dot(c, 0,0,6,radial(c,-2,-2,8,'#fffddd','#db8129'))
}

function cookie(c, seeds) {
  c.fillStyle = radial(c,-15,-25,151,'#ffe7ad','#cc762f')
  c.fillRect(-140,-140,280,280)
  for (let i=0;i<109;i++) {
    const [x,y] = seeds(i,105)
    dot(c,x,y,1+i%3,'#ad502f3d')
    dot(c,x,y-2,1+i%2,'#fff0bd')
  }
  ring(c,84,9,()=>dot(c,0,0,10,radial(c,-3,-5,16,'#ac6746','#4f2b2a'),8,0.32))
  ring(c,42,5,()=>dot(c,0,0,9,'#77392d',12,-0.43))
  dot(c,0,0,10,'#6b3726')
}

function topping(c) {
  dot(c,1,2,19,'#973a2395')
  dot(c,0,0,18,'#b3321f')
  dot(c,0,0,16,radial(c,-7,-9,25,'#fc8757','#d33220'))
  ring(c,11.5,7,i=>dot(c,0,0,i%2?2:1.5,'#ffc38b',2.4,i))
  dot(c,0,0,3,'#ffb788')
  path(c,'M-12 -4 Q-9 -12 -3 -12',null,'#ffd8a9b3',2)
}

function flavor(c, model) {
  const seeds = (i, r) => {
    const d = Math.sqrt((i*0.738)%1) * r
    return [d*Math.cos(i*4.34), d*Math.sin(i*4.34)]
  }
  c.fillStyle = '#e89c44'
  c.fillRect(-150,-150,300,300)
  switch (model.kind) {
    case 'cake': cake(c,model.triple); break
    case 'cookie': cookie(c,seeds); break
    case 'donut': {
      dot(c,0,0,120,radial(c,-44,-57,165,'#ffe3a0','#b85017'))
      dot(c,0,0,112,radial(c,-42,-46,176,'#ffd4dc','#db3770'))
      ring(c,99,27,i=>dot(c,0,0,8+i%4,'#fe7e98',11+i%8,0.08))
      dot(c,0,0,105,radial(c,-42,-46,176,'#ffd4dc','#fe7e98'))
      path(c,'M-99 -24 Q-93 -74 -43 -94 M37 93 Q82 77 95 38',null,'#fff0ea9e',5)
      ring(c,87,50,i=>{
        c.rotate(i*1.34)
        dot(c,0,i%3*6-6,2,['#fff','#ffe06a','#7defc7','#ac4c4e'][i%4],5)
      })
      dot(c,24,-11,54,radial(c,24,-11,57,'#90260f','#ffd694'))
      c.translate(-60,-21)
      c.rotate(-0.45)
      leaf(c)
      cream(c)
      dot(c,0,0,14,radial(c,-5,-8,19,'#ffb5b2','#bb1033'))
      path(c,'M0 -4 Q-4 -24 14 -41',null,'#724622',2.1)
      dot(c,-7,-4,2.7,'#fffbe4')
      break
    }
    case 'egg':
      c.fillStyle=radial(c,-16,-22,140,'#ffffff','#ffeeb6')
      c.fillRect(-144,-144,288,288)
      trace(c,model.layers[0])
      c.lineWidth=10
      c.strokeStyle='#d579219a'
      c.stroke()
      for(let i=0;i<99;i++) {
        const [x,y]=seeds(i,109)
        dot(c,x,y,1+i%4,'#d7852850')
        dot(c,x-0.6,y-0.6,0.6+i%4,'#ffffffbd')
      }
      for(const [x,y,r] of [[-40,16,34],[28,32,28]]) {
        dot(c,x+2,y+4,r,'#d37e3a80')
        dot(c,x,y,r,radial(c,x-6,y-12,1.43*r,'#fff04c','#f78800'))
        dot(c,x-10,y-15,8,'#ffffffd9',3.8,-.56)
        dot(c,x-18,y-8,2,'#fff')
      }
      for(let i=0;i<31;i++) {
        const [x,y]=seeds(i,86)
        dot(c,x,y,1.5,i%2?'#75af5c':'#63473a',i%2?4.5:1.3,i)
      }
      break
    case 'fish':
      c.fillStyle=radial(c,-26,-30,142,'#ffd578','#aa4717')
      c.fillRect(-150,-150,300,300)
      trace(c,model.layers[0])
      c.lineWidth=15
      c.strokeStyle='#7f360f70'
      c.stroke()
      path(c,'M-51 -84 Q-8 0 -51 84',null,'#a74917',8)
      path(c,'M-51 -84 Q-8 0 -51 84',null,'#ffc75f',4)
      dot(c,-76,-12,19,'#aa4e1d')
      dot(c,-76,-12,15,'#ffcf6c')
      dot(c,-76,-12,10,brown)
      dot(c,-80,-16,3,'#fff')
      path(c,'M-118 9 Q-99 22 -88 7 M66 0 L121 0 M62 -9 L114 -39 M62 9 L114 39',null,'#8b3e19',5)
      for(let x=0;x<3;x++)for(let y=-3;y<=3;y++) {
        c.save()
        c.translate(-20+x*23,y*28+(x%2)*14)
        path(c,'M0 -14 C28 -14 28 14 0 14',null,'#ab4e1b',5)
        path(c,'M0 -10 C19 -11 19 8 3 10',null,'#ffcf61',2.4)
        c.restore()
      }
      path(c,'M-39 14 Q-5 -1 5 30 Q-29 31 -39 14','#eda443','#96400f',4)
      break
    case 'pancake':
      dot(c,0,0,119,radial(c,-4,-10,124,'#fa962d','#ffdc89'))
      dot(c,0,0,108,radial(c,-17,-32,131,'#ffd180','#c76524'))
      for(let i=0;i<127;i++){
        const [x,y]=seeds(i,112)
        dot(c,x,y,0.6+i%3,'#973d1355')
      }
      ring(c,0,7,i=>dot(c,0,19,22,'#a8311099',i%2===0?82:99,0.21))
      dot(c,0,0,55,radial(c,-15,-21,78,'#ec8f27','#ad4017'))
      path(c,'M-39 29 Q-14 56 16 46 M16 -43 Q44 -37 48 -4',null,'#ffc76d',3)
      c.save()
      c.rotate(-0.29)
      round(c,-13,-17,40,35,5,'#f3ac43')
      round(c,-13,-21,40,35,5,'#ffed96')
      path(c,'M-8 -7 Q-10 -17 -1 -17 L10 -17',null,'#fffce6',3)
      c.restore()
      for(const [x,y,r] of model.berries) {
        c.save()
        c.translate(x,y)
        dot(c,0,0,r,'#ffeb9f')
        c.scale(2,2)
        blueberry(c)
        c.restore()
      }
      break
    case 'paw':
      c.fillStyle=radial(c,-9,-26,147,'#fff8cd','#d47b2e')
      c.fillRect(-145,-145,290,290)
      trace(c,model.layers[0])
      c.lineWidth=20
      c.strokeStyle='#a95928'
      c.stroke()
      c.lineWidth=13
      c.strokeStyle='#d68138'
      c.stroke()
      for(let i=0;i<113;i++){
        const [x,y]=seeds(i,106)
        dot(c,x,y,0.8+i%2,'#9551185c')
      }
      for(const [x,y] of [[-62,-22],[-23,-55],[23,-55],[62,-22]]) {
        dot(c,x,y,19,'#8a392a',24,x/90)
        dot(c,x,y-4,15,radial(c,x-3,y-11,22,'#ffbfac','#ee6064'),20,x/90)
        dot(c,x-5,y-10,4,'#fff3d7')
      }
      path(c,'M0 0 C-32 0 -81 72 -36 70 Q0 58 36 70 C81 72 32 0 0 0',
        radial(c,-16,18,65,'#ffbfac','#ee6064'),'#8a392a',5)
      path(c,'M-34 34 Q-19 12 -5 11',null,'#ffe8de',5)
      break
    case 'star': {
      const sky=radial(c,-44,-52,164,'#8ceded','#442483')
      sky.addColorStop(0.4,'#5a72cc')
      sky.addColorStop(0.75,'#904cc4')
      c.fillStyle=sky
      c.fillRect(-145,-145,290,290)
      trace(c,model.layers[0])
      c.strokeStyle='#facb7b'
      c.lineWidth=12
      c.stroke()
      path(c,'M-112 63 Q-74 2 -18 -16 Q35 -35 124 -89',null,'#ffc0e953',25)
      path(c,'M-112 63 Q-74 12 -18 1 Q35 -9 124 -62',null,'#acebf970',7)
      for(let i=0;i<83;i++) {
        const [x,y]=seeds(i,118)
        if(i%7)dot(c,x,y,1+i%2,'#fff3d4c9')
        else shine(c,x,y,9,'#fff')
      }
      break
    }
    case 'pizza':
      dot(c,0,0,126,radial(c,0,0,126,'#ffdf94','#a85522'))
      ring(c,113,27,i=>dot(c,0,0,11+i%3,radial(c,-1,-7,16,'#ffd983','#c97525'),11))
      dot(c,0,0,109,'#ce462a')
      dot(c,0,0,101,radial(c,-21,-40,147,'#ffeb83','#f89b32'))
      ring(c,93,16,()=>dot(c,0,0,13,'#ffbf4f'))
      for(let i=0;i<125;i++){
        const [x,y]=seeds(i,110)
        dot(c,x,y,i%4+1,['#c34f259d','#ffeb9799','#b432189d'][i%3],3,i)
      }
      ring(c,74,8,()=>topping(c))
      ring(c,32,3,()=>topping(c),0.1)
      ring(c,55,7,()=>{
        c.save()
        c.translate(0,9)
        c.rotate(0.65)
        c.scale(0.8,0.85)
        leaf(c)
        c.restore()
        dot(c,-18,-2,7,'#562a19')
        dot(c,-18,-3,4,'#f5b53a')
        dot(c,-22,-6,1.7,'#c28369')
      },0.42)
      break
    case 'moon':
      for (let i=-2;i<=2;i++) {
        c.save()
        c.translate(-80 + i*i*16, i*40)
        c.rotate(i * 0.46)
        const butter = c.createLinearGradient(-8,-32,7,35)
        butter.addColorStop(0,'#ffe48c')
        butter.addColorStop(0.4,'#fbad40')
        butter.addColorStop(1,'#bc551e')
        dot(c,50,0,83,butter,33)
        path(c,'M-8 -12 Q32 -29 80 -21 M-18 -4 Q7 -14 34 -15',null,'#ffe194',3.5)
        c.restore()
      }
      for(let i=0;i<50;i++) {
        const [x,y]=seeds(i,106)
        dot(c,x-35,y,2.2,'#fff5c1',4.8,i)
      }
      break
    case 'bar':
      c.fillStyle='#522a22'
      c.fillRect(-120,-95,240,190)
      for(let i=0;i<5;i++) for(let j=0;j<4;j++) {
        const x=i*45-111,y=j*45-89
        round(c,x,y,42,42,6,'#794432')
        round(c,x+2,y+2,36,35,6,'#b37351')
        round(c,x+6,y+6,31,31,6,'#8a5039')
        dot(c,x+16,y+4,8,'#ffc09b',1.5)
      }
      trace(c,model.layers[1])
      c.fillStyle=radial(c,-57,-27,104,'#deea8d','#87a541')
      c.fill()
      c.strokeStyle='#ffedbc'
      c.lineWidth=3
      c.stroke()
      for(let i=0;i<23;i++) {
        const [x,y]=seeds(i,32)
        dot(c,x-51,y*1.72,3.7,'#779135',6,i)
        dot(c,x-51,y*1.72,2.8,'#aac850',4.8,i)
        dot(c,x-51,y*1.72,1,'#fff190',3,i)
      }
      path(c,'M-82 -27 Q-72 -52 -57 -57',null,'#fffcd8',4)
      break
    case 'melon':
      dot(c,0,-52,133,'#338258')
      dot(c,0,-52,123,'#b8db81')
      dot(c,0,-52,118,'#fff7c5')
      dot(c,0,-52,112,radial(c,0,-52,119,'#ff9680','#f63747'))
      for(let i=0;i<117;i++){
        const [x,y]=seeds(i,108)
        dot(c,x,y-52,1+i%3,'#ffdfaf46',2,i)
      }
      c.save()
      c.translate(0,-52)
      const pit=()=>{
        path(c,'M0 -8 C-12 10 12 10 0 -8','#512627')
        dot(c,-1.6,1.2,0.8,'#ffbb91',1.9,-0.1)
      }
      ring(c,88,18,pit,0.14)
      ring(c,50,12,pit,0.24)
      ring(c,128,21,()=>dot(c,0,0,6,'#247045',1.8,.15))
      path(c,'M-100 11 Q-99 29 -87 44 M18 99 Q47 95 68 76',null,'#ffa698bd',3)
      c.restore()
      break
    case 'tower':
      for(let i=0;i<3;i++) {
        const y = 26-i*62
        const colors=['#ba6e43','#f49488','#a3be6d']
        const stripe=c.createLinearGradient(0,y,0,y+64)
        stripe.addColorStop(0,colors[i])
        stripe.addColorStop(.33,['#834429','#cf495f','#789537'][i])
        stripe.addColorStop(.72,colors[i])
        stripe.addColorStop(1,['#8a4b30','#df6867','#798e39'][i])
        c.fillStyle=stripe
        c.fillRect(-112,y,224,66)
        c.fillStyle='#ffefd7'
        c.fillRect(-112,y+36,224,12)
        c.fillRect(-112,y,224,12)
        for(let x=-105;x<=110;x+=21) {
          dot(c,x,y+11,11,radial(c,x-1,y+7,16,'#fffdf2','#f8d9a8'))
          dot(c,x,y+42,3,colors[(i+1)%3])
          dot(c,x,y+56,2.4,'#fff1beb5')
        }
        for(let side of [-1,1]) {
          c.save()
          c.translate(side*31,y+31)
          blueberry(c)
          if(i!==2) {
            c.translate(side*27,0);c.scale(.55,.55);cream(c)
          }
          c.restore()
        }
        c.save()
        c.translate(0,y+33)
        berry(c,0.71)
        c.restore()
      }
      break
    case 'steak':
      c.fillStyle=radial(c,-23,-21,171,'#db8250','#66261f')
      c.fillRect(-140,-140,280,280)
      trace(c,model.layers[0])
      c.lineWidth=19
      c.strokeStyle='#eaac75'
      c.stroke()
      for(let i=-2;i<=2;i++) for(const dir of [-1,1]) {
        c.save()
        c.rotate(dir*0.64)
        round(c,-145,i*42-4,290,8,4,'#60231999')
        round(c,-145,i*42+4,290,2,1,'#ffd69654')
        c.restore()
      }
      for(let i=0;i<82;i++) {
        const [x,y]=seeds(i,94)
        dot(c,x,y,i%3+0.67,i%2?'#f5dca1':'#3b2323',2.4,i)
      }
      c.save()
      c.translate(-18,59)
      c.rotate(0.88)
      path(c,'M0 -83 Q-3 -35 2 0',null,'#6a8637',2.1)
      for(let i=0;i<12;i++) {
        for(let side of [-1,1])dot(c,side*4-1,-10-i*6,2,i%2?'#8caf47':'#5d8133',9,side*.57)
      }
      c.restore()
      c.rotate(0.42)
      round(c,-25,-25,50,50,9,'#fac853')
      round(c,-25,-29,50,46,9,'#ffed8c')
      path(c,'M-18 -13 Q-16 -22 -10 -21 L7 -21',null,'#fffad6',4)
      break
  }
}

export function food(c, model) {
  c.save()
  trace(c,model.layers[0])
  c.clip()
  flavor(c,model)
  c.restore()
  // 甜甜圈的镂空路径含折返线，描边只画内圈与外圈。
  if(model.kind==='donut') {
    for(const [x,y,r] of [[0,0,121],[24,-11,47]]) {
      c.beginPath()
      c.arc(x,y,r,0,tau)
      c.lineWidth=1.5
      c.strokeStyle='#a9563099'
      c.stroke()
    }
  } else {
    trace(c,model.layers[0])
    c.lineWidth=1.7
    c.strokeStyle='#a9563099'
    c.stroke()
  }
}
