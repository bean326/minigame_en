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

export function room(c) {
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
  plate(c)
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

function face(c, kind, ear) {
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

function heart(c,x,y,r,color) {
  c.save()
  c.translate(x,y)
  c.scale(r/14,r/14)
  path(c,'M0 14 C-32 -4 -10 -23 0 -10 C10 -23 32 -4 0 14Z',color,'#fffcde',2.8)
  dot(c,-8,-6,2.3,'#fff6d8')
  c.restore()
}

// 不同顾客分别歪头、垂耳或蹦跳，眼睛跟随刀尖。
export function pet(c, kind, x, t, mood, gaze, r, tracking) {
  const cat = kind === 'cat', dog = kind === 'dog'
  const idle = Math.sin(t*2.6+x*0.09), wobble=Math.sin(t*(dog?9:6)+x)
  const stuffed=mood===3
  const hop = stuffed?-2+Math.max(0,wobble)*3:mood>0 ? Math.abs(wobble)*6 : 0
  const y = 189 + idle*2-hop+(mood<0?5:0)
  const ear=mood<0?-2 : mood>0?wobble*3:tracking?1.5:idle
  c.save()
  c.translate(x,y)
  c.scale(r,r)
    if(stuffed)c.scale(1.06+.015*idle,.95)
  c.rotate(0.031*idle + (mood<0 ? (cat?-0.12:0.12) : tracking ? gaze*0.12 : 0))
  dot(c,0,23,28,brown,11)
  face(c,kind,ear)
  const blinking = (t + x/55)%4.9 < 0.13
  for(const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    dot(c,28,8,9,radial(c,28,8,10,'#ff846eaa','#ff786c0d'),6)
    path(c,'M26 7L25 10 M30 7L29 10',null,'#e3695377',1.4)
      if(stuffed) {
        dot(c,25,10,12,'#ffb09099',9)
        path(c,'M22 -5 L11 -1 L22 1',null,brown,2.9)
        path(c,'M29 4 Q39 12 27 17',null,'#df7046',1.6)
      } else if (blinking || (mood > 0 && mood!==2)) {
      path(c,'M10 0 Q16 -10 22 0',null,brown,3)
    } else {
      const sx=16+gaze*2.5*side
      const wide=tracking || mood<0 || mood===2
      dot(c,sx,0,wide?7:6,'#422a25',wide?8:7)
      dot(c,sx,4.2,3,'#b9663a',1.8)
      if(mood===2)shine(c,sx,0,6,'#ffe270')
      else {
        dot(c,sx-side*1.5,-2.5,2.2,'#fff')
        dot(c,sx+side*2,0,1,'#fff')
      }
      if (mood<0) {
        path(c,'M9 -13 Q14 -9 22 -11',null,brown,2.4)
        dot(c,sx,6,4.5,'#a6f2ff',2.5)
        dot(c,sx+1,8+(t*21)%12,2.5,'#77cbd8',3.3)
      }
    }
    c.restore()
  }
    if(stuffed) {
      path(c,'M-7 14 Q-3 11 0 14 Q4 16 7 13',null,brown,2.5)
    } else if (mood>0) {
    path(c,'M-10 11 Q0 14 10 11 Q6 25 0 24 Q-6 25 -10 11','#95302c',brown,2)
    dot(c,0,20,5,'#ff8d83',dog ? 5+1.1*idle : 3)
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
  for(const side of [-1,1]) {
    const dx=x+side*23*r, dy=220-(mood>0?Math.max(0,wobble*side)*6:0)
    dot(c,dx,225,13*r,'#6b21172c',9*r)
    dot(c,dx,dy,13*r,brown,11*r)
    dot(c,dx,dy,10.6*r,cat?'#fff3dd':dog?'#fcd9a6':'#fff9ed',8.4*r)
    path(c,`M${dx-3} ${dy+4}v3 M${dx+3} ${dy+4}v3`,null,'#d08c68',1.35)
  }
    if(stuffed) {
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
