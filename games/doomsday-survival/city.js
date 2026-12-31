import { brush } from './art.js'

const skies = [
  ['#244048','#ff9554','#ffce84','#7d5040','#512f2c'],
  ['#52625e','#ee8248','#f9b665','#a44b35','#532f29'],
  ['#314966','#86b6ba','#f4d9b4','#527083','#2b4456'],
  ['#322f4c','#cd6860','#ffc37d','#915151','#523446'],
  ['#1a303f','#4d7877','#aec1a4','#436461','#1e373c'],
  ['#274143','#d8a364','#ffde8c','#997152','#493e36'],
  ['#111628','#39415d','#966e68','#3c3544','#302637'],
  ['#426e78','#eea972','#f8dc9d','#996d4e','#65494a'],
]

export function traveller(c, x, y, scale, t, dog, marching=false) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  const {p,l,o,b} = brush(c)
  const black = '#0a191d'
  // 迎风的外套、旧登山包与围巾
  if(marching){
    const glow=c.createRadialGradient(18,-44,0,15,-44,72)
    glow.addColorStop(0,'#ffdc92b0')
    glow.addColorStop(1,'#f4b76400')
    o(15,-44,72,72,glow)
    for(const side of [-1,1]){
      const stride=side*Math.sin(5*t)
      c.save();c.translate(-3,-34);c.rotate(.42*stride)
      l('M0 0L2 15L-3 29L3 30',side>0?black:'#293c42',10)
      l('M4 13L1 24','#b58a52',1.4)
      c.restore()
    }
  }else p('M-11 -38L9 -40L14 -19L17 -4L22 0L8 0L1 -23L-3 -30L-8 -7L-6 0L-20 0L-16 -6Z',black)
  c.translate(0,marching?-Math.abs(Math.sin(t*5))*2:.9*Math.sin(t*1.9))
  c.rotate(.017 * Math.sin(t * 1.3))
  p('M-7 -71Q-12 -79 -7 -86L2 -90L10 -87L13 -81L10 -81L12 -76L10 -75L8 -69L6 -68L15 -61L16 -47L20 -39L16 -35L11 -39L12 -29L-3 -31L-18 -27L-12 -51L-14 -62Z',black)
  p('M-8 -83Q-7 -92 3 -91L11 -86L20 -85L16 -83Z','#243033')
  l('M-6 -88L2 -91L10 -88L13 -85L19 -85M7 -68L15 -61L16 -49L20 -40','#ffc475',1.5)
  b(-24,-64,20,27,5,black)
  p('M-22 -59L-17 -65L-8 -65L-6 -42L-13 -37L-21 -40Z','#26353a')
  b(-25,-67,21,6,2,'#46453c',black,1.4)
  l('M-19 -65V-55M-11 -65V-55M-22 -51L-10 -52M-21 -44L-10 -45',black,1.5)
  l('M-21 -65L-25 -78',black,2)
  p('M-9 -71L9 -68L8 -63L-7 -66Z','#e96936')
  const gust = Math.sin(t*3) * 4
  c.fillStyle='#e96936'
  c.beginPath()
  c.moveTo(-5,-70)
  c.bezierCurveTo(-18,-77+gust,-24,-67- gust,-43,-75+gust)
  c.lineTo(-38,-68+gust)
  c.quadraticCurveTo(-26,-66- gust,-7,-66)
  c.fill()
  if(marching){
    c.save()
    c.translate(4,-58)
    c.rotate(-.4*Math.sin(5*t))
    l('M0 0L3 14L9 21','#d77539',8)
    l('M5 16L11 21',black,7)
    c.restore()
  }
  if (dog) {
    c.save()
    c.translate(1,marching?-Math.abs(Math.sin(7*t))*3:0)
    p('M28 -1L29 -14Q24 -19 25 -26L32 -19L35 -25L39 -18L45 -17L43 -13L39 -11L37 -8L37 -2L40 0H23L24 -7L29 -11Z',black)
    c.save()
    c.translate(26,-3)
    c.rotate(.44 * Math.sin(t*8))
    l('M0 0Q-12 1 -7 -11',black,3)
    c.restore()
    o(36,-17,.9,.9,'#ffcb85')
    if(marching){
      l('M23 -4L25 -15L30 -16L26 -24L32 -20L35 -25L39 -19L44 -17','#ffe0a6',1.7)
      l('M27 -12L38 -10','#f77239',4)
    }
    c.restore()
  }
  c.restore()
}

