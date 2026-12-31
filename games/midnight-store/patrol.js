import {saves} from '../../shared/platform.js'
import {round,txt,button,hit} from '../../shared/paint.js'
import {reading,fade} from '../../shared/scene.js'
import {wings,annexDetail} from './annex.js'
import {createComparison} from './comparison.js'
import {createSwitchboard} from './switchboard.js'
import {cases,rooms,decor} from './anomalies.js'

const night='#081820',ice='#8defdd',white='#f3f7ef',grey='#a1b9c0',gold='#ffd18f',red='#ff8980'
const storeKey='night:patrol:1'
const clamp=x=>Math.min(390,Math.max(0,x))
const top=75

// 存档保留原来十二个低位。四十八位仍是安全整数，位运算会截断到三十二位。
export const recorded=(mask,id)=>Math.floor(mask/2**id)%2===1
const count=(mask,zone)=>cases.reduce((n,_,i)=>n+Number(Math.floor(i/12)===zone&&recorded(mask,i)),0)
export function newPatrol(mask,random=Math.random,last=[],double=false){
  const start=last.length?(Math.floor(last[0]/12)+1)%wings.length:0
  const zones=wings.map((_,i)=>(start+i)%wings.length)
  const zone=zones.sort((a,b)=>count(mask,a)-count(mask,b))[0]
  const targets=[0,1,2].map(room=>{
    const all=[0,1,2,3].map(i=>zone*12+room*4+i)
    const selected=[]
    while(selected.length<(double?2:1)){
      const remaining=all.filter(id=>!selected.includes(id))
      const fresh=remaining.filter(id=>!recorded(mask,id))
      const pool=fresh.length?fresh:remaining.filter(i=>i!==last[room])
      selected.push(pool[Math.floor(random()*pool.length)])
    }
    return selected
  })
  return {deck:targets.map(row=>row[0]),targets,zone,double,hits:[],mask,index:0,errors:0,misses:0,found:false,report:false}
}
export function locate(p,x,y){
  if(p.found||p.report||!hit(x,y,0,0,390,390))return null
  const row=p.targets[p.index]
  const dist=id=>Math.hypot(cases[id][0]-x,cases[id][1]-y)
  const id=row.filter(k=>dist(k)<=cases[k][2]).sort((a,b)=>dist(a)-dist(b))[0]
  if(id===undefined){p.errors++;p.misses++;return false}
  if(p.hits.includes(id))return null
  if(!recorded(p.mask,id))p.mask+=2**id
  p.hits.push(id);p.misses=0
  p.found=p.hits.length===row.length
  return true
}
export function nextRoom(p){
  if(!p.found||p.report)return
  if(p.index===2){p.report=true;return}
  p.index++;p.found=false;p.misses=0;p.hits=[]
}

