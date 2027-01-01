import {round, txt, hit, compact} from '../../shared/paint.js'
import {ink, red, dot, trace, shine, path} from './bakery.js'
import {room, gradient, pet, badge, paw, cheerSpace} from './kitchen.js'
import {duetFrame,drawDuet} from './reactions.js'
import {cues} from './sounds.js'
import {buffer, paintTop, piece, guide, blade, confetti, crumble, gloss, steam} from './effects.js'
import {count, totalStages, stage, mass, divide, inspectCut, portions, rating} from './geometry.js'
import {openBook, stamps} from './scores.js'
import {createHome} from './home.js'
import {createGuide} from './guide.js'
import {createTracker} from './tracker.js'
export {openProgress} from './progress.js'
import {numberPad} from '../../shared/invite.js'
import {exitBox,beginDuel,nextDuel,submitCut,duelTitle,duelPets,sealed,revealLines,duelPanel,invitedDuel,padTheme} from './duel.js'
import {streakBox,streakButton,streakBadge,streakPanel,nextPlate,pose,movingBlade,intermission} from './streak.js'
import {menus,judgeOrder,noteOrder,orderSpeech,orderPanel,orderCard,orderCrown} from './orders.js'
import {nightMenu,tableCount} from './night.js'
import {nightRoom,nightSign,marketBox,tableBoxes,tableMenu,ambient,taste} from './banquet.js'
import {startReplay,replayButton,replayBox,cardBox,play,pauseLabel,toggle,scrub,cutTime,traceShot,replayPanel} from './replay.js'

const green = '#20765f'
const rest = [195,420]
const entryBoxes=[[28,687,84,53],streakBox,[252,687,110,53]]
const labels = Array.from({length:totalStages},(_,i)=>stage(i).name)
const actions = [[33,687,147,53], [192,687,165,53]]
const creatures = ['cat', 'dog', 'bunny']
const positions = [[95,295], [67,195,323]]
const pct = n => n.toFixed(2)+'%'
const turn = ([x,y],a) => [x*Math.cos(a)-y*Math.sin(a), y*Math.cos(a)+x*Math.sin(a)]
const plus = ([x,y],[a,b]) => [x+a,y+b]
const minus = ([x,y],[a,b]) => [x-a,y-b]
const move = ([x,y],k) => [x*k,y*k]
const chapter = index => index<count ? [0,count] : [count,totalStages]
const bookName = ['Classic 8','Specials']
const tabs = [[31,102,155,50],[201,102,157,50]]
const menuActions = [[33,653,147,54],[192,653,165,54]]

function pill(c, label, box, primary, pressed) {
  const [x,y,w,h]=box
  const edge=primary?'#a23527':'#ad693c'
  const textColor=primary?'#fffdf5':ink
  const fill=primary?['#ff8470','#fa5b4c','#e14438']:['#fffad9','#ffdfad','#ffc98a']
  round(c,x,y+4,w,h,17,edge)
  c.save()
  if(pressed)c.translate(0,3)
  round(c,x,y,w,h,17,gradient(c,x,y,x,y+h,...fill),edge,2)
  round(c,x+3,y+3,w-6,h-6,14,null,'#fff8d671',1.4)
  round(c,x+14,y+5,22,2,1,'#fffdee9c')
  const withIcon=w>=130&&(label==='Levels'||label==='Daily')
  const centerX=x+w/2
  if(withIcon) {
    c.save()
    c.translate(centerX-label.length*4.5-7,y+h/2)
    if(label==='Levels') {
      for(const i of [-1,1])for(const j of [-1,1])round(c,i*5-4,j*5-4,8,8,2,'#a8542f')
    } else {
      round(c,-10,-9,21,19,4,'#fffdf1')
      round(c,-10,-10,21,6,2,'#ffca60')
      round(c,-7,-13,3,7,2,'#fff')
      round(c,4,-13,3,7,2,'#fff')
      paw(c,0,3,5.4,red)
    }
    c.restore()
  }
  txt(c,label,centerX+(withIcon?12:0),y+h/2,17,textColor,800,'center',w-(withIcon?45:16))
  c.restore()
}

function ticket(c) {
  round(c,16,601,358,161,26,'#a95c424b')
  round(c,16,596,358,161,26,gradient(c,0,596,0,757,'#fffef7','#fff6dc'),'#995833',2)
  c.save()
  c.setLineDash([3,5])
  round(c,22,602,346,149,21,null,'#dfac75',1.1)
  c.restore()
  for(const side of [-1,1])dot(c,195+side*164,642,3,'#ecc390')
}

function settle(age) {
  return age>=0.48?1:1-Math.exp(-age*11)*Math.cos(age*13)
}

function scorePaws(c,x,y,score) {
  for(let i=0;i<3;i++)paw(c,x+(i-1)*15,y,6,i<score?'#f28c24':'#d5bf9b')
}

