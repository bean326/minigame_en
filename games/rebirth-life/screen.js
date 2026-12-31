import {round,txt} from '../../shared/paint.js'
import {fade} from '../../shared/scene.js'
import {handset} from './incoming.js'

export const night='#101418',ivory='#fff6e1',gold='#f5d598'
const cap=n=>Math.max(0,Math.min(1,n))
export function heading(c){
  fade(c,0,96,[[0,'#090d11e6'],[.51,'#070e1266'],[1,'#070d1100']])
  c.save()
  c.shadowColor='#100b08';c.shadowBlur=4
  txt(c,'Second Chance',19,32,22,ivory,800,'left')
  c.restore()
  round(c,238,16,94,34,16,'#13191abc','#ffecd766')
  txt(c,'Stories  ▾',285,33,14,ivory,650)
}

export function caption(c,text,y){
  const w=Math.min(358,text.length*7+28)
  round(c,(390-w)/2,y-14,w,27,11,'#100f0dd9')
  txt(c,text,195,y,12.5,'#fff8eb',550,'center',w-14)
}
export function voiceButton(c,audio,active,t,y){
  round(c,279,y-16,91,32,16,'#18252bdd','#fff6')
  for(let i=0;i<4;i++){
    const h=active?9+6*Math.sin(i*4+t*13):[6,12,8,4][i]
    round(c,292+i*4,y-h/2,2.4,h,1,gold)
  }
  txt(c,audio?.muted?'Muted':!audio?.voiceEnabled?'Voice off':active?'Playing':'Listen',336,y,12,ivory,600)
}
export function printTitle(c,title,y,room=352){
  c.save()
  c.textBaseline='middle';c.textAlign='left';c.fillStyle=ivory
  c.font='bold 25px Georgia,serif'
  c.shadowBlur=5;c.shadowColor='#100c09'
  c.fillText(title,21,y,room)
  c.restore()
}

export function border(c,age,reverse){
  if(age>.31)return
  c.save()
  const x=1-cap(age/.31)
  c.globalAlpha=x*.86
  c.fillStyle=reverse?'#ffdfa7':'#081115'
  c.fillRect(0,0,390,390)
  if(reverse){
    c.fillStyle='#22171796'
    for(let y=0;y<390;y+=7)c.fillRect(0,y,390,2)
  }
  c.restore()
}

export function response(c,i,label,initial,hot,same,hidden,age){
  const y=554+i*57,entry=1-cap((age-i*.035)/.31)
  const col=initial?['#91e2bd','#ffa392','#f4cf88'][i]:gold
  c.save();c.translate(0,entry*entry*8)
  const surface=c.createLinearGradient(20,y,370,y+48)
  surface.addColorStop(0,hot?'#61492f':same?'#604733':'#273136')
  surface.addColorStop(1,hot?'#3f3526':'#171e23')
  round(c,20,y,350,48,12,surface,hot||same?gold:hidden?'#444b4f':'#ffffff36')
  c.save();c.translate(45,y+24);c.lineWidth=1.6;c.lineCap='round';c.lineJoin='round'
  c.strokeStyle=col
  if(initial&&i<2)handset(c,0,0,i===1,col,.84)
  else if(initial){
    c.stroke(new Path2D('M-8 8 L-6 2 L5 -9 L9 -5 L-2 6 Z M3 -7 L7 -3 M-6 2 L-2 6 M0 8 H9'))
  }else if(hidden)c.stroke(new Path2D('M-6 -1 H6 V8 H-6 Z M-4 -1 V-5 A4 4 0 0 1 4 -5 V-1 M0 2 V4'))
  else{
    const count=3+i
    c.rotate(-Math.PI*.5)
    c.beginPath()
    for(let j=0;j<count;j++){
      const a=j*2*Math.PI/count
      if(j)c.lineTo(Math.cos(a)*8,Math.sin(a)*8)
      else c.moveTo(8,0)
    }
    c.closePath();c.stroke()
  }
  c.restore()
  c.textBaseline='middle';c.textAlign='left';c.fillStyle=hidden?'#bcb8ae':ivory
  c.font='600 15.5px Arial,sans-serif'
  c.fillText(label,68,y+24,same?234:266)
  if(same)txt(c,'Last',323,y+24,12,gold,600)
  txt(c,'›',349,y+23,21,hot?gold:'#d6c9b4',500)
  c.restore()
}

export function filmCaption(c,title,words,age,duration){
  fade(c,0,171,[[0,night],[.51,night],[1,'#10141800']])
  fade(c,447,136,[[0,'#10141800'],[.96,night],[1,night]])
  c.save()
  c.globalAlpha=.3+.7*cap(age*3.7)
  txt(c,title,195,558,14,gold,600)
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=ivory
  c.font='bold 23px Georgia,serif'
  c.fillText(words,195,609+7*(1-cap(age*3)),340)
  c.restore()
  round(c,85,675,220,2,1,'#e8d1a64a')
  round(c,85,675,220*cap(age/duration),2,1,gold)
  txt(c,'Tap to skip  ›',195,726,14,'#bfbdaf',550)
}
export function conclusion(c,life,choices,canUndo,finalNew,progress,stars){
  const y=stars?569:552
  round(c,20,y,350,631-y,12,'#20272a','#c7ab7755')
  txt(c,'Your '+choices.length+' choices    /    '+(canUndo?'Undo the last step  ↶':'Last step'),195,y+(stars?17:22),13,canUndo?gold:'#ccbfac',600)
  txt(c,life.last,195,stars?611:604,16,ivory,700)
  round(c,20,656,195,54,14,'#ebca92')
  txt(c,'Rewrite a scene  ›',117,683,16,'#262117',800)
  round(c,225,656,145,54,14,'#26343a','#526164')
  txt(c,'Restart',298,683,16,ivory,650)
  txt(c,(finalNew?'New ending  ·  ':'')+'Found '+progress+' endings',195,747,13,gold,550)
}
