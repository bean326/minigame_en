import {compact,hit,round,txt} from '../../shared/paint.js'
import {clamp,tau} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'
import {cx,cy,ingredients,mixture,touchMix,advanceMix} from './mixture.js'
import {sample,paintVessel} from './vessel.js'
import {formulas,motions,duration,effort,signature,matches,readRecords,saveRecords,
  paintReaction,emblem,blendName} from './reactions.js'
import {postcard} from './postcard.js'

const ink='#322352',violet='#7048d6',teal='#08787d'
const instructions=['Pull up from the bottom','Tap and release','Stir around the rim','Hold until it glows','Swipe across the dish']
const single=i=>ingredients.map((_,k)=>k===i?1:0)
const portionsText=v=>v.map((n,i)=>n?ingredients[i].name+'×'+n:'').filter(Boolean).join('  ')

function choice(c,text,x,y,w,h,fill,color,size=16){
  round(c,x,y+3,w,h,h/2,'#65489a24')
  round(c,x,y,w,h,h/2,fill,'#ffffffb0',1.3)
  txt(c,text,x+w/2,y+h/2,size,color,800,'center',w-10)
}

export function labButton(c){
  round(c,227,478,146,55,23,'#116097')
  const paint=gradient(c.createLinearGradient(232,477,360,520),'#0fabaa','#0089b5','#5464dc')
  round(c,227,473,146,55,23,paint,'#fff',1.5)
  c.save();c.translate(252,500);c.rotate(-0.19)
  c.beginPath();c.moveTo(-5,-12);c.lineTo(-5,-3);c.lineTo(-12,9)
  c.quadraticCurveTo(-14,14,-7,14);c.lineTo(7,14)
  c.quadraticCurveTo(14,14,12,9);c.lineTo(5,-3);c.lineTo(5,-12)
  c.lineWidth=2.2;c.strokeStyle='#fff';c.stroke()
  stroke(c,[-8,-12,8,-12],2.5,'#fff')
  stroke(c,[-6,8,-4,6,5,7,7,9,-7,9],3,'#ffe27c')
  oval(c,1,0,2,2,'#fff')
  star(c,12,-10,6,'#ffff96')
  c.restore()
  txt(c,'Mix Lab',313,501,18,'#fff',900)
  stroke(c,[354,497,358,501,354,505],2,'#fff')
}

function cabinet(c,m,button){
  round(c,13,553,364,215,24,'#c4b6ea81')
  round(c,13,549,364,215,24,'#fffffff2','#fff',1.4)
  const small=compact(c)
  if(small)txt(c,'Tap +1 · Swipe down −1 · Hold to isolate',195,578,20,ink,700,'center',336)
  else {
    txt(c,'Add',32,578,17,ink,800,'left')
    txt(c,'Tap +1 · Swipe down −1 · Hold to isolate',353,578,13,'#695681',600,'right')
  }
  ingredients.forEach((p,id)=>{
    const x=24+116*(id%3),y=601+76*Math.floor(id/3)
    const n=m.portions[id]
    round(c,x,y+3,110,65,16,'#ddd8e7')
    round(c,x,y,110,65,16,n?p.light:'#f7f5ff',n?p.ink:'#ede9f7',n?1.8:1)
    if(small){
      sample(c,id,x+(n?35:55),y+19,14)
      if(n)txt(c,'×'+n,x+73,y+20,20,p.ink,700)
      txt(c,p.name,x+55,y+48,20,n?p.ink:ink,800,'center',100)
    }else{
      sample(c,id,x+24,y+32,18)
      txt(c,p.name,x+74,y+(n?23:33),15,n?p.ink:ink,800,'center',62)
      if(n)txt(c,n+(n===1?' scoop':' scoops'),x+74,y+45,13,p.ink,700)
    }
    if(button?.id===id){
      round(c,x,y,110,65,16,'#493390c9')
      const hint=button.remove?button.remove<=n-(m.active.length===1?1:0)?'Remove '+button.remove:'Empty':
        button.age>=0.48?'Release to isolate':n>=9?'9 scoops max':'Add scoop'
      txt(c,hint,x+55,y+29,16,'#fff',800,'center',99)
      if(!button.remove)round(c,x+16,y+46,78*Math.min(1,button.age/0.48),4,2,'#fff')
    }
  })
}

