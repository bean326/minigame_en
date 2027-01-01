import {compact,hit,round,txt} from '../../shared/paint.js'
import {tau} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'
import {mixture,ingredients,polar} from './mixture.js'
import {paintVessel,sample} from './vessel.js'
import {duration,formulas,motions,paintReaction} from './reactions.js'

const paper='#fff9e9',ink='#30234b'
const peaks=[0.42,0.26,0.46,0.31,0.64,0.41,0.50,0.61,0.37,0.54,0.36,0.62,0.42,0.29,0.38,0.48]

function stamp(c,revealed) {
  c.save()
  c.translate(314,119);c.rotate(0.21)
  const color='#a74e26'
  oval(c,0,0,30,30,'#ffe39b')
  for(let i=0;i<22;i++){
    const a=i*tau/22
    oval(c,30*Math.cos(a),30*Math.sin(a),4,4,'#ffe39b')
  }
  glaze(c,0,0,27.5,0,tau,1.2,color)
  glaze(c,0,0,25.3,0,tau,0.8,color)
  txt(c,revealed?'Recipe':'Riddle',0,0,15,color,900,'center',51)
  for(const k of [-1,1]){
    star(c,0,16*k,4,color)
    stroke(c,[-12,16*k,-6,16*k],1.2,color)
    stroke(c,[6,16*k,12,16*k],1.2,color)
  }
  c.restore()
}

function signature(c) {
  c.save();c.translate(51,102);c.rotate(-0.25)
  c.beginPath()
  c.moveTo(-4,-9);c.lineTo(-4,-2);c.lineTo(-9,7)
  c.quadraticCurveTo(-10,11,-5,11);c.lineTo(5,11)
  c.quadraticCurveTo(10,11,9,7);c.lineTo(4,-2);c.lineTo(4,-9)
  c.lineWidth=1.8;c.strokeStyle=paper;c.stroke()
  stroke(c,[-6,-9,6,-9],2,paper)
  stroke(c,[-4,6,0,5,5,7,-4,7],3,'#ffda6d')
  c.restore()
  txt(c,'Pop Lab',70,103,15,paper,800,'left')
}

function gesture(c,id,x,y) {
  c.save()
  c.translate(x,y)
  const color='#fffbe7'
  if(id===0){
    stroke(c,[0,10,0,-10],3,color)
    stroke(c,[-6,-4,0,-10,6,-4],3,color)
  }else if(id===1||id===3){
    oval(c,0,0,4,4,color)
    glaze(c,0,0,8,0,tau,1.8,color)
    if(id===3)glaze(c,0,0,12,-Math.PI/2,Math.PI*0.91,2,'#ffdc86')
  }else if(id===2){
    glaze(c,0,0,9,-1.3,3.8,2.6,color)
    stroke(c,[-9,-1,-7,-7,-1,-5],2.5,color)
  }else{
    stroke(c,[-10,0,10,0],2.8,color)
    stroke(c,[-5,-5,-10,0,-5,5],2.5,color)
    stroke(c,[5,-5,10,0,5,5],2.5,color)
  }
  c.restore()
}

function mystery(c,x,y,r,accent) {
  c.save()
  c.translate(x,y)
  c.scale(r/20,r/20)
  oval(c,0,1,19,19,gradient(c.createRadialGradient(-7,-10,0,0,0,20),'#eff1ff','#af94ef',accent))
  oval(c,-8,-10,5,2.5,'#fff9',-0.59)
  glaze(c,0,1,16,0.7,2.4,1.2,'#fff9')
  txt(c,'?',0,1,23,'#fff',900)
  c.restore()
}

function recipe(c,m,f,answer,accent) {
  const ids=m.active,total=m.portions.reduce((a,b)=>a+b,0)
  const dense=ids.length>3
  const cap=answer?'My recipe':'Clues'
  const summary=ids.length+' types · '+total+' scoops'
  txt(c,compact(c)?summary:cap+'  ·  '+summary,195,514,17,ink,800,'center',compact(c)?207:360)
  for(const k of [-1,1]){
    star(c,195+k*111,514,6,'#d99a44')
    stroke(c,[195+k*121,514,195+k*141,514],1.2,'#cead7b')
  }
  ids.forEach((id,i)=>{
    const amt=m.portions[id],p=ingredients[id]
    if(dense){
      const n=Math.ceil(ids.length/2)
      const j=i<n?i:i-n,width=n===3?105:135
      const x=195+(j-((i<n?n:ids.length-n)-1)/2)*width
      const y=i<n?552:600
      round(c,x-49,y-20,98,41,15,answer?p.light:'#f3eafb')
      if(answer)sample(c,id,x-31,y,14)
      else mystery(c,x-31,y,14,accent)
      txt(c,answer?p.name+'×'+amt:'× '+amt,x+13,y+1,answer&&id===5?12:14,answer?p.ink:ink,800,'center',64)
    }else{
      const x=195+(i-(ids.length-1)/2)*(ids.length===2?137:105)
      if(i!==0)txt(c,'+',x-(ids.length===2?68.5:52.5),566,18,'#b99264',800)
      oval(c,x,562,30,30,answer?p.light:'#efe5ff')
      if(answer)sample(c,id,x,561,24)
      else mystery(c,x,561,24,accent)
      txt(c,answer?p.name+' × '+amt:amt+(amt===1?' scoop':' scoops'),x,610,16,answer?p.ink:ink,800,'center',ids.length===2?130:99)
    }
  })
  round(c,70,635,250,42,21,accent)
  gesture(c,f.motion,103,656)
  txt(c,'Move ·  '+motions[f.motion],211,656,16,'#fff',800)
}

