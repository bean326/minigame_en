import {saves} from '../../shared/platform.js'
import {drawProps,propAction} from './props.js'
import {endingArt} from './finale.js'
import {createReel} from './reel.js'
import art from './scenes.webp'
import photos from './photos.webp'
import atelier from './atelier.jpg'
import actors from './reactions.jpg'
import {incoming,callAction,oldPhoto,remember} from './incoming.js'
import {drawCafe,drawContract,contractAction} from './contract.js'
import {drawSupper,supperAction,supperMemory} from './supper.js'
import {scenery,shopfront,lights,switchOff} from './nightfall.js'
import {night,ivory,gold,heading,caption,voiceButton,printTitle,border,response,conclusion,filmCaption} from './screen.js'
import {wiring,circuit,turnTile,tileAt,drawBench,lamplight} from './lamp.js'
import music from './memory.mp3'
import {round,txt,button,hit} from '../../shared/paint.js'
import {album,fade,reading} from '../../shared/scene.js'
import {stats,newLife,chapter,choose,lifeEndings} from './story.js'
import {labels,startPhotos,photoChapter,pickPhoto,photoEndings} from './photos.js'
import {narration} from './voice.js'
import {createQuiz} from './quiz.js'
import {originalVisible,drawDraft,drawTimeline,memoryCard} from './rewrite.js'

const ink='#33281e',red='#a54324',paper='#fbf2e2'
const books=['The Call','The Photo Shop']
const key='rebirth:ends:v1'
const records=[lifeEndings,photoEndings]
const collection=records.map(list=>list.map(x=>x[1]))
const hints=[
  ['Spend all your health','Trust his word again','Decide together','Make time for family','Give up every share','Remember the buyback clause','Stay independent as cash runs low','Stay with your team','Open the attachment. Show the original on stage.','Fix the lamp, display it, then teach the neighbors.','Save the last lamp for Mia','Send the paper plane away','Stay and repair lamps'],
  ['Get the photographer in frame','Hold a neighborhood show','Put down the camera','Save the last frame for Dad','Plan a show before everyone arrives','Memory 6. Keep the note. Have Sis paint. Pose together.']
]
const clip=val=>Math.max(0,Math.min(1,val))
function recordSlot(tab,i){
  const columns=tab?2:3,w=tab?162:107
  return [28+(i%columns)*(tab?172:113),310+Math.floor(i/columns)*39,w,35]
}

