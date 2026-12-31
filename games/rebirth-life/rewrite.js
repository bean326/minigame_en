import {round,txt,button} from '../../shared/paint.js'
import {reading,fade} from '../../shared/scene.js'

const red='#a54324',amber='#ffdda4',paper='#fbf2e2',ink='#39271b',dark='#243b4a'
const layerNames=['Sketch','Notes','Seal']

// 用本轮真实经过的镜头作底片。回溯删去的选择不会写到结局卡里。
export function memoryCard(c,album,choices,ending,name,number,focus,cover){
  c.fillStyle='#241e1a';c.fillRect(0,0,390,780)
  txt(c,'My film',23,35,17,paper,700,'left')
  txt(c,'Back  ×',327,35,14,amber,600,'right')
  c.save();round(c,17,65,356,616,10,paper);c.clip()
  const [image,title,text]=ending
  c.save();c.beginPath();c.rect(17,65,356,274);c.clip()
  if(cover){
    c.save();c.translate(17,53);c.scale(356/390,356/390);cover();c.restore()
  }else album.draw(c,image,34,356,17)
  fade(c,189,151,[[0,'#190c0500'],[1,'#1e1109f9']]);c.restore()
  txt(c,name+'    /    Ending '+String(number).padStart(2,'0'),36,262,14,amber,650,'left')
  txt(c,title,35,301,26,paper,800,'left')
  reading(c,text,36,372,311,15,23,ink,550)
  c.fillStyle='#e2cfb6';c.fillRect(36,449,314,1)
  const {view,pick}=choices[focus]
  txt(c,view.date+'    /    Choices',36,481,13,red,650,'left')
  txt(c,view.choices[pick][0],36,515,17,ink,750,'left',312)
  const size=316/choices.length
  choices.forEach(({view},i)=>{
    const x=37+size*i,w=size-5
    c.save();round(c,x,543,w,59,4);c.clip()
    album.draw(c,view.image,543,Math.max(59,w),x)
    if(focus!==i){c.fillStyle='#28170650';c.fillRect(x,543,w,59)}
    c.restore()
    if(focus===i)round(c,x-2,541,w+4,63,5,null,red,2)
  })
  txt(c,'Second Chance',36,642,14,'#7d5c49',750,'left')
  c.save();c.translate(303,640);c.rotate(-.065)
  round(c,-47,-16,94,32,3,null,red,1.7)
  txt(c,'Rewritten '+choices.length+' acts',0,0,13,red,750,'center',85);c.restore();c.restore()
  button(c,'Play my film',17,697,145,52,amber,ink,15)
  button(c,'Make a quiz  ›',171,697,202,52,'#534238',paper,15)
  txt(c,'Tap a frame to switch. Screenshot to keep it.',195,765,13,amber,600)
}

