import {saves} from '../../shared/platform.js'
import art from './scenes.webp'
import sequel from './visitors.webp'
import patrolArt from './patrol.jpg'
import annexArt from './annex.jpg'
import {createPatrol} from './patrol.js'
import rainAudio from './rain.mp3'
import {round,txt,button,hit} from '../../shared/paint.js'
import {album,reading,fade,tapOnly} from '../../shared/scene.js'
import {nights,resolve,advance,repair,outage,endings} from './shift.js'
import {nightCase,examine,canCorrect,correct,traceLabel,traceView} from './traces.js'
import {can,scanner,receipt,review} from './counter.js'
import {doorReady,handleAt,boltPosition,boltControls,moveDoor,arrival,guestAlpha,respond,endingScene} from './doorway.js'

const ice='#8defdd',white='#f3f7ef',night='#09171e',grey='#a1b9c0',gold='#ffd18f',red='#ff8980'
const pad=i=>String(i).padStart(2,'0')
const journalKey='night:records:2'

export function createGame({ctx:c,sfx}){
  const pictures=album(art), extras=album(sequel)
  const cameras=album(patrolArt,2)
  const annex=album(annexArt)
  const patrol=createPatrol(c,sfx,cameras,annex)
  let elapsed=0
  let sweep=null,autoScan=null,split=null,gesture=null,doorStart=0
  let shift=nightCase(0),feedback,ending,page='door',modal='',talk=false,seconds=.35,checked=false
  let selected=0
  let glitch=0,board=null,records=[0,0,0],message='',toast=0,entry=0
  const rain=Array.from({length:80},(_,i)=>[(i*7919)%401,((i+113)*173)%412,104+i%8*24,3+i%10])
  try{
    const saved=JSON.parse(saves.getItem(journalKey))
    if(Array.isArray(saved)&&saved.length===3)records=saved.map(n=>n&15)
  }catch{}
  const current=()=>shift.visits[shift.index]
  const info=()=>nights[shift.night]
  function resetView(){
    page='door';talk=false;modal='';seconds=0;checked=false;toast=0;glitch=0
    board=outage(shift.index,shift.night)
    sweep=autoScan=split=gesture=null
    if(board!==null)sfx('power')
    else sfx('knock')
  }
  function start(nightIndex){
    shift=nightCase(nightIndex)
    patrol.reset()
    entry=0
    resetView()
    modal='rules'
  }
  function notice(str){message=str;toast=2.7}
  function photo(index,y=65,w=390,x=0){
    const pic=index<7?pictures:extras
    pic.draw(c,index<7?index:index-7,y,w,x)
  }
  function top(){
    c.fillStyle=night;c.fillRect(0,0,390,780)
    round(c,18,19,19,25,3,ice)
    for(let i=0;i<3;i++){c.fillStyle=night;c.fillRect(22,25+5*i,11,2)}
    txt(c,'Midnight Mart',45,33,16,white,800,'left',105)
    round(c,156,15,94,35,10,'#15303a','#305258')
    txt(c,'Night '+(shift.night+1)+'   ▾',203,33,14,ice,650)
    txt(c,'Errors',256,33,12,grey,600,'left')
    for(let i=0;i<2;i++)round(c,296+19*i,26,14,14,3,shift.faults>i?red:'#39505a')
    for(let i=0;i<7;i++){
      c.fillStyle=i<shift.index?ice:i===shift.index?gold:'#29414c'
      c.fillRect(2+i*55.4,62,53.4,3)
    }
  }
  function drawGlass(t){
    c.strokeStyle='#c1f6ff4d';c.lineWidth=.8;c.beginPath()
    rain.forEach(([x,y,s,l])=>{
      const ty=65+(y+t*s)%406-14
      c.moveTo(x,ty);c.lineTo(x-l*.22,ty+l)
    })
    c.stroke()
    for(let i=0;i<12;i++){
      const x=i%2===0?8+i*6:389-i*5,period=(i*1.232+t*.15)%1,y=76+360*period*period
      c.lineWidth=1.5;c.strokeStyle='#c1f6ff30'
      c.beginPath();c.moveTo(x,y-24*period);c.lineTo(x,y);c.stroke()
      c.fillStyle='#e1fbff74';c.beginPath();c.ellipse(x,y,1,1.9,0,0,7);c.fill()
    }
  }
  function viewfinder(t){
    c.fillStyle='#3aaca842';c.fillRect(0,65,390,390)
    c.fillStyle='#000c1380'
    for(let y=65;y<455;y+=3)c.fillRect(0,y,390,1)
    c.fillStyle='#98e7e51c';c.fillRect(0,65+(t*72)%390,390,13)
    c.strokeStyle='#b2eee0';c.lineWidth=2
    for(const x of [15,375])for(const y of [83,413]){
      c.beginPath();c.moveTo(x+(x>195?-19:19),y);c.lineTo(x,y)
      c.lineTo(x,y+(y>250?-19:19));c.stroke()
    }
  }
  function scene(t,v){
    const end=shift.stage==='end',cam=page==='camera',dark=page==='dark'
    if(end){
      if(shift.faults>=2)photo(15)
      else pictures.draw(c,8,65)
    }else if(board!==null)photo(14)
    else if(cam&&v.invisible)pictures.draw(c,7,65)
    else if(shift.stage==='feedback'){
      pictures.draw(c,7,65)
      c.save()
      c.globalAlpha=guestAlpha(v,seconds)
      photo(v.id)
      c.restore()
    }else photo(cam?v.cameraId:v.id)
    c.save()
    c.beginPath();c.rect(0,65,390,390);c.clip()
    if(end)endingScene(c,shift.night,shift.result,seconds,t,photo)
    else drawGlass(t)
    if(!end&&board===null&&page==='door'&&shift.stage==='play'){
      arrival(c,v,seconds)
      if(gesture?.kind==='door')moveDoor(c,gesture)
    }
    if(cam){
      viewfinder(t)
      if(split!==null){
        c.save();c.beginPath();c.rect(0,65,split,390);c.clip()
        photo(v.id);drawGlass(t);c.restore()
        c.fillStyle=ice;c.fillRect(split-1,65,2,390)
        round(c,split-21,194,42,32,16,ice)
        txt(c,'‹  ›',split,209,20,night,700)
      }
    }
    if(dark){
      c.fillStyle='#020710de';c.fillRect(0,65,390,390)
      if(v.evidence){
        c.save()
        c.translate(195,258);c.rotate(-.08)
        c.shadowColor=ice;c.shadowBlur=14
        txt(c,info().message,0,-13,26,ice,700)
        txt(c,'Clue found  ·  '+info().clue,0,32,14,'#dcfffb',600)
        c.restore()
      }
    }
    if(glitch>0){
      c.fillStyle='rgba(158,232,240,'+Math.min(.6,glitch)+')'
      for(let i=0;i<56;i++)c.fillRect(0,65+((Math.floor(t*100)+i*173)%390),390,(i%8)*.6)
    }
    if(shift.stage==='feedback')respond(c,v,seconds,doorStart)
    if(shift.stage==='feedback'&&!feedback.ok){
      c.fillStyle='#ab1c3352';c.fillRect(0,65,390,390)
    }
    c.restore()
    fade(c,65,78,[[0,'#001017bd'],[1,'#00101700']])
    fade(c,321,134,[[0,'#09171e00'],[.7,'#09171ecf'],[1,night]])
    if(!end){
      round(c,24,92,98,28,6,'#07171aea')
      c.fillStyle=cam?'#ff6157':ice
      c.beginPath();c.arc(37,106,3.5,0,Math.PI*2);c.fill()
      txt(c,board!==null?'Power':cam?split!==null?'Door':'CAM 01':dark?'Lights':'Door',79,106,13,white,650)
      if(cam&&shift.stage==='play'){
        round(c,24,126,155,27,5,'#06191edf')
        txt(c,split===null?'Drag to compare with the door':'Door left  /  Camera right',101,140,13,ice,600)
      }
      round(c,278,92,86,28,6,'#07171ae0')
      const time=cam&&v.clockError?v.time.slice(0,3)+pad(Number(v.time.slice(3))-1):v.time
      txt(c,time,321,106,17,gold,750)
      if(shift.night===2&&cam){
        round(c,251,126,113,27,5,'#07171ae0')
        txt(c,'Store '+v.time,307,140,14,white,600)
      }
      if(shift.stage==='play'&&seconds<.44){
        c.fillStyle='rgba(6,18,22,'+(.44-seconds)+')';c.fillRect(0,65,390,390)
      }
    }
  }
  function notes(){
    c.fillStyle='#001016b8';c.fillRect(0,0,390,780)
    c.save();c.translate(195,383);c.rotate(-.015)
    round(c,-169,-270,338,546,6,'#f3e8cc')
    c.fillStyle='#c1ad827f';c.fillRect(-52,-278,108,24)
    txt(c,'Shift rules',0,-221,25,'#382f23',800)
    txt(c,'Night '+(shift.night+1)+'  · '+info().name+'    /    Two errors end your shift',0,-186,13,'#785941',500,'center',305)
    info().rules.forEach((s,i)=>{
      const y=-142+i*54
      round(c,-146,y-11,23,23,6,'#594135')
      txt(c,i+1,-134.5,y+1,12,'#f5ead2',700)
      reading(c,s,-112,y,244,15,22,'#382a23',650,2)
    })
    c.fillStyle='#dfcfb1';c.fillRect(-144,122,288,1)
    txt(c,info().tip,0,156,14,'#98422f',600,'center',296)
    button(c,'Back to the till',-139,195,278,51,'#24383c','#fff9ec')
    c.restore()
  }
  function archive(){
    c.fillStyle='#041117ed';c.fillRect(0,0,390,780)
    txt(c,'Shift journal',23,92,26,white,800,'left')
    button(c,'Endings  ›',247,72,121,40,'#224046',ice,14)
    txt(c,'Choosing a night replaces your current run.',23,133,14,grey,500,'left')
    nights.forEach((n,i)=>{
      const y=164+i*151
      round(c,20,y,350,134,12,'#112832',i===shift.night?ice:'#3b5660')
      c.save();round(c,30,y+10,100,114,7);c.clip()
      photo([0,7,11][i],y+10,114,23)
      c.restore()
      txt(c,'Night '+(i+1)+'     /    '+(records[i].toString(2).match(/1/g)||[]).length+' endings',147,y+25,12,ice,650,'left')
      txt(c,n.name,147,y+56,21,white,750,'left')
      txt(c,(records[i]&8)?'Clue · '+n.clue:'Clue hidden',147,y+88,13,gold,500,'left')
      for(let k=0;k<4;k++)round(c,147+k*45,y+108,40,4,2,(records[i]&(1<<k))?ice:'#2d4852')
      txt(c,'›',345,y+54,28,white)
    })
    button(c,'Resume shift',20,651,350,57,ice,night)
  }
  function reread(){
    c.fillStyle='#041117f9';c.fillRect(0,0,390,780)
    txt(c,'Shift log',22,90,25,white,800,'left')
    button(c,'Resume  ›',247,71,121,40,'#224046',ice,14)
    const num=Math.floor(selected/4),rank=selected%4
    for(let n=0;n<3;n++){
      const y=136+122*n
      txt(c,'Night '+(n+1)+'    /   '+nights[n].name,24,y,13,grey,600,'left')
      endings[n].forEach(([name],k)=>{
        const x=21+k%2*177,top=y+16+Math.floor(k/2)*44
        const found=records[n]&(1<<k),active=selected===4*n+k
        round(c,x,top,170,39,8,active?'#21403e':'#112832',active?ice:'#223d45')
        txt(c,pad(4*n+k+1),x+19,top+20,11,found?gold:grey,700)
        txt(c,found?name:'Missing',x+96,top+20,14,found?white:grey,600)
      })
    }
    const found=records[num]&(1<<rank)
    const suggestions=['Make two mistakes.','Reach dawn with one mistake.','Serve everyone correctly. Leave the lights alone.','Get all seven right.'+nights[num].tip]
    round(c,20,507,350,126,12,'#152f37')
    txt(c,found?endings[num][rank][0]:'Clue  ·  Night '+(num+1)+' ',36,535,17,found?ice:gold,700,'left')
    reading(c,found?endings[num][rank][1]:suggestions[rank],36,567,316,15,23,white)
    button(c,'Resume shift',20,651,350,57,ice,night)
  }
  function outagePanel(){
    txt(c,'REPAIR   /   OFFLINE',22,392,14,red,700,'left')
    txt(c,'Someone cut the power',22,427,25,white,800,'left')
    reading(c,'Each switch flips itself and its right neighbor. The last wraps to the first. Light all four.',22,476,334,16,24,white)
    for(let i=0;i<4;i++){
      const on=board&(1<<i),x=20+89*i
      round(c,x,557,82,113,10,on?'#173733':'#152730',on?ice:'#48616b')
      round(c,x+21,573,40,5,2,on?ice:'#5c6b73')
      round(c,x+23,591,36,48,8,'#061117')
      round(c,x+26,on?594:614,30,21,6,on?ice:'#a8b6bb')
      txt(c,pad(i+1),x+41,654,12,on?ice:grey,700)
    }
    txt(c,'Tap a switch  ·  Someone is waiting',195,720,14,gold,500)
  }
  function ticket(code){
    c.save()
    c.translate(297,313+22*Math.pow(1-Math.min(1,seconds*3),3))
    c.rotate(-.052)
    c.shadowColor='#0009';c.shadowBlur=7
    round(c,-70,-45,140,89,3,'#f8ecd0')
    c.shadowBlur=0
    c.fillStyle='#e1c49396';c.fillRect(-21,-50,42,11)
    txt(c,'NIGHT DESK  ·  PICKUP',0,-25,12,'#684632',650)
    c.fillStyle='#ac916e'
    for(let i=0;i<21;i++)c.fillRect(-61+i*6,-12,3,1)
    for(let i=0;i<4;i++)txt(c,code[i],-39+26*i,9,25,'#42231c',800)
    for(let i=0;i<39;i++)c.fillRect(-55+i*2.8,27,1+(i*17%3)*.55,8)
    c.restore()
  }
  function controls(v,t){
    if(page==='door')patrol.call(t)
    traceLabel(c,shift,seconds)
    if(v.goods&&page==='door')can(c,v.goods,t)
    if(v.slip)ticket(v.slip.code)
    const cam=page==='camera',off=page==='dark'
    txt(c,'Guest '+pad(shift.index+1)+' / 07   ·   '+info().name,22,390,13,ice,650,'left')
    txt(c,v.name,21,427,26,white,800,'left',shift.revealed?201:340)
    if(shift.revealed)txt(c,'◆ '+info().clue,365,426,13,gold,600,'right')
    if(v.goods?.read&&!talk)receipt(c,v.goods)
    else reading(c,talk?v.talk:v.quote,22,470,332,17,25,white,500,2)
    let hint=checked?'Camera checked. Apply the rules.':'Watch the visitor, time and camera.'
    if(cam)hint=v.invisible?'Only rain. Nobody at the door.':shift.night===2?'Compare the two clocks at the top.':shift.night?'Is that the same person on screen?':'Normal feed. The guest is visible.'
    else if(off)hint=v.evidence?'You found a message in the dark.':'Lights out. The guest waits.'
    else if(!shift.index)hint='Read the rules and check the camera first.'
    else if(shift.night===2&&[4,12].includes(v.id))hint='Ask what she lost first.'
    if(v.slip)hint=talk?'Check each digit. If different, lock.':'Ask for the code. Check the stub.'
    if(v.goods&&page==='door')hint=!v.goods.read?'A return. Scan the barcode below.':talk?'Tap Scan to compare names.':'Only open if names and feed check out.'
    txt(c,toast>0?message:hint,22,538,13,toast>0||!shift.index?gold:grey,600,'left',345)
    ;[cam?'Counter':'Camera',talk?v.goods?.read?'Scan':'Quote':v.slip?'Code?':'Ask again',off?'Light on':'Dark','Rules'].forEach((label,i)=>{
      const active=[cam,talk,off,!shift.index][i],x=20+i*89
      round(c,x,565,82,49,9,active?'#303f39':'#142934',active?gold:'#2e4754')
      txt(c,label,x+41,590,15,active?gold:white,600)
    })
    const question=v.rule===2
    if(v.goods&&!v.goods.read){
      scanner(c,t,autoScan??sweep)
    }else if(v.slip&&!talk){
      button(c,'Ask for the 4-digit code  ›',20,637,350,65,ice,'#092322',17)
    }else if(doorReady(v,page,talk)){
      boltControls(c,t,gesture)
    }else{
      button(c,question?(v.id===8?'My name':'Give date'):'Let in',20,637,169,65,ice,'#092322',17)
      round(c,201,637,169,65,15,'#263743','#536975')
      txt(c,question?'Stay silent':'Lock out',285,670,17,white,700)
    }
    const status=shift.retried?'Undo used':shift.inspected>=3||shift.patrolPass?'Undo ×1':'Prints '+shift.inspected+' / 3'
    txt(c,'Correct '+shift.perfect+'     ·    '+status+'    ·    Two errors end shift',195,742,13,grey)
  }
  function result(){
    const v=feedback,col=v.ok?ice:red
    txt(c,'Guest '+pad(shift.index+1),22,393,13,grey,600,'left')
    txt(c,v.ok?'Correct ':'Rule broken',22,427,26,col,800,'left')
    reading(c,v.story,22,477,332,17,26,white)
    round(c,20,552,350,86,12,'#142932')
    txt(c,'Rules '+pad(current().rule+1),36,573,12,col,680,'left')
    reading(c,v.why,36,600,300,14,21,'#dbebeb',550,2)
    if(canCorrect(shift,v)){
      button(c,shift.patrolPass?'Patrol undo':'Print undo',20,668,166,60,gold,night,16)
      button(c,v.last?'Shift log':'Next guest  ›',197,668,173,60,'#26434a',white,16)
      txt(c,'Once per night  ·  Undo to try again',195,752,13,gold,550)
    }else button(c,v.last?'Shift log':'Next guest  ›',20,668,350,60,ice,'#092322',17)
  }
  function finish(){
    button(c,'Review  ›',20,302,144,48,'#12282eef',ice,15)
    txt(c,shift.faults>=2?'Shift ended':shift.result===3?'06:00   /   Secret ending':'06:00   /   Dawn',22,393,14,gold,600,'left')
    txt(c,ending[0],22,427,27,white,800,'left')
    reading(c,ending[1],22,476,333,17,25,white)
    round(c,20,564,350,64,12,'#142932')
    ;[['Correct',shift.perfect],['Errors',shift.faults],['Clue',shift.revealed?'Found':'Hidden']].forEach(([key,val],i)=>{
      const x=76+i*119
      txt(c,key,x,583,12,grey);txt(c,val,x,608,16,white,650)
    })
    button(c,'Replay',20,656,159,58,'#263d49',white,16)
    button(c,shift.night===2?'Journal':'Next night  ›',191,656,179,58,ice,night,16)
    txt(c,entry?'New ending in your journal':info().tip,195,747,13,grey)
  }
  function draw(t,dt,wall=dt){
    elapsed=t
    if(modal==='patrol'){patrol.draw(t,wall,shift);return}
    seconds+=wall;toast-=wall;glitch-=wall
    if(autoScan!==null&&!modal){
      autoScan+=wall*3.6
      if(autoScan>=1)finishScan()
    }
    if(modal==='review'){review(c,shift);return}
    top()
    if(modal==='trace'){
      photo(current().id)
      traceView(c,shift,t)
      return
    }
    scene(t,current())
    if(shift.stage==='end')finish()
    else if(shift.stage==='feedback')result()
    else if(board!==null)outagePanel()
    else controls(current(),t)
    if(modal==='rules')notes()
    if(modal==='archive')archive()
    if(modal==='history')reread()
  }
  function finishScan(){
    sweep=autoScan=null
    current().goods.read=true
    page='door';talk=false;toast=0
    sfx('good')
  }
  function act(x,y){
    if(modal==='review'){
      if(hit(x,y,20,688,350,58)){modal='';sfx('paper')}
      return
    }
    if(modal==='trace'){
      if(hit(x,y,20,671,350,58)){modal='';sfx('tap');return}
      const result=examine(shift,x,y)
      if(result!==null)sfx(result?'perfect':'heartbeat')
      return
    }
    if(modal==='rules'){modal='';sfx('paper');return}
    if(modal==='history'){
      if(hit(x,y,240,62,135,56)){modal='archive';sfx('paper');return}
      if(hit(x,y,20,651,350,57)){modal='';sfx('paper');return}
      for(let i=0;i<12;i++){
        if(hit(x,y,21+i%2*177,152+122*Math.floor(i/4)+44*(Math.floor(i/2)%2),170,39)){
          selected=i;sfx('tick');return
        }
      }
      return
    }
    if(modal==='archive'){
      if(hit(x,y,240,62,135,56)){
        const mask=records[shift.night]
        const rank=shift.result??[3,2,1,0].find(k=>mask&(1<<k))??3
        selected=4*shift.night+rank;modal='history';sfx('paper');return
      }
      for(let i=0;i<3;i++)if(hit(x,y,20,164+i*151,350,134)){start(i);return}
      modal='';sfx('paper');return
    }
    if(hit(x,y,12,4,240,54)){modal='archive';sfx('paper');return}
    if(shift.stage==='end'){
      if(hit(x,y,20,302,144,48)){modal='review';sfx('paper');return}
      if(hit(x,y,20,656,159,58))start(shift.night)
      if(hit(x,y,191,656,179,58)){
        if(shift.night===2)modal='archive'
        else start(shift.night+1)
      }
      return
    }
    if(shift.stage==='feedback'){
      if(canCorrect(shift,feedback)&&hit(x,y,20,668,166,60)){
        correct(shift,feedback);page='door';seconds=0;glitch=0
        notice('Undone. Check the evidence again.');sfx('rewind');return
      }
      if(hit(x,y,20,668,350,60)&&(!canCorrect(shift,feedback)||x>=197)){
        ending=advance(shift)
        if(!ending){resetView();return}
        seconds=0;glitch=toast=0
        const bit=1<<shift.result
        entry=!(records[shift.night]&bit)
        records[shift.night]|=bit
        try{saves.setItem(journalKey,JSON.stringify(records))}catch{}
        sfx(shift.faults>=2?'bad':shift.result===3?'perfect':'good')
      }
      return
    }
    if(board!==null){
      for(let i=0;i<4;i++)if(hit(x,y,20+i*89,557,82,113)){
        board=repair(board,i)
        if(board===15){board=null;seconds=0;glitch=.2;sfx('door');notice('Power restored. Someone is still waiting.')}
        else sfx('lock')
        return
      }
      return
    }
    const v=current()
    if(page==='door'&&hit(x,y,20,246,166,53)){modal='patrol';sfx('ring');return}
    if(hit(x,y,20,301,169,58)){modal='trace';sfx('power');return}
    if(v.slip&&hit(x,y,221,260,151,107)){talk=true;toast=0;sfx('paper');return}
    if(hit(x,y,24,92,98,31)){page=page==='camera'?'door':'camera';checked=true;glitch=.16;sfx('radio');return}
    for(let i=0;i<4;i++){
      if(!hit(x,y,20+i*89,565,82,49))continue
      toast=0
      if(i===0){page=page==='camera'?'door':'camera';checked=true;glitch=.16}
      if(i===1)talk=!talk
      if(i===2){
        page=page==='dark'?'door':'dark'
        if(page==='dark'&&v.evidence){shift.revealed=true;sfx('heartbeat')}
      }
      if(i===3)modal='rules'
      sfx(['radio','tap','lock','paper'][i]);return
    }
    if(v.goods&&!v.goods.read){
      if(page==='door'&&hit(x,y,258,196,118,166))autoScan=0
      return
    }
    const left=hit(x,y,20,637,169,65),right=hit(x,y,201,637,169,65)
    if(v.slip&&!talk&&hit(x,y,20,637,350,65)){
      toast=0;talk=true;sfx('paper');return
    }
    if(!left&&!right)return
    if(doorReady(v,page,talk)&&handleAt(x,y))return
    const action=v.rule===2?(left?'reply':'silence'):(left?'open':'lock')
    decide(action)
  }
  function decide(action,offset=0){
    feedback=resolve(shift,action)
    if(!feedback)return
    doorStart=offset
    page='door';seconds=0
    if(!feedback.ok)glitch=.32
    sfx(!feedback.ok?'bad':action==='open'?'door':action==='silence'?'tick':'lock')
  }
  const tap=tapOnly(act)
  function pointer(kind,x,y){
    if(modal==='patrol'){
      if(patrol.pointer(kind,x,y,shift,elapsed)==='leave')modal=''
      return
    }
    if(kind==='down'&&!modal&&board===null&&shift.stage==='play'){
      const g=current().goods
      if(autoScan!==null){gesture={kind:'busy'};return}
      if(g&&!g.read&&hit(x,y,20,632,350,75)){
        gesture={kind:'scan',x,y};sweep=0;return
      }
      if(doorReady(current(),page,talk)&&handleAt(x,y)){
        gesture={kind:'door',x,y,slide:0,choice:null}
        sfx('tick');return
      }
      if(page==='camera'&&hit(x,y,0,125,390,173)&&!(current().slip&&x>220&&y>255)){
        gesture={kind:'split'};split=x;return
      }
    }
    if(!gesture){tap(kind,x,y);return}
    if(gesture.kind==='door'){
      if(kind==='cancel'){gesture=null;return}
      const prev=gesture.choice,action=boltPosition(gesture,x,y)
      if(kind==='move'&&action&&prev!==action)sfx('tick')
      if(kind==='up'){
        const offset=gesture.slide
        gesture=null
        if(action)decide(action,offset)
      }
      return
    }
    if(gesture.kind==='split')split=Math.max(26,Math.min(364,x))
    if(gesture.kind==='scan'&&kind!=='cancel'){
      const distance=Math.abs(x-gesture.x)
      sweep=Math.min(1,distance/155)
      if(sweep>=1&&Math.abs(y-gesture.y)<85){
        finishScan();gesture.kind='busy'
      }else if(kind==='up'){
        if(Math.hypot(distance,y-gesture.y)<23)autoScan=0
        else notice('Swipe the whole barcode or tap to scan.')
      }
    }
    if(kind==='cancel'||kind==='up'){sweep=split=gesture=null}
  }
  return {
    get playing(){return !['archive','history','review','rules'].includes(modal)},
    get finished(){return shift.stage==='end'},
    ready:Promise.all([pictures.ready,extras.ready,cameras.ready,annex.ready]),draw,pointer,background:{src:rainAudio,volume:.64}}
}
