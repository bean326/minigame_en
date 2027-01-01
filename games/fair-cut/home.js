import {round,txt,hit} from '../../shared/paint.js'
import {path,shine,dot,ink} from './bakery.js'
import {paw,pet,heart} from './kitchen.js'
import {count,totalStages} from './geometry.js'
import {stamps} from './scores.js'
import {labels as L} from './home-labels.js'

const mint='#176b57',cherry='#bd412e',cream='#fff9e5'
const house=[9,9,48,48]
const back=['back',[58,659,274,58]]
const buttons={
  home:[['start',[43,469,304,78]],['levels',[29,566,160,62]],['stats',[201,566,160,62]],
    ...['daily','duel','streak','orders','night'].map((name,i)=>[name,[16+i*72,647,70,93]]),
    ['cat',[35,128,125,109]],['dog',[229,128,128,109]],['cake',[107,258,176,174]]],
  stats:[back],
  pause:[['keep',[46,436,142,57]],['home',[202,436,142,57]]],
  play:[['house',house]]
}

function shade(c,y,h,a,b){
  const g=c.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,a)
  g.addColorStop(1,b)
  return g
}
function houseIcon(c,pressed){
  c.save()
  c.translate(33,pressed?35:33)
  dot(c,0,2,17,'#5831228c')
  dot(c,0,0,17,'#402720a1')
  path(c,'M-10 0 L0 -9 L10 0 M-7 -2 V8 H-2 V2 H2 V8 H7 V-2',null,'#fffbee',2.6)
  c.restore()
}
function icon(c,key,x,y,s=1,color=mint){
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  switch(key){
    case 'levels':
      for(const i of [-1,1])for(const j of [-1,1])round(c,6*i-5,6*j-5,10,10,3,color)
      break
    case 'stats':
      path(c,'M-8 -9 H8 Q8 4 0 5 Q-8 4 -8 -9 M-4 10 H4 M0 5 V10',color,color,2.8)
      path(c,'M-8 -7 H-13 Q-14 1 -5 1 M8 -7 H13 Q14 1 5 1',null,color,2.2)
      shine(c,0,-3,4,cream)
      break
    case 'daily':
      round(c,-14,-11,28,25,5,'#fffced',cherry,2.2)
      round(c,-14,-11,28,8,3,'#f4644e')
      for(const a of [-7,7])round(c,a-1.5,-14,3,7,1.5,ink)
      paw(c,0,5,6,cherry)
      break
    case 'duel':
      for(const i of [-1,1]){
        const hue=i<0?'#ed7441':mint
        dot(c,7*i,9,9,hue,5)
        dot(c,7*i,0,6,'#fff5d9')
        dot(c,7*i,-1,5.5,hue)
      }
      shine(c,0,-10,5,'#e78c20')
      break
    case 'streak':
      path(c,'M3 -17 L-13 3 H-3 L-6 17 L13 -5 H3Z','#ffcf45','#fff5ce',2)
      break
    case 'orders':
      path(c,'M-15 8 H15 M-13 4 Q-12 -9 0 -9 Q12 -9 13 4Z',cream,cream,2)
      dot(c,0,-12,2.5,cream)
      break
    case 'night':
      path(c,'M6 -15 Q-3 6 15 6 Q4 21 -9 10 Q-22 -5 6 -15','#ffdb64')
      shine(c,9,-8,6,cream)
      break
    case 'back':
      path(c,'M-10 0 L0 -9 L10 0 M-7 -2 V8 H-2 V2 H2 V8 H7 V-2',null,color,2.8)
      break
    case 'start':path(c,'M-7 -11 L11 0 L-7 11Z',cream)
      break
  }
  c.restore()
}
function button(c,box,down,style,paint){
  const [x,y,w,h]=box,r=h>66?25:18
  const [border,top,bottom,text]=style==='hot'?['#a43a2d','#ff8b65','#ee493c','#fffbee']:
    style==='green'?['#135842','#2ca988','#138165','#fffdf0']:['#ab6439','#fffcdf','#ffdd9e',ink]
  c.save()
  round(c,x,y+5,w,h,r,border)
  if(down)c.translate(0,3)
  round(c,x,y,w,h,r,shade(c,y,h,top,bottom),border,2.3)
  round(c,x+4,y+4,w-8,h-8,r-3,null,'#fffde587',2)
  round(c,x+r-5,y+7,22,3,1.5,'#ffffff78')
  paint(x+w/2,y+h/2,text)
  c.restore()
}
function paper(c,x,y,w,h){
  round(c,x,y+7,w,h,28,'#73381d38')
  round(c,x,y,w,h,28,shade(c,y,h,'#fffdf4','#fff1cf'),'#915331',2.5)
  c.save()
  c.setLineDash([4,5])
  round(c,x+7,y+7,w-14,h-14,22,null,'#d6a472',1.45)
  c.restore()
}
function title(c,en,t){
  const y=83+1.5*Math.sin(t*2.1)
  txt(c,L.title,195,y+6,en?53:54,ink,1000)
  for(const [k,color,dy] of [[15,'#97452c',5],[13,'#fff9dd',0],[3,'#6d341f',0]]){
    c.strokeStyle=color
    c.lineWidth=k
    c.strokeText(L.title,195,y+dy)
  }
  txt(c,L.title,195,y,en?53:54,shade(c,y-25,47,'#a95628','#632713'),1000)
  for(const i of [-1,1]){
    shine(c,195+135*i,89,14+Math.sin(4*t+i)*3,'#fb8430')
    shine(c,195+151*i,72,7,'#fffdf4')
  }
}
function pets(c,t,react,at){
  const phase=(t+1)%10
  for(const [kind,x,dir] of [['cat',96,1],['dog',294,-1]]){
    const happy=(kind===react||react==='cake')&&t-at<1.2
    const turn=phase-(dir>0?1:6)
    const reach=!happy&&turn>0&&turn<1.9?Math.sin(Math.PI*turn/1.9)**2:0
    const alert=(dir>0?phase>6.8&&phase<8:phase>1.8&&phase<3)
    const bounce=happy?Math.abs(Math.sin((t-at)*8))*8:0
    c.save()
    c.translate(x,195)
    c.rotate(-dir*(.023*Math.sin(t*2)+reach*.1))
    c.translate(-x,-195)
    c.save()
    c.translate(x-dir*44,206)
    c.scale(-dir,1)
    c.rotate(.12*Math.sin(t*(happy?17:5)))
    path(c,'M-12 7 Q28 8 22 -18 Q21 -24 17 -33',null,ink,15)
    path(c,'M-12 7 Q28 8 22 -18 Q21 -24 17 -33',null,dir>0?'#f5a54d':'#bf835c',10)
    path(c,'M21 -22 L17 -33',null,'#fff4d6',10)
    c.restore()
    c.translate(reach*9*dir,-bounce)
    pet(c,kind,x,t,happy?1:0,dir*(alert?1:Math.sin(t*1.8)*.35+.53),1.22,alert)
    if(alert){
      txt(c,'!',x+dir*54,140,24,'#b0482b',900)
      shine(c,x+dir*41,132,6,'#ff9b25')
    }
    if(reach>.02){
      const hx=x+dir*28,cy=220
      const px=hx+dir*reach*42,py=cy+reach*35
      path(c,'M'+hx+' '+cy+' Q'+hx+' '+py+' '+px+' '+py,null,ink,22)
      path(c,'M'+hx+' '+cy+' Q'+hx+' '+py+' '+px+' '+py,null,dir>0?'#ffb65a':'#f4be92',16)
      dot(c,px,py,15,ink,12)
      dot(c,px,py,12,'#fff1d4',9)
      paw(c,px,py,8,'#f19478')
    }
    c.restore()
    if(happy){
      const f=(t-at)/1.2
      heart(c,x-dir*(47+f*10),163-42*f,11*Math.sin(Math.PI*f),'#f75851')
    }
  }
}

