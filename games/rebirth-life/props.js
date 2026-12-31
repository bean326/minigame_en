import {round,txt,hit} from '../../shared/paint.js'

const ink='#3a2b21',paper='#f7e8c8',gold='#ffdf99'
const clamp=x=>Math.max(0,Math.min(1,x))
function inkLine(c,pts,w,col){
  c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round'
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
}
function disc(c,x,y,r,fill,stroke){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=1.6;c.strokeStyle=stroke;c.stroke()}
}
function label(c,str,x=195,y=300){
  const w=Math.min(350,str.length*7.6+29)
  round(c,x-w/2,y-16,w,32,16,'#151413df','#f9d7999c')
  txt(c,str,x,y,14,gold,650)
}
function ring(c,x,y,t){
  const k=t*.92%1
  c.save();c.globalAlpha=1-.9*k;disc(c,x,y,17+13*k,null,'#fff0b3');c.restore()
}
const clues={
  keys:[124,270,188,62],design:[61,219,270,104],storm:[36,202,299,131]
}
const shortcuts={
  lens:[234,228,1,'Swipe lens up for negatives'],
  father:[213,250,1,'Turn right to teach Dad the timer'],
  parcel:[221,282,0,'Swipe plane up to teach the street'],
  board:[179,221,2,'Push the file up for a team vote'],
  sister:[231,272,0,'Swipe brush across to paint'],
  album:[195,210,0,'Hold to frame, release to shoot']
}
function progress(id,stroke){
  if(!stroke)return 0
  const pts=stroke.points,[x,y]=pts[0],[u,v]=pts[pts.length-1]
  if(clues[id]&&!hit(x,y,...clues[id]))return 0
  if(id==='keys')return clamp((y-v)/124)
  if(id==='design'||id==='storm')return clamp(Math.abs(u-x)/157)
  if(!shortcuts[id])return 0
  const [a,b]=shortcuts[id]
  if(Math.hypot(x-a,y-b)>65)return 0
  if(id==='album')return Math.hypot(u-a,v-b)<=75?1:0
  if(id==='sister')return clamp(Math.abs(x-u)/125)
  return clamp((id==='father'?u-x:y-v)/88)
}
export function propAction(life,stroke){
  const id=life.id,[x,y]=stroke.points[0]
  const d=progress(id,stroke)
  if(clues[id]&&!life.detail&&hit(x,y,...clues[id])){
    const tap=stroke.points.every(([a,b])=>Math.hypot(a-x,b-y)<17)
    return d>.67||tap?'discover':'hint'
  }
  if(shortcuts[id]&&d>.74)return shortcuts[id][2]
  return null
}
function signature(c,t,p,complete){
  c.save();c.translate(195,263);c.rotate(-.035)
  c.shadowColor='#291206ab';c.shadowBlur=14;c.shadowOffsetY=5
  round(c,-126,-35,252,70,2,paper);c.shadowColor='transparent'
  txt(c,'Prototype',-107,-19,12,ink,600,'left')
  txt(c,'Mia  ×',-99,8,20,'#3c4b62',700,'left')
  inkLine(c,[[-15,21],[98,21]],1,'#9e8568')
  const strokes=[[-10,5],[9,-12],[1,14],[-5,12],[21,1],[42,-8],[26,16],[50,0],[51,9],[72,-3],[65,12],[90,8]]
  const n=Math.floor(p*(strokes.length-1))
  inkLine(c,strokes.slice(0,n+1),2.4,'#23466a')
  if(complete){
    c.translate(94,1);c.rotate(.11);round(c,-18,-18,36,36,2,null,'#b54124',2)
    txt(c,'Co-sign',0,0,14,'#ae351e',800)
  }else{
    const [x,y]=strokes[n]
    c.translate(x,y+Math.sin(t*3)*1.8);c.rotate(.69)
    round(c,-5,-61,10,51,3,'#182a37','#d9ae6b');round(c,-5,-26,10,4,1,'#dba956')
    inkLine(c,[[-3,-10],[0,-1],[3,-10]],3,'#bb893e')
  }
  c.restore()
  label(c,complete?'Joint draft  ·  Saved':'Swipe to sign with Mia',195,319)
}
function key(c,t,p,complete){
  if(complete){
    c.save();c.translate(198,238+16*(1-p));c.rotate(-.066)
    round(c,-110,-50,220,97,3,'#75462b','#d0aa73');round(c,-100,-46,205,88,2,'#edd9aa')
    for(let i=0;i<4;i++)inkLine(c,[[-88,-4+i*12],[93,-4+i*12]],.7,'#74543673')
    txt(c,'Repair log',0,-22,19,ink,720);txt(c,'Chen   ·   Third door',0,17,15,ink,620)
    c.restore();label(c,'Repair shop found',195,308);return
  }
  const y=304-120*p
  ring(c,197,y,t)
  if(p>0){
    c.save();c.translate(197,y);c.rotate(.33-p*.7)
    disc(c,0,0,15,'#684121','#fac47a');disc(c,0,0,8,'#1c1715')
    round(c,13,-4,81,8,2,'#a56c36','#f5c782');round(c,72,3,14,10,1,'#d09451')
    c.restore()
  }
  label(c,'Lift the key to open the drawer',195,225-p*76)
}
function tarpaulin(c,t,p,complete,left){
  c.save();c.translate(left?322:37,226);if(left)c.scale(-1,1)
  c.transform(1,-.035,.21,1,0,0)
  const width=25+246*p
  c.beginPath();c.moveTo(0,4)
  for(let x=0;x<=width;x+=4)c.lineTo(x,4+Math.sin(x*.052+t*2)*2)
  c.lineTo(width+7,63);c.lineTo(6,65);c.closePath()
  const gr=c.createLinearGradient(0,0,0,69)
  gr.addColorStop(0,'#63878c');gr.addColorStop(.5,'#315260');gr.addColorStop(.72,'#678385');gr.addColorStop(1,'#263e4d')
  c.fillStyle=gr;c.fill()
  for(let k=6;k<width-8;k+=23)inkLine(c,[[k,7],[k+2,59]],1,'#b7e2da40')
  round(c,width-9,-1,18,71,7,'#355963','#9cbbb0')
  for(let k=0;k<9;k++)if(k*28<width)disc(c,7+k*28,16+(k*7+t*17)%36,2,'#cdf7ffac')
  c.restore()
  if(!complete)ring(c,left?315-width:44+width,257,t)
  else{
    c.save();c.translate(107,250+16*p);c.rotate(-.11)
    round(c,0,0,164,44,2,'#351e19','#db965f')
    for(let i=0;i<20;i++)for(const y of [3,37])round(c,i*8+3,y,5,3,1,'#e6cfa7')
    for(let i=0;i<3;i++){
      const u=4+53*i
      round(c,u,9,49,25,1,'#ae6d43')
      for(let j=0;j<8;j++)round(c,u+3+5.5*j,34-(8+j*i*7%16),5,8+j*i*7%16,1,'#60463d')
    }
    c.restore()
  }
  label(c,complete?'Another roll hidden inside':'Pull the tarp over the album',195,190)
}
export function drawProps(c,life,stroke,t,delay){
  const id=life.id
  const p=life.detail?clamp(.73+delay*1.3):progress(id,stroke)
  if(id==='design')signature(c,t,p,life.detail)
  if(id==='keys')key(c,t,p,life.detail)
  if(id==='storm')tarpaulin(c,t,p,life.detail,!life.detail&&stroke?.points[0][0]>195)
  if(!shortcuts[id])return
  const [x,y,,hint]=shortcuts[id]
  c.save()
  if(id==='album'){
    const w=112-20*p,h=75-14*p
    for(const a of [-1,1])for(const b of [-1,1]){
      inkLine(c,[[x+a*(w-21),y+b*h],[x+a*w,y+b*h],[x+a*w,y+b*(h-21)]],3,p?gold:'#fbf3dd')
    }
    disc(c,x,y,21,null,p?gold:paper);disc(c,x,y,14,p?gold:'#fbf1e38c')
  }else if(id==='father'||id==='lens'){
    c.translate(x,y)
    c.rotate((id==='father'?1:-1)*p*2)
    for(let i=0;i<24;i++){
      c.rotate(Math.PI/12);inkLine(c,[[0,-38],[0,i%3?-42:-46]],2,i%3?'#fff1be99':gold)
    }
  }else if(id==='sister'){
    if(!p){
      ring(c,x,y,t)
      for(const s of [-1,1])inkLine(c,[[x+6*s,y-6],[x+12*s,y],[x+6*s,y+6]],2.4,paper)
    }else{
      const [a,b]=stroke.points[0],[u,v]=stroke.points[stroke.points.length-1]
      for(let k=-6;k<=6;k++)inkLine(c,[[a,b+k*2],[u,v+k*2+Math.sin(k)*3]],3,k<0?'#ffdaa4e6':'#81cadbe6')
    }
  }else{
    const yy=y-74*p
    ring(c,x,yy,t)
    inkLine(c,[[x-8,yy+3],[x,yy-6],[x+8,yy+3]],2.8,paper)
  }
  c.restore()
  label(c,id==='board'&&life.flags.includes('proof')?'Push up to reveal the draft':hint,195,id==='parcel'?207:316)
}
