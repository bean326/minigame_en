// 渐变使用局部坐标。让画布带着笔刷移动，避免为每一帧的位置创建新的原生对象。
// 关卡和刀口会改变参数，因此每个绘图上下文的缓存都有上限。
const brushes=new WeakMap()

function ramp(c,points,colors) {
  let cache=brushes.get(c)
  if(!cache)brushes.set(c,cache=new Map())
  const key=points.join(',')+'|'+colors.join('|')
  const previous=cache.get(key)
  if(previous)return previous
  const paint=points.length===4 ? c.createLinearGradient(...points) : c.createRadialGradient(...points)
  colors.forEach((stop,i)=>{
    if(Array.isArray(stop))paint.addColorStop(...stop)
    else paint.addColorStop(i/(colors.length-1),stop)
  })
  if(cache.size>=128)cache.delete(cache.keys().next().value)
  cache.set(key,paint)
  return paint
}

export const gradient=(c,x,y,u,v,...colors)=>ramp(c,[x,y,u,v],colors)
export const radial=(c,x,y,r,...colors)=>ramp(c,[x,y,0,x,y,r],colors)