export function createPatrol(c,sfx,film,annex){
  let mask=0
  try{
    const saved=Number(saves.getItem(storeKey))
    if(Number.isSafeInteger(saved)&&saved>=0&&saved<2**cases.length)mask=saved
  }catch{}
  let state,pressed,split=null,old=false,miss=null,age=0,focus=0,intro=true,view=-1,tab=0
  const total=()=>mask.toString(2).split('1').length-1
  const ledger=()=>total()+' / '+cases.length
  const comparison=createComparison(c,frame,sfx)
  const phone=createSwitchboard(c,frame,sfx)
  const areas=()=>wings.filter((_,zone)=>count(mask,zone)>0).length
  const canCall=()=>areas()===wings.length
  function dial(){
    if(canCall())phone.open(mask)
  }
  function reset(double=false){
    phone.close()
    comparison.close()
    state=newPatrol(mask,Math.random,state?.deck,double)
    age=focus=0;old=false;view=-1;pressed=split=miss=null
  }
  function openBook(id){view=id;tab=Math.floor(id/12);sfx('paper')}
  reset()
  function call(t){
    const report=state.report
    round(c,20,250,166,44,22,'#161b1dee',report?ice:gold)
    const color=report?ice:gold
    c.save();c.translate(45,272);c.rotate(-.6+(report?0:Math.max(0,Math.sin(t*3))*.16*Math.sin(t*27)))
    c.beginPath();c.strokeStyle=color;c.lineWidth=4
    c.arc(6,0,12,Math.PI*.61,Math.PI*1.39);c.stroke()
    for(const n of [-1,1])round(c,-1,10*n-3,8,6,2,color)
    c.restore()
    txt(c,report?'Patrol files':intro?'Patrol call':'Resume patrol',64,273,14,color,700,'left')
    txt(c,'›',172,272,18,color,650)
  }
  function frame(room,id,t){
    if(room<3){
      film.draw(c,room,0)
      decor(c,film,room,id,t)
    }else{
      annex.draw(c,room-3,0)
      for(const k of Array.isArray(id)?id:[id])if(k>=12)annexDetail(c,k,t,annex)
    }
  }
  function mark(x,y,r,col){
    c.save();c.lineWidth=2.5;c.strokeStyle=col
    c.shadowColor=night;c.shadowBlur=4;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.stroke();c.restore()
  }
  function desk(t){
    film.draw(c,3,top)
    c.save();c.translate(45,top+111);c.rotate(-.07)
    c.scale(.23,.19);frame(0,-1,t)
    c.fillStyle='#8ebbd938';c.fillRect(0,0,390,390);c.restore()
    const phase=t*1.15%1
    c.save();c.globalAlpha=1-phase;mark(301,top+193,40+26*phase,gold);c.restore()
    fade(c,389,77,[[0,'#08182000'],[1,night]])
    txt(c,'INCOMING   /   EXT. 02',22,472,14,gold,650,'left')
    txt(c,'But I\'m here alone',22,518,24,white,800,'left')
    reading(c,'“I left three recordings. Compare them to the live feeds. Find what changed in each.”',22,572,342,17,26,white)
    button(c,'Pick up and open cameras  ›',20,659,350,61,ice,night,17)
    if(mask){
      button(c,'Evidence   '+ledger()+'  ›',20,728,canCall()?166:350,44,'#21343c',gold,15)
      if(canCall())button(c,'Call Ext. 02  ›',196,728,174,44,'#42312a',gold,15)
    }
    else txt(c,'Pause anytime. Your guest will wait.',195,748,13,grey)
  }
  function closeup(id,topY,t,before=false){
    const [x,y]=cases[id],z=1.52
    c.save();round(c,20,topY,350,216,12);c.clip()
    c.translate(Math.min(20,Math.max(370-390*z,195-x*z)),topY+Math.min(0,Math.max(216-390*z,108-y*z)))
    c.scale(z,z);frame(Math.floor(id/4),before?-1:id,t)
    if(!before)mark(x,y,34,gold)
    c.restore()
  }
  const slot=id=>[20+89*(id%4),441+82*Math.floor(id%12/4),83,48]
  const reportSlot=(p,i)=>[20+119*Math.floor(i/(p.double?2:1)),403+(p.double?i%2*40:0),112,p.double?36:44]
  function evidence(t){
    const before=pressed&&hit(pressed.x,pressed.y,20,75,350,216)
    txt(c,'Evidence file    '+ledger(),20,36,18,white,750,'left')
    button(c,'Back',242,15,85,42,'#1c363c',ice,14)
    if(Math.floor(view/12)===tab){
      closeup(view,75,t,before)
      txt(c,cases[view][3],20,314,19,gold,750,'left',184)
      txt(c,before?'Closed · Release for live':'Hold to compare',370,314,13,ice,600,'right')
      reading(c,cases[view][5],21,343,348,14,19,white,500,2)
    }else{
      c.save();round(c,20,75,350,216,12);c.clip();c.translate(0,15);frame(tab*3,-1,t);c.restore()
      txt(c,wings[tab]+' unchecked',195,326,18,gold,700)
      txt(c,'Resume patrol. Find changes on three feeds.',195,353,14,grey)
    }
    wings.forEach((title,i)=>button(c,title+' '+count(mask,i),20+i*89,374,83,34,i===tab?gold:'#213a44',i===tab?night:white,14))
    rooms.slice(tab*3,tab*3+3).forEach((name,r)=>txt(c,name,21,424+82*r,13,grey,600,'left'))
    for(let id=tab*12;id<tab*12+12;id++){
      const item=cases[id],known=recorded(mask,id),on=id===view
      button(c,known?item[3]:'Unseen',...slot(id),on?ice:known?'#24404b':'#102630',on?night:known?white:'#7e989f',13)
    }
    button(c,intro?'Back to call':'Resume patrol',20,676,canCall()?166:350,55,ice,night,16)
    if(canCall())button(c,'Call Ext. 02  ›',196,676,174,55,'#42312a',gold,15)
    txt(c,canCall()?total()===cases.length?'All audio restored. Hear the last message.':'Four zones restored. Call Ext. 02.':'Find a clue in each zone to call Ext. 02.',195,753,13,grey)
  }
  function report(shift,t){
    const p=state,list=p.targets.flat()
    const i=list[focus],[,,,name,,story]=cases[i]
    const rank=p.errors===0?p.double?'Double detective':'Perfect witness':p.errors<=2?'Investigator':'Night patrol'
    txt(c,rank,22,96,26,white,800,'left')
    txt(c,'Solved '+list.length+'    ·   Misses '+p.errors+' ',23,148,14,ice,650,'left')
    button(c,'Evidence '+ledger()+'  ›',225,117,145,48,'#233842',gold,14)
    closeup(i,178,t)
    list.forEach((id,j)=>{
      const label=rooms[Math.floor(id/4)]+(p.double?'  '+(j%2+1):'')
      button(c,label,...reportSlot(p,j),focus===j?ice:'#1d343b',focus===j?night:white,14)
    })
    txt(c,name,22,504,20,gold,750,'left')
    reading(c,story,22,535,342,15,21,white)
    const status=shift.retried?'Undo already used tonight.':shift.patrolPass?'One undo tonight, shared with prints.':'Earn one undo with two misses or fewer.'
    txt(c,status,195,595,14,ice,550)
    button(c,'Double trouble',20,616,148,44,'#463228',gold,15)
    button(c,'Spot the difference  ›',180,616,190,44,'#24424b',ice,15)
    button(c,'New set',20,670,148,58,'#263d49',white,16)
    button(c,'Back to till  ›',180,670,190,58,ice,night,16)
    if(canCall())button(c,total()===cases.length?'All filed  ·  Call for the finale  ›':'Restored  ·  Call Ext. 02  ›',20,735,350,39,'#183538',gold,14)
    else txt(c,'Seen '+areas()+' / 4 zones  ·  Find one clue each to call',195,751,13,grey)
  }
  function draw(t,wall,shift){
    const p=state,room=p.index,row=p.targets[room],camera=room+p.zone*3
    const id=p.found?p.hits[p.hits.length-1]:row.find(k=>!p.hits.includes(k))
    const [x,y,r,title,tip,story]=cases[id]
    age+=wall
    c.fillStyle=night;c.fillRect(0,0,390,780)
    if(phone.active){phone.draw(t,wall);return}
    if(comparison.active){comparison.draw(t);return}
    if(view>=0){evidence(t);return}
    txt(c,p.report?'Midnight Mart  /  Patrol':'Patrol    0'+(room+1)+' / 03',21,36,18,white,750,'left',210)
    button(c,'Counter',242,15,85,42,'#1c363c',ice,14)
    if(intro){desk(t);return}
    if(p.report){report(shift,t);return}
    c.save();c.translate(0,top);c.beginPath();c.rect(0,0,390,390);c.clip()
    frame(camera,old?-1:row,t)
    if(split!==null){
      c.save();c.beginPath();c.rect(0,0,split,390);c.clip()
      frame(camera,-1,t);c.restore()
      c.fillStyle=gold;c.fillRect(split-1,0,2,390)
      round(c,Math.max(0,Math.min(348,split-21)),164,42,32,16,gold)
      txt(c,'‹  ›',Math.max(21,Math.min(369,split)),180,18,night,750)
    }
    c.fillStyle='#8eeff910';c.fillRect(0,t*40%390,390,8)
    for(let j=0;j<390;j+=3){c.fillStyle='#10212928';c.fillRect(0,j,390,1)}
    round(c,14,12,119,28,6,'#07171aea')
    txt(c,split!==null?'Old  /  Live':old?'Closed  00:00':'Live  01:31',73,26,14,old||split!==null?gold:ice,650)
    if(!old&&split===null)for(const k of p.hits){
      const [u,v,size]=cases[k];mark(u,v,Math.min(size,42)+Math.sin(t*4)*2,ice)
    }
    if(!p.found&&p.misses>=3&&!old&&split===null)mark(x,y,r+6*Math.sin(t*4),gold)
    if(miss&&t-miss.t<.46)mark(miss.x,miss.y,9+34*(t-miss.t),red)
    c.restore()
    for(let j=0;j<3;j++)round(c,20+119*j,480,111,4,2,j<room||room===j&&p.found?ice:j===room?gold:'#27414d')
    txt(c,rooms[camera]+(p.double?'   ·   Two changes '+p.hits.length+' / 2':'    /    0'+(room+1)),21,513,14,ice,650,'left')
    txt(c,'Misses '+p.errors+' ',368,513,13,grey,600,'right')
    txt(c,p.found?title:old?'Closing footage':p.misses>=3?'Tap inside the gold ring':p.misses===2?'A clerk left you a clue':p.misses?'No change. Look again.':p.hits.length?'One more change':p.double?'Find two changes':'Tap what changed',20,554,22,white,750,'left')
    const hint=old?'Go live to mark it. The store was empty at closing.':p.misses>=2?tip:p.hits.length?'Found “'+cases[p.hits[0]][3]+'”. Drag to compare and find another.':'“I locked up. What\'s moving?” Drag to compare with closing time.'
    reading(c,p.found?story:hint,22,600,340,16,25,p.found?gold:white)
    if(p.found)button(c,room===2?'Patrol files  ›':'Next camera  ›',20,663,350,59,ice,night,17)
    else{
      button(c,old?'Live':'Closing',20,663,205,59,old?gold:ice,night,17)
      button(c,p.misses>=3?'Marked':p.misses===2?'Mark it':'Hint',236,663,134,59,p.misses>=3?'#152831':'#223c47',p.misses>=3?grey:white,16)
    }
    txt(c,p.found?'Filed  ·  '+ledger():p.misses===2?'Marking costs one miss':'Find all with two misses or fewer to earn an undo',195,749,13,grey)
    if(age<.22){c.fillStyle='rgba(200,255,242,'+(.22-age)+')';c.fillRect(0,top,390,390)}
  }
  function pointer(kind,x,y,shift,t){
    const p=state
    if(kind==='down'){pressed={x,y};return}
    if(kind==='cancel'){pressed=split=null;return}
    if(!pressed)return
    const a=pressed,dist=Math.hypot(x-a.x,y-a.y)
    if(kind==='move'&&view<0&&!intro&&!p.report&&!p.found&&a.y>=top&&a.y<top+390&&dist>11){
      old=false;split=clamp(x);return
    }
    if(kind!=='up')return
    pressed=null
    if(split!==null||dist>20){split=null;return}
    if(phone.active){phone.tap(x,y);return}
    if(comparison.active){comparison.tap(x,y);return}
    if(view>=0){
      if(canCall()&&hit(x,y,196,676,174,55)){dial();return}
      if(hit(x,y,233,8,99,56)||hit(x,y,20,676,350,55)){view=-1;sfx('paper');return}
      const i=wings.findIndex((_,n)=>hit(x,y,20+n*89,374,83,34))
      if(i>=0){
        tab=i
        const first=cases.findIndex((_,k)=>Math.floor(k/12)===tab&&recorded(mask,k))
        if(first>=0)view=first
        sfx('paper');return
      }
      const id=cases.findIndex((_,k)=>Math.floor(k/12)===tab&&hit(x,y,...slot(k)))
      if(id>=0&&recorded(mask,id)){view=id;sfx('camera')}
      return
    }
    if(hit(x,y,233,8,99,56)||p.report&&hit(x,y,180,670,190,58)){sfx('paper');return 'leave'}
    if(intro){
      if(canCall()&&hit(x,y,196,728,174,44)){dial();return}
      if(mask&&hit(x,y,20,728,350,44)){openBook(cases.findIndex((_,i)=>recorded(mask,i)));return}
      if(hit(x,y,20,659,350,61)||hit(x,y,0,top,390,390)){
        intro=false;age=0;sfx('radio')
      }
      return
    }
    if(p.report){
      if(canCall()&&hit(x,y,20,735,350,39)){dial();return}
      if(hit(x,y,225,117,145,48)){openBook(p.targets.flat()[focus]);return}
      if(hit(x,y,20,616,148,44)){reset(true);sfx('radio');return}
      if(hit(x,y,180,616,190,44)){comparison.open(p.targets.flat(),focus);return}
      if(hit(x,y,20,670,148,58)){reset();sfx('radio');return}
      const k=p.targets.flat().findIndex((_,i)=>hit(x,y,...reportSlot(p,i)))
      if(k>=0){focus=k;sfx('tick')}
      return
    }
    if(p.found){
      if(hit(x,y,20,663,350,59)){
        nextRoom(p);age=0;miss=null
        if(p.report&&p.errors<=2)shift.patrolPass=true
        sfx(p.report?'perfect':'radio')
      }
      return
    }
    if(hit(x,y,20,663,205,59)){old=!old;miss=null;sfx('radio');return}
    if(p.misses<3&&hit(x,y,236,663,134,59)){
      old=false
      if(p.misses===2){p.errors++;p.misses=3}
      else if(p.misses<2)p.misses=2
      sfx('knock');return
    }
    if(old)return
    const found=locate(p,x,y-top)
    if(found===null)return
    if(found){
      mask=p.mask;miss=null
      try{saves.setItem(storeKey,String(mask))}catch{}
      sfx('camera');sfx('heartbeat')
    }else{miss={x,y:y-top,t};sfx('lock')}
  }
  return {draw,pointer,call,reset}
}
