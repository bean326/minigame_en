import {saves} from '../../shared/platform.js'
import { hit } from '../../shared/paint.js'
import {
  cores, shells, flavors, total, rare, collectionSize, unlockedBonuses, recipeId, radius,
  clamp, fracture, explode, updatePieces, profile
} from './candy.js'
import { advanceBody, makeBody, poke, touch } from './body.js'
import { makeBeads, sweep, advanceBeads } from './beads.js'
import { makeFlow, advanceFlow, lift, stretch, fountain } from './flow.js'
import { drawCandy } from './glass.js'
import { paintFlow } from './splash.js'
import { header, backdrop, recipeTray, pressButton, resultCard, journal } from './ui.js'
import { challenge, challengeEntry } from './challenge.js'
import { createStudio, materialTabs } from './studio.js'
import { experiment, labButton } from './experiment.js'

const key='burst-lab:recipes:v1'
const rareKey='burst-lab:rare:v1'
const mask=(1<<total)-1

function savedRecipes() {
  try {
    const base=Number(saves.getItem(key)) & mask
    const hidden=Number(saves.getItem(rareKey))
    return unlockedBonuses(base).reduce((book,earned,i)=>
      earned && (hidden & (1<<i)) ? book|(1<<(total+i)) : book,base)
  } catch { return 0 }
}

