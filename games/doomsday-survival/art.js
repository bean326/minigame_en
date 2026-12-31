import { round } from '../../shared/paint.js'

const ink = '#101d20'
const ivory = '#f9eac2'
const steel = '#a3bdbe'
const dark = '#3f525a'
const yellow = '#ffb044'
const red = '#e35e39'

// 路径在不同位置和缩放下复用，避免每一帧重新解析十二件物资的轮廓。
const paths=new Map()
function shape(d) {
  if(!paths.has(d)) {
    if(paths.size>=320)paths.clear()
    paths.set(d,new Path2D(d))
  }
  return paths.get(d)
}

export function brush(c) {
  function finish(fill, stroke, w, path) {
    if (fill) {
      c.fillStyle = fill
      if (path) c.fill(path)
      else c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = w
      if (path) c.stroke(path)
      else c.stroke()
    }
  }
  return {
    p: (d, fill, stroke, w = 2) => finish(fill, stroke, w, shape(d)),
    l: (d, color = ink, w = 2) => finish(null, color, w, shape(d)),
    b: (x, y, w, h, r, fill, stroke, size) => round(c, x, y, w, h, r, fill, stroke, size),
    o: (x, y, rx, ry, fill, stroke, w = 2) => {
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      finish(fill, stroke, w)
    },
  }
}