export function createGame({ctx:c,sfx,audio}){
  const original=album(art),shop=album(atelier,2)
  const street=scenery(),faces=album(actors,2)
  const stories=[{
    ready:Promise.all([original.ready,shop.ready,faces.ready,street.ready]),
    draw(ctx,index,y,size=390,x=0){
      if(index===0){
        ctx.save()
        ctx.translate(x,y);ctx.scale(size/390,size/390)
        ctx.beginPath();ctx.rect(0,0,390,390);ctx.clip()
        street.draw(ctx,0,-43)
        incoming(ctx,1,null,original)
        ctx.restore()
      }else if(index<9)original.draw(ctx,index,y,size,x)
      else shop.draw(ctx,index-9,y,size,x)
    }
  },album(photos)]
  let wires
  const endings=endingArt(c,records,street,faces,lights)
  const quiz=createQuiz(c,stories,books,sfx,endings.paint)
  const reel=createReel(c,stories,faces,endings.paint,sfx,speak,()=>audio?.quiet())
  let book=0,life=newLife(),view=chapter(life),canUndo=true,age=1,ends=[]
  let prior=null,focus=0,layers=5
  let overlay='',tab=0,selection=-1,pressed=null,marked=new Set(),revealed=false,wiping=false
  let reverse=false,finalNew=false,choices=[],elapsed=0,drop=null
  let gesture=null,tipAt=-Infinity,openedAt=0,markedAt=-Infinity,lightAge=0
  let dinner=-1
  const mealTime=2.55,streetTime=7.25
  const finale=()=>!book&&life.id==='end'&&life.flags.includes('stars')
  const pullable=()=>life.id==='rainlight'&&life.flags.includes('display')&&life.flags.includes('teach')
  const watching=()=>dinner>=0||finale()&&lightAge<streetTime
  try{
    const saved=JSON.parse(saves.getItem(key))
    if(Array.isArray(saved))ends=saved.filter(x=>collection.some(list=>list.includes(x)))
  }catch{}
  const total=i=>collection[i].filter(x=>ends.includes(x)).length
  const voiceKey=()=>life.id==='end'?(book?'photoEnd':'lifeEnd'):life.id
  function speak(){
    const id=voiceKey()
    audio?.say(id,narration[id][0])
  }
  function show(s,back=false){
    dinner=!back&&life.id==='home'&&s.id==='crisis'?(s.flags.includes('family')?2:s.flags.includes('work')?1:-1):-1
    life=s;view=book?photoChapter(s):chapter(s);age=0;reverse=back
    tipAt=markedAt=-Infinity;gesture=null;lightAge=0
    marked.clear();fog=null;revealed=false;drop=null
    layers=s.proof?3:5
    if(s.id==='wick')wires=wiring(s.lit)
    if(s.id==='end'){
      finalNew=!ends.includes(view[1])
      if(finalNew){
        ends.push(view[1])
        try{saves.setItem(key,JSON.stringify(ends))}catch{}
      }
      sfx(finale()?'power':view[0]===8?'bad':book?'camera':'good')
    }else sfx(back?'rewind':book?'camera':'paper')
    if(watching())audio?.quiet()
    else speak()
  }
  function begin(id){
    book=tab=id;prior=null;canUndo=true;choices=[];overlay=''
    show(book?startPhotos():newLife())
  }
  function restore(i,branch){
    const saved=choices[i]
    if(branch)prior={ending:view[1],steps:choices}
    choices=choices.slice(0,i)
    canUndo=branch
    overlay=''
    show(saved.life,true)
    if(saved.revealed){revealed=true;developedAt=elapsed-1}
  }
  function drawStats(y){
    const captions=book?labels:stats
    const previous=choices[choices.length-1]?.life
    for(let i=0;i<4;i++){
      const x=22+i*90
      const value=life.stats[i],delta=value-(previous?.stats[i]??value)
      txt(c,captions[i],x,y,12,'#d2cabc',600,'left',39)
      txt(c,value,x+44,y,14,ivory,700,'left')
      if(delta)txt(c,(delta>0?'+':'')+delta,x+74,y-3*(1-clip(age*3)),12,delta>0?'#89e2b5':'#ff987c',700,'right')
      round(c,x,y+14,73,3,2,'#3a4042')
      const progress=value-delta*Math.pow(1-clip(age*2.7),3)
      if(progress)round(c,x,y+14,7.3*progress,3,2,['#ebbd77','#87c1d8','#ff917f','#85c798'][i])
    }
  }
  // 单独绘制水汽，擦拭时只更新笔刷范围。进度按覆盖面积计算，来回点同一处不会重复累计。
  const droplets=[[110,164],[195,205],[280,164]]
  let fog=null,developedAt=0
  function drawDrops(){
    for(const [x,y] of droplets){
      const cell=Math.floor((x-53)/7.1)+40*Math.floor((y-104)/7.04)
      if(marked.has(cell))continue
      const f=(elapsed*.75+x/390)%1
      c.save()
      c.translate(x,y)
      c.strokeStyle='rgba(255,225,159,'+(.82*(1-f))+')'
      c.lineWidth=1.6
      c.beginPath();c.arc(0,0,12+14*f,0,Math.PI*2);c.stroke()
      const light=c.createRadialGradient(-3,-4,0,0,0,11)
      light.addColorStop(0,'#ffffff');light.addColorStop(.4,'#ffe8a9ce');light.addColorStop(1,'#d07a3b99')
      c.fillStyle=light;c.strokeStyle='#ffdfae';c.lineWidth=1
      c.beginPath();c.moveTo(0,-12)
      c.bezierCurveTo(2,-9,9,-3,9,3);c.bezierCurveTo(9,14,-9,14,-9,3)
      c.bezierCurveTo(-9,-3,-2,-9,0,-12);c.fill();c.stroke()
      c.restore()
    }
  }
  function mist(){
    const layer=document.createElement('canvas')
    layer.width=568;layer.height=352
    const g=layer.getContext('2d')
    g.scale(2,2)
    const grad=g.createLinearGradient(0,0,60,176)
    grad.addColorStop(0,'#a04a39f4')
    grad.addColorStop(.48,'#522221fa')
    grad.addColorStop(1,'#34191bfe')
    g.fillStyle=grad;g.fillRect(0,0,284,176)
    for(let i=1;i<=96;i++){
      const x=i*371%283,y=(i*i*83+31*i)%173,r=1.1+Math.sin(i*43)*.6+(i%9===1?2:0)
      g.fillStyle='#1908063a';g.beginPath()
      g.ellipse(x,y,r,r*1.35,0,0,Math.PI*2);g.fill()
      g.strokeStyle='#ffe1c684';g.lineWidth=r*.44;g.beginPath()
      g.arc(x,y+r*.32,r*.72,.16,1.85);g.stroke()
      g.fillStyle='#fff3db90';g.beginPath()
      g.arc(x-r*.26,y-r*.6,r*.24,0,Math.PI*2);g.fill()
    }
    g.globalCompositeOperation='destination-out'
    return g
  }
  function darkroom(){
    if(!fog)fog=mist()
    const visible=revealed?clip((elapsed-developedAt)*2.8):0
    round(c,43,94,304,200,3,'#fcf2db')
    c.save()
    c.beginPath();c.rect(53,104,284,176);c.clip()
    stories[1].draw(c,5,54,284,53)
    if(visible<1){
      c.globalAlpha=1-visible
      c.drawImage(fog.canvas,53,104,284,176)
    }
    c.restore()
    if(!revealed){
      drawDrops()
      const n=Math.floor(marked.size*100/560)
      round(c,90,235,210,35,17,'#24140dd9')
      txt(c,'Tap drops or wipe  ·  '+n+'%',195,252,14,'#fff9e8',650)
      round(c,58,284,274,4,2,'#dfcdb1')
      if(n)round(c,58,284,2.74*n,4,2,red)
    }else{
      c.save();c.translate(198,257+7*(1-visible));c.rotate(-.042)
      c.globalAlpha=visible
      round(c,-122,-17,244,34,1,'#fff1cfea')
      c.font='bold 16px Georgia,serif'
      c.fillStyle='#783c27';c.textBaseline='middle';c.textAlign='center'
      c.fillText('Frame 13 is for all of us.  Dad',0,1)
      c.restore()
    }
  }
  function wipe(x,y,radius=36){
    if(revealed)return
    if(!fog)fog=mist()
    const px=x-53,py=y-104
    const reach=Math.ceil(radius/7)+1,edge=radius+8
    const brush=fog.createRadialGradient(px,py,radius-13,px,py,edge)
    brush.addColorStop(0,'#000')
    brush.addColorStop(1,'#0000')
    fog.fillStyle=brush;fog.fillRect(px-edge,py-edge,edge*2,edge*2)
    const col=Math.floor(px/7.1),row=Math.floor(py/7.04)
    for(let u=Math.max(0,col-reach);u<=Math.min(39,col+reach);u++){
      for(let v=Math.max(0,row-reach);v<=Math.min(24,row+reach);v++){
        if(Math.hypot((u+.5)*7.1-px,(v+.5)*7.04-py)<=radius)marked.add(u+40*v)
      }
    }
    if(marked.size>=560){revealed=true;developedAt=elapsed;sfx('perfect')}
  }
  function lampEnding(){
    lights(c,street,faces,elapsed,lightAge)
    heading(c)
    if(prior){
      const same=prior.ending===view[1]
      caption(c,same?'Same ending as last time':'Last time  ·  '+prior.ending,76)
    }
    if(audio?.speaking===voiceKey())caption(c,narration[voiceKey()][1],334)
    round(c,20,370,125,40,20,'#0e1826d9','#f3d89596')
    txt(c,'↻  Relight',82,390,14,gold,700)
    round(c,238,370,132,40,20,'#0e1826d9','#f3d89596')
    txt(c,'My film  ›',304,390,14,gold,700)
    printTitle(c,view[1],447)
    voiceButton(c,audio,audio?.speaking===voiceKey(),elapsed,446)
  }
  function poster(index,title,ending){
    if(finale()){lampEnding();return}
    const id=life.id,active=audio?.speaking===voiceKey()
    if(ending)endings.paint(book,view,0,0,390,elapsed,age)
    else if(id==='phone'){
      street.draw(c,0,-43)
      incoming(c,elapsed,gesture,original)
    }else if(id==='deal'&&life.annotated){
      faces.draw(c,0,0)
    }else{
      stories[book].draw(c,index,0)
    }
    if(id==='home')drawSupper(c,elapsed,age,gesture,elapsed-tipAt)
    if(id==='deal'&&!life.annotated)drawCafe(c,elapsed,age)
    if(id==='wick')lamplight(c,elapsed,life.lit)
    if(id==='rainlight')shopfront(c,elapsed,gesture,pullable())
    if(id==='darkroom')darkroom()
    if(id==='storm'&&!life.detail){
      c.save()
      c.strokeStyle='#cde3ff91';c.lineWidth=1.6
      for(let i=0;i<6;i++){
        const x=127+Math.sin(i*16)*11,y=18+((elapsed*300+i*57)%200)
        c.beginPath();c.moveTo(x,y);c.lineTo(x,y+11);c.stroke()
      }
      c.restore()
    }
    fade(c,id==='home'||id==='phone'?342:295,id==='home'||id==='phone'?48:95,[[0,'#10141800'],[1,night]])
    if(id==='phone'){
      c.fillStyle=night;c.fillRect(0,390,390,90)
      const swiping=callAction(gesture)
      if(!active&&swiping===null)caption(c,'Swipe left to answer    ·    Right to decline',369)
    }
    if(ending&&prior){
      const same=prior.ending===view[1]
      const label=same?'Same ending as last time':'Last time  ·  '+prior.ending
      const width=Math.min(207,label.length*13+24)
      round(c,20,246,width,38,18,'#241b14ed','#ffdfa0')
      txt(c,label,20+width/2,265,13,gold,650)
    }
    if(ending){
      round(c,237,238,134,47,22,'#141b1fcf','#ffdfa0')
      txt(c,'My film  ›',303,262,15,ivory,700)
    }
    if(id==='wick'){
      round(c,200,241,170,44,22,life.lit?'#ffe394':'#19383afb','#ffdd90')
      txt(c,life.lit?'Plane lit ✓':'Wire the lamp  ›',285,263,15,life.lit?ink:'#ffe49b',700)
    }
    if(!book&&life.flags.includes('atelier')&&!ending&&!(life.id==='keys'&&life.detail)){
      round(c,20,247,141,33,16,'#181411d9','#f2ce8d82')
      txt(c,'Old Street Lamps  ·  '+life.step+' / 4',90,264,14,gold,650,'center',145)
    }
    if(id==='deal'){
      round(c,226,243,143,44,20,'#281708e3','#f7dca2')
      txt(c,life.annotated?'Risk marked':'Read contract  ›',297,265,14,'#ffeecc',600)
    }
    if(id==='crisis'){
      round(c,217,244,153,44,20,'#281708ed','#f7dca2')
      txt(c,life.proof?'Draft saved  ✓':'Open attachment  ›',293,266,15,'#ffe3b3',650,'center',136)
    }
    if(!ending)drawProps(c,life,overlay?null:gesture,elapsed,elapsed-markedAt)
    if(active){
      const spokenY={phone:369,home:369,deal:202,design:190,board:160,father:178,sister:189,parcel:165,end:309}
      caption(c,narration[voiceKey()][1],spokenY[id]??74)
    }
    const story=books[book]+'   /   '+(ending?'Endings':view.date)
    const high=id!=='home'&&id!=='phone'
    if(high)txt(c,story,22,353,13,gold,700,'left')
    else {
      round(c,17,61,95,26,13,'#1b1612af')
      txt(c,view.date,64,75,12,gold,650,'center',86)
    }
    printTitle(c,title,ending?387:high?390:409,high?352:247)
    voiceButton(c,audio,active,elapsed,high?350:408)
    border(c,age,reverse)
    heading(c)
  }
  function renderArchive(){
    c.fillStyle='#21140dba';c.fillRect(0,0,390,780)
    round(c,12,55,366,674,20,paper)
    txt(c,'Stories',33,93,24,ink,800,'left')
    txt(c,'Back ×',348,93,14,red,650,'right')
    for(let i=0;i<2;i++){
      const x=28+i*172
      round(c,x,124,162,138,11,null,tab===i?red:'#ddccb4',2)
      c.save();round(c,x+4,128,154,96,8);c.clip()
      if(i===tab&&selection>=0&&ends.includes(collection[tab][selection]))endings.paint(tab,records[tab][selection],x+4,113,154,elapsed)
      else stories[i].draw(c,1,126,154,x+4)
      c.restore()
      txt(c,books[i],x+81,243,15,tab===i?red:ink,650)
    }
    txt(c,'Ending album   '+total(tab)+' / '+collection[tab].length,33,292,16,ink,750,'left')
    txt(c,'Tap for a hint',353,292,12,'#816f60',500,'right')
    collection[tab].forEach((name,i)=>{
      const [x,y,w,h]=recordSlot(tab,i),unlocked=ends.includes(name)
      round(c,x,y,w,h,8,selection===i?'#ffd9ae':unlocked?'#fffaf1':'#ece1d1')
      if(!unlocked||tab)txt(c,String(i+1).padStart(2,'0'),x+16,y+18,11,red,700)
      txt(c,unlocked?name:'Locked',x+w/2+(unlocked&&!tab?0:12),y+18,13,unlocked?ink:'#897967',600,'center',w-(unlocked&&!tab?9:30))
    })
    const memory=records[tab][selection]
    if(memory&&ends.includes(memory[1])){
      reading(c,memory[2],31,514,330,13,17,ink,550)
    }else{
      const hint=selection<0?'Choose a locked photo for a clue.':hints[tab][selection]
      txt(c,hint,195,531,14,red,650)
    }
    round(c,29,561,332,54,9,'#f0e1c9')
    txt(c,'Narrator',44,588,15,ink,650,'left')
    txt(c,'Synthetic voice',121,589,12,'#87664b',500,'left')
    button(c,audio?.voiceEnabled?'On':'Off',262,571,88,34,audio?.voiceEnabled?red:'#766b60','#fff',13)
    button(c,tab===book?'Restart this story':'Other story',29,637,197,54,red,'#fff9e4',16)
    button(c,'Friend quiz  ›',234,637,127,54,'#f0dfc7',red,15)
    txt(c,'Restarts replace this run. Endings stay.',195,710,11,'#836c56')
  }
  function finishFilm(){
    dinner=-1
    if(finale())lightAge=streetTime
    age=0;speak()
  }
  function playFilm(t,wall){
    if(dinner>=0){
      if(age>=mealTime){finishFilm();return false}
      supperMemory(c,faces,dinner,t,age)
      filmCaption(c,'New Year\'s Eve 2019  ·  Home',dinner===2?'“Eat before it gets cold.”':'“I\'ll save you a plate, then.”',age,mealTime)
    }else{
      if(lightAge<.42&&lightAge+wall>=.42)sfx('tick',.58)
      if(lightAge<2.74&&lightAge+wall>=2.74)sfx('perfect',.43)
      lightAge+=wall
      if(lightAge>=streetTime){finishFilm();return false}
      c.save();c.translate(0,86)
      lights(c,street,faces,t,lightAge)
      c.restore()
      const line=lightAge<1.2?'One light.':lightAge<2.3?'Two, three…':lightAge<4?'One in every window.':'“Look. A street full of stars.”'
      filmCaption(c,'Old Street Lamps  ·  Ten years later',line,lightAge,streetTime)
    }
    return true
  }
  function draw(t,dt,wall=dt){
    elapsed=t;age+=wall
    if(quiz.active){quiz.draw();return}
    if(overlay==='reel'){reel.draw(wall);return}
    if(overlay==='memory'){
      const memory=records[tab][selection]
      c.fillStyle=night;c.fillRect(0,0,390,780)
      endings.paint(tab,memory,0,83,390,elapsed,elapsed-openedAt)
      txt(c,books[tab]+'    /    Ending album',21,43,16,gold,700,'left')
      txt(c,'Back ×',314,43,15,ivory,650)
      printTitle(c,memory[1],514)
      reading(c,memory[2],22,556,344,16,25,ivory)
      button(c,'Back to stories',20,679,350,58,gold,ink,16);return
    }
    if(overlay==='bench'){drawBench(c,wires,t);return}
    if(overlay==='film'){
      const title=life.flags.includes('atelier')?'Old Street Lamps':books[book]
      const cover=()=>endings.paint(book,view,0,0,390,elapsed)
      memoryCard(c,stories[book],choices,view,title,records[book].indexOf(view)+1,focus,cover);return
    }
    if(overlay==='draft'){drawDraft(c,layers);return}
    if(overlay==='timeline'){drawTimeline(c,stories[book],choices,focus,view[1]);return}
    c.fillStyle=night;c.fillRect(0,0,390,780)
    if(pressed?.photo&&elapsed-pressed.at>=.16){
      remember(c,original,t,elapsed-pressed.at-.16)
      return
    }
    if(watching()&&playFilm(t,wall))return
    if(life.id==='end'){
      const stars=finale()
      poster(view[0],view[1],true)
      reading(c,view[2],23,stars?485:432,342,16,21,ivory,500,stars?2:3)
      drawStats(stars?538:515)
      conclusion(c,life,choices,canUndo,finalNew,total(book)+' / '+collection[book].length,stars)
    }else{
      poster(view.image,view.title,false)
      if(life.effect)txt(c,life.effect,23,life.id==='home'?442:423,13,gold,650,'left',342)
      const bodyY=life.id==='home'?466:life.id==='phone'?448:life.effect?449:428
      reading(c,view.body,23,bodyY,344,16,21,ivory,500,life.id==='home'?2:3)
      drawStats(519)
      const old=prior?.steps.find(step=>step.life.id===life.id)
      view.choices.forEach(([label],i)=>{
        const hidden=life.id==='darkroom'&&i===2&&!revealed
        const y=554+i*57
        const hot=pressed&&hit(pressed.x,pressed.y,20,y,350,48)
        const same=old&&old.view.choices[old.pick][0]===label&&!hidden
        response(c,i,hidden?'Wipe the photo for clues':label,life.id==='phone',hot,same,hidden,age)
      })
      if(!life.step){
        txt(c,'Open  ·  '+books[1-book]+'   ›',195,750,14,gold,650)
      }else{
        txt(c,canUndo?'↶  Undo last choice  ·  1 left':'Undo used this life',195,750,13,canUndo?gold:'#c1b69d',600)
      }
    }
    if(overlay==='shelf')renderArchive()
    if(overlay==='deal')drawContract(c,elapsed-openedAt,life.annotated,gesture,elapsed-markedAt)
  }
  function shelf(){
    audio?.quiet()
    overlay='shelf';tab=book;selection=-1;sfx('paper')
  }
  function act(x,y){
    if(quiz.active){
      const start=quiz.tap(x,y)
      if(start!==undefined)begin(start)
      return
    }
    if(overlay==='reel'){
      if(reel.tap(x,y)){overlay='film';sfx('paper')}
      return
    }
    if(overlay==='film'){
      if(hit(x,y,16,694,146,59)){
        reel.open(choices,book,view,life.flags.includes('atelier')?'Old Street Lamps':books[book])
        overlay='reel';return
      }
      if(hit(x,y,171,694,203,59)){overlay='';quiz.open(book,choices);sfx('paper');return}
      if(hit(x,y,212,6,124,54)||y>682){overlay='';sfx('tap');return}
      if(hit(x,y,37,534,315,82)){
        focus=Math.floor((x-37)*choices.length/316);sfx('camera')
      }
      return
    }
    if(overlay==='timeline'){
      if(hit(x,y,220,6,114,56)){overlay='';sfx('tap');return}
      const i=choices.findIndex((_,idx)=>hit(x,y,20,136+idx*75,350,68))
      if(i>=0){focus=i;sfx('tick');return}
      if(hit(x,y,20,676,350,58))restore(focus,true)
      return
    }
    if(overlay==='bench'){
      if(hit(x,y,220,6,114,56)||hit(x,y,22,661,346,58)){
        overlay='';sfx('paper');return
      }
      const i=tileAt(x,y)
      if(i<0||life.lit)return
      wires[i]=turnTile(wires[i])
      if(circuit(wires).lit){
        life={...life,lit:true};view=chapter(life);sfx('perfect')
      }else sfx('tick')
      return
    }
    if(overlay==='draft'){
      if(hit(x,y,240,6,95,55)){overlay='';sfx('paper');return}
      if(hit(x,y,23,674,344,59)){
        life={...life,proof:originalVisible(layers)}
        view=chapter(life)
        overlay='';sfx('paper');return
      }
      for(let i=0;i<3;i++)if(hit(x,y,23,477+i*57,344,49)){
        layers^=1<<i
        sfx(originalVisible(layers)?'perfect':'tick')
        return
      }
      return
    }
    if(overlay==='memory'){overlay='shelf';sfx('paper');return}
    if(overlay==='shelf'){
      if(y<119||y>727){overlay='';sfx('tap');return}
      for(let i=0;i<2;i++){
        if(hit(x,y,28+i*172,124,162,138)){tab=i;selection=-1;sfx('tap');return}
      }
      const idx=collection[tab].findIndex((_,i)=>hit(x,y,...recordSlot(tab,i)))
      if(idx>=0){
        selection=idx
        if(ends.includes(collection[tab][idx])){overlay='memory';openedAt=elapsed;sfx('camera')}
        else sfx('tick')
        return
      }
      if(hit(x,y,29,561,332,54)){audio?.toggleVoice();sfx('tap');return}
      if(hit(x,y,234,637,127,54)){
        overlay='';quiz.open(book,life.id==='end'?choices:[]);sfx('paper');return
      }
      if(hit(x,y,29,637,197,54))begin(tab)
      return
    }
    if(hit(x,y,232,4,103,53)){shelf();return}
    if(life.id==='wick'&&(hit(x,y,192,235,185,62)||hit(x,y,86,86,228,120))){
      audio?.quiet();overlay='bench';sfx('paper');return
    }
    if(life.id==='crisis'&&hit(x,y,210,235,170,60)){
      audio?.quiet();overlay='draft';sfx('paper');return
    }
    const voiceY=finale()?446:life.id==='home'||life.id==='phone'?408:350
    if(hit(x,y,271,voiceY-21,112,42)){
      if(audio?.muted)audio.toggle()
      if(audio&&!audio.voiceEnabled)audio.toggleVoice()
      if(audio?.speaking)audio.quiet()
      else speak()
      return
    }
    const undo=life.id==='end'?hit(x,y,20,finale()?569:552,350,finale()?62:79):hit(x,y,52,727,286,50)
    if(canUndo&&choices.length&&undo){
      restore(choices.length-1,false);return
    }
    if(life.id==='end'){
      if(finale()&&hit(x,y,19,364,132,50)){
        audio?.quiet();lightAge=0;sfx('power');return
      }
      if(hit(x,y,235,finale()?364:231,140,finale()?50:60)){
        focus=0;overlay='film';audio?.quiet();sfx('camera');return
      }
      if(hit(x,y,20,656,195,54)){
        overlay='timeline';focus=choices.length-1;audio?.quiet();sfx('paper')
      }
      if(hit(x,y,225,656,145,54))begin(book)
      return
    }
    if(!life.step&&hit(x,y,36,728,317,49)){begin(1-book);return}
    if(life.id==='deal'&&(hit(x,y,218,234,160,60)||hit(x,y,75,271,207,66))){
      overlay='deal';openedAt=elapsed;markedAt=-Infinity;audio?.quiet();sfx('paper');return
    }
    const selected=view.choices.findIndex((_,i)=>hit(x,y,20,554+i*57,350,48))
    if(selected>=0)decide(selected)
    else if(y<390)speak()
  }
  function decide(selected){
    const next=book?pickPhoto(life,selected,revealed):choose(life,selected)
    if(next===life){sfx('tick');return}
    choices.push({life,view,revealed,pick:selected,detail:!!life.detail,annotated:!!life.annotated,proof:!!life.proof,lit:!!life.lit})
    show(next)
  }
  function sceneAction(stroke){
    if(overlay==='deal'){
      const action=contractAction(stroke)
      if(action==='back'){overlay='';sfx('paper')}
      else if(action==='annotate'&&!life.annotated){
        life={...life,annotated:true};view=chapter(life);markedAt=elapsed;sfx('perfect')
      }else sfx('tick')
      return true
    }
    if(overlay||quiz.active)return false
    if(life.id==='phone'){
      const index=callAction(stroke)
      if(index===null)return false
      sfx(index?'lock':'tap')
      decide(index)
      return true
    }
    if(life.id==='home'){
      const index=supperAction(stroke)
      if(index===null)return false
      if(index==='hint'){tipAt=elapsed;sfx('tick');return true}
      decide(index)
      return true
    }
    if(pullable()&&switchOff(stroke)){decide(0);return true}
    const action=propAction(life,stroke)
    if(action==='discover'){
      life={...life,detail:true};view=book?photoChapter(life):chapter(life)
      markedAt=elapsed;sfx(life.id==='keys'?'door':life.id==='storm'?'drip':'paper')
      sfx('perfect',.48);return true
    }
    if(action==='hint'){sfx('tick');return true}
    if(typeof action==='number'){decide(action);return true}
    return false
  }
  function pointer(kind,x,y){
    if(kind==='cancel'){gesture=null;pressed=null;wiping=false;drop=null;return}
    if(kind==='down'){
      const photo=life.id==='phone'&&!quiz.active&&!overlay&&oldPhoto(x,y)
      pressed={x,y,film:watching(),photo,at:elapsed}
      if(photo){audio?.quiet();sfx('heartbeat')}
      gesture={points:[[x,y]]}
      wiping=!quiz.active&&!overlay&&life.id==='darkroom'&&hit(x,y,41,94,307,201)
      if(wiping&&!revealed){
        drop=droplets.find(([u,v])=>Math.hypot(x-u,y-v)<=32)
        if(!drop)wipe(x,y)
        sfx('paper')
      }
      return
    }
    if(!pressed)return
    if(pressed.photo){
      if(kind==='up'){
        if(elapsed-pressed.at>=.16){age=0;sfx('rewind',.5)}
        else speak()
        gesture=pressed=null
      }
      return
    }
    if(pressed.film){
      if(kind==='up'){
        if(watching()&&Math.hypot(pressed.x-x,pressed.y-y)<21)finishFilm()
        gesture=pressed=null
      }
      return
    }
    if(wiping){
      gesture=null
      if((kind==='move'||kind==='up')&&!revealed){
        if(drop){
          const dist=Math.hypot(x-drop[0],y-drop[1])
          if(kind==='up'&&dist<=38){
            wipe(drop[0],drop[1],65)
            if(!revealed)sfx('drip')
          }else if(dist<38)return
          drop=null
        }
        const steps=Math.ceil(Math.hypot(x-pressed.x,y-pressed.y)/10)
        for(let i=1;i<=steps;i++)wipe(pressed.x+(x-pressed.x)*i/steps,pressed.y+(y-pressed.y)*i/steps)
        pressed={x,y}
      }
      if(kind==='up'){wiping=false;pressed=null}
      return
    }
    if(kind==='move'||kind==='up'){
      const points=gesture.points
      if(points.length>=256)points.splice(1,1)
      points.push([x,y])
      if(kind==='move')return
      const stroke=gesture,small=points.every(([a,b])=>Math.hypot(a-pressed.x,b-pressed.y)<21)
      pressed=null;gesture=null
      if(!sceneAction(stroke)&&small)act(x,y)
    }
  }
  return {
    get playing(){return !['memory','shelf','film','timeline','reel'].includes(overlay)},
    get finished(){return life.id==='end'&&!watching()&&age>=1},
    ready:Promise.all([endings.ready,...stories.map(s=>s.ready)]),draw,pointer,background:{src:music,volume:.37}}
}
