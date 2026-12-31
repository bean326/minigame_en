import {txt,hit} from '../../shared/paint.js'
import {brush} from './art.js'

const pale='#ffefcf', gold='#ffc16e', green='#97e5c2', grey='#aac0be'
const points={
  1:[[178,137],[248,111],[333,149]],
  3:[[177,145],[243,110],[310,104]],
}

export function lightAt(s,x,y){
  if(!s.distress||s.distress.result||s.outcome||s.ending)return
  if(hit(x,y,300,178,78,47))return -1
  const i=points[s.day].findIndex(([px,py])=>Math.hypot(x-px,y-py)<31)
  if(i>=0)return i
}

// 暗号灯比干扰灯多闪两下，小圆点把节奏保留到下一轮，静音时也能判断。
export function drawLights(c,s,elapsed){
  const field=s.distress
  if(!field||s.outcome||field.result==='skip')return
  const {b,l,o}=brush(c)
  const phase=elapsed%2.8
  points[s.day].forEach(([x,y],i)=>{
    const target=field.target===i
    const wrong=field.misses.includes(i)
    const found=target&&field.result==='found'
    if(field.result&&!target)return
    c.save()
    c.translate(x,y)
    if(wrong||found){
      const color=wrong?'#ff997a':green
      o(0,0,13,13,'#0c171eed',color,1.5)
      l(wrong?'M-4 -4L4 4M4 -4L-4 4':'M-6 0L-2 4L6 -5',color,2.5)
    }else{
      const count=target?3:1
      const pulse=Math.min(1,Math.max(0,1-(phase%.48)/.37))*(phase<count*.48?1:0)
      const lit=Math.min(count,1+Math.floor(phase/.48))
      const light=c.createRadialGradient(0,0,1,0,0,28)
      light.addColorStop(0,'rgba(255,253,192,'+(.3+pulse*.66)+')')
      light.addColorStop(1,'rgba(255,183,63,0)')
      o(0,0,28,28,light)
      o(0,0,14+5*pulse,14+5*pulse,'#11202563',gold,1.45)
      o(0,0,4+5*pulse,4+5*pulse,pulse>.35?'#fffed4':gold)
      b(-16,17,32,10,5,'#061516c9')
      for(let n=0;n<3;n++)o(-8+8*n,22,2.5,2.5,n<lit?'#ffda87':'#53625e')
    }
    c.restore()
  })
  b(16,183,358,36,10,'#07191eed',field.result==='found'?green:'#aaa681',1)
  const status=field.result==='found'?'Survivor found! +1 rescue'
    : field.result==='miss'?'Signal lost. Choose your next move.'
    : field.misses.length?'A reflection! Look for three flashes.'
    : 'Tap the triple flash to save one more'
  txt(c,status,field.result?195:31,202,14,field.result==='found'?green:pale,700,field.result?'center':'left')
  if(!field.result){
    b(301,188,66,26,7,'#314044')
    txt(c,'Skip',334,202,13,grey,700)
  }
}