// 原稿用图层还原。底稿、署名、盖住署名的印刷层分别可见或隐藏。
export const originalVisible=mask=>mask===3
export function drawDraft(c,mask){
  const found=originalVisible(mask)
  c.fillStyle='#162e3c';c.fillRect(0,0,390,780)
  txt(c,'File  01   /   2017 draft',22,37,16,amber,650,'left')
  txt(c,'Close  ×',326,37,14,paper,600,'right')
  txt(c,found?'Both names restored':'Hidden credits',22,94,26,paper,800,'left')
  txt(c,found?'Saved. This may come in handy when I meet Ming.':'Toggle layers to reveal the plan and both names.',22,132,14,'#cbdee3',550,'left')
  c.save();c.translate(195,318);c.rotate(-.022)
  round(c,-171,-146,342,280,3,'#ffefd5')
  c.fillStyle='#85a1a83d'
  for(let x=-162;x<=162;x+=12)c.fillRect(x,-146,1,280)
  for(let y=-139;y<134;y+=12)c.fillRect(-171,y,342,1)
  c.fillStyle='#c0a45199';c.fillRect(-42,-154,84,21)
  if(mask&1){
    txt(c,'Model  01   /   Paper plane light',-151,-116,13,dark,700,'left')
    c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#295274'
    const draw=(points,color)=>{
      c.beginPath()
      for(const [x,y] of points)c.lineTo(x,y)
      if(color){c.closePath();c.fillStyle=color;c.fill()}
      c.stroke()
    }
    c.save();c.setLineDash([3,4]);c.lineWidth=1
    draw([[-128,-28],[-128,53],[133,53],[133,-103]],null)
    draw([[0,61],[0,-110]],null)
    c.restore()
    draw([[-46,69],[-32,58],[32,58],[46,69]],'#708391')
    draw([[-4,58],[-4,0],[4,0],[4,58]],'#e8d9b1')
    draw([[-126,-26],[124,-90],[-52,5]],'#fffbec')
    draw([[-52,5],[124,-90],[-36,45]],'#93aab5')
    draw([[-36,45],[-24,8],[124,-90]],'#536e83')
    draw([[-24,8],[124,-90],[66,43]],'#fff9ee')
    draw([[85,-9],[120,-4],[145,-4]],null)
    txt(c,'Vellum',128,10,10,dark)
    for(const [x,y] of [[-65,-74],[-92,15],[36,-94],[99,27]])txt(c,'✦',x,y,17,'#c58b47')
  }
  if(mask&2){
    c.save();c.translate(-5,100);c.rotate(-.037)
    c.font='bold 20px Georgia,serif';c.fillStyle='#994520';c.textAlign='center';c.textBaseline='middle'
    c.fillText('Design: Mia    ×    Model: Me',0,0)
    c.lineWidth=1.8;c.strokeStyle='#b94328';c.beginPath()
    c.moveTo(-113,18);c.quadraticCurveTo(0,8,112,17);c.stroke();c.restore()
  }
  if(mask&4){
    round(c,-138,78,276,49,1,'#234052')
    txt(c,'Project lead     Ming',0,103,17,'#fbedd7',700)
  }
  c.restore()
  layerNames.forEach((name,i)=>{
    const active=mask&(1<<i),y=477+i*57
    round(c,23,y,344,49,10,active?'#315564':'#1a3647',active?'#769aa4':'#345162')
    c.strokeStyle=active?amber:'#81a3b0';c.lineWidth=1.7
    c.beginPath();c.ellipse(53,y+25,11,6,0,0,Math.PI*2);c.stroke()
    if(active){
      c.fillStyle=amber;c.beginPath();c.arc(53,y+25,3.3,0,7);c.fill()
    }else{
      c.beginPath();c.moveTo(45,y+34);c.lineTo(61,y+16);c.stroke()
    }
    txt(c,name,82,y+25,16,paper,650,'left')
    txt(c,active?'Shown':'Hidden',345,y+25,13,active?amber:'#cadbe1',550,'right')
  })
  button(c,found?'Save and continue  ›':'Continue without it',23,674,344,59,found?amber:'#385869',found?dark:paper,17)
}

export function drawTimeline(c,album,choices,focus,ending){
  c.fillStyle=paper;c.fillRect(0,0,390,780)
  txt(c,'Rewrite my life',22,38,23,ink,800,'left')
  txt(c,'Back  ×',326,38,14,red,650,'right')
  txt(c,'You reached “'+ending+'”',22,81,16,red,700,'left')
  txt(c,'Choose a scene again. Endings stay.',22,109,14,'#735e50',500,'left')
  choices.forEach(({view,pick},i)=>{
    const y=136+i*75,selected=focus===i
    round(c,20,y,350,68,11,selected?'#ffdfb0':'#fffcf6',selected?red:'#e4d2c1',selected?1.6:1)
    c.save();round(c,27,y+7,54,54,6);c.clip()
    album.draw(c,view.image,y+7,54,27);c.restore()
    txt(c,'0'+(i+1)+'   '+view.title,93,y+21,13,selected?red:'#715b4b',650,'left')
    txt(c,view.choices[pick][0],93,y+46,14,ink,700,'left',260)
    if(selected)txt(c,'✓',352,y+20,18,red,800)
  })
  const {view,pick}=choices[focus]
  txt(c,view.date+'   /   Last result',23,608,13,red,650,'left')
  txt(c,view.choices[pick][4]||ending,23,636,14,ink,600,'left',343)
  button(c,'Replay act '+(focus+1)+' and choose again',20,676,350,58,red,paper,17)
}
