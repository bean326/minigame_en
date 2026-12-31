import {round,txt,hit,button} from './paint.js'

// 末位用来发现手输错误。六位用于故事选择，七位用于对切条件及成绩。
export function ticketNumber(index,length=6){
  if(![6,7].includes(length)||!Number.isInteger(index)||index<0||index>=10**(length-1))throw new RangeError('Code out of range')
  const digits=String(index).padStart(length-1,'0')
  let sum=0
  for(let i=0;i<digits.length;i++)sum+=Number(digits[i])*(i%2===0?3:7)
  return digits+sum%10
}
export function ticketValue(text){
  if(typeof text!=='string'||!/^\d{6,7}$/.test(text))return -1
  const value=Number(text.slice(0,-1))
  return text===ticketNumber(value,text.length)?value:-1
}

export function numberPad(c,sfx,theme,length=6){
  const {bg,panel,ink,muted,accent,onAccent,stroke,danger}=theme
  let digits='',warning=''
  const keys=['1','2','3','4','5','6','7','8','9','Clear','0','Delete']
  function reset(){digits='';warning=''}
  function draw(title,subtitle){
    c.fillStyle='#060509aa';c.fillRect(0,0,390,780)
    round(c,16,86,358,614,24,bg,stroke)
    txt(c,title,40,131,23,ink,800,'left',230)
    txt(c,'Back ×',345,131,15,muted,600,'right')
    txt(c,subtitle,40,174,14,muted,500,'left',308)
    const pitch=316/length
    for(let i=0;i<length;i++){
      const x=37+i*pitch
      round(c,x+3,200,pitch-6,58,9,panel,digits.length===i?accent:stroke,1.5)
      txt(c,digits[i]??'·',x+pitch/2,229,25,digits[i]?ink:muted,700)
    }
    txt(c,warning||'Recreates this round on this device',195,285,13,warning?danger:muted,500)
    keys.forEach((k,i)=>{
      const x=40+(i%3)*106,y=313+Math.floor(i/3)*68
      round(c,x,y,98,59,11,panel,stroke)
      txt(c,k,x+49,y+30,k.length===1?22:15,k.length===1?ink:muted,600)
    })
    button(c,'Start challenge',40,604,310,59,digits.length===length?accent:panel,digits.length===length?onAccent:muted,17)
  }
  function tap(x,y,back,accept){
    if(hit(x,y,277,101,88,57)){reset();sfx('tap');back();return}
    if(hit(x,y,40,604,310,59)){
      const n=digits.length===length?ticketValue(digits):-1
      if(n>=0&&accept(n)){reset();sfx('good');return}
      warning=digits.length===length?'Check the game and the code':'Enter all '+(length===6?'six':'seven')+' digits'
      sfx('bad');return
    }
    const idx=keys.findIndex((_,i)=>hit(x,y,40+(i%3)*106,313+Math.floor(i/3)*68,98,59))
    if(idx<0)return
    if(warning&&digits.length===length&&keys[idx].length===1)digits=''
    if(idx===9)digits=''
    else if(idx===11)digits=digits.slice(0,-1)
    else if(digits.length<length)digits+=keys[idx]
    warning='';sfx('tick')
  }
  return {draw,tap,reset}
}
