import {makeShift} from './shift.js'
import {round,txt,button} from '../../shared/paint.js'
import {reading} from '../../shared/scene.js'

const ice='#8defdd',white='#f3f7ef',night='#09171e',grey='#a1b9c0',gold='#ffd18f',red='#ff8980'
const pad=i=>String(i).padStart(2,'0')

// 每夜独立生成来客和玻璃掌印，重开时清除取证记录。
export function nightCase(night,seed=Math.floor(Math.random()*500)){
  let value=(seed+1)*3701+night*211
  function roll(){
    value=value*48271%2147483647
    return value/2147483647
  }
  const shift=makeShift(roll,night)
  shift.retried=false
  for(const v of shift.visits){
    const odd=Math.floor(roll()*6)
    const direction=roll()>.5?1:-1
    v.trace={odd,chosen:null,marks:Array.from({length:6},(_,i)=>({
      x:81+(i%3)*114+roll()*14-7,y:265+Math.floor(i/3)*141+roll()*14-7,
      turn:(roll()-.5)*(night+1)*.28,side:i===odd?-direction:direction,
      scale:.94+roll()*.12
    }))}
  }
  return shift
}
export function examine(shift,x,y){
  if(shift.stage!=='play')return null
  const trace=shift.visits[shift.index].trace
  if(trace.chosen!==null)return null
  const choice=trace.marks.findIndex(m=>Math.hypot(x-m.x,y-m.y)<52)
  if(choice<0)return null
  trace.chosen=choice
  if(choice!==trace.odd)return false
  shift.inspected++
  return true
}
export function canCorrect(shift,feedback){
  return shift.stage==='feedback'&&!feedback.ok&&(shift.inspected>=3||!!shift.patrolPass)&&!shift.retried
}
export function correct(shift,feedback){
  if(!canCorrect(shift,feedback))return false
  shift.retried=true
  const v=shift.visits[shift.index]
  v.revised=true
  delete v.decision
  shift.faults--
  shift.stage='play'
  return true
}

function oval(c,x,y,w,h,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,2*Math.PI);c.fill()
}
export function palm(c,x,y,angle,side,size,color){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(side*size,size)
  c.fillStyle=color
  oval(c,-1,15,24,27,-.09)
  oval(c,0,33,18,11)
  oval(c,-28,8,8,21,-.71)
  const fingers=[[-19,-19,5.8,23,-.17],[-5,-24,6,25,-.07],[9,-21,5.6,22,.08],[21,-13,5,17,.2]]
  for(const f of fingers)oval(c,...f)
  c.strokeStyle='#172c4266';c.lineWidth=1.5
  for(const [x,y,w,h] of fingers){
    c.beginPath();c.moveTo(x-w*.7,y);c.lineTo(x+w*.7,y);c.stroke()
    c.beginPath();c.moveTo(x-w*.75,y-h*.43);c.lineTo(x+w*.75,y-h*.43);c.stroke()
  }
  c.beginPath();c.moveTo(-21,6);c.quadraticCurveTo(-5,8,-6,32);c.stroke()
  c.beginPath();c.moveTo(-17,3);c.quadraticCurveTo(1,16,21,10);c.stroke()
  c.beginPath();c.moveTo(-11,16);c.quadraticCurveTo(3,18,11,30);c.stroke()
  for(let i=0;i<22;i++){
    c.fillStyle='#12294147'
    oval(c,(i*37%33)-16,2+i*19%31,1+i%3*.38,.8,i)
  }
  c.restore()
}
export function traceLabel(c,shift,t){
  const {odd,chosen}=shift.visits[shift.index].trace
  const fresh=chosen===null
  const ink=fresh?ice:chosen===odd?gold:grey
  round(c,20,307,166,46,22,'#04151eec',ink)
  palm(c,45,330,-.2,1,.265,ink)
  txt(c,fresh?'Find prints':'Review prints',66,330,14,ink,650,'left')
  if(fresh){
    c.fillStyle='rgba(125,255,218,'+(.45+.35*Math.sin(5*t))+')'
    oval(c,171,330,3,3)
  }else txt(c,'›',169,329,18,ink)
}
export function traceView(c,s,t){
  const v=s.visits[s.index],trace=v.trace
  const viewed=trace.chosen!==null,good=trace.chosen===trace.odd
  c.fillStyle='#00091791';c.fillRect(0,65,390,715)
  const uv=c.createRadialGradient(195,330,30,195,330,310)
  uv.addColorStop(0,'#31477997');uv.addColorStop(1,'#030c21fa')
  c.fillStyle=uv;c.fillRect(0,65,390,451)
  txt(c,'UV   /   Guest '+pad(s.index+1),22,99,13,ice,600,'left')
  txt(c,'Found   '+s.inspected+' ',365,99,13,gold,650,'right')
  txt(c,viewed?good?'Mirror print!':'Here it was':'Which thumb points the other way?',195,149,21,white,700)
  for(let i=0;i<6;i++){
    const mark=trace.marks[i]
    const {x,y,turn,side,scale}=mark
    const ink=viewed&&i===trace.odd?gold:viewed&&i===trace.chosen?red:ice
    c.save()
    c.shadowColor=ink;c.shadowBlur=5
    if(viewed&&i!==trace.odd&&i!==trace.chosen)c.globalAlpha=.29
    palm(c,x,y,turn,side,scale,ink)
    c.restore()
    if(viewed&&(i===trace.odd||i===trace.chosen)){
      c.strokeStyle=ink;c.lineWidth=2.5;c.beginPath();c.arc(x,y,54,0,Math.PI*2);c.stroke()
    }
  }
  c.fillStyle='#b4fffd20';c.fillRect(0,182+(t*70%295),390,3)
  c.fillStyle=night;c.fillRect(0,516,390,264)
  txt(c,viewed?good?'Evidence filed':'Missed it':'Tap the odd print',195,553,19,viewed&&!good?red:ice,700)
  const text=good&&viewed?
    ['Check the figure and time on camera too.','Ask why they\'re here. Check the time and what they carry.','What do they really want to know?','Check his ID. Keep your keys.',v.slip?'No name. Every digit must match.':v.goods?'Scan the can. Check name and camera.':'No marks inside. Check the rules again.'][v.rule]:
    viewed?'The gold ring marks the odd print. One try per guest. A miss costs no shift errors.':'One try per guest. Find three odd prints for one undo tonight.'
  reading(c,text,32,598,326,15,24,white)
  button(c,viewed?'Back to till  ›':'Back to till',20,671,350,58,ice,night,16)
  txt(c,s.retried?'Undo used tonight':s.inspected>=3||s.patrolPass?'Undo ready  ·  Once only':'Find '+(3-s.inspected)+' more to undo',195,754,13,gold,550)
}