function chapterName(book,en){
  const n=book.resume
  if(n>=count)return L.special+' '+(n+1-count)
  return en?L.chapter+' '+(n+1):L.chapter+' '+(n+1)+' '+L.level
}

function cardHeader(c,screen){
  paper(c,20,163,350,584)
  for(const x of [62,328]){
    dot(c,x,184,8,ink)
    round(c,x-5,147,10,40,5,'#f7b855','#87532d',2)
    round(c,x-3,150,3,32,2,'#fff7ba')
  }
  txt(c,L[screen],195,202,26,ink,900)
  paw(c,99,203,9,'#d98442')
  paw(c,291,203,9,'#d98442')
}
function stats(c,book){
  const passed=book.best.filter(n=>n!=null)
  const paws=passed.reduce((n,s)=>n+stamps(s),0)
  for(const [i,label,value,total,color] of [[0,L.cleared,passed.length,totalStages,mint],[1,L.paws,paws,3*totalStages,cherry]]){
    const x=117+i*156
    round(c,x-71,235,142,105,18,i?'#ffe3c2':'#d9f1df')
    txt(c,label,x,257,16,color,800,'center',122)
    txt(c,value+' / '+total,x,289,23,color,900)
    round(c,x-54,312,108,8,4,'#703c231f')
    if(value)round(c,x-54,312,108*value/total,8,4,color)
  }
  const withUnit=(v,unit)=>v+(unit?' '+(v===1?unit.replace(/s$/,''):unit):'')
  const rows=[
    [L.best,passed.length?Math.min(...passed).toFixed(2)+'%':'—'],
    [L.perfect,withUnit(book.perfect,L.times)],
    [L.record,withUnit(book.streak,L.plate)],
    [L.chain,withUnit(book.today(new Date()).chain,L.day)],
    [L.tables,book.night.filter(Boolean).length+' / 12'],
    [L.orderRecord,book.orders?withUnit(book.orders.cuts,L.cuts):'—']
  ]
  rows.forEach(([key,value],i)=>{
    const y=374+45*i
    if(i)round(c,53,y-23,284,1,.5,'#dbc197')
    paw(c,61,y,7,i%2?'#db8547':'#339780')
    txt(c,key,80,y,16,ink,700,'left',162)
    txt(c,value,334,y,17,mint,900,'right',90)
  })
}