function artwork(c,m,q,f,answer,age) {
  const a=ingredients[f.ids[0]],b=ingredients[f.ids[1]]
  const accent=f.id===15?'#6b399e':a.ink
  c.save()
  // 中间整幅画为 360 × 640。按钮与静音区均留在画外，可单独截成 9:16。
  round(c,15,61,360,640,0,gradient(c.createLinearGradient(15,61,375,547),ink,accent,b.deep))
  c.clip()
  oval(c,194,320,282,282,gradient(c.createRadialGradient(194,320,35,194,320,282),a.base,b.base+'86','#ffffff00'))
  for(let i=0;i<70;i++){
    const x=23+(i*73)%344,y=77+(i*157)%398
    if(y<172&&x<306)continue
    if(i%7===0)star(c,x,y,4+i%6,i%2?'#ffe098':'#fff')
    else oval(c,x,y,1.35,1.35,'#fff8')
  }
  c.save();c.translate(195,337);c.rotate(-0.44)
  c.beginPath();c.ellipse(0,0,218,90,0,0,tau)
  c.lineWidth=1.4;c.strokeStyle='#ffedbc9e';c.stroke()
  c.restore()
  round(c,25,71,340,620,20,null,'#fff8c285',1.3)
  signature(c)
  stamp(c,answer)
  const title=answer?f.name:'What\'s in the mix?'
  const titleWidth=compact(c)?236:300
  txt(c,title,43,151,answer?38:31,'#2309346b',900,'left',titleWidth)
  txt(c,title,42,148,answer?38:31,paper,900,'left',titleWidth)
  c.fillStyle=paper;c.fillRect(15,453,360,248)
  for(let x=15;x<=375;x+=24)oval(c,x,453,12,12,paper)
  stroke(c,[26,457,26,690,364,690,364,457],1.2,'#e3bf94')
  c.save();c.translate(195,335);c.scale(0.95,0.95)
  paintVessel(c,m)
  c.beginPath();c.arc(0,0,149,0,tau);c.clip()
  paintReaction(c,q,age)
  c.restore()
  for(const [x,y,r] of [[53,240,12],[325,423,13],[47,409,6],[346,292,7]])star(c,x,y,r,'#fffada')
  recipe(c,m,f,answer,accent)
  c.restore()
}

function button(c,x,y,w,h,label,fill,color,size=16){
  round(c,x,y,w,h,h/2,fill)
  txt(c,label,x+w/2,y+h/2,size,color,800,'center',w-10)
}

export function postcard(record,sfx) {
  const m=mixture(record.amounts)
  m.twist=record.twist
  for(const p of m.points)Object.assign(p,polar(m,p.r,p.a))
  const f=formulas[record.id],peak=duration*peaks[record.id]
  let answer=false,playing=false,age=peak
  function pointer(type,x,y) {
    if(type!=='down')return
    if(hit(x,y,8,5,89,50)){sfx('tap');return 'back'}
    if(hit(x,y,13,707,155,65)){
      if(answer)answer=false
      else if(!playing&&age===peak){playing=true;age=0}
      else {playing=false;age=peak}
      sfx('tap')
    }else if(hit(x,y,176,707,203,65)){
      if(answer)return 'remix'
      answer=true
      sfx('good')
    }else if(hit(x,y,15,61,360,640)||hit(x,y,98,5,231,50)){
      playing=!playing
      if(playing&&age===peak)age=0
      sfx('tick')
    }
  }
  function draw(c,dt) {
    if(playing)age=(age+dt*0.61)%duration
    c.fillStyle=gradient(c.createLinearGradient(0,0,330,780),'#eadfff','#faebff','#dee7ff')
    c.fillRect(0,0,390,780)
    button(c,15,10,77,40,'‹ Back','#fff',ink)
    const action=playing?'Tap to freeze':'Tap to play'
    const hint=playing?'Record your screen':'Take a screenshot'
    txt(c,compact(c)?action:hint+' · '+action,211,31,15,'#644883',700,'center',233)
    artwork(c,m,record,f,answer,age)
    button(c,16,714,146,48,answer?'Riddle':!playing&&age===peak?'Play':'Best shot','#fff',ink)
    button(c,175,714,199,48,answer?'Mix this recipe ›':'Reveal recipe ›','#7143d5','#fff',18)
  }
  return {pointer,draw}
}
