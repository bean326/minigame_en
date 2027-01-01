import {round,txt,hit,compact} from '../../shared/paint.js'
import {ink,path,dot} from './bakery.js'
import {blade} from './effects.js'

const green='#0d775d'
const duration=5.6,intro=.8
const pct=n=>n.toFixed(2)+'%'
export const replayBox=[148,147,94,67]
export const cardBox=[82,272,226,218]

export function replayButton(c,x,y,pressed) {
  c.save()
  c.translate(x,y+(pressed?2:0))
  round(c,-46,-16,92,32,14,'#743327')
  round(c,-46,-18,92,32,14,'#a14529','#ffeadd',1.6)
  path(c,'M-35 -8 L-35 4 L-25 -2Z','#fff4c9')
  txt(c,'Replay',10,-2,15,'#fff8d8',800,'center',compact(c)?60:360)
  c.restore()
}

export function startReplay(shot,scene,age) {
  return {shot,scene,age,time:0,paused:false,drag:false}
}

export function play(r,dt,sfx,cues) {
  if(r.paused)return
  const next=Math.min(duration,r.time+dt)
  if(r.time<intro&&next>=intro)sfx(cues?.slice(r.shot.model.kind)??'slice')
  if(r.time<2.35&&next>=2.35)sfx(cues?.result(r.shot)??(r.shot.win?'good':'bad'))
  r.time=next
  if(next===duration)r.paused=true
}

export function pauseLabel(r) {
  return r.time===duration?'Replay':r.paused?'Resume':'Pause'
}

export function toggle(r) {
  if(r.time===duration)r.time=0
  r.paused=!r.paused
}

export function scrub(r,type,x,y) {
  if(type==='cancel') {r.drag=false;return false}
  if(type==='down'&&hit(x,y,31,640,328,41)) {
    r.paused=true
    r.drag=true
  }
  if(!r.drag)return false
  r.time=duration*Math.max(0,Math.min(1,(x-49)/292))
  if(type==='up')r.drag=false
  return true
}

export function cutTime(r) {
  return (r.time-intro)*.25
}

// 只描原始轮廓的有效交段，刀锋按原手势方向进场，镂空处保持空白。
export function traceShot(c,r) {
  const {cut}=r.shot,progress=Math.min(1,r.time/intro)
  const [x,y]=cut[0][0],[a,b]=cut[cut.length-1][1]
  c.save()
  c.setLineDash([8,5])
  for(const [from,to] of cut) {
    c.beginPath()
    c.moveTo(...from)
    c.lineTo(...to)
    c.strokeStyle='#803129'
    c.lineWidth=5
    c.stroke()
    c.strokeStyle='#fff7bc'
    c.lineWidth=2.4
    c.stroke()
  }
  c.setLineDash([])
  const angle=Math.atan2(b-y,a-x),lead=18*(1-progress)**2
  blade(c,x-Math.cos(angle)*lead,y-Math.sin(angle)*lead,angle,1.3)
  c.restore()
}

export function replayPanel(c,r) {
  const {scores,diff,order}=r.shot
  const target=order?'Off ':'Gap  '
  const summary=pct(scores[0])+' / '+pct(scores[1])+'   ·   '+target+pct(diff)
  txt(c,compact(c)?summary.replace(/ +/g,' '):summary,195,624,17,ink,800,'center',compact(c)?316:360)
  const progress=r.time/duration
  round(c,49,654,292,8,4,'#dfc4a0')
  if(progress)round(c,49,654,292*progress,8,4,green)
  dot(c,49+progress*292,658,10,green)
  dot(c,49+progress*292,658,5,'#fff5c8')
}