function goalPanel(c,m,f,notice) {
  const found=!!notice
  const chosen=found?formulas[notice.id]:f
  const missing=chosen.ids.filter(i=>!m.ratio[i])
  let hint=found?blendName(chosen)+' · '+motions[chosen.motion]:
    (missing.length?missing.length>2?'Mix all six ingredients':'Add '+missing.map(i=>ingredients[i].name).join(', '):'')+
    (missing.length?' · ':'')+instructions[chosen.motion]
  const progress=m.grip&&matches(chosen,m)?clamp(effort(chosen.motion,m.grip),0,1):0
  if(compact(c)) {
    if(found)hint=motions[chosen.motion]
    else if(missing.length)hint=missing.length>2?'Mix all six ingredients':'Add '+missing.map(i=>ingredients[i].name).join(' + ')
  }
  if(progress>=1)hint='Release to see the reaction!'
  round(c,16,453,358,84,22,found?'#fff9e8':'#fffaffed','#fff',1.5)
  txt(c,(found?notice.fresh?'New · ':'Remixed · ':'Goal · ')+chosen.name,33,478,19,found?'#b05120':violet,900,'left',found?181:233)
  txt(c,hint,33,510,found?14:hint.length>14?13:15,ink,700,'left',found?181:233)
  if(found){
    choice(c,'Share',220,472,75,42,violet,'#fff',15)
    choice(c,'Replay',299,472,63,42,'#bf5827','#fff',15)
  }else choice(c,'Next ›',275,472,86,42,'#eee5ff',violet,15)
  if(progress>0)round(c,34,526,226*progress,4,2,progress>=1?'#f99239':'#af84e7')
}

function catalog(c,selected,records,count) {
  round(c,0,0,390,780,0,'#1e123e94')
  round(c,13,50,364,686,28,'#fffaff')
  txt(c,'Reactions',31,89,23,ink,900,'left')
  txt(c,count+' / 16',177,90,16,violet,800,'left')
  choice(c,'×',314,69,42,38,'#eee7fa',ink,25)
  txt(c,'Choose a goal or replay a discovery',32,126,14,'#725988',600,'left',326)
  for(const f of formulas){
    const x=27+85*(f.id%4),y=150+92*Math.floor(f.id/4)
    const saved=!!records[f.id]
    round(c,x,y,80,85,15,saved?'#fef1d2':'#f1edfa',f===selected?violet:'#e6dfed',f===selected?2.5:1)
    c.save()
    if(!saved)c.globalAlpha=0.4
    const name=f.id===15&&!saved?'Secret':f.name
    const split=compact(c)&&name.includes(' ')
    emblem(c,f,x+40,y+(split?22:31),split?16:22)
    c.restore()
    if(saved)star(c,x+64,y+15,9,'#e98721')
    const lines=split?name.split(' '):[name]
    lines.forEach((label,i)=>txt(c,label,x+40,y+(split?51+i*20:67),14,f===selected?violet:ink,700,'center',73))
  }
  const record=records[selected.id]
  round(c,27,529,336,116,19,'#f3ecff')
  const title=(record?'Found · ':selected.id===15?'Secret · ':'Find · ')+selected.name
  txt(c,title,record?46:195,552,18,ink,900,record?'left':'center',record?215:310)
  if(record)choice(c,'Share',269,533,84,35,'#0a8189','#fff',15)
  const text=record?portionsText(record.amounts):blendName(selected)
  if(text.length>23){
    const v=text.split('  ')
    txt(c,v.slice(0,3).join('  '),195,577,13,teal,700,'center',314)
    txt(c,v.slice(3).join('  '),195,compact(c)?598:595,13,teal,700,'center',314)
  }else txt(c,text,195,585,15,teal,700)
  txt(c,instructions[selected.motion],195,620,15,violet,700)
  choice(c,record?'Remix':'Prepare',29,661,record?164:332,48,violet,'#fff',17)
  if(record)choice(c,'Slow replay',203,661,158,48,'#e7e1fb',violet,17)
}

function showing(c,play) {
  const f=formulas[play.record.id]
  const progress=clamp(play.elapsed/duration,0,1)
  round(c,18,462,354,287,25,'#fffcffed','#fff',1.6)
  txt(c,'Slow motion  × 0.35',195,497,15,violet,800)
  txt(c,f.name,195,539,28,ink,900)
  txt(c,blendName(f)+' · '+motions[f.motion],195,582,17,teal,700)
  round(c,52,618,286,8,4,'#e4ddf1')
  if(progress)round(c,52,618,286*progress,8,4,violet)
  choice(c,'Replay',42,661,132,52,'#eee7fb',violet,17)
  choice(c,'Back to lab',185,661,163,52,violet,'#fff',17)
}