export function createHome({ctx:c,english=false,sfx,getBook,onAction}){
  let screen='home',pressed=null,down=null,t=0,react=null,at=-5
  function open(name){
    screen=name
    down=pressed=react=null
  }
  function pointer(type,x,y){
    if(type==='cancel'){
      const consumed=!!down||!!screen
      pressed=down=null
      return consumed
    }
    if(type==='down'){
      const item=buttons[screen||'play'].find(([,box])=>hit(x,y,...box))
      if(!screen&&!item)return false
      down={x,y,box:item?.[1]}
      pressed=item?.[0]
      return true
    }
    if(!down)return !!screen
    if(!down.box||!hit(x,y,...down.box)||Math.hypot(x-down.x,y-down.y)>17)pressed=null
    if(type!=='up')return true
    const key=pressed
    pressed=down=null
    if(!key)return true
    if(['cat','dog','cake'].includes(key)){
      if(t-at>.32)sfx(key==='cake'?'tick':key+'-ask',.8)
      at=t
      react=key
      return true
    }
    sfx('tap')
    if(key==='house')open('pause')
    else if(key==='keep')open(null)
    else if(key==='stats')open(key)
    else if(key==='back')open('home')
    else {open(null);onAction(key)}
    return true
  }
  function draw(time,drawCake){
    t=time
    const book=getBook()
    title(c,english,t)
    if(screen==='home'){
      c.save()
      c.translate(195,344)
      c.rotate(.095*t)
      const size=.70+(react==='cake'?.025*Math.max(0,1-(t-at)*2)*Math.sin((t-at)*13):0)
      c.scale(size,size)
      drawCake()
      c.restore()
      for(const side of [-1,1]){
        const y=324+side*36+5*Math.sin(3*t)
        shine(c,195+side*136,y,13,'#ff9126')
        shine(c,195+side*152,y-21,8,'#fffcef')
        shine(c,195+side*126,y+24,6,'#fffef0')
      }
      pets(c,t,react,at)
      heart(c,195,182+Math.sin(t*3)*3,13,'#e85248')
      shine(c,174,169,6,'#fff')
      shine(c,214,184,5,'#fff')
      for(const [key,box] of buttons.home.slice(0,3)){
        const main=key==='start'
        button(c,box,pressed===key,main?'hot':'light',(x,y,color)=>{
          const resume=main&&book.started
          if(main){
            icon(c,'start',x-(resume?77:45),y,1.12)
            txt(c,resume?L.resume:L.start,x+10,y-(resume?10:0),28,color,900,'center',135)
            if(resume)txt(c,chapterName(book,english),x+10,y+18,15,'#fff4d3',800)
          }else{
            icon(c,key,x-(key==='stats'?49:39),y,1,key==='stats'?cherry:mint)
            txt(c,L[key],x+17,y,20,color,900,'center',94)
          }
        })
      }
      paper(c,10,645,370,106)
      for(const [key,[x,y,w]] of buttons.home.slice(3,8)){
        const cx=x+w/2,cy=y+(pressed===key?40:36)
        const color={daily:'#ffdac5',duel:'#c1ecdb',streak:'#d85a35',orders:'#13846a',night:'#714771'}[key]
        dot(c,cx,cy+2,22,'#6934244d')
        dot(c,cx,cy,22,color)
        icon(c,key,cx,cy,.96)
        txt(c,L[key],cx,cy+39,15,ink,800,'center',65)
      }
    }else{
      cardHeader(c,screen)
      stats(c,book)
      button(c,back[1],pressed==='back','green',(x,y,color)=>{
        icon(c,'back',x-52,y,1,color)
        txt(c,L.back,x+15,y,21,color,900,'center',105)
      })
    }
  }
  function overlay(){
    if(screen===null)houseIcon(c,pressed==='house')
    if(screen!=='pause')return
    c.fillStyle='#3819099c'
    c.fillRect(0,0,390,780)
    paper(c,24,262,342,269)
    txt(c,L.pause,195,315,24,ink,900)
    txt(c,L.saved,195,368,17,mint,800)
    txt(c,L.lost,195,397,15,ink,600,'center',295)
    for(const [key,box] of buttons.pause){
      button(c,box,pressed===key,key==='keep'?'green':'light',(x,y,color)=>{
        txt(c,key==='keep'?L.keep:L.back,x,y,19,color,900,'center',122)
      })
    }
  }
  return {get screen(){return screen},open,pointer,draw,overlay}
}
