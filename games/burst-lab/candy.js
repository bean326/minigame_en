export const shells = [
  { name: 'Crunch', duration: 1.12, squash: 0.14, cracks: [0.31, 0.58, 0.83], pieces: 25 },
  { name: 'Gummy', duration: 1.5, squash: 0.38, cracks: [], pieces: 17 },
  { name: 'Frost', duration: 0.87, squash: 0.08, cracks: [0.2, 0.39, 0.55, 0.74], pieces: 35 }
]

export const cores = [
  { name: 'Peach', title: 'Rose Peach', tint: '#ffe3ef', light: '#ffcca5', mid: '#ff7595', deep: '#e52a75', ink: '#a32260', rim: '#a775ed' },
  { name: 'Orange', title: 'Sunburst', tint: '#fff0ca', light: '#fff49c', mid: '#ffaf34', deep: '#f55528', ink: '#ae3f13', rim: '#ed81a8' },
  { name: 'Mint', title: 'Mint Fizz', tint: '#d0fcf5', light: '#edffa9', mid: '#39e5bb', deep: '#0099ad', ink: '#006e74', rim: '#70acff' },
  { name: 'Cosmic', title: 'Stardust', tint: '#ebe3ff', light: '#88e1ff', mid: '#9a7aff', deep: '#5037cc', ink: '#4828a3', rim: '#ed92eb' }
]

// 基础配方为旧版 0～11；限定夹心单独编号，不改变原来每行四格的位序。
export const total = shells.length * cores.length
export const rare = [
  { shell: 0, name: 'Toffee', title: 'Gold Toffee', achievement: 'Taste Test', hint: 'Try all four fillings',
    tint: '#ffedd5', light: '#fff7ac', mid: '#fbad27', deep: '#96411a', ink: '#803223', rim: '#e89136' },
  { shell: 2, name: 'Aurora', title: 'Aurora Dew', achievement: 'Quick Change', hint: 'One flavor, all three shells',
    tint: '#e2f9ff', light: '#b6fff4', mid: '#35baff', deep: '#3036b4', ink: '#262381', rim: '#d079f1' },
  { shell: 1, name: 'Prism', title: 'Rainbow Cloud', achievement: 'Candy Pro', hint: 'Find every basic recipe',
    tint: '#ffe3ef', light: '#fff7b0', mid: '#f877aa', deep: '#774ae2', ink: '#6d229b', rim: '#40dcf2' }
]
export const flavors = cores.concat(rare)
export const collectionSize = total + rare.length

export function unlockedBonuses(book) {
  const top = book & 15, middle = (book >> 4) & 15, bottom = (book >> 8) & 15
  return [
    (top | middle | bottom) === 15,
    (top & middle & bottom) !== 0,
    (book & 4095) === 4095
  ]
}

export const tau = Math.PI * 2
export const radius = 143
export const centerX = 195
export const centerY = 279
export const floorY = 434
export const rand = (a, b) => a + Math.random() * (b - a)
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const recipeId = (shell, core) => core < cores.length ? shell * cores.length + core : total + core - cores.length

// 半径随角度变化，让轮廓和切片共用同一套形状。
export function profile(shell, angle) {
  if (shell === 1) return 0.946 - 0.064 * Math.cos(6 * angle)
  if (shell === 2) return Math.cos(tau / 16) / Math.cos((angle + tau) % (tau / 8) - tau / 16)
  return 1
}

// 每次超过脆裂阈值，在当前触点生成一簇带分支的裂纹。
export function fracture(cracks, x, y, pressure) {
  const offset = Math.random() * tau
  for (let i = 0; i < 5; i++) {
    const a = offset + i * tau / 5 + rand(-0.23, 0.23)
    let px = x, py = y
    const points = [px, py]
    for (let j = 0; j < 5; j++) {
      const angle = a + rand(-0.63, 0.63)
      const len = rand(6, 16) + pressure * 7
      px += Math.cos(angle) * len
      py += Math.sin(angle) * len
      points.push(px, py)
      if (j === 2) cracks.push({age:0,path:[px, py, px + 16 * Math.cos(a + 1.2), py + 16 * Math.sin(a + 1.2)]})
    }
    cracks.push({age:0,path:points})
  }
}

export function explode(shell, core, x, y, pushX) {
  const pieces = []
  const p = flavors[core], count = shells[shell].pieces
  for (let i = 0; i < count + 30; i++) {
    const shard = i < count
    const a = shard ? i * tau / count : rand(0, tau)
    const r = shard ? radius * profile(shell, a) * 0.76 : Math.random() * 70
    const speed = shard ? rand(72, 224) : rand(136, 362)
    pieces.push({
      shard,
      x: x + Math.cos(a) * r, y: y + Math.sin(a) * r,
      vx: Math.cos(a) * speed + pushX * 0.32, vy: Math.max(-420, Math.sin(a) * speed - rand(70, 230)),
      size: shard ? rand(7, 19) : rand(2, 10),
      angle: a, spin: rand(-7, 7), age: 0,
      color: shard ? [p.rim, p.mid, '#fffdff', '#abdfff'][i % 4] : [p.deep, p.mid, p.light][i % 3],
      bounced: false
    })
  }
  return pieces
}

export function updatePieces(pieces, dt) {
  if (!(dt > 0)) return
  for (const q of pieces) {
    q.age += dt
    q.vy += 1010 * dt
    q.x += q.vx * dt
    q.y += q.vy * dt
    q.angle += q.spin * dt
    if (q.y < floorY - q.size / 2) continue
    q.y = floorY - q.size / 2
    if (!q.bounced && q.shard) {
      q.vy *= -0.33
      q.vx *= 0.57
      q.bounced = true
    } else {
      q.vx *= Math.exp(-14 * dt)
      q.spin = 0
      q.vy = 0
      q.size *= Math.exp(-6 * dt)
    }
  }
}
