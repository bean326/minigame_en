import {round,txt,button,hit} from '../../shared/paint.js'
import {reading} from '../../shared/scene.js'
import {cases,rooms} from './anomalies.js'

const night='#081820',ice='#8defdd',white='#f3f7ef',grey='#a1b9c0',gold='#ffd18f',red='#ff8980'
const tile=i=>[20,128+230*i,350,214]
export function createComparison(c,frame,sfx){
  let deck=null,selected=0,pick=null,position=0
  function restart(){
    pick=null;position=Math.random()<.5?0:1
  }
  function open(ids,index){
    deck=ids;selected=index;restart();sfx('camera')
  }
  function draw(t){
    const id=deck[selected],room=Math.floor(id/4),[x,y,r,name,,story]=cases[id]
    const known=pick!==null
    txt(c,'Midnight Mart    /    '+rooms[room],20,34,16,ice,700,'left')
    button(c,'Back',244,13,84,42,'#20383d',white,14)
    txt(c,known?pick===position?'Found  ·  '+name:'Missed  ·  '+name:'Which feed is wrong?',20,87,22,white,800,'left')
    txt(c,(selected+1)+' / '+deck.length,367,89,13,grey,600,'right')
    // 对照画面共用取景、时间和扫描线。异常靠边时避免裁掉目标。
    const left=20,scale=350/390,offset=Math.max(-136,Math.min(0,107-y*scale))
    for(let i=0;i<2;i++){
      const [,top,w,h]=tile(i),isLive=i===position
      c.save();round(c,...tile(i),12);c.clip()
      c.save();c.translate(left,top+offset);c.scale(scale,scale)
      frame(room,isLive?id:-1,t)
      c.restore()
      c.fillStyle='#8eeff909';c.fillRect(left,top+t*44%210,w,6)
      c.fillStyle='#10212924'
      for(let j=0;j<h;j+=3)c.fillRect(left,j+top,w,1)
      if(known&&isLive){
        c.strokeStyle=ice;c.lineWidth=2.3;c.beginPath()
        c.arc(left+x*scale,top+offset+y*scale,Math.min(r,39)*scale,0,2*Math.PI);c.stroke()
      }
      const col=known?(isLive?ice:pick===i?red:grey):gold
      round(c,x<175?298:31,top+12,60,28,6,'#09181bdb',col)
      txt(c,known?isLive?'Altered':'Original':i?'B':'A',x<175?328:61,top+26,13,col,800)
      c.restore()
    }
    if(known)reading(c,story,22,606,346,16,23,white)
    else{
      txt(c,'Tap A or B to find out',195,609,17,gold,700)
      txt(c,'Share a screenshot. Who spots it first?',195,642,14,grey)
    }
    button(c,known?'Retry':'Files',20,681,155,57,'#263d49',white,16)
    button(c,'Next  ›',187,681,183,57,ice,night,16)
  }
  function tap(x,y){
    if(hit(x,y,233,8,99,56)||pick===null&&hit(x,y,20,681,155,57)){
      deck=null;sfx('paper');return
    }
    if(hit(x,y,20,681,155,57)){restart();sfx('rewind');return}
    if(hit(x,y,187,681,183,57)){
      selected=(selected+1)%deck.length;restart();sfx('radio');return
    }
    if(pick!==null)return
    for(let i=0;i<2;i++)if(hit(x,y,...tile(i))){
      pick=i;sfx(pick===position?'perfect':'heartbeat');return
    }
  }
  return {open,draw,tap,close(){deck=null},get active(){return !!deck}}
}