export function createGame({ctx:c,sfx,reportEvent,stats=reportEvent&&createTracker(reportEvent)}) {
  let direct=cues.createDirector()
  let previousMiss
  function planReaction(){
    outcome.show=direct(outcome,run,batch,previousMiss)
  }
  let level=0, daily=null, model, top, parts, cut, outcome, desk, resolution
  let age, idle, drag, message, scene, pressed, menuOrigin, page=0
  let gameTime=0,lobbyDesk,exitToHome=false,practice=false
  let match=null
  let run=null, center=rest, series=0, batch=null, filling=[],nightDesk=null
  let shot=null,replay=null,cardStart=0
  let replayTarget=replayBox
  const pad=numberPad(c,sfx,padTheme,7)
  const book=openBook()
  const current=book.current
  const home=createHome({ctx:c,english:true,sfx,getBook:()=>book,onAction:homeAction})
  const tips=createGuide({ctx:c,english:true,sfx,getBook:()=>book,onPractice:startPractice,stats})

  // The lobby and level picker also reset the dish. Count only actual starts.
  function playLevel(index,day=null,miss){
    reset(index,day,null,miss)
    stats?.begin(day?'daily':'normal',index+1,model.name)
  }

  function startPractice(){
    practice=true
    home.open(null)
    reset(0,null)
    stats?.begin('practice')
    tips.replayIntro()
  }

  function backToGuide(){
    returnHome()
    tips.openManual()
  }

  function enterLevel(index){
    exitToHome=false
    book.select(index)
    playLevel(index)
  }

  function returnHome(){
    stats?.leave()
    practice=false
    run=batch=match=replay=nightDesk=null
    exitToHome=false
    menuOrigin=null
    pad.reset()
    direct=cues.createDirector()
    reset(0,null)
    home.open('home')
  }

  function homeAction(action){
    // The same mode can be entered from the lobby or from a normal dish.
    exitToHome=true
    switch(action){
      case 'home': returnHome(); break
      case 'start': stats?.start(book.started); enterLevel(book.resume); break
      case 'levels':
        reset(book.resume,null)
        showMenu()
        menuOrigin='home'
        break
      case 'daily': playLevel(book.resume,new Date()); break
      case 'duel': startRound(); break
      case 'streak': startStreak(); break
      case 'orders': startOrders(); break
      case 'night': startNight(); break
    }
  }

  function reset(index=level, day=daily,recipe=null,miss) {
    tips.clear()
    previousMiss=miss
    level=index
    center=rest
    daily=day
    model=recipe||stage(level,day)
    top=null
    parts=[{layers:model.layers,weight:mass(model.layers),offset:[0,0],origin:[0,0]}]
    cut=null
    filling=[]
    shot=null
    outcome=null
    drag=null
    pressed=null
    message=''
    age=idle=0
    scene='play'
  }
  reset()

  function startOrders() {
    stats?.begin('orders')
    const origin=batch?.origin??{level,angle:model.angle}
    const roundIndex=batch?(batch.roundIndex+1)%menus.length:0
    batch={origin,roundIndex,menu:menus[roundIndex],hits:0,cuts:0,sum:0}
    takeOrder()
  }

  function startNight(table=1) {
    stats?.begin('night')
    const origin=batch?.origin??{level,angle:model.angle}
    const theme=(table-1)%3
    if(batch?.theme!==theme)nightDesk=null
    batch={origin,table,theme,menu:nightMenu(table),hits:0,cuts:0,sum:0}
    takeOrder()
  }

  function marketSign() {
    return !practice&&scene==='play'&&!run&&!match&&!daily&&!cut&&!model.triple&&(!batch||batch.table)
  }

  const orderRecord=()=>batch.table?book.night[batch.table-1]:book.orders

  function takeOrder() {
    stats?.plate()
    batch.order=batch.menu[batch.hits]
    reset(batch.order.dish??batch.origin.level,null,batch.order.model,
      shot?.order===batch.order?outcome?.show?.miss:undefined)
    model.name=batch.order.name
  }

  function leaveOrders() {
    if(exitToHome)return returnHome()
    const origin=batch.origin
    batch=null
    nightDesk=null
    playLevel(origin.level)
    model.angle=origin.angle
  }

  function showCard() {
    if(age<.33)sfx(cues.result(outcome,null,batch))
    cardStart=Math.max(.33,age)
    scene='card'
    age=0
  }

  function openReplay() {
    replay=startReplay(scene==='card'?batch.best.shot:shot,scene,age)
    scene='replay'
  }

  function closeReplay() {
    scene=replay.scene
    age=replay.age
    replay=null
  }

  function startStreak() {
    if(run)stats?.retry()
    stats?.begin('streak')
    const origin=run?.origin??{level,angle:model.angle}
    run={origin,count:0,best:book.streak,series:series++}
    serve()
  }

  function serve(elapsed=0) {
    stats?.plate()
    run.plate=nextPlate(run.count,run.series)
    reset(run.plate.dish,null)
    age=elapsed
    model.triple=false
    run.startAngle=model.angle
    movePlate()
  }

  function movePlate() {
    const p=pose(run.plate,age)
    center=p.center
    model.angle=run.startAngle+p.angle
    run.bladeY=p.bladeY
  }

  function leaveStreak() {
    if(exitToHome)return returnHome()
    const origin=run.origin
    run=null
    playLevel(origin.level)
    model.angle=origin.angle
  }

  // 按下时直接使用屏幕上的刀线和盘面坐标。松手、长按都不会再次出刀。
  function strike() {
    slice([15,run.bladeY],[375,run.bladeY],true)
  }

  function startRound() {
    stats?.begin('duel')
    if(match)nextDuel(match)
    else match=beginDuel(level,model.angle)
    prepareDish()
  }

  function enterNumber(value) {
    const challenge=invitedDuel(match,value)
    if(!challenge)return false
    if(match.winner!=null)stats?.begin('duel')
    match=challenge
    prepareDish()
    return true
  }

  function prepareDish() {
    reset(match.dish,null)
    model.triple=false
    // 每位面对相同位置的一份食物，轮流操作时不会因为等待长短改变题目。
    if(model.kind==='melon')model.name='Chilled Melon'
    if(model.kind==='fish')model.name='Crisp Taiyaki'
    if(model.kind==='star')model.name='Star Candy'
  }

  function leaveDuel() {
    if(exitToHome)return returnHome()
    const {level:previous,angle}=match
    match=null
    playLevel(previous)
    model.angle=angle
  }

  function showMenu() {
    page=level<count?0:1
    menuOrigin=scene
    scene='menu'
    drag=null
  }

  function targets() {
    if(practice)return [['Back to guide',backToGuide,actions[0]],['Try again',startPractice,actions[1]]]
    if(replay)return [['Results',closeReplay,actions[0]],[pauseLabel(replay),()=>toggle(replay),actions[1]]]
    if(scene==='tables')return tableBoxes().map((box,i)=>[i+1,()=>startNight(i+1),box])
      .concat([['Continue',()=>{scene='play'},[65,602,260,52]]])
    if(batch) {
      const keys=[[batch.table?'Leave':'Exit',leaveOrders,actions[0]]]
      if(scene==='card')keys.push(batch.table?['Next table',()=>startNight(batch.table%tableCount+1),actions[1]]:['New menu',startOrders,actions[1]])
      else if(batch.hits===batch.menu.length)keys.push(['Top cut',showCard,actions[1]])
      else if(outcome)keys.push([outcome.win?'Next':'Retry',takeOrder,actions[1]])
      return keys
    }
    if(run) {
      const keys=[['Exit',leaveStreak,actions[0]]]
      if(!outcome)keys.push(['Cut',strike,actions[1]])
      else if(!outcome.win)keys.push(['Again',startStreak,actions[1]])
      return keys
    }
    if(match) {
      if(scene==='play'||scene==='number') {
        const buttons=[['Exit',leaveDuel,exitBox]]
        if(!match.shots[1-match.player])buttons.push(['Enter code',()=>{pad.reset();scene='number'},actions[1]])
        return buttons
      }
      const resume=()=>{scene='play';message='';age=idle=0}
      const retry=match.invite!=null ? ['Retry',()=>enterNumber(match.invite),actions[1]] : ['Rematch',startRound,actions[1]]
      return [
        ['Exit',leaveDuel,actions[0]],
        scene==='handoff'?['Ready',resume,actions[1]]:retry
      ]
    }
    const next=()=>{stats?.next();enterLevel(level+1)}
    const retry=()=>{
      stats?.retry()
      playLevel(level,daily?new Date():null,outcome?.show?.miss)
    }
    const day=()=>playLevel(level,new Date())
    const back=()=>exitToHome?returnHome():playLevel(level)
    const list=['Levels',showMenu]
    if(scene==='menu') {
      const [start,end]=chapter(page?count:0)
      const closeMenu=()=>{if(menuOrigin==='home')returnHome();else scene=menuOrigin}
      const footer=!daily&&!cut&&menuOrigin==='play'?
        [['Back',closeMenu,[33,653,85,54]],['Duel',startRound,[122,653,109,54]],['Daily',day,[236,653,121,54]]]:
        [['Back',closeMenu,menuActions[0]],['Daily',day,menuActions[1]]]
      return labels.slice(start,end).map((str,i)=>[str,()=>enterLevel(start+i),[33,174+i*57,324,49]])
        .concat(tabs.map((box,i)=>[bookName[i],()=>{page=i},box]),footer)
    }
    const [first,end]=chapter(level)
    if(scene==='finish') return [
      ['Levels',showMenu,actions[0]],
      ['Restart',()=>{book.replay(first,end);playLevel(first)},actions[1]]
    ]
    const main = daily ? [exitToHome?'Go home':'Resume',back] : list
    let choices=[list,['Daily',day]]
    if (outcome) {
      if (!outcome.win || daily) choices=[main,['Retry',retry]]
      else if (current.slice(first,end).every(n=>n!==null)) choices=[['Retry',retry],['Results',()=>{stats?.next();scene='finish'}]]
      else if (level===end-1) {
        const index=current.slice(first,end).findIndex(n=>n===null)
        choices=[['Retry',retry],['Level '+(index+1)+' ',()=>{stats?.next();enterLevel(first+index)}]]
      } else choices=[['Retry',retry],['Next',next]]
    } else if(daily) choices=[list,main]
    else if(parts.length===2) choices=[list,['Retry',retry]]
    else return [list,['Rush',startStreak],['Orders',startOrders]]
      .map(([label,action],i)=>[label,action,entryBoxes[i]])
    return choices.map(([label,action],i)=>[label,action,actions[i]])
  }

  function inspect(a,b) {
    const active=parts[0]
    const local=p=>minus(turn(minus(p,center),-model.angle),active.offset)
    const start=local(a),end=local(b)
    const line=inspectCut(active.layers[0],start,end,model.berries)
    return {start,end,line}
  }

  // 与拖动共用真实轮廓的交线。点在洞里、盘子上、阴影或已分走的那一份时不出刀。
  function tapPath(point) {
    const angle=model.tapAngle??(model.berries?-Math.PI*.4:0)
    const axis=[Math.cos(angle),Math.sin(angle)]
    const at=d=>plus(point,move(axis,d))
    const {line}=inspect(at(-340),at(340))
    if(!line)return null
    const distance=p=>{
      const [x,y]=minus(plus(center,turn(plus(p,parts[0].offset),model.angle)),point)
      return x*axis[0]+y*axis[1]
    }
    const spans=line.seams.map(([a,b])=>[distance(a),distance(b)])
    if(!spans.some(([left,right])=>left<=0 && right>=0))return null
    return {a:at(spans[0][0]-18),b:at(spans[spans.length-1][1]+18),line}
  }

  function aim() {
    if(!drag)return null
    if(drag.tap)return drag.onFood ? tapPath(drag.a) : null
    return {...drag,line:inspect(drag.a,drag.b).line}
  }

  function slice(a,b,tapped) {
    const active=parts[0]
    const {start,end,line}=inspect(a,b)
    const halves=divide(active.layers,start,end,active.seams,line)
    if(!halves) {
      message=line?.blocked?(model.night?'Avoid the candy beads. Try another angle.':'Avoid the berries. Try another angle.'):'Swipe all the way across from outside'
      idle=0
      sfx(line?.blocked?'whine':'tick')
      return
    }
    stats?.cut(tips.active,model.triple)
    const screen=p=>plus(center,turn(plus(p,active.offset),model.angle))
    const edges=line.seams.map(edge=>edge.map(screen))
    // 同一直线正反划都按画面中从左到右、从上到下的顺序显示分量。
    const [nx,ny]=turn(halves[0].normal,model.angle)
    if(nx>0.001 || (Math.abs(nx)<=0.001 && ny>0))halves.reverse()
    age=0
    sfx(cues.slice(model.kind))
    // 对切时原始盘面保持完整。两人都出刀后才能看到刀线和成绩。
    if(match) {
      scene=submitCut(match,edges,portions(halves))
      if(scene==='reveal')stats?.finish(true)
      message=''
      return
    }
    cut=edges
    filling=active.layers.slice(1).flatMap((layer,i)=>{
      if(i>0&&layer===active.layers[i])return []
      const section=inspectCut(layer,start,end)
      return section?section.seams.map(edge=>edge.map(screen)):[]
    })
    for(const half of halves) {
      half.origin=active.offset
      half.offset=plus(active.offset,move(half.normal,model.triple?12:16))
    }
    // 第二刀只动亮着的部分，切好的那份留在原地。
    if(parts.length===2) parts[1].origin=parts[1].offset
    parts.splice(0,1,...halves)
    if(model.triple && parts.length===2) {
      parts.sort((a,b)=>b.weight-a.weight)
      return
    }
    const scores=portions(parts)
    // 保留原盘、原刀线、断面和当时的结算；回放期间只改播放时间。
    const capture=()=>({model,parts,cut,filling,center,original:active,order:batch?.order,...outcome})
    if(batch) {
      outcome=judgeOrder(batch.order,scores)
      stats?.finish(outcome.win)
      shot=capture()
      noteOrder(batch,outcome,model,parts,shot)
      if(batch.hits===batch.menu.length)batch.record=book.markOrders(batch)
      planReaction()
      return
    }
    const diff=Number((Math.max(...scores)-Math.min(...scores)).toFixed(2))
    if(run) {
      const win=diff<=run.plate.limit
      if(win) {
        run.count++
        run.record=book.markStreak(run.count)
        run.best=book.streak
      }
      outcome={scores,diff,win}
      stats?.finish(win)
      planReaction()
      return
    }
    const win=diff<=(model.trim??5)
    stats?.finish(practice||win,diff)
    const firstPass=!practice&&win&&!daily&&book.current[level]===null
    const improved=!practice&&book.mark(level,daily,diff,win)
    let hint=''
    if(!win && tapped && !model.berries) {
      if(model.triple && Math.abs(scores[2]-100/3)>2*(model.trim??5)/3) {
        hint=scores[2]<100/3?'First piece too small':'First piece too big'
      } else {
        hint=scores[0]<scores[1]?'Cut lower':'Cut higher'
      }
    }
    outcome={scores,diff,win,improved,hint}
    if(!model.triple)shot=capture()
    if(firstPass&&book.current.slice(...chapter(level)).every(n=>n!==null))outcome.chapterClear=true
    planReaction()
  }

  function finished(){
    if(practice)return false
    return scene==='card'||scene==='reveal'||(scene==='play'&&!!outcome&&!batch&&!(run&&outcome.win)&&age>=1)
  }

  function pointer(type,x,y) {
    if(tips.pointer(type,x,y,home.screen))return
    if(home.pointer(type,x,y)){
      drag=pressed=null
      if(practice&&home.screen==='pause')returnHome()
      return
    }
    if(replay&&scrub(replay,type,x,y))return
    if(type==='cancel') { drag=null;pressed=null;return }
    if(scene==='number') {
      if(type==='down')pressed=[x,y]
      if(type==='up') {
        if(pressed&&Math.hypot(pressed[0]-x,pressed[1]-y)<16)pad.tap(x,y,()=>{scene='play'},enterNumber)
        pressed=null
      }
      return
    }
    if(type==='down') {
      const replayArea=scene==='card'?cardBox:!practice&&scene==='play'&&shot?replayTarget:null
      if(replayArea&&hit(x,y,...replayArea)) {
        pressed=['Replay',openReplay,replayArea]
        return
      }
      if(marketSign()&&hit(x,y,...marketBox)) {
        pressed=['Market',batch?()=>{scene='tables'}:()=>startNight(),marketBox]
        return
      }
      if(run&&!outcome) {
        if(Math.hypot(x-rest[0],y-rest[1])<176||hit(x,y,...actions[1])) {
          strike()
          return
        }
      }
      pressed=targets().find(([, ,box])=>hit(x,y,...box))
      if(pressed || scene!=='play' || outcome || run) return
      if(cut && age<0.48) return
      if(y>=191 && y<=657) {
        drag={a:[x,y],b:[x,y],valid:false,tap:true,onFood:!!tapPath([x,y])}
        message=''
        idle=0
        sfx('tap',.42)
      }
      return
    }
    if(type==='up' && pressed) {
      const [,action,box]=pressed
      pressed=null
      if(hit(x,y,...box)) {
        const leavingResult=!replay&&finished()
        sfx('tap')
        action()
        if(leavingResult&&!home.screen&&scene==='play'&&!outcome&&!replay)return 'next-round'
      }
      return
    }
    if(!drag)return
    drag.b=[x,y]
    // 轻触允许指尖抖动。拖远再回到起点时也不会误判为轻点。
    if(Math.hypot(x-drag.a[0],y-drag.a[1])>9)drag.tap=false
    if(type==='up') {
      const selected=aim()
      if(selected)slice(selected.a,selected.b,drag.tap)
      else {
        message=parts.length>1?'Tap the highlighted piece':'Tap the food or swipe across it'
        idle=0
      }
      drag=null
    }
  }

  function heading(t,duo=null) {
    const verdict=replay?replay.shot:outcome
    const after=replay?cutTime(replay):scene==='card'?age+cardStart:age
    const active=verdict && after>0.33
    const reactions=active&&!match
    const firstPet=duo?.cat??(reactions&&cues.expression(verdict,'cat',after,run,batch,!!replay))
    const zoom=duo?.frame.progress??0
    const headroom=cheerSpace(firstPet)*(1-zoom)+zoom*31
    c.save()
    if(headroom){
      c.translate(195,71-headroom)
      c.scale(1-.21*zoom,1-.21*zoom)
      c.translate(-195,-71)
    }
    const title=replay?'Replay':scene==='card'?(batch.cuts===5?'Five for five!':'Gold Chef'):
      batch?.table?'Night Market':batch?'Orders':run?'Rush':match?duelTitle(match):'Fair Cut'
    txt(c,title,195,75,32,'#793018',900)
    c.strokeStyle='#77422a'
    c.lineWidth=9
    c.strokeText(title,195,74)
    c.strokeStyle='#fffade'
    c.lineWidth=7
    c.strokeText(title,195,71)
    txt(c,title,195,71,32,ink,900)
    for(const side of [-1,1]) {
      shine(c,195+side*153,72,12,'#f88432')
      shine(c,195+side*164,59,6,'#fff')
    }
    const [first,end]=chapter(level)
    const name=practice?'Practice · No scores saved':replay?replay.shot.model.name+'   ·   0.25×':scene==='card'?(batch.table?'Night Market   ·   Table '+batch.table :'Paws Café   ·   Chef\'s Report'):
      batch?'# '+(batch.menu.indexOf(batch.order)+1)+' / 5 orders    '+model.name:
      run?'Plate '+run.plate.ordinal+'    '+model.name:match?'Round '+match.round+'    '+model.name:daily? (daily.getMonth()+1)+' / '+ daily.getDate()+'    '+model.name :
      (first?'Special ':'# ')+(level-first+1)+' / '+(end-first)+'     '+model.name
    const extra=compact(c)?31:0
    c.globalAlpha*=1-zoom
    for(const side of [-1,1]) {
      c.save()
      c.translate(195+side*extra,108)
      c.scale(side,1)
      path(c,'M99 1 L130 1 L123 10 L130 20 L98 20Z','#e55138','#973819',1.25)
      c.restore()
    }
    round(c,84-extra,99,222+extra*2,32,13,gradient(c,0,99,0,131,'#fff7e3','#ffe79a'),'#8e583c',1.6)
    txt(c,extra?name.replace(/ +/g,' '):name,195,115,15,ink,700,'center',205+extra*2)
    c.restore()
    if(match) {
      duelPets(c,match,t,drag?.b[0])
      return
    }
    const places=positions[model.triple?1:0]
    const want=replay?replay.shot.order:batch?.order
    if(duo)drawDuet(c,duo.frame,duo.cat,duo.dog)
    for(let i=0;i<places.length;i++) {
      const x=places[i]
      const goal=want?(i?100-want.cat:want.cat):100/parts.length
      const reaction=i===0?firstPet:duo?.dog??(reactions&&cues.expression(verdict,creatures[i],after,run,batch,!!replay))
      const mood=scene==='card'?2:!active?0:reaction?.role==='winner'?1:reaction?.role==='loser'?-1:
        verdict.diff<=.1?2:verdict.win?1:verdict.scores[i]>=goal?3:-1
      const waiting=scene==='play'&&!cut&&previousMiss?.upset&&previousMiss.pet===creatures[i]
      if(!duo)pet(c,creatures[i],x,t,mood, Math.max(-1,Math.min(1,((drag?.b[0]??center[0])-x)/100)),model.triple?0.86:1,!!drag,reaction,headroom,waiting?age:null)
      if(want&&scene!=='card'&&!active)orderSpeech(c,x,i,want)
      if(active&&scene!=='card') {
        c.save()
        c.translate(x+(i?7:-7)*zoom,238+57*zoom)
        const k=settle(after-.33)*(1+.085*zoom)
        c.scale(k,k)
        round(c,-47,-16,94,31,15,mood===3?'#b3641f':mood>0?green:red,'#fff9e4',2)
        txt(c,pct(verdict.scores[i]),0,0,16,'#ffffff',800)
        c.restore()
      }
    }
    if(marketSign())nightSign(c,t,batch?'Table '+batch.table:'Night Market',pressed?.[0]==='Market')
    else if(scene==='card')orderCrown(c,195,178+3*Math.sin(t*3),1.27)
    else if(!practice&&shot&&!replay){
      const buttonY=183+112*zoom
      replayTarget=zoom?[148,buttonY-26,94,52]:replayBox
      replayButton(c,195,buttonY,pressed?.[0]==='Replay')
    }
    else if(run)streakBadge(c,run,t,outcome?.win,age)
    else if(!model.triple)badge(c,t,active&&!verdict.win?-1:0,active&&!batch?stamps(verdict.diff):null)
  }

  function portionsOnPlate(model,parts,center,top,age,cut,dim) {
    c.save()
    c.translate(...center)
    c.rotate(model.angle)
    for(const [i,p] of parts.entries()) {
      c.save()
      const offset=plus(p.origin,move(minus(p.offset,p.origin),settle(age)))
      c.translate(...offset)
      if(cut&&model.kind==='jelly'&&age<.72) {
        const wobble=.06*Math.sin(age*33)*(1-age/.72)
        c.scale(1+wobble,1-wobble)
      }
      if(cut&&i<2&&age<.4) {
        const bounce=Math.sin(Math.PI*age/.4)*(1-age/.4)
        const lift=turn([0,-bounce*(i?6:13)],-model.angle)
        c.translate(...lift)
        c.rotate((i?1:-1)*.06*bounce)
      }
      if(!p.sprite)p.sprite=buffer(c,336,336,g=>{
        g.translate(168,168)
        piece(g,model,p,top)
      })
      if(p.sprite)c.drawImage(p.sprite,-168,-168,336,336)
      else piece(c,model,p,top)
      if(dim&&parts.length===2 && p===parts[1]) {
        trace(c,p.layers[0])
        c.fillStyle='#6b322379'
        c.fill()
      }
      c.restore()
    }
    c.restore()
  }

  function renderReplay() {
    const {model,parts,original,cut,center,filling}=replay.shot
    const seconds=cutTime(replay)
    const started=seconds>=0
    portionsOnPlate(model,started?parts:[original],center,null,Math.max(0,seconds),started,false)
    if(!started)traceShot(c,replay)
    else crumble(c,cut,model.kind,seconds,filling,16*settle(seconds))
    taste(c,replay.shot,seconds)
    ticket(c)
    replayPanel(c,replay)
    drawActions(targets())
  }

  function renderFood(t,selected) {
    if(!top)top=paintTop(c,model)
    portionsOnPlate(model,parts,center,top,age,cut,!outcome)
    if(!cut&&!drag) {
      c.save()
      c.translate(...center)
      c.rotate(model.angle)
      gloss(c,model,t)
      c.restore()
    }
    if(!cut&&!drag&&['pizza','steak','egg','fish','pancake'].includes(model.kind))steam(c,center,t)
    if(selected) {
      guide(c,selected,selected.line,t)
      if(drag.tap) {
        dot(c,...drag.a,7,'#fff9d9')
        dot(c,...drag.a,4.5,selected.line.blocked?red:green)
      }
    }
    if(cut)crumble(c,cut,model.kind,age,filling,16*settle(age))
  }

  function drawActions(buttons,t) {
    buttons.forEach(([label,,box],i)=>{
      if(label==='Rush')streakButton(c,pressed?.[0]===label,t)
      else if(label==='Duel')txt(c,label,box[0]+box[2]/2,box[1]+box[3]/2,15,pressed?.[0]===label?green:'#855536',600)
      else pill(c,label,box,i===buttons.length-1 && i>0,pressed?.[0]===label)
    })
  }

  function panel(preview,t) {
    ticket(c)
    if(run) {
      streakPanel(c,run,outcome,age)
      drawActions(targets(),t)
      return
    }
    let headline, details
    let detail=''
    if(drag) {
      detail=preview ? (preview.blocked?(model.night?'Avoid the beads. Change your angle.':'Avoid the berries. Change your angle.'):'Ready! Release to cut') : 'Swipe across from outside'
      if(drag.tap&&preview&&!preview.blocked)detail='Release to cut · Drag to aim'
    }
    if(message&&idle<2.4)detail=message
    const warning=(message&&idle<2.4)||preview?.blocked
    if(batch) {
      orderPanel(c,batch,outcome,detail,warning,orderRecord())
      drawActions(targets(),t)
      return
    }
    if(match) {
      duelPanel(c,match,scene,model,detail,warning)
      drawActions(targets(),t)
      return
    }
    const threshold=model.trim??5
    if(outcome) {
      headline=rating(outcome.diff)
      if(!outcome.win)headline=outcome.hint||'A bit uneven'
      if(model.triple && outcome.diff<=0.1)headline='Perfect thirds'
      const today=daily&&book.today(daily)
      const result=practice?'Practice':daily ? (outcome.win?'Streak '+today.chain+(today.chain===1?' day':' days'):'Today '+pct(today.value)) :
        outcome.win ? (outcome.improved?'Best':'Clear · Best '+pct(book.best[level])) : 'Goal ≤ '+threshold+'%'
      details='Gap '+pct(outcome.diff)+'    ·    '+result
      if(outcome.win) {
        for(const side of [-1,1])paw(c,195+side*93,628,13,outcome.diff<=1?'#efa019':green)
      }
    } else {
      headline=model.hint || (compact(c)?'Tap to cut or drag to aim':'Tap to cut across or drag to aim')
      details='Pass with a gap of '+threshold+'% or less'
      if(model.hint || daily || model.kind==='bar' || model.kind==='melon') {
        details=(model.berries?'Tap for diagonal ↗':'Tap to cut across')+' or drag · Gap ≤ '+threshold+'%'
      }
      if(model.kind==='bar')headline='Green filling weighs double'
      if(model.kind==='melon')headline='Hold to stop it, then swipe'
      if(compact(c)&&model.kind==='fish')headline='Hold the fish, then swipe'
      if(daily) {
        headline=compact(c)?'Split today’s cookie':'Who can split today\'s cookie best?'
        const {value,chain}=book.today(daily)
        if(value!=null)details='Today '+pct(value)+(chain?'    ·    Streak '+chain+(chain===1?' day':' days'):'')
      }
      if(model.triple) {
        headline=parts.length===1?(model.speed?'Hold to stop it. Cut off 1/3.':'Two cuts, three pieces. Start with 1/3.'):'Now split the lit piece in half'
        if(compact(c)&&parts.length===1&&!model.speed)headline='Cut off a third first'
        details=parts.length===1?'Tap or drag · Gap ≤ '+threshold+'%':'First piece '+pct(100*parts[1].weight/mass(model.layers))
      }
      if(detail)details=detail
    }
    if(!outcome)blade(c,compact(c)?49:Math.max(49,195-headline.length*4.7),619,-0.69,0.8)
    txt(c,headline,outcome?195:212,628,outcome?25:19,outcome?(outcome.win?green:red):ink,900,'center',outcome?322:292)
    const tone=warning?red:preview?green:'#86543f'
    txt(c,details,195,660,15,tone,600,'center',318)
    drawActions(targets(),t)
  }

  function menu() {
    const small=compact(c)
    c.fillStyle='#47261595'
    c.fillRect(0,0,390,780)
    round(c,17,47,356,695,27,'#fff9e9',ink,2)
    const [first,end]=chapter(page?count:0)
    const score=book.best.slice(first,end).reduce((sum,n)=>sum+stamps(n),0)
    txt(c,'What\'s cooking?',130,76,21,ink,900,'center',190)
    paw(c,249,76,11)
    txt(c,score+' / '+(end-first)*3,301,76,17,ink,800)
    const buttons=targets()
    for(let i=0;i<tabs.length;i++) {
      const [x,y,w,h]=tabs[i]
      round(c,x,y,w,h,14,page===i?green:'#eee2c9')
      txt(c,bookName[i],x+w/2,y+h/2,17,page===i?'#fff':ink,800)
    }
    for(let i=0;i<end-first;i++) {
      const [label,,[x,y,w,h]]=buttons[i]
      const index=first+i
      const best=book.best[index]
      round(c,x,y,w,h,14,level===index&&!daily?'#ffe1ad':'#f4ead6')
      dot(c,x+24,y+h/2,15,best==null?red:green)
      txt(c,i+1,x+24,y+h/2,16,'#fff',800)
      txt(c,label,x+46,y+h/2,15,ink,700,'left',small?153:118)
      scorePaws(c,x+(small?224:192),y+h/2,stamps(best))
      txt(c,best==null?'Play  ›':pct(best),x+w-(small?8:15),y+h/2,15,best==null?red:green,700,'right',small?66:360)
    }
    if(page===1) {
      txt(c,'Chef\'s notes',195,547,18,ink,800)
      txt(c,small?'Watch how the filling moves.':'Check the filling and watch how it moves.',195,579,15,'#935638',600)
    }
    txt(c,small?'Clear for 1 paw · 2 at 3% · 3 at 1%':'Clear for 1 paw. Get 2 at 3% and 3 at 1%.',195,634,13,'#855536',600,'center',small?318:360)
    drawActions(buttons.slice(end-first+tabs.length))
  }

  function finish() {
    const [first,end]=chapter(level)
    const run=current.slice(first,end)
    round(c,32,263,326,322,22,'#fffbeb',ink,2)
    txt(c,'Time to eat!',195,303,30,red,900)
    txt(c,first?'All specials cleared':'All eight dishes cleared',195,337,17,ink,700)
    run.forEach((diff,i)=>{
      const x=i%2?271:118,y=379+43*Math.floor(i/2)
      round(c,x-70,y-17,140,34,14,'#e1f3dc')
      txt(c,(i+1)+'    '+pct(diff),x,y,15,green,700)
    })
    const score=run.reduce((sum,n)=>sum+stamps(n),0)
    paw(c,109,557,11)
    txt(c,'Paws   '+score+' / '+run.length*3,208,557,17,ink,800)
    ticket(c)
    txt(c,'Avg. best gap '+pct(run.reduce((a,b)=>a+b,0)/run.length),195,628,19,ink,800)
    txt(c,first?'Replay levels to collect every paw':'Try all six specials in Levels',195,659,15,green,600)
    drawActions(targets())
  }

  function drawCake(){
    if(!top)top=paintTop(c,model)
    portionsOnPlate(model,parts,[0,0],top,1,null,false)
  }

  function guideMode(){
    if(scene!=='play'||outcome||cut||drag)return null
    if(run)return 'streak'
    if(match)return 'duel'
    if(batch)return batch.table?'night':'orders'
    if(daily)return 'daily'
    return model.triple?'triple':level===0?'basic':null
  }

  function draw(t,dt,wall=dt){
    stats?.home(home.screen==='home'&&!tips.manual,book.started,wall)
    if(!home.screen&&scene==='play'&&!outcome)stats?.tick(wall)
    c.lineJoin='round'
    c.lineCap='round'
    const density=Math.ceil((c.canvas?.width||390)/390)
    if(resolution!==density){
      resolution=density
      desk=lobbyDesk=nightDesk=top=null
      for(const p of parts)p.sprite=null
    }
    if(home.screen&&home.screen!=='pause'){
      lobbyDesk??=buffer(c,390,780,g=>room(g,true))
      if(lobbyDesk)c.drawImage(lobbyDesk,0,0,390,780)
      else room(c,true)
      if(home.screen==='home'&&tips.manual)tips.drawManual(t,drawCake)
      else{
        home.draw(t,drawCake)
        if(home.screen==='home')tips.drawBook()
      }
      return
    }
    // Freeze the dish, replay and all reaction timers while the home prompt is open.
    if(home.screen==='pause')wall=0
    gameTime+=wall
    drawSession(gameTime,wall)
    if(!home.screen&&!drag)tips.draw(guideMode(),wall,practice)
    home.overlay()
  }

  function drawSession(t,wall) {
    if(replay)play(replay,wall,sfx,cues)
    else if(scene==='play') {
      if(!match&&!run&&!batch&&!cut&&!drag) {
        if(model.kind==='cake'&&!model.triple)model.angle+=wall*.1
        if(model.kind==='melon')model.angle+=wall*0.8
        if(model.speed)model.angle+=wall*model.speed
      }
      if(outcome) {
        if(age<.33&&age+wall>=.33)sfx(cues.result(outcome,run,batch))
        if(age<.67&&age+wall>=.67)cues.reaction(sfx,outcome,run,batch)
        const show=outcome.show
        if(show?.egg&&age<show.accentAt&&age+wall>=show.accentAt)sfx('act-'+show.egg,.84)
      }
      age+=wall
      idle+=wall
      if(run) {
        if(!outcome)movePlate()
        // 一帧跨过换盘时刻时保留余下的时间，慢帧与快帧在同一时刻看到的刀线一致。
        else if(outcome.win&&age+1e-9>=intermission)serve(Math.max(0,age-intermission))
      }
    } else if(scene==='card')age+=wall
    else if(scene==='reveal') {
      const lost=match.invite!=null&&match.winner===0
      if(age<.31&&age+wall>=.31)sfx(lost?'whine':match.winner===-1?'good':'perfect')
      age+=wall
    }
    if(batch?.table) {
      if(!nightDesk)nightDesk=buffer(c,390,780,g=>nightRoom(g,batch.theme))
      if(nightDesk)c.drawImage(nightDesk,0,0,390,780)
      else nightRoom(c,batch.theme)
      ambient(c,replay?replay.time:t,batch.theme)
    }
    else {
      desk??=buffer(c,390,780,room)
      if(desk)c.drawImage(desk,0,0,390,780)
      else room(c)
    }
    let duo=null
    if(scene==='play'&&outcome&&age>.33&&!replay&&!match&&!model.triple&&(!run||!outcome.win)){
      const cat=cues.expression(outcome,'cat',age,run,batch)
      const frame=duetFrame(cat)
      if(frame)duo={frame,cat,dog:cues.expression(outcome,'dog',age,run,batch)}
    }
    if(!duo)heading(replay?replay.time:t)
    if(replay) { renderReplay();return }
    if(scene==='tables') {
      tableMenu(c,batch.table,book.night,pressed?.[0])
      return
    }
    if(scene==='card') {
      ticket(c)
      orderCard(c,batch,orderRecord(),age,(dish,halves)=>{
        c.rotate(dish.angle)
        for(const p of halves) {
          c.save()
          c.translate(...p.offset)
          if(p.sprite)c.drawImage(p.sprite,-168,-168,336,336)
          else piece(c,dish,p,null)
          c.restore()
        }
      })
      drawActions(targets(),t)
      confetti(c,age,true)
      return
    }
    if(scene==='finish') { finish();return }
    const selected=aim()
    const preview=selected?.line
    if(drag && !drag.tap && preview && !preview.blocked && !drag.valid) {
      drag.valid=true
      sfx('tick')
    }
    if(scene==='handoff')sealed(c,t,match)
    else renderFood(t,selected)
    if(run&&!outcome)movingBlade(c,run.bladeY,age)
    if(scene==='reveal') {
      revealLines(c,match,age)
      if(age>.31&&(match.invite==null||match.winner!==0))confetti(c,age-.31,false)
    }
    panel(preview,t)
    if(scene==='number')pad.draw('7-digit code','Same dish. Beat the hidden score!')
    if(outcome?.win && age>0.33)confetti(c,age-0.33,outcome.diff<=0.1)
    if(duo)heading(t,duo)
    else if(scene==='play')taste(c,shot,age)
    if(scene==='menu')menu()
  }
  return {draw,pointer,
    onHide(){stats?.interrupt(tips.manual?'manual':home.screen||scene)},
    destroy(){stats?.leave()},
    get playing(){return !home.screen&&scene==='play'&&(!outcome||!!(run&&outcome.win))},
    get finished(){return !home.screen&&finished()}
  }
}
