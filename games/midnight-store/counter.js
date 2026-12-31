import {round,txt,button} from '../../shared/paint.js'

const ice='#8defdd',white='#f3f7ef',night='#09171e',grey='#a1b9c0',gold='#ffd18f',red='#ff8980'
const labels={open:'Open',lock:'Lock',reply:'Answer',silence:'Silence'}

export function can(c,g,t){
  c.save()
  c.translate(311,280+Math.sin(t*1.7)*2);c.rotate(.086)
  c.shadowColor='#020709aa';c.shadowBlur=11;c.shadowOffsetY=4
  round(c,-39,-62,78,133,14,g.tint)
  c.shadowBlur=0;c.shadowOffsetY=0
  const steel=c.createLinearGradient(-38,0,38,0)
  for(const [n,k] of [[0,'#637075'],[.23,'#f8fffa'],[.65,'#c2d1cd'],[1,'#52616c']])steel.addColorStop(n,k)
  for(const y of [-62,65])round(c,-34,y,68,7,3.5,steel)
  c.fillStyle=steel;c.beginPath();c.ellipse(0,-62,34,5,0,0,7);c.fill()
  round(c,-5,-65,13,5,2,'#3c5051')
  c.fillStyle=g.ink;c.beginPath();c.arc(0,-21,21,0,7);c.fill()
  c.fillStyle=g.tint;c.beginPath();c.arc(7,-26,17,0,7);c.fill()
  txt(c,'✦',8,-24,16,g.ink,800)
  round(c,-37,6,74,26,2,'#fff4db')
  txt(c,g.label,0,19,14,g.ink,850,'center',68)
  txt(c,'330 mL',0,46,10,g.ink,700)
  const light=c.createLinearGradient(-39,0,39,0)
  for(const [n,k] of [[0,'#1b17295c'],[.15,'#ffffff2a'],[.24,'#ffffff66'],[.38,'#ffffff00'],[.8,'#30101312'],[1,'#15093367']])light.addColorStop(n,k)
  round(c,-39,-58,78,124,10,light)
  c.restore()
}

export function scanner(c,t,progress){
  round(c,20,632,350,75,13,'#123338',ice,1.5)
  txt(c,'Swipe code',71,659,16,ice,750)
  txt(c,'or tap',71,683,12,white,550)
  round(c,121,641,239,57,6,'#fff0d7')
  c.fillStyle='#152228'
  for(let i=0,x=130;x<350;i++){
    const w=1+((i*i+5*i+3)%7)%4
    c.fillRect(x,647,w,44);x+=w+1+(i%3)
  }
  const k=progress??(.5-.5*Math.cos(t*2.5)),x=127+k*226
  if(progress!==null){c.fillStyle='#4efba390';c.fillRect(127,645,226*k,49)}
  c.save()
  c.shadowColor='#ff1a36';c.shadowBlur=7
  round(c,x-2,638,4,63,2,'#ff4250')
  round(c,x-.5,639,1,61,1,'#ffd8b9')
  c.restore()
}

export function receipt(c,goods){
  round(c,20,450,350,62,5,'#f9efd9')
  txt(c,'Can label',109,466,12,'#735c42',600)
  txt(c,'Scan result',281,466,12,'#735c42',600)
  for(let i=0;i<6;i++){c.fillStyle='#b2987d';c.fillRect(195,459+8*i,1,4)}
  txt(c,goods.label,109,490,18,'#31231b',800,'center',144)
  txt(c,goods.scan,281,490,18,'#31231b',800,'center',144)
}

function evidence(v,n){
  if(v.rule===0)return (v.goods?'Names match, but ':'')+['Nobody on camera','Faces don\'t match','Camera a minute behind'][n]
  if(v.goods)return 'Label '+v.goods.label+'  /  Scan '+v.goods.scan
  if(v.slip)return 'Stub '+v.slip.code+'  /  Code '+v.slip.reply
  if(v.rule===1)return ['Red coat after 02:00','Balloon before 03:00','Looking for a lost bear'][n]
  if(v.rule===2)return n===1?'Asked for your name':'Asked for the date'
  if(v.rule===3)return n===1?'Guard with keys':'Fake replacement'
  return 'No rules broken'
}
export function review(c,shift){
  c.fillStyle='#081820';c.fillRect(0,0,390,780)
  txt(c,'Night '+(shift.night+1)+'   /  Review',21,40,19,white,750,'left')
  txt(c,'Correct '+shift.perfect+'    ·   Found '+shift.inspected+' prints',22,82,14,gold,600,'left')
  for(let i=0;i<=shift.index;i++){
    const v=shift.visits[i],{action,ok}=v.decision,y=106+i*80
    const color=ok?ice:red
    round(c,20,y,350,73,10,ok?'#112932':'#38232c')
    txt(c,v.time,33,y+22,13,grey,600,'left')
    txt(c,v.name,86,y+22,16,white,700,'left',116)
    txt(c,ok?(v.revised?'Corrected':'✓  '+labels[action]):labels[action]+'  →  Should '+labels[v.expected],358,y+22,14,color,700,'right',144)
    txt(c,evidence(v,shift.night),33,y+51,14,ok?grey:'#ffcbc4',500,'left',324)
  }
  button(c,'Shift log',20,688,350,58,ice,night)
}