export function createGame({ctx:c,sfx}) {
  let shell=0,core=0,book=savedRecipes(),count=book.toString(2).split('1').length-1
  let bonus=unlockedBonuses(book),prize=-1,tip=''
  let open=false,isNew=false,time=0,entry=1
  let pieces=[],cracks=[],stage=0,fromButton=false
  let m=makeBody(),flow=null,gesture=null,lastPoint=null
  m.mix=makeBeads()
  let match=null
  let lab=null
  let mode=0
  const studio=createStudio(c,sfx)

  function spawn(s,f) {
    shell=s;core=f
    open=false;flow=null;prize=-1;gesture=null;lastPoint=null
    time=stage=entry=0
    pieces=[];cracks=[]
    m=makeBody()
    m.mix=makeBeads()
  }

  function finish() {
    m.down=false
    m.mix.drawing=false
    gesture=null;lastPoint=null
    flow=makeFlow(m,core)
    if(m.mix.count===m.mix.beads.length){
      flow.prism=true
      flow.effect='Six pops · Rainbow rush'
      sfx('perfect')
    }
    pieces=explode(shell,core,m.cx,m.cy,m.chain?-2*m.chain.x:-m.x)
    const bit=1<<recipeId(shell,core)
    isNew=!(book&bit)
    if(isNew) {
      book|=bit
      count++
      const next=unlockedBonuses(book)
      prize=next.findIndex((earned,i)=>earned && !bonus[i])
      bonus=next
      try {
        saves.setItem(key,String(book&mask))
        saves.setItem(rareKey,String(book>>total))
      } catch { /* 存储不可用时仍可在本次游玩中收集。 */ }
    }
    sfx(['crunch','jelly','glass'][shell])
    sfx('pop')
  }

  function press(delta) {
    const previous=m.pressure
    m.pressure=Math.min(1,m.pressure+delta)
    const thresholds=shells[shell].cracks
    if(shell===1 && Math.floor(previous*3)<Math.floor(m.pressure*3) && m.pressure<1)sfx('squish')
    const before=stage
    while(stage<thresholds.length && m.pressure>=thresholds[stage]) {
      fracture(cracks,m.x,m.y,m.pressure)
      stage++
    }
    if(before!==stage && m.pressure<1)sfx(shell===2 && stage%2===0?'tick':'crack')
    if(m.pressure>=1)finish()
  }

  function settle(wall) {
    if(!(wall>0))return
    const age=flow.age
    const pulled=flow.pull
    const dropTimer=pulled?.release
    advanceFlow(flow,wall)
    if(pulled && (!flow.pull || dropTimer>pulled.release))sfx('drip')
    if(age<0.39 && flow.age>=0.39 && wall<0.55)sfx('drip')
    if(age<0.55 && flow.age>=0.55 && isNew)sfx(prize>=0||count===collectionSize?'perfect':'good')
    if(flow.age<1.8 && pieces.length) {
      const steps=Math.ceil(wall*90)
      for(let i=0;i<steps;i++)updatePieces(pieces,wall/steps)
    } else if(pieces.length)pieces=[]
  }

  function update(t,dt,wall) {
    if(gesture)gesture.age+=wall
    if(flow) {
      settle(wall)
      return
    }
    advanceBeads(m.mix,wall)
    if(m.chain) {
      // 一指轻点产生两次相向挤压，第二次反弹时按最初命中位置喷溅。
      const a=m.chain
      const previous=a.progress
      a.age+=wall
      a.progress=Math.min(1,a.age/a.duration)
      if(previous<0.48 && a.progress>=0.48 && a.progress<1) {
        m.x=m.targetX=-a.x*0.74
        m.y=m.targetY=-a.y*0.74
        poke(m,shell)
        sfx(shell===1?'jelly':'tick')
      }
      a.force=0.14+0.94*Math.sin(a.progress*Math.PI*2)**2
      const target=a.start+(1-a.start)*a.progress
      press(a.progress===1?1:Math.max(0,target-m.pressure))
      if(flow){settle(a.age-a.duration);return}
    } else if(m.mix.drawing) {
      // 划珠时只保持轻微压痕，慢慢画圈也不会因长按而提前爆浆。
      m.pressure+=(0.16-m.pressure)*(1-Math.exp(-wall*12))
    } else if(m.down){
      const duration=shells[shell].duration
      const held=Math.min(wall,(1-m.pressure)*duration)
      time+=held
      press(Math.min(1,wall/duration))
      if(flow){
        settle(wall-held)
        return
      }
    } else {
      m.pressure=Math.max(0,m.pressure-wall*1.48)
      if(m.pressure===0){cracks=[];stage=time=0}
    }
    for(const line of cracks)line.age+=wall
    entry=Math.min(1,entry+wall*3.4)
    advanceBody(m,shell,t,dt,entry)
  }

  function bookTap(x,y) {
    for(let s=0;s<shells.length;s++)for(let f=0;f<cores.length;f++) {
      if(hit(x,y,34+82*f,178+101*s,75,93)) {
        spawn(s,f);sfx('tap');return
      }
    }
    for(let i=0;i<rare.length;i++)if(hit(x,y,34+110*i,520,101,123)){
      if(bonus[i]) {
        spawn(rare[i].shell,cores.length+i)
        sfx('jelly')
      } else {
        tip=rare[i].hint+' to unlock '+rare[i].title
        sfx('tick')
      }
      return
    }
    if(hit(x,y,304,102,50,51)||!hit(x,y,18,89,354,610)) {
      open=false;sfx('tap')
    }
  }

  function shuffle() {
    const id=recipeId(shell,core)
    const all=[],fresh=[]
    for(let i=0;i<collectionSize;i++){
      if(i===id || (i>=total && !bonus[i-total]))continue
      all.push(i)
      if(!(book&(1<<i)))fresh.push(i)
    }
    const pool=fresh.length?fresh:all
    const next=pool[Math.floor(Math.random()*pool.length)]
    if(next<total)spawn(Math.floor(next/cores.length),next%cores.length)
    else spawn(rare[next-total].shell,cores.length+next-total)
    sfx('swish')
  }

  function drawThrough(x,y) {
    touch(m,x,y)
    const hits=sweep(m,lastPoint.x,lastPoint.y,x,y)
    lastPoint={x,y}
    if(hits){
      m.pulse=1
      if(m.mix.count===m.mix.beads.length)finish()
      else sfx(['jelly','drip','squish'][m.mix.count%3])
    }
  }

  function pointer(type,x,y) {
    if(match){
      const wasFinished=match.finished
      if(match.pointer(type,x,y)){match=null;sfx('swish')}
      else if(type==='down'&&wasFinished&&!match.finished)return 'next-round'
      return
    }
    if(type==='down' && !open && !studio.album && hit(x,y,15,548,360,62)){
      const next=Math.min(3,Math.floor((x-15)/90))
      if(mode!==next){
        mode=next
        sfx('swish')
      }
      return
    }
    if(mode){
      const wasFinished=!studio.album&&studio.finished(mode)
      mode=studio.pointer(mode,type,x,y)
      if(type==='down'&&wasFinished&&!studio.album&&!studio.finished(mode))return 'next-round'
      return
    }
    if(type==='cancel'||type==='up'){
      if(type==='up' && lastPoint && m.mix.drawing)drawThrough(x,y)
      m.mix.drawing=false
      lastPoint=null
      const tap=type==='up' && gesture && gesture.age<=0.32 && Math.hypot(x-gesture.x,y-gesture.y)<13
      if(m.down && tap) {
        m.chain={x:m.x,y:m.y,progress:0,age:0,start:m.pressure,force:0.14,duration:[0.57,0.68,0.45][shell]}
        poke(m,shell)
      } else if(m.down && type==='up')sfx(shell===1?'jelly':'swish')
      m.down=false
      if(flow?.pull?.held) {
        if(tap){fountain(flow,gesture.x);sfx('pop')}
        else flow.pull.held=false
      }
      gesture=null
      return
    }
    if(type==='move'){
      if(gesture && Math.hypot(x-gesture.x,y-gesture.y)>=13)gesture=null
      if(flow?.pull?.held){stretch(flow,x,y);return}
      if(!m.down || fromButton)return
      if(!gesture && lastPoint)drawThrough(x,y)
      else touch(m,x,y)
      return
    }
    if(type!=='down')return
    if(open){bookTap(x,y);return}
    if(!flow && hit(x,y,225,470,151,66)){
      lab??=experiment(c,sfx)
      match=lab
      sfx('swish');return
    }
    if(hit(x,y,201,65,173,57)){match=challenge(c,sfx);sfx('good');return}
    if(hit(x,y,216,11,114,45)){open=true;tip='';sfx('tap');return}
    if(hit(x,y,16,65,178,57)){shuffle();return}
    for(let s=0;s<shells.length;s++){
      if(hit(x,y,76+96*s,616,88,52)){
        spawn(s,core>=cores.length && shell!==s ? 0 : core)
        sfx('tap');return
      }
    }
    for(let f=0;f<cores.length;f++){
      if(hit(x,y,76+72*f,681,64,70)){spawn(shell,f);sfx('tap');return}
    }
    fromButton=flow?hit(x,y,36,473,318,60):hit(x,y,17,471,203,63)
    if(flow){
      if(flow.age>=0.5 && fromButton){
        if(prize>=0 && x>167)spawn(rare[prize].shell,cores.length+prize)
        else spawn(shell,core)
        sfx('swish')
      } else if(lift(flow,x,y)){
        gesture={x,y,age:0}
        sfx('squish')
      }
      return
    }
    if(m.chain)return
    const dx=(x-m.cx)/m.sx,dy=(y-m.cy)/m.sy
    if(!fromButton && Math.hypot(dx,dy)>radius*profile(shell,Math.atan2(dy,dx))+6)return
    if(fromButton)touch(m,m.cx,m.cy-38*m.sy)
    else touch(m,x,y)
    gesture={x,y,age:0}
    if(!fromButton)lastPoint={x,y}
    poke(m,shell)
    m.down=true
    sfx(shell===1?'squish':'tap')
    press(0.06)
  }

  function draw(t,dt,wall=dt) {
    c.lineJoin='round';c.lineCap='round'
    if(match){match.draw(t,Math.max(0,wall));return}
    if(mode){studio.draw(mode,t,Math.max(0,wall));return}
    if(!open)update(t,clamp(dt,0,0.08),Math.max(0,wall))
    const p=flavors[core]
    backdrop(c,p,t)
    if(flow) {
      paintFlow(c,flow,pieces,core,shell,t)
      resultCard(c,flow,isNew,count,time,p,prize,t)
    } else drawCandy(c,m,shell,core,t,cracks)
    header(c,p,count,p.title+' · '+shells[shell].name)
    challengeEntry(c)
    pressButton(c,m,!!flow,flow?.age??0,p,prize)
    if(!flow)labButton(c)
    materialTabs(c,mode)
    recipeTray(c,shell,core,book)
    if(open)journal(c,book,shell,core,count,bonus,tip)
  }
  return {draw,pointer,
    get playing(){return !open&&!studio.album},
    get finished(){return match?match.finished:mode?studio.finished(mode):false}
  }
}