function tower(c,x,y,s,t) {
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  const {p,l,o} = brush(c)
  const iron = '#2a3436'
  p('M-13 0L-3 -60H2L13 0H8L0 -50L-8 0Z',iron)
  l('M-9 -2L8 -16L-6 -28L4 -38L-3 -45M9 -2L-8 -16L6 -28L-4 -38L3 -45M-9 -17H9M-7 -28H7M-9 -48H8M0 -59V-80',iron,1.7)
  l('M-3 -60H4M-4 -55H5',iron,3)
  o(0,-80,2,2,Math.sin(t*3)>0 ? '#ff5741' : iron)
  c.restore()
}

function skyline(c, base, color, seed, far) {
  c.fillStyle = color
  const factor = far ? .65 : 1
  for(let i=0, x=-6; x<390; i++){
    const width = 9+((i*17+seed)%7)*3
    const height = (24+((i*23+seed)%47)) * factor * (x>243 && x<314 ? .45 : 1)
    const y = base-height
    c.fillRect(x,y,width,height+1)
    if (i%2===0) c.fillRect(x+3,y-5,width*.55,6)
    if (i%5===2) c.fillRect(x+5,y-13,1.6,13)
    if (!far) {
      c.fillStyle = '#fbc68099'
      for(let k=0;k<4;k++) if((i+seed+k)%3 && height>k*8+12)
        c.fillRect(x+4+(k%2)*5,y+5+k*8,2,3)
      c.fillStyle=color
    }
    x+=width+((i+seed)%4)
  }
  c.fillRect(0,base,390,50)
}

