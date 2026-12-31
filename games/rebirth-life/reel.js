import {round,txt,button,hit} from '../../shared/paint.js'
import {fade,reading} from '../../shared/scene.js'
import {drawCafe} from './contract.js'
import {drawSupper,supperMemory} from './supper.js'
import {lamplight} from './lamp.js'
import {shopfront} from './nightfall.js'
import {night,ivory,gold} from './screen.js'

const cap=v=>Math.max(0,Math.min(1,v))
const cell=2.1,last=3.9
export function reelAt(seconds,length){
  const slot=Math.min(length,Math.max(0,Math.floor(seconds/cell)))
  const duration=slot===length?last:cell
  const age=Math.min(duration,Math.max(0,seconds-slot*cell))
  return {slot,duration,age,done:seconds>=length*cell+last}
}
function closeup(c,step,pictures,faces,t,age){
  const {life,view,pick}=step,id=life.id
  if(id==='home'&&pick<2&&age>=.84){
    c.save();c.translate(0,-86)
    supperMemory(c,faces,pick?1:2,t,age-.84)
    c.restore()
  }else if(id==='deal'&&life.annotated&&age>.91){
    faces.draw(c,0,0)
  }else{
    pictures.draw(c,id==='darkroom'&&step.revealed&&age>=.86?5:view.image,0)
    if(id==='deal')drawCafe(c,t,age)
    if(id==='wick')lamplight(c,t,life.lit||life.flags.includes('master')&&pick===0&&age>.5)
    if(id==='rainlight')shopfront(c,t,null,false)
    if(id==='home')drawSupper(c,t,age,null)
    if(id==='storm'){
      c.strokeStyle='#b5e4f57a';c.lineWidth=1.3;c.beginPath()
      for(let k=0;k<34;k++){
        const x=k*49%196,y=(k*173+t*318)%259
        c.moveTo(x,y);c.lineTo(x-2,y+15)
      }
      c.stroke()
    }
    if(id==='album'&&pick===0){
      const x=cap((age-1.74)*4)
      c.fillStyle='rgba(255,255,250,'+x*x+')';c.fillRect(0,0,390,390)
    }
  }
}
// 只播放玩家这一次走过的镜头。控制区位于竖版画幅之外。
export function createReel(c,stories,faces,paintEnding,sfx,voice,quiet){
  let steps,book,end,title,seconds,paused,previous
  function open(route,index,ending,name){
    steps=route.slice();book=index;end=ending;title=name
    seconds=0;paused=false;previous=-1;quiet()
  }
  function draw(wall){
    if(!paused)seconds=Math.min(steps.length*cell+last,seconds+wall)
    const {slot,duration,age,done}=reelAt(seconds,steps.length)
    const step=steps[slot]
    if(previous!==slot){
      if(!paused){
        if(!step)voice()
        else sfx(step.life.id==='phone'?'ring':step.life.id==='storm'?'drip':book?'camera':'paper',.52)
      }
      previous=slot
    }
    const label=step?step.view.choices[step.pick][0]:end[1]
    const detail=step?step.view.choices[step.pick][4]||'This time, I choose.':end[2]
    c.fillStyle=night;c.fillRect(0,0,390,780)
    txt(c,'My life in film',22,35,17,ivory,700,'left')
    txt(c,'Back  ×',319,36,14,gold,650,'right')
    c.save();c.translate(15,63);c.scale(360/390,360/390)
    c.fillStyle='#211c1b';c.fillRect(0,0,390,694)
    const film=c.createLinearGradient(0,329,0,695)
    film.addColorStop(0,'#241d19');film.addColorStop(1,'#101419')
    c.fillStyle=film;c.fillRect(0,320,390,374)
    for(let i=0;i<25;i++)round(c,5+15.5*i,8,8,10,1,'#e8d9b9')
    txt(c,'Second Chance    /    '+title,20,47,15,gold,700,'left')
    txt(c,step?step.view.date:'Finale',370,47,14,ivory,600,'right')
    c.save();c.translate(0,74)
    c.beginPath();c.rect(0,0,390,390);c.clip()
    if(step)closeup(c,step,stories[book],faces,seconds,age)
    else paintEnding(book,end,0,0,390,seconds,age)
    fade(c,272,118,[[0,'#241d1900'],[1,'#241d19']])
    c.fillStyle='rgba(16,14,13,'+(1-cap(age*5))+')';c.fillRect(0,0,390,390)
    c.restore()
    const w=346/(steps.length+1)
    for(let i=0;i<=steps.length;i++){
      round(c,24+w*i,461,w-4,3,1,'#766249')
      if(i<=slot)round(c,24+w*i,461,(w-4)*(i<slot?1:age/duration),3,1,gold)
    }
    txt(c,step?'Act 0'+(slot+1)+'    /   '+step.view.title:'My story led to ',22,497,14,gold,600,'left')
    c.save();c.globalAlpha=.48+.52*cap(age*4);c.fillStyle=ivory;c.textBaseline='middle';c.textAlign='left'
    c.font='700 24px Georgia,serif'
    c.fillText(label,22,539+9*(1-cap(age*4)),344);c.restore()
    reading(c,detail,23,586,343,16,25,'#ebdecd')
    txt(c,'What would you choose?',195,670,14,gold,650)
    c.restore()
    button(c,'Back to film',17,717,141,49,'#2a3339',ivory,15)
    button(c,done?'Replay':paused?'Resume':'Pause',171,717,202,49,gold,night,16)
  }
  function tap(x,y){
    if(hit(x,y,203,5,135,55)||hit(x,y,17,717,141,49)){quiet();return true}
    const done=reelAt(seconds,steps.length).done
    if(hit(x,y,171,717,202,49)||hit(x,y,15,63,360,640)){
      if(done){seconds=0;previous=-1;paused=false}
      else paused=!paused
      if(paused)quiet()
      sfx('tick')
    }
    return false
  }
  return {draw,open,tap}
}