export function icon(c, id, x, y, scale = 1) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const { p, l, b, o } = brush(c)
  o(0, 21, 22, 3, '#08131673')
  switch (id) {
    case 'light':
      c.rotate(-.63)
      b(-27,-8,39,16,4,'#74888a',ink,2)
      b(-26,1,36,5,1,dark)
      b(-7,-6,10,5,2,yellow,ink)
      l('M-22 -6v12 M-18 -6v12 M-14 -6v12',ink,1.6)
      p('M5 -8L14 -16H23V16H14L5 8Z',yellow,ink)
      p('M6 2L18 6L23 6V15H14L6 7Z','#be6024')
      l('M13 -10L17 -12H21',ivory,2)
      o(23,0,7,16,dark,ink)
      o(24,0,4,12,'#ffe895')
      o(25,-3,2,7,'#fffde6')
      break
    case 'can':
      c.rotate(.13)
      o(0,17,19,6,steel,ink)
      b(-19,-17,38,34,2,'#c7d1c0',ink,2)
      p('M-18 -13Q0 -6 18 -13V15Q0 23 -18 15Z',red)
      p('M-18 8Q0 14 18 8V15Q0 22 -18 15Z',yellow)
      b(11,-16,6,32,0,'#341a2533')
      b(-15,-15,3,29,1,'#fff7c429')
      o(0,-17,19,6,'#e6e6c8',ink)
      o(0,-17,15,3.8,null,'#7e978c',1)
      o(-4,-17,5,2.1,null,dark,1.7)
      p('M-12 1Q-3 -8 6 0L12 -4V6L6 3Q-3 10 -12 1Z',ivory)
      o(-6,1,1,1,ink)
      break
    case 'axe':
      c.rotate(.64)
      p('M-5 -23H3Q2 9 6 24L-1 28Q-7 13 -5 -23Z','#bd7542',ink)
      l('M-2 -9L1 22','#e9a966',2)
      p('M-10 -21L7 -21L22 -26Q31 -11 20 1Q12 -10 -10 -8Z',red,ink)
      p('M16 -23L22 -26Q32 -11 20 1L15 -4Q22 -13 16 -23Z','#cfdbd6',ink,1.4)
      l('M-6 -18L8 -18','#ffb576',1.6)
      b(-4,12,9,13,2,dark,ink)
      l('M-3 16L4 14 M-3 21L4 19',steel,1.2)
      break
    case 'med':
      c.rotate(-.11)
      b(-10,-21,20,13,4,dark,ink,2)
      b(-6,-18,12,7,2,'#253536')
      b(-24,-14,48,35,7,'#8e3b31',ink,2)
      b(-24,-15,48,32,6,red,ink,1.6)
      l('M-20 10V-9Q-20 -12 -15 -12H18','#ff9771',1.8)
      o(0,1,12,12,ivory)
      b(-3,-7,6,16,0,red)
      b(-8,-2,16,6,0,red)
      for (const u of [-20,14]) b(u,-16,6,5,1,steel,ink)
      break
    case 'power':
      c.rotate(.34)
      for (const u of [-12,7]) {
        const v = u === 7 ? 4 : -3
        b(u-1,v-23,7,5,1,steel,ink,1.5)
        b(u-6,v-19,17,39,3,'#445a5c',ink,2)
        b(u-5,v-18,15,12,1,yellow)
        b(u-3,v-17,2,33,1,'#ffeed248')
        l(`M${u-1} ${v-12}h6m-3 -3v6`,ink,1.6)
        l(`M${u-4} ${v+16}h12`,steel,2)
      }
      p('M3 -5L-8 6H-2L-4 15L8 2H2Z','#ffe688',ink,1.4)
      break
    case 'rope':
      c.rotate(-.38)
      l('M12 -11Q30 0 19 18Q18 23 26 23',ink,7)
      l('M12 -11Q30 0 19 18Q18 23 26 23','#b37236',4)
      for (let k=0;k<4;k++) {
        o(-8+4*k,-1,13,22,null,ink,6)
        o(-8+4*k,-1,13,22,null,k%2?'#eba34d':'#c7843e',4)
      }
      for (let k=0;k<3;k++) b(-24,-7+5*k,45,6,3,k%2?'#cc8038':'#f5b95e','#784628',1.3)
      l('M-16 -6H14 M-16 4H6',ivory,1.3)
      break
    case 'radio':
      c.rotate(-.07)
      l('M13 -9L24 -25',ink,5)
      l('M13 -9L24 -25',steel,2)
      o(24,-25,2,2,ivory)
      b(-17,-20,28,12,3,dark,ink,2)
      b(-13,-16,20,9,1,'#293c3c')
      b(-25,-11,50,33,5,'#804226',ink,2)
      b(-25,-12,50,30,4,'#dd8f48',ink,2)
      b(-21,-8,25,22,3,'#25363a',ink)
      for (let k=0;k<6;k++) b(-18,-5+3*k,19,1.4,.5,'#6b8683')
      b(7,-8,13,6,1,'#cfe1b6',ink)
      l('M12 -7V-3',red,2)
      o(13,7,6,6,steel,ink)
      l('M13 7L16 4',ink,2)
      break
    case 'water':
      c.rotate(.25)
      b(-8,-26,16,8,2,'#3094a4',ink,2)
      p('M-7 -18H7Q7 -15 12 -11Q15 -8 14 -2V19Q14 24 8 24H-8Q-14 24 -14 19V-2Q-15 -8 -11 -12Z','#bce3df',ink)
      p('M-13 -6Q-6 -10 1 -7T13 -6V18Q13 23 8 23H-8Q-13 23 -13 18Z','#46b3cb')
      b(-14,-3,28,16,2,'#247896',ink,1)
      p('M0 -1Q-9 10 0 11Q9 10 0 -1Z',ivory)
      l('M-5 -14L-10 -9V15 M-7 19H4','#e4ffff99',2.5)
      break
    case 'map':
      c.rotate(.14)
      p('M-26 -15L-9 -21L8 -16L25 -22V15L8 21L-9 16L-26 22Z',ivory,ink)
      p('M-9 -20L8 -15V20L-9 15Z','#d5be8f')
      l('M-25 4L-18 1L-7 4L7 -2L17 1L25 -3','#82b8bd',4)
      l('M-23 -9L-14 -12 M12 12L20 9','#72916a',3)
      c.setLineDash([2,3])
      l('M-20 13Q-2 20 -5 4T15 -9','#934e2f',1.5)
      c.setLineDash([])
      p('M14 -1Q1 -17 14 -19Q27 -17 14 -1Z',red,ink,1.5)
      o(14,-12,2.6,2.6,ivory)
      break
    case 'keys':
      c.rotate(.55)
      p('M-5 -5H2V21L-4 27L-8 24V18H-5V14H-8V9H-5Z',steel,ink,1.8)
      b(-14,-21,22,22,5,dark,ink,2)
      l('M-9 -16H2 M-8 -8H2',steel,2)
      o(9,-13,9,9,null,ink,5)
      o(9,-13,9,9,null,'#c1c9bf',3)
      b(11,-10,13,26,4,yellow,ink,1.6)
      o(17,-5,2,2,ink)
      l('M15 6H20M15 10H20','#be692a',1.5)
      break
    case 'coat':
      o(0,-12,15,13,'#b17c44',ink)
      o(0,-11,10,9,dark)
      p('M-7 -13L0 -6L7 -13L20 -7L26 15L17 18L12 3V23H-13V4L-17 17L-26 15L-20 -7Z','#97a074',ink)
      p('M1 -5L8 -11L13 -8L10 2V22H1Z','#677b5b')
      l('M0 -6V23M-10 6L-5 11M10 6L5 11M-12 19H11',ink,1.5)
      l('M-21 10L-16 11M17 11L22 10M-17 -5L-9 -9L-3 -4',ivory,2)
      break
    case 'dog':
      p('M-20 -3Q-27 -31 -17 -24L-5 -16H6L18 -24Q26 -26 20 -1Q27 19 0 23Q-25 20 -20 -3Z','#e89e56',ink)
      p('M-18 -9L-19 -19L-11 -13Z M11 -13L19 -19L18 -9Z','#9c5445')
      p('M-20 4Q-12 11 -5 4Q0 -3 5 4Q12 11 20 4Q22 19 0 21Q-22 18 -20 4Z','#fff0cd')
      for(const k of [-1,1]) {
        o(k*10,-6,3,1.8,ivory)
        o(k*10,0,2.6,3.5,ink)
        o(k*10-.8,-1,.9,1,ivory)
      }
      b(-3,10,6,8,3,'#e47370',ink,1.3)
      l('M-6 9Q-3 13 0 9Q3 13 6 9 M0 9V6',ink,1.5)
      o(0,5,4,2.6,ink)
      break
  }
  c.restore()
}