// 以七种天空和不同地标提示旅途进度。
export function city(c,t,day,dog,night) {
  c.save()
  const intro = day===0
  const h = intro ? 188 : 279
  c.beginPath()
  c.rect(0,0,390,h)
  c.clip()
  const [top,haze,horizon,far,near] = skies[day===2 && !night ? 1 : day]
  const {o,p,b,l} = brush(c)
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,top)
  sky.addColorStop(.53,haze)
  sky.addColorStop(.79,horizon)
  sky.addColorStop(1,near)
  c.fillStyle=sky
  c.fillRect(0,0,390,h)
  const sx = intro? 292 : 269
  const sy = intro? 87 : 103
  const light = c.createRadialGradient(sx,sy,20,sx,sy,110)
  light.addColorStop(0,'#ffd894cc')
  light.addColorStop(1,'#fd961400')
  c.fillStyle=light
  c.fillRect(0,0,390,h)
  o(sx,sy,34,34,day===6?'#fff5db':'#fff4bf')
  for (let i=0;i<12;i++) {
    const x=(i*97+t*(2+i%3))%500-70
    const y=17+(i*51)%Math.round(h*.53)
    o(x,y,40+i%3*20,1.1+i%4,'#f4e9cd27')
    o(x+16,y-3,22,3,'#f4e9cd24')
  }
  const base = intro ? h-45 : h-78
  skyline(c,base,far,day+2,true)
  skyline(c,base+21,near,day*2+6,false)
  if (intro || day===1 || day===6) tower(c, intro ? 210 : 135,base, intro ? .78 : 1.25,t)
  if (intro || day===1 || day===4) {
    c.save()
    c.translate(0,base)
    l('M0 0L230 10L243 16M257 12L390 3','#263133',7)
    p('M323 10L326 -43H331L335 10Z M152 6L154 -34H159L162 8Z','#293436')
    l('M328 -40Q361 1 390 -24M328 -40Q243 44 157 -32Q104 24 4 -16','#303839',1.8)
    l('M313 -26V8M303 -19V10M291 -9V10M282 -4V11M271 0V12M342 -26V7M356 -19V6M372 -16V3M175 -18V11M190 -9V10','#293436',1)
    c.restore()
    if (day===1) {
      c.save()
      c.translate(144,217)
      b(-69,-2,129,11,1,'#132429')
      p('M-60 -13L-52 -22L-37 -25L-25 -40H6L25 -25L46 -20L49 -5H-59Z','#203034')
      p('M-34 -25L-22 -37H-7V-25Z M-3 -37H4L19 -25H-3Z',haze)
      b(36,-17,12,4,2,'#ffc961')
      for(const x of [-38,28]) {
        o(x,-7,11,11,'#0e2329')
        o(x,-7,6,6,'#445357')
        o(x,-7,3,3,'#14262b')
      }
      c.restore()
    }
  } else if (day===3) {
    c.save()
    c.translate(0,195)
    c.rotate(-.075)
    p('M0 0V-24Q0 -42 18 -42H192V19H0Z M200 -42H390V19H200Z','#24363f')
    b(0,-10,390,6,0,'#944639')
    for(let i=0;i<12;i++) b(12+i*31,-36,22,16,2,i===5?'#f8cb85':'#14252c')
    l('M177 -29L180 -26L174 -21 M350 -43L366 -50L355 -58L369 -65','#ffefc7',1)
    c.restore()
  } else if (day===7) {
    b(0,182,390,49,0,'#47787a')
    for(let i=0;i<38;i++) b((i*37+t*6)%390,185+(i*17)%40,4+(i%3)*7,1.4,0,'#fbd89580')
    p('M317 186L321 113H333L338 186Z','#fff1bb')
    p('M319 147L335 140L337 157L318 165Z M316 115V108H339V115Z M314 96L328 87L341 96Z','#af5145')
    b(320,96,15,13,0,'#233f41')
    b(323,98,8,7,0,'#fff1c1')
    c.save()
    c.translate(151+Math.sin(t)*3,191+Math.sin(t*2))
    p('M-51 -14H53L37 0H-43Z','#16282c')
    p('M-25 -15V-26H-19V-36H-7V-26H15V-15Z','#27393d')
    l('M23 -13V-37L-5 -16 M23 -37L37 -14','#27393d',1.5)
    for(let i=0;i<5;i++) b(-21+i*7,-23,4,5,0,horizon)
    c.restore()
  } else if (day===6) {
    tower(c,311,base+15,1.8,t)
    for (let i=0;i<3;i++){
      const progress = (t*.44+i/3)%1
      c.strokeStyle='rgba(255,225,164,'+(.6*(1-progress))+')'
      c.lineWidth=1.2
      c.beginPath()
      c.arc(311,base-129,5+progress*55,Math.PI*1.12,Math.PI*1.88)
      c.stroke()
    }
  } else {
    c.save()
    c.translate(-85,base)
    p('M211 16V-36L264 -60L332 -36V16Z','#28383a')
    p('M202 -34L264 -65L343 -37L338 -32L264 -58L202 -27Z','#192c30')
    for(let k=0;k<5;k++) b(219+k*21,-28,13,9,0,k===day%5?horizon:near)
    b(254,-13,34,30,0,'#142528')
    c.restore()
  }
  // 飞鸟与电缆
  for(let i=0;i<5;i++){
    const x = 172+(i*19+t*5)%99
    const y = 37+(i*13)%31+Math.sin(t+i)*3
    const flap = Math.sin(t*5+i)*2
    c.beginPath()
    c.moveTo(x-5,y-2+flap)
    c.lineTo(x,y)
    c.lineTo(x+4,y-2+flap)
    c.strokeStyle='#342e29'
    c.lineWidth=1.4
    c.stroke()
  }
  l('M372 0L349 195M345 17L390 21M345 26L389 29','#162328',5)
  l('M346 18Q263 58 129 -5M386 22Q298 59 197 -8M355 27Q331 70 355 103','#18272b',1.25)
  c.save()
  c.translate(0,intro ? h : h-32)
  p('M0 -33L72 -46L104 -27L169 -21L229 -34L265 -40L308 -33L344 -47L390 -62V0H0Z','#14262b')
  p('M0 -19L97 -32L166 -22L214 -19L240 -28L267 -29L308 -25L324 -34L354 -36L390 -39V0H0Z','#0a191d')
  l('M222 -19L241 -28L269 -29L287 -27M310 -25L323 -34L342 -35','#a56e42',1.5)
  c.restore()
  if (!intro) b(0,h-33,390,33,0,'#102025')
  traveller(c, intro ? 268 : 253, intro ? h-27 : h-59, intro ? .77 : 1.05,t,dog)
  if((day===2 && night) || day===4) {
    c.strokeStyle='#e2f7ef5e'
    c.lineWidth=.8
    c.beginPath()
    for (let i=0;i<57;i++) {
      const x=(i*177+432-(t*32)%432)%432
      const y=(i*113+t*175)%h
      c.moveTo(x,y)
      c.lineTo(x-2,y+10)
    }
    c.stroke()
  } else {
    for(let i=0;i<30;i++) {
      const x=(i*163+Math.sin(t+i)*8)%396
      const y=h-((i*37+t*(7+i%6))%h)
      o(x,y,i%4===0?1.5:.8,.9,'#ffe5999c')
    }
  }
  const side = c.createLinearGradient(0,0,intro?275:188,0)
  side.addColorStop(0,'#08171ceb')
  side.addColorStop(.58,intro?'#0a181ca6':'#0a181c54')
  side.addColorStop(1,'#0a181c00')
  c.fillStyle=side
  c.fillRect(0,0,390,h)
  const foot = c.createLinearGradient(0,h-38,0,h)
  foot.addColorStop(0,'#10202500')
  foot.addColorStop(1,'#102025')
  c.fillStyle=foot
  c.fillRect(0,h-38,390,38)
  c.restore()
}
