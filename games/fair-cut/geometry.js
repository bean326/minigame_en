const tau = Math.PI * 2

export function arc(rx, ry, a = 0, b = tau, x = 0, y = 0) {
  const steps = Math.ceil(Math.abs(b - a) * 28)
  return Array.from({ length: steps + (b - a < tau ? 1 : 0) }, (_, i) => {
    const t = a + (b - a) * i / steps
    return [x + rx * Math.cos(t), y + ry * Math.sin(t)]
  })
}

function softBox(w, h, r) {
  return [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], i) =>
    arc(r, r, i * tau / 4, (i + 1) * tau / 4, sx * (w - r), sy * (h - r)))
}

const circle = r => arc(r, r)
const moonAngle = Math.acos(76 / 252)
const stages = [
  ['Strawberry Cake', 'cake', circle(125)],
  ['Crescent Roll', 'moon', [
    ...arc(126, 126, moonAngle, tau - moonAngle, 34),
    ...arc(126, 126, Math.PI + moonAngle, Math.PI - moonAngle, 110)
  ]],
  ['Pizza Minus One', 'pizza', [[0, 0], ...arc(126, 126, 0.1, tau - 0.87)]],
  ['Pistachio Cream', 'bar', softBox(113, 91, 12)],
  ['Spinning Melon', 'melon', arc(132, 132, -0.06, Math.PI + 0.06, 0, -52)],
  ['Party Cake', 'tower', [
    [-110, 90], [-110, 26], [-82, 26], [-82, -36], [-56, -36], [-56, -95],
    [56, -95], [56, -36], [82, -36], [82, 26], [110, 26], [110, 90]
  ]],
  ['Seared Steak', 'steak', circle(1).map(([x,y], i) => [
    x * (116 + 13 * y) + 7 * Math.sin(i * 0.14),
    y * (92 + 19 * x) - 27 * x + 5 * Math.cos(i * 0.18)
  ])],
  ['Tea for Three', 'cake', circle(125)]
]

export const count = stages.length

// 偏心的空洞按相反方向绕行。折返边重合，不给甜甜圈增加重量。
function donut() {
  const outer = circle(121), hole = arc(47,47,0,tau,24,-11).reverse()
  return [...outer,outer[0],...hole,hole[0]]
}

const special = [
  ['Cherry Donut', 'donut', donut(), { angle:-0.57, hint:'The hole weighs nothing' }],
  ['Double Yolks', 'egg', circle(1).map(([x,y],i,list)=>{
    const a=tau*i/list.length
    const r=104+12*Math.sin(3*a)+11*Math.cos(5*a)
    return [1.04*r*x, r*y]
  }), { angle:0.16, hint:'Both yolks weigh double' }],
  ['Swimming Taiyaki', 'fish', [
    ...arc(105,84,0.56,tau-0.56,-22,0),[117,-71],[109,0],[117,71]
  ], { speed:0.58, hint:'Hold to stop the fish, then swipe' }],
  ['Honey Pancakes', 'pancake', circle(119), {
    angle:-0.28, berries:[[-48,-16,20],[36,44,20],[7,-66,20]],
    hint:'Avoid all three berries'
  }],
  ['Paw Toast', 'paw', circle(1).map(([x,y],i,list)=>{
    const a=tau*i/list.length
    const r=111+12*Math.cos(4*a)*(1-y)
    return [r*x,r*y]
  }), { angle:0.62, triple:true, hint:'Cut a small piece first, then split the rest' }],
  ['Spinning Star', 'star', circle(1).map(([x,y],i,list)=>{
    const r=103+27*Math.sin(tau*5*i/list.length)
    return [r*x,r*y]
  }), { trim:3, speed:0.5, triple:true, hint:'Hold to stop it, then cut thirds' }]
]

export const totalStages=count+special.length

// 每个夹心层额外增加一份同面积的重量。分割时，夹心和外轮廓用同一条线裁切。
export function stage(index, day) {
  if (day) {
    const seed = day.getFullYear() * 400 + day.getMonth() * 31 + day.getDate()
    const shift = seed * 1.934
    const shape = circle(1).map(([x,y], i, list) => {
      const a = tau * i / list.length
      const r = 108 + 13 * Math.sin(a * 3 + shift) + 8 * Math.cos(a * 5 - shift)
      return [r * x, r * y]
    })
    return { name: 'Daily Cookie', kind: 'cookie', layers: [shape], angle: shift }
  }
  const [name, kind, outer, rules] = index<count ? stages[index] : special[index-count]
  const layers = [outer]
  if (kind === 'bar') layers.push(arc(43, 66, 0, tau, -51, 0))
  if (kind === 'egg') layers.push(arc(34,34,0,tau,-40,16),arc(28,28,0,tau,28,32))
  const angle = kind === 'moon' ? -0.45 : kind === 'bar' ? 0.37 : 0
  return { name, kind, layers, angle, triple:index===count-1, ...rules }
}