export function experiment(c,sfx) {
  const records=readRecords()
  let m=mixture(single(0)),goal=formulas[0],book=null,button=null
  let slow=false,notice=null,play=null,elapsed=0,card=null
  function prepare(portions,target=null){
    const turn=m.twist
    m=mixture(portions)
    if(!target&&m.active.length>1&&turn)m.twist=turn
    notice=null
    const pairs=formulas.filter(f=>matches(f,m))
    const near=formulas.filter(f=>f.ids.some(id=>m.ratio[id]))
    goal=target||pairs.find(f=>f.id===15)||pairs.find(f=>!records[f.id])||pairs[0]||
      near.find(f=>!records[f.id])||near[0]
    sfx('swish',0.72)
  }
  function watch(record){
    const sample=mixture(record.amounts)
    sample.twist=record.twist
    play={record,sample,elapsed:0}
    book=null
    sfx('rewind',0.6)
  }
  function showCard(record){
    card=postcard(record,sfx)
    sfx('paper',0.6)
  }
  function pointer(type,x,y){
    if(card){
      const action=card.pointer(type,x,y)
      if(action==='remix'){
        const target=book||formulas[notice.id]
        prepare(records[target.id].amounts,target)
        book=null
      }
      if(action)card=null
      return
    }
    if(play){
      if(type==='down'){
        if(hit(x,y,38,653,140,66))watch(play.record)
        else if(hit(x,y,181,653,173,66)||hit(x,y,10,8,90,47)||y<445){play=null;sfx('tap')}
      }
      return
    }
    if(book) {
      if(type!=='down')return
      if(hit(x,y,305,60,62,55)||!hit(x,y,13,50,364,686)){book=null;sfx('tap');return}
      if(hit(x,y,27,149,339,367)){
        const id=Math.floor((x-27)/85)+4*Math.floor((y-149)/92)
        book=formulas[id]
        sfx('tap')
      }else if(records[book.id]&&hit(x,y,257,528,105,46)){
        showCard(records[book.id])
      }else if(hit(x,y,25,654,340,66)) {
        const saved=records[book.id]
        if(saved&&x>200)watch(saved)
        else {
          prepare(saved?saved.amounts:ingredients.map((_,i)=>book.ids.includes(i)?1:0),book)
          book=null
        }
      }
      return
    }
    if(button){
      const delta=y-button.y
      if(type==='cancel'||Math.abs(x-button.x)>48||delta< -34){button=null;return}
      if(delta>=22)button.remove=Math.min(Math.floor((delta-22)/18)+1,
        Math.max(1,m.portions[button.id]-(m.active.length===1?1:0)))
      if(type==='up'){
        const {age,id,remove}=button
        button=null
        const next=age>=0.48&&!remove?single(id):m.portions.slice()
        if(remove){
          next[id]=Math.max(m.active.length===1?1:0,next[id]-remove)
        }else if(age<0.48)next[id]=Math.min(9,next[id]+1)
        if(next.every((v,i)=>v===m.portions[i])){sfx('tick');return}
        prepare(next)
        sfx(ingredients[id].sound,0.71)
      }
      return
    }
    if(type==='down'){
      if(hit(x,y,9,7,75,49))return true
      if(hit(x,y,211,8,119,49)){book=notice?formulas[notice.id]:goal;sfx('tap');return}
      if(hit(x,y,14,60,92,44)){prepare(single(0),formulas[0]);return}
      if(hit(x,y,278,60,98,44)){slow=!slow;sfx('tick');return}
      if(hit(x,y,14,449,361,92)){
        if(notice&&hit(x,y,213,463,84,60))showCard(notice)
        else if(notice)watch(notice)
        else {book=goal;sfx('tap')}
        return
      }
      for(let id=0;id<ingredients.length;id++){
        if(hit(x,y,24+116*(id%3),600+76*Math.floor(id/3),110,68)){
          button={x,y,id,age:0}
          return
        }
      }
      if(Math.hypot(x-cx,y-cy)<158)notice=null
    }
    const gesture=touchMix(m,type,x-cx,y-cy,sfx)
    if(!gesture)return
    const result=signature(m,gesture,goal,records)
    if(!result)return
    const fresh=!records[result.id]
    records[result.id]=result
    saveRecords(records)
    notice={...result,fresh}
    elapsed=0
    sfx(fresh?'perfect':'good')
  }

  function draw(t,wall){
    if(card){card.draw(c,wall);return}
    const count=records.filter(Boolean).length
    if(play){
      play.elapsed=Math.min(duration,play.elapsed+wall*0.35)
      advanceMix(play.sample,wall*0.35)
    }else if(!book){
      if(button)button.age+=wall
      const dt=slow?wall*0.35:wall
      elapsed+=dt
      advanceMix(m,dt,wall)
    }
    const scene=play?play.sample:m
    const names=scene.active.map(i=>ingredients[i].name)
    c.fillStyle=gradient(c.createLinearGradient(0,0,300,780),'#f2e7ff','#fcf9ff','#dee9ff','#f1dbfa')
    c.fillRect(0,0,390,780)
    c.save()
    c.translate(cx,cy)
    paintVessel(c,scene)
    const reaction=play?.record??notice,age=play?play.elapsed:elapsed
    if(reaction&&age<duration){
      c.beginPath();c.arc(0,0,149,0,tau);c.clip()
      paintReaction(c,reaction,age)
    }
    c.restore()
    choice(c,'‹ Back',14,11,68,40,'#fff',ink,15)
    txt(c,'Mix Lab',147,32,22,ink,900)
    choice(c,'Book '+count+' / 16',215,11,111,40,'#fff',violet,15)
    if(!play){
      choice(c,'Reset',17,63,80,38,'#ffffffcd',violet,15)
      choice(c,slow?'Normal':'Slow',285,63,88,38,slow?violet:'#fff',slow?'#fff':violet,15)
    }
    txt(c,names.length>2?names.length+' types':names.join('+'),195,83,17,ink,800,'center',176)
    if(play)showing(c,play)
    else{
      goalPanel(c,m,goal,notice)
      cabinet(c,m,button)
      if(book)catalog(c,book,records,count)
    }
  }
  return {draw,pointer}
}