function area(points) {
  let sum = 0
  for (let i = 0; i < points.length; i++) {
    const [x,y] = points[i], [u,v] = points[(i + 1) % points.length]
    sum += x * v - u * y
  }
  return Math.abs(sum) / 2
}

export const mass = layers => layers.reduce((total, layer) => total + area(layer), 0)

function clip(points, dist) {
  if (!points.length) return []
  const out = []
  let a = points[points.length - 1], da = dist(a)
  for (const b of points) {
    const db = dist(b)
    if ((da < 0) !== (db < 0)) {
      const f = da / (da - db)
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
    }
    if (db >= 0) out.push(b)
    a = b
    da = db
  }
  return out
}

// 线段必须滑过食物的至少两个轮廓交点，避免在盘子旁边空划也能切开。
function spans(points, dist, along, length) {
  const cuts = []
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length]
    const da = dist(a), db = dist(b)
    if ((da < 0) === (db < 0)) continue
    const t = along(a) + (along(b) - along(a)) * da / (da - db)
    // 手指遮住了边缘时允许少划 12 个逻辑像素。
    if (t < -12 / length || t > 1 + 12 / length) return []
    cuts.push(t)
  }
  const segments=[]
  cuts.sort((a,b)=>a-b)
  for(let i=0; i+1<cuts.length; i+=2) {
    if(cuts[i+1]-cuts[i]>0.001) segments.push([cuts[i],cuts[i+1]])
  }
  return segments
}

// 预览与结算共用交线算法。凹形面包或甜甜圈的空隙不画断面和碎屑。
export function inspectCut(outline, start, end, berries=[]) {
  const dx = end[0] - start[0], dy = end[1] - start[1]
  const length = Math.hypot(dx, dy)
  if (length < 20) return null
  const normal = [-dy / length, dx / length]
  const dist = ([x,y]) => (x - start[0]) * normal[0] + (y - start[1]) * normal[1]
  const along = ([x,y]) => ((x - start[0]) * dx + (y - start[1]) * dy) / (length * length)
  const reaches = spans(outline, dist, along, length)
  if (!reaches.length) return null
  const at = t => [start[0]+t*dx,start[1]+t*dy]
  const seams = reaches.map(([a,b])=>[at(a),at(b)])
  const blocked = berries.some(point=>Math.abs(dist(point)) < point[2])
  return {dist,normal,seams,blocked}
}

function retainSeams(seams, dist) {
  const out = []
  for(const {a,b,normal} of seams) {
    const ra=dist(a), rb=dist(b)
    if(ra<0 && rb<0) continue
    if(ra>=0 && rb>=0) {out.push({a,b,normal});continue}
    const f=ra/(ra-rb)
    const mid=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
    out.push({a:ra>=0?a:mid,b:rb>=0?b:mid,normal})
  }
  return out
}

export function divide(layers, start, end, seams=[], guide=inspectCut(layers[0],start,end)) {
  if(!guide || guide.blocked) return null
  const {dist,normal}=guide
  const parts = [1,-1].map(side => {
    const sideDist = point => side * dist(point)
    const part = layers.map(poly => clip(poly,sideDist))
    const n=normal.map(v=>v*side)
    const section=retainSeams(seams,sideDist)
    for(const [a,b] of guide.seams) section.push({a,b,normal:n})
    return { layers: part, weight: mass(part), normal:n, seams:section }
  })
  return parts.some(p => p.weight < 1) ? null : parts
}

// 以万分之一为单位分配舍入余数，确保三份占比显示合计 100%。
export function portions(parts) {
  const total = parts.reduce((sum,p) => sum+p.weight,0)
  const values = parts.map(p => 10000*p.weight/total)
  const units = values.map(Math.floor)
  const left = 10000 - units.reduce((a,b) => a+b,0)
  const order = values.map((v,i) => ({ i, fraction:v-units[i] }))
  order.sort((a,b) => b.fraction-a.fraction)
  for (let j=0; j<left; j++) units[order[j].i]++
  return units.map(n=>n/100)
}

const grades={perfect:'Perfect cut',master:'Slice master',great:'So precise!',good:'Just made it',miss:'A bit uneven'}

export function grade(difference) {
  return difference <= .1 ? 'perfect' : difference <= 1 ? 'master'
    : difference <= 3 ? 'great' : difference <= 5 ? 'good' : 'miss'
}

export function rating(difference) {
  return grades[grade(difference)]
}
